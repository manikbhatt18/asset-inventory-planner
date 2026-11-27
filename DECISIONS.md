# Design decisions

## 1. Next.js App Router with TypeScript and Tailwind

**Decision:** Use the specified Next.js App Router stack with TypeScript and Tailwind.

**Alternatives:** Pages Router, a separate React SPA, or plain CSS.

**Trade-off:** App Router keeps server-side data access close to pages and TypeScript makes models and scoring safer. It has more framework conventions than a small SPA; Tailwind keeps styling fast but puts visual styles in JSX.

## 2. Supabase PostgreSQL, Prisma, and Vercel

**Decision:** Use Supabase Postgres accessed with Prisma and deploy to Vercel.

**Alternatives:** SQLite with a local file, raw SQL, or a self-managed database/server.

**Trade-off:** This combination provides a public deployed link, typed schema/client, and tracked migrations. It requires more setup than SQLite, especially separate pooled and direct URLs. The runtime app uses Supabase's pooled URL; migrations and seeding use the direct URL.

## 3. One scoring configuration module

**Decision:** Put assumed lifetimes, score weights, thresholds, and action bands in `lib/scoring-config.ts`.

**Alternatives:** Hard-code values in UI/API functions or store them in the initial database schema.

**Trade-off:** A single typed module is easy to audit and explain in an interview. Changing values still requires a deployment; later, a controlled settings table could be appropriate.

## 4. Changed decision: test-result data

**Initial idea:** Require detailed test-result records for every asset type.

**Changed decision:** Keep `TestResult` optional and initially use it only for transformer HI.

**Why:** The brief makes tests optional and calls out transformer oil/test results specifically. This keeps the initial seed and scoring model focused, while preserving a schema path for more test types later.
