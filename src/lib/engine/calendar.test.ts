import { describe, expect, it } from "vitest";
import { parseTripHeuristic } from "@/lib/ai";
import { rateLimited } from "@/lib/guard";
import { sampleAwardProvider, sampleCashProvider } from "@/lib/providers/sample";
import type { CashResult, TripRequest } from "@/lib/types";
import { buildCalendar, monthWindow } from "./calendar";

const trip: TripRequest = {
  origin: "JFK",
  destination: "OUA",
  date: "2027-04-15",
  flexDays: 0,
  travelers: 1,
  cabin: "economy",
  priority: "lowest_cost",
  maxStops: 2,
};

const cash = (date: string, totalUsd: number): CashResult => ({
  id: date, date, cabin: "economy", totalUsd, stops: 1, durationMinutes: 900, carriers: ["Air France"],
});

describe("monthWindow", () => {
  it("covers the whole month, skipping days already past", () => {
    expect(monthWindow("2027-04-15", new Date("2026-12-10"))).toEqual({ start: "2027-04-01", end: "2027-04-30", month: "2027-04" });
    expect(monthWindow("2026-12-20", new Date("2026-12-10")).start).toBe("2026-12-11");
  });
});

describe("buildCalendar", () => {
  it("finds the best week and cheaper dates than the selected one", () => {
    const prices = [900, 880, 860, 500, 480, 470, 490, 510, 520, 950, 990, 1000, 980, 970, 960, 1200];
    const cashList = prices.map((p, i) => cash(`2027-04-${String(i + 1).padStart(2, "0")}`, p));
    const result = buildCalendar({ trip, awards: [], cash: cashList, currency: "USD", start: "2027-04-01", end: "2027-04-16", month: "2027-04" });
    expect(result.days).toHaveLength(16);
    expect(result.bestWeek.cash?.start).toBe("2027-04-03");
    expect(result.bestWeek.cash!.savingVsSelected).toBeGreaterThan(400);
    expect(result.cheaperDates.cash[0]).toMatchObject({ date: "2027-04-06", saving: 490 });
    expect(result.bestWeek.points).toBeNull();
  });
});

describe("African destinations", () => {
  it("are recognized in plain text, with or without accents", () => {
    expect(parseTripHeuristic("from Washington to Ouagadougou in July").destination).toBe("OUA");
    expect(parseTripHeuristic("Montreal to Lomé, 3 adults").destination).toBe("LFW");
  });

  it("always need a connection when there is no nonstop from North America", async () => {
    const window = { origin: "JFK", destination: "OUA", startDate: "2027-04-01", endDate: "2027-04-30", cabin: "economy" as const, travelers: 1 };
    const [awards, fares] = await Promise.all([sampleAwardProvider.search(window), sampleCashProvider.search(window)]);
    expect(awards.length).toBeGreaterThan(0);
    expect([...awards, ...fares].every((r) => r.stops >= 1)).toBe(true);
  });
});

describe("rate limiter", () => {
  it("blocks after the per-minute limit and resets after a minute", () => {
    const t = 1_000_000_000_000;
    const results = Array.from({ length: 9 }, (_, i) => rateLimited("parse", "1.2.3.4", t + i));
    expect(results.slice(0, 8).every((r) => r === false)).toBe(true);
    expect(results[8]).toBe(true);
    expect(rateLimited("parse", "1.2.3.4", t + 61_000)).toBe(false);
    expect(rateLimited("parse", "5.6.7.8", t)).toBe(false);
  });
});
