"use client";

import { Swords } from "lucide-react";
import { Matchup } from "@/components/fight/matchup";
import { useLocale } from "@/components/providers/locale-provider";
import { Heading } from "@/components/ui/heading";
import type { Card } from "@/lib/data";

// The next card's main event, with a link to its own page.
export function MainEvent({ card }: { card: Card }) {
  const { t } = useLocale();
  const bout = card.bouts.find((b) => b.position === "main-event") ?? card.bouts[0];
  const facts = [t.weight[bout.weightClass], bout.titleBout && t.fight.title, bout.rounds && t.card.rounds(bout.rounds)];
  return (
    <section id="main-event" aria-labelledby="main-event-title" className="mt-7 scroll-mt-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Heading icon={Swords} id="main-event-title">
          {t.home.mainEvent}
        </Heading>
        <span className="kicker text-ink2">{facts.filter(Boolean).join(" · ")}</span>
      </div>
      <Matchup bout={bout} past={card.results?.[bout.id]} link />
    </section>
  );
}
