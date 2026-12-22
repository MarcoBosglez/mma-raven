"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/components/providers/locale-provider";
import { cn } from "@/lib/utils";

export const SECTIONS = ["main-event", "card", "last-card", "accuracy", "faq"] as const;

// Sticks to the top while you scroll. The section you're reading gets a yellow underline. Phones scroll it sideways.
export function SectionNav() {
  const { t } = useLocale();
  const [active, setActive] = useState<string>(SECTIONS[0]);
  const labels = [t.home.mainEvent, t.home.restOfCard, t.home.lastCard, t.home.accuracy, t.home.faq];

  useEffect(() => {
    // The section being read is the last one whose top has passed the upper third of the screen. At the bottom of the
    // page it's the last section, even if it's too short to get that far up.
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight / 3;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current: string = SECTIONS[0];
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(atBottom ? SECTIONS[SECTIONS.length - 1] : current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <nav
      aria-label={t.home.sections}
      className="sticky top-0 z-30 mx-[calc(50%-50vw)] mt-3.5 border-y border-line bg-bg/85 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-[1180px] overflow-x-auto px-4 desk:px-7">
        {SECTIONS.map((id, i) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={active === id ? "location" : undefined}
            onClick={() => setActive(id)}
            className={cn(
              "border-b-[3px] px-4 py-[11px] font-ui text-[15px] font-extrabold tracking-[.08em] whitespace-nowrap uppercase transition-colors first:pl-0",
              active === id ? "border-eye text-ink" : "border-transparent text-ink2 hover:text-ink",
            )}
          >
            {labels[i]}
          </a>
        ))}
      </div>
    </nav>
  );
}
