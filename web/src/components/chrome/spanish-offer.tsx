"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useLocale } from "@/components/providers/locale-provider";
import { DICTIONARIES, inLocale, withoutLocale } from "@/lib/i18n/dictionaries";

// For visitors from Spanish-speaking countries on an English page (lib/i18n/server.ts, offerSpanish): a link to
// the same page under /es. Always in Spanish, since that's who it's for. Closing it saves English as their choice.
export function SpanishOffer() {
  const { locale, setLocale } = useLocale();
  const pathname = usePathname();
  const [closed, setClosed] = useState(false);
  if (closed || locale === "es") return null;
  const t = DICTIONARIES.es.spanishOffer;
  return (
    <div lang="es" className="mt-4 flex items-center justify-between gap-3 border border-line bg-card py-1.5 pr-1.5 pl-[18px]">
      <p className="text-[14.5px] leading-snug">
        {t.body}{" "}
        {/* A full page load, so the proxy saves Spanish and the server renders it. */}
        <a href={inLocale(withoutLocale(pathname), "es")} className="font-semibold whitespace-nowrap text-eye underline underline-offset-2">
          {t.link}
        </a>
      </p>
      <button
        type="button"
        aria-label={t.close}
        title={t.close}
        onClick={() => {
          setLocale("en");
          setClosed(true);
        }}
        className="inline-flex size-11 shrink-0 items-center justify-center text-ink2 hover:text-ink"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
