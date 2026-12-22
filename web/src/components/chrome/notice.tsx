"use client";

import { Ban } from "lucide-react";
import { useLocale } from "@/components/providers/locale-provider";

// A leaning blue strip under the header, on every page.
export function Notice() {
  const { t } = useLocale();
  return (
    <div role="note" className="slant mt-4 border-l-[6px] border-blue bg-[color-mix(in_srgb,var(--blue)_16%,var(--bg))] px-[18px] py-2.5">
      <p className="text-[14.5px] leading-snug">
        <b className="mr-1 inline-flex items-center gap-1.5 font-ui text-[17px] tracking-[.06em] text-blue uppercase">
          <Ban size={16} strokeWidth={2.2} aria-hidden="true" />
          {t.notice.title}
        </b>{" "}
        {t.notice.body}
      </p>
    </div>
  );
}
