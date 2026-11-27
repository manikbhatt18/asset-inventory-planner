import { notFound } from "next/navigation";
import { BandBadge } from "@/components/badge";
import { MaintenanceForm } from "@/components/maintenance-form";
import { Nav } from "@/components/nav";
import { getScoredAssets } from "@/lib/asset-data";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export default async function AssetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const asset = (await getScoredAssets()).find((item) => item.id === id);
  if (!asset) notFound();
  const logs = await prisma.maintenanceLog.findMany({
    where: { assetId: id },
    orderBy: { date: "desc" },
  });
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-5xl p-6">
        <div className="flex justify-between">
          <div>
            <p className="text-sm text-slate-500">{asset.substation.name}</p>
            <h1 className="text-3xl font-bold">{asset.tag}</h1>
            <p>
              {asset.type.replaceAll("_", " ")} · {asset.manufacturer}
            </p>
          </div>
          <BandBadge band={asset.score.actionBand} />
        </div>
        <p className="mt-6 rounded bg-utility-800 p-4 text-white">{asset.explanation}</p>
        <div className="mt-6 grid gap-3 md:grid-cols-4">
          {[
            ["Health Index", asset.score.healthIndex],
            ["PoF", asset.score.probabilityOfFailure],
            ["CoF", asset.score.consequenceOfFailure],
            ["Risk", asset.score.risk],
          ].map(([label, value]) => (
            <div className="rounded border bg-white p-4" key={String(label)}>
              <p className="text-sm">{label}</p>
              <p className="text-3xl font-bold">{value}</p>
            </div>
          ))}
        </div>
        <section className="mt-8">
          <h2 className="text-xl font-bold">Maintenance history</h2>
          <MaintenanceForm assetId={id} />
          <div className="mt-3 space-y-3">
            {logs.map((log) => (
              <article className="rounded border bg-white p-4" key={log.id}>
                <b>
                  {log.type} · {log.date.toLocaleDateString()}
                </b>
                <p>
                  {log.findings} — ₹{Number(log.cost).toLocaleString()}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
