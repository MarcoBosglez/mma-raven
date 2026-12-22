"use client";

import { CalendarDays, History } from "lucide-react";
import { useLocale } from "@/components/providers/locale-provider";
import { FightRow } from "@/components/search/search-page";
import { Avatar } from "@/components/ui/avatar";
import { ButtonLink } from "@/components/ui/button";
import { BackLink, Heading, Kicker, PageTitle } from "@/components/ui/heading";
import type { FighterProfile, SearchFight } from "@/lib/data";
import { pickOf } from "@/lib/derive";

const UFC_STATS = "http://ufcstats.com/fighter-details/";

// How many of these fights the model called, among the finished ones with a pick and a winner.
function modelRecord(fights: SearchFight[]) {
  const done = fights.filter((f) => f.modelRed !== undefined && (f.result === "red" || f.result === "blue"));
  const right = done.filter((f) => pickOf(f.modelRed!, f.oddsPick).side === f.result).length;
  return { right, fights: done.length };
}

// A fighter's page: their fight on the next card, then every fight of theirs with a prediction here.
export function FighterPage({ profile }: { profile: FighterProfile }) {
  const { t } = useLocale();
  const index = { fighters: profile.fighters, fights: [] };
  return (
    <>
      <BackLink href="/search">{t.nav.search}</BackLink>
      {profile.people.map(({ id, fighter, fights }, i) => {
        const next = fights.filter((f) => !f.result);
        const done = fights.filter((f) => f.result);
        const record = modelRecord(fights);
        const Title = i === 0 ? PageTitle : "h2";
        return (
          <article key={id} className="mt-6">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <Avatar fighter={fighter} className="size-24 desk:size-32" />
              <div className="min-w-0 flex-[1_1_260px]">
                <Kicker className="text-eye">
                  {t.fighter.kicker}
                  {fighter.country && ` · ${fighter.country}`}
                </Kicker>
                <Title className={i === 0 ? undefined : "font-display text-[40px] font-black uppercase italic"}>{fighter.name}</Title>
                <p className="mt-1 text-[15px] text-ink2">
                  {t.search.fights(fights.length)}
                  {record.fights > 0 && <> · {t.fighter.record(record.right, record.fights)}</>}
                </p>
              </div>
              <ButtonLink href={UFC_STATS + id} look="secondary">
                {t.search.profile}
              </ButtonLink>
            </div>

            {next.length > 0 && (
              <section className="mt-10">
                <Heading icon={CalendarDays}>{t.fighter.next}</Heading>
                <ul className="mt-4 divide-y divide-line border border-line border-l-[6px] border-l-eye bg-card">
                  {next.map((fight) => (
                    <li key={fight.slug}>
                      <FightRow fight={fight} me={id} index={index} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {done.length > 0 && (
              <section className="mt-10">
                <Heading icon={History}>{t.fighter.fights}</Heading>
                <ul className="mt-4 divide-y divide-line border border-line bg-card">
                  {done.map((fight) => (
                    <li key={fight.slug}>
                      <FightRow fight={fight} me={id} index={index} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </article>
        );
      })}
    </>
  );
}
