import Anthropic from "@anthropic-ai/sdk";
import { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { findAirport, isEnabledOrigin } from "@/lib/data/airports";
import { findProgram, PROGRAMS, programName } from "@/lib/data/programs";
import { TRANSFERS, ratioLabel } from "@/lib/data/transfers";
import { balanceEstimate } from "@/lib/engine/rank";
import { buildCalendar, monthWindow } from "@/lib/engine/calendar";
import { formatMoney, formatPoints } from "@/lib/money";
import { getProviders } from "@/lib/providers";
import { searchCore } from "@/lib/search";
import type { Balance, RankedOption } from "@/lib/types";

/**
 * "Ask PointPilot": a small, read-only agent. It can only call PointPilot's own tools,
 * never books, never logs in anywhere, and runs under strict limits to cap cost and abuse.
 */
export const AGENT_LIMITS = {
  questionMaxChars: 280,
  maxToolCalls: 3,
  maxIterations: 4,
  maxTokens: 700,
} as const;

const MODEL = "claude-haiku-5-5";
const cabin = z.enum(["economy", "premium", "business", "first"]);
const airport = z.string().length(3).describe("IATA airport code, e.g. JFK");

function describeOption(o: RankedOption, currency: string): string {
  const price =
    o.kind === "award"
      ? `${formatPoints(o.totalPoints)} ${programName(o.programId!)} points + ${formatMoney(o.totalCash, currency)}${o.cpp ? ` (${o.cpp.toFixed(1)}¢/pt)` : ""}`
      : `${formatMoney(o.totalCash, currency)} cash`;
  const pay = o.kind === "award" && o.paths[0] ? `, pay from ${programName(o.paths[0].fromProgramId)} ${o.paths[0].ratioLabel}${o.affordable ? " (user can afford)" : ""}` : "";
  return `${o.date}: ${price}, ${o.stops} stop(s), ${o.carriers.join("+")}${pay}`;
}

export interface AgentResult {
  answer: string;
  toolsUsed: string[];
  sampleData: boolean;
}

export async function askAgent(input: { question: string; balances: Balance[]; homeAirport?: string; today?: Date }): Promise<AgentResult> {
  const today = input.today ?? new Date();
  const toolsUsed: string[] = [];
  let sampleData = getProviders().sampleData;

  // Every tool checks the shared budget first, so a looping model can't run up costs.
  const budget = () => (toolsUsed.length >= AGENT_LIMITS.maxToolCalls ? "Tool limit reached. Answer now with what you already have." : null);

  const searchTrip = betaZodTool({
    name: "search_trip",
    description: "Compare award (points) and cash options for one-way flights on one date (±3 days). Returns the top options and a verdict.",
    inputSchema: z.object({
      origin: airport,
      destination: airport,
      date: z.string().describe("YYYY-MM-DD, in the future"),
      travelers: z.number().int().min(1).max(9),
      cabin,
    }),
    run: async ({ origin, destination, date, travelers, cabin: c }) => {
      const stop = budget();
      if (stop) return stop;
      toolsUsed.push("search_trip");
      if (!isEnabledOrigin(origin)) return "Trips must start at a US or Canadian airport.";
      if (!findAirport(destination)) return `Unknown destination ${destination}.`;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date <= today.toISOString().slice(0, 10)) return "Date must be in the future, as YYYY-MM-DD.";
      const result = await searchCore(
        { origin, destination, date, flexDays: 3, travelers, cabin: c, priority: "lowest_cost", maxStops: 2 },
        input.balances,
      );
      sampleData = result.sampleData;
      return [
        `Verdict: ${result.verdict.headline}. ${result.verdict.reason}`,
        `Prices in ${result.currency}, totals for ${travelers} traveler(s):`,
        ...result.options.slice(0, 3).map((o) => `- ${describeOption(o, result.currency)}`),
      ].join("\n");
    },
  });

  const bestDates = betaZodTool({
    name: "best_dates",
    description: "Find the cheapest days and the best week in one month for a route, in points and in cash.",
    inputSchema: z.object({ origin: airport, destination: airport, month: z.string().describe("YYYY-MM"), travelers: z.number().int().min(1).max(9), cabin }),
    run: async ({ origin, destination, month, travelers, cabin: c }) => {
      const stop = budget();
      if (stop) return stop;
      toolsUsed.push("best_dates");
      if (!isEnabledOrigin(origin)) return "Trips must start at a US or Canadian airport.";
      if (!findAirport(destination) || !/^\d{4}-\d{2}$/.test(month)) return "Invalid destination or month.";
      const trip = { origin, destination, date: `${month}-15`, flexDays: 0 as const, travelers, cabin: c, priority: "lowest_cost" as const, maxStops: 2 as const };
      const { start, end } = monthWindow(trip.date, today);
      if (start > end) return "That month has already passed.";
      const window = { origin, destination, startDate: start, endDate: end, cabin: c, travelers };
      const providers = getProviders();
      const [awards, cash] = await Promise.all([providers.award.search(window), providers.cash.search(window)]);
      const currency = findAirport(origin)?.currency ?? "USD";
      const cal = buildCalendar({ trip, awards, cash, currency, start, end, month });
      const cheapest = (pick: (d: (typeof cal.days)[number]) => number | null, fmt: (v: number) => string) =>
        cal.days.flatMap((d) => (pick(d) === null ? [] : [{ d: d.date, v: pick(d)! }])).sort((a, b) => a.v - b.v).slice(0, 3).map((x) => `${x.d} ${fmt(x.v)}`).join(", ") || "none found";
      return [
        `Currency ${currency}, totals for ${travelers} traveler(s).`,
        `Cheapest cash days: ${cheapest((d) => d.cash, (v) => formatMoney(v, currency))}`,
        `Fewest-points days: ${cheapest((d) => d.award?.points ?? null, (v) => `${formatPoints(v)} pts`)}`,
        cal.bestWeek.cash ? `Best cash week: ${cal.bestWeek.cash.start} to ${cal.bestWeek.cash.end}` : "",
        cal.bestWeek.points ? `Best points week: ${cal.bestWeek.points.start} to ${cal.bestWeek.points.end}` : "",
      ].filter(Boolean).join("\n");
    },
  });

  const transferPartners = betaZodTool({
    name: "transfer_partners",
    description: "List the airline programs a bank points program transfers to, with ratios.",
    inputSchema: z.object({ program_id: z.enum(PROGRAMS.filter((p) => p.kind === "bank").map((p) => p.id) as [string, ...string[]]) }),
    run: async ({ program_id }) => {
      const stop = budget();
      if (stop) return stop;
      toolsUsed.push("transfer_partners");
      const list = TRANSFERS.filter((t) => t.from === program_id).map((t) => `${programName(t.to)} ${ratioLabel(t.ratio)}`);
      return `${findProgram(program_id)?.name} transfers to: ${list.join(", ")}.`;
    },
  });

  const wallet = input.balances.length
    ? input.balances.map((b) => `${programName(b.programId)}: about ${formatPoints(balanceEstimate(b))}`).join("; ")
    : "not shared";
  const home = input.homeAirport && findAirport(input.homeAirport) ? input.homeAirport : "unknown";

  const system = [
    "You are PointPilot's assistant. You help travelers decide how to pay for flights with points or cash.",
    `Today is ${today.toISOString().slice(0, 10)}. Trips must start in the US or Canada. The user's home airport: ${home}. Their points: ${wallet}.`,
    "Rules:",
    "- Use only facts returned by your tools. If a tool doesn't cover something, say so. Never invent prices, seats or rules.",
    `- You can call tools at most ${AGENT_LIMITS.maxToolCalls} times. Pick the fewest calls that answer the question.`,
    "- You never book flights, transfer points or log in anywhere. Tell the user to use the booking guide on the results page.",
    "- Prices are estimates and can change; say so briefly when you quote them.",
    "- Only answer questions about flights, points, miles and travel payments. Politely decline anything else in one sentence.",
    "- Reply in at most 120 words, in plain text: no Markdown, no asterisks, no tables.",
  ].join("\n");

  const client = new Anthropic();
  const final = await client.beta.messages.toolRunner({
    model: MODEL,
    max_tokens: AGENT_LIMITS.maxTokens,
    max_iterations: AGENT_LIMITS.maxIterations,
    output_config: { effort: "low" },
    system,
    tools: [searchTrip, bestDates, transferPartners],
    messages: [{ role: "user", content: input.question.slice(0, AGENT_LIMITS.questionMaxChars) }],
  });

  if (final.stop_reason === "refusal") {
    return { answer: "Sorry, I can't help with that. Ask me about flights, points or miles.", toolsUsed, sampleData };
  }
  // The page shows plain text, so strip any Markdown emphasis or headings the model adds anyway.
  const answer = final.content
    .flatMap((b) => (b.type === "text" ? [b.text] : []))
    .join("\n")
    .replace(/\*\*|__|^#+\s*/gm, "")
    .trim();
  return {
    answer: answer || "I couldn't finish that within my limits. Try a more specific question, like a route and a month.",
    toolsUsed,
    sampleData,
  };
}
