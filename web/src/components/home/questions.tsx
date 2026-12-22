"use client";

import { CircleHelp } from "lucide-react";
import { useState } from "react";
import { useLocale } from "@/components/providers/locale-provider";
import { Heading } from "@/components/ui/heading";
import type { Accuracy } from "@/lib/data";
import { thousands } from "@/lib/format";
import { cn } from "@/lib/utils";

// Questions in two columns that open one at a time. The answers stay in the page while closed, so search engines
// read them too.
export function Questions({ tested }: { tested: Accuracy["tested"] }) {
  const { t } = useLocale();
  const [open, setOpen] = useState<number | null>(null);
  const pct = (value: number) => `${value.toFixed(1)}%`;
  const list = t.questions.list(thousands(tested.n), pct(tested.modelPct), pct(tested.marketPct));

  return (
    <section id="faq" aria-labelledby="faq-title" className="mt-12 scroll-mt-16">
      <Heading icon={CircleHelp}>
        <span id="faq-title">{t.questions.title}</span>
      </Heading>
      <div className="mt-2.5 grid items-start gap-x-9 desk:grid-cols-2">
        {list.map(({ question, answer }, i) => {
          const on = open === i;
          return (
            <div key={question} className="border-t border-line">
              <h3>
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`faq-${i}`}
                  onClick={() => setOpen(on ? null : i)}
                  className="flex w-full items-center justify-between gap-5 px-1 py-4 text-left font-ui text-[20px] font-extrabold uppercase desk:text-[22px]"
                >
                  {question}
                  <span aria-hidden="true" className="text-eye">
                    {on ? "–" : "+"}
                  </span>
                </button>
              </h3>
              <p id={`faq-${i}`} hidden={!on} className={cn("max-w-[760px] px-1 pb-4 text-base leading-relaxed text-ink2")}>
                {answer}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
