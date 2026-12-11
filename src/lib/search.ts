import { z } from "zod";
import { explainAnswer } from "@/lib/ai";
import { findAirport, isEnabledOrigin } from "@/lib/data/airports";
import { rankOptions } from "@/lib/engine/rank";
import { getProviders } from "@/lib/providers";
import { saveSnapshots } from "@/lib/snapshots";
import type { Answer, AwardResult, Balance, CashResult, TripRequest } from "@/lib/types";

const iata = z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/);

export const TripRequestSchema = z.object({
  origin: iata.refine(isEnabledOrigin, "For now, trips must start in the US or Canada"),
  destination: iata.refine((code) => !!findAirport(code), "Unknown destination airport"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  flexDays: z.union([z.literal(0), z.literal(3)]),
  travelers: z.number().int().min(1).max(9),
  cabin: z.enum(["economy", "premium", "business", "first"]),
  priority: z.enum(["lowest_cost", "fewest_points", "fastest", "best_seat"]),
  maxStops: z.union([z.literal(0), z.literal(1), z.literal(2)]),
});

export const BalanceSchema = z.object({
  programId: z.string().max(40),
  exact: z.number().int().min(0).max(100_000_000).optional(),
  range: z.enum(["0-50k", "50k-100k", "100k-250k", "250k+"]).optional(),
  updatedAt: z.string().max(40),
});

export const SearchBodySchema = z.object({
  trip: TripRequestSchema,
  balances: z.array(BalanceSchema).max(30).default([]),
});

function shiftDate(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 864e5).toISOString().slice(0, 10);
}

/** Search and rank without any AI call. Used by the search API and by the agent's tools. */
export async function searchCore(trip: TripRequest, balances: Balance[]) {
  if (trip.origin === trip.destination) throw new Error("Origin and destination must be different");

  const currency = findAirport(trip.origin)?.currency ?? "USD";
  const window = {
    origin: trip.origin,
    destination: trip.destination,
    startDate: shiftDate(trip.date, -trip.flexDays),
    endDate: shiftDate(trip.date, trip.flexDays),
    cabin: trip.cabin,
    travelers: trip.travelers,
  };

  const providers = getProviders();
  // One provider failing must not break the answer: show what we have.
  const [awardsResult, cashResult] = await Promise.allSettled([
    providers.award.search(window),
    providers.cash.search(window),
  ]);
  const awards: AwardResult[] = awardsResult.status === "fulfilled" ? awardsResult.value : [];
  const cash: CashResult[] = cashResult.status === "fulfilled" ? cashResult.value : [];
  if (awardsResult.status === "rejected") console.error("award search failed", awardsResult.reason);
  if (cashResult.status === "rejected") console.error("cash search failed", cashResult.reason);

  const { options, verdict } = rankOptions({ trip, awards, cash, balances, currency });
  await saveSnapshots(trip, awards, cash, `${providers.award.name}+${providers.cash.name}`);
  return { options, verdict, currency, sampleData: providers.sampleData };
}

export async function runSearch(body: z.infer<typeof SearchBodySchema>): Promise<Answer> {
  const started = Date.now();
  const { trip, balances } = body;
  const { options, verdict, currency, sampleData } = await searchCore(trip, balances);
  const explanation = await explainAnswer(trip, verdict, options, currency);

  return {
    trip,
    currency,
    options,
    verdict,
    explanation,
    sampleData,
    generatedAt: new Date().toISOString(),
    latencyMs: Date.now() - started,
  };
}
