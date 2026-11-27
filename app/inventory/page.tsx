import { InventoryTable } from "@/components/inventory-table";
import { Nav } from "@/components/nav";
import { getScoredAssets } from "@/lib/asset-data";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export default async function InventoryPage() {
  const [assets, substations] = await Promise.all([
    getScoredAssets(),
    prisma.substation.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  return (
    <>
      <Nav />
      <main className="page-shell">
        <div className="rounded-2xl bg-utility-800 px-6 py-7 text-white sm:px-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-sky-200">
            Asset register
          </p>
          <h1 className="mt-1 text-3xl font-bold">Asset inventory</h1>
          <p className="mt-2 max-w-xl text-slate-200">
            Search, filter, and sort the current asset register by risk and condition.
          </p>
        </div>
        <div className="mt-7">
          <InventoryTable assets={assets} substations={substations} />
        </div>
      </main>
    </>
  );
}
