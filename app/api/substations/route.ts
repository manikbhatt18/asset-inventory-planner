import { prisma } from "@/lib/prisma";

export async function GET() {
  return Response.json(await prisma.substation.findMany({ orderBy: { name: "asc" } }));
}
