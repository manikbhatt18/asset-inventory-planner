import { DashboardCharts } from "@/components/dashboard-charts";
import { Nav } from "@/components/nav";
import { getScoredAssets } from "@/lib/asset-data";
export const dynamic = "force-dynamic";
export default async function HomePage() {
  const assets = await getScoredAssets();
  const bands = ["Replace now", "Plan replacement", "Increase maintenance", "Monitor"] as const;
  const chartData = Object.entries(
    assets.reduce<Record<string, { total: number; count: number }>>((result, item) => {
      const entry = result[item.substation.name] ?? { total: 0, count: 0 };
      entry.total += item.score.healthIndex;
      entry.count += 1;
      result[item.substation.name] = entry;
      return result;
    }, {}),
  ).map(([name, entry]) => ({ name, health: Math.round(entry.total / entry.count) }));
  const ages = assets.reduce(
    (result, item) => {
      const label =
        item.score.ageYears < 10
          ? "<10"
          : item.score.ageYears < 25
            ? "10–24"
            : item.score.ageYears < 40
              ? "25–39"
              : "40+";
      result[label] = (result[label] ?? 0) + 1;
      return result;
    },
    {} as Record<string, number>,
  );
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-7xl p-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-utility-700">
          Utility operations
        </p>
        <h1 className="mt-2 text-3xl font-bold">Asset risk dashboard</h1>
        <section className="mt-6 grid gap-4 md:grid-cols-4">
          {bands.map((band) => (
            <div className="rounded-lg border bg-white p-4" key={band}>
              <p className="text-sm text-slate-500">{band}</p>
              <p className="mt-2 text-3xl font-bold">
                {assets.filter((item) => item.score.actionBand === band).length}
              </p>
            </div>
          ))}
        </section>
        <section className="mt-8 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="mb-3 text-xl font-bold">Average HI by substation</h2>
            <DashboardCharts data={chartData} />
          </div>
          <div>
            <h2 className="mb-3 text-xl font-bold">Age distribution</h2>
            <div className="rounded-lg border bg-white p-5">
              {Object.entries(ages).map(([label, count]) => (
                <div className="mb-4 flex items-center justify-between" key={label}>
                  <span>{label} years</span>
                  <span className="font-bold">{count} assets</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
