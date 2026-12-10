import { ArrowRightLeft, BadgeCheck, ListChecks, ShieldCheck } from "lucide-react";
import { TripSearch } from "@/components/trip-search";
import { WalletSummary } from "@/components/wallet-summary";

const STEPS = [
  {
    icon: ArrowRightLeft,
    title: "Points vs cash, side by side",
    body: "Every option shows the all-in price, including taxes and surcharges, and how much each point is worth.",
  },
  {
    icon: BadgeCheck,
    title: "One clear verdict",
    body: "Use points or pay cash, which bank points to transfer, and which airline program gets you the seat.",
  },
  {
    icon: ListChecks,
    title: "Step-by-step booking",
    body: "A checklist from transfer to confirmation, with a live seat check before you move any points.",
  },
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(60%_60%_at_50%_0%,var(--brand-soft),transparent)]"
        />
        <div className="mx-auto max-w-6xl px-4 pb-8 pt-10 sm:px-6 sm:pt-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-muted">
              <ShieldCheck className="size-3.5 text-good" aria-hidden /> We never ask for your bank or airline logins
            </p>
            <h1 className="mt-4 text-balance text-4xl font-bold tracking-tight sm:text-5xl">
              Points or cash? <span className="text-brand">Know in seconds.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-base text-muted sm:text-lg">
              PointPilot compares award seats across airline programs with cash fares, then tells you the cheapest way to fly
              and exactly how to book it.
            </p>
          </div>

          <div className="mx-auto mt-8 grid max-w-4xl gap-4">
            <TripSearch />
            <WalletSummary />
          </div>
        </div>
      </section>

      <section aria-labelledby="how" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h2 id="how" className="text-center text-2xl font-bold tracking-tight">How PointPilot helps</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-2xl border border-border bg-surface p-5 shadow-card">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
