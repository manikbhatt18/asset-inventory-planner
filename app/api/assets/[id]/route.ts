import { getScoredAssets } from "@/lib/asset-data";
import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const asset = (await getScoredAssets()).find((item) => item.id === id);
  if (!asset) return Response.json({ error: "Asset not found" }, { status: 404 });
  const [maintenanceLogs, testResults] = await Promise.all([
    prisma.maintenanceLog.findMany({ where: { assetId: id }, orderBy: { date: "desc" } }),
    prisma.testResult.findMany({ where: { assetId: id }, orderBy: { date: "desc" } }),
  ]);
  return Response.json({ ...asset, maintenanceLogs, testResults });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const asset = await prisma.asset.update({
    where: { id },
    data: {
      tag: body.tag,
      manufacturer: body.manufacturer,
      installDate: body.installDate ? new Date(body.installDate) : undefined,
      conditionScore: body.conditionScore === undefined ? undefined : Number(body.conditionScore),
      redundancy: body.redundancy,
      replacementCost:
        body.replacementCost === undefined ? undefined : Number(body.replacementCost),
      notes: body.notes,
    },
  });
  return Response.json(asset);
}
