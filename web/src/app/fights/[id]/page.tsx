import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { FightPage } from "@/components/fight/fight-page";
import { JsonLd } from "@/components/json-ld";
import { getFight, type Fight } from "@/lib/data";
import { readBout, readPastBout } from "@/lib/derive";
import { longDate } from "@/lib/format";
import { DICTIONARIES } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/dictionaries/types";
import { getLocale } from "@/lib/i18n/server";
import { eventNames, pageMeta } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

// The page's title and description, for the meta tags and the event data Google reads.
function fightLabel({ bout, event, past }: Fight, locale: Locale) {
  const { model } = readBout(bout);
  const winner = past && readPastBout(past.bout).winner;
  return DICTIONARIES[locale].seo.fight({
    red: bout.red.name,
    blue: bout.blue.name,
    event: event.series ?? event.title,
    date: longDate(event.date, locale),
    pick: model ? { name: bout[model.side].name, pct: model.pct, odds: Boolean(bout.oddsPick) } : undefined,
    result: past && (winner ? { winner: bout[winner].name, loser: bout[winner === "red" ? "blue" : "red"].name } : {}),
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const fight = getFight((await params).id);
  if (!fight) return {};
  const path = `/fights/${fight.bout.slug}`;
  return pageMeta(path, await getLocale(), fightLabel(fight, await getLocale()), `${path}/opengraph-image`);
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const fight = getFight(id);
  if (!fight) notFound();
  const { bout, event, past } = fight;
  if (bout.slug !== id) permanentRedirect(`/fights/${bout.slug}`); // ufcstats switched the corners

  const name = `${bout.red.name} vs ${bout.blue.name}`;
  const locale = await getLocale();
  const text = DICTIONARIES[locale];
  const fighters = [bout.red, bout.blue].map((f) => ({ "@type": "Person", name: f.name }));
  const trail = [
    ...(past ? [{ name: text.past.title, item: `${SITE_URL}/past` }] : []),
    { name: past ? eventNames(event).event : text.nav.nextCard, item: SITE_URL + event.href },
    { name, item: `${SITE_URL}/fights/${bout.slug}` },
  ];
  return (
    <>
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: trail.map((step, i) => ({ "@type": "ListItem", position: i + 1, ...step })),
        }}
      />
      {!past && (
        <JsonLd
          data={{
            "@type": "SportsEvent",
            name: `${name} (${eventNames(event).event})`,
            sport: "Mixed martial arts",
            description: fightLabel(fight, locale).description,
            image: `${SITE_URL}/fights/${bout.slug}/opengraph-image`, // the fight's share image
            startDate: event.date,
            endDate: event.date,
            eventStatus: "https://schema.org/EventScheduled",
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            location: { "@type": "Place", name: event.location, address: event.location },
            organizer: { "@type": "Organization", name: "UFC", url: "https://www.ufc.com" },
            competitor: fighters,
            performer: fighters,
          }}
        />
      )}
      <FightPage fight={fight} />
    </>
  );
}
