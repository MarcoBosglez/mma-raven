"use client";

import { useLocale } from "@/components/providers/locale-provider";
import { Raven } from "@/components/ui/raven";
import type { Note } from "@/lib/data";
import { cn } from "@/lib/utils";

// What the author wrote about a fight in src/data/notes.ts, in the language you're reading if he wrote it in both.
export function noteIn(note: Note, locale: "en" | "es") {
  const lang = note[locale] ? locale : locale === "en" ? "es" : "en";
  return { lang, text: note[lang]?.trim() ?? "" };
}

// The note itself: a small raven, a yellow title and the text. On its own (the main event) it's a dark leaning
// bar; inside the popover on a fight row it's only the content.
export function EditorsNote({
  note,
  title,
  id,
  bar = false,
  children,
}: {
  note: Note;
  title: string;
  id: string; // for the raven's drawing
  bar?: boolean;
  children?: React.ReactNode; // a close button
}) {
  const { locale } = useLocale();
  const { lang, text } = noteIn(note, locale);
  const content = (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
      <Raven size={bar ? 28 : 22} id={id} className="mt-0.5" />
      <div>
        <p className="font-ui text-[15px] font-extrabold tracking-[.14em] text-eye uppercase">{title}</p>
        <p lang={lang} className="mt-1 text-[14.5px] leading-normal whitespace-pre-line text-[#d9dbe4]">
          {text}
        </p>
      </div>
      {children}
    </div>
  );
  if (!bar) return content;
  return (
    <aside aria-label={title} className={cn("tablet:slant border-l-[6px] border-eye bg-[#0d0f15] px-[18px] py-3")}>
      {content}
    </aside>
  );
}
