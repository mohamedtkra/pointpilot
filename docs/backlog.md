# PointPilot MVP backlog: features, stories and BDD scenarios

PointPilot · Author: Mohamed Tounkara · December 2026

> Public version: pricing, revenue and cost figures are kept private.

## Overview

The MVP is 15 epics and 58 stories, 221 points in total. Each story has a user-story card, acceptance criteria and a release tag. Each epic ends with BDD scenarios in Gherkin that QA can automate. The same backlog is in a Jira import file, `jira_backlog.csv`.

| Epic | Feature (PRD) | Stories | Release | Points |
| --- | --- | --- | --- | --- |
| E1 Account and points wallet | F1, 7.6 | 4 | Alpha | 11 |
| E2 Trip request and guided questions | F2, 7.4 | 4 | Alpha | 13 |
| E3 Points vs cash answer | F3 | 4 | Alpha | 18 |
| E4 Booking guide and transfer safety check | F4, F5, F9 | 4 | Alpha | 13 |
| E5 Price insights | F6 | 3 | Beta (stats), v1 (ML) | 16 |
| E6 Watchlist and alerts | F7 | 3 | Beta | 10 |
| E7 Plans and payments | F8 | 5 | Validate, Beta | 13 |
| E8 Analytics and tracking | 9, 9.1 | 4 | Alpha | 11 |
| E9 Compliance, privacy and trust | 9.2, 10.1, 10.2 | 5 | Alpha, Beta | 14 |
| E10 Data provider integrations | 10 | 3 | Alpha | 16 |
| E11 Account security and recovery | F11, 7.7 | 5 | Alpha | 17 |
| E12 Explore deals | F10, 7.5 | 3 | Beta | 19 |
| E13 Unfinished-booking follow-up | F12, 7.8 | 3 | Beta | 10 |
| E14 Growth and retention | 13 | 5 | Beta, v1 | 21 |
| E15 Regions and currencies | 5, 10.2 | 3 | Alpha, Beta, v1 | 19 |

**Story points:** Fibonacci (1, 2, 3, 5, 8). 1 point is about half a day for one developer. These are first estimates, so re-estimate in sprint planning.

**Import into Jira:** Jira settings → System → External system import → CSV. Map _Issue ID_ and _Parent ID_ so stories nest under their epic. Map _Story Points_, _Labels_ and _Priority_ to the matching fields. Release tags come in as labels (`release-alpha`, `release-beta`, `release-v1`).

## E1 Account and points wallet

Users create an account and record which points they hold, so every answer starts from their real balances.

| ID | Story | Acceptance criteria | Pts | Release |
| --- | --- | --- | --- | --- |
| PP-101 | As a traveler, I want to sign up with email or Google, so that my trips and balances are saved. | Sign-up with a magic link or Google; account created and user identified in analytics; signed-in users skip the sign-up screen; error shown if the email is invalid | 3 | Alpha |
| PP-102 | As a traveler, I want to set my home airports, so that searches start from where I fly. | Airport search by city or code (US and Canada); up to 3 home airports; nearest airport suggested from location with the user's permission; editable any time | 2 | Alpha |
| PP-103 | As a points collector, I want to add my programs and balances, so that answers use the points I actually have. | Pick programs from logos (Amex MR, Chase UR, Citi TY, Capital One, Bilt, Amex Canada MR, RBC Avion, Aeroplan, airline programs); enter an exact balance or a range bucket; negative or non-number balances rejected; total shown per program; no logins asked | 5 | Alpha |
| PP-104 | As a traveler, I want to edit or remove balances, so that my wallet stays correct. | Edit and delete per program; "last updated" date shown; a reminder appears on balances older than 30 days | 1 | Alpha |

```gherkin
Feature: Points wallet

  Scenario: Add a transferable points balance
    Given I am signed in and my wallet is empty
    When I add "Amex Membership Rewards" with a balance of 120000
    Then my wallet shows "Amex Membership Rewards: 120,000"
    And the event "balances_entered" is sent with program_count 1

  Scenario: Reject an invalid balance
    Given I am adding "Chase Ultimate Rewards"
    When I enter "-500" as the balance
    Then I see "Enter a balance of 0 or more"
    And the balance is not saved

  Scenario: Use a range when the exact balance is unknown
    Given I am adding "Aeroplan"
    When I choose the range "100k to 250k"
    Then answers use 100,000 as a safe estimate
    And the wallet shows "Aeroplan: 100k to 250k (estimate)"
```

## E2 Trip request and guided questions

Users describe a trip in a few taps or one sentence. The agent asks only the questions that change the answer.

| ID | Story | Acceptance criteria | Pts | Release |
| --- | --- | --- | --- | --- |
| PP-201 | As a traveler, I want to describe my trip in a form or one sentence, so that I can start fast. | Form fields: from, to, dates, travelers, cabin; free text like "2 of us, Toronto to Tokyo in April, business" is parsed into the same fields; parsed fields shown for confirmation; origin must be in an enabled region (US and Canada at alpha, Europe at beta, Asia at v1) | 5 | Alpha |
| PP-202 | As a flexible traveler, I want to search flexible dates and whole regions, so that I find more award seats. | Options for exact, ±3 days, or a whole month; destination can be a city, country or region (for example "Southeast Asia"); default ±3 days | 3 | Alpha |
| PP-203 | As a traveler, I want to set my priority and deal-breakers, so that the first option fits me. | Priority: lowest total cost, fewest points, fastest, best seat; deal-breakers: max stops, no overnight layover, airlines to avoid; defaults to lowest cost and max 1 stop; max 3 questions per screen | 2 | Alpha |
| PP-204 | As a traveler, I want one-tap suggestions when a small change saves a lot, so that I don't miss better options. | Chips shown only when a change saves at least 10% in points or $100; at most 3 chips; tapping a chip re-runs the answer; each chip sends `clarifier_clicked` | 3 | Alpha |

```gherkin
Feature: Trip request

  Scenario: Parse a trip from one sentence
    Given I am on the trip page
    When I type "2 of us from Toronto to Tokyo in April, business class"
    Then I see origin "Toronto (YYZ)", destination "Tokyo", month "April", travelers 2, cabin "Business"
    And I can edit any field before searching

  Scenario: Block an origin outside the enabled regions
    Given I am filling the trip form
    When I choose "Lagos (LOS)" as the origin
    Then I see "For now, trips must start in North America, Europe or Asia"
    And the search button stays disabled

  Scenario: Suggest a nearby airport that saves points
    Given my best award from JFK costs 90,000 points
    And the same trip from Newark costs 70,000 points
    When my answer is shown
    Then I see the chip "Leave from Newark: save 20,000 points"
```

## E3 Points vs cash answer

The core value of the product: one ranked answer showing the all-in price for points and for cash, with a clear verdict.

| ID | Story | Acceptance criteria | Pts | Release |
| --- | --- | --- | --- | --- |
| PP-301 | As a points collector, I want the top 3 options ranked by real cost, so that I see the best one first. | Mixes award and cash options; each shows the all-in price (points + taxes + carrier surcharges, or total cash fare); ranked by the user's priority; p95 under 20 seconds; prices in the departure airport's currency | 8 | Alpha |
| PP-302 | As a traveler, I want a clear "use points" or "pay cash" verdict with cents-per-point value, so that I know if my points are well spent. | Cents per point = (cash price − award taxes) ÷ points × 100; verdict "Use points" when value is at least the program's baseline (for example 1.3¢ for Amex MR), otherwise "Pay cash"; one plain reason | 3 | Alpha |
| PP-303 | As a family planner, I want a mix of points and cash per traveler, so that a big trip costs less in total. | For 2+ travelers, a mixed plan is offered when balances can't cover everyone; shows which travelers use points and which pay cash; total saving shown | 5 | Alpha |
| PP-304 | As a traveler, I want to see how fresh the data is and what to do when nothing is found, so that I'm never misled. | "Checked X minutes ago" on each award; with no award seats: show the best cash fare, suggest flexible dates, offer to watch the trip | 2 | Alpha |

```gherkin
Feature: Points vs cash answer

  Scenario: Points give good value
    Given I hold 150,000 Amex Membership Rewards points
    And a business award costs 70,000 Aeroplan points plus $120 in taxes
    And the same flight costs $3,200 in cash
    When my answer is shown
    Then the award is ranked first with "4.4¢ per point"
    And the verdict reads "Use points: transfer 70,000 Amex points to Aeroplan"

  Scenario: Cash is the better deal
    Given an economy award costs 60,000 points plus $90
    And the cash fare is $480
    When my answer is shown
    Then the verdict reads "Pay cash: your points are worth only 0.65¢ each here"

  Scenario: All-in price is always shown first
    Given an award has $310 in carrier surcharges
    When the option card is shown
    Then the main price reads "80,000 pts + $310"
    And no lower partial price appears anywhere on the card
```

## E4 Booking guide and transfer safety check

Users book with confidence, step by step. Before the irreversible points transfer, the seat is confirmed still available.

| ID | Story | Acceptance criteria | Pts | Release |
| --- | --- | --- | --- | --- |
| PP-401 | As a traveler, I want a step-by-step booking checklist, so that I can book without mistakes. | Steps: create or open the program account, check the seat, transfer points (ratio and expected time), book, save the confirmation; one step shown at a time; links open the program's site; progress saved | 5 | Alpha |
| PP-402 | As a traveler, I want the seat re-checked before I transfer points, so that I don't move points for a seat that's gone. | Live re-check runs when the transfer step opens; if the seat is gone, the transfer step is blocked with "Seat no longer available" and alternatives; a warning that transfers can't be undone is always shown; `safety_check_failed` logged | 3 | Alpha |
| PP-403 | As a traveler, I want to mark a trip as booked, so that I can track my savings. | "I booked this" button on the last step; optional 6-character confirmation code, stored only as a hash; savings vs cash shown; `trip_booked` sent | 2 | Alpha |
| PP-404 | As the product team, we want a follow-up email 48 hours after a guide starts, so that we capture bookings users forgot to mark. | Sent only if the guide was started and not marked booked; one-click "Yes, I booked" or "No"; sent once per trip; respects email preferences | 3 | Alpha |

```gherkin
Feature: Transfer safety check

  Scenario: Seat is still available
    Given I am on step 3 "Transfer points" for a Flying Blue award
    When the live re-check finds the seat
    Then I see "Seat confirmed 1 minute ago"
    And I see "Transfers usually can't be undone"
    And the transfer instructions are shown

  Scenario: Seat disappeared
    Given I am on step 3 "Transfer points"
    When the live re-check no longer finds the seat
    Then the transfer instructions are hidden
    And I see "This seat is no longer available. Here are 2 alternatives"
    And the event "safety_check_failed" is sent

  Scenario: Mark a trip as booked
    Given I finished the booking guide
    When I click "I booked this" and enter confirmation code "ABC123"
    Then the trip shows as "Booked" with my savings
    And only a hash of "ABC123" is stored
```

## E5 Price insights: book now or wait

Every answer carries a timing verdict. It starts as statistics at beta, and a machine-learning model takes over in v1.

| ID | Story | Acceptance criteria | Pts | Release |
| --- | --- | --- | --- | --- |
| PP-501 | As the product team, we want every price we see saved as a snapshot, so that we can learn price patterns. | Snapshot per search and re-check: route, date, cabin, program, points, taxes, cash fare, seats left, timestamp; no user identity in the snapshot table; retention 24 months | 3 | Beta |
| PP-502 | As a traveler, I want a "Book now", "Wait" or "No clear signal" verdict with a reason, so that I book at the right time. | Needs 30+ days of history for the route, otherwise "No clear signal"; "Book now" when the price is at or below the 25th percentile, or few seats remain, or departure is under 21 days away; "Wait" only with confidence of 70% or more; one plain reason; "not a guarantee" note; `price_verdict_shown` sent with model\_version | 5 | Beta |
| PP-503 | As a traveler, I want timing advice that learns from data, so that "Wait" is right more often. | Gradient-boosted model predicts the chance of a 10%+ drop before departure; backtest on held-out months shows precision of 70% or more on "Wait"; served behind a feature flag next to the stats version; a nightly job sends `price_verdict_resolved` | 8 | v1 |

```gherkin
Feature: Book now or wait

  Scenario: Not enough history
    Given the route JFK to Lisbon has 12 days of price history
    When my answer is shown
    Then the verdict reads "No clear signal yet"

  Scenario: Price is low compared with history
    Given the route has 90 days of history
    And today's award is cheaper than 80% of recent prices
    When my answer is shown
    Then the verdict reads "Book now"
    And the reason reads "22% below its 90-day average"

  Scenario: Award seats are scarce
    Given only 1 business seat is left
    And the model predicts a drop with 75% confidence
    When my answer is shown
    Then the verdict reads "Book now"
    And the reason mentions that seats may disappear
```

## E6 Watchlist and alerts

A "not yet" becomes an automatic follow-up: we watch the trip and email the user when the deal they want appears.

| ID | Story | Acceptance criteria | Pts | Release |
| --- | --- | --- | --- | --- |
| PP-601 | As a traveler, I want to save a trip to my watchlist, so that I don't have to search again. | "Watch this trip" on every answer; limits: Free 1 trip, Plus 10 trips; watchlist page lists trips with their latest price; remove any time | 2 | Beta |
| PP-602 | As the product team, we want watched trips re-checked on a schedule, so that alerts are timely. | Worker re-checks Free trips every 24 hours and Plus trips every 6 hours; failures retried with backoff; each check writes a price snapshot; stops after the departure date | 5 | Beta |
| PP-603 | As a traveler, I want an email when my target is met, so that I can book before the deal disappears. | Trigger when award seats open, or the price falls below the target (default 10% below the price when watched); email shows the all-in price, verdict and a "See answer" link; at most 1 alert per trip per day; `alert_sent` and `alert_clicked` tracked | 3 | Beta |

```gherkin
Feature: Watchlist alerts

  Scenario: Business seats open on a watched route
    Given I watch "Chicago to Rome, June, business, 2 travelers"
    And no award seats were available yesterday
    When the re-check finds 2 business award seats
    Then I receive an email "2 business seats opened: 120,000 pts + $210"
    And the email links to a fresh answer

  Scenario: Free plan limit
    Given I am on the Free plan and already watch 1 trip
    When I click "Watch this trip" on another answer
    Then I see "Free plan watches 1 trip. Upgrade to Plus to watch 10"

  Scenario: No repeated alerts
    Given I received an alert for a trip today
    When the price drops again 6 hours later
    Then no second email is sent until tomorrow
```

## E7 Plans and payments

Five stories cover checkout, the paid plan, free-tier limits, renewal terms and the refund policy. Details are kept private in this public version.

## E8 Analytics and tracking

Every step of the funnel and every guardrail is measured from day one, as specified in PRD section 9.1.

| ID | Story | Acceptance criteria | Pts | Release |
| --- | --- | --- | --- | --- |
| PP-801 | As the product team, we want one tracking plan enforced in code, so that event names never drift. | `events.yaml` lists events, properties and owners; typed `track()` wrapper; CI fails on an unknown event or a missing required property | 3 | Alpha |
| PP-802 | As the product team, we want browser and server events joined to one user, so that funnels are accurate. | posthog-js behind a Vercel rewrite; posthog-python in the API; `identify` at sign-up merges the anonymous history; session replay masks all inputs; no email or name in events | 3 | Alpha |
| PP-803 | As the product team, we want dashboards for the north star, funnel and guardrails, so that we can review weekly. | Dashboards: trips booked per week, sign-up → first answer funnel, weekly retention, revenue, guardrails (phantom rate, cost per active user, p95 latency, verdict accuracy); alert when a guardrail is breached | 3 | Alpha |
| PP-804 | As the product team, we want the cost of every search logged, so that we know the product is sustainable. | AI tokens, model and data-API calls logged per search; cost in USD attached to `answer_viewed`; daily cost per active user shown on the dashboard | 2 | Alpha |

```gherkin
Feature: Tracking

  Scenario: Unknown event blocked in CI
    Given a developer calls track("trip_serched")
    When the CI pipeline runs
    Then the build fails with "Unknown event: trip_serched"

  Scenario: Anonymous journey joins the account
    Given I searched once before signing up
    When I sign up
    Then my earlier "trip_searched" event belongs to my new user profile

  Scenario: Guardrail alert
    Given the phantom rate is above 10% for the last 7 days
    When the daily check runs
    Then the team receives a "Phantom rate guardrail breached" alert
```

## E9 Compliance and trust

These stories cover the rules from PRD section 10.1 that need product work. The total-price display rule is already built into E3.

| ID | Story | Acceptance criteria | Pts | Release |
| --- | --- | --- | --- | --- |
| PP-901 | As a traveler, I want to know when a link earns PointPilot money, so that I can trust the advice. | "We may earn a commission" label next to every paid link, visible without scrolling; a page explains how we earn; sponsored placement never changes the ranking (checked by a test) | 2 | Alpha |
| PP-902 | As a traveler, I want to download or delete my data, so that I control my privacy. | Settings: export JSON, delete account; deletion completes within 30 days, including from analytics; privacy policy covers CCPA, PIPEDA and Quebec Law 25; a privacy contact is listed | 3 | Alpha |
| PP-903 | As a traveler, I want to choose which emails I get, so that I only receive what I asked for. | Marketing opt-in box unchecked by default (CASL); alerts and booking follow-ups are separate settings; every marketing email has an unsubscribe link and a postal address (CAN-SPAM); consent time and source stored | 2 | Alpha |

```gherkin
Feature: Trust and consent

  Scenario: Commission disclosure
    Given an answer suggests a credit card to close a points gap
    When the card offer is shown
    Then "We may earn a commission" appears next to the link

  Scenario: Marketing consent is opt-in
    Given I am signing up from Canada
    When I reach the email preferences step
    Then the marketing box is unchecked
    And I still receive the alerts I set up

  Scenario: Delete my account
    Given I request account deletion
    When 30 days have passed
    Then my profile, balances and trips are deleted
    And my person record is deleted from analytics
```

**Added stories:**

| ID | Story | Acceptance criteria | Pts | Release |
| --- | --- | --- | --- | --- |
| PP-904 | As a visitor, I want to choose whether I'm tracked, so that my privacy choices are respected. | Region-aware banner: EU, UK, Quebec and Asia get opt-in with equal Accept and Reject buttons; elsewhere notice plus opt-out; PostHog starts opted out with memory-only storage until Accept; Global Privacy Control honored; choice, date and banner version stored; choice can be changed any time from the footer | 5 | Alpha |
| PP-905 | As a traveler, I want to know how results are ranked and that an AI writes them, so that I can trust the answer. | "How we rank" page listing the main ranking factors and stating that paid placement does not exist; "Written by PointPilot's AI agent" label on answers; price predictions marked as estimates | 2 | Beta |

```gherkin
Feature: Consent-based tracking

  Scenario: Visitor in France rejects tracking
    Given I visit from France
    When I click "Reject" on the banner
    Then no analytics cookies are set
    And no person profile is created for me
    And the app works normally

  Scenario: Global Privacy Control in California
    Given my browser sends a Global Privacy Control signal from California
    When I visit PointPilot
    Then I am treated as opted out of sale and sharing
```

## E10 Data provider integrations

All flight data comes through one internal interface, so a provider can be swapped or added without changing the agent.

| ID | Story | Acceptance criteria | Pts | Release |
| --- | --- | --- | --- | --- |
| PP-1001 | As the product team, we want award search behind one provider interface with a seats.aero adapter, so that we can add AwardFares later. | `AwardProvider` interface: search(route, dates, cabin) returns normalized awards (program, points, taxes, seats, data age); seats.aero adapter with rate-limit handling and 15-minute caching; contract tests with recorded responses; a second adapter can be added without agent changes | 8 | Alpha |
| PP-1002 | As the product team, we want cash fares from Duffel with a fallback, so that the comparison always works. | `CashProvider` interface; Duffel adapter returns the total fare including taxes; on error or timeout over 8 seconds, show a Google Flights deep link labelled "Check cash price"; `search_failed` logged with the provider | 5 | Alpha |
| PP-1003 | As the product team, we want a maintained transfer-partner table, so that transfer advice is correct. | Table: bank program → airline program, ratio, typical transfer time, country (US or CA), current bonus with end date; admin page to edit; changes logged; weekly review reminder | 3 | Alpha |

```gherkin
Feature: Data providers

  Scenario: Award results are normalized
    Given seats.aero returns an Aeroplan award for 70,000 points and CAD 160 in taxes
    When the adapter maps the result
    Then the award has program "Aeroplan", points 70000, taxes 160 CAD and a data age in minutes

  Scenario: Cash provider times out
    Given Duffel does not respond within 8 seconds
    When my answer is built
    Then award options are still shown
    And the cash option reads "Check cash price on Google Flights"
    And the event "search_failed" is sent with provider "duffel"

  Scenario: Transfer bonus applied
    Given Amex to Virgin Atlantic has a 30% bonus until the end of the month
    And a Virgin Atlantic award costs 65,000 points
    When the transfer step is shown
    Then it reads "Transfer 50,000 Amex points (30% bonus gives 65,000)"
```

## E11 Account security and recovery

Sign-in has no passwords: passkeys come first, with Google, Apple or an email code as the other ways in. Recovery is fast and safe, and every step is measured.

| ID | Story | Acceptance criteria | Pts | Release |
| --- | --- | --- | --- | --- |
| PP-1101 | As a traveler, I want to sign in with a passkey, so that signing in is fast and can't be phished. | Passkey offered after the first answer; one passkey per device, listed in settings with name and last used; sign-in with Face ID, fingerprint or PIN; Google, Apple and email code still work; built on Clerk | 5 | Alpha |
| PP-1102 | As a traveler who can't sign in, I want to recover my account with an email code, so that I get back in within minutes. | "Can't sign in?" sends a 6-digit code valid 10 minutes, 5 attempts; same screen whether or not the account exists; after the code, prompt to add a passkey; "New sign-in method added" notice with a "This wasn't me" link that revokes it and signs out everywhere | 5 | Alpha |
| PP-1103 | As a traveler, I want sensitive actions to ask me to confirm it's me, so that nobody else can take over my account. | Re-check by passkey or a fresh code before changing email, deleting the account or cancelling the plan; email change waits 72 hours and notifies the old address; "Sign out of all devices" in settings | 2 | Alpha |
| PP-1104 | As the product team, we want sign-in and recovery protected from attacks, so that accounts stay safe. | Rate limits per IP and per account; Cloudflare Turnstile on sign-in and recovery; security audit log; new-device email; OWASP ASVS Level 1 checklist passed before beta | 3 | Alpha |
| PP-1105 | As the product team, we want sign-in and recovery metrics, so that we can see and fix access problems. | Events: `auth_signin_started/succeeded/failed` (method, reason), `passkey_offered/enrolled`, `recovery_started/code_sent/succeeded/failed`, `wasnt_me_clicked`; dashboard: sign-in success (target 98%), passkey adoption (target 40%), recovery success (target 90%), median time to recover (target under 3 minutes) | 2 | Alpha |

```gherkin
Feature: Account recovery

  Scenario: Recover on a new phone
    Given I have an account but lost the phone that held my passkey
    When I click "Can't sign in?" and enter my email
    And I enter the 6-digit code from my inbox within 10 minutes
    Then I am signed in
    And I am asked to add a passkey on this phone
    And my other devices get a "New sign-in method added" notice

  Scenario: Unknown email
    Given no account exists for "someone@example.com"
    When I request a recovery code for it
    Then I see the same "Check your inbox" screen as a real account
    And no email is sent

  Scenario: Too many wrong codes
    Given I entered 5 wrong codes
    When I try a sixth code
    Then I see "Too many attempts. Request a new code in 15 minutes"
    And the event "recovery_failed" is sent with reason "too_many_attempts"

  Scenario: Attacker adds a passkey
    Given someone else added a passkey to my account
    When I click "This wasn't me" in the notice email
    Then that passkey is removed
    And all sessions are signed out
```

## E12 Explore deals

For users who know when they want to go but not where: the cheapest destinations by points or by cash.

| ID | Story | Acceptance criteria | Pts | Release |
| --- | --- | --- | --- | --- |
| PP-1201 | As a flexible traveler, I want a map of the cheapest cash destinations from my airport, so that I can pick a trip by price. | Map and list views; lowest all-in fare per destination in local currency; best month shown; built from cached snapshots (no live search); data age shown; click opens a trip answer | 8 | Beta |
| PP-1202 | As a points collector, I want the cheapest destinations in points I can afford, so that I find trips my balances already cover. | Ranked by points + taxes using the user's programs and transfer partners; "You can afford this" badge from wallet balances; cabin filter; same map and list as cash | 8 | Beta |
| PP-1203 | As a traveler, I want to filter Explore by month, trip length and region, so that results fit my plans. | Month, season or next 6 months; 3 to 21 nights; continent, country or "under 8 hours"; filters kept in the URL for sharing | 3 | Beta |

```gherkin
Feature: Explore deals

  Scenario: Points mode uses my wallet
    Given I hold 90,000 Chase Ultimate Rewards points and live near Boston
    When I open Explore in Points mode for "next 3 months"
    Then destinations are ranked by points plus taxes
    And destinations costing 90,000 points or less show "You can afford this"

  Scenario: Cash mode in local currency
    Given my home airport is Paris CDG
    When I open Explore in Cash mode
    Then prices are shown in EUR
```

## E13 Unfinished-booking follow-up

Users who stop mid-booking get a timely, honest nudge, only with their permission.

| ID | Story | Acceptance criteria | Pts | Release |
| --- | --- | --- | --- | --- |
| PP-1301 | As a traveler, I want to pick up where I left off, so that I don't restart my booking. | A guide counts as unfinished after 10 minutes without progress or when the tab closes; "Continue: step 3 of 5" banner on the next visit; progress kept for 7 days | 3 | Beta |
| PP-1302 | As a traveler who allowed reminders, I want a reminder with a fresh seat check, so that I can finish while the seat is there. | Email or web push after 1 hour and after 24 hours, maximum 2; the seat is re-checked before each send; if the seat is gone, alternatives and "Watch this trip"; stops when booked, watched or unsubscribed; consent opt-in for EU, UK, Canada and Asia; no countdowns or invented scarcity | 5 | Beta |
| PP-1303 | As the product team, we want to measure the real lift from reminders, so that we know they work. | 10% random holdout gets no reminders; events `guide_abandoned`, `reminder_sent`, `reminder_clicked`, `guide_completed_after_reminder`; dashboard compares completion rates; unsubscribe rate alert above 0.5% | 2 | Beta |

```gherkin
Feature: Unfinished booking reminders

  Scenario: Reminder with a fresh check
    Given I allowed trip reminders
    And I stopped at step 3 of a booking guide 1 hour ago
    When the reminder job runs and the seat is still available
    Then I receive "Your seat to Tokyo is still there (checked 5 min ago). Finish in 3 steps"

  Scenario: No consent, no email
    Given I am in Germany and did not allow reminders
    When I leave a booking guide unfinished
    Then no reminder email is sent
    And I see the "Continue" banner on my next visit
```

## E14 Growth and retention

Tactics from PRD section 13 that need product work.

| ID | Story | Acceptance criteria | Pts | Release |
| --- | --- | --- | --- | --- |
| PP-1401 | As a happy user, I want to invite friends and both get a free month, so that sharing is worth it. | Personal link; reward after the friend's first answer; capped at 12 free months; fraud check (same card or device); `referral_sent` and `referral_converted` tracked | 5 | Beta |
| PP-1402 | As a traveler, I want a weekly email of deals my points can buy, so that I discover trips without searching. | Top 5 Explore deals from my home airport that my balances cover; opt-in only; send day chosen by the user; click rate tracked | 5 | Beta |
| PP-1403 | As a searcher on Google, I want a page for my route with points options, so that I find PointPilot when I research. | Auto-generated route pages (for example "New York to Tokyo with points"); best programs and recent price ranges from snapshots; sign-up call to action; sitemap; only routes with 30+ days of data | 5 | Beta |
| PP-1404 | As a traveler, I want to see my total savings and get points expiry reminders, so that I keep getting value. | Savings total on the dashboard and a shareable year-end recap; user-set expiry dates with reminders at 60 and 14 days | 3 | v1 |
| PP-1405 | As a subscriber thinking of leaving, I want to pause instead of cancel, so that I can come back easily. | Cancel flow offers a pause of 1 to 3 months and a short exit survey; win-back email after 45 days inactive (with consent); save rate tracked | 3 | v1 |

```gherkin
Feature: Referrals

  Scenario: Both sides rewarded
    Given Malik shares his referral link with Priya
    When Priya signs up and gets her first answer
    Then Malik and Priya each receive 1 free month of Plus

  Scenario: Self-referral blocked
    Given a new account uses the same card as the referrer
    When the referral is checked
    Then no reward is given
```

## E15 Regions and currencies

Departures from North America, Europe and Asia, each priced in the departure airport's currency and following local rules.

| ID | Story | Acceptance criteria | Pts | Release |
| --- | --- | --- | --- | --- |
| PP-1501 | As a traveler, I want prices in my departure airport's currency, so that I understand the real cost. | Currency taken from the departure airport (USD, CAD, EUR, GBP, JPY, SGD, INR and so on); switcher in the header; exchange rates updated daily, source shown; subscriptions billed in local currency where Stripe supports it | 3 | Alpha |
| PP-1502 | As a traveler in Europe, I want to search departures from EU and UK airports with my local programs, so that PointPilot works for me. | EU and UK origins enabled; local programs (Amex UK, Barclays Avios, Flying Blue, Miles & More, Virgin Atlantic); fare, taxes and charges breakdown per Regulation 1008/2008; VAT collected with Stripe Tax; EU and UK representatives named in the privacy policy | 8 | Beta |
| PP-1503 | As a traveler in Asia, I want to search departures from Asian airports, so that I get the same answers. | Japan, Singapore, South Korea, India and Hong Kong origins; local programs (ANA, JAL, KrisFlyer, Asia Miles, HDFC and Axis transfers); separate consents for South Korea; GST and JCT collected; Japanese privacy notice | 8 | v1 |

```gherkin
Feature: Regions and currencies

  Scenario: Currency follows the departure airport
    Given I search from Tokyo Haneda to Honolulu
    When my answer is shown
    Then prices are shown in JPY
    And I can switch to USD from the header

  Scenario: EU price breakdown
    Given I search from Amsterdam to New York
    When I open the cash option
    Then I see the final price first
    And I see the fare, taxes and airport charges listed separately
```
