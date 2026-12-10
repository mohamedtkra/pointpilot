"use client";

import { ChevronRight, Wallet } from "lucide-react";
import Link from "next/link";
import { programName } from "@/lib/data/programs";
import { balanceEstimate } from "@/lib/engine/rank";
import { formatPointsShort } from "@/lib/money";
import { useWallet } from "@/lib/wallet";

export function WalletSummary() {
  const { balances } = useWallet();
  const total = balances.reduce((sum, b) => sum + balanceEstimate(b), 0);

  return (
    <Link
      href="/wallet"
      className="group flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 shadow-card transition-colors hover:border-brand/40"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
        <Wallet className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        {balances.length === 0 ? (
          <>
            <span className="block font-semibold">Add your points</span>
            <span className="block text-sm text-muted">See which trips you can already afford. No logins, ever.</span>
          </>
        ) : (
          <>
            <span className="block font-semibold">
              {balances.length} program{balances.length > 1 ? "s" : ""} · {formatPointsShort(total)} points
            </span>
            <span className="block truncate text-sm text-muted">{balances.map((b) => programName(b.programId)).join(", ")}</span>
          </>
        )}
      </span>
      <ChevronRight className="size-5 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
