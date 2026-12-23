"use client";

import { Sparkles } from "lucide-react";
import { SmallFightRow } from "@/components/fight/fight-rows";
import { FightStats } from "@/components/fight/fight-stats";
import { LastFightsSection } from "@/components/fight/last-fights";
import { Matchup } from "@/components/fight/matchup";
import { useLocale } from "@/components/providers/locale-provider";
import { BackLink, Heading } from "@/components/ui/heading";
import type { FantasyFight, FantasyRow } from "@/lib/data";
import { readBout, readMethods } from "@/lib/derive";
import { longDate } from "@/lib/format";

// One fantasy fight, laid out like a real fight's page, without odds or a result.
export function FantasyFightPage({ fight, others, updated }: { fight: FantasyFight; others: FantasyRow[]; updated: string }) {
  const { t, locale } = useLocale();
  const { bout, tape } = fight;
  const names = { red: bout.red.lastName, blue: bout.blue.lastName };
  const { model } = readBout(bout);
  const methods = readMethods(bout);

  const summary = [
    model && t.fight.chance(bout[model.side].name, bout[model.side === "red" ? "blue" : "red"].name, model.pct),
    methods && t.fight.ending(bout[methods.likeliest.side].lastName, t.methods.by[methods.likeliest.method], methods.likeliest.pct, methods.decision),
    t.fantasy.notCounted,
    t.fantasy.updated(longDate(updated, locale)),
  ];

  return (
    <main className="pt-8">
      <BackLink href="/fantasy">{t.fantasy.title}</BackLink>

      <section aria-labelledby="fight" className="mt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="kicker text-eye">{t.fantasy.kicker}</p>
          <p className="kicker text-ink2">{[t.weight[bout.weightClass], bout.rounds && t.card.rounds(bout.rounds)].filter(Boolean).join(" · ")}</p>
        </div>
        <Matchup bout={bout} tape={tape} titleAs="h1" fantasy />
      </section>

      <div className="mt-[18px] grid items-start gap-[18px] desk:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="border border-l-[6px] border-line border-l-eye bg-card px-5 py-[18px] desk:px-6">
          <h2 className="font-display text-[24px] leading-tight font-black text-balance uppercase italic">{t.fight.question(names.red, names.blue)}</h2>
          <p className="mt-2.5 text-[15.5px] leading-relaxed">{summary.filter(Boolean).join(" ")}</p>
        </section>
        <FightStats tape={tape} names={names} />
      </div>

      <LastFightsSection bout={bout} past={false} />

      {others.length > 0 && (
        <section aria-labelledby="others-title" className="mt-12">
          <Heading icon={Sparkles} id="others-title">
            {t.fantasy.others}
          </Heading>
          <ul className="mt-4 grid gap-2.5">
            {others.map((other) => (
              <SmallFightRow key={other.id} fight={other} href={`/fantasy/${other.slug}`} />
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
