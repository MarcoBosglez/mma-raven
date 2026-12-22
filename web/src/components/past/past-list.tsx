"use client";

import Link from "next/link";
import { CalendarDays, ChevronRight } from "lucide-react";
import { Score } from "@/components/past/score";
import { useLocale } from "@/components/providers/locale-provider";
import { Avatar } from "@/components/ui/avatar";
import { Heading, PageTitle } from "@/components/ui/heading";
import type { PastEventRow } from "@/lib/data";
import { monthYear, weekdayDate } from "@/lib/format";
import { cn } from "@/lib/utils";

function EventRow({ event }: { event: PastEventRow }) {
  const { t, locale } = useLocale();
  return (
    <Link
      href={`/past/${event.id}`}
      className="grid grid-cols-[auto_1fr_18px] items-center gap-x-6 gap-y-2.5 border border-l-[6px] border-line border-l-purple/60 bg-card px-4 py-3.5 transition-colors hover:border-l-eye hover:bg-card2 tablet:grid-cols-[112px_minmax(0,1fr)_auto_18px] tablet:gap-x-5 desk:px-[22px]"
    >
      <span className="col-span-3 flex items-baseline justify-between gap-3 tablet:col-span-1 tablet:block">
        <span className="kicker block text-ink2">{weekdayDate(event.date, locale).replace(",", "")}</span>
        <span className="block text-xs text-ink2 tablet:mt-1">
          {t.past.fights(event.onCard)}
          {!event.live && <span className="tablet:block"> <span className="tablet:hidden">· </span>{t.past.backtest}</span>}
        </span>
      </span>
      <span className="col-span-3 flex min-w-0 items-center gap-3.5 tablet:col-span-1">
        <span className="flex flex-none -space-x-3">
          {event.headliners.map((fighter) => (
            <Avatar key={fighter.name} fighter={fighter} className="size-12" />
          ))}
        </span>
        <span className="min-w-0">
          {event.series && (
            // Numbered events stand out from the Fight Nights.
            <span className={cn("kicker block", /^UFC \d+$/.test(event.series) ? "text-eye" : "text-ink2")}>
              {event.series}
            </span>
          )}
          <span className="block font-display text-[22px] leading-[1.1] font-black uppercase italic desk:text-[26px]">
            {event.title}
          </span>
        </span>
      </span>
      <Score right={event.model} total={event.fights} />
      <ChevronRight size={18} aria-hidden="true" className="justify-self-end text-eye max-tablet:col-start-3" />
    </Link>
  );
}

// `events` comes newest first, so the months do too.
export function PastList({ events }: { events: PastEventRow[] }) {
  const { t, locale } = useLocale();
  const months = [...new Set(events.map((e) => e.date.slice(0, 7)))];

  return (
    <main className="pt-10">
      <PageTitle>{t.past.title}</PageTitle>

      {months.map((month) => {
        const cards = events.filter((e) => e.date.startsWith(month));
        return (
          <section key={month} className="mt-9">
            <Heading icon={CalendarDays}>{monthYear(month, locale)}</Heading>
            <ul className="mt-4 flex flex-col gap-2.5">
              {cards.map((event) => (
                <li key={event.id}>
                  <EventRow event={event} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
