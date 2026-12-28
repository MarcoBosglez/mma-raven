import type { Metadata } from "next";
import { TrackRecord } from "@/components/home/accuracy-section";
import { NextCardBar } from "@/components/home/event-bar";
import { FightList } from "@/components/home/fight-list";
import { MainEvent } from "@/components/home/main-event";
import { Questions } from "@/components/home/questions";
import { SectionNav } from "@/components/home/section-nav";
import { JsonLd } from "@/components/json-ld";
import { accuracy, lastCard, nextCard } from "@/lib/data";
import { readBout } from "@/lib/derive";
import { longDate } from "@/lib/format";
import { DICTIONARIES, inLocale } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/dictionaries/types";
import { getLocale } from "@/lib/i18n/server";
import { eventNames, pageMeta } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// The text under the title on Google: this card and my picks for its two biggest fights.
// Also the event's description in the data Google reads.
function homeLabel(locale: Locale) {
  const picks = nextCard.bouts.flatMap((bout) => {
    const { model } = readBout(bout);
    if (!model) return [];
    return { name: bout[model.side].lastName, over: bout[model.side === "red" ? "blue" : "red"].lastName, pct: model.pct };
  }).slice(0, 2);
  const { event } = eventNames(nextCard);
  const card = { event, date: longDate(nextCard.date, locale), picks, more: nextCard.bouts.length - picks.length };
  return DICTIONARIES[locale].seo.home(card);
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageMeta("/", locale, homeLabel(locale), "/opengraph-image");
}

export default async function Home() {
  const locale = await getLocale();
  const fighters = nextCard.bouts.flatMap((b) => [b.red, b.blue]).map((f) => ({ "@type": "Person", name: f.name }));
  return (
    <main>
      <JsonLd data={{ "@type": "WebSite", name: SITE_NAME, alternateName: ["MMA Raven", "mmaraven.com", "Raven MMA", "MMA Predictions"], url: `${SITE_URL}/` }} />
      {/* The date Google can show next to the result. */}
      <JsonLd
        data={{
          "@type": "WebPage",
          url: SITE_URL + inLocale("/", locale),
          inLanguage: locale,
          dateModified: nextCard.updated,
        }}
      />
      <JsonLd
        data={{
          "@type": "SportsEvent",
          name: eventNames(nextCard).event,
          sport: "Mixed martial arts",
          description: homeLabel(locale).description,
          image: `${SITE_URL}/opengraph-image`, // the home page's share image, with the main event
          startDate: nextCard.date,
          endDate: nextCard.date,
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          location: { "@type": "Place", name: nextCard.location, address: nextCard.location },
          organizer: { "@type": "Organization", name: "UFC", url: "https://www.ufc.com" },
          competitor: fighters,
          performer: fighters,
        }}
      />
      <NextCardBar card={nextCard} last={lastCard} />
      <SectionNav />
      <MainEvent card={nextCard} />
      <FightList card={nextCard} />
      <TrackRecord accuracy={accuracy} last={lastCard} />
      <Questions tested={accuracy.tested} />
    </main>
  );
}
