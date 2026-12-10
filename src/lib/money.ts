/**
 * Approximate reference rates (units per 1 USD) for display only.
 * Prices are computed in USD and converted for the departure airport's currency.
 */
export const USD_RATES: Record<string, number> = {
  USD: 1,
  CAD: 1.37,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 152,
  SGD: 1.34,
  INR: 84,
  MXN: 18,
};

export const RATES_NOTE = "Approximate reference exchange rates";

export function fromUsd(amountUsd: number, currency: string): number {
  return amountUsd * (USD_RATES[currency] ?? 1);
}

export function formatMoney(amount: number, currency: string): string {
  const noCents = currency === "JPY" || amount >= 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: noCents ? 0 : 2,
    minimumFractionDigits: noCents ? 0 : 2,
  }).format(amount);
}

export function formatPoints(points: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(points));
}

export function formatPointsShort(points: number): string {
  if (points >= 1000) return `${Math.round(points / 100) / 10}k`.replace(".0k", "k");
  return String(points);
}
