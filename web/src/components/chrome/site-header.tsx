"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, History, Info, Search, Sparkles } from "lucide-react";
import { LanguageButtons } from "@/components/chrome/language-button";
import { Logo } from "@/components/chrome/logo";
import { useLocale } from "@/components/providers/locale-provider";
import { withoutLocale } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const { t } = useLocale();
  const pathname = withoutLocale(usePathname());

  const items = [
    { href: "/", label: t.nav.nextCard, Icon: CalendarDays },
    { href: "/past", label: t.nav.past, Icon: History },
    { href: "/fantasy", label: t.nav.fantasy, Icon: Sparkles },
    { href: "/about", label: t.nav.about, Icon: Info },
    { href: "/search", label: t.nav.search, Icon: Search, boxed: true }, // last, boxed
  ];

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-5">
      <Link href="/" aria-label={t.logo.home} className="min-w-0">
        <Logo />
      </Link>

      {/* Phones: under the logo, and it scrolls sideways if it doesn't fit. */}
      <nav
        aria-label={t.nav.label}
        className="order-last -mx-4 flex w-[calc(100%+2rem)] gap-3.5 overflow-x-auto tablet:gap-5 px-4 py-1 wide:order-none wide:mx-0 wide:w-auto wide:overflow-visible wide:px-0"
      >
        {items.map(({ href, label, Icon, boxed }) => {
          // An event's page belongs to Past cards.
          const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? (pathname === href ? "page" : "true") : undefined}
              className={cn(
                "inline-flex flex-none items-center gap-1.5 font-ui text-[15.5px] tablet:text-[17px] font-bold tracking-[.06em] whitespace-nowrap uppercase transition-colors desk:text-lg",
                active ? "text-eye" : "text-ink2 hover:text-ink",
                // Search: on phones only the icon.
                boxed && "border border-line bg-card py-1 pr-3.5 pl-2.5 max-tablet:px-2",
              )}
            >
              <Icon size={17} strokeWidth={2} aria-hidden="true" />
              <span className={cn(boxed && "max-tablet:sr-only")}>{label}</span>
            </Link>
          );
        })}
      </nav>

      <LanguageButtons />
    </header>
  );
}
