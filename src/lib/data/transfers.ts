/**
 * Bank-to-airline transfer partners for US and Canadian programs.
 * Ratios change: verify on the bank's site before transferring.
 */
export const TRANSFERS_LAST_REVIEWED = "2026-12-10";

export interface TransferPartner {
  from: string;
  to: string;
  /** Airline points received per 1 bank point */
  ratio: number;
  time: string;
}

const instant = "Usually instant";
const oneTwoDays = "Usually 1 to 2 days";

export const TRANSFERS: TransferPartner[] = [
  // Amex Membership Rewards (US)
  { from: "amex_mr", to: "aeroplan", ratio: 1, time: instant },
  { from: "amex_mr", to: "flying_blue", ratio: 1, time: instant },
  { from: "amex_mr", to: "virgin", ratio: 1, time: instant },
  { from: "amex_mr", to: "avios_ba", ratio: 1, time: instant },
  { from: "amex_mr", to: "delta", ratio: 1, time: instant },
  { from: "amex_mr", to: "ana", ratio: 1, time: oneTwoDays },
  { from: "amex_mr", to: "krisflyer", ratio: 1, time: oneTwoDays },
  { from: "amex_mr", to: "asia_miles", ratio: 0.8, time: oneTwoDays },
  { from: "amex_mr", to: "lifemiles", ratio: 1, time: instant },
  { from: "amex_mr", to: "emirates", ratio: 0.8, time: instant },
  { from: "amex_mr", to: "qatar", ratio: 1, time: instant },
  // Chase Ultimate Rewards
  { from: "chase_ur", to: "united", ratio: 1, time: instant },
  { from: "chase_ur", to: "aeroplan", ratio: 1, time: instant },
  { from: "chase_ur", to: "flying_blue", ratio: 1, time: instant },
  { from: "chase_ur", to: "virgin", ratio: 1, time: instant },
  { from: "chase_ur", to: "avios_ba", ratio: 1, time: instant },
  { from: "chase_ur", to: "krisflyer", ratio: 1, time: oneTwoDays },
  { from: "chase_ur", to: "emirates", ratio: 1, time: instant },
  // Citi ThankYou
  { from: "citi_ty", to: "flying_blue", ratio: 1, time: instant },
  { from: "citi_ty", to: "virgin", ratio: 1, time: instant },
  { from: "citi_ty", to: "krisflyer", ratio: 1, time: oneTwoDays },
  { from: "citi_ty", to: "turkish", ratio: 1, time: oneTwoDays },
  { from: "citi_ty", to: "lifemiles", ratio: 1, time: instant },
  { from: "citi_ty", to: "asia_miles", ratio: 1, time: oneTwoDays },
  { from: "citi_ty", to: "qatar", ratio: 1, time: instant },
  { from: "citi_ty", to: "emirates", ratio: 0.8, time: instant },
  { from: "citi_ty", to: "aadvantage", ratio: 1, time: instant },
  // Capital One
  { from: "capone", to: "aeroplan", ratio: 1, time: instant },
  { from: "capone", to: "flying_blue", ratio: 1, time: instant },
  { from: "capone", to: "lifemiles", ratio: 1, time: instant },
  { from: "capone", to: "avios_ba", ratio: 1, time: instant },
  { from: "capone", to: "asia_miles", ratio: 1, time: oneTwoDays },
  { from: "capone", to: "emirates", ratio: 0.75, time: instant },
  { from: "capone", to: "krisflyer", ratio: 1, time: oneTwoDays },
  { from: "capone", to: "turkish", ratio: 1, time: oneTwoDays },
  { from: "capone", to: "virgin", ratio: 1, time: instant },
  // Bilt
  { from: "bilt", to: "aadvantage", ratio: 1, time: instant },
  { from: "bilt", to: "aeroplan", ratio: 1, time: instant },
  { from: "bilt", to: "flying_blue", ratio: 1, time: instant },
  { from: "bilt", to: "united", ratio: 1, time: instant },
  { from: "bilt", to: "turkish", ratio: 1, time: oneTwoDays },
  { from: "bilt", to: "virgin", ratio: 1, time: instant },
  { from: "bilt", to: "avios_ba", ratio: 1, time: instant },
  { from: "bilt", to: "emirates", ratio: 1, time: instant },
  { from: "bilt", to: "asia_miles", ratio: 1, time: oneTwoDays },
  // Amex Membership Rewards (Canada)
  { from: "amex_ca_mr", to: "aeroplan", ratio: 1, time: instant },
  { from: "amex_ca_mr", to: "avios_ba", ratio: 1, time: instant },
  { from: "amex_ca_mr", to: "flying_blue", ratio: 0.75, time: instant },
  { from: "amex_ca_mr", to: "asia_miles", ratio: 0.75, time: oneTwoDays },
  { from: "amex_ca_mr", to: "delta", ratio: 0.75, time: instant },
  // RBC Avion
  { from: "rbc_avion", to: "avios_ba", ratio: 1, time: instant },
  { from: "rbc_avion", to: "asia_miles", ratio: 1, time: oneTwoDays },
  { from: "rbc_avion", to: "aadvantage", ratio: 0.7, time: oneTwoDays },
];

export function partnersInto(airlineProgramId: string): TransferPartner[] {
  return TRANSFERS.filter((t) => t.to === airlineProgramId);
}

export function ratioLabel(ratio: number): string {
  if (ratio === 1) return "1:1";
  // Express as whole numbers, e.g. 0.8 -> 5:4, 0.75 -> 4:3
  for (let base = 1; base <= 20; base++) {
    const target = ratio * base;
    if (Math.abs(target - Math.round(target)) < 1e-9) return `${base}:${Math.round(target)}`;
  }
  return `1:${ratio}`;
}
