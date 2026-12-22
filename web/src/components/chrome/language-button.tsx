"use client";

import Image from "next/image";
import { useLocale } from "@/components/providers/locale-provider";
import type { Locale } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

const LANGUAGES: { locale: Locale; flag: string; name: string }[] = [
  { locale: "en", flag: "/flags/us.svg", name: "English" },
  { locale: "es", flag: "/flags/mx.svg", name: "Español" },
];

// One flag per language: the US one for English, the Mexican one for Spanish. The one you're reading has a
// yellow outline. Each is named in its own language, for screen readers and on hover.
export function LanguageButtons() {
  const { t, locale, setLocale } = useLocale();
  return (
    <div role="group" aria-label={t.language} className="flex gap-1.5">
      {LANGUAGES.map((one) => {
        const on = one.locale === locale;
        return (
          <button
            key={one.locale}
            type="button"
            lang={one.locale}
            aria-label={one.name}
            title={one.name}
            aria-pressed={on}
            onClick={() => setLocale(one.locale)}
            className={cn(
              "inline-flex h-[34px] w-11 items-center justify-center border bg-card transition-opacity",
              on ? "border-eye opacity-100 shadow-[0_0_0_1px_var(--eye)]" : "border-line opacity-55 hover:opacity-90",
            )}
          >
            <Image src={one.flag} alt="" width={28} height={18} unoptimized />
          </button>
        );
      })}
    </div>
  );
}
