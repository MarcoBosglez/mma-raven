import { cn } from "@/lib/utils";

// A leaning bar for one share out of 100, with the number at its end. `label` goes in front when there is one.
export function ShareBar({
  label,
  pct,
  color,
  className,
}: {
  label?: string;
  pct: number;
  color: string;
  className?: string;
}) {
  return (
    <div className={cn("grid items-center gap-2.5", label ? "grid-cols-[minmax(0,96px)_1fr_58px]" : "grid-cols-[1fr_58px]", className)}>
      {label && <span className="font-ui text-sm font-extrabold tracking-[.08em] text-ink2 uppercase">{label}</span>}
      <i aria-hidden="true" className="block h-3.5 -skew-x-[14deg] bg-card2">
        <i className="block h-full" style={{ width: `${pct}%`, background: color }} />
      </i>
      <b className="text-right font-display text-xl font-black italic" style={{ color }}>
        {pct.toFixed(1)}%
      </b>
    </div>
  );
}
