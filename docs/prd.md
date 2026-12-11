# PRD: Points and cash flight deal agent (MVP)

PointPilot · Author: Mohamed Tounkara · December 2026

> Public version: pricing, revenue and cost figures are kept private.

## 1. Summary

We are building a web app that tells points travelers departing North America, Europe and Asia the best way to pay for a specific flight: points or cash, which partner program to use, and whether to book now or wait. It shows the all-in price, step-by-step transfer and booking instructions, and alerts when a better deal appears. The timing is right because award prices now change daily and travelers hold more points than ever, but no consumer tool combines points, cash and timing advice in one answer.

**Working name: PointPilot.** It suggests an agent that steers your points to the best trip, and it sounds different from point.me and Pointhound. Availability has not been checked yet.

| Name | Idea | Note |
| --- | --- | --- |
| **PointPilot** (recommended) | An AI that pilots your points to the best trip | Agent-like and travel-themed |
| Pointfare | Points + fares: the points-vs-cash answer | Most descriptive |
| Pointwise | Points, used wisely | Friendly, but a common word |
| PointScout | Scouts deals and alerts you | Fits the watchlist and alerts |
| Waypoint | Travel and "point" in one word | Very crowded name |

Before committing, check trademarks in the USPTO and CIPO (Canada) databases, the .com and .app domains, and social handles. Many names already start with "point", so pick one that can't be confused with a competitor.

## 2. Contacts

| Name | Role | Comment |
| --- | --- | --- |
| @Mohamed  Tounkara | Founder, product and engineering | Owns the PRD, data partnerships and the MVP build |

## 3. Background

People hold points in several bank and airline programs but struggle to turn them into good flights. Nearly 3 in 4 active travelers hit a barrier when redeeming. The most common barriers are no seats (38%), not enough points (31%) and a process too confusing to finish (28%) ([iSeatz](https://www.iseatz.com/blog/travel-loyalty-in-2026-what-2000-travelers-are-really-telling-us)). In addition, 61% say hidden fees are their top booking frustration ([Fullstory](https://ppc.land/fullstory-61-of-travelers-cite-hidden-fees-as-their-top-booking-frustration/)).

**Why now:**

- Award prices now move daily, and 86% of members of one award-search service say awards feel more expensive than two years ago ([point.me](https://www.point.me/insights/worlds-best-airline-rewards-programs-2026/)). That makes timing advice valuable.
- Licensed award-data APIs (seats.aero, AwardFares) and developer flight APIs (Duffel) now exist, so a small team can build this without scraping.
- AI agents can now reason over many options and explain the trade-offs in plain words.
- Today's tools are split: award search (seats.aero, point.me, Pointhound) or cash-first AI agents (Vayo, Mindtrip). None combines points, cash and timing for one trip.

## 4. Objective and success metrics

The objective is to help points travelers book better flights with less effort and more confidence. For the business, the objective is to prove people will pay for that.

**North star metric:** trips booked with our guidance per week. A trip counts when the user marks it "I booked this" after following a booking guide.

**Key results (within 6 months of public beta):**

1. 1,000 activated users. Activated means the user entered their balances and received a points-vs-cash answer.
2. 25% of activated users book at least one trip with our guidance within 60 days.
3. Early users confirm they would pay for the product (targets kept private).

**Guardrails:**

| Guardrail | Threshold | Why it matters |
| --- | --- | --- |
| Phantom recommendations (recommended award seat not bookable) | Below 10% of booking-guide starts | Trust; transferred points can't be returned |
| AI and data cost per monthly active user | Below an internal target | Keeps the product sustainable |
| "Wait" advice that turns out right (backtest and live) | At least 70% | Bad timing advice costs users money |
| Time to first answer | p95 under 20 seconds | Speed versus checking 10 sites by hand |

All targets are first estimates to revisit after the beta.

## 5. Market segments

The MVP serves two segments, defined by the job they need done. Users depart from North America, Europe or Asia and can fly anywhere. The launch is staged: US and Canada in the alpha, Europe (EU and UK) in the beta, and Asia (Japan, Singapore, South Korea, India, Hong Kong) in v1. Each region needs its own data coverage and privacy rules.

| Segment | Job | Personas (from research) |
| --- | --- | --- |
| **A. Points maximizers** | "Turn the points I already have into the best possible flight for a trip I'm planning." | Malik (intermediate collector), Mark (small business owner), Julie (Canadian Aeroplan member), Daniel (road warrior) |
| **B. High-cost trip planners** | "Cut the total cost of an expensive trip (several seats, peak season, premium cabin) by mixing points and cash and booking at the right time." | Priya (diaspora family), Linda and Tom (retirees) |

**Later:** beginners like Aisha (education first) and departures from Africa, Latin America and Oceania.

**Constraints:**

- We only recommend; airlines and loyalty programs handle the booking.
- Award data is cached and comes from licensed providers.
- Prices show in the currency of the departure airport (USD, CAD, EUR, GBP, JPY, SGD, INR and so on), and the user can switch currency. Each region needs its local bank programs: Amex Canada and RBC Avion; Amex UK and Barclays Avios; Amex Japan, KrisFlyer cards in Singapore, and HDFC and Axis in India.

## 6. Value propositions

|  | A. Points maximizers | B. High-cost trip planners |
| --- | --- | --- |
| **Who** | Travelers with 100k+ points across 2 or more programs | Families, couples and retirees planning a costly trip |
| **Why** | Get the most value from points for a planned trip. Blocker: too many programs, partners and rules. | Lower the total cost of a big trip. Blocker: prices move, and seats for groups or premium cabins vanish fast. |
| **What before** | 3 to 5 evenings checking airline sites, award tools and Google Flights. Unsure if the result is good. | Pay high cash fares or give up on business class. Book too early or too late. |
| **How** | One ranked answer: points vs cash, the program to transfer to, the all-in price, and booking steps | A mix of points and cash per passenger, "book now or wait" advice from price history, and alerts when seats open |
| **What after** | Book in under 30 minutes, knowing the cents-per-point value and that the seat is real | Save hundreds of dollars per trip and book with confidence at the right time |
| **Alternatives** | seats.aero, point.me, Pointhound, PointsYeah: search tools that leave the decision to you | Google Flights, Hopper-style cash predictors, Thrifty Traveler alerts: cash-first or not personal |

**A:** For points travelers who are tired of searching ten sites, we give one clear answer on how to pay for a trip and exactly how to book it.

**B:** For travelers planning an expensive trip, we combine points, cash and price timing into the cheapest plan for everyone travelling, and we watch it until it's time to book.

## 7. Solution

### 7.1 Key flow

The user tells the agent about their trip once. The agent returns one ranked answer with a "book now or wait" verdict. From there the user either follows the booking guide or adds the trip to the watchlist.

![MVP user flow: every answer ends in a booking guide or a watched trip](images/user-flow.png)

### 7.2 Key features (MVP)

| # | Feature | What it does | Solves |
| --- | --- | --- | --- |
| F1 | Account and points wallet | Sign up; enter balances for bank and airline programs (Amex, Chase, Citi, Capital One, Bilt, Amex Canada, RBC Avion, Aeroplan and others) | Not enough points or wrong currency |
| F2 | Trip request | Plain-language or form input: origin (US or Canada), destination, dates or flexibility, cabin, travelers | Searching 10 sites |
| F3 | Points vs cash answer | Top 3 options ranked by real cost: award (points + taxes + surcharges) vs cash fare, cents-per-point value and a plain verdict | Confusing value; hidden fees |
| F4 | Transfer and booking guide | Which bank points to transfer, the ratio, transfer time, a numbered checklist and links to the program site | Redemption too confusing |
| F5 | Transfer safety check | Re-checks the seat right before the guide, shows data age, and warns to confirm the seat before transferring | Phantom availability |
| F6 | Price insight: book now or wait | Verdict and confidence based on price history and an ML forecast (section 8) | Not knowing when to book |
| F7 | Watchlist and alerts | Save a trip; email alerts when award seats open or a cash fare falls below the user's target | Seats vanish fast |
| F8 | Plans and payment | Free tier and a paid plan via Stripe, with a clear refund policy | Monetization |
| F9 | "I booked this" | One click after booking, to log the trip and the savings | Measures the north star |

**Added features:** F10 Explore deals (7.5), F11 Passkeys and account recovery (7.7), F12 Unfinished-booking follow-up (7.8). Every price shows in the departure airport's currency.

### 7.3 Out of scope for the MVP

- Booking or paying for tickets on the user's behalf
- Automatic balance sync or storing loyalty-program logins
- Hotels, cars and packages (affiliate links come later)
- Native mobile apps, and SMS or WhatsApp alerts
- Departures from Africa, Latin America and Oceania (Europe joins in beta and Asia in v1)

### 7.4 Guided questions at each step

The agent asks a few short questions at each step, and only the ones that change the answer. Each question has a default, so the user can skip it and still move forward. The target is under 60 seconds from landing on the page to the first answer, and under 30 minutes from the answer to a booked trip.

| Step | Questions | Default if skipped | Why it gets users to booking faster |
| --- | --- | --- | --- |
| 1. Profile (once) | Home airport(s)? Which cards and programs do you have? Rough balance per program (under 50k / 50k to 100k / 100k to 250k / 250k+)? Any airline status? | Nearest airport from location; balances asked later only when needed | Answers start from real balances, so there's no re-entry per trip |
| 2. Trip | Where to (a city, country or "anywhere in Asia")? When (exact dates, ±3 days, or a whole month)? How many travelers? Which cabin? | Flexible ±3 days; 1 adult; cabin from profile | Flexible dates and regions find far more award seats |
| 3. Priorities | What matters most: lowest total cost, fewest points, fastest trip, or best seat? Any deal-breakers (max stops, overnight layovers, airlines to avoid)? | Lowest total cost; max 1 stop | Sets the ranking, so the first option shown is the right one |
| 4. Clarifying (only if needed) | "Can you leave from Newark instead of JFK? It saves 20k points." "Okay with one stop in Doha?" "Points for 2 seats and cash for 2?" | Keep the original choice | Offered as one-tap chips; each answers a real trade-off |
| 5. Decide | "Book now or watch it?" If watching: "Alert me below $X, or when any business seat opens?" | Follow the verdict; alert at 10% below today's price | Turns "not yet" into an automatic follow-up instead of a lost user |
| 6. Booking checklist | Do you have an account with this program (link if not)? Seat re-checked: still there? Points transferred? Booked? (optional confirmation code) | Show the next step only | One step at a time, with the safety check before the irreversible transfer |

**Rules:**

- No more than 3 questions per screen.
- Prefill everything already known.
- Plain words, no jargon. Say "total price", not "YQ".
- PostHog records where users drop off at each question, so slow questions get cut or reordered.

### 7.5 Explore deals (F10)

For users who know when they want to travel but not where, Explore shows a map and a list of the cheapest destinations from their home airport. It has a **Points** mode, like Air France-KLM Flying Blue's reward search, and a **Cash** mode, like Google Flights Explore. Each destination shows the lowest all-in price and the best month to go.

| Control | Options | Default |
| --- | --- | --- |
| Pay with | Points (ranked by fewest points + taxes, using the user's own programs), or cash (ranked by lowest total fare in local currency) | Points if the wallet has balances |
| When | A month, a season, a weekend count, or "anytime in the next 6 months" | Next 3 months |
| Trip length and cabin | 3 to 21 nights; economy to first | 7 nights, profile cabin |
| Region filter | Continent, country, or "under 8 hours" | Everywhere |

**How it works:** Explore is built from our cached price snapshots and the providers' bulk availability, not live searches, so it costs little to serve. Each result shows its data age. Clicking a destination opens a normal trip answer, which is where the live check, the verdict and the booking guide happen.

**Release:** cash mode and US and Canada points mode in beta, then other regions as their data arrives.

### 7.6 Points wallet without logins

We never ask users to log in to a bank or airline portal, and we never store loyalty passwords. We only need a rough idea of each balance, and the user enters it themselves.

- **Range buckets are enough.** A user can pick "100k to 250k" instead of an exact number. Answers use the low end of the range as a safe estimate.
- **A gap triggers a check.** When an answer depends on an exact balance, for example 70,000 needed against a "50k to 100k" bucket, the agent asks once: "Do you have at least 70,000 Amex points?"
- **Updates are a single click.** A balance older than 30 days shows a "Still about 120k?" prompt. After a trip is booked, the points used are subtracted automatically.
- **Later (optional):** read a balance from a screenshot the user uploads. Still no login, and the image is deleted right after reading.

### 7.7 Account security, passkeys and recovery (F11)

PointPilot has no passwords. Users sign in with a passkey (Face ID, a fingerprint or a device PIN), with Google or Apple sign-in, or with a one-time email code. With nothing to forget, "forgot password" becomes a short account-recovery flow, and stolen or reused passwords can't break in.

**Sign-in:**

1. First visit: sign up with Google or Apple, or an email code.
2. Right after the first answer, the app offers "Sign in faster next time with a passkey". Users can add a passkey on each device they use.
3. Sensitive actions (changing email, deleting the account, cancelling a plan) ask to sign in again with a passkey or a fresh email code.

**Recovery ("Can't sign in?"):**

1. The user enters their email. If an account exists, we send a 6-digit code that expires in 10 minutes, with 5 attempts allowed. The screen looks the same whether or not the account exists, so attackers can't discover accounts.
2. After the code, the user is signed in and asked to add a passkey on the new device.
3. Every other device and the email inbox get a "New sign-in method added" notice, with a "This wasn't me" link that removes it and signs out all sessions.
4. **Lost email access:** support verifies identity with details only the owner knows, such as a recent trip and the last 4 digits of the card on file in Stripe. Changing the email then waits 72 hours, and the old address is notified.

**Protections:**

- Rate limits and a bot check (Cloudflare Turnstile) on sign-in and recovery.
- Secure, httpOnly session cookies; sign-out from all devices.
- New-device alerts; an audit log of security events.
- Encryption at rest; no personal data in logs; secrets in a vault.
- Dependency scanning; the OWASP ASVS Level 1 checklist before launch.

**Provider:** Clerk handles passkeys, social sign-in, email codes and sessions. The free alternative is to self-host SimpleWebAuthn with Auth.js, which takes more work and carries more security risk for a solo founder.

**Success metrics (tracked in PostHog):**

| Metric | Target | Events |
| --- | --- | --- |
| Sign-in success rate | 98% or more | `auth_signin_started`, `auth_signin_succeeded`, `auth_signin_failed` (method, reason) |
| Passkey adoption among active users | 40% at 90 days | `passkey_offered`, `passkey_enrolled` |
| Recovery success rate | 90% or more | `recovery_started`, `recovery_code_sent`, `recovery_succeeded`, `recovery_failed` (reason) |
| Median time to recover | Under 3 minutes | Time from `recovery_started` to `recovery_succeeded` |
| Account takeovers | 0 | `wasnt_me_clicked`, `sessions_revoked` |
| Recovery support tickets | Under 1% of monthly active users | Support tag "account access" |

### 7.8 Unfinished bookings (F12)

When a user starts a booking guide and stops for 10 minutes, we follow up with a fresh check of their seat. This only happens with their permission, and it stops after two reminders.

| When | Channel | Message | Rule |
| --- | --- | --- | --- |
| Next visit | In-app banner | "Pick up where you left off: Toronto → Tokyo, step 3 of 5" | Always; no consent needed |
| 1 hour after the user goes quiet | Email, or web push if allowed | "Your seat is still there (checked 5 min ago). Finish in 3 steps" | Only with reminder consent; seat re-checked first |
| 24 hours later | Email | Seat still there: last reminder. Seat gone: 2 alternatives and "Watch this trip" | Only with reminder consent |
| After that | None | n/a | Stop when booked, watched, unsubscribed, or after 2 reminders |

**Consent:** sign-up asks "Remind me about trips I start". The box is unchecked for users in the EU, UK, Canada and Asia, and checked by default in the US with one-click opt-out. That follows GDPR, UK PECR, CASL and CAN-SPAM. Every reminder has an unsubscribe link.

**No fake urgency:** reminders only state real, freshly checked facts. No countdown timers or invented "only 2 left". Fake urgency is a dark pattern that the FTC and EU consumer law penalize.

**Measured by:** recovered bookings (guides finished after a reminder), reminder click rate, and unsubscribe rate (under 0.5%). A 10% holdout gets no reminders, which shows the true lift in conversion.

## 8. Price insights: book now or wait

Every answer carries a timing verdict: **Book now**, **Wait**, or **No clear signal**. Each verdict comes with a confidence level and one plain reason, for example "This business award to Tokyo is 22% below its 90-day average, and seats on this route rarely last more than 3 days." We start with simple statistics on our own price history and add machine learning once there is enough data to train on.

### What we predict

| Question | Applies to | Output |
| --- | --- | --- |
| Will this cash fare drop by 10% or more before departure? | Cash fares | Probability, plus the expected saving if the user waits |
| Will this award get cheaper? | Dynamically priced programs (Delta, United, American) | Probability of a drop in points |
| Will saver award seats open, or disappear? | Partner awards with fixed charts | Probability that seats open within 14 days; risk that current seats vanish |

### How it gets smarter, in three phases

1. **MVP: statistics, no model.** Store a price snapshot every time we search or re-check a watched trip. Compare today's price with the route's own history (percentile, 90-day average, days before departure). Show "No clear signal" until a route has at least 30 days of history.
2. **Phase 2: machine-learning model.** Train a gradient-boosted tree model (XGBoost or LightGBM) to predict the probability of a price drop. Inputs include days to departure, route, cabin, season and holidays, day of week, the current price's percentile, the recent trend and the program. Tree models gave the best accuracy in recent airfare studies ([RIT thesis](https://repository.rit.edu/theses/12528)), though forecasts get weaker close to departure.
3. **Phase 3: award-seat models.** For each program, predict when saver seats are released and how fast they disappear.

### Rules that protect users

- A missed award seat usually costs more than a slightly higher price. So the agent leans toward "Book now" when few seats are left or the trip is less than 21 days away.
- "Wait" is shown only when the model is confident, at 70% or more in backtests. Otherwise the agent says "No clear signal."
- Never promise a price. Always show how confident the verdict is and what it is based on.
- Track the result of every verdict (did the price drop?) and show the live accuracy in a public "how we did" stat.

### Data needed

This needs our own snapshots (watchlist re-checks build them automatically), historical award data from providers (AwardTool tracks up to a year of seat calendars; ask seats.aero and AwardFares about history access), and historical cash fares from the cash-fare API, if it offers them.

## 9. Analytics and instrumentation

PostHog tracks every step of the core funnel, so we can see where users succeed and where they drop off. Session replay is on for the answer and guide pages. Feature flags gate the price-insight verdict, so it can be A/B tested.

**Core funnel:** sign up → balances entered → trip searched → answer viewed → guide started or trip watched → marked booked → upgraded to paid.

| Event | Key properties | Used for |
| --- | --- | --- |
| `signed_up` | source, utm\_campaign, country | Acquisition by channel |
| `balances_entered` | program\_count, total\_points\_bucket | Activation |
| `trip_searched` | origin\_country, region, cabin, travelers, flexible\_dates | Demand mix |
| `answer_viewed` | best\_option\_type (points or cash), cpp\_value, latency\_ms, verdict | Core value and speed |
| `price_verdict_shown` | verdict, confidence, model\_version | ML accuracy tracking |
| `guide_started` / `guide_completed` | program, transfer\_partner | Redemption success |
| `safety_check_failed` | program, data\_age\_minutes | Phantom-availability guardrail |
| `trip_watched` / `alert_sent` / `alert_clicked` | alert\_type, price\_change\_pct | Watchlist engagement |
| `trip_booked` | payment\_type, savings\_usd, verdict\_followed | North star metric |
| `checkout_completed` | plan, price | Revenue |
| `card_offer_clicked` | issuer, placement | Affiliate revenue |
| `search_failed` | error\_type, provider | Reliability |

The server also logs AI tokens and data-API calls for each search, which gives the cost per active user guardrail.

### 9.1 How tracking is implemented

The app tracks the user's journey from the browser, and records the facts that must be exact (searches, payments, alerts, costs) from the server. Every event is defined in a single tracking plan, so names never drift.

1. **Tracking plan in the repo.** An `events.yaml` file lists every event, its properties and its owner. A typed `track()` wrapper only accepts events from that file, and a CI test fails if code sends an unknown event.
2. **Browser.** `posthog-js` in the Next.js app, served through a Vercel rewrite so ad blockers don't drop events. Autocapture is on for clicks, and session replay is on for the answer and guide pages, with every input masked.
3. **Server.** `posthog-python` in the FastAPI agent sends `trip_searched`, `answer_viewed` (with latency and the cost of the AI and data calls), `alert_sent` and `search_failed`. The Stripe webhook sends `checkout_completed`, so revenue is never counted twice.
4. **Identity.** Visitors start anonymous. `identify(user_id)` runs at sign-up so the pre-sign-up journey joins the account. Person properties are plan, country, program count and home airport. No emails or names go into events.
5. **Proving a booking (north star).** There are three signals, from weakest to strongest:
   1. The user clicks "I booked this".
   2. A follow-up email 48 hours after a guide was started asks "Did you book?" with one-click yes or no.
   3. The user optionally enters the airline confirmation code. We store only a hash of it, as proof against double counting.
6. **Checking the price verdicts.** A nightly job finds verdicts whose time window has ended, compares them with the real price, and sends `price_verdict_resolved` (correct or wrong). That feeds the 70% accuracy guardrail and the public "how we did" stat.
7. **Dashboards.**
   - North star: trips booked per week
   - Activation funnel: sign-up to first answer
   - Weekly retention cohorts
   - Revenue: plans and referral clicks
   - Guardrails: phantom rate, cost per active user, p95 latency, verdict accuracy
8. **Alerts and experiments.** PostHog alerts fire when a guardrail is breached, and errors go to PostHog error tracking. Feature flags run A/B tests. The first two tests are verdict shown vs hidden (does it raise booking rate?) and the order of the intake questions (section 7.4).
9. **Review cadence.** A weekly 30-minute metrics review: what moved, why, and which experiment runs next.

### 9.2 Privacy-safe tracking

We track behavior to improve the product, never to sell or share personal data. Tracking follows the strictest rule of the user's region: analytics and session replay start only after consent where the law requires it, and the app works fully without consent.

| Region | Before consent | After consent | Extra duties |
| --- | --- | --- | --- |
| EU and UK (GDPR, ePrivacy, UK PECR) | Cookieless mode: no cookies, no lasting ID, aggregate counts only | Full analytics and replay | Banner with equal "Accept" and "Reject" buttons; consent log |
| Canada (PIPEDA; Quebec Law 25) | Tracking off by default in Quebec; cookieless elsewhere | Full analytics | Privacy officer named; Quebec privacy impact assessment |
| US (CCPA/CPRA and other states) | Analytics on, with notice | Full analytics | Honor Global Privacy Control; "Do not sell or share" link; no ad pixels in the MVP |
| Asia (APPI, PDPA, DPDP) | Opt-in for marketing and tracking | Full analytics | Consent notices in plain language; check India's DPDP rules before launch |

The legal status of cookieless analytics without consent is still debated in the EU ([Captain Compliance](https://captaincompliance.com/education/does-rejecting-cookies-mean-rejecting-analytics-posthogs-cookieless-mode-tests-privacy-law/)). Confirm with counsel before the EU beta.

**Built in from day one:**

- **Region and hosting:** one PostHog project on PostHog Cloud EU, in Frankfurt. PostHog says EU hosting alone isn't enough for GDPR without consent and the other duties ([PostHog](https://posthog.com/docs/privacy/gdpr-compliance.md)).
- **Consent in code:** posthog-js starts with capturing opted out and memory-only storage for consent regions. It switches on only after "Accept". The consent choice, date and banner version are stored. Server events from users without consent carry no person ID.
- **Collect the minimum:** no names, emails, exact balances or confirmation codes in events. IP addresses are discarded. Replay masks all inputs and balance numbers.
- **Retention:** raw events for 12 months and replays for 30 days, then deleted.
- **Paperwork:**
  - Data processing agreements with PostHog, Stripe, Clerk, Resend, Anthropic and the hosting providers.
  - A list of these processors in the privacy policy.
  - A record of processing activities.
- **User rights:** export and deletion within 30 days (GDPR allows one month, CCPA 45 days). Deletion also removes the person from PostHog.
- **Not for children:** accounts are for people 16 and older.

## 10. Technical approach, data and compliance

| Layer | Choice | Notes |
| --- | --- | --- |
| Web app | Next.js on Vercel | Trip form, answers, guides, watchlist, Stripe checkout |
| Agent API | Python (FastAPI) on Render | Claude agent with tools: award search, cash search, transfer table, price insight |
| Award data | seats.aero (primary), AwardFares (second), behind one internal interface | Licensed APIs only, no scraping |
| Cash fares | Duffel (primary), Ignav (backup) | Fall back to Google Flights deep links if both fail |
| Transfer data | Our own table of bank → airline programs, ratios, transfer times and current bonuses | Reviewed weekly |
| Storage | Postgres: users, balances, watched trips, price snapshots | Snapshots feed the ML model |
| Jobs | A scheduled worker re-checks watched trips and sends alerts (Resend email) | How often depends on plan |
| Analytics | PostHog (events, funnels, replay, flags) | See section 9 |

**Privacy and compliance:**

- We never ask for loyalty-program or bank logins. Balances are entered by hand.
- Card-referral links are labelled as such, and commissions never change the ranking.
- Price insights carry a "not a guarantee" note.
- Users can export or delete their data (CCPA in the US, PIPEDA in Canada).
- Payments go through Stripe. We store no card data.

### 10.1 Regulations and compliance

The MVP keeps legal risk low because it advises and links out instead of selling tickets. Five rules still shape the product: total-price display, affiliate disclosure, auto-renewal, email consent and privacy. Selling concierge bookings may trigger seller-of-travel registration, so get a lawyer's review before launching concierge or the public beta. This section is product guidance, not legal advice.

| Area | Rule | Why it applies to us | What we do |
| --- | --- | --- | --- |
| Total price (US) | DOT full-fare advertising rule, 14 CFR 399.84. Still in force; DOT proposed repealing it in July 2026 ([Federal Register](https://www.federalregister.gov/documents/2026/07/01/2026-13294/enhancing-flexibility-of-air-fare-price-advertising)) | We display airfares | Always show the total price, including taxes and carrier fees, as the main number |
| Bag and seat fees (US) | 2024 ancillary-fee rule vacated in Feb 2026; the 2011 framework is back ([Justia](https://regulations.justia.com/regulations/fedreg/2026/07/02/2026-13450.html)) | We compare cash and award options | Show known bag fees as a best practice, labelled "estimated" |
| Total price (Canada) | CTA all-inclusive air price advertising, Air Transportation Regulations Part V.1 ([CTA](https://otc-cta.gc.ca/eng/all-inclusive-air-price-advertising)) | Flights from Canada are in scope | All-inclusive CAD price as the main number for Canadian departures |
| Misleading prices (Canada) | Competition Act, including drip-pricing provisions | Prices and claims shown to Canadians | No partial prices; fees never revealed only at the last step |
| Affiliate disclosure (US) | FTC Act and Endorsement Guides: clear disclosure next to the link | Card and travel referral commissions | A "We may earn a commission" label beside every paid link; rankings never paid |
| Credit card offers (US) | Truth in Lending (Reg Z) advertising rules; issuer and network terms | Showing card bonuses and fees | Use issuer-approved offer data only; counsel to review the card pages |
| Predictions and claims | FTC and Competition Act deceptive-claims rules | "Book now or wait" and accuracy claims | Never promise a price; publish accuracy only with backtest evidence |
| Auto-renewing plans | State automatic-renewal laws, such as California's | Auto-renewing paid plan | Clear renewal terms at checkout, explicit consent, online cancel, renewal reminder email |
| Email (US) | CAN-SPAM | Alerts and newsletters | Unsubscribe link and postal address in marketing emails |
| Email (Canada) | CASL: express consent before commercial emails; penalties up to $10M ([Government of Canada](https://www.fightspam.gc.ca/eic/site/030.nsf/eng/00008.html)) | Canadian users | Unchecked opt-in box for marketing; alerts the user set up are a requested service |
| Privacy | CCPA/CPRA (California), PIPEDA (Canada), Quebec Law 25 | Accounts, balances, trip data | Privacy policy, access and delete requests, a named privacy officer, minimal data |
| Language (Quebec) | Charter of the French Language (Bill 96) | Serving Quebec consumers | French version before marketing in Quebec (to confirm with counsel) |
| Seller of travel | California (register 10 days before doing business, $100 per location; [CA AG](https://www.oag.ca.gov/travel/reg-faqs)), Florida, Washington, Hawaii, plus Ontario and Quebec travel-agent rules | Only if we take payment for travel services, such as concierge | MVP takes no travel payments; review before launching concierge |
| Airline and program terms | Program rules on brokering and account access; anti-scraping laws (Air Canada sued seats.aero's founder) | Data and booking guidance | Licensed data only; never log in, buy or sell miles for users |
| Accessibility | ADA (US) and AODA (Ontario) | Public web app | Build to WCAG 2.1 AA |

### 10.2 Europe and Asia rules

Three new duties come with Europe and Asia, beyond the privacy rules in 9.2. We must collect VAT or GST on subscriptions, appoint EU and UK representatives, and show price breakdowns and how results are ranked. Budget a European counsel review before the beta. This is product guidance, not legal advice.

| Area | Rule | What we do |
| --- | --- | --- |
| EU airfare price display | Regulation 1008/2008, Article 23: final price plus fare, taxes and airport charges shown separately; optional extras opt-in only ([legislation.gov.uk](https://www.legislation.gov.uk/eur/2008/1008/article/23/data.pdf); [CJEU commentary](https://mondaq.com/germany/consumer-law/675988/fair-fares-clarifications-from-the-european-court)) | Total price first, with a fare, taxes and charges breakdown on every option |
| UK prices and dark patterns | UK version of 1008/2008; DMCC Act 2024 rules on drip pricing and fake urgency (to confirm with counsel) | Same breakdown; no countdowns or invented scarcity |
| EU consumer rights | Consumer Rights Directive (14-day withdrawal for subscriptions); Omnibus Directive (disclose the main ranking factors and any paid placement); Unfair Commercial Practices Directive | Refund within 30 days covers the 14-day right; a "How we rank" page; paid placements labelled |
| EU AI Act | Users must be told when they deal with an AI system (transparency duties from August 2026) | "PointPilot's AI agent" label on answers; price predictions explained as estimates |
| GDPR and UK GDPR | Lawful basis, data rights, breach notice within 72 hours; a non-EU company serving EU and UK users needs EU and UK representatives (Article 27) | Appoint representatives (paid service); breach response plan |
| Japan | APPI (consent for sharing and transfers abroad); rules against undisclosed advertising | Japanese privacy notice; label all ads and affiliate links |
| Singapore | PDPA (consent, breach notice, Do Not Call registry) | Opt-in marketing; no SMS marketing |
| South Korea | PIPA: separate opt-in consents for each purpose | Separate consent boxes for analytics and marketing |
| India | DPDP Act: consent is the main basis; check whether the rules are now in force | Confirm status before the Asia launch |
| Hong Kong | PDPO: consent before direct marketing | Opt-in marketing |
| Tax on subscriptions | VAT or GST on digital services to consumers: EU (OSS), UK, Japan (JCT), Singapore (GST), India (GST) | Stripe Tax calculates and collects; register in each region before selling there |

## 11. Release plan

The MVP reaches public beta in about 15 weeks. Each phase starts only when the gate before it is met. The ML price model ships after the beta, once enough price history has been collected.

![Release plan: four phases, each opened by a measurable gate](images/release-plan.png)

**Explicitly not doing in v1:** booking on the user's behalf, storing loyalty logins, mobile apps, or departures outside North America, Europe and Asia.

## 12. Risks, assumptions and open questions

| Type | Item | How we find out |
| --- | --- | --- |
| Risk | No affordable commercial award-data license | Outreach emails this week; prototype with "Login with Seats.aero" meanwhile |
| Risk | Cash-fare API not open to new developers | Test Duffel and Ignav sign-up in week 1 |
| Risk | Wrong "wait" advice costs users money | Backtest before showing "Wait"; book-now bias for scarce award seats |
| Assumption | Users will pay for the paid plan | Pre-launch sign-up test |
| Assumption | AI plus data cost per active user stays under target | Log cost per search in the prototype |
| Assumption | Manual balance entry is acceptable | Activation rate; interview drop-offs |
| Open question | Do providers sell historical award data for training? | Asked in the outreach emails |
| Open question | Show cents-per-point in USD and CAD, or the user's own currency only? | Canadian user interviews |

## 13. Growth and retention

Growth comes from search traffic and the points community, because both are cheap for a solo founder. Retention comes from bringing users personal deals for the points they already hold. Every marketing email follows the consent rules in 7.8 and 9.2.

### Grow the user base

| Tactic | How | Success metric |
| --- | --- | --- |
| Route pages for search engines | Auto-generated pages such as "New York to Tokyo with points", showing the best programs and recent prices from our snapshots | Organic sign-ups per month |
| Free tools, no sign-up | Points value calculator, transfer-partner map, "what can my points buy" | Email captures per tool visit |
| Referral program | Give a friend 1 month of Plus and get 1 month free. Applies to both sides, up to 12 months | Share of sign-ups from referrals (target 15%) |
| Points community | Monthly "sweet spots" data report shared on r/awardtravel, FlyerTalk and points blogs; honest answers, no spam | Sign-ups by source |
| Creator partners | Revenue share for points newsletters and YouTubers | Paid users from partners |
| Waitlist sharing | Launch waitlist: share to move up the list | Waitlist growth per week |
| Community partners | Diaspora groups (for Priya), student travel clubs, retiree travel groups | Sign-ups per partner |

### Keep users coming back

| Tactic | How | Success metric |
| --- | --- | --- |
| Weekly personal deals digest | Top 5 Explore deals from the user's home airport that their balances can afford | Digest click rate (target 8%) |
| Transfer-bonus alerts | Only for the programs the user holds | Searches within 7 days of an alert |
| Points expiry reminders | User sets expiry dates; reminders 60 and 14 days before | Reminders acted on |
| Savings tracker | "You've saved $1,240 with PointPilot" on the dashboard, plus a shareable year-end recap | Shares; retention of users who saw it |
| Watchlist habit | Every "not yet" becomes a watched trip | Watched trips per active user |
| Save the cancel | Offer to pause for up to 3 months, plus an exit survey | Save rate; reasons for leaving |
| Win-back | After 45 days inactive: "New deals from your airport" | Reactivation rate |
| Listen | In-app feedback, quarterly NPS, roadmap voting for early members | NPS (target 40+) |

**Retention targets (first estimates):** 35% of new users active again within 30 days, and paid churn under 4% a month.
