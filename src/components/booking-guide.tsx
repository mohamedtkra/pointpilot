"use client";

import clsx from "clsx";
import { AlertTriangle, CheckCircle2, ExternalLink, Loader2, PartyPopper, ShieldCheck, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { airportLabel } from "@/lib/data/airports";
import { findProgram, programName } from "@/lib/data/programs";
import { formatDay } from "@/lib/format";
import { formatMoney, formatPoints } from "@/lib/money";
import { CABIN_LABEL } from "@/lib/trip-params";
import type { RankedOption, TripRequest } from "@/lib/types";
import { Button, inputClass } from "./ui";

const STEPS = ["Account", "Find seat", "Check & transfer", "Book", "Done"];

type Check = { state: "idle" | "checking" | "ok" | "gone" | "error"; at?: string };

export function BookingGuide({
  option,
  trip,
  currency,
  cheapestCash,
  balances,
  onClose,
}: {
  option: RankedOption;
  trip: TripRequest;
  currency: string;
  cheapestCash?: number;
  balances: Map<string, number>;
  onClose: () => void;
}) {
  const [step, setStep] = useState(0);
  const [check, setCheck] = useState<Check>({ state: "idle" });
  const [pathIndex, setPathIndex] = useState(0);
  const [code, setCode] = useState("");
  const [booked, setBooked] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const program = findProgram(option.programId!);
  const path = option.paths[pathIndex];
  const needsTransfer = path && path.fromProgramId !== option.programId;

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  useEffect(() => {
    track("guide_step_viewed", { step: step + 1, program: option.programId ?? null });
  }, [step, option.programId]);

  async function recheck() {
    setCheck({ state: "checking" });
    try {
      const res = await fetch("/api/recheck", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          award: { id: option.id, programId: option.programId, date: option.date, cabin: option.cabin, points: option.totalPoints },
          origin: trip.origin,
          destination: trip.destination,
          travelers: trip.travelers,
        }),
      });
      const body = (await res.json()) as { available?: boolean; checkedAt?: string };
      if (!res.ok) throw new Error();
      setCheck({ state: body.available ? "ok" : "gone", at: body.checkedAt });
      track(body.available ? "safety_check_passed" : "safety_check_failed", { program: option.programId ?? null });
    } catch {
      setCheck({ state: "error" });
    }
  }

  const savings = cheapestCash !== undefined ? Math.max(0, cheapestCash - option.totalCash) : undefined;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-stretch sm:justify-end" role="dialog" aria-modal="true" aria-labelledby="guide-title">
      <button aria-label="Close guide" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
      <div className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-surface shadow-2xl sm:max-h-none sm:max-w-[480px] sm:rounded-none sm:rounded-l-3xl">
        <div className="flex items-start justify-between gap-3 border-b border-border p-4 sm:p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">Booking guide</p>
            <h2 id="guide-title" className="mt-0.5 text-lg font-bold">
              {airportLabel(trip.origin)} → {airportLabel(trip.destination)}
            </h2>
            <p className="text-sm text-muted">
              {formatDay(option.date)} · {CABIN_LABEL[option.cabin]} · {programName(option.programId!)}
            </p>
          </div>
          <button ref={closeRef} onClick={onClose} aria-label="Close guide" className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-2">
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <ol className="flex gap-1 px-4 pt-4 sm:px-5" aria-label="Progress">
          {STEPS.map((label, i) => (
            <li key={label} className="flex-1" aria-current={i === step ? "step" : undefined}>
              <span className={clsx("block h-1.5 rounded-full", i <= step ? "bg-brand" : "bg-surface-2")} />
              <span className={clsx("mt-1.5 hidden text-[11px] font-medium sm:block", i === step ? "text-text" : "text-muted")}>{label}</span>
            </li>
          ))}
        </ol>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5" aria-live="polite">
          {step === 0 && (
            <Step title={`Open your ${program?.shortName} account`}>
              <p>
                You&apos;ll book this seat on {program?.name}. If you don&apos;t have an account yet, joining is free. Use your name exactly as it
                appears on your passport.
              </p>
              <ExternalButton href={program?.url ?? "#"}>Go to {program?.shortName}</ExternalButton>
            </Step>
          )}

          {step === 1 && (
            <Step title="Find the seat on the program's site">
              <p>Search for this trip, then look for an award at or below the price below:</p>
              <dl className="grid grid-cols-2 gap-3 rounded-xl bg-surface-2 p-3 text-sm">
                <Info label="Route" value={`${trip.origin} → ${trip.destination}`} />
                <Info label="Date" value={formatDay(option.date)} />
                <Info label="Cabin" value={CABIN_LABEL[option.cabin]} />
                <Info label="Travelers" value={String(option.travelers)} />
                <Info label="Points per traveler" value={formatPoints(option.totalPoints / option.travelers)} />
                <Info label="Taxes, total" value={formatMoney(option.totalCash, currency)} />
              </dl>
              <p className="text-muted">Flights shown: {option.carriers.join(" + ") || "partner airline"}.</p>
            </Step>
          )}

          {step === 2 && (
            <Step title="Check the seat, then transfer">
              <div className="flex gap-3 rounded-xl border border-warn/40 bg-warn-soft p-3 text-sm text-text">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
                <p>Point transfers usually can&apos;t be undone. Confirm the seat on the program&apos;s site before you move any points.</p>
              </div>

              {check.state !== "ok" && (
                <Button onClick={recheck} disabled={check.state === "checking"} className="w-full">
                  {check.state === "checking" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ShieldCheck className="size-4" aria-hidden />}
                  {check.state === "checking" ? "Checking the seat…" : "Re-check this seat now"}
                </Button>
              )}
              {check.state === "gone" && (
                <p role="alert" className="rounded-xl bg-bad-soft p-3 text-sm font-medium text-bad">
                  This seat is no longer available. Don&apos;t transfer points. Close the guide and pick another option.
                </p>
              )}
              {check.state === "error" && (
                <p role="alert" className="rounded-xl bg-bad-soft p-3 text-sm font-medium text-bad">
                  We couldn&apos;t re-check this seat. Don&apos;t transfer points yet; try again in a minute.
                </p>
              )}

              {check.state === "ok" && (
                <>
                  <p className="flex items-center gap-2 text-sm font-semibold text-good">
                    <CheckCircle2 className="size-4" aria-hidden /> Seat confirmed just now
                  </p>
                  {needsTransfer ? (
                    <>
                      {option.paths.length > 1 && (
                        <fieldset className="grid gap-2">
                          <legend className="mb-1 text-sm font-semibold">Transfer from</legend>
                          {option.paths.slice(0, 4).map((p, i) => {
                            const have = balances.get(p.fromProgramId) ?? 0;
                            return (
                              <label key={p.fromProgramId} className={clsx("flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 text-sm", i === pathIndex ? "border-brand bg-brand-soft" : "border-border")}>
                                <span className="flex items-center gap-2">
                                  <input type="radio" name="path" checked={i === pathIndex} onChange={() => setPathIndex(i)} className="accent-[var(--brand)]" />
                                  <span className="font-medium">{programName(p.fromProgramId)}</span>
                                  <span className="text-muted">{p.ratioLabel}</span>
                                </span>
                                <span className={clsx("tabular text-xs", have >= p.sourcePoints ? "text-good" : "text-muted")}>
                                  {have >= p.sourcePoints ? "Enough" : have > 0 ? `You have ${formatPoints(have)}` : "Not in wallet"}
                                </span>
                              </label>
                            );
                          })}
                        </fieldset>
                      )}
                      {path && path.fromProgramId !== option.programId && (
                        <ol className="list-decimal space-y-1.5 pl-5 text-sm">
                          <li>Sign in to {findProgram(path.fromProgramId)?.name}.</li>
                          <li>
                            Transfer <strong className="tabular">{formatPoints(path.sourcePoints)}</strong> points to {program?.shortName} ({path.ratioLabel}).
                          </li>
                          <li>{path.transferTime}. Then refresh your {program?.shortName} balance.</li>
                        </ol>
                      )}
                      {path && <ExternalButton href={findProgram(path.fromProgramId)?.url ?? "#"}>Open {programName(path.fromProgramId)}</ExternalButton>}
                    </>
                  ) : (
                    <p className="text-sm">No transfer needed: you&apos;ll pay with your {program?.shortName} balance.</p>
                  )}
                </>
              )}
            </Step>
          )}

          {step === 3 && (
            <Step title={`Book on ${program?.shortName}`}>
              <p>
                Go back to {program?.shortName}, select the flight, and pay {formatMoney(option.totalCash, currency)} in taxes and fees by card.
                You&apos;ll get a confirmation code by email.
              </p>
              <ExternalButton href={program?.url ?? "#"}>Open {program?.shortName}</ExternalButton>
            </Step>
          )}

          {step === 4 && (
            <Step title={booked ? "Enjoy your trip!" : "Did you book it?"}>
              {booked ? (
                <div className="grid place-items-center gap-3 py-6 text-center">
                  <PartyPopper className="size-10 text-brand" aria-hidden />
                  <p className="font-semibold">Trip saved.</p>
                  {savings !== undefined && savings > 0 && (
                    <p className="text-muted">You paid about {formatMoney(savings, currency)} less in cash than the cheapest fare.</p>
                  )}
                </div>
              ) : (
                <>
                  <p>Mark it as booked so we can track your savings. The confirmation code is optional and never leaves your browser.</p>
                  <label htmlFor="pnr" className="text-sm font-semibold">Confirmation code (optional)</label>
                  <input id="pnr" className={inputClass} maxLength={8} placeholder="ABC123" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
                  <Button
                    className="w-full"
                    onClick={() => {
                      setBooked(true);
                      track("trip_booked", {
                        program: option.programId ?? null,
                        travelers: option.travelers,
                        points: option.totalPoints,
                        has_code: code.length > 0,
                        savings: savings !== undefined ? Math.round(savings) : null,
                        currency,
                      });
                    }}
                  >
                    I booked this
                  </Button>
                </>
              )}
            </Step>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border p-4 sm:p-5">
          <Button variant="secondary" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
            Back
          </Button>
          {step < 4 ? (
            <Button
              onClick={() => setStep((s) => s + 1)}
              disabled={step === 2 && check.state !== "ok"}
              title={step === 2 && check.state !== "ok" ? "Re-check the seat first" : undefined}
            >
              Next
            </Button>
          ) : (
            <Button variant="secondary" onClick={onClose}>Close</Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 text-[15px] leading-relaxed">
      <h3 className="text-lg font-semibold">{title}</h3>
      {children}
    </section>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="tabular font-semibold">{value}</dd>
    </div>
  );
}

function ExternalButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold hover:bg-surface-2"
    >
      {children} <ExternalLink className="size-4" aria-hidden />
    </a>
  );
}
