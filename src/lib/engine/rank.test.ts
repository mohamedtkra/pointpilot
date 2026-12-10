import { describe, expect, it } from "vitest";
import { ratioLabel } from "@/lib/data/transfers";
import type { AwardResult, CashResult, TripRequest } from "@/lib/types";
import { balanceEstimate, paymentPaths, rankOptions } from "./rank";

const trip: TripRequest = {
  origin: "JFK",
  destination: "CDG",
  date: "2027-04-15",
  flexDays: 0,
  travelers: 1,
  cabin: "business",
  priority: "lowest_cost",
  maxStops: 1,
};

const award = (over: Partial<AwardResult>): AwardResult => ({
  id: "a1",
  programId: "aeroplan",
  date: "2027-04-15",
  cabin: "business",
  points: 70000,
  taxesUsd: 120,
  seatsLeft: 2,
  stops: 0,
  durationMinutes: 450,
  carriers: ["Air Canada"],
  dataAgeMinutes: 10,
  ...over,
});

const cash = (over: Partial<CashResult>): CashResult => ({
  id: "c1",
  date: "2027-04-15",
  cabin: "business",
  totalUsd: 3200,
  stops: 0,
  durationMinutes: 440,
  carriers: ["Air France"],
  ...over,
});

const now = new Date().toISOString();

describe("balanceEstimate", () => {
  it("uses the exact value, or the low end of a range", () => {
    expect(balanceEstimate({ programId: "amex_mr", exact: 120000, updatedAt: now })).toBe(120000);
    expect(balanceEstimate({ programId: "amex_mr", range: "100k-250k", updatedAt: now })).toBe(100000);
  });
});

describe("ratioLabel", () => {
  it("formats ratios as whole numbers", () => {
    expect(ratioLabel(1)).toBe("1:1");
    expect(ratioLabel(0.8)).toBe("5:4");
    expect(ratioLabel(0.75)).toBe("4:3");
  });
});

describe("paymentPaths", () => {
  it("rounds transfers up to the next 1,000 and puts affordable paths first", () => {
    const paths = paymentPaths("asia_miles", 40000, new Map([["citi_ty", 60000]]));
    expect(paths[0]).toMatchObject({ fromProgramId: "citi_ty", sourcePoints: 40000 });
    const amex = paths.find((p) => p.fromProgramId === "amex_mr");
    expect(amex?.sourcePoints).toBe(50000); // 40,000 / 0.8
  });
});

describe("rankOptions", () => {
  it("recommends points when the value beats the baseline", () => {
    const result = rankOptions({
      trip,
      awards: [award({})],
      cash: [cash({})],
      balances: [{ programId: "amex_mr", exact: 150000, updatedAt: now }],
      currency: "USD",
    });
    const top = result.options[0];
    expect(top.kind).toBe("award");
    expect(top.cpp).toBe(4.4); // (3200 - 120) / 70000 * 100
    expect(top.affordable).toBe(true);
    expect(result.verdict.kind).toBe("use_points");
    expect(result.verdict.headline).toContain("transfer 70,000 Amex MR points to Aeroplan");
  });

  it("recommends cash when points are worth too little", () => {
    const result = rankOptions({
      trip: { ...trip, cabin: "economy" },
      awards: [award({ cabin: "economy", points: 60000, taxesUsd: 90 })],
      cash: [cash({ cabin: "economy", totalUsd: 480 })],
      balances: [{ programId: "amex_mr", exact: 150000, updatedAt: now }],
      currency: "USD",
    });
    expect(result.verdict.kind).toBe("pay_cash");
    expect(result.verdict.reason).toContain("0.7¢");
    expect(result.options[0].kind).toBe("cash");
  });

  it("drops unaffordable awards below affordable options", () => {
    const result = rankOptions({
      trip,
      awards: [award({ programId: "ana", points: 50000 })],
      cash: [cash({})],
      balances: [{ programId: "chase_ur", exact: 10000, updatedAt: now }],
      currency: "USD",
    });
    expect(result.options[0].kind).toBe("cash");
  });

  it("compares points with the cheapest cash fare in the window, keeping verdict and ranking consistent", () => {
    const result = rankOptions({
      trip: { ...trip, flexDays: 3 },
      awards: [award({ date: "2027-04-13", points: 133000 / 2, taxesUsd: 217 })],
      cash: [cash({ date: "2027-04-13", totalUsd: 2600 }), cash({ id: "c2", date: "2027-04-17", totalUsd: 1178 })],
      balances: [{ programId: "amex_mr", exact: 250000, updatedAt: now }],
      currency: "USD",
    });
    expect(result.verdict.kind).toBe("pay_cash");
    expect(result.options[0].kind).toBe("cash");
  });

  it("respects the max stops setting", () => {
    const result = rankOptions({
      trip: { ...trip, maxStops: 0 },
      awards: [award({ stops: 1 })],
      cash: [cash({ stops: 1 }), cash({ id: "c2", stops: 0, totalUsd: 4000 })],
      balances: [],
      currency: "USD",
    });
    expect(result.options.every((o) => o.stops === 0)).toBe(true);
    expect(result.verdict.kind).toBe("no_award");
  });

  it("multiplies points and taxes by travelers and converts currency", () => {
    const result = rankOptions({
      trip: { ...trip, origin: "YYZ", travelers: 2 },
      awards: [award({})],
      cash: [cash({})],
      balances: [],
      currency: "CAD",
    });
    const top = result.options.find((o) => o.kind === "award")!;
    expect(top.totalPoints).toBe(140000);
    expect(top.totalCash).toBeCloseTo(120 * 2 * 1.37);
  });
});
