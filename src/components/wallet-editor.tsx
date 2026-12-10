"use client";

import clsx from "clsx";
import { Check, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { PROGRAMS } from "@/lib/data/programs";
import { formatPoints } from "@/lib/money";
import type { Balance, BalanceRange, Program } from "@/lib/types";
import { daysSince, useWallet } from "@/lib/wallet";
import { Badge, inputClass } from "./ui";

const RANGES: { value: BalanceRange; label: string }[] = [
  { value: "0-50k", label: "Under 50k" },
  { value: "50k-100k", label: "50k to 100k" },
  { value: "100k-250k", label: "100k to 250k" },
  { value: "250k+", label: "250k+" },
];

const GROUPS: { title: string; hint: string; filter: (p: Program) => boolean }[] = [
  { title: "Bank points (US)", hint: "Transfer to airline partners", filter: (p) => p.kind === "bank" && p.countries.includes("US") },
  { title: "Bank points (Canada)", hint: "Transfer to airline partners", filter: (p) => p.kind === "bank" && p.countries.includes("CA") },
  { title: "Airline miles", hint: "Points already in an airline program", filter: (p) => p.kind === "airline" },
];

function ProgramRow({ program, balance }: { program: Program; balance?: Balance }) {
  const { upsert, remove } = useWallet();
  const [exact, setExact] = useState(balance?.exact !== undefined ? String(balance.exact) : "");
  const [error, setError] = useState<string | null>(null);
  const tracked = useRef(false);

  useEffect(() => {
    setExact(balance?.exact !== undefined ? String(balance.exact) : "");
  }, [balance?.exact]);

  const save = (next: Omit<Balance, "programId" | "updatedAt">) => {
    upsert({ programId: program.id, ...next, updatedAt: new Date().toISOString() });
    if (!tracked.current) {
      track("balances_entered", { program_count: 1 });
      tracked.current = true;
    }
  };

  const commitExact = () => {
    if (exact.trim() === "") return;
    const value = Number(exact.replace(/[,\s]/g, ""));
    if (!Number.isFinite(value) || value < 0 || !Number.isInteger(value)) {
      setError("Enter a balance of 0 or more");
      return;
    }
    setError(null);
    save({ exact: value });
  };

  const stale = balance && daysSince(balance.updatedAt) > 30;

  return (
    <li className="min-w-0 rounded-xl border border-border bg-surface p-3 sm:p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium">{program.shortName}</p>
          <p className="truncate text-xs text-muted">{program.name}</p>
        </div>
        {balance ? (
          <button
            onClick={() => remove(program.id)}
            aria-label={`Remove ${program.shortName}`}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-bad-soft hover:text-bad"
          >
            <Trash2 className="size-4" aria-hidden />
          </button>
        ) : (
          <button
            onClick={() => save({ range: "50k-100k" })}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-border px-3 text-sm font-semibold text-brand hover:bg-brand-soft"
          >
            <Plus className="size-4" aria-hidden /> Add
          </button>
        )}
      </div>

      {balance && (
        <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-start">
          <div role="radiogroup" aria-label={`${program.shortName} balance range`} className="flex flex-wrap gap-1.5">
            {RANGES.map((r) => (
              <button
                key={r.value}
                role="radio"
                aria-checked={balance.exact === undefined && balance.range === r.value}
                onClick={() => {
                  setExact("");
                  save({ range: r.value });
                }}
                className={clsx(
                  "h-8 rounded-full border px-3 text-xs font-semibold transition-colors",
                  balance.exact === undefined && balance.range === r.value
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-border text-muted hover:text-text",
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor={`exact-${program.id}`} className="sr-only">Exact {program.shortName} balance</label>
            <input
              id={`exact-${program.id}`}
              inputMode="numeric"
              placeholder="Exact (optional)"
              className={clsx(inputClass, "h-9 sm:w-40")}
              value={exact}
              onChange={(e) => setExact(e.target.value)}
              onBlur={commitExact}
              onKeyDown={(e) => e.key === "Enter" && commitExact()}
            />
            {balance.exact !== undefined && <Check className="size-4 shrink-0 text-good" aria-label="Saved" />}
          </div>
          {error && <p role="alert" className="text-sm font-medium text-bad sm:col-span-2">{error}</p>}
          <p className="text-xs text-muted sm:col-span-2">
            {balance.exact !== undefined ? `${formatPoints(balance.exact)} points` : "Range saved, we use the low end"} · updated{" "}
            {daysSince(balance.updatedAt) === 0 ? "today" : `${daysSince(balance.updatedAt)} days ago`}
            {stale && <Badge tone="warn" className="ml-2">Still about right?</Badge>}
          </p>
        </div>
      )}
    </li>
  );
}

export function WalletEditor() {
  const { balances } = useWallet();
  const byId = new Map(balances.map((b) => [b.programId, b]));

  return (
    <div className="mt-8 grid gap-8">
      {GROUPS.map((group) => {
        const programs = PROGRAMS.filter(group.filter).sort(
          (a, b) => Number(byId.has(b.id)) - Number(byId.has(a.id)),
        );
        return (
          <section key={group.title} aria-labelledby={group.title}>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <h2 id={group.title} className="text-lg font-semibold">{group.title}</h2>
              <span className="text-xs text-muted">{group.hint}</span>
            </div>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {programs.map((program) => (
                <ProgramRow key={program.id} program={program} balance={byId.get(program.id)} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
