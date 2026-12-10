"use client";

import { ArrowLeftRight, Loader2, Minus, Plus, Search, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { track } from "@/lib/analytics";
import { findAirport, isEnabledOrigin } from "@/lib/data/airports";
import { CABIN_LABEL, DEFAULT_TRIP, defaultDate, PRIORITY_LABEL, tripToQuery } from "@/lib/trip-params";
import type { Cabin, Priority, TripRequest } from "@/lib/types";
import { AirportInput } from "./airport-input";
import { Button, Card, Field, inputClass, Segmented } from "./ui";

export function TripSearch({ initial, compact = false }: { initial?: TripRequest; compact?: boolean }) {
  const router = useRouter();
  const [trip, setTrip] = useState<TripRequest>(initial ?? { ...DEFAULT_TRIP, date: defaultDate() });
  const [text, setText] = useState("");
  const [parsing, setParsing] = useState(false);
  const [airportKey, setAirportKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const set = <K extends keyof TripRequest>(key: K, value: TripRequest[K]) => setTrip((t) => ({ ...t, [key]: value }));

  async function fillFromText() {
    if (text.trim().length < 3) return;
    setParsing(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/parse", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error("parse failed");
      const parsed = (await res.json()) as Partial<Record<keyof TripRequest, unknown>>;
      const next = { ...trip };
      if (typeof parsed.origin === "string" && isEnabledOrigin(parsed.origin)) next.origin = parsed.origin;
      if (typeof parsed.destination === "string") next.destination = parsed.destination;
      if (typeof parsed.date === "string" && parsed.date >= new Date().toISOString().slice(0, 10)) next.date = parsed.date;
      if (typeof parsed.travelers === "number") next.travelers = parsed.travelers;
      if (typeof parsed.cabin === "string") next.cabin = parsed.cabin as Cabin;
      setTrip(next);
      setAirportKey((k) => k + 1);
      const filled = ["origin", "destination", "date", "travelers", "cabin"].filter((k) => parsed[k as keyof TripRequest] != null).length;
      setMessage(filled ? "We filled in what we understood. Check the details below." : "We couldn't read that. Try \"2 of us from Toronto to Tokyo in April, business\".");
      track("trip_parsed", { fields_filled: filled });
    } catch {
      setError("We couldn't read that right now. Please fill in the form below.");
    } finally {
      setParsing(false);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!trip.origin || !isEnabledOrigin(trip.origin)) return setError("Choose a departure airport in the US or Canada.");
    if (!trip.destination || !findAirport(trip.destination)) return setError("Choose where you want to go.");
    if (trip.origin === trip.destination) return setError("Departure and destination must be different.");
    if (!trip.date || trip.date < new Date().toISOString().slice(0, 10)) return setError("Choose a date in the future.");
    setError(null);
    router.push(`/results?${tripToQuery(trip)}`);
  }

  return (
    <Card className={compact ? "p-4 sm:p-5" : "p-4 sm:p-6"}>
      {!compact && (
        <div className="mb-5">
          <label htmlFor="trip-text" className="flex items-center gap-1.5 text-sm font-semibold">
            <Sparkles className="size-4 text-brand" aria-hidden /> Describe your trip
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              id="trip-text"
              className={inputClass}
              placeholder="2 of us from Toronto to Tokyo in April, business"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void fillFromText();
                }
              }}
            />
            <Button type="button" variant="secondary" onClick={fillFromText} disabled={parsing || text.trim().length < 3} className="sm:w-40">
              {parsing ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              {parsing ? "Reading…" : "Fill it in"}
            </Button>
          </div>
          {message && <p className="mt-2 text-sm text-muted" role="status">{message}</p>}
          <div className="mt-5 flex items-center gap-3 text-xs font-medium uppercase tracking-wide text-muted">
            <span className="h-px flex-1 bg-border" /> or fill in the details <span className="h-px flex-1 bg-border" />
          </div>
        </div>
      )}

      <form onSubmit={submit} noValidate className="grid gap-4">
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <Field label="From" htmlFor="origin">
            <AirportInput key={`o-${airportKey}`} id="origin" value={trip.origin} onChange={(c) => set("origin", c)} originsOnly placeholder="City or airport in US or Canada" />
          </Field>
          <button
            type="button"
            aria-label="Swap departure and destination"
            onClick={() => {
              if (!isEnabledOrigin(trip.destination)) return setError("Trips must start in the US or Canada for now.");
              setTrip((t) => ({ ...t, origin: t.destination, destination: t.origin }));
              setAirportKey((k) => k + 1);
            }}
            className="hidden size-11 place-items-center rounded-xl border border-border text-muted hover:text-text sm:grid"
          >
            <ArrowLeftRight className="size-4" aria-hidden />
          </button>
          <Field label="To" htmlFor="destination">
            <AirportInput key={`d-${airportKey}`} id="destination" value={trip.destination} onChange={(c) => set("destination", c)} placeholder="Anywhere in the world" />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 [&>*:nth-child(-n+2)]:col-span-2 sm:[&>*:nth-child(-n+2)]:col-span-1">
          <Field label="Date" htmlFor="date">
            <input
              id="date"
              type="date"
              className={inputClass}
              min={new Date().toISOString().slice(0, 10)}
              value={trip.date}
              onChange={(e) => set("date", e.target.value)}
            />
          </Field>
          <Field label="Flexible" htmlFor="flex">
            <Segmented
              name="Flexible dates"
              value={String(trip.flexDays) as "0" | "3"}
              options={[{ value: "0", label: "Exact" }, { value: "3", label: "± 3 days" }]}
              onChange={(v) => set("flexDays", v === "3" ? 3 : 0)}
            />
          </Field>
          <Field label="Travelers" htmlFor="travelers">
            <div className="flex h-11 items-center justify-between rounded-xl border border-border bg-surface px-1">
              <button type="button" aria-label="One fewer traveler" disabled={trip.travelers <= 1} onClick={() => set("travelers", trip.travelers - 1)} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-2 disabled:opacity-40">
                <Minus className="size-4" aria-hidden />
              </button>
              <output id="travelers" aria-live="polite" className="tabular text-[15px] font-semibold">{trip.travelers}</output>
              <button type="button" aria-label="One more traveler" disabled={trip.travelers >= 9} onClick={() => set("travelers", trip.travelers + 1)} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-2 disabled:opacity-40">
                <Plus className="size-4" aria-hidden />
              </button>
            </div>
          </Field>
          <Field label="Max stops" htmlFor="stops">
            <select id="stops" className={inputClass} value={trip.maxStops} onChange={(e) => set("maxStops", Number(e.target.value) as 0 | 1 | 2)}>
              <option value={0}>Nonstop only</option>
              <option value={1}>Up to 1 stop</option>
              <option value={2}>Up to 2 stops</option>
            </select>
          </Field>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          <Field label="Cabin" htmlFor="cabin">
            <Segmented
              name="Cabin"
              value={trip.cabin}
              options={(Object.keys(CABIN_LABEL) as Cabin[]).map((c) => ({ value: c, label: CABIN_LABEL[c] }))}
              onChange={(v) => set("cabin", v)}
            />
          </Field>
          <Field label="What matters most" htmlFor="priority">
            <select id="priority" className={inputClass} value={trip.priority} onChange={(e) => set("priority", e.target.value as Priority)}>
              {(Object.keys(PRIORITY_LABEL) as Priority[]).map((p) => (
                <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>
              ))}
            </select>
          </Field>
        </div>

        {error && <p role="alert" className="rounded-xl bg-bad-soft px-3 py-2 text-sm font-medium text-bad">{error}</p>}

        <Button type="submit" className="h-12 w-full text-[15px]">
          <Search className="size-4" aria-hidden /> Compare points and cash
        </Button>
      </form>
    </Card>
  );
}
