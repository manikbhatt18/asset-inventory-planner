-- CreateEnum
CREATE TYPE "AssetType" AS ENUM ('POWER_TRANSFORMER', 'CIRCUIT_BREAKER', 'SWITCHGEAR', 'CT_PT', 'PROTECTION_RELAY');

-- CreateEnum
CREATE TYPE "MaintenanceType" AS ENUM ('INSPECTION', 'PREVENTIVE', 'CORRECTIVE', 'OVERHAUL');

-- CreateEnum
CREATE TYPE "TestStatus" AS ENUM ('PASS', 'WATCH', 'FAIL');

-- CreateTable
CREATE TABLE "Substation" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "voltageKv" INTEGER NOT NULL,
    "customersServed" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Substation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Asset" (
    "id" TEXT NOT NULL,
    "substationId" TEXT NOT NULL,
    "type" "AssetType" NOT NULL,
    "tag" TEXT NOT NULL,
    "manufacturer" TEXT NOT NULL,
    "installDate" DATE NOT NULL,
    "conditionScore" INTEGER NOT NULL,
    "redundancy" BOOLEAN NOT NULL DEFAULT false,
    "replacementCost" DECIMAL(14,2) NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Asset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaintenanceLog" (
    "id" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "type" "MaintenanceType" NOT NULL,
    "findings" TEXT NOT NULL,
    "cost" DECIMAL(14,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MaintenanceLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TestResult" (
    "id" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "testName" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "status" "TestStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TestResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Substation_name_key" ON "Substation"("name");

-- CreateIndex
CREATE INDEX "Substation_region_idx" ON "Substation"("region");

-- CreateIndex
CREATE UNIQUE INDEX "Asset_tag_key" ON "Asset"("tag");

-- CreateIndex
CREATE INDEX "Asset_substationId_idx" ON "Asset"("substationId");

-- CreateIndex
CREATE INDEX "Asset_type_idx" ON "Asset"("type");

-- CreateIndex
CREATE INDEX "Asset_conditionScore_idx" ON "Asset"("conditionScore");

-- CreateIndex
CREATE INDEX "MaintenanceLog_assetId_date_idx" ON "MaintenanceLog"("assetId", "date");

-- CreateIndex
CREATE INDEX "TestResult_assetId_date_idx" ON "TestResult"("assetId", "date");

-- AddForeignKey
ALTER TABLE "Asset" ADD CONSTRAINT "Asset_substationId_fkey" FOREIGN KEY ("substationId") REFERENCES "Substation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaintenanceLog" ADD CONSTRAINT "MaintenanceLog_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TestResult" ADD CONSTRAINT "TestResult_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE CASCADE ON UPDATE CASCADE;
