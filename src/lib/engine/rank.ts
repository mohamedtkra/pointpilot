import { findProgram, programName } from "@/lib/data/programs";
import { partnersInto, ratioLabel } from "@/lib/data/transfers";
import { formatMoney, formatPoints, fromUsd } from "@/lib/money";
import type {
  AwardResult,
  Balance,
  BalanceRange,
  CashResult,
  RankedOption,
  TransferPath,
  TripRequest,
  Verdict,
} from "@/lib/types";

const RANGE_LOW: Record<BalanceRange, number> = {
  "0-50k": 0,
  "50k-100k": 50000,
  "100k-250k": 100000,
  "250k+": 250000,
};

/** Safe estimate of a balance: exact value, or the low end of the range. */
export function balanceEstimate(balance: Balance): number {
  if (typeof balance.exact === "number") return Math.max(0, balance.exact);
  return balance.range ? RANGE_LOW[balance.range] : 0;
}

/** Transfers usually move in blocks of 1,000 points. */
function roundUpThousand(points: number): number {
  return Math.ceil(points / 1000) * 1000;
}

export function paymentPaths(programId: string, totalPoints: number, balances: Map<string, number>): TransferPath[] {
  const paths: TransferPath[] = [];
  if (balances.has(programId)) {
    paths.push({ fromProgramId: programId, sourcePoints: totalPoints, ratioLabel: "Already in this program", transferTime: "No transfer needed" });
  }
  for (const partner of partnersInto(programId)) {
    paths.push({
      fromProgramId: partner.from,
      sourcePoints: roundUpThousand(totalPoints / partner.ratio),
      ratioLabel: ratioLabel(partner.ratio),
      transferTime: partner.time,
    });
  }
  const canPay = (p: TransferPath) => (balances.get(p.fromProgramId) ?? 0) >= p.sourcePoints;
  return paths.sort((a, b) => Number(canPay(b)) - Number(canPay(a)) || a.sourcePoints - b.sourcePoints);
}

export interface RankInput {
  trip: TripRequest;
  awards: AwardResult[];
  cash: CashResult[];
  balances: Balance[];
  currency: string;
}

export interface RankOutput {
  options: RankedOption[];
  verdict: Verdict;
}

function dayDistance(a: string, b: string): number {
  return Math.abs(Date.parse(a) - Date.parse(b)) / 864e5;
}

export function rankOptions({ trip, awards, cash, balances, currency }: RankInput): RankOutput {
  const travelers = trip.travelers;
  const balanceMap = new Map(balances.map((b) => [b.programId, balanceEstimate(b)]));
  const hasBalances = [...balanceMap.values()].some((v) => v > 0);
  const toLocal = (usd: number) => fromUsd(usd, currency);

  const cashOk = cash.filter((c) => c.stops <= trip.maxStops).sort((a, b) => a.totalUsd - b.totalUsd);
  // Points are compared with the cheapest cash fare in the whole window: that's the real alternative.
  const cheapestCash = cashOk[0];

  // Best award per program: fewest points, then closest to the requested date.
  const bestPerProgram = new Map<string, AwardResult>();
  for (const award of awards) {
    if (award.stops > trip.maxStops || award.points <= 0) continue;
    const current = bestPerProgram.get(award.programId);
    const better =
      !current ||
      award.points < current.points ||
      (award.points === current.points && dayDistance(award.date, trip.date) < dayDistance(current.date, trip.date));
    if (better) bestPerProgram.set(award.programId, award);
  }

  const awardOptions: RankedOption[] = [...bestPerProgram.values()].map((award) => {
    const totalPoints = award.points * travelers;
    const totalCash = toLocal(award.taxesUsd * travelers);
    const paths = paymentPaths(award.programId, totalPoints, balanceMap);
    const affordable = paths.some((p) => (balanceMap.get(p.fromProgramId) ?? 0) >= p.sourcePoints);
    const cpp = cheapestCash
      ? ((toLocal(cheapestCash.totalUsd * travelers) - totalCash) / totalPoints) * 100
      : undefined;
    const valueProgram = findProgram(paths[0]?.fromProgramId ?? award.programId) ?? findProgram(award.programId);
    const pointValue = (valueProgram?.baselineCpp ?? 1.3) / 100;
    return {
      id: award.id,
      kind: "award",
      date: award.date,
      cabin: award.cabin,
      stops: award.stops,
      durationMinutes: award.durationMinutes,
      carriers: award.carriers,
      travelers,
      totalCash,
      totalPoints,
      programId: award.programId,
      cpp: cpp !== undefined ? Math.round(cpp * 100) / 100 : undefined,
      seatsLeft: award.seatsLeft,
      dataAgeMinutes: award.dataAgeMinutes,
      affordable,
      paths,
      effectiveCost: totalCash + toLocal(totalPoints * pointValue),
    };
  });

  const cashOptions: RankedOption[] = cashOk.slice(0, 2).map((c) => ({
    id: c.id,
    kind: "cash",
    date: c.date,
    cabin: c.cabin,
    stops: c.stops,
    durationMinutes: c.durationMinutes,
    carriers: c.carriers,
    logoUrl: c.logoUrl,
    travelers,
    totalCash: toLocal(c.totalUsd * travelers),
    totalPoints: 0,
    affordable: true,
    paths: [],
    effectiveCost: toLocal(c.totalUsd * travelers),
  }));

  // Awards the user can't afford drop below everything else once we know their balances.
  const penalty = (o: RankedOption) => (o.kind === "award" && hasBalances && !o.affordable ? 1 : 0);
  const sorters: Record<TripRequest["priority"], (a: RankedOption, b: RankedOption) => number> = {
    lowest_cost: (a, b) => penalty(a) - penalty(b) || a.effectiveCost - b.effectiveCost,
    fewest_points: (a, b) =>
      penalty(a) - penalty(b) ||
      Number(a.kind === "cash") - Number(b.kind === "cash") ||
      a.totalPoints - b.totalPoints ||
      a.effectiveCost - b.effectiveCost,
    fastest: (a, b) =>
      penalty(a) - penalty(b) || a.stops - b.stops || a.durationMinutes - b.durationMinutes || a.effectiveCost - b.effectiveCost,
    best_seat: (a, b) => penalty(a) - penalty(b) || a.stops - b.stops || a.effectiveCost - b.effectiveCost,
  };
  const ranked = [...awardOptions, ...cashOptions].sort(sorters[trip.priority]);

  return { options: ranked.slice(0, 6), verdict: decideVerdict(ranked, cashOptions, hasBalances, currency) };
}

/** The verdict follows the ranking: it judges the highest-ranked award the user can pay for. */
function decideVerdict(
  ranked: RankedOption[],
  cash: RankedOption[],
  hasBalances: boolean,
  currency: string,
): Verdict {
  const cheapestCash = cash[0];
  const awards = ranked.filter((o) => o.kind === "award");
  const candidates = (hasBalances ? awards.filter((a) => a.affordable) : awards).filter((a) => a.cpp !== undefined);

  if (awards.length === 0) {
    return {
      kind: "no_award",
      headline: cheapestCash ? `Pay cash: ${formatMoney(cheapestCash.totalCash, currency)}` : "No flights found",
      reason: "No award seats were found for these dates. Try flexible dates, or watch this trip.",
    };
  }
  if (candidates.length === 0) {
    const best = [...awards].sort((a, b) => a.totalPoints - b.totalPoints)[0];
    return {
      kind: "pay_cash",
      headline: cheapestCash ? `Pay cash: ${formatMoney(cheapestCash.totalCash, currency)}` : "Not enough points yet",
      reason: `Your balances don't cover an award yet. The lowest is ${formatPoints(best.totalPoints)} ${programName(best.programId!)} points.`,
    };
  }

  const best = candidates[0];
  const path = best.paths[0];
  const source = findProgram(path?.fromProgramId ?? best.programId!);
  const baseline = source?.baselineCpp ?? 1.3;
  const cpp = best.cpp ?? 0;
  const program = programName(best.programId!);

  if (cpp >= baseline && !hasBalances) {
    const banks = best.paths.filter((p) => p.fromProgramId !== best.programId).slice(0, 3).map((p) => programName(p.fromProgramId));
    return {
      kind: "use_points",
      headline: `Use points: ${formatPoints(best.totalPoints)} ${program} points`,
      reason: `That's ${cpp.toFixed(1)}¢ per point, a strong value${banks.length ? `. Transfer from ${banks.join(", ")}` : ""}. Add your balances to see what you can afford.`,
    };
  }
  if (cpp >= baseline) {
    const action =
      !path || path.fromProgramId === best.programId
        ? `use ${formatPoints(best.totalPoints)} ${program} points`
        : `transfer ${formatPoints(path.sourcePoints)} ${programName(path.fromProgramId)} points to ${program}`;
    return {
      kind: "use_points",
      headline: `Use points: ${action}`,
      reason: `You get ${cpp.toFixed(1)}¢ per point, above the ${baseline.toFixed(1)}¢ we consider a good use of ${source?.shortName ?? program}.`,
    };
  }
  return {
    kind: "pay_cash",
    headline: cheapestCash ? `Pay cash: ${formatMoney(cheapestCash.totalCash, currency)}` : "Pay cash",
    reason: `Your points are worth only ${cpp.toFixed(1)}¢ each here, below the ${baseline.toFixed(1)}¢ baseline. Save them for a better trip.`,
  };
}
