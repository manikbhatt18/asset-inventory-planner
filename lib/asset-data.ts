import { type AssetType } from "@prisma/client";
import { prisma } from "./prisma";
import { calculateAssetScore, scoreExplanation, type AssetScore } from "./scoring";

export type AssetWithScore = {
  id: string;
  tag: string;
  type: AssetType;
  manufacturer: string;
  installDate: Date;
  conditionScore: number;
  redundancy: boolean;
  replacementCost: number;
  notes: string | null;
  substation: {
    id: string;
    name: string;
    region: string;
    voltageKv: number;
    customersServed: number;
  };
  latestMaintenanceDate: Date | null;
  score: AssetScore;
  explanation: string;
};

export async function getScoredAssets(): Promise<AssetWithScore[]> {
  const assets = await prisma.asset.findMany({
    include: {
      substation: true,
      maintenanceLogs: { orderBy: { date: "desc" }, take: 1 },
      testResults: { orderBy: { date: "desc" }, take: 1 },
    },
  });
  return assets.map((asset) => {
    const latestMaintenanceDate = asset.maintenanceLogs[0]?.date ?? null;
    const score = calculateAssetScore({
      type: asset.type,
      conditionScore: asset.conditionScore,
      installDate: asset.installDate,
      redundancy: asset.redundancy,
      replacementCost: Number(asset.replacementCost),
      customersServed: asset.substation.customersServed,
      voltageKv: asset.substation.voltageKv,
      latestMaintenanceDate,
      latestTransformerTestStatus: asset.testResults[0]?.status,
    });
    return {
      id: asset.id,
      tag: asset.tag,
      type: asset.type,
      manufacturer: asset.manufacturer,
      installDate: asset.installDate,
      conditionScore: asset.conditionScore,
      redundancy: asset.redundancy,
      replacementCost: Number(asset.replacementCost),
      notes: asset.notes,
      substation: asset.substation,
      latestMaintenanceDate,
      score,
      explanation: scoreExplanation(
        {
          type: asset.type,
          conditionScore: asset.conditionScore,
          installDate: asset.installDate,
          redundancy: asset.redundancy,
          replacementCost: Number(asset.replacementCost),
          customersServed: asset.substation.customersServed,
          voltageKv: asset.substation.voltageKv,
          latestMaintenanceDate,
          latestTransformerTestStatus: asset.testResults[0]?.status,
        },
        score,
      ),
    };
  });
}

export async function getRankedPlan() {
  const assets = await getScoredAssets();
  return assets
    .sort((a, b) => b.score.risk - a.score.risk || a.score.healthIndex - b.score.healthIndex)
    .map((asset, index) => ({
      ...asset,
      rank: index + 1,
      explanation: scoreExplanation(
        {
          type: asset.type,
          conditionScore: asset.conditionScore,
          installDate: asset.installDate,
          redundancy: asset.redundancy,
          replacementCost: asset.replacementCost,
          customersServed: asset.substation.customersServed,
          voltageKv: asset.substation.voltageKv,
          latestMaintenanceDate: asset.latestMaintenanceDate,
        },
        asset.score,
        index + 1,
      ),
    }));
}
