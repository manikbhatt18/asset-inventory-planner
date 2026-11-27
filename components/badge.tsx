import { type ActionBand } from "@/lib/scoring-config";
const classes: Record<ActionBand, string> = {
  "Replace now": "bg-red-100 text-red-800",
  "Plan replacement": "bg-orange-100 text-orange-800",
  "Increase maintenance": "bg-amber-100 text-amber-800",
  Monitor: "bg-emerald-100 text-emerald-800",
};
export function BandBadge({ band }: { band: ActionBand }) {
  return (
    <span
      className={`inline-flex max-w-28 items-center justify-center rounded-full px-2.5 py-1 text-center text-xs font-semibold leading-4 ring-1 ring-inset ring-black/5 ${classes[band]}`}
    >
      {band}
    </span>
  );
}
