"use client";

import { History } from "lucide-react";
import { useLocale } from "@/components/providers/locale-provider";
import { Heading } from "@/components/ui/heading";
import type { Fight, LastFight } from "@/lib/data";
import { dateWithYear } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

// The same box as in the last-five rows everywhere else: ✓ on blue, ✗ on red, – for a draw or no contest.
function Icon({ result }: { result: LastFight["result"] }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-6 flex-none items-center justify-center font-ui text-[15px] font-black",
        result === "win" && "bg-blue/20 text-blue",
        result === "loss" && "bg-red/20 text-red",
        (result === "draw" || result === "nc") && "bg-ink/10 text-ink2",
      )}
    >
      {result === "win" ? "✓" : result === "loss" ? "✗" : "–"}
    </span>
  );
}

// What there is to say about one fight, in words.
function describe(fight: LastFight, t: Dictionary, locale: Locale) {
  const { rank, method } = fight;
  let standing = "";
  if (!fight.ufc) standing = t.lastFights.outside;
  else if (rank === null) standing = t.lastFights.unranked;
  else if (rank !== undefined) standing = rank === 0 ? t.lastFights.champion : t.lastFights.rank(rank);

  const how = method === "dec" ? t.methods.dec : method !== "other" ? t.method[method] : "";
  return {
    title: t.lastFights.results[fight.result](fight.opponent),
    standing,
    how: [how, fight.round && t.lastFights.round(fight.round), fight.weightClass && t.weight[fight.weightClass]]
      .filter(Boolean)
      .join(" · "),
    where: `${fight.event} · ${dateWithYear(fight.date, locale)}`,
  };
}

// The same fights written out, on a fight's own page.
export function LastFightsSection({ bout, past }: { bout: Fight["bout"]; past: boolean }) {
  const { t, locale } = useLocale();
  const corners = [bout.red, bout.blue].filter((fighter) => fighter.lastFights.length > 0);
  if (corners.length === 0) return null;
  const most = Math.max(...corners.map((fighter) => fighter.lastFights.length));
  return (
    <section className="mt-12">
      <Heading icon={History}>{(past ? t.lastFights.before : t.lastFights.title)(most)}</Heading>
      <div className="mt-4 grid items-start gap-4 desk:grid-cols-2">
        {corners.map((fighter) => (
          <div key={fighter.name} className="min-w-0 border border-line bg-card px-4 pt-[18px] pb-2 desk:px-6">
            <h3 className="font-display text-[24px] leading-tight font-black uppercase italic">{fighter.name}</h3>
            <ul className="mt-2">
              {fighter.lastFights.map((fight) => {
                const { title, standing, how, where } = describe(fight, t, locale);
                return (
                  <li key={fight.date + fight.opponent} className="flex gap-3 border-t border-line py-2.5 text-[13px] leading-snug text-ink2">
                    <Icon result={fight.result} />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <b className="text-[15px] text-ink">{title}</b>
                        {standing && <span className="font-semibold text-ink">{standing}</span>}
                      </p>
                      <p className="flex flex-wrap justify-between gap-x-3">
                        <span>{how}</span>
                        <span>{where}</span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
