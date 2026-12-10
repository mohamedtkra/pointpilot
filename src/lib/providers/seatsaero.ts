import { USD_RATES } from "@/lib/money";
import type { AwardResult, Cabin } from "@/lib/types";
import type { AwardProvider, SearchWindow } from "./types";

/**
 * seats.aero cached-search adapter. Requires SEATS_AERO_API_KEY.
 * Field names follow seats.aero's partner API; parsing is defensive because the
 * adapter has not yet been run against a live account.
 */

const API = "https://seats.aero/partnerapi/search";

const CABIN_LETTER: Record<Cabin, string> = { economy: "Y", premium: "W", business: "J", first: "F" };

// seats.aero source name -> PointPilot program id
export const SOURCE_TO_PROGRAM: Record<string, string> = {
  aeroplan: "aeroplan",
  united: "united",
  flyingblue: "flying_blue",
  virginatlantic: "virgin",
  american: "aadvantage",
  delta: "delta",
  singapore: "krisflyer",
  lifemiles: "lifemiles",
  turkish: "turkish",
  emirates: "emirates",
  qatar: "qatar",
};

type Row = Record<string, unknown>;

function num(value: unknown): number {
  const n = typeof value === "string" ? Number(value.replace(/,/g, "")) : Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function parseSeatsAeroRows(rows: Row[], cabin: Cabin, travelers: number, now = Date.now()): AwardResult[] {
  const L = CABIN_LETTER[cabin];
  const results: AwardResult[] = [];
  for (const row of rows) {
    const route = (row.Route ?? {}) as Row;
    const source = String(row.Source ?? route.Source ?? "").toLowerCase();
    const programId = SOURCE_TO_PROGRAM[source];
    if (!programId || row[`${L}Available`] !== true) continue;

    const seatsLeft = num(row[`${L}RemainingSeats`]);
    if (seatsLeft > 0 && seatsLeft < travelers) continue;

    // Taxes arrive in the smallest currency unit of TaxesCurrency.
    const currency = String(row.TaxesCurrency ?? "USD").toUpperCase();
    const taxes = num(row[`${L}TotalTaxes`]) / 100;
    const taxesUsd = taxes / (USD_RATES[currency] ?? 1);

    const updated = Date.parse(String(row.UpdatedAt ?? ""));
    const airlines = String(row[`${L}Airlines`] ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    results.push({
      id: `sa-${String(row.ID ?? `${source}-${row.Date}`)}`,
      programId,
      date: String(row.Date ?? "").slice(0, 10),
      cabin,
      points: num(row[`${L}MileageCost`]),
      taxesUsd: Math.round(taxesUsd),
      seatsLeft: seatsLeft || travelers,
      stops: row[`${L}Direct`] === true ? 0 : 1,
      durationMinutes: 0,
      carriers: airlines,
      dataAgeMinutes: Number.isFinite(updated) ? Math.max(0, Math.round((now - updated) / 60000)) : 60,
    });
  }
  return results.filter((r) => r.points > 0 && r.date);
}

export function createSeatsAeroProvider(apiKey: string): AwardProvider {
  async function fetchRows(window: SearchWindow): Promise<Row[]> {
    const params = new URLSearchParams({
      origin_airport: window.origin,
      destination_airport: window.destination,
      start_date: window.startDate,
      end_date: window.endDate,
      cabin: window.cabin,
      take: "500",
    });
    const res = await fetch(`${API}?${params}`, {
      headers: { "Partner-Authorization": apiKey, accept: "application/json" },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`seats.aero responded ${res.status}`);
    const body = (await res.json()) as { data?: Row[] };
    return body.data ?? [];
  }

  return {
    name: "seats.aero",
    async search(window) {
      return parseSeatsAeroRows(await fetchRows(window), window.cabin, window.travelers);
    },
    async recheck(award, window) {
      const rows = await fetchRows({ ...window, startDate: award.date, endDate: award.date });
      return parseSeatsAeroRows(rows, award.cabin, window.travelers).some(
        (r) => r.programId === award.programId && r.date === award.date,
      );
    },
  };
}
