import type { Cabin, Priority, TripRequest } from "@/lib/types";

const CABINS: Cabin[] = ["economy", "premium", "business", "first"];
const PRIORITIES: Priority[] = ["lowest_cost", "fewest_points", "fastest", "best_seat"];

export function defaultDate(daysAhead = 60): string {
  return new Date(Date.now() + daysAhead * 864e5).toISOString().slice(0, 10);
}

export const DEFAULT_TRIP: TripRequest = {
  origin: "",
  destination: "",
  date: "",
  flexDays: 3,
  travelers: 1,
  cabin: "economy",
  priority: "lowest_cost",
  maxStops: 1,
};

export function tripToQuery(trip: TripRequest): string {
  return new URLSearchParams({
    o: trip.origin,
    d: trip.destination,
    date: trip.date,
    flex: String(trip.flexDays),
    n: String(trip.travelers),
    cabin: trip.cabin,
    p: trip.priority,
    stops: String(trip.maxStops),
  }).toString();
}

export function tripFromQuery(params: URLSearchParams): TripRequest | null {
  const origin = params.get("o")?.toUpperCase() ?? "";
  const destination = params.get("d")?.toUpperCase() ?? "";
  const date = params.get("date") ?? "";
  if (!origin || !destination || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const cabin = params.get("cabin") as Cabin;
  const priority = params.get("p") as Priority;
  const travelers = Math.min(9, Math.max(1, Number(params.get("n")) || 1));
  const stops = Number(params.get("stops"));
  return {
    origin,
    destination,
    date,
    flexDays: params.get("flex") === "0" ? 0 : 3,
    travelers,
    cabin: CABINS.includes(cabin) ? cabin : "economy",
    priority: PRIORITIES.includes(priority) ? priority : "lowest_cost",
    maxStops: stops === 0 || stops === 2 ? stops : 1,
  };
}

export const CABIN_LABEL: Record<Cabin, string> = {
  economy: "Economy",
  premium: "Premium",
  business: "Business",
  first: "First",
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  lowest_cost: "Lowest total cost",
  fewest_points: "Fewest points",
  fastest: "Fastest trip",
  best_seat: "Fewest stops",
};
