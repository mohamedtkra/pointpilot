import type { Metadata } from "next";
import { PROGRAMS, programName } from "@/lib/data/programs";
import { TRANSFERS, TRANSFERS_LAST_REVIEWED, ratioLabel } from "@/lib/data/transfers";

export const metadata: Metadata = { title: "How we rank" };

const FACTORS = [
  ["Total cost", "Cash fares include taxes. Awards count taxes and surcharges plus the points, valued at the baseline below."],
  ["Your balances", "Options you can pay for with the points you entered come first."],
  ["Your priority", "Lowest total cost, fewest points, fastest trip or fewest stops, as you choose."],
  ["Value per point", "Cents per point = (cash fare − award taxes) ÷ points. Above the baseline means points are a good use."],
];

export default function HowWeRankPage() {
  const banks = PROGRAMS.filter((p) => p.kind === "bank");
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight">How we rank</h1>
      <p className="mt-3 text-muted">
        Results are ranked by code using the factors below. Nobody can pay to rank higher, and we show no sponsored results. An AI
        model only writes the short explanation, and prices are estimates until you confirm them on the airline&apos;s site.
      </p>

      <h2 className="mt-10 text-xl font-semibold">Ranking factors</h2>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {FACTORS.map(([title, body]) => (
          <div key={title} className="rounded-2xl border border-border bg-surface p-4 shadow-card">
            <dt className="font-semibold">{title}</dt>
            <dd className="mt-1 text-sm text-muted">{body}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-10 text-xl font-semibold">Baseline value per point</h2>
      <p className="mt-2 text-sm text-muted">Our own estimates of a good redemption. They decide &quot;use points&quot; vs &quot;pay cash&quot;.</p>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-surface">
        <table className="w-full min-w-[420px] text-sm">
          <thead className="bg-surface-2 text-left text-xs uppercase tracking-wide text-muted">
            <tr><th className="px-4 py-2.5">Program</th><th className="px-4 py-2.5">Type</th><th className="px-4 py-2.5 text-right">Baseline</th></tr>
          </thead>
          <tbody>
            {PROGRAMS.map((p) => (
              <tr key={p.id} className="border-t border-border">
                <td className="px-4 py-2.5 font-medium">{p.shortName}</td>
                <td className="px-4 py-2.5 text-muted">{p.kind === "bank" ? "Bank points" : "Airline miles"}</td>
                <td className="tabular px-4 py-2.5 text-right">{p.baselineCpp.toFixed(1)}¢</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 text-xl font-semibold">Transfer partners</h2>
      <p className="mt-2 text-sm text-muted">
        Last reviewed {TRANSFERS_LAST_REVIEWED}. Ratios and partners change, so always check your bank&apos;s site before transferring.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {banks.map((bank) => (
          <div key={bank.id} className="rounded-2xl border border-border bg-surface p-4 shadow-card">
            <h3 className="font-semibold">{bank.shortName}</h3>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {TRANSFERS.filter((t) => t.from === bank.id).map((t) => (
                <li key={t.to} className="rounded-full bg-surface-2 px-2.5 py-1 text-xs">
                  {programName(t.to)} <span className="text-muted">{ratioLabel(t.ratio)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
