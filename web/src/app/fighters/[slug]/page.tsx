import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FighterPage } from "@/components/fighter/fighter-page";
import { JsonLd } from "@/components/json-ld";
import { getFighter } from "@/lib/data";
import { longDate } from "@/lib/format";
import { DICTIONARIES } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import { eventNames, pageMeta } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const profile = getFighter((await params).slug);
  if (!profile) return {};
  const locale = await getLocale();
  const { id, fights } = profile.people[0];
  const next = fights.find((f) => !f.result);
  const label = DICTIONARIES[locale].seo.fighter({
    name: profile.name,
    fights: fights.length,
    next: next && {
      opponent: profile.fighters[next.red === id ? next.blue : next.red].name,
      event: eventNames(next).name,
      date: longDate(next.date, locale),
    },
  });
  return pageMeta(`/fighters/${profile.slug}`, locale, label);
}

export default async function Page({ params }: Props) {
  const profile = getFighter((await params).slug);
  if (!profile) notFound();
  const text = DICTIONARIES[await getLocale()];
  const url = `${SITE_URL}/fighters/${profile.slug}`;
  return (
    <>
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: text.nav.search, item: `${SITE_URL}/search` },
            { "@type": "ListItem", position: 2, name: profile.name, item: url },
          ],
        }}
      />
      <JsonLd
        data={{
          "@type": "Person",
          name: profile.name,
          url,
          jobTitle: "Mixed martial artist",
          sameAs: profile.people.map((p) => `http://ufcstats.com/fighter-details/${p.id}`),
        }}
      />
      <FighterPage profile={profile} />
    </>
  );
}
