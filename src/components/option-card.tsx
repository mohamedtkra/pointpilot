"use client";

import clsx from "clsx";
import { Clock, CreditCard, ExternalLink, Plane, Sparkles } from "lucide-react";
import { findProgram, programName } from "@/lib/data/programs";
import { formatAge, formatDay, formatDuration, formatStops } from "@/lib/format";
import { formatMoney, formatPoints } from "@/lib/money";
import type { RankedOption } from "@/lib/types";
import { Badge, Button } from "./ui";

export function OptionCard({
  option,
  currency,
  rank,
  hasBalances,
  onBook,
  cashLink,
}: {
  option: RankedOption;
  currency: string;
  rank: number;
  hasBalances: boolean;
  onBook: () => void;
  cashLink: string;
}) {
  const award = option.kind === "award";
  const path = option.paths[0];
  const best = rank === 0;
  const baseline = findProgram(path?.fromProgramId ?? option.programId ?? "")?.baselineCpp ?? 1.3;

  return (
    <article
      className={clsx(
        "rounded-2xl border bg-surface p-4 shadow-card sm:p-5",
        best ? "border-brand/50 ring-1 ring-brand/20" : "border-border",
      )}
      aria-label={`Option ${rank + 1}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        {best && (
          <Badge tone="brand">
            <Sparkles className="size-3" aria-hidden /> Best match
          </Badge>
        )}
        <Badge tone={award ? "good" : "neutral"}>
          {award ? <Plane className="size-3" aria-hidden /> : <CreditCard className="size-3" aria-hidden />}
          {award ? programName(option.programId!) : "Cash fare"}
        </Badge>
        {award && option.cpp !== undefined && (
          <Badge tone={option.cpp >= baseline ? "good" : "warn"}>{option.cpp.toFixed(1)}¢ per point</Badge>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="tabular text-2xl font-bold tracking-tight sm:text-[28px]">
            {award ? (
              <>
                {formatPoints(option.totalPoints)} <span className="text-base font-semibold text-muted">pts</span>
                <span className="text-base font-semibold text-muted"> + </span>
                {formatMoney(option.totalCash, currency)}
              </>
            ) : (
              formatMoney(option.totalCash, currency)
            )}
          </p>
          <p className="mt-1 text-sm text-muted">
            Total for {option.travelers} traveler{option.travelers > 1 ? "s" : ""}
            {award ? ", taxes and surcharges included" : ", taxes included"}
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="font-medium">{formatDay(option.date)}</span>
            <span className="text-muted">{formatStops(option.stops)}</span>
            {option.durationMinutes > 0 && <span className="text-muted">{formatDuration(option.durationMinutes)}</span>}
            {option.carriers.length > 0 && <span className="text-muted">{option.carriers.join(" + ")}</span>}
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:items-end">
          {award ? (
            <Button onClick={onBook} className="w-full sm:w-auto">Book with guide</Button>
          ) : (
            <a
              href={cashLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold hover:bg-surface-2 sm:w-auto"
            >
              See cash fares <ExternalLink className="size-4" aria-hidden />
            </a>
          )}
        </div>
      </div>

      {award && (
        <div className="mt-4 grid gap-2 border-t border-border pt-3 text-sm sm:grid-cols-[1fr_auto] sm:items-center">
          <p className={clsx(option.affordable ? "text-good" : "text-muted")}>
            {!hasBalances && path && option.paths.some((p) => p.fromProgramId !== option.programId)
              ? `Transfer from ${option.paths.slice(0, 3).map((p) => programName(p.fromProgramId)).join(", ")}`
              : path
              ? path.fromProgramId === option.programId
                ? `${option.affordable ? "Pay" : "Needs"} ${formatPoints(path.sourcePoints)} from your ${programName(path.fromProgramId)} balance`
                : `${option.affordable ? "Transfer" : hasBalances ? "Needs" : "Transfer"} ${formatPoints(path.sourcePoints)} ${programName(path.fromProgramId)} points (${path.ratioLabel})`
              : `Book directly with ${programName(option.programId!)}`}
            {option.affordable && " · you have enough"}
          </p>
          <p className="flex items-center gap-1 text-xs text-muted">
            <Clock className="size-3.5" aria-hidden />
            {option.seatsLeft !== undefined && `${option.seatsLeft} seat${option.seatsLeft > 1 ? "s" : ""} seen · `}
            checked {formatAge(option.dataAgeMinutes ?? 0)}
          </p>
        </div>
      )}
    </article>
  );
}
