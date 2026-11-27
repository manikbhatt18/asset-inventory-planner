import Link from "next/link";

const links = [
  ["/", "Dashboard"],
  ["/inventory", "Inventory"],
  ["/plan", "Priority plan"],
] as const;

export function Nav() {
  return (
    <nav className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 sm:px-8">
        <div className="flex items-center gap-7">
          <Link href="/" className="flex items-center gap-2 font-bold text-utility-800">
            <span className="grid size-8 place-items-center rounded-lg bg-utility-800 text-sm text-white">
              AP
            </span>
            <span>Asset Planner</span>
          </Link>
          <div className="hidden items-center gap-1 md:flex">
            {links.map(([href, label]) => (
              <Link
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-utility-800"
                href={href}
                key={href}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
        <Link href="/assets/new" className="button-primary py-2">
          + Add asset
        </Link>
      </div>
    </nav>
  );
}
