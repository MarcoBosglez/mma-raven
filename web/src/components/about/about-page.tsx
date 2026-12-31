"use client";

import { VersusOdds } from "@/components/about/versus-odds";
import { useLocale } from "@/components/providers/locale-provider";
import { CalendarClock, Calculator, Coffee, Cog, Dices, History, Scale, type LucideIcon } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Heading, PageTitle } from "@/components/ui/heading";
import { Highlight } from "@/components/ui/highlight";
import type { Accuracy, Numbers } from "@/lib/data";
import { thousands } from "@/lib/format";
import { COFFEE, GITHUB, PORTFOLIO } from "@/lib/site";

// One icon per card in t.about.facts, in the same order.
const FACT_ICONS: LucideIcon[] = [CalendarClock, Scale, History, Dices, Coffee];

export function AboutPage({ numbers, accuracy }: { numbers: Numbers; accuracy: Pick<Accuracy, "tested" | "seasons" | "versus"> }) {
  const { t } = useLocale();
  const { tested } = accuracy;
  const pct = (value: number) => `${value.toFixed(1)}%`;

  const rows = [
    { label: t.about.fights, value: numbers.fights },
    { label: t.about.fighters, value: numbers.fighters },
    { label: t.about.events, value: numbers.events },
    { label: t.about.testedOn, value: tested.n },
  ];

  return (
    <main className="pt-10">
      <div className="grid gap-8 desk:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] desk:gap-12">
        <div>
          <PageTitle>{t.about.title}</PageTitle>
          <p className="mt-3 text-lg font-semibold text-eye">{t.about.subtitle}</p>
          <p className="mt-5 max-w-[62ch] text-base leading-relaxed">
            <Highlight text={t.about.intro} />
          </p>

          <section className="mt-6 border border-line border-l-[6px] border-l-eye bg-card px-5 py-[18px]">
            <h2 className="flex items-center gap-2.5 font-ui text-[18px] font-extrabold uppercase">
              <Calculator aria-hidden="true" strokeWidth={2.2} className="size-5 flex-none text-eye" />
              {t.about.notAi.title}
            </h2>
            <p className="mt-1.5 text-[15px] leading-relaxed">
              <Highlight text={t.about.notAi.body} />
            </p>
          </section>

          <section className="mt-4 border border-line bg-card px-5 py-[18px]">
            <h2 className="kicker text-ink2">{t.about.accuracy.title}</h2>
            <dl className="mt-3 grid grid-cols-3 gap-4">
              {[
                { label: t.about.accuracy.model, value: tested.modelPct, color: "text-eye" },
                { label: t.about.accuracy.favorites, value: tested.marketPct, color: "text-blue" },
                { label: t.about.accuracy.favoritesLost, value: 100 - tested.marketPct, color: "text-blue" },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse">
                  <dt className="mt-1.5 text-[13px] leading-snug font-semibold text-ink2">{stat.label}</dt>
                  <dd className={`font-display text-[clamp(30px,6vw,46px)] leading-none font-black italic ${stat.color}`}>
                    {pct(stat.value)}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[13.5px] text-ink2">
              <Highlight text={t.about.accuracy.note(thousands(tested.n))} />
            </p>
          </section>

          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={PORTFOLIO}>{t.about.portfolio}</ButtonLink>
            <ButtonLink href={GITHUB} look="secondary">
              {t.about.github}
            </ButtonLink>
            <ButtonLink href={COFFEE} look="secondary">
              {t.about.coffee}
            </ButtonLink>
          </div>
        </div>

        <aside className="self-start border border-line border-l-[6px] border-l-eye bg-card px-5 py-5 desk:px-6">
          <h2 className="kicker text-ink2">{t.about.numbers}</h2>
          <dl className="mt-3">
            <div className="flex flex-col-reverse pb-4">
              <dt className="mt-1.5 text-sm font-semibold text-ink2">{t.about.trainedOn}</dt>
              <dd className="font-display text-[64px] leading-none font-black text-eye italic">
                {thousands(numbers.trained_on)}
              </dd>
            </div>
            {rows.map((row) => (
              <div key={row.label} className="flex items-baseline justify-between gap-4 border-t border-line py-2.5">
                <dt className="text-sm text-ink2">{row.label}</dt>
                <dd className="font-display text-[24px] leading-none font-black italic">{thousands(row.value)}</dd>
              </div>
            ))}
            <div className="border-t border-line pt-2.5">
              <dt className="text-sm text-ink2">{t.about.builtWith}</dt>
              <dd className="mt-1 font-mono text-[12.5px]">Python · scikit-learn · Next.js · Vercel</dd>
            </div>
          </dl>
        </aside>
      </div>

      <ul className="mt-10 grid gap-3 desk:grid-cols-3 desk:gap-4">
        {t.about.facts.map((fact, i) => {
          const Icon = FACT_ICONS[i] ?? Cog;
          return (
            <li key={fact.title} className="border border-line bg-card px-5 py-[18px]">
              <h3 className="flex items-center gap-2.5 font-ui text-[18px] font-extrabold uppercase">
                <Icon aria-hidden="true" strokeWidth={2.2} className="size-5 flex-none text-eye" />
                {fact.title}
              </h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink2">
                <Highlight text={fact.body} />
              </p>
            </li>
          );
        })}
      </ul>

      <section className="mt-12">
        <Heading icon={Cog}>{t.about.howTitle}</Heading>
        <ol className="mt-4 grid gap-3 desk:grid-cols-2 desk:gap-4">
          {t.about.steps.map((step, i) => (
            <li key={step.title} className="flex gap-4 border border-line bg-card px-5 py-[18px]">
              <span aria-hidden="true" className="font-display text-[44px] leading-none font-black text-eye italic">
                {i + 1}
              </span>
              <div>
                <h3 className="font-ui text-[19px] font-extrabold uppercase">{step.title}</h3>
                <p className="mt-1 text-[14.5px] leading-relaxed text-ink2">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <VersusOdds {...accuracy} />
    </main>
  );
}
