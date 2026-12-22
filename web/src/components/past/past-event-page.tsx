"use client";

import { Swords } from "lucide-react";
import { FightRows } from "@/components/fight/fight-rows";
import { useLocale } from "@/components/providers/locale-provider";
import { EventBar } from "@/components/ui/event-bar";
import { BackLink, Heading } from "@/components/ui/heading";
import type { PastEvent } from "@/lib/data";
import { scoreAuthor, scoreCard, summarize } from "@/lib/derive";
import { weekdayDate } from "@/lib/format";

// One finished card: the same bar and fight rows as the home page, with the results.
export function PastEventPage({ event }: { event: PastEvent }) {
  const { t, locale } = useLocale();
  const { model, market, fights } = scoreCard(event.bouts);
  const sum = summarize(event.bouts);
  const author = scoreAuthor(event.bouts);
  const sub = [`${weekdayDate(event.date, locale)} ${event.date.slice(0, 4)}`, t.past.fights(event.bouts.length), !event.live && t.past.backtest]
    .filter(Boolean)
    .join(" · ");

  return (
    <main className="pt-8">
      <BackLink href="/past">{t.past.back}</BackLink>
      <EventBar
        series={event.series}
        title={event.title}
        titleAs="h1"
        sub={sub}
        stats={[
          { label: t.home.picksRight, value: `${model}/${fights}`, tone: "text-eye" },
          { label: t.home.favorites, value: `${market}/${fights}`, tone: "text-blue" },
          { label: t.home.average, value: `${sum.averagePct}%` },
          { label: t.home.close, value: String(sum.close) },
          ...(author.fights > 0 ? [{ label: t.accuracy.author, value: `${author.right}/${author.fights}` }] : []),
        ]}
      />

      <section aria-labelledby="fights-title" className="mt-[34px]">
        <FightRows
          heading={
            <Heading icon={Swords} id="fights-title">
              {t.past.fights(event.bouts.length)}
            </Heading>
          }
          rows={event.bouts.map((bout) => ({ bout, past: bout }))}
        />
      </section>
    </main>
  );
}
