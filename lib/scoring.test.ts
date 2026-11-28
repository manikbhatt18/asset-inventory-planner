import { describe, expect, it } from "vitest";
import { calculateAssetScore, scoreExplanation } from "./scoring";

describe("Scoring Engine", () => {
  const baseDate = new Date("2026-01-01T00:00:00Z");

  it("calculates a high Health Index for a new, well-maintained asset", () => {
    const score = calculateAssetScore(
      {
        type: "POWER_TRANSFORMER",
        conditionScore: 5,
        installDate: new Date("2024-01-01T00:00:00Z"),
        redundancy: true,
        replacementCost: 1000000,
        customersServed: 5000,
        voltageKv: 132,
        latestMaintenanceDate: new Date("2025-06-01T00:00:00Z"),
        latestTransformerTestStatus: "PASS",
      },
      baseDate,
    );

    expect(score.healthIndex).toBeGreaterThan(80);
    expect(score.probabilityOfFailure).toBe(1);
    expect(score.actionBand).toBe("Monitor");
  });

  it("calculates a low Health Index and high risk for an old, degraded asset without backup", () => {
    const score = calculateAssetScore(
      {
        type: "POWER_TRANSFORMER",
        conditionScore: 1,
        installDate: new Date("1980-01-01T00:00:00Z"),
        redundancy: false,
        replacementCost: 2000000,
        customersServed: 15000,
        voltageKv: 220,
        latestMaintenanceDate: new Date("2020-01-01T00:00:00Z"),
        latestTransformerTestStatus: "FAIL",
      },
      baseDate,
    );

    expect(score.healthIndex).toBeLessThan(30);
    expect(score.probabilityOfFailure).toBeGreaterThanOrEqual(4);
    expect(score.consequenceOfFailure).toBeGreaterThanOrEqual(4);
    expect(score.risk).toBeGreaterThanOrEqual(20);
    expect(score.actionBand).toBe("Replace now");
  });

  it("generates a human-readable explanation", () => {
    const asset = {
      type: "CIRCUIT_BREAKER" as const,
      conditionScore: 2,
      installDate: new Date("1990-01-01T00:00:00Z"),
      redundancy: false,
      replacementCost: 500000,
      customersServed: 12000,
      voltageKv: 132,
      latestMaintenanceDate: new Date("2022-01-01T00:00:00Z"),
    };
    const score = calculateAssetScore(asset, baseDate);
    const explanation = scoreExplanation(asset, score, 1);

    expect(explanation).toContain("Rank 1:");
    expect(explanation).toContain("circuit breaker");
    expect(explanation).toContain("condition 2/5");
    expect(explanation).toContain("has no backup");
  });
});
