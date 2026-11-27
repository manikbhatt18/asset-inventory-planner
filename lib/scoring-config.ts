/**
 * Assignment assumptions, not externally sourced facts. All future scoring
 * logic must read weights and thresholds from this single configuration file.
 */
export const scoringConfig = {
  expectedLifeYears: {
    POWER_TRANSFORMER: 40,
    CIRCUIT_BREAKER: 35,
    SWITCHGEAR: 40,
    CT_PT: 35,
    PROTECTION_RELAY: 20,
  },
  healthIndexWeights: {
    condition: 0.4,
    age: 0.3,
    maintenance: 0.2,
    transformerTest: 0.1,
  },
  maintenanceIntervalMonths: 12,
  overdueMaintenancePenaltyPerMonth: 4,
  transformerTestHealth: { PASS: 100, WATCH: 55, FAIL: 15 },
  healthToProbabilityOfFailure: [
    { minimumHealthIndex: 80, probability: 1 },
    { minimumHealthIndex: 60, probability: 2 },
    { minimumHealthIndex: 40, probability: 3 },
    { minimumHealthIndex: 20, probability: 4 },
    { minimumHealthIndex: 0, probability: 5 },
  ],
  consequenceOfFailure: {
    customersServed: [
      { minimum: 10000, score: 5 },
      { minimum: 5000, score: 4 },
      { minimum: 2000, score: 3 },
      { minimum: 500, score: 2 },
      { minimum: 0, score: 1 },
    ],
    voltageKv: [
      { minimum: 220, score: 5 },
      { minimum: 132, score: 4 },
      { minimum: 66, score: 3 },
      { minimum: 33, score: 2 },
      { minimum: 0, score: 1 },
    ],
    replacementCost: [
      { minimum: 1500000, score: 5 },
      { minimum: 900000, score: 4 },
      { minimum: 500000, score: 3 },
      { minimum: 250000, score: 2 },
      { minimum: 0, score: 1 },
    ],
    redundancy: { available: 1, unavailable: 5 },
  },
  actionBands: [
    { minimumRisk: 20, label: "Replace now" },
    { minimumRisk: 12, label: "Plan replacement" },
    { minimumRisk: 6, label: "Increase maintenance" },
    { minimumRisk: 0, label: "Monitor" },
  ],
} as const;

export type AssetType = keyof typeof scoringConfig.expectedLifeYears;
export type ActionBand = (typeof scoringConfig.actionBands)[number]["label"];
