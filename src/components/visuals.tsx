"use client";

import clsx from "clsx";
import { Plane } from "lucide-react";
import { airlineBadge, PROGRAM_COLORS } from "@/lib/data/airlines";
import { distanceMiles, findAirport } from "@/lib/data/airports";
import { programName } from "@/lib/data/programs";
import { formatMoney, formatPoints } from "@/lib/money";

/** Airline code badges (or the provider's licensed logo), overlapping like avatars. */
export function AirlineMarks({ carriers, logoUrl, size = 28 }: { carriers: string[]; logoUrl?: string; size?: number }) {
  if (carriers.length === 0) return null;
  return (
    <span className="flex items-center" aria-label={`Operated by ${carriers.join(" and ")}`}>
      {carriers.slice(0, 3).map((name, i) => {
        const badge = airlineBadge(name);
        return logoUrl && i === 0 ? (
          // Provider-hosted logo; plain img keeps it off our image optimizer.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={name}
            src={logoUrl}
            alt=""
            width={size}
            height={size}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="rounded-full border-2 border-surface bg-white object-contain p-0.5"
            style={{ width: size, height: size }}
          />
        ) : (
          <span
            key={name}
            title={name}
            aria-hidden
            className={clsx("grid shrink-0 place-items-center rounded-full border-2 border-surface font-bold tracking-tight text-white", i > 0 && "-ml-2")}
            style={{ width: size, height: size, background: badge.color, fontSize: size * 0.36 }}
          >
            {badge.code}
          </span>
        );
      })}
    </span>
  );
}

export function ProgramBadge({ programId, size = 22 }: { programId: string; size?: number }) {
  const badge = PROGRAM_COLORS[programId] ?? { code: programName(programId).slice(0, 2).toUpperCase(), color: "#5b6478" };
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-md font-bold text-white"
      style={{ width: size, height: size, background: badge.color, fontSize: size * 0.4 }}
    >
      {badge.code}
    </span>
  );
}

/** The trip drawn as an arc between two airports, with distance. */
export function RouteArc({ origin, destination }: { origin: string; destination: string }) {
  const a = findAirport(origin);
  const b = findAirport(destination);
  if (!a || !b) return null;
  const miles = distanceMiles(a, b);
  return (
    <div className="flex items-center gap-3" role="img" aria-label={`${a.city} to ${b.city}, about ${formatPoints(miles)} miles`}>
      <div className="text-left">
        <p className="font-mono text-2xl font-bold leading-none tracking-tight sm:text-3xl">{a.code}</p>
        <p className="mt-1 max-w-[7rem] truncate text-xs text-muted">{a.city}</p>
      </div>
      <div className="relative flex-1">
        <svg viewBox="0 0 200 44" preserveAspectRatio="none" className="h-11 w-full overflow-visible" aria-hidden>
          <path d="M4 40 Q100 -8 196 40" fill="none" stroke="var(--border)" strokeWidth="2" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
          <circle cx="4" cy="40" r="3.5" fill="var(--brand)" />
          <circle cx="196" cy="40" r="3.5" fill="var(--brand)" />
        </svg>
        <span className="absolute left-1/2 top-0 grid size-8 -translate-x-1/2 -translate-y-1 place-items-center rounded-full bg-brand text-white shadow-sm">
          <Plane className="size-4" aria-hidden />
        </span>
        <p className="mt-0.5 text-center text-[11px] font-medium text-muted">{formatPoints(miles)} mi</p>
      </div>
      <div className="text-right">
        <p className="font-mono text-2xl font-bold leading-none tracking-tight sm:text-3xl">{b.code}</p>
        <p className="mt-1 max-w-[7rem] truncate text-xs text-muted">{b.city}</p>
      </div>
    </div>
  );
}

/**
 * Points vs cash as two bars on one scale. The award bar counts taxes plus the points
 * valued at the program's baseline, so the lengths compare real cost.
 */
export function ValueCompare({
  cash,
  awardTaxes,
  awardPoints,
  pointValue,
  programId,
  currency,
}: {
  cash: number;
  awardTaxes: number;
  awardPoints: number;
  pointValue: number;
  programId: string;
  currency: string;
}) {
  const awardCost = awardTaxes + awardPoints * pointValue;
  const max = Math.max(cash, awardCost, 1);
  const rows = [
    { label: "Pay cash", value: formatMoney(cash, currency), width: cash / max, tone: "bg-muted/60" },
    {
      label: `Use ${programName(programId)}`,
      value: `${formatPoints(awardPoints)} pts + ${formatMoney(awardTaxes, currency)}`,
      width: awardCost / max,
      tone: "bg-good",
    },
  ];
  return (
    <figure className="mt-4 grid gap-2.5">
      {rows.map((row) => (
        <div key={row.label} className="grid grid-cols-[6.5rem_1fr] items-center gap-3 text-sm sm:grid-cols-[8rem_1fr]">
          <span className="truncate font-medium">{row.label}</span>
          <div className="min-w-0">
            <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
              <div className={clsx("bar-grow h-full rounded-full", row.tone)} style={{ width: `${Math.max(4, row.width * 100)}%` }} />
            </div>
            <p className="tabular mt-1 text-xs text-muted">{row.value}</p>
          </div>
        </div>
      ))}
      <figcaption className="text-xs text-muted">
        Points are valued at {(pointValue * 100).toFixed(1)}¢ each, our baseline for this program, so both bars show real cost.
      </figcaption>
    </figure>
  );
}
