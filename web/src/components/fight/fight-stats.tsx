"use client";

import { useLocale } from "@/components/providers/locale-provider";
import type { Fight, StatName } from "@/lib/data";
import type { Side } from "@/lib/derive";
import { cn } from "@/lib/utils";

type Names = Record<Side, string>;
type Props = { tape: Fight["tape"]; names: Names };

const NONE = "–";
const VALUE = "font-display text-[22px] leading-none font-black italic";

// A table with red's numbers on the left and blue's on the right.
function Panel({
  title,
  names,
  note,
  children,
}: {
  title: string;
  names: Names;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 border border-line bg-card px-4 py-[18px] desk:px-6">
      <h2 className="font-display text-[24px] leading-tight font-black uppercase italic">
        <span className="text-sheen">{title}</span>
      </h2>
      <table className="mt-3 w-full table-fixed text-center">
        <thead>
          <tr className="kicker text-ink2">
            <th scope="col" className="w-[30%] pb-2 text-left text-red">
              {names.red}
            </th>
            <th scope="col">
              <span className="sr-only">{title}</span>
            </th>
            <th scope="col" className="w-[30%] pb-2 text-right text-blue">
              {names.blue}
            </th>
          </tr>
        </thead>
        {children}
      </table>
      {note && <p className="border-t border-line pt-3 text-[12.5px] leading-normal text-ink2">{note}</p>}
    </section>
  );
}

const STATS: StatName[] = ["landed", "accuracy", "absorbed", "defense", "takedowns", "tdAccuracy", "tdDefense", "subs"];
const PERCENT = new Set<StatName>(["accuracy", "defense", "tdAccuracy", "tdDefense"]);
const LOWER_IS_BETTER = new Set<StatName>(["absorbed"]);

// Grows from the middle toward its corner, in the corner's color. The better number is solid.
function Bar({ side, share, better }: { side: Side; share: number; better: boolean }) {
  return (
    <span className="relative h-2.5 flex-1 -skew-x-12 overflow-hidden bg-card2">
      <span
        className={cn("absolute inset-y-0", side === "red" ? "right-0 bg-red" : "left-0 bg-blue", !better && "opacity-35")}
        style={{ width: `${share * 100}%` }}
      />
    </span>
  );
}

export function FightStats({ tape, names }: Props) {
  const { t } = useLocale();
  return (
    <Panel title={t.fight.stats} names={names} note={t.fight.statsNote}>
      {STATS.map((stat) => {
        const red = tape.red.stats[stat];
        const blue = tape.blue.stats[stat];
        const show = (value?: number) => (value === undefined ? NONE : PERCENT.has(stat) ? `${value}%` : value);
        // Percents are out of 100, the rest out of the bigger of the two.
        const full = PERCENT.has(stat) ? 100 : Math.max(red ?? 0, blue ?? 0) || 1;
        const differ = red !== undefined && blue !== undefined && red !== blue;
        const redBetter = differ && red > blue !== LOWER_IS_BETTER.has(stat);
        const blueBetter = differ && !redBetter;
        return (
          <tbody key={stat}>
            <tr className="border-t border-line">
              <td className={cn(VALUE, "pt-3 text-left", redBetter ? "text-eye" : "text-ink2")}>{show(red)}</td>
              <th scope="row" className="pt-3 font-ui text-[12.5px] leading-tight font-bold tracking-[.12em] text-balance text-ink2 uppercase">
                {t.fight.statRows[stat]}
              </th>
              <td className={cn(VALUE, "pt-3 text-right", blueBetter ? "text-eye" : "text-ink2")}>{show(blue)}</td>
            </tr>
            <tr aria-hidden="true">
              <td colSpan={3} className="pt-2 pb-3">
                <span className="flex gap-1">
                  <Bar side="red" share={(red ?? 0) / full} better={redBetter} />
                  <Bar side="blue" share={(blue ?? 0) / full} better={blueBetter} />
                </span>
              </td>
            </tr>
          </tbody>
        );
      })}
    </Panel>
  );
}
