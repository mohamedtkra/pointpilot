"use client";

import clsx from "clsx";
import { BadgeCheck, CircleDollarSign, Info, Pencil, SearchX } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { track } from "@/lib/analytics";
import { airportLabel } from "@/lib/data/airports";
import { findProgram } from "@/lib/data/programs";
import { balanceEstimate } from "@/lib/engine/rank";
import { formatDay } from "@/lib/format";
import { RATES_NOTE } from "@/lib/money";
import { CABIN_LABEL, tripFromQuery } from "@/lib/trip-params";
import type { Answer, RankedOption } from "@/lib/types";
import { useWallet } from "@/lib/wallet";
import { BookingGuide } from "./booking-guide";
import { OptionCard } from "./option-card";
import { PriceCalendar } from "./price-calendar";
import { TripSearch } from "./trip-search";
import { Badge, ButtonLink, Card } from "./ui";
import { RouteArc, ValueCompare } from "./visuals";

type State = { status: "loading" } | { status: "error"; message: string } | { status: "done"; answer: Answer };

export function Results() {
  const params = useSearchParams();
  const query = params.toString();
  const trip = useMemo(() => tripFromQuery(new URLSearchParams(query)), [query]);
  const { balances } = useWallet();
  const balancesKey = JSON.stringify(balances);
  const [state, setState] = useState<State>({ status: "loading" });
  const [editing, setEditing] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [guide, setGuide] = useState<RankedOption | null>(null);

  useEffect(() => {
    if (!trip) return;
    const controller = new AbortController();
    setState({ status: "loading" });
    setShowAll(false);
    setEditing(false);
    track("trip_searched", { origin: trip.origin, destination: trip.destination, cabin: trip.cabin, travelers: trip.travelers, flexible: trip.flexDays > 0 });
    fetch("/api/search", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ trip, balances: JSON.parse(balancesKey) }),
      signal: controller.signal,
    })
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Search failed");
        const answer = body as Answer;
        setState({ status: "done", answer });
        track("answer_viewed", {
          verdict: answer.verdict.kind,
          option_count: answer.options.length,
          best_option_type: answer.options[0]?.kind ?? null,
          latency_ms: answer.latencyMs,
          sample_data: answer.sampleData,
        });
      })
      .catch((error: Error) => {
        if (error.name === "AbortError") return;
        setState({ status: "error", message: error.message });
        track("search_failed", { error_type: error.message.slice(0, 80) });
      });
    return () => controller.abort();
  }, [trip, balancesKey]);

  const balanceMap = useMemo(
    () => new Map(balances.map((b) => [b.programId, balanceEstimate(b)])),
    [balances],
  );
  const closeGuide = useCallback(() => setGuide(null), []);

  if (!trip) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <h1 className="mb-4 text-2xl font-bold">Where are you flying?</h1>
        <TripSearch />
      </div>
    );
  }

  const answer = state.status === "done" ? state.answer : null;
  const options = answer?.options ?? [];
  const visible = showAll ? options : options.slice(0, 3);
  const cheapestCash = options.filter((o) => o.kind === "cash").sort((a, b) => a.totalCash - b.totalCash)[0]?.totalCash;
  const compareAward = options.find((o) => o.kind === "award" && (balances.length === 0 || o.affordable));
  const comparePointValue = compareAward
    ? (findProgram(compareAward.paths[0]?.fromProgramId ?? compareAward.programId!)?.baselineCpp ?? 1.3) / 100
    : 0;
  const cashLink = `https://www.google.com/travel/flights?q=${encodeURIComponent(
    `Flights from ${trip.origin} to ${trip.destination} on ${trip.date} ${trip.cabin} ${trip.travelers} adults one way`,
  )}`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">
            {airportLabel(trip.origin)} <span className="text-muted">→</span> {airportLabel(trip.destination)}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {formatDay(trip.date)}
            {trip.flexDays ? " ± 3 days" : ""} · {trip.travelers} traveler{trip.travelers > 1 ? "s" : ""} · {CABIN_LABEL[trip.cabin]}
          </p>
        </div>
        <button
          onClick={() => setEditing((e) => !e)}
          aria-expanded={editing}
          className="inline-flex h-10 items-center gap-2 self-start rounded-xl border border-border bg-surface px-3 text-sm font-semibold hover:bg-surface-2 sm:self-auto"
        >
          <Pencil className="size-4" aria-hidden /> {editing ? "Close" : "Edit search"}
        </button>
      </div>

      <Card className="mt-4 px-4 py-3 sm:px-6">
        <RouteArc origin={trip.origin} destination={trip.destination} />
      </Card>

      {editing && (
        <div className="mt-4">
          <TripSearch initial={trip} compact />
        </div>
      )}

      <div className="mt-6 grid gap-4" aria-live="polite" aria-busy={state.status === "loading"}>
        {state.status === "loading" && <LoadingState />}

        {state.status === "error" && (
          <Card className="p-6 text-center">
            <SearchX className="mx-auto size-8 text-muted" aria-hidden />
            <p className="mt-3 font-semibold">{state.message}</p>
            <p className="mt-1 text-sm text-muted">Check the airports and date, then try again.</p>
            <button onClick={() => setEditing(true)} className="mt-4 text-sm font-semibold text-brand">Edit search</button>
          </Card>
        )}

        {answer && (
          <>
            {answer.sampleData && (
              <p className="flex items-start gap-2 rounded-xl border border-border bg-surface-2 px-3 py-2 text-sm text-muted">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                Prototype: these are realistic sample prices, not live availability.
              </p>
            )}

            <Card
              className={clsx(
                "rise p-5 sm:p-6",
                answer.verdict.kind === "use_points" ? "border-good/40" : answer.verdict.kind === "no_award" ? "border-warn/40" : "",
              )}
            >
              <div className="flex items-start gap-4">
                <span
                  className={clsx(
                    "grid size-11 shrink-0 place-items-center rounded-xl",
                    answer.verdict.kind === "use_points" ? "bg-good-soft text-good" : "bg-brand-soft text-brand",
                  )}
                >
                  {answer.verdict.kind === "use_points" ? <BadgeCheck className="size-5" aria-hidden /> : <CircleDollarSign className="size-5" aria-hidden />}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">Our verdict</p>
                  <h2 className="mt-1 text-balance text-xl font-bold leading-snug sm:text-2xl">{answer.verdict.headline}</h2>
                  <p className="mt-2 text-pretty text-muted">{answer.explanation}</p>
                </div>
              </div>
              {compareAward && cheapestCash !== undefined && (
                <ValueCompare
                  cash={cheapestCash}
                  awardTaxes={compareAward.totalCash}
                  awardPoints={compareAward.totalPoints}
                  pointValue={comparePointValue}
                  programId={compareAward.programId!}
                  currency={answer.currency}
                />
              )}
              {balances.length === 0 && (
                <div className="mt-4 flex flex-col gap-3 rounded-xl bg-brand-soft p-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm">Add your points to see which options you can already afford.</p>
                  <ButtonLink href="/wallet" className="h-9 shrink-0">Add my points</ButtonLink>
                </div>
              )}
            </Card>

            {options.length === 0 ? (
              <Card className="p-6 text-center">
                <p className="font-semibold">No flights found for this search.</p>
                <p className="mt-1 text-sm text-muted">Try flexible dates, more stops, or another cabin.</p>
              </Card>
            ) : (
              <>
                <div className="flex items-baseline justify-between">
                  <h2 className="text-lg font-semibold">Top options</h2>
                  <Badge>Prices in {answer.currency}</Badge>
                </div>
                <div className="grid gap-3">
                  {visible.map((option, i) => (
                    <OptionCard
                      key={option.id}
                      option={option}
                      currency={answer.currency}
                      rank={i}
                      hasBalances={balances.length > 0}
                      cashLink={cashLink}
                      sampleData={answer.sampleData}
                      onBook={() => {
                        setGuide(option);
                        track("guide_started", { program: option.programId ?? null, rank: i + 1, affordable: option.affordable });
                      }}
                    />
                  ))}
                </div>
                {options.length > 3 && (
                  <button onClick={() => setShowAll((s) => !s)} className="mx-auto h-10 rounded-xl px-4 text-sm font-semibold text-brand hover:bg-brand-soft">
                    {showAll ? "Show fewer options" : `Show ${options.length - 3} more options`}
                  </button>
                )}
                <p className="text-center text-xs text-muted">
                  Cash prices in {answer.currency} use {RATES_NOTE.toLowerCase()}. Award seats come from cached data, so we re-check before you transfer.{" "}
                  <Link href="/how-we-rank" className="underline underline-offset-2">How we rank</Link>
                </p>
              </>
            )}
            <PriceCalendar trip={trip} />
          </>
        )}
      </div>

      {guide && answer && (
        <BookingGuide
          option={guide}
          trip={trip}
          currency={answer.currency}
          cheapestCash={cheapestCash}
          balances={balanceMap}
          onClose={closeGuide}
        />
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="grid gap-3" role="status">
      <span className="sr-only">Comparing award seats and cash fares…</span>
      {[0, 1, 2].map((i) => (
        <div key={i} className={clsx("animate-pulse rounded-2xl border border-border bg-surface p-5", i === 0 ? "h-36" : "h-32")}>
          <div className="h-3 w-24 rounded bg-surface-2" />
          <div className="mt-4 h-6 w-56 max-w-full rounded bg-surface-2" />
          <div className="mt-3 h-3 w-72 max-w-full rounded bg-surface-2" />
        </div>
      ))}
    </div>
  );
}
