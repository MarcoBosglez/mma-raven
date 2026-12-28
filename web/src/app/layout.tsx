import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Barlow, Barlow_Condensed, JetBrains_Mono } from "next/font/google";
import "./globals.css";

import { LocaleProvider } from "@/components/providers/locale-provider";
import { BackToTop } from "@/components/chrome/back-to-top";
import { Notice } from "@/components/chrome/notice";
import { SiteFooter } from "@/components/chrome/site-footer";
import { SiteHeader } from "@/components/chrome/site-header";
import { SpanishOffer } from "@/components/chrome/spanish-offer";
import { getLocale, offerSpanish } from "@/lib/i18n/server";
import { AUTHOR, GITHUB, SITE_NAME, SITE_URL } from "@/lib/site";

// Headlines, names, labels and big numbers, like a TV graphic.
const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-barlow",
  display: "swap",
});

// Dates, records and numbers in tables.
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

// Each page adds its own title and description with pageMeta (lib/seo.ts).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  applicationName: SITE_NAME,
  authors: [{ name: AUTHOR, url: GITHUB }],
  // The code Google Search Console gives to prove the site is mine.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  const spanish = await offerSpanish();
  return (
    <html
      lang={locale}
      data-scroll-behavior="smooth"
      className={`${barlowCondensed.variable} ${barlow.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <LocaleProvider initial={locale}>
          <div className="poster">
            <div className="relative mx-auto max-w-[1180px] px-4 desk:px-7">
              <SiteHeader />
              {spanish && <SpanishOffer />}
              <Notice />
              {children}
              <SiteFooter />
            </div>
          </div>
          <BackToTop />
        </LocaleProvider>
        {/* Vercel Web Analytics (page views, no cookies) and Speed Insights (how fast pages load for visitors).
            They only send data when the site runs on Vercel; locally they just log to the console. */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
