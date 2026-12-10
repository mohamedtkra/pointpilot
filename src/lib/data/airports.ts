import type { Airport } from "@/lib/types";

/** Regions where trips can start in the prototype. Europe joins in beta, Asia in v1. */
export const ENABLED_ORIGIN_COUNTRIES = ["US", "CA"];

// Coordinates are approximate and only used to estimate distance in sample data.
export const AIRPORTS: Airport[] = [
  // North America
  { code: "JFK", city: "New York", country: "US", region: "north_america", currency: "USD", lat: 40.64, lon: -73.78 },
  { code: "EWR", city: "Newark", country: "US", region: "north_america", currency: "USD", lat: 40.69, lon: -74.17 },
  { code: "BOS", city: "Boston", country: "US", region: "north_america", currency: "USD", lat: 42.36, lon: -71.01 },
  { code: "IAD", city: "Washington", country: "US", region: "north_america", currency: "USD", lat: 38.95, lon: -77.46 },
  { code: "ORD", city: "Chicago", country: "US", region: "north_america", currency: "USD", lat: 41.98, lon: -87.9 },
  { code: "ATL", city: "Atlanta", country: "US", region: "north_america", currency: "USD", lat: 33.64, lon: -84.43 },
  { code: "MIA", city: "Miami", country: "US", region: "north_america", currency: "USD", lat: 25.79, lon: -80.29 },
  { code: "DFW", city: "Dallas", country: "US", region: "north_america", currency: "USD", lat: 32.9, lon: -97.04 },
  { code: "IAH", city: "Houston", country: "US", region: "north_america", currency: "USD", lat: 29.99, lon: -95.34 },
  { code: "DEN", city: "Denver", country: "US", region: "north_america", currency: "USD", lat: 39.86, lon: -104.67 },
  { code: "PHX", city: "Phoenix", country: "US", region: "north_america", currency: "USD", lat: 33.43, lon: -112.01 },
  { code: "LAX", city: "Los Angeles", country: "US", region: "north_america", currency: "USD", lat: 33.94, lon: -118.41 },
  { code: "SFO", city: "San Francisco", country: "US", region: "north_america", currency: "USD", lat: 37.62, lon: -122.38 },
  { code: "SEA", city: "Seattle", country: "US", region: "north_america", currency: "USD", lat: 47.45, lon: -122.31 },
  { code: "HNL", city: "Honolulu", country: "US", region: "oceania", currency: "USD", lat: 21.32, lon: -157.92 },
  { code: "YYZ", city: "Toronto", country: "CA", region: "north_america", currency: "CAD", lat: 43.68, lon: -79.63 },
  { code: "YUL", city: "Montreal", country: "CA", region: "north_america", currency: "CAD", lat: 45.47, lon: -73.74 },
  { code: "YVR", city: "Vancouver", country: "CA", region: "north_america", currency: "CAD", lat: 49.19, lon: -123.18 },
  { code: "YYC", city: "Calgary", country: "CA", region: "north_america", currency: "CAD", lat: 51.13, lon: -114.01 },
  { code: "MEX", city: "Mexico City", country: "MX", region: "latin_america", currency: "MXN", lat: 19.44, lon: -99.07 },
  { code: "CUN", city: "Cancun", country: "MX", region: "latin_america", currency: "MXN", lat: 21.04, lon: -86.87 },
  // Latin America
  { code: "BOG", city: "Bogota", country: "CO", region: "latin_america", currency: "USD", lat: 4.7, lon: -74.15 },
  { code: "LIM", city: "Lima", country: "PE", region: "latin_america", currency: "USD", lat: -12.02, lon: -77.11 },
  { code: "GRU", city: "Sao Paulo", country: "BR", region: "latin_america", currency: "USD", lat: -23.43, lon: -46.47 },
  // Europe
  { code: "LHR", city: "London", country: "GB", region: "europe", currency: "GBP", lat: 51.47, lon: -0.45 },
  { code: "CDG", city: "Paris", country: "FR", region: "europe", currency: "EUR", lat: 49.01, lon: 2.55 },
  { code: "AMS", city: "Amsterdam", country: "NL", region: "europe", currency: "EUR", lat: 52.31, lon: 4.76 },
  { code: "FRA", city: "Frankfurt", country: "DE", region: "europe", currency: "EUR", lat: 50.03, lon: 8.57 },
  { code: "MAD", city: "Madrid", country: "ES", region: "europe", currency: "EUR", lat: 40.47, lon: -3.56 },
  { code: "LIS", city: "Lisbon", country: "PT", region: "europe", currency: "EUR", lat: 38.77, lon: -9.13 },
  { code: "FCO", city: "Rome", country: "IT", region: "europe", currency: "EUR", lat: 41.8, lon: 12.25 },
  { code: "IST", city: "Istanbul", country: "TR", region: "europe", currency: "EUR", lat: 41.26, lon: 28.74 },
  // Middle East
  { code: "DXB", city: "Dubai", country: "AE", region: "middle_east", currency: "USD", lat: 25.25, lon: 55.36 },
  { code: "DOH", city: "Doha", country: "QA", region: "middle_east", currency: "USD", lat: 25.27, lon: 51.61 },
  // Asia
  { code: "HND", city: "Tokyo", country: "JP", region: "asia", currency: "JPY", lat: 35.55, lon: 139.78 },
  { code: "NRT", city: "Tokyo Narita", country: "JP", region: "asia", currency: "JPY", lat: 35.77, lon: 140.39 },
  { code: "ICN", city: "Seoul", country: "KR", region: "asia", currency: "USD", lat: 37.46, lon: 126.44 },
  { code: "HKG", city: "Hong Kong", country: "HK", region: "asia", currency: "USD", lat: 22.31, lon: 113.92 },
  { code: "SIN", city: "Singapore", country: "SG", region: "asia", currency: "SGD", lat: 1.36, lon: 103.99 },
  { code: "BKK", city: "Bangkok", country: "TH", region: "asia", currency: "USD", lat: 13.69, lon: 100.75 },
  { code: "DEL", city: "Delhi", country: "IN", region: "asia", currency: "INR", lat: 28.56, lon: 77.1 },
  { code: "BOM", city: "Mumbai", country: "IN", region: "asia", currency: "INR", lat: 19.09, lon: 72.87 },
  // Africa
  { code: "LOS", city: "Lagos", country: "NG", region: "africa", currency: "USD", lat: 6.58, lon: 3.32 },
  { code: "ACC", city: "Accra", country: "GH", region: "africa", currency: "USD", lat: 5.61, lon: -0.17 },
  { code: "DSS", city: "Dakar", country: "SN", region: "africa", currency: "USD", lat: 14.67, lon: -17.07 },
  { code: "ABJ", city: "Abidjan", country: "CI", region: "africa", currency: "USD", lat: 5.26, lon: -3.93 },
  { code: "CMN", city: "Casablanca", country: "MA", region: "africa", currency: "USD", lat: 33.37, lon: -7.59 },
  { code: "ADD", city: "Addis Ababa", country: "ET", region: "africa", currency: "USD", lat: 8.98, lon: 38.8 },
  { code: "NBO", city: "Nairobi", country: "KE", region: "africa", currency: "USD", lat: -1.32, lon: 36.93 },
  { code: "JNB", city: "Johannesburg", country: "ZA", region: "africa", currency: "USD", lat: -26.14, lon: 28.25 },
  { code: "OUA", city: "Ouagadougou", country: "BF", region: "africa", currency: "USD", lat: 12.35, lon: -1.51 },
  { code: "BKO", city: "Bamako", country: "ML", region: "africa", currency: "USD", lat: 12.53, lon: -7.95 },
  { code: "NIM", city: "Niamey", country: "NE", region: "africa", currency: "USD", lat: 13.48, lon: 2.18 },
  { code: "CKY", city: "Conakry", country: "GN", region: "africa", currency: "USD", lat: 9.58, lon: -13.61 },
  { code: "FNA", city: "Freetown", country: "SL", region: "africa", currency: "USD", lat: 8.62, lon: -13.2 },
  { code: "ROB", city: "Monrovia", country: "LR", region: "africa", currency: "USD", lat: 6.23, lon: -10.36 },
  { code: "BJL", city: "Banjul", country: "GM", region: "africa", currency: "USD", lat: 13.34, lon: -16.65 },
  { code: "NKC", city: "Nouakchott", country: "MR", region: "africa", currency: "USD", lat: 18.31, lon: -15.97 },
  { code: "LFW", city: "Lome", country: "TG", region: "africa", currency: "USD", lat: 6.17, lon: 1.25 },
  { code: "COO", city: "Cotonou", country: "BJ", region: "africa", currency: "USD", lat: 6.36, lon: 2.38 },
  { code: "ABV", city: "Abuja", country: "NG", region: "africa", currency: "USD", lat: 9.01, lon: 7.26 },
  { code: "DLA", city: "Douala", country: "CM", region: "africa", currency: "USD", lat: 4.01, lon: 9.72 },
  { code: "NSI", city: "Yaounde", country: "CM", region: "africa", currency: "USD", lat: 3.72, lon: 11.55 },
  { code: "LBV", city: "Libreville", country: "GA", region: "africa", currency: "USD", lat: 0.46, lon: 9.41 },
  { code: "FIH", city: "Kinshasa", country: "CD", region: "africa", currency: "USD", lat: -4.39, lon: 15.44 },
  { code: "LAD", city: "Luanda", country: "AO", region: "africa", currency: "USD", lat: -8.86, lon: 13.23 },
  { code: "KGL", city: "Kigali", country: "RW", region: "africa", currency: "USD", lat: -1.97, lon: 30.14 },
  { code: "EBB", city: "Entebbe", country: "UG", region: "africa", currency: "USD", lat: 0.04, lon: 32.44 },
  { code: "DAR", city: "Dar es Salaam", country: "TZ", region: "africa", currency: "USD", lat: -6.88, lon: 39.2 },
  { code: "ZNZ", city: "Zanzibar", country: "TZ", region: "africa", currency: "USD", lat: -6.22, lon: 39.22 },
  { code: "LUN", city: "Lusaka", country: "ZM", region: "africa", currency: "USD", lat: -15.33, lon: 28.45 },
  { code: "MPM", city: "Maputo", country: "MZ", region: "africa", currency: "USD", lat: -25.92, lon: 32.57 },
  { code: "CPT", city: "Cape Town", country: "ZA", region: "africa", currency: "USD", lat: -33.97, lon: 18.6 },
  { code: "CAI", city: "Cairo", country: "EG", region: "africa", currency: "USD", lat: 30.12, lon: 31.41 },
  { code: "ALG", city: "Algiers", country: "DZ", region: "africa", currency: "USD", lat: 36.69, lon: 3.22 },
  { code: "TUN", city: "Tunis", country: "TN", region: "africa", currency: "USD", lat: 36.85, lon: 10.23 },
  { code: "RAK", city: "Marrakech", country: "MA", region: "africa", currency: "USD", lat: 31.61, lon: -8.04 },
  // Oceania
  { code: "SYD", city: "Sydney", country: "AU", region: "oceania", currency: "USD", lat: -33.94, lon: 151.18 },
];

/** African airports with nonstop service from North America; every other African airport needs a connection. */
export const AFRICA_GATEWAYS = new Set(["LOS", "ACC", "DSS", "CMN", "ADD", "JNB", "NBO", "CAI", "ALG"]);

const BY_CODE = new Map(AIRPORTS.map((a) => [a.code, a]));

export function findAirport(code: string): Airport | undefined {
  return BY_CODE.get(code.trim().toUpperCase());
}

export function isEnabledOrigin(code: string): boolean {
  const airport = findAirport(code);
  return !!airport && ENABLED_ORIGIN_COUNTRIES.includes(airport.country);
}

export function distanceMiles(a: Airport, b: Airport): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * 3958.8 * Math.asin(Math.sqrt(h)));
}

export function airportLabel(code: string): string {
  const airport = findAirport(code);
  return airport ? `${airport.city} (${airport.code})` : code;
}
