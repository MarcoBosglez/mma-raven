"use client";

import { CalendarDays } from "lucide-react";
import { SmallFightRow } from "@/components/fight/fight-rows";
import { FightStats } from "@/components/fight/fight-stats";
import { LastFightsSection } from "@/components/fight/last-fights";
import { Matchup } from "@/components/fight/matchup";
import { useLocale } from "@/components/providers/locale-provider";
import { BackLink, Heading } from "@/components/ui/heading";
import type { Fight } from "@/lib/data";
import { isCoinFlip, readBout, readMethods, readPastBout, toSplit, type Side } from "@/lib/derive";
import { weekdayDate } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n/dictionaries";

const otherSide = (side: Side): Side => (side === "red" ? "blue" : "red");

// The result, once there is one, and the prediction, in full sentences.
function summarize({ bout, past }: Fight, t: Dictionary) {
  const { model, market } = readBout(bout);
  const methods = readMethods(bout);
  const winner = past && readPastBout(past.bout).winner;
  const out: string[] = [];

  if (past && winner) {
    const { method, round, time } = past.bout;
    const finished = method === "ko" || method === "sub" || method === "dq";
    const by = method === "other" ? undefined : t.fight.by[method];
    out.push(t.fight.won(bout[winner].name, bout[otherSide(winner)].name, by, finished ? { round, time } : undefined));
  } else if (past) {
    out.push(t.fight.noWinner(past.bout.result === "draw" ? t.past.draw : t.past.noContest));
  }

  if (model && bout.oddsPick && bout.modelRed !== undefined) {
    // The boxes show 50/50 here, so the sentence keeps the model's real lean.
    const lean = toSplit(bout.modelRed);
    const right = past && winner ? winner === model.side : undefined;
    out.push(t.fight.oddsDecided(bout[lean.side].name, lean.pct, bout[model.side].name, Boolean(past), right));
  } else if (model) {
    const pick = bout[model.side].name;
    out.push(
      past
        ? t.fight.chancePast(pick, model.pct, winner ? winner === model.side : undefined)
        : t.fight.chance(pick, bout[otherSide(model.side)].name, model.pct),
    );
    if (isCoinFlip(bout)) out.push(t.fight.close);
  } else {
    out.push(t.fight.noPick);
  }

  if (methods) {
    const { side, method, pct } = methods.likeliest;
    out.push(t.fight.ending(bout[side].lastName, t.methods.by[method], pct, methods.decision));
  }
  if (market) {
    const agrees = model ? model.side === market.side : undefined;
    out.push(t.fight.market(bout[market.side].lastName, market.pct, agrees, Boolean(past)));
  } else if (!past) {
    out.push(t.fight.noMarket);
  }
  if (model && bout.debuts.length > 0) out.push(t.fight.debut(bout.debuts, Boolean(past)));
  return out.join(" ");
}

export function FightPage({ fight }: { fight: Fight }) {
  const { t, locale } = useLocale();
  const { bout, tape, event, past, others } = fight;
  const names = { red: bout.red.lastName, blue: bout.blue.lastName };

  const eventName = event.series ?? event.title;
  const when = `${weekdayDate(event.date, locale)} ${event.date.slice(0, 4)}`;
  const facts = [t.weight[bout.weightClass], bout.titleBout && t.fight.title, bout.rounds && t.card.rounds(bout.rounds)];

  return (
    <main className="pt-8">
      <BackLink href={event.href}>{past ? event.title : t.fight.next}</BackLink>

      <section aria-labelledby="fight" className="mt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="kicker text-eye">{[past ? t.fight.pastKicker : t.fight.kicker, eventName, when].join(" · ")}</p>
          <p className="kicker text-ink2">{facts.filter(Boolean).join(" · ")}</p>
        </div>
        <Matchup bout={bout} past={past?.bout} tape={tape} titleAs="h1" />
      </section>

      <div className="mt-[18px] grid items-start gap-[18px] desk:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="border border-l-[6px] border-line border-l-eye bg-card px-5 py-[18px] desk:px-6">
          <h2 className="font-display text-[24px] leading-tight font-black text-balance uppercase italic">
            {(past ? t.fight.pastQuestion : t.fight.question)(names.red, names.blue)}
          </h2>
          <p className="mt-2.5 text-[15.5px] leading-relaxed">{summarize(fight, t)}</p>
        </section>
        <FightStats tape={tape} names={names} />
      </div>

      <LastFightsSection bout={bout} past={past !== undefined} />

      {others.length > 0 && (
        <section aria-labelledby="others-title" className="mt-12">
          <Heading icon={CalendarDays} id="others-title">
            {t.fight.others}
          </Heading>
          <ul className="mt-4 grid gap-2.5">
            {others.map((other) => (
              <SmallFightRow key={other.id} fight={other} />
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
