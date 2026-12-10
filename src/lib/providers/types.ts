import type { AwardResult, Cabin, CashResult } from "@/lib/types";

export interface SearchWindow {
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  cabin: Cabin;
  travelers: number;
}

/** Every award-data source (seats.aero, AwardFares, sample data) implements this. */
export interface AwardProvider {
  name: string;
  search(window: SearchWindow): Promise<AwardResult[]>;
  /** Live re-check of one award right before the user transfers points. */
  recheck(award: AwardResult, window: SearchWindow): Promise<boolean>;
}

/** Every cash-fare source (Duffel, sample data) implements this. */
export interface CashProvider {
  name: string;
  search(window: SearchWindow): Promise<CashResult[]>;
}

export function datesInWindow(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  const end = Date.parse(`${endDate}T00:00:00Z`);
  for (let t = Date.parse(`${startDate}T00:00:00Z`); t <= end; t += 864e5) {
    dates.push(new Date(t).toISOString().slice(0, 10));
  }
  return dates;
}
