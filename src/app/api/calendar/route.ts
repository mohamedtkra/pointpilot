import { NextResponse } from "next/server";
import { z } from "zod";
import { findAirport } from "@/lib/data/airports";
import { buildCalendar, monthWindow } from "@/lib/engine/calendar";
import { guard } from "@/lib/guard";
import { getProviders } from "@/lib/providers";
import { TripRequestSchema } from "@/lib/search";
import { saveSnapshots } from "@/lib/snapshots";

export const runtime = "nodejs";

const Body = z.object({ trip: TripRequestSchema });

/**
 * Cheapest points and cash prices for each day of the trip's month, plus the best week.
 * Uses no AI. With Duffel connected, cash prices cover at most 7 days per request to limit search fees.
 */
export async function POST(request: Request) {
  const blocked = guard(request, "calendar");
  if (blocked) return blocked;
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid trip" }, { status: 400 });

  const { trip } = parsed.data;
  const { start, end, month } = monthWindow(trip.date);
  if (start > end) return NextResponse.json({ error: "This month has already passed" }, { status: 422 });

  const window = { origin: trip.origin, destination: trip.destination, startDate: start, endDate: end, cabin: trip.cabin, travelers: trip.travelers };
  const providers = getProviders();
  const [awards, cash] = await Promise.allSettled([providers.award.search(window), providers.cash.search(window)]);
  const awardList = awards.status === "fulfilled" ? awards.value : [];
  const cashList = cash.status === "fulfilled" ? cash.value : [];
  await saveSnapshots(trip, awardList, cashList, `${providers.award.name}+${providers.cash.name}`);

  return NextResponse.json(
    buildCalendar({ trip, awards: awardList, cash: cashList, currency: findAirport(trip.origin)?.currency ?? "USD", start, end, month }),
  );
}
