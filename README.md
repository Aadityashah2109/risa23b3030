# CampusX Growth Center — Sponsorship Growth Strategy & Command Center

**Challenge B — Sponsorship Growth:** Maximize sponsorship cash received before CampusX opens  
**Event:** CampusX (Bengaluru) · 2 Days · 10,000 Unique Attendees (*Campus Carnival, Innovation Arena, FounderX Summit, Brand Experience Boulevard*)  
**Live App:** [https://risa23b3030-vkzk.vercel.app/](https://risa23b3030-vkzk.vercel.app/)  
**Author:** Aaditya Shah (24b3020) · Associate PM – Growth Assignment

---

## Executive Summary

**CampusX Growth Center** connects a 3-slide sponsorship growth strategy directly to an operational command center. Every KPI, funnel conversion chart, Scale/Change/Stop scorecard, execution task, and AI Growth Analyst response is computed from a single live data model (`src/data/seedData.js` + `src/utils/analytics.js`), ensuring complete consistency across the **strategy deck**, **live application**, and **this README**.

- **North-Star Metric:** Verified sponsorship **cash received before the festival begins**, enforced with a **T-14 Day (Week 10) Cash Collection Cutoff**. Signed contracts are tracked separately; **only paid cash counts toward targets**.
- **2026 Targets (Management Planning Assumptions):**
  - **Downside Case:** **₹16.8L** (`24 signed × ₹1.0L × 70% payment realization`)
  - **Base Case:** **₹20.0L** (`20 paying sponsors × ₹1.0L at 83.3% payment realization`)
  - **Stretch Case:** **₹32.4L** (`27 paying sponsors × ₹1.2L at 90.0% payment realization`)
- **Total Acquisition Budget:** **₹1,40,000 (₹1.40L)** allocated across 5 ICE-ranked strategic bets, with built-in unspent budget reallocation and a one-click ICE stage-gated rebalance option (`₹10,000` reserve).
- **Mid-Campaign Seed Snapshot (Week 4 of 12):** **₹7,80,000 (₹7.80L)** verified cash collected · **₹3,40,000 (₹3.40L)** signed but unpaid · **₹58,000** spent (`41.4%` utilization) across **22** active Bengaluru sponsor deals.

---

## 1. City Selection Reasoning & Market Research

### Why Bengaluru? (Compared to Mumbai & Delhi-NCR)
Choosing the right Tier-1 city for **Challenge B (pre-festival cash collection)** requires optimizing simultaneously for **dense student footfall** and **fast-closing brand sponsorship budgets**:

1. **Highest District-Level College Density (Demand Side):** Bengaluru Urban has **1,148 colleges**—the highest of any Indian district ([AISHE 2023–24](https://aishe.gov.in/document/aishe-final-report-2023-24)). Clustering along Koramangala, Electronic City, Whitefield, Hebbal, and Bannerghatta minimizes student commute friction for a 2-day, 10,000-attendee festival.
2. **Fastest Decision Cycles & Highest Startup Capital Density (Supply Side):** Bengaluru hosts **16,000+ startups**, captured **47% of India's startup funding in 2024**, and ranks **#14 globally** ([Startup Genome 2025](https://startupgenome.com)). Unlike Mumbai (dominated by legacy FMCG/media conglomerates with agency intermediaries and 60–90 day procurement cycles) or Delhi-NCR (geographically fragmented across Gurugram, Noida, and Delhi), Bengaluru offers high concentration of **founder-led fintech, tech, edtech, and D2C teams** reachable directly through warm alumni and investor networks—enabling **5–13 day deal cycles** and upfront cash advances before the festival opens.
3. **Dual-Market Format Expansion:** A conventional college fest only unlocks small student-marketing budgets (₹25K–₹50K logo stalls). By structuring CampusX around four distinct zones (*Campus Carnival, Brand Experience Boulevard, Innovation Arena, FounderX Summit*), the event captures **both** B2C student trial/sampling budgets (`FMCG`, `F&B`) and ecosystem/developer/founder budgets (`Fintech`, `Tech`, `Education`, `Media`), raising realistic ticket sizes to **₹1.0L–₹1.2L+**.

### External Market Evidence

| Market Indicator | Verified Metric | Strategic Implication | Source |
| --- | --- | --- | --- |
| Colleges in Bengaluru Urban | **1,148** (Rank #1 district in India) | Low-CAC student supply for 10,000 attendees | [AISHE 2023–24](https://aishe.gov.in/document/aishe-final-report-2023-24) |
| Active Startups in Bengaluru | **16,000+** | Deep sponsor pool with direct founder/marketing access | [Startup Genome 2025](https://startupgenome.com) |
| Share of India's Startup Funding (2024) | **47%** | Concentrated brand & growth budgets for ₹1L+ tickets | [Startup Genome 2025](https://startupgenome.com) |
| Global Startup Ecosystem Rank | **#14** worldwide | Enables FounderX Summit & Innovation Arena positioning | [Startup Genome 2025](https://startupgenome.com) |

### Sponsor Selection Criteria
Every prospect entered into the pipeline is screened against four criteria:
1. **Audience Fit:** Relevance to 18–24 college students and/or startup founders.
2. **Reachable Decision-Maker:** Direct path to a Brand Marketing Lead, Partnerships Manager, or Founder without multi-layer agency gates.
3. **Clear Commercial Motive:** Measurable product trial, sampling, app/UPI activation, developer adoption, or hiring/visibility goal across `FMCG`, `Fintech`, `Education`, `Tech`, `Media`, and `F&B`.
4. **Realistic ₹1.0L+ Ticket Potential:** Sufficient margin/LTV to support cash sponsorships rather than pure barter or logo-only placements.

---

## 2. CampusFest 2025 Historical Dataset Analysis (Read-Only Evidence)

The provided **CampusFest 2025** synthetic dataset (`180 brands`, `60 qualified`, `58 opportunities`, `24 confirmed partnerships`) is stored read-only in `src/data/seedData.js` (`HISTORICAL_2025`) so reviewers and the AI Growth Analyst can query original historical facts alongside live 2026 campaign changes.

### 2.1 Funnel Totals, Cycle Speed & In-Kind Exposure
- **Funnel Progression:** `180` researched → `60` qualified (`33.3%`) → `58` opportunities → **`24` confirmed partnerships (`41.4%` opportunity-to-confirmed close rate)**.
- **Confirmed Partnership Value:** **₹22.40L** total contractual value (**avg ₹93,333/deal**).
  - Of this, **₹2.40L** across 4 deals was `in_kind` rather than cash, and the 2025 dataset contains **no bank-receipt cash verification**.
- **Cycle Speed (`created_at` → `partner_confirmed`):** Confirmed deals closed in **5 to 13 days** (median **10 days**), and proposed values held without discounting on confirmed contracts. This empirical 10-day close speed supports placing a hard **T-14 Day (Week 10) Cash Collection Cutoff** prior to opening so signed contracts have two full weeks to clear invoicing and UTR settlement.

### 2.2 2025 Channel Performance & Why Cold Outreach Is Excluded

| 2025 Channel | Opportunities | Confirmed | Close Rate | Confirmed Value | 2026 Decision & Rationale |
| --- | :---: | :---: | :---: | :---: | --- |
| **Warm Introductions** | 9 | 8 | 88.9% | ₹7.85L | **Scale (Bet 1):** Highest trust & fast founder access |
| **Creator Referrals** | 9 | 9 | 100.0% | ₹7.85L | **Scale (Bet 4):** Proven 100% opp-to-close via trusted scouts |
| **Partner Interest Form** | 7 | 7 | 100.0% | ₹6.70L | **Scale (Bet 2):** High-intent inbound leads convert cleanly |
| **Brand Discovery Email** | 11 | 0 | 0.0% | ₹0 | **Excluded:** 0/11 closed despite high outreach volume |
| **LinkedIn Broadcast** | 12 | 0 | 0.0% | ₹0 | **Excluded:** 0/12 closed; wastes team bandwidth |
| **Past Conversation Revival** | 10 | 0 | 0.0% | ₹0 | **Repurposed (Bet 3):** Revival alone failed; pivot to add-ons & advance collection |
| **Total** | **58** | **24** | **41.4%** | **₹22.40L** | **24 of 25 relationship/inbound vs. 0 of 33 cold/revival** |

### 2.3 Key Analytical Reframe: Lead Volume Is the Bottleneck
Because **24 of 25** warm/inbound opportunities closed once created, those 89–100% close rates measure downstream closing on *already-qualified opportunities*—not infinite top-of-funnel supply. Scaling from 2025's ₹22.4L confirmed value to ₹20.0L–₹32.4L in **collected cash** depends on driving qualified lead volume through explicit channel drivers (`Warm Intros Made`, `Landing Page Visits`, `Active Referral Partners`) and enforcing cash collection discipline.

---

## 3. Historical Facts vs. 2026 Planning Assumptions

Both the application UI and AI Growth Analyst enforce strict separation between **`[DATA]`** (observed historical or live records) and **`[ASSUMPTION]`** (management estimates):

| Dimension | 2025 Historical Evidence (`[DATA]`) | 2026 Planning Assumptions (`[ASSUMPTION]`) |
| --- | --- | --- |
| **Cash vs. Signed Value** | `₹22.4L` *confirmed* face value (`₹2.4L` in-kind; zero bank-receipt evidence) | **70.0%** Downside · **83.3%** Base (`20/24`) · **90.0%** Stretch (`27/30`) cash realization |
| **Deal Size** | `₹93,333` average confirmed value | **₹1.00L** Base realized · **₹1.20L** Stretch realized (via add-ons & Flagship tiers) |
| **Stage Conversion Rates** | `41.4%` overall opp-to-confirmed (`24/58`) | Prospect→Conv: **50%** · Conv→Prop: **50–60%** · Prop→Signed: **33–40%** · Signed→Paid: **83–90%** |
| **Attribution & Overlap** | Single originating campaign recorded | **15% cross-channel overlap haircut**; Base 24 signed deals allocated non-overlapping (`7+5+5+5+2`) |
| **Prioritization & Rules** | Not in historical dataset | ICE scores and Scale/Change/Stop cutoffs are editable management guardrails |

---

## 4. Quantitative Funnel Math & Scenario Modeling

### Why These Targets?
- **Base Case (₹20.0L Cash Collected):** Represents **89%** of 2025's ₹22.4L confirmed value, conservatively adjusted for **cash-only** realization (`20 paying sponsors × ₹1.0L` out of 24 signed contracts = **83.3%** realization).
- **Downside Case (₹16.8L Cash Collected):** Stress-tests a slower payment cycle where only **70%** of 24 signed contracts settle cash before the T-14 cutoff (`24 × ₹1.0L × 70% = ₹16.8L`), triggering immediate cash-collection sprints.
- **Stretch Case (₹32.4L Cash Collected):** Represents **1.45×** 2025 confirmed value, achieved by lifting top-of-funnel prospects (`300`), tightening industry-tailored proposal pitch conversion (`60%` Conv→Prop), bundling workshop/content add-ons (`₹1.2L` realized avg deal), and improving advance-payment realization to **90%** (`27 paying × ₹1.2L = ₹32.4L`).

| Funnel Stage | Downside (70% Real.) | Base Case (₹20.0L) | Stretch Case (₹32.4L) | Stage Conversion |
| --- | :---: | :---: | :---: | --- |
| **Prospects** | 240 | **240** | **300** | Top-of-funnel |
| **Meaningful Conversations** | 120 | **120** | **150** | `50%` → `50%` |
| **Proposals Sent** | 60 | **60** | **90** | `50%` → `60%` |
| **Signed Contracts** *(excluded from target)* | 24 | **24** | **30** | `40%` → `33.3%` |
| **Paying Sponsors** *(cash before opening)* | ~17 (`16.8`) | **20** | **27** | `70%` / `83.3%` / `90%` |
| **Verified Cash Collected** | **₹16.8L** | **₹20.0L** | **₹32.4L** | `₹1.0L` / `₹1.0L` / `₹1.2L` |

### Non-Overlapping Base-Case Deal Split (24 Signed Deals)
To avoid double-counting overlapping channel contribution ranges, the 24 Base signed deals are allocated across bets after applying a **15% cross-channel overlap haircut**:
- **Bet 1 (Business & Founder Network):** 7 deals
- **Bet 2 (Inbound & Industry Engine):** 5 deals
- **Bet 3 (Pipeline Reactivation & Revenue Opt.):** 5 deals
- **Bet 4 (Creator, Community & Campus Referrals):** 5 deals
- **Bet 5 (Flagship & Experiential):** 2 deals  
**Total:** `7 + 5 + 5 + 5 + 2 = 24 Signed Deals`

---

## 5. Prioritization Framework, Tradeoffs & The 5 Strategic Bets

### Prioritization Logic: ICE (`Impact × Confidence × Ease ÷ 10`)
With a strict **₹1,40,000 (₹1.40L)** acquisition budget and a 12-week window, initiatives are scored on **Impact** (cash upside), **Confidence** (2025 empirical proof), and **Ease** (speed & founder-time cost).

| Rank | Strategy (Bet) | ICE (`I×C×E`) | Week 1–4 Budget | Target Contribution | Base Deals | Key Dependency / Tradeoff |
| :---: | --- | :---: | :---: | :---: | :---: | --- |
| **1** | **Business & Founder Network** | **56.7** (`9×9×7`) | ₹30,000 | ₹6–8L | 7 | Capped by warm network size & founder time |
| **2** | **Inbound & Industry Engine** | **51.2** (`8×8×8`) | ₹20,000 | ₹5–7L | 5 | Depends on external traffic from Bets 1 & 4 |
| **3** | **Pipeline Reactivation & Revenue Opt.** | **50.4** (`8×7×9`) | ₹15,000 | ₹3–5L inc. | 5 | Revival alone failed (0/10); must focus on add-ons & advances |
| **4** | **Creator, Community & Campus Referrals** | **44.8** (`8×8×7`) | ₹30,000 | ₹5–7L | 5 | Lead quality varies; incentives paid on qualified leads only |
| **5** | **Flagship & Experiential Partnerships** | **35.0** (`10×7×5`) | ₹45,000 | ₹7–10L | 2 | Longest cycle, 32% of budget; capped at 5 targeted pitches |

### Explicit Capital Allocation Decisions
- **Double Down (`₹80,000`, 57% of initial budget + `₹15,000` optimization):** Bets 1, 2, and 4 cover the three channels responsible for **100% (24/24)** of 2025 confirmed deals, paired with Bet 3 to increase deal size via add-ons and enforce advance collection.
- **Pursue Selectively (`₹45,000` initially, capped at 5 pitches):** Bet 5 targets high-ticket title/FounderX deals, gated strictly by the 5-pitch rule. When Week-4 data shows **0 serious negotiations from 5 pitches (`STOP`)**, unspent budget (`₹35,000`) is redeployed to Bets 2 & 4—or via the app's one-click **ICE Stage-Gated Rebalance** (`Flagship ₹30K stage-gated [₹15K+₹15K]`, `Inbound ₹25K`, `Reserve ₹10K`).
- **Avoid / Reject:** Mass cold email (`0/11` in 2025), LinkedIn cold broadcast (`0/12` in 2025), logo-only low-ticket stalls, and untargeted paid ads.

---

## 6. Experimentation & Scale / Change / Stop Guardrails

Every bet tracks one critical variable and leading indicator reviewed weekly in the Growth Center:

| Bet | Critical Variable | Leading Signal | SCALE Rule | CHANGE Rule | STOP Rule | Week-4 Seed State |
| --- | --- | --- | --- | --- | --- | --- |
| **1. Business Network** | Intro → Meeting % | Intros made; meetings within 7 days | `≥ 30%` *(min 20 intros for full confidence)* → add roundtables | `15–30%` → refine target list & pitch | `< 15%` after `20` intros → pause, move budget to #2/#4 | `5/14 (35.7%)` → **SCALE** *(Low Sample `<20`)* |
| **2. Inbound Engine** | Visitor → Lead % | Page visits, form starts by industry | `≥ 5%` → drive more traffic | `2–5%` → rewrite industry pitch & form | `< 2%` → rebuild page & offer | `14/420 (3.3%)` → **CHANGE** |
| **3. Pipeline & Revenue** | Reply + Add-on uptake | Reply rate, add-ons sold, advances | `≥ 25%` replies & `≥ 2` add-ons → extend | Flat conversion → test packages & cadence | `< 12%` replies after `15+` contacts → close low-fit leads | `4/16 (25.0%), 2 add-ons` → **SCALE** |
| **4. Creator Referrals** | Qualified leads / partner | Links activated, qualified leads | `≥ 3.0` leads/partner → recruit more, lift incentives | `1.0–3.0` → fix brief & targeting | `< 1.0` lead/partner → drop partner, pause incentive | `10/4 (2.50/partner)` → **CHANGE** |
| **5. Flagship** | Serious negot. / pitch | Deck requests, budget-holder meetings | `≥ 3` serious from 5 pitches → add pitches | `1–2` serious → repackage benefits | `0` serious after `5` pitches → **STOP**, redeploy unspent | `0/5 pitches` → **STOP** |

---

## 7. Product Architecture & Implemented Features

### Single Source of Truth
- `src/data/seedData.js`: Read-only `HISTORICAL_2025` baseline + Week-4 `INITIAL_CAMPAIGNS`, `INITIAL_DEALS` (22 Bengaluru deals), `INITIAL_TASKS`, `INITIAL_ASSUMPTIONS`, `INITIAL_THRESHOLDS`, and `INITIAL_AUDIT_LOG`.
- `src/hooks/useGrowthState.js`: Persistent state synced to `localStorage` (`campusx_growth_center_v2`) with audit logging and a **Reset Demo Data** action that resets both state and AI conversation history.
- `src/utils/analytics.js`: Pure calculation engine driving all 10 KPIs, funnel drop-off diagnostics, Week-4 pace deficit, channel ROAS, scenario forecasts, and `evaluateCampaignRule()` verdicts.

### 2-Zone Workspace UI
1. **Growth Dashboard (`src/components/DashboardTab.jsx`):** Dual-milestone North-Star progress bar separating Verified Cash (`₹7.80L`) from Signed Unpaid contracts (`₹3.40L` hatched amber), Downside/Base/Stretch scenario toggle, editable assumptions drawer, 10-KPI grid, Recharts conversion-funnel & channel-yield charts, and tabbed Execution Tasks / Audit Log.
2. **Campaigns & Bets (`src/components/CampaignsTab.jsx`, `src/components/ReallocateModal.jsx`):** Interactive leading-signal steppers, spend logging, Pause/Resume controls, unspent budget reallocation modal enforcing the ₹1.40L cap, one-click ICE Stage-Gated Rebalance, editable thresholds, and collapsible rule details.
3. **Sponsor Pipeline (`src/components/PipelineTab.jsx`):** Multi-filter sponsor table, Add Sponsor Lead form, 1-click stage progression (`→ Next Stage`), and partial/full **Record Payment** inputs.
4. **2025 Benchmark Modal (`src/components/BenchmarkModal.jsx`):** Toggleable read-only 2025 historical evidence, channel chart, 24-deal base split, and Bengaluru market proof.

### Embedded AI Growth Analyst (`api/analyst.js`, `src/utils/localAnalyst.js`, `src/components/AnalystPanel.jsx`)
- **Tool Calling (`/api/analyst.js`):** Connects via `@google/genai` (`gemini-3.8-flash` primary with `gemini-2.5-flash` fallback) using 7 declared database tools (`get_funnel_kpis`, `get_campaign_rules_audit`, `get_deals_breakdown`, `get_tasks_and_deadlines`, `get_historical_2025_data`, `get_projections_and_assumptions`, `propose_growth_action`). All calculations execute in deterministic JS code rather than LLM mental arithmetic.
- **Deterministic Fallback (`src/utils/localAnalyst.js`):** Mirrors the same query tools with multi-turn follow-up resolution (`inferFollowUpContext`) so the analyst works reliably even without `GEMINI_API_KEY`.
- **Human-in-the-Loop Execution:** Never mutates state silently; proposed actions render interactive **`[Confirm & Execute]`** and **`[Dismiss]`** cards that update budgets, campaign statuses, tasks, and the Audit Log only on explicit user confirmation.
- **Honest Uncertainty:** Explicitly states *"The data can't answer this"* when asked about fields absent from the schema (e.g., sponsor internal marketing budgets, ad CTR/CPC, 2025 bank-receipt dates, or post-event ROI).

---

## 8. Tools, Plans & Attribution

| Tool / Library | Plan / License | Purpose | Reused / Modified / Verified |
| --- | --- | --- | --- |
| **React 18 + Vite 5.4** | Open Source (MIT) | Frontend SPA framework & bundler | Configured `package.json` & `vite.config.js`; verified production build on Vercel |
| **Tailwind CSS 3.4** | Open Source (MIT) | Executive SaaS styling | Added custom `.bg-hatched-amber` pattern in `src/index.css` |
| **Recharts 2.15** | Open Source (MIT) | Funnel & channel bar charts | Built responsive funnel bottleneck & channel yield charts |
| **Lucide React 0.468** | Open Source (ISC) | Interface icons | Used across navigation, cards, modals, and AI action cards |
| **Google AI Studio (`@google/genai`)** | Free Tier API Key | Gemini tool-calling runtime | Built custom 7-tool function-calling loop in `api/analyst.js` with deterministic fallback |
| **Vercel** | Hobby (Free) | Hosting + serverless `/api/analyst` | Configured `vercel.json` SPA rewrites excluding `/api/*`; verified `Ready` deployment |
| **GitHub** | Free | Source control & Vercel CI | Connected `main` branch directly to Vercel auto-deploys |
| **Antigravity AI Assistant** | IDE Workspace | Code generation, refactoring & QA | Audited imports, JSON configs, edge cases, and data-to-README consistency |

---

## 9. Setup & Deployment Instructions

### Local Setup
```bash
npm install
npm run dev
```
To test live Gemini tool calling locally, copy `.env.example` to `.env.local`, set `GEMINI_API_KEY=<your-gemini-api-key>` (keep keys only in `.env.local` or Vercel Environment Variables, never committed to GitHub), and run `vercel dev`. Under plain `npm run dev` (or without an API key), the built-in deterministic tool engine runs automatically.

### Production Build & Lint
```bash
npm run build
npm run lint
```

### Deploy on Vercel
1. Import the GitHub repository into Vercel with **Framework Preset: `Vite`**, **Build Command: `npm run build`**, and **Output Directory: `dist`**.
2. *(Optional)* Add `GEMINI_API_KEY` in **Project Settings → Environment Variables** and redeploy.

---

## 10. Verification & Stress-Test Summary

Verified across 7 end-to-end QA workflows:
1. **Baseline KPI Consistency:** Confirmed `₹7,80,000` Cash Collected, `₹3,40,000` Signed Unpaid, `₹58,000` Spent, all 10 KPIs, and Downside (`₹16.8L`) / Base (`₹20.0L`) / Stretch (`₹32.4L`) projections.
2. **Pipeline Mutations:** Recorded partial and full payments on `Signed` deals, added new sponsor leads, advanced stages, and confirmed live updates across Dashboard KPIs and AI tool outputs.
3. **Threshold Boundary Crossing:** Stepped leading signals across `SCALE`, `CHANGE`, `STOP`, and `INSUFFICIENT DATA` across all 5 bets (including Bet 1's 20-intro confidence gate).
4. **Budget Cap Invariant:** Verified `Reallocate Budget` and `Apply ICE Rebalance` maintain the `₹1,40,000` cap even when prior overspend exists.
5. **Human-in-the-Loop Execution:** Tested `Dismiss` (no mutation) and `Confirm & Execute` (updates budgets/status, creates `AI Confirmed` task, appends to Audit Log).
6. **Follow-Ups & Uncertainty:** Verified multi-turn follow-up queries and explicit *"The data can't answer this"* responses on unrecorded fields.
7. **Persistence & Reset:** Confirmed `localStorage` persistence across `F5` refreshes and clean state + chat reset via **Reset Demo Data**.

---

## 11. Known Limitations

- **Client-Side Persistence:** Edits persist in single-browser `localStorage` (`campusx_growth_center_v2`) rather than a multi-user Postgres/Supabase backend; clearing browser storage or clicking **Reset Demo Data** restores the Week-4 seed state.
- **Simulated Seed Data:** Both CampusFest 2025 (`historical2025`) and the Week-4 2026 sponsor records are synthetic datasets constructed for growth simulation.
- **Immutable 2025 Baseline:** The historical 2025 dataset is read-only by design (per assignment instructions) and has no CSV upload override.
- **Live LLM Flexibility:** Novel hypothetical natural-language queries are handled most flexibly when `GEMINI_API_KEY` is configured in Vercel; without a key, the deterministic fallback routes structured queries and common follow-ups using live computed data.
