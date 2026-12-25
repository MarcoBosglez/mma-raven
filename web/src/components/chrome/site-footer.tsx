"use client";

import Link from "next/link";
import { useLocale } from "@/components/providers/locale-provider";
import { AUTHOR, COFFEE, PORTFOLIO } from "@/lib/site";

export function SiteFooter() {
  const { t } = useLocale();
  const sources = [
    { name: "ufcstats.com", href: "https://www.ufcstats.com", gives: t.footer.stats },
    { name: "ufc.com", href: "https://www.ufc.com", gives: t.footer.photos },
    {
      name: "Ultimate UFC Dataset (mdabbert, CC BY 4.0)",
      href: "https://www.kaggle.com/datasets/mdabbert/ultimate-ufc-dataset",
      gives: t.footer.pastOdds,
    },
    { name: "Greco1899/scrape_ufc_stats", href: "https://github.com/Greco1899/scrape_ufc_stats", gives: t.footer.pastFights },
    { name: "Fight Canon", href: "https://github.com/jadevit/fight-canon-db", gives: t.footer.otherFights },
    { name: "nlbair/ufc-data (CC BY 4.0)", href: "https://github.com/nlbair/ufc-data", gives: t.footer.pastRankings },
    { name: "Wikipedia", href: "https://en.wikipedia.org", gives: t.footer.news },
  ];
  return (
    <footer className="mt-12 border-t border-line pt-5 pb-10 text-[13px] leading-relaxed text-ink2">
      <p className="font-ui text-[17px] font-extrabold tracking-[.06em] text-ink uppercase">
        {t.footer.madeBy(AUTHOR)} ·{" "}
        <Link href="/about" className="underline-offset-2 hover:text-eye hover:underline">
          {t.nav.about}
        </Link>{" "}
        ·{" "}
        <a href={PORTFOLIO} target="_blank" rel="noreferrer" className="underline-offset-2 hover:text-eye hover:underline">
          {t.footer.portfolio}
        </a>{" "}
        ·{" "}
        <a href={COFFEE} target="_blank" rel="noreferrer" className="underline-offset-2 hover:text-eye hover:underline">
          {t.footer.coffee}
        </a>
      </p>
      <p className="mt-2.5 max-w-[95ch]">
        <b className="text-ink">{t.footer.disclaimerTitle}</b> {t.footer.disclaimer(AUTHOR)}
      </p>
      <p className="mt-2.5 font-mono text-[11.5px] text-ink3">
        {t.footer.sources}:{" "}
        {sources.map(({ name, href, gives }, i) => (
          <span key={href}>
            {i > 0 && " · "}
            {gives}{" "}
            <a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
              {name}
            </a>
          </span>
        ))}
      </p>
    </footer>
  );
}
