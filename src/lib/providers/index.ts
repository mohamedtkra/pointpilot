import { createDuffelProvider } from "./duffel";
import { sampleAwardProvider, sampleCashProvider } from "./sample";
import { createSeatsAeroProvider } from "./seatsaero";
import type { AwardProvider, CashProvider } from "./types";

/** Real providers when keys are set, sample data otherwise. */
export function getProviders(): { award: AwardProvider; cash: CashProvider; sampleData: boolean } {
  const seatsKey = process.env.SEATS_AERO_API_KEY;
  const duffelKey = process.env.DUFFEL_API_KEY;
  return {
    award: seatsKey ? createSeatsAeroProvider(seatsKey) : sampleAwardProvider,
    cash: duffelKey ? createDuffelProvider(duffelKey) : sampleCashProvider,
    sampleData: !seatsKey || !duffelKey,
  };
}

export type { AwardProvider, CashProvider, SearchWindow } from "./types";
