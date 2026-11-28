# Asset Inventory Planner

A full-stack web application for a fictional power utility. It stores substation assets (transformers, circuit breakers, switchgear, CT/PT, protection relays) with age, condition ratings, and maintenance history, then automatically calculates risk-based priorities to rank which assets to replace or maintain first—with clear, plain-English explanations for every recommendation.

- **Live Demo:** https://asset-inventory-planner.vercel.app/

- **Research Note:** see [RESEARCH.md](./RESEARCH.md)
- **Design Decisions:** see [DECISIONS.md](./DECISIONS.md)

---

## Features

- **Asset Inventory:** Searchable, filterable, and sortable asset register with colour-coded health badges and pagination. Filter by substation, asset type, and action band.
- **Asset Detail Page:** Complete equipment specifications, maintenance history timeline, test result history, and interactive breakdown of Health Index, Probability of Failure, and Consequence of Failure with an explainable summary.
- **Priority Plan:** Assets dynamically ranked by monetised risk score ($\text{PoF} \times \text{CoF}$), mapped into four actionable bands (*Replace now*, *Plan replacement*, *Increase maintenance*, *Monitor*), featuring the cumulative replacement cost for top priorities.
- **CSV Export:** One-click CSV export of the ranked priority plan via `/api/plan/export`.
- **Operations Dashboard:** Real-time metrics showing asset counts per action band, average Health Index grouped by substation (Recharts bar chart), and fleet-wide age distribution.
- **Asset & Maintenance Management:** Add new assets and record dated maintenance logs with cost and diagnostic findings.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, React 19 Server Components)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Data Visualisation:** Recharts
- **Database:** PostgreSQL (hosted on Supabase)
- **ORM:** Prisma v6
- **Testing:** Vitest
- **Deployment:** Vercel (Singapore `sin1` region)

---

## How Scoring Works (Summary)

The prioritization pipeline follows principles inspired by the UK regulator-approved **DNO Common Network Asset Indices Methodology (CNAIM)**:

1. **Health Index (HI: 0–100):** Evaluated from visual condition inspection (weight 0.4), age relative to assumed design life (weight 0.3), overdue maintenance past the 12-month interval (weight 0.2), and an optional transformer diagnostic test modifier (weight 0.1).
2. **Probability of Failure (PoF: 1–5):** Mapped inversely from the Health Index (e.g. $\text{HI} \ge 80 \rightarrow 1$, $\text{HI} < 20 \rightarrow 5$).
3. **Consequence of Failure (CoF: 1–5):** Composite average of criticality factors: customer count, operating voltage level, lack of backup redundancy ($N-1$), and replacement cost.
4. **Risk Score & Action Bands:**
   $$\text{Risk} = \text{PoF} \times \text{CoF} \quad (\text{Scale: } 1\text{ to } 25)$$
   - $\text{Risk} \ge 20 \implies$ **Replace now**
   - $\text{Risk} \ge 12 \implies$ **Plan replacement**
   - $\text{Risk} \ge 6 \implies$ **Increase maintenance**
   - $\text{Risk} < 6 \implies$ **Monitor**

All weights, assumed lifespans, and scoring thresholds are cleanly isolated in [`lib/scoring-config.ts`](./lib/scoring-config.ts). For full mathematical formulas and domain literature, see [`RESEARCH.md`](./RESEARCH.md).

---

## How to Run

### Option A: Use the Live Link
Open the Vercel demo link above. Sample data (50 assets across 5 substations) is already loaded.

### Option B: Run Locally

#### Prerequisites
- Node.js 18+
- PostgreSQL database (a free [Supabase](https://supabase.com/) project is recommended)

#### 1. Clone & Install Dependencies
```bash
git clone <repo-url>
cd rmproject
npm install
```

#### 2. Configure Environment Variables
Copy the example environment configuration:
```bash
cp .env.example .env
```
Open `.env` and fill in your connection strings:
```env
# Supabase Transaction Pooler (port 6543) - used at runtime by the Next.js app
DATABASE_URL="postgresql://postgres.[REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"

# Direct PostgreSQL Connection (port 5432) - used by Prisma CLI for migrations and seeding
DIRECT_URL="postgresql://postgres.[REF]:[PASSWORD]@db.[REF].supabase.co:5432/postgres"
```

#### 3. Run Database Migrations
```bash
npx prisma migrate deploy
```

#### 4. Load Deterministic Sample Data
Seeds 5 substations, 50 assets across all asset types, realistic maintenance histories, and diagnostic tests:
```bash
npm run seed
```

#### 5. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | Supabase pooled connection string (port `6543`). **Must include `?pgbouncer=true`** to prevent prepared statement collisions in pooled/serverless environments. |
| `DIRECT_URL` | Supabase direct connection string (port `5432`). Used exclusively for Prisma migrations and schema pushes. |

> **Note:** Never commit `.env` with real credentials. Only `.env.example` belongs in version control.

---

## Project Commands

| Command | Action |
|---|---|
| `npm run dev` | Starts local Next.js development server at `localhost:3000` |
| `npm test` | Runs unit tests for the pure scoring engine using Vitest |
| `npm run build` | Compiles the production build (runs `prisma generate` followed by `next build`) |
| `npm run seed` | Seeds the database with 5 substations, 50 assets, and maintenance logs |
| `npm run reset-demo` | Clears all data and re-seeds the deterministic dataset from scratch |
| `npm run lint` | Runs ESLint checks |

---

## Deploying to Vercel

1. Push your code to a GitHub / GitLab repository.
2. In the [Vercel Dashboard](https://vercel.com/), click **Add New** $\rightarrow$ **Project**, and import the repository.
3. In **Settings $\rightarrow$ Environment Variables**, add:
   - `DATABASE_URL`: Your Supabase pooled URL (with `?pgbouncer=true&connection_limit=1`)
   - `DIRECT_URL`: Your Supabase direct URL (port 5432)
4. Deploy the project.
5. Seed the database once from your local environment pointing to your Supabase instance:
   ```bash
   npm run seed
   ```
6. The included [`vercel.json`](./vercel.json) automatically routes serverless functions to the **Singapore (`sin1`)** region, ensuring ultra-low database latency with Supabase `ap-southeast-1`.

---

## Project Structure

```
.
├── app/
│   ├── api/
│   │   ├── assets/              # GET (list/filter) & POST (create asset)
│   │   │   └── [id]/            # GET asset & POST maintenance record
│   │   ├── plan/                # GET ranked priority plan
│   │   │   └── export/          # GET plan as streamed CSV
│   │   └── substations/         # GET substations list
│   ├── assets/
│   │   ├── [id]/page.tsx        # Asset detail view & maintenance history
│   │   └── new/page.tsx         # Add new asset form
│   ├── inventory/page.tsx       # Searchable, sortable asset table
│   ├── plan/page.tsx            # Priority plan ranked by risk
│   ├── layout.tsx               # Root application shell
│   ├── page.tsx                 # Risk dashboard with KPIs & charts
│   └── globals.css              # Tailwind styling
├── components/
│   ├── badge.tsx                # Action band & test status badges
│   ├── dashboard-charts.tsx     # Recharts average HI by substation
│   ├── inventory-table.tsx      # Interactive client-side table with filters
│   ├── maintenance-form.tsx     # Modal/form to submit maintenance logs
│   └── nav.tsx                  # Top navigation bar
├── lib/
│   ├── asset-data.ts            # Prisma data fetcher & scoring aggregator
│   ├── prisma.ts                # PrismaClient singleton instance
│   ├── scoring-config.ts        # Centralised weights, thresholds & life assumptions
│   ├── scoring.ts               # Pure deterministic scoring engine
│   └── scoring.test.ts          # Vitest unit test suite
├── prisma/
│   ├── migrations/              # Tracked SQL migrations
│   ├── schema.prisma            # PostgreSQL schema definition
│   ├── seed.ts                  # Deterministic synthetic data generator
│   └── reset-demo.ts            # Script to wipe and re-seed demo data
├── DECISIONS.md                 # Architecture and technical design decisions
├── RESEARCH.md                  # Domain literature, CNAIM methodology & AI note
├── vercel.json                  # Vercel deployment configuration (region: sin1)
└── package.json                 # Project dependencies and npm scripts
```

---

## Assumptions

- **Expected Lifetimes:** Power Transformer (40 yrs), Circuit Breaker (35 yrs), Switchgear (40 yrs), CT/PT (35 yrs), Protection Relay (20 yrs). These are standard planning assumptions for this model, not statutory figures.
- **Maintenance Baseline:** A nominal 12-month maintenance interval is assumed across all asset classes.
- **Data:** All 50 assets and 5 substations are synthetically generated with a fixed seed for predictable, reproducible ranking.

---

## Known Limitations

- **Authentication:** No user accounts or role-based access control (RBAC).
- **Safety & Environmental Factors:** Does not model oil spill volume or public proximity due to lack of GIS spatial data.
- **Single Utility Scope:** Models one fictional regional power network with ~50 assets.
- **Free Supabase Inactivity:** Free-tier Supabase databases may sleep after extended inactivity; allow ~30 seconds to wake on initial load if idle.

---

## AI Disclosure

See **Section 8** of [`RESEARCH.md`](./RESEARCH.md) for full details on which components were generated with AI assistance, how outputs were verified, and specific architectural decisions where recommendations were revised.

---

## Author

- **Name:** Manik Bhatt
- **Email:** bhattmanik94@gmail.com
- **Track:** Track 2 – Asset Inventory Planner
