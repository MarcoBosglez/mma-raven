"use client";

import { useLocale } from "@/components/providers/locale-provider";
import { EventBar } from "@/components/ui/event-bar";
import type { Card, PastEvent } from "@/lib/data";
import { scoreCard, summarize } from "@/lib/derive";
import { weekdayDate } from "@/lib/format";

// The next card's bar: how many fights have a pick, the average pick, the close ones, and the last card's score.
export function NextCardBar({ card, last }: { card: Card; last: PastEvent }) {
  const { t, locale } = useLocale();
  const now = summarize(card.bouts);
  const before = scoreCard(last.bouts);
  const results = card.results && scoreCard(Object.values(card.results));
  return (
    <EventBar
      series={card.series}
      title={card.title}
      sub={`${weekdayDate(card.date, locale)} ${card.date.slice(0, 4)} · ${card.location} · ${t.past.fights(card.bouts.length)}`}
      stats={[
        results
          ? { label: t.home.picksRight, value: `${results.model}/${results.fights}` }
          : { label: t.home.picks, value: `${now.picks}/${card.bouts.length}` },
        { label: t.home.average, value: `${now.averagePct}%` },
        { label: t.home.close, value: String(now.close) },
        { label: t.home.lastCard, value: `${before.model}/${before.fights}` },
      ]}
    />
  );
}
