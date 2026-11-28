# Research Note: Asset Inventory Planner

**Track:** 2 – Asset Inventory Planner  
**Author:** Manik Bhatt
**Date:** 29 November 2026  

---

## 1. What I was asked to build

An electrical utility manages thousands of high-voltage substation assets—such as power transformers, circuit breakers, switchgear, instrument transformers (CT/PT), and protection relays. The challenge is that utility capital and operational budgets are strictly constrained. 

The objective of this application is to maintain a comprehensive inventory of substation assets with **condition scores, age, and maintenance histories**, and to generate an automated, **prioritised replacement and maintenance plan** that **clearly explains the reasoning** behind each ranking.

In one line: *With limited capital, which substation asset should be replaced or serviced first, and why?*

---

## 2. Why I chose this track

| Track | Evaluation & Feasibility | Decision |
|---|---|---|
| **1. Digital Twin** | Requires continuous telemetry streaming, time-series ingest, and complex transformer physical/chemical models (e.g. dissolved gas analysis kinetics, thermal hotspot modeling). In an 8–12 hour build, this risks becoming shallow mock charts without real physics. | Skipped |
| **2. Asset Inventory Planner** | The core engineering value lies in a robust, explainable, and defensible scoring methodology. It permits researching real utility asset standards, testing every edge case, and delivering an end-to-end operational tool. | **Chosen** |
| **3. Field Service PWA** | Requires dual mobile/desktop layouts, service worker lifecycle management, IndexedDB storage, and offline synchronization queues. High surface area for browser-specific edge case bugs. | Skipped |

I chose Track 2 because it allowed building an honest, end-to-end, fully tested system with a mathematically defensible prioritization model that directly mirrors real-world utility frameworks.

---

## 3. What I studied

### 3.1 How GB electricity utilities rank assets (CNAIM)
In Great Britain, Distribution Network Operators (DNOs) adhere to the **DNO Common Network Asset Indices Methodology (CNAIM)**, regulated and approved by Ofgem. CNAIM provides a standardised framework for assessing network asset risk. Key concepts adopted from CNAIM include:

1. **Health Index (HI):** A unified scale reflecting asset condition, derived from age relative to a baseline *normal expected life*, visual inspection ratings, and recorded defects.
2. **Criticality / Consequence of Failure (CoF):** CNAIM categorises failure impacts into four pillars: financial, safety, environmental, and network performance (customer interruptions and security of supply).
3. **Monetised Risk Formulation:** Risk is structured as $\text{Risk} = \text{Probability of Failure (PoF)} \times \text{Consequence of Failure (CoF)}$.
4. **Health Modifiers:** Observed test anomalies or overdue maintenance act as downward modifiers on an asset's baseline condition.

### 3.2 Transformer condition testing (DGA & IEEE C57.104)
For oil-immersed power transformers, utilities rely on **Dissolved Gas Analysis (DGA)** to identify nascent thermal and electrical faults (arcing, partial discharge, overheating of oil or cellulose). The **IEEE C57.104-2019** standard outlines interpretation criteria based on 90th and 95th percentile gas generation rates. In this application, rather than simulating raw chromatography gas parts-per-million (ppm), transformer diagnostic results are distilled into an operational test modifier (`PASS`, `WATCH`, `FAIL`) that directly influences the Health Index.

### 3.3 Age vs. Probability of Failure
Analysis of asset survival data (including references to CIGRE transformer reliability surveys) demonstrates that electrical asset failures follow a classic bathtub / Weibull hazard curve:
- Assets do not fail linearly with age. Failures rise noticeably as assets exceed their design lifetime (e.g., 40+ years for power transformers).
- A 30-year-old transformer that is regularly serviced and in pristine condition may have a lower risk profile than a 15-year-old neglected unit with failed oil tests.
- Therefore, **age relative to design life** must be combined with physical condition, rather than relying on raw chronological age alone.

---

## 4. My design

### 4.1 Evaluation pipeline

```
+-----------------------------------------------------------------------------------+
|                                     Asset Data                                    |
| (Type, Install Date, Condition [1-5], Maintenance History, Transformer Test Status) |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
                      +-------------------------------------+
                      |       Health Index (HI: 0-100)      |
                      | Condition + Age + Maint + Test Mod  |
                      +-------------------------------------+
                                         |
                                         v
                      +-------------------------------------+
                      |  Probability of Failure (PoF: 1-5)  |
                      +-------------------------------------+
                                         \
                                          \    +------------------------------------+
                                           +-> |     Risk Matrix = PoF x CoF        |
                                          /    |          (Scale: 1 - 25)           |
                                         /     +------------------------------------+
                      +-------------------------------------+            |
                      |  Consequence of Failure (CoF: 1-5)  |            v
                      | Customers + Voltage + Cost + Backup |     +---------------+
                      +-------------------------------------+     | Priority Rank |
                                         ^                        | Action Band   |
                                         |                        | Explanation   |
+--------------------------------------------------------+        +---------------+
|                    Criticality Data                    |
| (Substation Customers, Voltage kV, Redundancy, Cost)   |
+--------------------------------------------------------+
```

### 4.2 Health Index calculation (0–100)
A higher Health Index signifies a healthier asset:
$$\text{HI} = \frac{\sum (w_i \cdot s_i)}{\sum w_i}$$

- **Condition Sub-score (weight 0.40):** Inspection score (1 to 5) linearly mapped to $0\%\text{--}100\%$.
- **Age Sub-score (weight 0.30):** $100 - \left(\frac{\text{Age}}{\text{Expected Life}} \times 100\right)$, bounded at 0.
- **Maintenance Sub-score (weight 0.20):** Evaluated against a 12-month service interval. Every month overdue subtracts 4 points.
- **Diagnostic Test Modifier (weight 0.10, transformers only):** `PASS` (100), `WATCH` (55), `FAIL` (15). If no test exists (or for non-transformer assets), weights automatically re-normalise over the remaining three criteria.

### 4.3 Probability of Failure (PoF: 1–5)
Health Indices map to discrete probability categories:
- $\text{HI} \ge 80 \implies \text{PoF } 1$ (Very Low)
- $\text{HI} \in [60, 79] \implies \text{PoF } 2$ (Low)
- $\text{HI} \in [40, 59] \implies \text{PoF } 3$ (Medium)
- $\text{HI} \in [20, 39] \implies \text{PoF } 4$ (High)
- $\text{HI} < 20 \implies \text{PoF } 5$ (Critical / Imminent)

### 4.4 Consequence of Failure (CoF: 1–5)
Calculated as the unweighted mean of four severity criteria (each scored 1 to 5):
1. **Customers Served:** $\ge 10\text{k} \rightarrow 5$, $\ge 5\text{k} \rightarrow 4$, $\ge 2\text{k} \rightarrow 3$, $\ge 500 \rightarrow 2$, $< 500 \rightarrow 1$.
2. **Voltage Level:** $\ge 220\text{ kV} \rightarrow 5$, $\ge 132\text{ kV} \rightarrow 4$, $\ge 66\text{ kV} \rightarrow 3$, $\ge 33\text{ kV} \rightarrow 2$, $< 33\text{ kV} \rightarrow 1$.
3. **Redundancy (N-1 Security):** Without backup capacity $\rightarrow 5$; with backup capacity $\rightarrow 1$.
4. **Replacement Cost:** $\ge ₹15\text{L} \rightarrow 5$, $\ge ₹9\text{L} \rightarrow 4$, $\ge ₹5\text{L} \rightarrow 3$, $\ge ₹2.5\text{L} \rightarrow 2$, $< ₹2.5\text{L} \rightarrow 1$.

$$\text{CoF} = \text{round}\left(\frac{\text{Customers} + \text{Voltage} + \text{Redundancy} + \text{Cost}}{4}\right)$$

### 4.5 Risk score & Action bands
$$\text{Risk} = \text{PoF} \times \text{CoF} \quad (\text{range } 1 \text{ to } 25)$$

Assets are ranked descending by Risk (with ties broken by lower Health Index) and assigned an action band:
- **Replace now:** $\text{Risk} \ge 20$
- **Plan replacement:** $\text{Risk} \ge 12$
- **Increase maintenance:** $\text{Risk} \ge 6$
- **Monitor:** $\text{Risk} < 6$

Every asset generates a plain-English explanation of its ranking, for example:
> *"Rank 1: 44-year-old power transformer, condition 1/5, 48 months overdue for maintenance, serves 14,500 customers and has no backup."*

### 4.6 Planning assumptions (centralised in `lib/scoring-config.ts`)

| Asset Type | Assumed Expected Life | Typical Service Interval |
|---|---|---|
| Power Transformer | 40 years | 12 months |
| Circuit Breaker | 35 years | 12 months |
| Switchgear | 40 years | 12 months |
| Instrument Transformer (CT/PT) | 35 years | 12 months |
| Protection Relay | 20 years | 12 months |

*Note: These values are engineering assumptions selected for this planning model, not official statutory numbers.*

---

## 5. Technical choices and trade-offs

| Choice | Rationale | Trade-off |
|---|---|---|
| **Next.js 15 App Router** | Unified full-stack architecture with React Server Components. Server components query Prisma directly without extra API hops. | Stricter caching semantics and serverless execution models to configure compared to an Express API. |
| **PostgreSQL (Supabase) + Prisma ORM** | Strong relational integrity (cascading deletes, composite indexes), migration tracking, and type-safe query generation. | Requires connection pooler management (`pgbouncer=true`, `connection_limit=1`) on serverless runtimes. |
| **Pure, Decoupled Scoring Engine (`lib/scoring.ts`)** | Completely independent of database/UI code. All inputs and outputs are pure TypeScript interfaces. | Requires an adapter layer in `lib/asset-data.ts` to map Prisma records into pure scoring structs. |
| **Vitest Unit Test Suite** | Fast execution, native TypeScript support, zero setup overhead. | Tests business logic in memory; does not replace end-to-end browser integration tests. |
| **Rule-based & Deterministic (No Black-Box ML)** | Asset managers must legally and technically defend capital expenditure to regulators. Deterministic scoring guarantees explainability. | Cannot automatically infer hidden non-linear degradation patterns from historical telemetry. |

---

## 6. Limitations (honest disclosure)

1. **Synthetic data:** The 50 assets across 5 substations are synthetically generated using deterministic seeds. They demonstrate edge cases (e.g. old asset with backup vs. younger asset without backup) but are not real utility records.
2. **Simplified environmental & safety consequences:** Real CNAIM models quantify environmental impact (e.g. transformer insulating oil volume spills near watercourses) and public safety risk (proximity to schools or urban density). These were omitted due to lack of spatial GIS data.
3. **Single maintenance interval:** All asset classes currently share a 12-month maintenance baseline in config, whereas utilities often vary intervals between minor visual checks (6 months) and major overhauls (5–10 years).
4. **No authentication:** The application operates in open demonstration mode without role-based access control (RBAC).

---

## 7. Sources

1. **Energy Networks Association / Ofgem** – *DNO Common Network Asset Indices Methodology (CNAIM)* (v1.0 2016 & v2.1 2021):  
   - [CNAIM v1.0 (PDF)](https://www.ofgem.gov.uk/system/files/docs/2016/10/dno_common_network_asset_indices_methodology_v1.0_0.pdf)  
   - [CNAIM v2.1 Final (PDF)](https://ofgem.gov.uk/sites/default/files/docs/2021/04/dno_common_network_asset_indices_methodology_v2.1_final_01-04-2021.pdf)
2. **Ofgem** – *Decision on DNO Common Network Asset Indices Methodology* (October 2016):  
   - [Ofgem Decision Document](https://www.ofgem.gov.uk/system/files/docs/2016/10/dno_common_network_asset_indices_methodology_-_decision.pdf)
3. **Ofgem** – *Validation of the DNO Common Network Asset Indices Methodology, Appendix 2: Health Index, Criticality and Monetised Risk Framework*:  
   - [Validation Exercise Appendix 2](https://www.ofgem.gov.uk/system/files/docs/2016/01/appendix_2_validation_exercise.pdf)
4. **IEEE Std C57.104-2019** – *IEEE Guide for the Interpretation of Gases Generated in Mineral Oil-Immersed Transformers*:  
   - [IEEE Standards Association Summary](https://standards.ieee.org/ieee/C57.104/11641)
5. **CIGRE Working Group A2.37** – *Transformer Reliability Survey*:  
   - Analysis of international utility failure data and transformer lifespan distributions: [CIGRE Survey Synthesis Article](https://hrcak.srce.hr/file/466031)

---

## 8. AI note

### Which parts AI produced:
- Initial project scaffolding for Next.js 15 App Router and Tailwind utility classes.
- Seed script template for populating 50 synthetic assets and 5 substations with realistic engineering parameters.
- Recharts chart configuration for the dashboard overview.
- Initial drafting and structuring of this research note and documentation.

### How I checked them:
- Performed line-by-line review of all database models, Prisma queries, and API route handlers.
- Authored a comprehensive unit test suite (`lib/scoring.test.ts`) executed via Vitest to verify Health Index normalization, probability categorization, and action band transitions.
- Manually audited the risk ranking on the Priority Plan page to ensure critical high-voltage assets with zero redundancy and overdue maintenance consistently rank ahead of aged but redundant equipment.
- Verified database connection pooler configurations (`?pgbouncer=true`, `connection_limit=1`) to resolve Postgres prepared statement errors on serverless Vercel runtimes.

### One place I overruled the AI:
The AI initially proposed computing risk as a continuous floating-point calculation:
$$\text{Risk} = \left(\frac{100 - \text{HI}}{100}\right)^2 \times \text{Replacement Cost}$$
While mathematically continuous, this produced opaque scores (e.g. `Risk = 7,421.83`) and caused high-cost assets to completely dominate the priority list regardless of customer impact, voltage criticality, or backup redundancy. 

I overruled this approach in favor of the discrete $5 \times 5$ Risk Matrix used in CNAIM. I established separate 1–5 scales for Probability and Consequence, weighted customers served and grid redundancy equally with replacement cost, and mapped all parameters into an explicit, transparent configuration (`lib/scoring-config.ts`).

### One decision I changed my mind on:
I initially considered making diagnostic test records (`TestResult`) mandatory for all assets across all classes. However, after reviewing utility maintenance practices, I realized that routine diagnostic tests like Dissolved Gas Analysis are specific to oil-filled power transformers, whereas circuit breakers and relays typically undergo functional timing tests and visual inspection. I changed the design to make `TestResult` optional, applied diagnostic weights only to transformers, and implemented dynamic weight re-normalization so other asset classes are evaluated fairly without penalty.
