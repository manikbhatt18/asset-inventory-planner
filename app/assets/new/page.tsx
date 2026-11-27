"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Nav } from "@/components/nav";

export default function NewAssetPage() {
  const router = useRouter();
  const [sites, setSites] = useState<{ id: string; name: string }[]>([]);
  const [isLoadingSites, setIsLoadingSites] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/substations")
      .then((response) => response.json())
      .then(setSites)
      .catch(() => setError("Could not load substations."))
      .finally(() => setIsLoadingSites(false));
  }, []);

  async function submit(data: FormData) {
    setIsSaving(true);
    setError("");
    const value = Object.fromEntries(data);
    try {
      const response = await fetch("/api/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...value,
          conditionScore: Number(value.conditionScore),
          replacementCost: Number(value.replacementCost),
          redundancy: value.redundancy === "on",
        }),
      });
      if (!response.ok) throw new Error();
      router.push(`/assets/${(await response.json()).id}`);
    } catch {
      setError("The asset could not be saved. Please try again.");
      setIsSaving(false);
    }
  }

  return (
    <>
      <Nav />
      <main className="page-shell max-w-4xl">
        <div className="mb-7">
          <p className="text-sm font-semibold uppercase tracking-wider text-sky-700">
            Inventory management
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Add a new asset</h1>
          <p className="mt-2 text-slate-600">
            Add the core information needed to assess condition and risk.
          </p>
        </div>
        <form action={submit} className="card grid gap-5 p-6 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Asset tag
            <input
              className="field mt-1.5"
              name="tag"
              placeholder="e.g. NG-TX-01"
              required
              disabled={isSaving}
            />
          </label>
          <label className="text-sm font-medium">
            Manufacturer
            <input
              className="field mt-1.5"
              name="manufacturer"
              placeholder="e.g. Hitachi Energy"
              required
              disabled={isSaving}
            />
          </label>
          <label className="text-sm font-medium">
            Substation
            <select
              className="field mt-1.5"
              name="substationId"
              required
              disabled={isSaving || isLoadingSites}
            >
              <option value="">
                {isLoadingSites ? "Loading substations..." : "Select substation"}
              </option>
              {sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            Asset type
            <select className="field mt-1.5" name="type" disabled={isSaving}>
              {[
                "POWER_TRANSFORMER",
                "CIRCUIT_BREAKER",
                "SWITCHGEAR",
                "CT_PT",
                "PROTECTION_RELAY",
              ].map((type) => (
                <option key={type} value={type}>
                  {type.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            Installation date
            <input
              className="field mt-1.5"
              name="installDate"
              type="date"
              required
              disabled={isSaving}
            />
          </label>
          <label className="text-sm font-medium">
            Condition score <span className="font-normal text-slate-500">(1–5)</span>
            <input
              className="field mt-1.5"
              name="conditionScore"
              type="number"
              min="1"
              max="5"
              placeholder="1 = poor, 5 = excellent"
              required
              disabled={isSaving}
            />
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            Replacement cost (₹)
            <input
              className="field mt-1.5"
              name="replacementCost"
              type="number"
              min="0"
              placeholder="Estimated replacement cost"
              required
              disabled={isSaving}
            />
          </label>
          <label className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium sm:col-span-2">
            <input
              className="size-4 accent-sky-700"
              name="redundancy"
              type="checkbox"
              disabled={isSaving}
            />{" "}
            Backup or redundancy is available
          </label>
          {error && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">
              {error}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button className="button-primary min-w-36" disabled={isSaving || isLoadingSites}>
              {isSaving ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />{" "}
                  Saving asset...
                </>
              ) : (
                "Save asset"
              )}
            </button>
            {isSaving && (
              <span className="text-sm text-slate-500">Calculating the asset risk profile…</span>
            )}
          </div>
        </form>
      </main>
    </>
  );
}
