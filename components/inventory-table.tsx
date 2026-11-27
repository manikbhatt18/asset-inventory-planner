"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BandBadge } from "./badge";
import type { AssetWithScore } from "@/lib/asset-data";

export function InventoryTable({
  assets,
  substations,
}: {
  assets: AssetWithScore[];
  substations: { id: string; name: string }[];
}) {
  const [search, setSearch] = useState("");
  const [station, setStation] = useState("");
  const [type, setType] = useState("");
  const [band, setBand] = useState("");
  const [sort, setSort] = useState("risk");
  const rows = useMemo(
    () =>
      assets
        .filter(
          (asset) =>
            (!search ||
              `${asset.tag} ${asset.manufacturer} ${asset.substation.name}`
                .toLowerCase()
                .includes(search.toLowerCase())) &&
            (!station || asset.substation.id === station) &&
            (!type || asset.type === type) &&
            (!band || asset.score.actionBand === band),
        )
        .sort((a, b) =>
          sort === "health"
            ? a.score.healthIndex - b.score.healthIndex
            : b.score.risk - a.score.risk,
        ),
    [assets, search, station, type, band, sort],
  );
  return (
    <>
      <div className="card mb-5 grid gap-3 p-4 md:grid-cols-5">
        <input
          className="field"
          placeholder="Search tag or site"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="field" value={station} onChange={(e) => setStation(e.target.value)}>
          <option value="">All substations</option>
          {substations.map((item) => (
            <option value={item.id} key={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <select className="field" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>
          {[...new Set(assets.map((item) => item.type))].map((item) => (
            <option key={item}>{item.replaceAll("_", " ")}</option>
          ))}
        </select>
        <select className="field" value={band} onChange={(e) => setBand(e.target.value)}>
          <option value="">All actions</option>
          {["Replace now", "Plan replacement", "Increase maintenance", "Monitor"].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select className="field" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="risk">Highest risk first</option>
          <option value="health">Lowest HI first</option>
        </select>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {["Asset", "Substation", "Condition", "HI", "Risk", "Action"].map((heading) => (
                <th className="px-5 py-4" key={heading}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((asset) => (
              <tr
                className="border-t border-slate-100 transition hover:bg-sky-50/40"
                key={asset.id}
              >
                <td className="px-5 py-4">
                  <Link
                    className="font-semibold text-utility-700 hover:underline"
                    href={`/assets/${asset.id}`}
                  >
                    {asset.tag}
                  </Link>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {asset.type.replaceAll("_", " ")}
                  </div>
                </td>
                <td className="px-5 py-4">{asset.substation.name}</td>
                <td className="px-5 py-4">{asset.conditionScore}/5</td>
                <td
                  className={`px-5 py-4 font-semibold ${asset.score.healthIndex < 40 ? "text-red-700" : asset.score.healthIndex < 60 ? "text-amber-700" : "text-emerald-700"}`}
                >
                  {asset.score.healthIndex}
                </td>
                <td className="px-5 py-4 font-semibold">{asset.score.risk}</td>
                <td className="px-5 py-4">
                  <BandBadge band={asset.score.actionBand} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-slate-500">
        Showing {rows.length} of {assets.length} assets.
      </p>
    </>
  );
}
