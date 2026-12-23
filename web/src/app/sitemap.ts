import type { MetadataRoute } from "next";
import { fantasy, fighterPages, fightPages, lastCard, nextCard, pastEvents } from "@/lib/data";
import { inLocale, LOCALES } from "@/lib/i18n/dictionaries";
import { languages } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

// Every page, in both languages. It's rebuilt with the site, so new cards add themselves.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "/", lastModified: nextCard.updated },
    { path: "/past", lastModified: lastCard.date },
    { path: "/search", lastModified: lastCard.date },
    { path: "/about" },
    { path: "/fantasy", lastModified: fantasy.updated },
    ...fantasy.fights.map(({ bout }) => ({ path: `/fantasy/${bout.slug}`, lastModified: fantasy.updated })),
    ...pastEvents.map((event) => ({ path: `/past/${event.id}`, lastModified: event.date })),
    ...fightPages.map((fight) => ({ path: `/fights/${fight.slug}`, lastModified: fight.updated })),
    ...fighterPages.map((fighter) => ({ path: `/fighters/${fighter.slug}`, lastModified: fighter.updated })),
  ];
  return pages.flatMap(({ path, ...page }) =>
    LOCALES.map((locale) => ({
      url: SITE_URL + inLocale(path, locale),
      ...page,
      alternates: { languages: languages(path) },
    })),
  );
}
