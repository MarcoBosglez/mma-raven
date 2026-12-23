"use client";

import { useLocale } from "@/components/providers/locale-provider";
import { ButtonLink } from "@/components/ui/button";
import { PageTitle } from "@/components/ui/heading";

// Any address the site doesn't have, and a fight, card, fighter or fantasy fight that doesn't exist.
export function NotFoundMessage() {
  const { t } = useLocale();
  return (
    <main className="min-h-[50dvh] pt-12">
      <p className="kicker text-eye">404</p>
      <PageTitle>{t.notFound.title}</PageTitle>
      <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-ink2">{t.notFound.body}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href="/">{t.nav.nextCard}</ButtonLink>
        <ButtonLink href="/past" look="secondary">
          {t.nav.past}
        </ButtonLink>
        <ButtonLink href="/fantasy" look="secondary">
          {t.nav.fantasy}
        </ButtonLink>
        <ButtonLink href="/search" look="secondary">
          {t.nav.search}
        </ButtonLink>
      </div>
    </main>
  );
}
