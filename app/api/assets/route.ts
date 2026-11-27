import { AssetType } from "@prisma/client";
import { getScoredAssets } from "@/lib/asset-data";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search")?.toLowerCase();
  const substationId = searchParams.get("substationId");
  const type = searchParams.get("type");
  const actionBand = searchParams.get("actionBand");
  let assets = await getScoredAssets();
  if (search)
    assets = assets.filter((asset) =>
      `${asset.tag} ${asset.manufacturer} ${asset.substation.name}`.toLowerCase().includes(search),
    );
  if (substationId) assets = assets.filter((asset) => asset.substation.id === substationId);
  if (type) assets = assets.filter((asset) => asset.type === type);
  if (actionBand) assets = assets.filter((asset) => asset.score.actionBand === actionBand);
  return Response.json(assets);
}

export async function POST(request: Request) {
  const body = await request.json();
  if (
    !Object.values(AssetType).includes(body.type) ||
    !body.substationId ||
    !body.tag ||
    !body.installDate
  ) {
    return Response.json(
      { error: "substationId, tag, type, and installDate are required." },
      { status: 400 },
    );
  }
  const asset = await prisma.asset.create({
    data: {
      substationId: body.substationId,
      tag: body.tag,
      type: body.type,
      manufacturer: body.manufacturer || "Unknown",
      installDate: new Date(body.installDate),
      conditionScore: Number(body.conditionScore),
      redundancy: Boolean(body.redundancy),
      replacementCost: Number(body.replacementCost),
      notes: body.notes || null,
    },
  });
  return Response.json(asset, { status: 201 });
}
