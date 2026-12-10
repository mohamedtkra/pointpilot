"use client";

import clsx from "clsx";
import { CalendarDays, TrendingDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { programName } from "@/lib/data/programs";
import type { CalendarMode, PriceCalendar as Calendar } from "@/lib/engine/calendar";
import { formatDay } from "@/lib/format";
import { formatMoney, formatPoints, formatPointsShort } from "@/lib/money";
import { tripToQuery } from "@/lib/trip-params";
import type { TripRequest } from "@/lib/types";
import { Card, Segmented } from "./ui";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function compactMoney(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency, notation: "compact", maximumFractionDigits: amount >= 1000 ? 1 : 0 }).format(amount);
}

/** Heat color: cheapest days green, priciest amber, in between neutral. */
function heat(ratio: number): string {
  if (ratio <= 0.2) return "bg-good-soft text-good border-good/30";
  if (ratio >= 0.8) return "bg-warn-soft text-warn border-warn/30";
  return "bg-surface-2 text-text border-transparent";
}

export function PriceCalendar({ trip }: { trip: TripRequest }) {
  const router = useRouter();
  const [calendar, setCalendar] = useState<Calendar | null>(null);
  const [failed, setFailed] = useState(false);
  const [mode, setMode] = useState<CalendarMode>("points");

  useEffect(() => {
    const controller = new AbortController();
    setCalendar(null);
    setFailed(false);
    fetch("/api/calendar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ trip }),
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error();
        const data = (await res.json()) as Calendar;
        setCalendar(data);
        if (!data.days.some((d) => d.award)) setMode("cash");
      })
      .catch((error: Error) => error.name !== "AbortError" && setFailed(true));
    return () => controller.abort();
  }, [trip]);

  if (failed) return null;
  if (!calendar) {
    return <Card className="h-80 animate-pulse p-5" aria-label="Loading price calendar" />;
  }

  if (calendar.days.every((d) => d.cash === null && !d.award)) return null;

  const value = (d: Calendar["days"][number]) => (mode === "cash" ? d.cash : d.award?.points ?? null);
  const values = calendar.days.map(value).filter((v): v is number => v !== null);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const best = calendar.bestWeek[mode];
  const cheaper = calendar.cheaperDates[mode];
  const m = Number(calendar.month.split("-")[1]);
  // The grid starts on the weekday of the first day shown (past days of this month are skipped).
  const leadingBlanks = calendar.days[0] ? new Date(`${calendar.days[0].date}T00:00:00Z`).getUTCDay() : 0;
  const fmt = (v: number) => (mode === "cash" ? formatMoney(v, calendar.currency) : `${formatPoints(v)} pts`);

  const goTo = (date: string) => router.push(`/results?${tripToQuery({ ...trip, date, flexDays: 0 })}`);

  return (
    <Card className="rise p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <CalendarDays className="size-5 text-brand" aria-hidden /> Cheapest days in {MONTHS[m - 1]}
        </h2>
        <div className="w-full sm:w-56">
          <Segmented
            name="Calendar prices"
            value={mode}
            options={[{ value: "points", label: "Points" }, { value: "cash", label: "Cash" }]}
            onChange={setMode}
          />
        </div>
      </div>

      {best && (
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-good-soft px-3 py-2 text-sm">
          <TrendingDown className="mt-0.5 size-4 shrink-0 text-good" aria-hidden />
          <span>
            <strong>Best week: {formatDay(best.start)} to {formatDay(best.end)}</strong>, about {fmt(best.average)} a day
            {best.savingVsSelected !== null && best.savingVsSelected > 0 && <> ({fmt(best.savingVsSelected)} less than your date)</>}.
          </span>
        </p>
      )}

      <div className="mt-4 grid grid-cols-7 gap-1 text-center sm:gap-1.5" role="grid" aria-label={`Prices for ${MONTHS[m - 1]}`}>
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="pb-1 text-[11px] font-semibold text-muted" aria-hidden>{d}</span>
        ))}
        {Array.from({ length: leadingBlanks }, (_, i) => <span key={`b${i}`} aria-hidden />)}
        {calendar.days.map((day) => {
          const v = value(day);
          const ratio = v === null || max === min ? 0.5 : (v - min) / (max - min);
          const inBest = !!best && day.date >= best.start && day.date <= best.end;
          const selected = day.date === trip.date;
          const label =
            v === null
              ? `${formatDay(day.date)}: no ${mode === "cash" ? "fares" : "award seats"} found`
              : `${formatDay(day.date)}: ${fmt(v)}${mode === "points" && day.award ? ` with ${programName(day.award.programId)}` : ""}`;
          return (
            <button
              key={day.date}
              type="button"
              role="gridcell"
              aria-label={label}
              aria-selected={selected}
              title={label}
              disabled={v === null}
              onClick={() => goTo(day.date)}
              className={clsx(
                "relative flex aspect-square min-h-11 flex-col items-center justify-center rounded-lg border text-[11px] leading-tight transition-transform sm:aspect-[4/3] sm:text-xs",
                v === null ? "border-transparent text-muted/50" : clsx(heat(ratio), "hover:scale-[1.04]"),
                selected && "ring-2 ring-brand ring-offset-1 ring-offset-surface",
              )}
            >
              <span className="font-semibold">{Number(day.date.slice(8))}</span>
              {v !== null && (
                <span className="tabular block text-[10px] tracking-tight sm:text-xs">
                  {mode === "cash" ? compactMoney(v, calendar.currency) : formatPointsShort(v)}
                </span>
              )}
              {inBest && <span className="absolute inset-x-1.5 bottom-0.5 h-0.5 rounded-full bg-good" aria-hidden />}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-good-soft ring-1 ring-good/40" /> Cheapest</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-warn-soft ring-1 ring-warn/40" /> Priciest</span>
        <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 rounded-full bg-good" /> Best week</span>
        <span>Tap a day to search it</span>
      </div>

      {cheaper.length > 0 && (
        <div className="mt-4 border-t border-border pt-4">
          <p className="text-sm font-semibold">Cheaper dates than {formatDay(trip.date)}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {cheaper.map((c) => (
              <button
                key={c.date}
                onClick={() => goTo(c.date)}
                className="rounded-xl border border-border px-3 py-2 text-left text-sm hover:border-brand/50 hover:bg-brand-soft"
              >
                <span className="block font-semibold">{formatDay(c.date)}</span>
                <span className="block text-xs text-good">Save {fmt(c.saving)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
