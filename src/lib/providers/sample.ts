import { AFRICA_GATEWAYS, distanceMiles, findAirport } from "@/lib/data/airports";
import { PROGRAM_CARRIERS } from "@/lib/data/programs";
import type { AwardResult, Cabin, CashResult, Region } from "@/lib/types";
import { datesInWindow, type AwardProvider, type CashProvider, type SearchWindow } from "./types";

/**
 * Deterministic, realistic-looking sample data so the prototype works without
 * paid data. The same search always returns the same results.
 */

function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Stable pseudo-random number in [0, 1) for a key. */
function rand(key: string): number {
  return hash(key) / 4294967296;
}

const CABIN_POINTS: Record<Cabin, number> = { economy: 1, premium: 1.6, business: 2.4, first: 3.5 };
const CABIN_CASH: Record<Cabin, number> = { economy: 1, premium: 2.2, business: 6.5, first: 10 };

// Programs whose partner flights always connect through a hub for these regions.
const ALWAYS_CONNECTS: Record<string, Region[]> = {
  turkish: ["europe", "africa", "asia", "middle_east"],
  emirates: ["europe", "africa", "asia", "middle_east"],
  qatar: ["europe", "africa", "asia", "middle_east"],
  krisflyer: ["europe", "oceania"],
  asia_miles: ["europe", "oceania"],
  lifemiles: ["africa", "asia"],
};

// Airlines selling nonstop or one-stop cash fares from North America to each region.
const CASH_CARRIERS: Record<Region, string[]> = {
  north_america: ["United", "American", "Delta", "Air Canada", "Alaska"],
  europe: ["Delta", "United", "American", "Air France", "British Airways", "Lufthansa", "KLM"],
  asia: ["United", "Delta", "ANA", "Japan Airlines", "Korean Air", "Air Canada"],
  middle_east: ["Emirates", "Qatar Airways", "Etihad", "Turkish Airlines"],
  africa: ["Air France", "Brussels Airlines", "Turkish Airlines", "Royal Air Maroc", "Ethiopian", "Delta"],
  latin_america: ["American", "United", "Delta", "Copa", "Avianca"],
  oceania: ["United", "Qantas", "Air New Zealand", "Delta"],
};
const CABIN_AVAILABILITY: Record<Cabin, number> = { economy: 0.7, premium: 0.45, business: 0.5, first: 0.25 };

// How each program prices relative to a distance-based chart (dynamic programs cost more).
const PROGRAM_PRICE: Record<string, number> = {
  aeroplan: 1, united: 1.25, flying_blue: 1.05, virgin: 0.9, avios_ba: 1.05, aadvantage: 1.05,
  delta: 1.4, ana: 0.85, krisflyer: 1.1, asia_miles: 0.95, lifemiles: 1, turkish: 0.8,
  emirates: 1.3, qatar: 1,
};

// Carrier-imposed surcharges per traveler, in USD (economy, scaled up for premium cabins).
const PROGRAM_SURCHARGE: Record<string, number> = {
  flying_blue: 140, avios_ba: 260, virgin: 230, emirates: 160, qatar: 90, delta: 20,
  aadvantage: 40, united: 15, aeroplan: 60, ana: 70, krisflyer: 60, asia_miles: 80,
  lifemiles: 30, turkish: 50,
};

function baseEconomyPoints(miles: number): number {
  if (miles < 700) return 10000;
  if (miles < 1500) return 15000;
  if (miles < 3000) return 25000;
  if (miles < 4500) return 35000;
  if (miles < 6000) return 45000;
  if (miles < 8000) return 55000;
  return 70000;
}

function roundPoints(points: number): number {
  return Math.round(points / 500) * 500;
}

function routeInfo(window: SearchWindow) {
  const origin = findAirport(window.origin);
  const destination = findAirport(window.destination);
  if (!origin || !destination) return null;
  const miles = distanceMiles(origin, destination);
  const region: Region =
    destination.region === "north_america" && origin.country === destination.country ? "north_america" : destination.region;
  // Smaller African airports have no nonstop flights from North America.
  const connectionOnly = destination.region === "africa" && !AFRICA_GATEWAYS.has(destination.code);
  return { miles, region, connectionOnly };
}

function duration(miles: number, stops: number): number {
  return Math.round((miles / 500) * 60 + stops * 110 + 45);
}

export const sampleAwardProvider: AwardProvider = {
  name: "sample",

  async search(window) {
    const route = routeInfo(window);
    if (!route) return [];
    const results: AwardResult[] = [];
    const programs = Object.keys(PROGRAM_CARRIERS).filter((id) => PROGRAM_CARRIERS[id][route.region]);

    for (const date of datesInWindow(window.startDate, window.endDate)) {
      for (const programId of programs) {
        const key = `${window.origin}-${window.destination}-${date}-${window.cabin}-${programId}`;
        if (rand(`${key}-avail`) > CABIN_AVAILABILITY[window.cabin]) continue;
        const seatsLeft = 1 + Math.floor(rand(`${key}-seats`) * 4);
        if (seatsLeft < window.travelers) continue;

        const carriers = PROGRAM_CARRIERS[programId][route.region] ?? [];
        const mustConnect = route.connectionOnly || (ALWAYS_CONNECTS[programId]?.includes(route.region) ?? false);
        const stops = route.miles < 900 ? 0 : !mustConnect && rand(`${key}-stops`) < 0.45 ? 0 : 1;
        const jitter = 0.9 + rand(`${key}-price`) * 0.3;
        const points = roundPoints(
          baseEconomyPoints(route.miles) * CABIN_POINTS[window.cabin] * (PROGRAM_PRICE[programId] ?? 1) * jitter,
        );
        const cabinFactor = window.cabin === "economy" ? 1 : window.cabin === "premium" ? 1.8 : 2.6;
        const taxesUsd = Math.round(35 + (PROGRAM_SURCHARGE[programId] ?? 50) * cabinFactor * (route.miles > 2500 ? 1 : 0.4));

        results.push({
          id: `award-${hash(key).toString(36)}`,
          programId,
          date,
          cabin: window.cabin,
          points,
          taxesUsd,
          seatsLeft,
          stops,
          durationMinutes: duration(route.miles, stops),
          carriers: stops === 0 ? carriers.slice(0, 1) : carriers.slice(0, 2),
          dataAgeMinutes: 4 + Math.floor(rand(`${key}-age`) * 170),
        });
      }
    }
    return results;
  },

  async recheck(award) {
    // About 1 in 8 sampled seats "disappear", so the safety check can be tried in the prototype.
    return rand(`${award.id}-recheck`) > 0.125;
  },
};

export const sampleCashProvider: CashProvider = {
  name: "sample",

  async search(window) {
    const route = routeInfo(window);
    if (!route) return [];
    const results: CashResult[] = [];
    const carriers = CASH_CARRIERS[route.region];

    for (const date of datesInWindow(window.startDate, window.endDate)) {
      for (let n = 0; n < 3; n++) {
        const key = `${window.origin}-${window.destination}-${date}-${window.cabin}-cash-${n}`;
        const stops = route.miles < 900 ? 0 : n === 0 && !route.connectionOnly ? 0 : 1;
        // Thin routes (connection-only airports) cost more than gateway routes.
        const base = (100 + route.miles * 0.1) * (route.connectionOnly ? 1.45 : 1);
        const jitter = 0.8 + rand(`${key}-price`) * 0.5 - (stops ? 0.08 : 0);
        const carrier = carriers[Math.floor(rand(`${key}-carrier`) * carriers.length)] ?? "Partner airline";
        results.push({
          id: `cash-${hash(key).toString(36)}`,
          date,
          cabin: window.cabin,
          totalUsd: Math.round(base * CABIN_CASH[window.cabin] * jitter),
          stops,
          durationMinutes: duration(route.miles, stops),
          carriers: [carrier],
        });
      }
    }
    return results;
  },
};
