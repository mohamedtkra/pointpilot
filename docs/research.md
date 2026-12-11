# Points and cash flight deal agent: market and competitor research

PointPilot · Author: Mohamed Tounkara · December 2026

> Public version: pricing, revenue and cost figures are kept private. Competitor prices come from third-party reviews and may be out of date.

## Summary

Build a personal flight-deal agent that tells intermediate points collectors the best way to pay for a specific trip, points or cash and through which partner program, and then keeps watching for better deals.

- **Market:** airline loyalty is a $34B market growing about 9% a year, and most miles now come from credit card spend.
- **Launch scope:** a web app for departures from the US and Canada, to destinations on every continent.
- **Competition:** award tools (seats.aero, point.me, Pointhound, AwardTool, PointsYeah, Roame) search points only and leave the judgment to the user. Deal-alert services (Thrifty Traveler, Going) aren't personalized. New AI agents (Vayo, Mindtrip) are cash-first.
- **Wedge:** one all-in, ranked answer per trip comparing award and cash options, with transfer instructions from the user's balances, a transfer safety check, and watchlist alerts.
- **Biggest risk:** data access. Line up at least two licensed award-data providers and a cash-fare API before building past a prototype.

## Market overview

Points are now a mainstream currency. US airlines alone earn about $36B a year from loyalty programs ([Freedonia](https://www.freedoniagroup.com/freedonia-focus/travel-%20entertainment-co-branded-credit-card-trends-united-states)), and about 63% of airline miles are earned through credit card spend ([point.me](https://www.point.me/c/insights/business-of-points-and-miles)). The pain this creates is that people hold miles across several programs but can't find the partner award seats worth booking.

| Indicator | Value | Source |
| --- | --- | --- |
| Airline loyalty program market | $34.1B in 2026, 9.2% CAGR | [Market Intelo](https://marketintelo.com/report/airline-loyalty-program-market) |
| Travel rewards credit card market | $211.1B in 2026 | [Grand View Research](https://www.grandviewresearch.com/industry-analysis/travel-rewards-credit-cards-market-report) |
| Travelers enrolled in an airline program | 82% | OAG, cited by [point.me](https://www.point.me/c/insights/business-of-points-and-miles) |
| US travelers who rate card programs most rewarding | 34%, vs 21% for airline programs | [Skift](https://skift.com/2026/01/09/credit-card-rewards-now-rival-airline-and-hotel-loyalty-programs/) |

**Who the product is for (approximate, to validate):** about 30M travelers worldwide actively earn transferable points; about 3M of them are English-speaking enthusiasts who already redeem for flights. That second group is the reachable market for a focused product.

## Target segments and personas

The beachhead is the intermediate points collector. They hold 100k+ transferable points and know sweet spots exist, but they lose hours comparing award charts and cash fares. Experts already use seats.aero, and beginners need education before they need an agent.

| Segment | Example | Core job to be done | Top pain |
| --- | --- | --- | --- |
| Intermediate points collector (beachhead) | Professional with 2 to 3 transferable-points cards | When I plan a trip, I want the best way to pay, points or cash and through which partner program, so I get the most value without hours of research | Searching 10+ programs; not knowing which transfer partner to use |
| Premium-cabin family or couple | Couple planning one business-class trip a year | When I want two or four seats in business, I want to be alerted the moment they open, so I can book before they disappear | Multi-seat award space is rare and goes fast |
| Frequent flexible traveler / digital nomad | Remote worker flying 10+ times a year across continents | When my dates are flexible, I want the cheapest good option, cash or points, so my travel budget goes further | Cash-deal sites ignore points; award tools ignore cash |
| Beginner with points | Casual card holder | When I see my points balance, I want to know what trip it can buy, so the points don't go to waste | Doesn't understand transfers |

### Primary persona: Malik, intermediate points collector

- Holds Amex Membership Rewards and Chase Ultimate Rewards and flies from New York to Europe, West Africa and Asia.
- Spends 3 to 5 evenings per trip checking Flying Blue, Aeroplan, Virgin Atlantic and Google Flights.
- Wants one answer: "Book Paris in business for 60k Aeroplan + $90 by transferring Amex, or pay $640 cash in economy."
- Trusts a recommendation only when it shows cents-per-point value and exact booking steps.

### More personas (US and Canada departures)

| Persona | Profile | Job to be done | Top pain |
| --- | --- | --- | --- |
| **Priya, diaspora family planner** | Houston, family of 4, flies to India or Nigeria every December | When I book 4 seats in peak season, I want to know which tickets to pay with points and which with cash, so the whole trip costs the least | High peak-season cash fares; multi-seat award space is rare |
| **Mark, small business owner** | Chicago, 1M+ points from business card spend | When I have a free week, I want the best business-class trip my points can buy, so years of spend aren't wasted | No time to learn transfer partners |
| **Julie, Canadian Aeroplan member** | Toronto, Amex Canada Membership Rewards and Aeroplan | When I plan a trip, I want to compare departing from Toronto against a positioning flight to a US airport, so I avoid high Canadian fares and surcharges | Fewer transfer options in Canada; cross-border comparison is manual |
| **Daniel, road warrior** | Atlanta consultant, airline elite status, employer pays work trips in cash | When I book personal trips, I want to know if my airline miles or my bank points give more value, so I use the right currency | Dynamic award pricing makes airline miles unpredictable |
| **Aisha, first-card student** | Montreal, just earned a 60k sign-up bonus | When I get my first points, I want to know what international trip they can buy, so I don't waste them on gift cards | Doesn't know how transfers work |
| **Linda and Tom, retirees** | Phoenix, saving for a bucket-list trip to Japan in business class | When we finally book our big trip, we want someone to tell us exactly what to click, so we don't make a costly mistake | Booking flows are confusing; afraid of errors |

## Traveler problems and how we solve them

Travelers' top complaints in 2026 are surprise fees, award prices that keep rising, and redemptions that fail. Nearly three in four active travelers hit a barrier when redeeming points ([iSeatz, 2,000 US travelers](https://www.iseatz.com/blog/travel-loyalty-in-2026-what-2000-travelers-are-really-telling-us)).

| Problem | Evidence | How the agent solves it |
| --- | --- | --- |
| Hidden fees show up at checkout | 61% name hidden fees as their top booking frustration, and 31% abandon the booking ([Fullstory](https://ppc.land/fullstory-61-of-travelers-cite-hidden-fees-as-their-top-booking-frustration/)) | Shows the all-in price for both award and cash options |
| Award prices keep rising and change daily | 86% say award prices feel higher than two years ago ([point.me survey](https://www.point.me/insights/worlds-best-airline-rewards-programs-2026/)) | Routes through partner programs with fixed charts, and tracks price history per route |
| Award seats are unavailable | 38% hit availability problems (iSeatz) | Searches flexible dates and watches the route, alerting when seats open |
| Redemption is too confusing | 28% find the process too confusing to finish (iSeatz) | Step-by-step transfer and booking checklist with links |
| Not enough points, or the wrong currency | 31% have insufficient points or the wrong status (iSeatz) | Combines balances across programs and suggests a points-plus-cash mix |
| Rewards worth less than expected | 18% say rewards weren't as valuable as expected ([Forbes Advisor](https://www.forbes.com/advisor/credit-cards/travel-rewards-in-2026-what-vacationers-want-use-and-find-frustrating/)) | Shows cents-per-point value and a clear "use points" or "pay cash" verdict |
| Phantom availability | Cached data can be minutes to an hour old ([Award Locker](https://awardlocker.com/blog/seatsaero-alternatives-compare-award-search-tools)) | Shows data age and re-checks the seat before any transfer |

## Competitor landscape

The market splits into three groups that don't talk to each other. Award search tools find points seats but leave the cash comparison and booking to you. Deal-alert newsletters push curated deals but don't search your trip. AI travel agents plan and book but are cash-first.

| Competitor | Group | What it does | Price (reported) | Gap vs PointPilot |
| --- | --- | --- | --- | --- |
| [seats.aero](https://upgradedpoints.com/news/seats-aero-free-vs-pro/) | Award search | Cached award availability across 20+ programs, alerts, API | Free tier; Pro about $10 to $13/mo | Expert UI; no cash comparison or transfer advice |
| [point.me](https://frequentmiler.com/which-award-search-tool-is-best/) | Award search | Live search across 30+ programs, booking guides | Free tier; $129 to $260/yr | Search-only; no proactive deal hunting |
| [Pointhound](https://flightpoints.com/blogs/is-pointhound-legit-review-features/) | Award search | Free award search, transfer-strategy guidance, curated deals | Free core search; paid alerts tier | Search-led; no side-by-side cash comparison |
| [AwardTool](https://www.awardtool.com/compare/best-award-flight-search-tools) | Award search | Multi-airport, multi-date search and alerts | Pro $12.99/mo or $109.99/yr | No cash comparison |
| [PointsYeah](https://blazingpoints.com/best-award-search-tools/) | Award search | Free live search, transfer-bonus aware | Free; Premium $119.95/yr | No cash comparison |
| [Roame](https://www.feisworld.com/blog/best-award-flight-search-tools) | Award search | Live search, sweet-spot discovery | Free; $109.99 to $299.99/yr | No agent or booking guide |
| [Thrifty Traveler Premium](https://awardwallet.com/news/thrifty-traveler-price-increase/) | Deal alerts | Curated cash and award deals | $129.99/yr | Not personalized to your trip or balances |
| [Going](https://www.going.com/guides/state-of-travel-2026) | Deal alerts | Cash deal alerts from home airports | Free and paid tiers | Cash-first |
| Google Flights / Skyscanner | Metasearch | Cash fare search and tracking | Free | No points |
| [Vayo](https://www.phocuswire.com/news/startups/booking-holdings-launches-vayo-for-leisure-travel-planning) (Booking Holdings) | AI travel agent | Plans and manages trips | Free in beta | Cash-first |
| [Mindtrip](https://skift.com/2026/12/02/mindtrips-new-ai-agent-books-like-a-traveler-not-a-bot/), [Away.ai](https://www.hospitalitynet.org/news/4134283/amsterdam-founders-launch-awayai-an-ai-based-travel-agent) | AI travel agent | Agentic booking on travel sites | Varies | Cash-first |
| [Navan](https://navan.com/blog/what-is-ai-travel-agent) | Corporate AI travel | Business travel that stacks rewards | Enterprise | Corporate buyers only |

AI booking is still early: only 2% of travelers let AI book a trip for them (Skift 2025, cited by Navan). That supports a recommend-and-guide product first.

### Competitor strategies

| Player | Positioning | Go-to-market | Moat |
| --- | --- | --- | --- |
| seats.aero | "The power tool for award nerds" | Word of mouth on FlyerTalk, Reddit and points blogs; API community | Data pipeline across 20+ programs |
| point.me | "Points made easy" with concierge booking | Card-issuer partnerships, media | Live search tech and issuer partnerships |
| PointsYeah / Roame | "Free award search" | Free tier, SEO, frequent sales | Price and free usage |
| Thrifty Traveler / Going | "We find the deals, you book" | Newsletters, podcasts, large email lists | Audience and brand trust |
| Vayo, Mindtrip, Away.ai | "An AI that plans and books your trip" | Big-company funding, app launches | Distribution and supplier contracts |

**What this means for us:** differentiate on one personalized answer that compares points and cash for a specific trip, with transfer instructions and a watchlist. Don't compete on raw award-data scraping (license it) or on cash booking (link out to airlines).

## Data sources and feasibility

The product is feasible if data is licensed rather than scraped. Award availability is reachable through the seats.aero API, and cash fares through a developer flight API.

![MVP data architecture: the agent merges licensed award, cash and transfer data into one answer](images/architecture.png)

| Provider | Data | Access (reported) | Role |
| --- | --- | --- | --- |
| [seats.aero](https://docs.seats.aero/article/68-do-you-have-an-api) | Cached award availability, 20+ programs | Pro API; commercial agreement required | Primary award source |
| [AwardFares](https://awardlocker.com/blog/seatsaero-alternatives-compare-award-search-tools) | Award availability | API and MCP server for AI assistants | Second award source |
| [Award Travel Finder](https://awardtravelfinder.com/seats-aero-alternative) | Award availability | Per-key API (vendor claim) | Third source to evaluate |
| [Duffel](https://travel-code.com/news/duffel-api-alternatives) | Cash fares (NDC and GDS) | Developer-first | Primary cash source |
| [Ignav](https://ignav.com/docs/comparisons) | Cash fare search | Self-serve (reported) | Backup cash source |
| Scrapers of airline or award sites | Award data | n/a | Excluded: legal risk ([Air Canada sued seats.aero's founder](https://en.wikipedia.org/wiki/Ian_Carroll_(software_developer))) |

Amadeus closed its Self-Service APIs in July 2026 and Kiwi Tequila is invite-only ([Travel Code](https://travel-code.com/news/amadeus-self-service-api-alternatives)), which narrows cash-fare options for new developers.

## SWOT and positioning

The open position is a personal agent that answers "what's the best way to pay for this trip, points or cash, and from which program?" and keeps watching until a better deal appears.

| | Helpful | Harmful |
| --- | --- | --- |
| **Internal** | **Strengths:** agent reasoning over cash, awards and transfer ratios; conversational UX; founder is a points traveler | **Weaknesses:** depends on licensed award data; no brand or audience yet; solo builder |
| **External** | **Opportunities:** card spend keeps growing balances; AI agents are cash-first; underserved non-US travelers (Europe, Africa, Asia) | **Threats:** award tools add an AI layer; airlines close search access; well-funded AI agents; award devaluations |

![Positioning map: personal points-and-cash advice exists only for corporate travel](images/positioning-map.png)

Placement is by zone, based on each product's described features, not on measured data.

### Differentiators

1. **One answer per trip:** the best points option and the best cash option side by side, with cents-per-point value and a clear verdict.
2. **Transfer-aware:** starts from the user's actual balances and shows which bank points to transfer to which airline.
3. **Deal hunter:** a watchlist and price calendar that surface the cheapest dates and alert when seats open.
4. **Global by design:** departures from North America first, then Europe and Asia, with destinations on every continent including West and Central Africa.

## Risks

| Risk | Impact | Cheapest test |
| --- | --- | --- |
| No commercial award-data license | No product | Outreach to seats.aero, AwardFares and Award Travel Finder |
| Cash-fare API closed to new developers | Only half the comparison works | Test Duffel and Ignav sign-up; fall back to Google Flights deep links |
| Cached award data is stale | Trust loss | Data age on every result; live re-check before transfer |
| Free tools are good enough | Low conversion | Interviews with intermediate collectors; pre-launch sign-up test |
| Airlines block search or devalue charts | Coverage gaps | Multi-program coverage; flag program changes |
