import { scoringConfig, type ActionBand, type AssetType } from "./scoring-config";

export type TransformerTestStatus = keyof typeof scoringConfig.transformerTestHealth;

export type ScoringAsset = {
  type: AssetType;
  conditionScore: number;
  installDate: Date;
  redundancy: boolean;
  replacementCost: number;
  customersServed: number;
  voltageKv: number;
  latestMaintenanceDate?: Date | null;
  latestTransformerTestStatus?: TransformerTestStatus | null;
};

export type AssetScore = {
  healthIndex: number;
  probabilityOfFailure: number;
  consequenceOfFailure: number;
  risk: number;
  actionBand: ActionBand;
  ageYears: number;
  maintenanceOverdueMonths: number;
  healthBreakdown: {
    condition: number;
    age: number;
    maintenance: number;
    transformerTest?: number;
  };
  consequenceBreakdown: {
    customers: number;
    voltage: number;
    redundancy: number;
    replacementCost: number;
  };
};

const monthsBetween = (from: Date, to: Date) =>
  Math.max(0, Math.floor((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24 * 30.44)));
const scoreFromBand = (value: number, bands: readonly { minimum: number; score: number }[]) =>
  bands.find((band) => value >= band.minimum)?.score ?? 1;

export function calculateAssetScore(asset: ScoringAsset, asOf = new Date()): AssetScore {
  const ageYears = Math.max(
    0,
    (asOf.getTime() - asset.installDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25),
  );
  const expectedLife = scoringConfig.expectedLifeYears[asset.type];
  const condition = ((asset.conditionScore - 1) / 4) * 100;
  const age = Math.max(0, 100 - (ageYears / expectedLife) * 100);
  const maintenanceAgeMonths = asset.latestMaintenanceDate
    ? monthsBetween(asset.latestMaintenanceDate, asOf)
    : monthsBetween(asset.installDate, asOf);
  const maintenanceOverdueMonths = Math.max(
    0,
    maintenanceAgeMonths - scoringConfig.maintenanceIntervalMonths,
  );
  const maintenance = Math.max(
    0,
    100 - maintenanceOverdueMonths * scoringConfig.overdueMaintenancePenaltyPerMonth,
  );
  const transformerTest =
    asset.type === "POWER_TRANSFORMER"
      ? scoringConfig.transformerTestHealth[asset.latestTransformerTestStatus ?? "WATCH"]
      : undefined;

  const baseWeight =
    scoringConfig.healthIndexWeights.condition +
    scoringConfig.healthIndexWeights.age +
    scoringConfig.healthIndexWeights.maintenance;
  const totalWeight =
    transformerTest === undefined
      ? baseWeight
      : baseWeight + scoringConfig.healthIndexWeights.transformerTest;
  const weightedHealth =
    condition * scoringConfig.healthIndexWeights.condition +
    age * scoringConfig.healthIndexWeights.age +
    maintenance * scoringConfig.healthIndexWeights.maintenance +
    (transformerTest ?? 0) * scoringConfig.healthIndexWeights.transformerTest;
  const healthIndex = Math.round(weightedHealth / totalWeight);
  const probabilityOfFailure =
    scoringConfig.healthToProbabilityOfFailure.find(
      (band) => healthIndex >= band.minimumHealthIndex,
    )?.probability ?? 5;

  const consequenceBreakdown = {
    customers: scoreFromBand(
      asset.customersServed,
      scoringConfig.consequenceOfFailure.customersServed,
    ),
    voltage: scoreFromBand(asset.voltageKv, scoringConfig.consequenceOfFailure.voltageKv),
    redundancy: asset.redundancy
      ? scoringConfig.consequenceOfFailure.redundancy.available
      : scoringConfig.consequenceOfFailure.redundancy.unavailable,
    replacementCost: scoreFromBand(
      asset.replacementCost,
      scoringConfig.consequenceOfFailure.replacementCost,
    ),
  };
  const consequenceOfFailure = Math.round(
    (consequenceBreakdown.customers +
      consequenceBreakdown.voltage +
      consequenceBreakdown.redundancy +
      consequenceBreakdown.replacementCost) /
      4,
  );
  const risk = probabilityOfFailure * consequenceOfFailure;
  const actionBand =
    scoringConfig.actionBands.find((band) => risk >= band.minimumRisk)?.label ?? "Monitor";

  return {
    healthIndex,
    probabilityOfFailure,
    consequenceOfFailure,
    risk,
    actionBand,
    ageYears: Math.floor(ageYears),
    maintenanceOverdueMonths,
    healthBreakdown: {
      condition: Math.round(condition),
      age: Math.round(age),
      maintenance: Math.round(maintenance),
      transformerTest,
    },
    consequenceBreakdown,
  };
}

export function scoreExplanation(asset: ScoringAsset, score: AssetScore, rank?: number) {
  const prefix = rank ? `Rank ${rank}: ` : "";
  const maintenance = asset.latestMaintenanceDate
    ? `${score.maintenanceOverdueMonths} months overdue for maintenance`
    : "no maintenance record";
  const backup = asset.redundancy ? "has backup capacity" : "has no backup";
  return `${prefix}${score.ageYears}-year-old ${asset.type.toLowerCase().replaceAll("_", " ")}, condition ${asset.conditionScore}/5, ${maintenance}, serves ${asset.customersServed.toLocaleString()} customers and ${backup}.`;
}
