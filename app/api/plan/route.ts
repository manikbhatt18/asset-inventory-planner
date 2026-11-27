import { getRankedPlan } from "@/lib/asset-data";

export async function GET(request: Request) {
  const top = Math.max(1, Number(new URL(request.url).searchParams.get("top") ?? 10));
  const plan = await getRankedPlan();
  return Response.json({
    items: plan,
    totalEstimatedCost: plan.slice(0, top).reduce((total, item) => total + item.replacementCost, 0),
  });
}
