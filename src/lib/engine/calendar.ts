import { fromUsd } from "@/lib/money";
import type { AwardResult, CashResult, TripRequest } from "@/lib/types";

export interface CalendarDay {
  date: string;
  /** Cheapest cash fare for all travelers, display currency */
  cash: number | null;
  /** Fewest points for all travelers, with that award's taxes in display currency */
  award: { points: number; taxes: number; programId: string } | null;
}

export type CalendarMode = "points" | "cash";

export interface BestWeek {
  start: string;
  end: string;
  /** Average daily price over the week: points for "points", money for "cash" */
  average: number;
  /** How much cheaper than the selected date (same unit), or null if unknown */
  savingVsSelected: number | null;
}

export interface CheaperDate {
  date: string;
  value: number;
  saving: number;
}

export interface PriceCalendar {
  month: string;
  currency: string;
  days: CalendarDay[];
  bestWeek: Record<CalendarMode, BestWeek | null>;
  cheaperDates: Record<CalendarMode, CheaperDate[]>;
}

const value = (day: CalendarDay, mode: CalendarMode) => (mode === "cash" ? day.cash : day.award?.points ?? null);

export function monthWindow(date: string, today = new Date()): { start: string; end: string; month: string } {
  const [y, m] = date.split("-").map(Number);
  const first = `${y}-${String(m).padStart(2, "0")}-01`;
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const last = `${y}-${String(m).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  const tomorrow = new Date(today.getTime() + 864e5).toISOString().slice(0, 10);
  return { start: first < tomorrow ? tomorrow : first, end: last, month: `${y}-${String(m).padStart(2, "0")}` };
}

export function buildCalendar(input: {
  trip: TripRequest;
  awards: AwardResult[];
  cash: CashResult[];
  currency: string;
  start: string;
  end: string;
  month: string;
}): PriceCalendar {
  const { trip, currency } = input;
  const n = trip.travelers;
  const days: CalendarDay[] = [];

  for (let t = Date.parse(`${input.start}T00:00:00Z`); t <= Date.parse(`${input.end}T00:00:00Z`); t += 864e5) {
    const date = new Date(t).toISOString().slice(0, 10);
    const cash = input.cash.filter((c) => c.date === date && c.stops <= trip.maxStops);
    const awards = input.awards.filter((a) => a.date === date && a.stops <= trip.maxStops && a.points > 0);
    const bestCash = cash.length ? Math.min(...cash.map((c) => c.totalUsd)) : null;
    const bestAward = awards.sort((a, b) => a.points - b.points || a.taxesUsd - b.taxesUsd)[0];
    days.push({
      date,
      cash: bestCash === null ? null : fromUsd(bestCash * n, currency),
      award: bestAward ? { points: bestAward.points * n, taxes: fromUsd(bestAward.taxesUsd * n, currency), programId: bestAward.programId } : null,
    });
  }

  const selected = days.find((d) => d.date === trip.date);
  const result: PriceCalendar = { month: input.month, currency, days, bestWeek: { points: null, cash: null }, cheaperDates: { points: [], cash: [] } };

  for (const mode of ["points", "cash"] as CalendarMode[]) {
    const selectedValue = selected ? value(selected, mode) : null;

    // Best week: the 7-day stretch with the lowest average, needing data on at least 4 of the days.
    for (let i = 0; i + 7 <= days.length; i++) {
      const values = days.slice(i, i + 7).map((d) => value(d, mode)).filter((v): v is number => v !== null);
      if (values.length < 4) continue;
      const average = values.reduce((s, v) => s + v, 0) / values.length;
      if (!result.bestWeek[mode] || average < result.bestWeek[mode]!.average) {
        result.bestWeek[mode] = {
          start: days[i].date,
          end: days[i + 6].date,
          average,
          savingVsSelected: selectedValue !== null ? selectedValue - average : null,
        };
      }
    }

    if (selectedValue !== null) {
      result.cheaperDates[mode] = days
        .flatMap((d) => {
          const v = value(d, mode);
          return v !== null && d.date !== trip.date && v < selectedValue ? [{ date: d.date, value: v, saving: selectedValue - v }] : [];
        })
        .sort((a, b) => b.saving - a.saving)
        .slice(0, 3);
    }
  }
  return result;
}
