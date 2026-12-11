# PointPilot

**Points or cash? Know in seconds.** PointPilot compares award seats across airline loyalty programs with cash fares, tells you the cheapest way to pay for a specific flight, and walks you through booking it step by step.

**Live demo: [pointpilot-chi.vercel.app](https://pointpilot-chi.vercel.app)**

> **Status: prototype.** It runs on realistic sample data until data-provider keys are added. Departures from the US and Canada.

<p>
  <img src="docs/screenshots/home-desktop.png" alt="PointPilot search page on desktop" width="62%">
  <img src="docs/screenshots/results-mobile.png" alt="Results with a points-vs-cash verdict on mobile" width="28%">
</p>

## What it does

- **Points vs cash, side by side.** Every option shows the all-in price (points + taxes + carrier surcharges, or the total cash fare) in the departure airport's currency.
- **One clear verdict.** "Use points" or "pay cash", based on cents-per-point value against a baseline per program, plus which bank points to transfer to which airline program.
- **Your real balances, no logins.** Enter balances as an exact number or a range. They stay in your browser; PointPilot never asks for bank or airline credentials.
- **Booking guide with a safety check.** A five-step checklist that re-checks the seat live before you transfer points, because transfers usually can't be undone.
- **Price calendar.** The cheapest days of your travel month in points or cash, the best week to go, and cheaper dates than the one you picked.
- **Global destinations, including West and Central Africa.** Ouagadougou, Bamako, Lomé, Douala, Kinshasa and more, with realistic connections.
- **Describe your trip in plain words.** "2 of us from Toronto to Tokyo in April, business" fills in the form.
- **Ask PointPilot (AI assistant).** Ask open questions like "Where can 2 of us fly in business in May with my points?". A small read-only agent answers using only PointPilot's own search, calendar and transfer data. It never books or logs in, and it runs under strict limits: 280-character questions, 5 a day per visitor, 50 a day site-wide, at most 3 tool calls and 700 output tokens per answer, and an optional Cloudflare Turnstile human check.
- **Protected against bots and cost spikes.** Same-origin checks, per-IP rate limits, a daily AI budget with rule-based fallbacks, and cached answers.
- **Price history from day one.** Every price seen is saved as an anonymous snapshot, ready for the "book now or wait" model.

## How it works

```
Browser (Next.js, Tailwind)  ──►  /api/search  ──►  Award provider  (seats.aero │ sample)
   wallet in localStorage              │        ──►  Cash provider   (Duffel     │ sample)
                                       │
                                       ├─ Ranking engine (code): all-in cost, cents per point, transfer paths, verdict
                                       ├─ Claude Haiku: reads the trip text, writes a 2-sentence explanation
                                       └─ Postgres: anonymous price snapshots (optional)
```

Code does the ranking and the math; the AI only reads requests and writes explanations. That keeps the AI cost under $0.001 per answer.

## Run it locally

Requires Node 20+.

```bash
npm install
cp .env.example .env.local   # every key is optional
npm run dev                  # http://localhost:3000
```

| Variable | Used for | Without it |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | Reading trip descriptions, writing explanations | Rule-based parser and template explanations |
| `SEATS_AERO_API_KEY` | Live award availability | Sample award data |
| `DUFFEL_API_KEY` | Live cash fares | Sample cash fares |
| `DATABASE_URL` | Price snapshots (run `db/schema.sql` once) | Snapshots skipped |
| `NEXT_PUBLIC_POSTHOG_KEY` | Product analytics (EU region, opt-out, GPC honored) | No tracking |
| `AGENT_DAILY_LIMIT` | Site-wide daily cap on assistant questions (default 50) | 50 |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile human check on the assistant | Honeypot and rate limits only |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm test` | Unit tests (ranking engine, provider parsers, trip parser) |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm run build` | Production build |

## Project structure

```
src/
  app/              pages (search, results, wallet, how we rank, privacy) and API routes
  components/       UI: trip search, option cards, booking guide, wallet editor
  lib/
    engine/rank.ts  ranking, cents per point, transfer paths, verdict
    providers/      award and cash data adapters behind one interface
    data/           airports, loyalty programs, transfer partners
    ai.ts           Claude calls with rule-based fallbacks
docs/backlog/       product backlog and Jira import (CSV)
db/schema.sql       price snapshot table
```

## Product documents

The product-management work behind PointPilot, from research to backlog:

| Document | What's inside |
| --- | --- |
| [Market and competitor research](docs/research.md) | Market size, segments and personas, traveler pain points, 12 competitors, data feasibility, SWOT and positioning map |
| [PRD (MVP)](docs/prd.md) | Objectives and success metrics, value propositions, features, guided questions, passkeys and recovery, price insights (ML), analytics and privacy-safe tracking, US/Canada/EU/Asia regulations, release plan, growth and retention |
| [Backlog with BDD scenarios](docs/backlog.md) | 15 epics with user stories, acceptance criteria, story points and Gherkin scenarios |
| [Jira import](docs/backlog/jira_backlog.csv) | The latest backlog (16 epics, 63 stories) ready for Jira CSV import |

Pricing, revenue and cost figures are kept private in this public version.

<p>
  <img src="docs/images/user-flow.png" alt="MVP user flow" width="48%">
  <img src="docs/images/positioning-map.png" alt="Competitor positioning map" width="48%">
</p>

## Roadmap

1. **Prototype (now):** search, verdict, booking guide, wallet, sample data.
2. **MVP:** accounts, watchlist with daily alerts, "book now or wait" from price history.
3. **Next:** payments, passkeys, Explore deals map, departures from Europe and Asia.

The full backlog (15 epics, 58 stories) is in [`docs/backlog/jira_backlog.csv`](docs/backlog/jira_backlog.csv).

## Disclaimer

PointPilot is a prototype and is not affiliated with any airline, bank or loyalty program. Prices, award availability and transfer ratios are estimates; always confirm on the program's site before transferring points.
