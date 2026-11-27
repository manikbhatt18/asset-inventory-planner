# Asset Inventory Planner

A small, explainable risk-based asset-management application for fictional utility substations. It helps answer: **with a limited budget, which asset should be replaced or maintained first, and why?**

## Status

Phases 1–7 complete: database schema/migration, deterministic demo data, configurable scoring, API routes, inventory/detail views, dashboard, priority plan, CSV export, and simple create/maintenance forms are included. Deployment and optional what-if controls remain future work.

## Run the deployed app

Deployment link: _to be added after the Vercel deployment phase_.

## Run locally

1. Create a free Supabase project (or use any PostgreSQL database).
2. Copy `.env.example` to `.env` and replace the placeholders. `DATABASE_URL` must be the pooled Supabase URL and `DIRECT_URL` the direct database URL.
3. Install dependencies: `npm install`.
4. Apply migrations: `npx prisma migrate deploy`.
5. Add deterministic demo data: `npm run seed`.
6. Start the app: `npm run dev`.

To reset the fictional demo data later, run `npm run reset-demo`.

## Scoring approach and assumptions

The app will calculate Health Index (HI), Probability of Failure (PoF), Consequence of Failure (CoF), and risk (`PoF × CoF`). Assets are ranked by risk and placed in action bands: Replace now, Plan replacement, Increase maintenance, or Monitor.

All weights, thresholds, maintenance intervals, and assumed expected lives are defined in `lib/scoring-config.ts`. Expected life values are assignment assumptions and must be cited separately in a research note; this repository does not claim them as sourced facts.

## Limitations

This is a demonstration tool, not an operational asset-management system. Scores use configurable heuristics, seed data is fictional, and recommendations require engineering review before real-world decisions.
