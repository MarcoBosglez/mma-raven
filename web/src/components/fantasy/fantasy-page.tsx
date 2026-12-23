"use client";

import { Shuffle, Sparkles } from "lucide-react";
import { FantasyBuilder } from "@/components/fantasy/fantasy-builder";
import { SmallFightRow } from "@/components/fight/fight-rows";
import { useLocale } from "@/components/providers/locale-provider";
import { Heading, PageTitle } from "@/components/ui/heading";
import type { Fantasy } from "@/lib/data";
import { longDate } from "@/lib/format";

// Fights that were never booked: any two fighters, then the matchups picked by hand.
export function FantasyPage({ fantasy }: { fantasy: Fantasy }) {
  const { t, locale } = useLocale();
  return (
    <main className="pt-10">
      <PageTitle>{t.fantasy.title}</PageTitle>
      <div className="mt-4 max-w-[68ch] space-y-3 text-base leading-relaxed">
        <p>{t.fantasy.intro}</p>
        <p className="text-ink2">
          {t.fantasy.rules} {t.fantasy.updated(longDate(fantasy.updated, locale))}
        </p>
      </div>

      <section aria-labelledby="build-title" className="mt-10">
        <Heading icon={Shuffle} id="build-title">
          {t.fantasy.build}
        </Heading>
        <p className="mt-2 max-w-[68ch] text-[15px] text-ink2">{t.fantasy.buildNote}</p>
        <FantasyBuilder />
      </section>

      <section aria-labelledby="featured-title" className="mt-12">
        <Heading icon={Sparkles} id="featured-title">
          {t.fantasy.featured}
        </Heading>
        <ul className="mt-4 grid gap-2.5">
          {fantasy.rows.map((row) => (
            <SmallFightRow key={row.id} fight={row} href={`/fantasy/${row.slug}`} />
          ))}
        </ul>
      </section>
    </main>
  );
}
