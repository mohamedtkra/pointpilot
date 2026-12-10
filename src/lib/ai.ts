import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { AIRPORTS } from "@/lib/data/airports";
import { programName } from "@/lib/data/programs";
import { takeAiBudget } from "@/lib/guard";
import { formatMoney, formatPoints } from "@/lib/money";
import type { Cabin, RankedOption, TripRequest, Verdict } from "@/lib/types";

// Haiku keeps the prototype's AI cost under $0.001 per answer. Code does the ranking;
// the model only reads the request and writes the explanation.
const MODEL = "claude-haiku-5-5";

const AIRPORT_CODES = AIRPORTS.map((a) => a.code) as [string, ...string[]];

export const ParsedTripSchema = z.object({
  origin: z.enum(AIRPORT_CODES).nullable(),
  destination: z.enum(AIRPORT_CODES).nullable(),
  date: z
    .string()
    .nullable()
    .describe("YYYY-MM-DD; for a month only use the 15th, for early/mid/late in a month use the 5th/15th/25th"),
  travelers: z.number().int().min(1).max(9).nullable(),
  cabin: z.enum(["economy", "premium", "business", "first"]).nullable(),
});
export type ParsedTrip = z.infer<typeof ParsedTripSchema>;

/** Returns a client only when a key is set and today's AI budget isn't used up. */
function client(): Anthropic | null {
  if (!process.env.ANTHROPIC_API_KEY || !takeAiBudget()) return null;
  return new Anthropic();
}

/** "Lomé" and "lome" match the same city. */
function fold(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

// Repeated questions are answered from memory instead of calling the AI again.
const parseCache = new Map<string, ParsedTrip>();
function remember(key: string, value: ParsedTrip): ParsedTrip {
  if (parseCache.size >= 500) parseCache.delete(parseCache.keys().next().value!);
  parseCache.set(key, value);
  return value;
}

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

function nextDateForMonth(monthIndex: number, today: Date): string {
  const year = monthIndex < today.getUTCMonth() ? today.getUTCFullYear() + 1 : today.getUTCFullYear();
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-15`;
}

/** Rule-based fallback so the free-text box works without an API key. */
export function parseTripHeuristic(text: string, today = new Date()): ParsedTrip {
  const lower = ` ${fold(text)} `;
  const found: { code: string; index: number }[] = [];
  for (const airport of AIRPORTS) {
    for (const needle of [` ${airport.code.toLowerCase()} `, fold(airport.city)]) {
      const index = lower.indexOf(needle);
      if (index >= 0) {
        found.push({ code: airport.code, index });
        break;
      }
    }
  }
  found.sort((a, b) => a.index - b.index);
  const unique = found.filter((f, i) => found.findIndex((g) => g.code === f.code) === i);

  const cabin: Cabin | null = /\bfirst\b/.test(lower)
    ? "first"
    : /\bbusiness\b|\bbiz\b/.test(lower)
      ? "business"
      : /premium/.test(lower)
        ? "premium"
        : /economy|coach/.test(lower)
          ? "economy"
          : null;

  const travelersMatch = /\b(\d)\s*(?:of us|people|travell?ers|adults|passengers|pax)\b/.exec(lower);
  const words: Record<string, number> = { "two of us": 2, "three of us": 3, "four of us": 4, couple: 2 };
  let travelers = travelersMatch ? Number(travelersMatch[1]) : null;
  for (const [phrase, n] of Object.entries(words)) if (lower.includes(phrase)) travelers = n;

  const iso = /\b(20\d\d-\d\d-\d\d)\b/.exec(lower)?.[1];
  const monthIndex = MONTHS.findIndex((m) => lower.includes(m));
  const date = iso ?? (monthIndex >= 0 ? nextDateForMonth(monthIndex, today) : null);

  return {
    origin: unique[0]?.code ?? null,
    destination: unique[1]?.code ?? null,
    date,
    travelers,
    cabin,
  };
}

export async function parseTrip(text: string, today = new Date()): Promise<ParsedTrip> {
  const cacheKey = `${today.toISOString().slice(0, 10)}|${fold(text).replace(/\s+/g, " ").trim()}`;
  const cached = parseCache.get(cacheKey);
  if (cached) return cached;
  const anthropic = client();
  if (!anthropic) return parseTripHeuristic(text, today);
  try {
    const response = await anthropic.messages.parse({
      model: MODEL,
      max_tokens: 1024,
      output_config: { effort: "low", format: zodOutputFormat(ParsedTripSchema) },
      system:
        `Extract a one-way flight request. Today is ${today.toISOString().slice(0, 10)}. ` +
        "Map cities to the closest listed airport code. Use null for anything not stated. Dates must be in the future.",
      messages: [{ role: "user", content: text.slice(0, 500) }],
    });
    if (response.stop_reason === "refusal" || !response.parsed_output) return parseTripHeuristic(text, today);
    return remember(cacheKey, response.parsed_output);
  } catch (error) {
    console.error("parseTrip failed, using heuristic", error);
    return parseTripHeuristic(text, today);
  }
}

function describe(option: RankedOption, currency: string): string {
  if (option.kind === "cash") return `cash fare of ${formatMoney(option.totalCash, currency)} on ${option.carriers.join(", ")}`;
  return `${formatPoints(option.totalPoints)} ${programName(option.programId!)} points + ${formatMoney(option.totalCash, currency)} on ${option.carriers.join(", ") || "a partner airline"}`;
}

export function templateExplanation(verdict: Verdict, options: RankedOption[], currency: string): string {
  const top = options[0];
  if (!top) return "We couldn't find flights for this search. Try nearby dates or a different cabin.";
  return `${verdict.reason} Best option: ${describe(top, currency)}${top.stops === 0 ? ", nonstop" : ""}.`;
}

/** Two short sentences in plain words. Falls back to a template without an API key. */
export async function explainAnswer(
  trip: TripRequest,
  verdict: Verdict,
  options: RankedOption[],
  currency: string,
): Promise<string> {
  const fallback = templateExplanation(verdict, options, currency);
  const anthropic = client();
  if (!anthropic || options.length === 0) return fallback;
  try {
    const facts = options.slice(0, 3).map((o, i) => `${i + 1}. ${describe(o, currency)}, ${o.stops} stop(s), ${o.date}${o.cpp ? `, ${o.cpp.toFixed(1)}¢ per point` : ""}`);
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 400,
      output_config: { effort: "low" },
      system:
        "You explain flight payment choices to travelers in plain, friendly words. Write at most two short sentences. " +
        "Use only the facts given. Never promise prices or availability.",
      messages: [
        {
          role: "user",
          content: `Trip: ${trip.origin} to ${trip.destination}, ${trip.travelers} traveler(s), ${trip.cabin}.\nVerdict: ${verdict.headline}. ${verdict.reason}\nTop options:\n${facts.join("\n")}`,
        },
      ],
    });
    if (response.stop_reason === "refusal") return fallback;
    const text = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join(" ").trim();
    return text || fallback;
  } catch (error) {
    console.error("explainAnswer failed, using template", error);
    return fallback;
  }
}
