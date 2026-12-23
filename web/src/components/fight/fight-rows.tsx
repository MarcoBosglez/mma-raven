"use client";

import Link from "next/link";
import { ArrowRight, Coins, Lock, Medal, Percent, Scale, X, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AuthorLine, RankBadge, standing } from "@/components/fight/matchup";
import { useLocale } from "@/components/providers/locale-provider";
import { EditorsNote } from "@/components/ui/editors-note";
import { FighterPhoto } from "@/components/ui/fighter-photo";
import { Raven } from "@/components/ui/raven";
import { WinnerCrown } from "@/components/ui/winner-crown";
import { RightWrong, WinLoss } from "@/components/ui/win-loss";
import type { AnyBout, Fight, PastBout, PastFighter, Segment } from "@/lib/data";
import { pickedRight, readBout, readMethods, readPastBout, WIN_METHODS, type Side } from "@/lib/derive";
import { cn } from "@/lib/utils";

type Tab = "all" | Segment;
const TABS: Tab[] = ["all", "main", "prelims"];
const METHOD_ICONS = { ko: Zap, sub: Lock, dec: Scale };

// The same columns for every row: the corners' colors on the edges, the photos, the names, and the two chances.
const GRID = cn(
  "grid border border-line bg-card",
  "grid-cols-[4px_44px_minmax(0,1fr)_40px_40px_minmax(0,1fr)_44px_4px]",
  "tablet:grid-cols-[8px_72px_minmax(0,1fr)_60px_60px_minmax(0,1fr)_72px_8px]",
);
const BIG = "min-h-[84px] tablet:min-h-[112px] desk:grid-cols-[8px_116px_minmax(0,1fr)_72px_72px_minmax(0,1fr)_116px_8px]";

// White on the winner's blue half, so it still stands out.
const WINNER_CHIP = "bg-ink px-1.5 font-ui text-[11px] font-black tracking-[.1em] text-[#07080c] uppercase";

// Name and record, and the last five results. The blue corner mirrors the red one. Fighters on past cards
// show only what's known about them.
function Who({ fighter, side, won, small = false }: { fighter: AnyBout[Side]; side: Side; won?: boolean; small?: boolean }) {
  const { t } = useLocale();
  return (
    <span
      className={cn(
        "flex min-w-0 flex-col justify-center gap-[5px] px-1.5 tablet:px-2.5 desk:px-3.5",
        side === "blue" && "items-end text-right",
        // The winner's half of the row turns blue, strongest at their photo and fading toward the middle.
        won && (side === "red" ? "bg-linear-to-r" : "bg-linear-to-l"),
        won && "from-blue/45 to-blue/10",
      )}
    >
      <span
        className={cn(
          "max-w-full truncate font-display leading-none font-extrabold uppercase",
          small ? "text-[14px] tablet:text-[19px]" : "text-[15px] tablet:text-[21px] desk:text-[25px]",
          won === false && "text-ink2",
        )}
      >
        {/* Phones only have room for the last name. */}
        <span className="tablet:hidden">{fighter.lastName}</span>
        <span className="max-tablet:hidden">{fighter.name}</span>
      </span>
      {fighter.record && <span className="font-mono text-[11px] font-medium text-ink2 tablet:text-xs">{fighter.record}</span>}
      {!small && fighter.lastFights && fighter.lastFights.length > 0 && <WinLoss fights={fighter.lastFights} className="max-tablet:hidden" />}
      {won && <span className={cn(WINNER_CHIP, "w-fit")}>{t.past.winner}</span>}
    </span>
  );
}

// The photo with the flag in the outer top corner and the rank in the inner bottom one. On phones the photo is too
// small for that, so the flag sits on top of the rank instead of over the face. The winner's crown floats just
// above it, in the gap between the rows.
function Photo({ fighter, side, won, over }: { fighter: AnyBout[Side]; side: Side; won?: boolean; over?: boolean }) {
  const { t } = useLocale();
  const ranked = Boolean(standing(fighter, t, over));
  return (
    <span className={cn("relative", won ? "bg-blue/55" : "bg-card2")}>
      <span className={cn("absolute inset-0 overflow-hidden", won === false && "opacity-60 grayscale")}>
        <FighterPhoto fighter={fighter} />
      </span>
      {won && <WinnerCrown className="-top-[15px] w-[22px] tablet:w-6 desk:w-7" />}
      <RankBadge fighter={fighter} over={over} side={side} className="bottom-0 text-[11px] tablet:text-[13px] desk:text-[15px]" />
      {fighter.flag && (
        <i
          aria-hidden="true"
          className={cn(
            "absolute z-10 h-[13px] w-5 bg-center bg-no-repeat bg-size-[29px] tablet:top-0 tablet:h-[21px] tablet:w-8 tablet:bg-size-[46px]",
            ranked ? "max-tablet:bottom-[15px]" : "max-tablet:bottom-0",
            side === "red" ? "right-0 tablet:right-auto tablet:left-0" : "left-0 tablet:left-auto tablet:right-0",
          )}
          style={{ backgroundImage: `url("${fighter.flag}")` }}
        />
      )}
    </span>
  );
}

// The model's chance for one corner. The pick's is yellow.
function Chance({ split, side, name }: { split: { red: number; blue: number; side: Side } | null; side: Side; name: string }) {
  const on = split?.side === side;
  return (
    <span
      className={cn(
        "flex items-center justify-center font-display text-[18px] font-extrabold italic tablet:text-[25px]",
        on ? "bg-eye text-eye-ink" : "bg-card2 text-ink2",
      )}
    >
      {split ? (
        <>
          <span className="sr-only">{name} </span>
          {split[side]}
          <span className="sr-only">%</span>
        </>
      ) : (
        "–"
      )}
    </span>
  );
}

function BreakdownLink({ bout, className }: { bout: Pick<AnyBout, "slug" | "red" | "blue">; className?: string }) {
  const { t } = useLocale();
  return (
    <Link
      href={`/fights/${bout.slug}`}
      className={cn("inline-flex items-center gap-1 font-ui text-[13.5px] font-extrabold tracking-[.06em] text-ink uppercase hover:text-eye", className)}
    >
      {t.home.breakdown}
      <span className="sr-only"> {t.card.of(bout.red.name, bout.blue.name)}</span>
      <ArrowRight size={15} aria-hidden="true" />
    </Link>
  );
}

// One fight as a TV scorebug: the corners' colors on the edges, the photos, names, and the model's two chances in
// the middle, the pick's in yellow. Under it, how it could end (or how it ended), the odds, notes and a link to
// the fight's page. The same row on the home page and on every past card.
function FightRow({
  bout,
  past,
  noteOpen,
  toggleNote,
}: {
  bout: AnyBout;
  past?: PastBout;
  noteOpen: boolean;
  toggleNote: (button: HTMLButtonElement | null) => void;
}) {
  const { t } = useLocale();
  const { model, market, kind } = readBout(bout);
  const methods = readMethods(bout);
  const winner = past && readPastBout(past).winner;
  const right = past && pickedRight(past);
  const won = (side: Side) => (winner ? winner === side : undefined);
  const button = useRef<HTMLButtonElement>(null);
  const noteId = `note-${bout.id}`;

  // The whole fight's chance of ending each way, both fighters together. The likeliest gets the yellow tag.
  const ends = !past && methods && WIN_METHODS.map((m) => ({ m, pct: methods.red[m] + methods.blue[m] }));
  const top = ends && Math.max(...ends.map((e) => e.pct));

  const agrees = model ? market?.side === model.side : undefined;
  const odds = market
    ? (past ? t.past.odds : t.card.odds)(bout[market.side].lastName, market.pct, agrees)
    : past
      ? t.past.noOdds
      : t.card.noOdds;

  let note = "";
  if (!model) note = bout.debuts.length > 0 ? t.card.debut(bout.debuts) : t.card.noStats;
  else if (bout.debuts.length > 0) note = t.card.debutPick(bout.debuts);

  const result =
    past &&
    [
      winner ? null : past.result === "draw" ? t.past.draw : t.past.noContest,
      past.result !== "nc" && past.method !== "other" ? t.method[past.method] : null,
      `R${past.round} · ${past.time}`,
    ]
      .filter(Boolean)
      .join(" · ");

  return (
    <article aria-label={`${bout.red.name} vs ${bout.blue.name}`} className="relative">
      <div className={cn(GRID, BIG, "relative")}>
        {kind === "flip" && (
          // On the top edge between the two chances: the row's middle is where they meet.
          <span className="absolute top-0 left-1/2 z-10 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 bg-ink px-1.5 py-px font-ui text-[10px] font-black tracking-[.08em] whitespace-nowrap text-bg uppercase tablet:text-[11px]">
            <Coins size={12} aria-hidden="true" />
            {bout.oddsPick ? t.kind.oddsDecided : t.kind.flip}
          </span>
        )}
        <span className="bg-red" />
        <Photo fighter={bout.red} side="red" won={won("red")} over={Boolean(past)} />
        <Who fighter={bout.red} side="red" won={won("red")} />
        {right !== undefined ? (
          // Once it's over: whether the model called it, on top of its two chances.
          <div className="col-span-2 grid grid-cols-2 grid-rows-2">
            <RightWrong right={right} className="col-span-2 h-auto w-auto text-[22px] tablet:text-[30px] desk:text-[34px]" />
            <Chance split={model} side="red" name={bout.red.lastName} />
            <Chance split={model} side="blue" name={bout.blue.lastName} />
          </div>
        ) : (
          <>
            <Chance split={model} side="red" name={bout.red.lastName} />
            <Chance split={model} side="blue" name={bout.blue.lastName} />
          </>
        )}
        <Who fighter={bout.blue} side="blue" won={won("blue")} />
        <Photo fighter={bout.blue} side="blue" won={won("blue")} over={Boolean(past)} />
        <span className="bg-blue" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3.5 gap-y-1.5 border border-t-0 border-line bg-bg2 px-3.5 py-[7px] text-[12.5px] font-semibold text-ink2">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {bout.position && (
            <span className="bg-ink px-1.5 font-ui text-[11px] font-black tracking-[.08em] text-bg uppercase">
              {bout.position === "main-event" ? t.card.mainEvent : t.card.coMain}
            </span>
          )}
          {bout.titleBout && (
            <span className="inline-flex items-center gap-1 font-ui font-extrabold tracking-[.08em] text-eye uppercase">
              <Medal size={13} aria-hidden="true" />
              {t.past.titleBout}
            </span>
          )}
          <span className="font-ui font-extrabold tracking-[.08em] text-ink uppercase">{t.weight[bout.weightClass]}</span>
          {kind === "upset" && <span className="text-eye">· {t.kind.upset}</span>}
          {result && <span className="text-ink">· {result}</span>}
          {ends &&
            ends.map(({ m, pct }) => {
              const Icon = METHOD_ICONS[m];
              const best = pct === top;
              return (
                <span
                  key={m}
                  className={cn(
                    "inline-flex items-center gap-0.5 px-[7px] py-px",
                    best && "bg-eye font-extrabold text-eye-ink [clip-path:polygon(5px_0,100%_0,calc(100%-5px)_100%,0_100%)]",
                  )}
                >
                  <Icon size={13} aria-hidden="true" className={best ? "text-eye-ink" : "text-ink3"} />
                  {t.home.methodShort[m]} {pct}%
                </span>
              );
            })}
        </span>
        <span className={cn("inline-flex items-center gap-1", agrees === false && "text-blue")}>
          <Percent size={13} aria-hidden="true" />
          {odds}
        </span>
        {bout.authorPick && <AuthorLine bout={bout} past={past} />}
        {note && <span>{note}</span>}
        <span className="ml-auto flex items-center gap-2">
          {bout.note && (
            <button
              ref={button}
              type="button"
              aria-expanded={noteOpen}
              aria-controls={noteId}
              onClick={() => toggleNote(button.current)}
              className={cn(
                "slant inline-flex items-center border px-2.5 py-[3px] font-ui text-[13px] font-extrabold tracking-[.1em] uppercase",
                noteOpen ? "border-eye bg-eye text-eye-ink" : "border-eye/55 bg-eye/8 text-eye hover:bg-eye/15",
              )}
            >
              <span className="inline-flex items-center gap-1.5">
                <Raven size={16} id={`chip-${bout.id}`} />
                {t.fight.note}
              </span>
            </button>
          )}
          <BreakdownLink bout={bout} />
        </span>
      </div>

      {bout.note && noteOpen && (
        <div
          id={noteId}
          role="dialog"
          aria-label={t.home.noteFor(bout.red.lastName, bout.blue.lastName)}
          data-note-popover
          className="absolute top-[calc(100%+8px)] right-0 z-20 w-[min(520px,100%)] border border-l-[6px] border-eye/40 border-l-eye bg-[#0d0f15] px-4 py-3.5 shadow-[0_18px_40px_rgba(0,0,0,.55)] motion-safe:animate-[note-in_.18s_ease-out]"
        >
          <span aria-hidden="true" className="absolute -top-[7px] right-[60px] size-3 rotate-45 border-t border-l border-eye/40 bg-[#0d0f15]" />
          <EditorsNote note={bout.note} title={t.home.noteFor(bout.red.lastName, bout.blue.lastName)} id={`pop-${bout.id}`}>
            <button type="button" aria-label={t.home.closeNote} onClick={() => toggleNote(null)} className="inline-flex p-0.5 text-ink3 hover:text-ink">
              <X size={17} aria-hidden="true" />
            </button>
          </EditorsNote>
        </div>
      )}
    </article>
  );
}

export type FightRowItem = { bout: AnyBout; past?: PastBout; segment?: Segment };

// A card's fights as scorebug rows, with the heading and, when the card is split, the All / Main / Prelims tabs
// next to it. One editor's note open at a time.
export function FightRows({ rows, heading }: { rows: FightRowItem[]; heading: React.ReactNode }) {
  const { t } = useLocale();
  const [tab, setTab] = useState<Tab>("all");
  // One note open at a time, and the button that opened it, to give focus back when it closes.
  const [open, setOpen] = useState<{ id: string; button: HTMLButtonElement | null } | null>(null);
  const split = rows.some((r) => r.segment);
  const rowsIn = (which: Tab) => rows.filter((r) => which === "all" || r.segment === which);

  const close = () => {
    open?.button?.focus();
    setOpen(null);
  };

  // Esc or a click outside the note closes it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onClick = (e: PointerEvent) => {
      const target = e.target as Element;
      if (!target.closest("[data-note-popover]") && !open.button?.contains(target)) setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onClick);
    };
  });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        {heading}
        {split && (
          <div role="group" aria-label={t.card.filter} className="flex gap-1.5">
            {TABS.map((which) => (
              <button
                key={which}
                type="button"
                aria-pressed={tab === which}
                onClick={() => setTab(which)}
                className={cn(
                  "border px-4 py-2 font-ui text-[17px] font-extrabold tracking-[.06em] uppercase",
                  tab === which ? "border-eye bg-eye text-eye-ink" : "border-line bg-card text-ink2 hover:text-ink",
                )}
              >
                {t.card[which]} <i className="ml-1 not-italic opacity-60">{rowsIn(which).length}</i>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {rowsIn(tab).map(({ bout, past }) => (
          <FightRow
            key={bout.id}
            bout={bout}
            past={past}
            noteOpen={open?.id === bout.id}
            toggleNote={(button) => (open?.id === bout.id || !button ? close() : setOpen({ id: bout.id, button }))}
          />
        ))}
      </div>
    </>
  );
}

// A smaller row for the other fights on a fight's page: the same scorebug, with names, the two chances and, once
// it's over, whether the model called it. The whole row opens that fight's page, or `href` (fantasy fights).
export function SmallFightRow({ fight, href = `/fights/${fight.slug}` }: { fight: Fight["others"][number]; href?: string }) {
  const { t } = useLocale();
  const { model } = readBout(fight);
  return (
    <li>
      <Link
        href={href}
        prefetch={false}
        aria-label={`${fight.red.name} vs ${fight.blue.name}, ${t.weight[fight.weightClass]}`}
        className={cn(GRID, "min-h-[64px] transition-colors hover:border-eye/50 tablet:grid-cols-[6px_60px_minmax(0,1fr)_54px_54px_minmax(0,1fr)_60px_6px]")}
      >
        <span className="bg-red" />
        <Photo fighter={fight.red} side="red" />
        <Who fighter={fight.red} side="red" small />
        <Chance split={model} side="red" name={fight.red.lastName} />
        <Chance split={model} side="blue" name={fight.blue.lastName} />
        <span className="flex min-w-0 items-center justify-end gap-2">
          {fight.right !== undefined && <RightWrong right={fight.right} className="max-tablet:hidden" />}
          <Who fighter={fight.blue} side="blue" small />
        </span>
        <Photo fighter={fight.blue} side="blue" />
        <span className="bg-blue" />
      </Link>
    </li>
  );
}
