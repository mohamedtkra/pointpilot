import { USD_RATES } from "@/lib/money";
import type { Cabin, CashResult } from "@/lib/types";
import { datesInWindow, type CashProvider } from "./types";

/**
 * Duffel cash-fare adapter. Requires DUFFEL_API_KEY.
 * Duffel bills excess searches, so we only search up to 7 dates per request.
 */

const API = "https://api.duffel.com/air/offer_requests?return_offers=true";
const DUFFEL_CABIN: Record<Cabin, string> = { economy: "economy", premium: "premium_economy", business: "business", first: "first" };

type Offer = {
  id: string;
  total_amount: string;
  total_currency: string;
  owner?: { name?: string; logo_symbol_url?: string | null };
  slices?: { duration?: string; segments?: { marketing_carrier?: { name?: string } }[] }[];
};

export function isoDurationToMinutes(iso: string | undefined): number {
  const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/.exec(iso ?? "");
  if (!m) return 0;
  return Number(m[1] ?? 0) * 1440 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
}

export function parseDuffelOffers(offers: Offer[], date: string, cabin: Cabin, travelers: number): CashResult[] {
  return offers.map((offer) => {
    const slice = offer.slices?.[0];
    const segments = slice?.segments ?? [];
    const currency = offer.total_currency?.toUpperCase() ?? "USD";
    const total = Number(offer.total_amount) / (USD_RATES[currency] ?? 1);
    return {
      id: `duffel-${offer.id}`,
      date,
      cabin,
      totalUsd: Math.round(total / Math.max(1, travelers)),
      stops: Math.max(0, segments.length - 1),
      durationMinutes: isoDurationToMinutes(slice?.duration),
      carriers: [offer.owner?.name ?? segments[0]?.marketing_carrier?.name ?? "Airline"],
      logoUrl: offer.owner?.logo_symbol_url ?? undefined,
    };
  });
}

export function createDuffelProvider(apiKey: string): CashProvider {
  return {
    name: "duffel",
    async search(window) {
      const dates = datesInWindow(window.startDate, window.endDate).slice(0, 7);
      const perDate = await Promise.all(
        dates.map(async (date) => {
          const res = await fetch(API, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Duffel-Version": "v2",
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              data: {
                slices: [{ origin: window.origin, destination: window.destination, departure_date: date }],
                passengers: Array.from({ length: window.travelers }, () => ({ type: "adult" })),
                cabin_class: DUFFEL_CABIN[window.cabin],
              },
            }),
            signal: AbortSignal.timeout(8000),
          });
          if (!res.ok) throw new Error(`Duffel responded ${res.status}`);
          const body = (await res.json()) as { data?: { offers?: Offer[] } };
          return parseDuffelOffers(body.data?.offers ?? [], date, window.cabin, window.travelers);
        }),
      );
      return perDate.flat();
    },
  };
}
