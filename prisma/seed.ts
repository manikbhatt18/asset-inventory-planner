import { AssetType, MaintenanceType, PrismaClient, TestStatus } from "@prisma/client";

const prisma = new PrismaClient();

const substations = [
  { name: "North Grid", region: "North", voltageKv: 220, customersServed: 12000 },
  { name: "Riverside", region: "Central", voltageKv: 132, customersServed: 8400 },
  { name: "East Industrial", region: "East", voltageKv: 132, customersServed: 6200 },
  { name: "Hillview", region: "West", voltageKv: 66, customersServed: 3100 },
  { name: "South Metro", region: "South", voltageKv: 220, customersServed: 15000 },
];

const assetTypes = Object.values(AssetType);
const manufacturers = ["ABB", "Siemens", "Schneider Electric", "GE", "Hitachi Energy"];

function createRandom(seed = 2026) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const date = (year: number, month = 1, day = 15) => new Date(Date.UTC(year, month - 1, day));

export async function seedDatabase() {
  const random = createRandom();
  await prisma.testResult.deleteMany();
  await prisma.maintenanceLog.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.substation.deleteMany();

  for (let stationIndex = 0; stationIndex < substations.length; stationIndex += 1) {
    const station = await prisma.substation.create({ data: substations[stationIndex] });
    for (let assetIndex = 0; assetIndex < 10; assetIndex += 1) {
      const type = assetTypes[assetIndex % assetTypes.length];
      const installYear = 1988 + Math.floor(random() * 35);
      let conditionScore = 2 + Math.floor(random() * 4);
      let redundancy = random() > 0.45;
      let notes = "Routine planning review required.";

      if (stationIndex === 0 && assetIndex === 0) {
        conditionScore = 1;
        redundancy = false;
        notes = "Demo edge case: old, poor-condition, high-criticality transformer.";
      }
      if (stationIndex === 1 && assetIndex === 1) {
        conditionScore = 5;
        notes = "Demo edge case: old but well-maintained asset.";
      }
      if (stationIndex === 2 && assetIndex === 2) {
        conditionScore = 1;
        notes = "Demo edge case: young asset in poor condition.";
      }
      if (stationIndex === 3 && assetIndex === 3) {
        conditionScore = 2;
        notes = "Demo edge case: no maintenance record for several years.";
      }

      const asset = await prisma.asset.create({
        data: {
          substationId: station.id,
          type,
          tag: `${station.name.replaceAll(" ", "-").toUpperCase()}-${String(assetIndex + 1).padStart(2, "0")}`,
          manufacturer: manufacturers[Math.floor(random() * manufacturers.length)],
          installDate: date(
            stationIndex === 0 && assetIndex === 0
              ? 1981
              : stationIndex === 1 && assetIndex === 1
                ? 1983
                : stationIndex === 2 && assetIndex === 2
                  ? 2021
                  : installYear,
          ),
          conditionScore,
          redundancy,
          replacementCost: 150000 + Math.floor(random() * 1800000),
          notes,
        },
      });

      const yearsSinceMaintenance =
        stationIndex === 3 && assetIndex === 3
          ? 5
          : stationIndex === 1 && assetIndex === 1
            ? 0
            : Math.floor(random() * 2);
      const logCount = 2 + Math.floor(random() * 5);
      for (let logIndex = 0; logIndex < logCount; logIndex += 1) {
        await prisma.maintenanceLog.create({
          data: {
            assetId: asset.id,
            date: date(2025 - yearsSinceMaintenance - logIndex, 2 + ((assetIndex + logIndex) % 9)),
            type: logIndex === 0 ? MaintenanceType.INSPECTION : MaintenanceType.PREVENTIVE,
            findings:
              conditionScore <= 2
                ? "Degradation observed; follow-up recommended."
                : "No material defects found.",
            cost: 12000 + Math.floor(random() * 48000),
          },
        });
      }

      if (type === AssetType.POWER_TRANSFORMER) {
        await prisma.testResult.create({
          data: {
            assetId: asset.id,
            date: date(2025, 10),
            testName: "Dissolved gas analysis",
            value: conditionScore <= 2 ? "Elevated combustible gases" : "Within expected range",
            status: conditionScore <= 2 ? TestStatus.WATCH : TestStatus.PASS,
          },
        });
      }
    }
  }
}

export const disconnect = () => prisma.$disconnect();

const isDirectSeedRun = process.argv[1]?.replaceAll("\\", "/").endsWith("/seed.ts");
if (isDirectSeedRun) {
  seedDatabase()
    .then(() =>
      console.log("Seeded 5 substations, 50 assets, maintenance history, and transformer tests."),
    )
    .catch((error: unknown) => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(disconnect);
}
