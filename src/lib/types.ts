export type Cabin = "economy" | "premium" | "business" | "first";
export type Priority = "lowest_cost" | "fewest_points" | "fastest" | "best_seat";
export type Region = "north_america" | "europe" | "asia" | "middle_east" | "africa" | "latin_america" | "oceania";

export interface Airport {
  code: string;
  city: string;
  country: string;
  region: Region;
  currency: string;
  lat: number;
  lon: number;
}

export type ProgramKind = "bank" | "airline";

export interface Program {
  id: string;
  name: string;
  shortName: string;
  kind: ProgramKind;
  /** Countries where this program is issued; empty means global. */
  countries: string[];
  /** Typical cents-per-point value used as the "is this a good use?" baseline. */
  baselineCpp: number;
  url: string;
}

/** A balance the user typed in. Ranges use the low end as a safe estimate. */
export interface Balance {
  programId: string;
  exact?: number;
  range?: BalanceRange;
  updatedAt: string;
}

export type BalanceRange = "0-50k" | "50k-100k" | "100k-250k" | "250k+";

export interface TripRequest {
  origin: string;
  destination: string;
  /** ISO date (YYYY-MM-DD) */
  date: string;
  flexDays: 0 | 3;
  travelers: number;
  cabin: Cabin;
  priority: Priority;
  maxStops: 0 | 1 | 2;
}

/** Normalized award availability from any award-data provider. */
export interface AwardResult {
  id: string;
  programId: string;
  date: string;
  cabin: Cabin;
  /** Points per traveler */
  points: number;
  /** Taxes and carrier surcharges per traveler, in USD */
  taxesUsd: number;
  seatsLeft: number;
  stops: number;
  durationMinutes: number;
  carriers: string[];
  /** Minutes since the provider last saw this availability */
  dataAgeMinutes: number;
}

/** Normalized cash fare from any cash-fare provider. */
export interface CashResult {
  id: string;
  date: string;
  cabin: Cabin;
  /** Total fare per traveler including taxes, in USD */
  totalUsd: number;
  stops: number;
  durationMinutes: number;
  carriers: string[];
  /** Licensed airline logo from the data provider, when available */
  logoUrl?: string;
}

export interface TransferPath {
  fromProgramId: string;
  /** Points to move from the source program to cover all travelers */
  sourcePoints: number;
  ratioLabel: string;
  transferTime: string;
}

export type OptionKind = "award" | "cash";

export interface RankedOption {
  id: string;
  kind: OptionKind;
  date: string;
  cabin: Cabin;
  stops: number;
  durationMinutes: number;
  carriers: string[];
  logoUrl?: string;
  travelers: number;
  /** Totals for all travelers, in the display currency */
  totalCash: number;
  totalPoints: number;
  programId?: string;
  cpp?: number;
  seatsLeft?: number;
  dataAgeMinutes?: number;
  affordable: boolean;
  /** How the user can pay the points, best path first */
  paths: TransferPath[];
  /** Comparable cost used for ranking, in the display currency */
  effectiveCost: number;
}

export type VerdictKind = "use_points" | "pay_cash" | "no_award";

export interface Verdict {
  kind: VerdictKind;
  headline: string;
  reason: string;
}

export interface Answer {
  trip: TripRequest;
  currency: string;
  options: RankedOption[];
  verdict: Verdict;
  explanation: string;
  sampleData: boolean;
  generatedAt: string;
  latencyMs: number;
}
