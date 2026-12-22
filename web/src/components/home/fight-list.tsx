"use client";

import { CalendarDays } from "lucide-react";
import { FightRows } from "@/components/fight/fight-rows";
import { useLocale } from "@/components/providers/locale-provider";
import { Heading } from "@/components/ui/heading";
import type { Card } from "@/lib/data";

// Every fight on the next card, with the results once they're in.
export function FightList({ card }: { card: Card }) {
  const { t } = useLocale();
  return (
    <section id="card" aria-labelledby="card-title" className="mt-[34px] scroll-mt-16">
      <FightRows
        heading={
          <Heading icon={CalendarDays} id="card-title">
            {t.home.restOfCard}
          </Heading>
        }
        rows={card.bouts.map((bout) => ({ bout, past: card.results?.[bout.id], segment: bout.segment }))}
      />
    </section>
  );
}
