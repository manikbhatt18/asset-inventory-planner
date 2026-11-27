"use client";
import { useRouter } from "next/navigation";
export function MaintenanceForm({ assetId }: { assetId: string }) {
  const router = useRouter();
  async function submit(data: FormData) {
    await fetch(`/api/assets/${assetId}/maintenance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(data)),
    });
    router.refresh();
  }
  return (
    <form action={submit} className="mt-3 grid gap-2 rounded border bg-white p-3 md:grid-cols-4">
      <input className="rounded border p-2" name="date" type="date" required />
      <select className="rounded border p-2" name="type">
        <option>INSPECTION</option>
        <option>PREVENTIVE</option>
        <option>CORRECTIVE</option>
      </select>
      <input className="rounded border p-2" name="cost" type="number" placeholder="Cost" />
      <input className="rounded border p-2" name="findings" placeholder="Findings" required />
      <button className="rounded bg-utility-700 p-2 text-white md:col-span-4">
        Add maintenance log
      </button>
    </form>
  );
}
