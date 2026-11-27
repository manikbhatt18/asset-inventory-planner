import { MaintenanceType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  if (!body.date || !body.findings || !Object.values(MaintenanceType).includes(body.type)) {
    return Response.json({ error: "date, type, and findings are required." }, { status: 400 });
  }
  const log = await prisma.maintenanceLog.create({
    data: {
      assetId: id,
      date: new Date(body.date),
      type: body.type,
      findings: body.findings,
      cost: Number(body.cost ?? 0),
    },
  });
  return Response.json(log, { status: 201 });
}
