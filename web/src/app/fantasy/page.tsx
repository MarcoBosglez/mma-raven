import type { Metadata } from "next";
import { FantasyPage } from "@/components/fantasy/fantasy-page";
import { fantasy } from "@/lib/data";
import { DICTIONARIES } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageMeta("/fantasy", locale, DICTIONARIES[locale].seo.fantasy);
}

export default function Fantasy() {
  return <FantasyPage fantasy={fantasy} />;
}
