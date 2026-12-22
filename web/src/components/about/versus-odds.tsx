import { Scale } from "lucide-react";
import { useLocale } from "@/components/providers/locale-provider";
import { Heading } from "@/components/ui/heading";
import { ShareBar } from "@/components/ui/share-bar";
import type { Accuracy } from "@/lib/data";
import { thousands } from "@/lib/format";

const percent = (value: number) => `${value.toFixed(1)}%`;

// The model's picks next to the betting favorites, on the same fights.
export function VersusOdds({ tested, seasons, versus }: Pick<Accuracy, "tested" | "seasons" | "versus">) {
  const { t } = useLocale();
  const text = t.about.versus;
  const { same, different } = versus;
  const rows = [...seasons, { ...tested, year: text.all }];

  const split = [
    { label: text.same, ...same, note: text.sameNote(thousands(same.right), thousands(same.fights)) },
    {
      label: text.different,
      ...different,
      note: text.differentNote(thousands(different.right), thousands(different.fights), percent(different.odds)),
    },
  ];

  return (
    <section className="mt-12">
      <Heading icon={Scale}>{text.title}</Heading>
      <div className="mt-4 grid gap-4 desk:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="min-w-0 border border-line bg-card px-5 py-[18px]">
          <h3 className="kicker text-ink2">{text.byYear}</h3>
          <table className="mt-3 w-full table-fixed text-left text-[13.5px]">
            <thead>
              <tr className="kicker align-bottom text-[10px]">
                <th scope="col" className="w-14 pb-2 text-ink2">
                  {text.year}
                </th>
                <th scope="col" className="pr-4 pb-2 text-eye">
                  {text.ours}
                </th>
                <th scope="col" className="pr-4 pb-2 text-blue">
                  {text.favorites}
                </th>
                <th scope="col" className="w-14 pb-2 text-right text-ink2">
                  {text.fights}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ year, modelPct, marketPct, n }) => (
                <tr key={year} className="border-t border-line">
                  <th scope="row" className="py-2.5 font-ui text-[17px] font-extrabold">
                    {year}
                  </th>
                  <td className="py-2.5 pr-4">
                    <ShareBar pct={modelPct} color="var(--eye)" />
                  </td>
                  <td className="py-2.5 pr-4">
                    <ShareBar pct={marketPct} color="var(--blue)" />
                  </td>
                  <td className="py-2.5 text-right font-mono text-[12.5px] text-ink2">{thousands(n)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-[12.5px] leading-normal text-ink2">{text.yearNote}</p>
        </div>

        <div className="border border-line bg-card px-5 py-[18px]">
          <h3 className="kicker text-ink2">{text.split}</h3>
          <dl className="mt-3 space-y-4">
            {split.map(({ label, right, fights, note }) => (
              <div key={label} className="border-t border-line pt-3.5">
                <dt className="font-ui text-[18px] font-extrabold uppercase">{label}</dt>
                <dd>
                  <span className="mt-1.5 block font-display text-[46px] leading-none font-black text-eye italic">
                    {percent((right / fights) * 100)}
                  </span>
                  <span className="mt-1.5 block text-[13.5px] leading-normal text-ink2">{note}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
