"use client";

import { useLocale } from "@/components/providers/locale-provider";
import type { LastFight } from "@/lib/data";
import { cn } from "@/lib/utils";

// A fighter's last results as small boxes, newest first: ✓ on blue for a win, ✗ on red for a loss, – for a
// draw or no contest. Each one says it in words for screen readers.
export function WinLoss({ fights, className }: { fights: LastFight[]; className?: string }) {
  const { t } = useLocale();
  return (
    <span role="list" aria-label={t.home.last5} className={cn("inline-flex gap-[3px]", className)}>
      {fights.slice(0, 5).map((fight) => {
        const label = fight.result === "win" ? t.home.win : fight.result === "loss" ? t.home.loss : t.lastFights.results[fight.result](fight.opponent);
        return (
          <i
            key={fight.date + fight.opponent}
            role="listitem"
            aria-label={label}
            title={t.lastFights.results[fight.result](fight.opponent)}
            className={cn(
              "inline-flex size-5 items-center justify-center font-ui text-[13px] font-black not-italic",
              fight.result === "win" && "bg-blue/20 text-blue",
              fight.result === "loss" && "bg-red/20 text-red",
              (fight.result === "draw" || fight.result === "nc") && "bg-ink/10 text-ink2",
            )}
          >
            {fight.result === "win" ? "✓" : fight.result === "loss" ? "✗" : "–"}
          </i>
        );
      })}
    </span>
  );
}

// A pick on one finished fight: ✓ on blue when it won, ✗ on red when it lost. The model's by default; `label`
// replaces the words for Marco's own pick. With `words`, they show next to the box.
export function RightWrong({
  right,
  label,
  words = false,
  className,
}: {
  right: boolean;
  label?: string;
  words?: boolean;
  className?: string;
}) {
  const { t } = useLocale();
  const text = label ?? (right ? t.past.right : t.past.wrong);
  const box = (
    <span
      role={words ? undefined : "img"}
      aria-label={words ? undefined : text}
      aria-hidden={words || undefined}
      title={words ? undefined : text}
      className={cn(
        "inline-flex h-[26px] w-[30px] flex-none items-center justify-center font-ui text-[17px] font-black",
        right ? "bg-blue/20 text-blue" : "bg-red/20 text-red",
        !words && className,
      )}
    >
      {right ? "✓" : "✗"}
    </span>
  );
  if (!words) return box;
  return (
    <span className={cn("inline-flex items-center gap-2 text-[13.5px] font-semibold", right ? "text-blue" : "text-red", className)}>
      {box}
      {text}
    </span>
  );
}
