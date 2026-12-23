import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FantasyFightPage } from "@/components/fantasy/fantasy-fight-page";
import { JsonLd } from "@/components/json-ld";
import { fantasy, getFantasy } from "@/lib/data";
import { readBout } from "@/lib/derive";
import { DICTIONARIES } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import { pageMeta } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const fight = getFantasy((await params).slug);
  if (!fight) return {};
  const locale = await getLocale();
  const { bout } = fight;
  const { model } = readBout(bout);
  const label = DICTIONARIES[locale].seo.fantasyFight({
    red: bout.red.name,
    blue: bout.blue.name,
    pick: model ? { name: bout[model.side].name, pct: model.pct } : undefined,
  });
  const path = `/fantasy/${bout.slug}`;
  return pageMeta(path, locale, label, `${path}/opengraph-image`);
}

export default async function Page({ params }: Props) {
  const fight = getFantasy((await params).slug);
  if (!fight) notFound();
  const text = DICTIONARIES[await getLocale()];
  const { bout } = fight;
  return (
    <>
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: text.fantasy.title, item: `${SITE_URL}/fantasy` },
            { "@type": "ListItem", position: 2, name: `${bout.red.name} vs ${bout.blue.name}`, item: `${SITE_URL}/fantasy/${bout.slug}` },
          ],
        }}
      />
      <FantasyFightPage fight={fight} others={fantasy.rows.filter((r) => r.slug !== bout.slug)} updated={fantasy.updated} />
    </>
  );
}
