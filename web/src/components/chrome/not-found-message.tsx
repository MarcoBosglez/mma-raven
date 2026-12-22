"use client";

import { useLocale } from "@/components/providers/locale-provider";
import { ButtonLink } from "@/components/ui/button";
import { PageTitle } from "@/components/ui/heading";

export function NotFoundMessage() {
  const { t } = useLocale();
  return (
    <main className="min-h-[50dvh] pt-12">
      <PageTitle>{t.notFound.title}</PageTitle>
      <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-ink2">{t.notFound.body}</p>
      <ButtonLink href="/past" className="mt-6">
        {t.past.back}
      </ButtonLink>
    </main>
  );
}
