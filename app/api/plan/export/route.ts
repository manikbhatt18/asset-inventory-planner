import { getRankedPlan } from "@/lib/asset-data";
export async function GET() {
  const rows = await getRankedPlan();
  const escape = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
  const csv = [
    "Rank,Tag,Substation,Health Index,PoF,CoF,Risk,Action,Replacement Cost,Reason",
    ...rows.map((item) =>
      [
        item.rank,
        item.tag,
        item.substation.name,
        item.score.healthIndex,
        item.score.probabilityOfFailure,
        item.score.consequenceOfFailure,
        item.score.risk,
        item.score.actionBand,
        item.replacementCost,
        item.explanation,
      ]
        .map(escape)
        .join(","),
    ),
  ].join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": "attachment; filename=priority-plan.csv",
    },
  });
}
