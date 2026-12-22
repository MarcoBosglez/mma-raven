"use client";

import { useLocale } from "@/components/providers/locale-provider";

// "6/9 PICKS RIGHT" on a row of the past cards list: the number big and leaning, the words under it.
export function Score({ right, total }: { right: number; total: number }) {
  const { t } = useLocale();
  return (
    <span className="flex flex-col-reverse items-end">
      <span className="mt-1 font-ui text-xs font-bold tracking-[.1em] whitespace-nowrap text-ink2 uppercase">{t.home.picksRight}</span>
      <span className="font-display text-[30px] leading-none font-black text-eye italic">
        {right}/{total}
      </span>
    </span>
  );
}
