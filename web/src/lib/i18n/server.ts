import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, LOCALE_HEADER, LOCALES, type Locale } from "./dictionaries";

// Countries where Spanish is the main language, plus Puerto Rico.
const SPANISH = new Set("AR BO CL CO CR CU DO EC ES GQ GT HN MX NI PA PE PR PY SV UY VE".split(" "));

// On /es addresses it's always Spanish (src/proxy.ts). Everywhere else it's English, unless the visitor chose
// Spanish before (the cookie). The country doesn't change the language: then every address has one language for
// Google, which never sends cookies, wherever it crawls from.
export async function getLocale(): Promise<Locale> {
  if ((await headers()).get(LOCALE_HEADER) === "es") return "es";
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  return LOCALES.find((l) => l === saved) ?? "en";
}

// Whether to offer the Spanish version: an English page, a visitor from a Spanish-speaking country (Vercel tells us
// the country of their IP address), and no language chosen yet.
export async function offerSpanish(): Promise<boolean> {
  const all = await headers();
  if (all.get(LOCALE_HEADER) === "es" || (await cookies()).has(LOCALE_COOKIE)) return false;
  const country = all.get("x-vercel-ip-country");
  return Boolean(country && SPANISH.has(country));
}
