import { BandBadge } from "@/components/badge";
import { Nav } from "@/components/nav";
import { getRankedPlan } from "@/lib/asset-data";
export const dynamic = "force-dynamic";
export default async function PlanPage() {
  const plan = await getRankedPlan();
  const topCost = plan.slice(0, 10).reduce((total, item) => total + item.replacementCost, 0);
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-6xl p-6">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold">Priority plan</h1>
            <p className="mt-2 text-slate-600">
              Highest risk first. Each recommendation shows its reasoning.
            </p>
          </div>
          <a
            className="rounded bg-utility-700 px-4 py-2 text-sm font-semibold text-white"
            href="/api/plan/export"
          >
            Export CSV
          </a>
        </div>
        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm text-amber-900">Estimated replacement cost for top 10 priorities</p>
          <p className="text-3xl font-bold text-amber-950">₹{topCost.toLocaleString()}</p>
        </div>
        <ol className="mt-6 space-y-3">
          {plan.map((item) => (
            <li className="rounded-lg border bg-white p-5" key={item.id}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="mr-3 text-2xl font-bold text-slate-400">#{item.rank}</span>
                  <span className="font-bold">{item.tag}</span>
                  <span className="ml-2 text-sm text-slate-500">{item.substation.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm">
                    HI {item.score.healthIndex} · Risk {item.score.risk}
                  </span>
                  <BandBadge band={item.score.actionBand} />
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-700">{item.explanation}</p>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
