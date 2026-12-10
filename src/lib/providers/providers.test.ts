import { describe, expect, it } from "vitest";
import { parseTripHeuristic } from "@/lib/ai";
import { isoDurationToMinutes, parseDuffelOffers } from "./duffel";
import { sampleAwardProvider, sampleCashProvider } from "./sample";
import { parseSeatsAeroRows } from "./seatsaero";

const window = { origin: "JFK", destination: "CDG", startDate: "2027-04-12", endDate: "2027-04-18", cabin: "business" as const, travelers: 1 };

describe("sample providers", () => {
  it("are deterministic and return results inside the window", async () => {
    const a = await sampleAwardProvider.search(window);
    const b = await sampleAwardProvider.search(window);
    expect(a).toEqual(b);
    expect(a.length).toBeGreaterThan(0);
    expect(a.every((r) => r.date >= window.startDate && r.date <= window.endDate)).toBe(true);
    const cash = await sampleCashProvider.search(window);
    expect(cash.length).toBe(7 * 3);
  });
});

describe("seats.aero parser", () => {
  it("normalizes rows for the requested cabin", () => {
    const now = Date.parse("2027-01-01T12:00:00Z");
    const rows = [
      {
        ID: "x1",
        Date: "2027-04-15",
        Source: "aeroplan",
        JAvailable: true,
        JMileageCost: "70000",
        JTotalTaxes: 16000,
        TaxesCurrency: "CAD",
        JRemainingSeats: 2,
        JDirect: true,
        JAirlines: "AC, LH",
        UpdatedAt: "2027-01-01T11:30:00Z",
      },
      { ID: "x2", Date: "2027-04-15", Source: "aeroplan", JAvailable: false, JMileageCost: "60000" },
      { ID: "x3", Date: "2027-04-15", Source: "unknownprogram", JAvailable: true, JMileageCost: "1000" },
    ];
    const parsed = parseSeatsAeroRows(rows, "business", 1, now);
    expect(parsed).toHaveLength(1);
    expect(parsed[0]).toMatchObject({ programId: "aeroplan", points: 70000, taxesUsd: 117, stops: 0, carriers: ["AC", "LH"], dataAgeMinutes: 30 });
  });
});

describe("Duffel parser", () => {
  it("converts totals per traveler and counts stops", () => {
    const offers = [
      {
        id: "off_1",
        total_amount: "1370.00",
        total_currency: "CAD",
        owner: { name: "Air Canada" },
        slices: [{ duration: "PT13H35M", segments: [{}, {}] }],
      },
    ];
    expect(parseDuffelOffers(offers, "2027-04-15", "economy", 2)[0]).toMatchObject({ totalUsd: 500, stops: 1, durationMinutes: 815 });
    expect(isoDurationToMinutes("P1DT2H")).toBe(1560);
  });
});

describe("heuristic trip parser", () => {
  it("reads airports, travelers, month and cabin", () => {
    const parsed = parseTripHeuristic("2 of us from Toronto to Tokyo in April, business class", new Date("2026-12-10"));
    expect(parsed).toEqual({ origin: "YYZ", destination: "HND", date: "2027-04-15", travelers: 2, cabin: "business" });
  });
});
