import postgres from "postgres";
import type { AwardResult, CashResult, TripRequest } from "@/lib/types";

/**
 * Saves every price we see, so "book now or wait" can learn from history later.
 * Optional: does nothing without DATABASE_URL. No user identity is stored.
 */

let sql: postgres.Sql | null = null;

function db(): postgres.Sql | null {
  if (!process.env.DATABASE_URL) return null;
  sql ??= postgres(process.env.DATABASE_URL, { max: 1, idle_timeout: 20, prepare: false });
  return sql;
}

export async function saveSnapshots(trip: TripRequest, awards: AwardResult[], cash: CashResult[], source: string) {
  const client = db();
  if (!client || (awards.length === 0 && cash.length === 0)) return;
  const rows = [
    ...awards.map((a) => ({
      kind: "award",
      origin: trip.origin,
      destination: trip.destination,
      travel_date: a.date,
      cabin: a.cabin,
      program_id: a.programId,
      points: a.points,
      taxes_usd: a.taxesUsd,
      cash_usd: null as number | null,
      seats_left: a.seatsLeft,
      stops: a.stops,
      source,
    })),
    ...cash.map((c) => ({
      kind: "cash",
      origin: trip.origin,
      destination: trip.destination,
      travel_date: c.date,
      cabin: c.cabin,
      program_id: null as string | null,
      points: null as number | null,
      taxes_usd: null as number | null,
      cash_usd: c.totalUsd,
      seats_left: null as number | null,
      stops: c.stops,
      source,
    })),
  ];
  try {
    await client`insert into price_snapshots ${client(rows)}`;
  } catch (error) {
    console.error("saveSnapshots failed", error);
  }
}
