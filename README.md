# CampusX Growth Center — Sponsorship Growth & Analytics Platform

An operational Sponsorship Growth & Analytics Command Center built for **CampusX (Bengaluru)** — a 2-day, 10,000-attendee flagship festival (*Campus Carnival, Innovation Arena, FounderX Summit, Brand Experience Boulevard*) — aligned with the **Associate PM – Growth (Challenge B: Sponsorship Growth)** strategy.

---

## 1. Core Architecture: Single Source of Truth

All metrics, targets, historical records, campaigns, sponsor deals, payments, tasks, thresholds, and audit entries live in one unified persistent store (`src/data/seedData.js` + `src/hooks/useGrowthState.js` synced to `localStorage`):

- **Dashboard (`DashboardTab.jsx`)**, **Campaign Controls (`CampaignsTab.jsx`)**, **Sponsor Pipeline (`PipelineTab.jsx`)**, and the **Embedded AI Growth Analyst (`AnalystPanel.jsx` / `api/analyst.js`)** all compute from the exact same deterministic analytics engine (`src/utils/analytics.js`).
- Modifying any lead stage, payment receipt, campaign signal, spend, budget allocation, or threshold immediately recalculates all 10 KPIs, funnel diagnostics, scenario projections, rule pills, and AI tool outputs across reloads.

---

## 2. Research Sources & CampusFest 2025 Dataset Analysis

### Why Bengaluru? (External Market Evidence)
| Metric | Value | Source |
| --- | --- | --- |
| Colleges in Bengaluru Urban | **1,148** (highest of any Indian district) | AISHE 2023–24 |
| Active Startups in Bengaluru | **16,000+** | Startup Genome 2025 |
| Share of India's Startup Funding (2024) | **47%** | Startup Genome 2025 |
| Global Startup Ecosystem Rank | **#14** | Startup Genome 2025 |

### CampusFest 2025 Synthetic Dataset Analysis (`historical2025` — Read-Only)
- **Top-of-Funnel to Confirmed:** 180 brands researched → 60 qualified (33.3%) → 58 opportunities → **24 confirmed partnerships (41.4% opportunity-to-confirmed close rate)**.
- **Confirmed Partnership Value:** **₹22.4L** total contractual value (avg **₹93,333/deal**), including **₹2.4L in-kind** support.
  - **Crucial Distinction:** `confirmed_value_inr` in the 2025 dataset is *contractual face value*, **not verified bank-receipt cash collected**.
- **Cycle Speed:** Across confirmed deals in the 2025 history table, time from opportunity creation to `partner_confirmed` ranged from **5 to 13 days** (median **10 days**), directly supporting a **T-14 Day Cash Collection Cutoff (Week 10)** prior to CampusX opening.
- **Channel Performance (2025):**
  - **Warm Introductions:** 8 of 9 opps confirmed · **₹7.85L** (88.9%)
  - **Creator Referrals:** 9 of 9 opps confirmed · **₹7.85L** (100.0%)
  - **Partner Interest Form:** 7 of 7 opps confirmed · **₹6.70L** (100.0%)
  - **Brand Discovery Email:** 0 of 11 opps confirmed · **₹0** (Excluded in 2026)
  - **LinkedIn:** 0 of 12 opps confirmed · **₹0** (Excluded in 2026)
  - **Past Conversation Revival:** 0 of 10 opps confirmed · **₹0** (Repurposed to add-ons & cash collection)
- **Key Strategic Reframe:** Because 24 of 25 relationship/inbound opportunities closed, the historical bottleneck was **qualified lead volume**, not closing script conversion. Each 2026 bet therefore centers on a specific volume driver (`Intros Made`, `Page Visits`, `Active Partners`).

---

## 3. Historical Facts vs. 2026 Planning Assumptions

| Dimension | Verified Historical Data (2025) | 2026 Management Planning Assumptions |
| --- | --- | --- |
| **Deal Value & Realization** | ₹22.4L *confirmed value* (avg ₹93,333; incl. ₹2.4L in-kind; no bank receipt data) | **Downside:** 70% payment realization (**₹16.8L**)<br>**Base:** 83.3% payment realization, ₹1.0L realized avg (**₹20.0L**)<br>**Stretch:** 90% payment realization, ₹1.2L realized avg (**₹32.4L**) |
| **Funnel Conversion Rates** | 41.4% opportunity-to-confirmed overall (24/58) | Prospect→Conv: **50%** · Conv→Proposal: **50–60%** · Proposal→Signed: **33–40%** · Signed→Paid: **83–90%** |
| **Channel Attribution** | Single originating campaign recorded | Explicit **15% overlap haircut** applied; Base 24 signed deals split cleanly: **Business (7) + Inbound (5) + Pipeline (5) + Creator (5) + Flagship (2) = 24** |

---

## 4. Exact Funnel Math & ICE Prioritization

### Target Funnel Math
- **Base Case (₹20.0L Cash Collected):**
  `240 Prospects` → *(50%)* → `120 Conversations` → *(50%)* → `60 Proposals` → *(40%)* → `24 Signed Deals` → *(83.3%)* → `20 Paying Sponsors × ₹1.0L = ₹20.0L`
- **Downside Case (₹16.8L Cash Collected):**
  `24 Signed Deals × ₹1.0L × 70% payment realization = ₹16.8L`
- **Stretch Case (₹32.4L Cash Collected):**
  `300 Prospects` → *(50%)* → `150 Conversations` → *(60%)* → `90 Proposals` → *(33.3%)* → `30 Signed Deals` → *(90%)* → `27 Paying Sponsors × ₹1.2L = ₹32.4L`

### 5 Strategic Bets Ranked by ICE (`Impact × Confidence × Ease ÷ 10`) — Total Cap: ₹1,40,000
1. **Business & Founder Network** — ICE **56.7** (`9×9×7`) | Budget: ₹30,000 | Target: ₹6–8L (7 base deals)
   - *SCALE:* `≥ 30%` intro→meeting (min 20 intros) | *CHANGE:* `15–30%` | *STOP:* `< 15% after 20 intros`
2. **Inbound & Industry Engine** — ICE **51.2** (`8×8×8`) | Budget: ₹20,000 | Target: ₹5–7L (5 base deals)
   - *SCALE:* `≥ 5%` visitor→lead | *CHANGE:* `2–5%` | *STOP:* `< 2%`
3. **Pipeline Reactivation & Revenue Optimization** — ICE **50.4** (`8×7×9`) | Budget: ₹15,000 | Target: ₹3–5L incremental (5 base deals)
   - *SCALE:* Reply (`≥ 25%`) & add-on/payment conversion improving (`≥ 2` add-ons) | *CHANGE:* Flat | *STOP:* `< 12%` replies after `15+` contacts
4. **Creator, Community & Campus Referrals** — ICE **44.8** (`8×8×7`) | Budget: ₹30,000 | Target: ₹5–7L (5 base deals)
   - *SCALE:* `≥ 3` qualified leads/partner | *CHANGE:* `1–3` | *STOP:* `< 1` lead/partner
5. **Flagship & Experiential Partnerships** — ICE **35.0** (`10×7×5`) | Budget: ₹45,000 (supports 1-click ICE Stage-Gated Rebalance to ₹30K + ₹10K Reserve) | Target: ₹7–10L (2 base deals)
   - *SCALE:* `≥ 3` serious negotiations from 5 pitches | *CHANGE:* `1–2` | *STOP:* `0` after 5 pitches → pause & redeploy

---

## 5. Embedded AI Growth Analyst (Tool Calling + Human-in-the-Loop)

- **Vercel Serverless Route (`/api/analyst.js`)** uses `@google/genai` (`gemini-3.8-flash`) with **function declarations** (`get_funnel_kpis`, `get_campaign_rules_audit`, `get_deals_breakdown`, `get_tasks_and_deadlines`, `get_historical_2025_data`, `get_projections_and_assumptions`, `propose_growth_action`) so all arithmetic is computed deterministically in code rather than LLM mental math.
- **Deterministic Fallback (`src/utils/localAnalyst.js`)** mirrors the exact same query tools so the analyst runs seamlessly offline or without `GEMINI_API_KEY`.
- **Human-in-the-Loop Safety:** The AI can never mutate state silently; it stages interactive **Action Cards** requiring explicit `[Confirm & Execute]` approval before updating budgets, campaign statuses, tasks, or the audit log.
- **Honest Uncertainty:** Questions referencing non-existent fields (e.g., a sponsor's internal marketing budget, ad CTR, or post-event ROI) return *"The data can't answer this"* with an explicit breakdown of tracked vs. untracked fields.

---

## 6. Local Setup & Vercel Deployment

### Local Development
```bash
npm install
npm run dev
```
- Optionally copy `.env.example` to `.env.local` and set `GEMINI_API_KEY=...` when running with `vercel dev` to test live Gemini function calling; without a key (or under plain `vite`), the built-in deterministic tool engine runs automatically.

### Production Build Check
```bash
npm run build
npm run lint
```

### Deploy to Vercel
1. Push repository to GitHub/GitLab or run `vercel`.
2. Add `GEMINI_API_KEY` in **Vercel Project Settings → Environment Variables** (optional — fallback works without it).
3. `vercel.json` handles SPA rewrites while routing `/api/analyst` to `/api/analyst.js`.

---

## 7. Known Limitations
- **Client-Side Persistence:** State persists in browser `localStorage` (`campusx_growth_center_v2`) rather than a multi-user Postgres database; clearing browser storage or clicking **Reset Demo Data** restores the Week-4 snapshot.
- **Simulated Seed Data:** Both CampusFest 2025 and Week-4 2026 sponsor records are synthetic operational data for growth simulation.
- **Gemini Model Availability:** Live `/api/analyst.js` calls require a valid `GEMINI_API_KEY` and network access to Google GenAI; otherwise the app automatically routes to the deterministic tool engine.
