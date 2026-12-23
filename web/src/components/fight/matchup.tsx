"use client";

import {
  ArrowRight,
  Footprints,
  History,
  Hourglass,
  Lock,
  MoveHorizontal,
  Ruler,
  Scale,
  ShieldCheck,
  Star,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useLocale } from "@/components/providers/locale-provider";
import { EditorsNote } from "@/components/ui/editors-note";
import { FighterPhoto } from "@/components/ui/fighter-photo";
import { WinnerCrown } from "@/components/ui/winner-crown";
import { RightWrong, WinLoss } from "@/components/ui/win-loss";
import type { AnyBout, Bout, Fight, PastBout } from "@/lib/data";
import { authorRight, pickedRight, readBout, readMethods, readPastBout, type Side, type Split } from "@/lib/derive";
import { height, reach } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { fighterHref } from "@/lib/slug";
import { cn } from "@/lib/utils";

const SIDES: Side[] = ["red", "blue"];

// "#8", "Champion" or "NR". On a fight that's over only a known rank shows, never "NR": nobody recorded who was
// unranked that night. Nothing for fighters on past cards, whose rank isn't kept at all.
export function standing(fighter: AnyBout[Side], t: Dictionary, over = false) {
  if (fighter.champion === undefined) return null;
  if (fighter.champion) return t.common.champion;
  if (fighter.rank) return t.common.rank(fighter.rank);
  return over ? null : t.home.unranked;
}

// The fighter's rank in the bottom corner of their photo, on the inner side: "#8", "C" for the champion, or "NR".
// Nothing when it isn't known (fighters on past cards, and unranked ones on fights that are over).
export function RankBadge({ fighter, over = false, side, className }: { fighter: AnyBout[Side]; over?: boolean; side: Side; className?: string }) {
  const { t } = useLocale();
  const rank = standing(fighter, t, over);
  if (!rank) return null;
  const ranked = Boolean(fighter.rank || fighter.champion);
  return (
    <span
      title={rank}
      className={cn(
        "absolute z-10 bg-[#07080c]/85 px-1 py-0.5 font-display leading-none font-black italic",
        side === "red" ? "right-0" : "left-0",
        ranked ? "text-eye" : "text-ink2",
        className,
      )}
    >
      {fighter.champion ? <abbr title={t.common.champion} className="no-underline">C</abbr> : rank}
    </span>
  );
}

// One fighter's photo with the flag in the outer top corner (on phones, on top of the rank) and their corner's color along the top. The pick has
// a yellow frame and tag; once it's over, the winner has a blue tag and the loser goes gray.
function Portrait({ bout, side, pick, won, over }: { bout: Bout; side: Side; pick?: number; won?: boolean; over: boolean }) {
  const { t } = useLocale();
  const fighter = bout[side];
  const tag = won ? t.past.winner : won === undefined && pick !== undefined ? t.home.pickTag(pick) : null;
  return (
    <div
      className={cn(
        "relative flex h-[230px] items-end justify-center overflow-hidden border border-t-[5px] border-line bg-linear-to-b desk:h-[300px]",
        // The winner stands on blue.
        won ? "from-blue/60 to-blue/15" : "from-card2 to-card",
        side === "red"
          ? "border-t-red [clip-path:polygon(0_0,100%_0,100%_88%,88%_100%,0_100%)]"
          : "border-t-blue [clip-path:polygon(0_0,100%_0,100%_100%,12%_100%,0_88%)]",
        pick !== undefined && won === undefined && "border-eye shadow-[inset_0_0_0_1px_var(--eye),0_0_50px_rgba(255,210,63,.18)]",
      )}
    >
      {/* The winner's photo sits a little lower, to make room for the crown over their head. */}
      <span className={cn("absolute inset-x-0 bottom-0", won ? "top-9 desk:top-11" : "top-0", won === false && "opacity-60 grayscale")}>
        <FighterPhoto fighter={fighter} large />
      </span>
      {won && <WinnerCrown className="top-1.5 w-10 desk:w-12" />}
      {/* Above the corner that's cut off. */}
      <RankBadge fighter={fighter} over={over} side={side} className="bottom-[13%] px-2 py-1 text-[18px] desk:text-[22px]" />
      {fighter.flag && (
        <span
          aria-hidden="true"
          className={cn(
            // The files are 512px squares with the flag in the middle 72%, so these sizes make the flag fill the box.
            "absolute z-10 h-[26px] w-10 bg-center bg-no-repeat bg-size-[58px] tablet:top-0 tablet:h-10 tablet:w-16 tablet:bg-size-[92px]",
            // Phones: on top of the rank, so it doesn't cover the face.
            standing(fighter, t, over) ? "max-tablet:bottom-[calc(13%+26px)]" : "max-tablet:bottom-[13%]",
            side === "red" ? "right-0 tablet:right-auto tablet:left-0" : "left-0 tablet:left-auto tablet:right-0",
          )}
          style={{ backgroundImage: `url("${fighter.flag}")` }}
        />
      )}
      {tag && (
        <span
          className={cn(
            "slant absolute bottom-3 z-10 px-2.5 py-[3px]",
            won ? "bg-blue text-[#07080c]" : "bg-eye text-eye-ink",
            side === "red" ? "left-2 tablet:left-3" : "right-2 tablet:right-6",
          )}
        >
          <span className="block font-ui text-[11.5px] font-black tracking-[.03em] whitespace-nowrap uppercase tablet:text-[15px] tablet:tracking-[.08em]">
            {tag}
          </span>
        </span>
      )}
    </div>
  );
}

// A leaning bar split between the two corners: each side's share, the bigger one solid.
function SplitBar({ split, color, ink, label }: { split: Split; color: string; ink: string; label: string }) {
  const cell = "flex items-center px-3 font-display text-[18px] font-black whitespace-nowrap italic desk:text-[20px]";
  const faded = `color-mix(in srgb, ${color} 22%, var(--card))`;
  return (
    <div className="slant flex h-[34px] gap-1">
      {SIDES.map((side) => {
        const on = split.side === side;
        return (
          <span
            key={side}
            className={cn(cell, side === "blue" && "flex-1 justify-end")}
            style={{ width: side === "red" ? `${split.red}%` : undefined, background: on ? color : faded, color: on ? ink : "var(--ink)" }}
          >
            {split[side]}
            {on && ` · ${label}`}
          </span>
        );
      })}
    </div>
  );
}

type Row = {
  icon: typeof Star;
  label: string;
  red: React.ReactNode;
  blue: React.ReactNode;
  better?: Side | null; // the side to light up
};

function TapeRow({ icon: Icon, label, red, blue, better }: Row) {
  const value = "min-w-0 px-2.5 py-2 font-ui text-[17px] font-extrabold uppercase tablet:px-3.5 tablet:text-[19px] desk:text-[21px]";
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_88px_minmax(0,1fr)] items-center border-t border-line tablet:grid-cols-[minmax(0,1fr)_120px_minmax(0,1fr)] desk:grid-cols-[minmax(0,1fr)_170px_minmax(0,1fr)]">
      <span className={cn(value, better === "red" && "text-eye")}>{red}</span>
      <span className="flex items-center justify-center gap-1.5 text-center font-ui text-[11px] font-bold tracking-[.1em] text-ink2 uppercase tablet:text-[12.5px] tablet:tracking-[.16em]">
        <Icon size={15} aria-hidden="true" className="flex-none" />
        {label}
      </span>
      <span className={cn(value, "text-right", better === "blue" && "text-eye")}>{blue}</span>
    </div>
  );
}

// The higher of two numbers, or nobody when they're equal or one is missing.
const higher = (red?: number, blue?: number): Side | null =>
  red === undefined || blue === undefined || red === blue ? null : red > blue ? "red" : "blue";

// Record, rank, last five and each way of winning, side by side. A fight's own page adds the rest of the tape.
function TaleOfTape({ bout, tape, over }: { bout: Bout; tape?: Fight["tape"]; over: boolean }) {
  const { t, locale } = useLocale();
  const methods = readMethods(bout);
  const rankOf = (side: Side) => (bout[side].champion ? 0 : bout[side].rank);
  const r = rankOf("red");
  const b = rankOf("blue");
  // A better rank is a smaller number, and any rank beats none.
  const betterRank: Side | null = r === b ? null : r === undefined ? "blue" : b === undefined ? "red" : r < b ? "red" : "blue";
  const NONE = "–";
  const record = (side: Side) => tape?.[side].record ?? bout[side].record ?? NONE;

  const rows: Row[] = [
    { icon: Trophy, label: t.fight.tapeRows.record, red: record("red"), blue: record("blue") },
    { icon: Star, label: t.home.rank, red: standing(bout.red, t, over) ?? NONE, blue: standing(bout.blue, t, over) ?? NONE, better: betterRank },
    {
      icon: History,
      label: t.home.last5,
      // smaller boxes on phones, so five fit on each side
      red: <WinLoss fights={bout.red.lastFights} className="max-tablet:gap-0.5 max-tablet:[&>i]:size-4 max-tablet:[&>i]:text-[11px]" />,
      blue: <WinLoss fights={bout.blue.lastFights} className="max-tablet:gap-0.5 max-tablet:[&>i]:size-4 max-tablet:[&>i]:text-[11px]" />,
    },
  ];
  if (over && !bout.red.rank && !bout.red.champion && !bout.blue.rank && !bout.blue.champion) rows.splice(1, 1);
  if (methods) {
    for (const [icon, label, key] of [
      [Zap, t.methods.ko, "ko"],
      [Lock, t.methods.sub, "sub"],
      [Scale, t.methods.dec, "dec"],
    ] as const) {
      const red = methods.red[key];
      const blue = methods.blue[key];
      rows.push({ icon, label, red: `${red}%`, blue: `${blue}%`, better: higher(red, blue) });
    }
  }
  if (tape) {
    const extra = [
      { icon: ShieldCheck, label: t.fight.tapeRows.ufcRecord, get: (s: Side) => tape[s].ufcRecord },
      { icon: Hourglass, label: t.fight.tapeRows.age, get: (s: Side) => tape[s].age },
      { icon: Ruler, label: t.fight.tapeRows.height, get: (s: Side) => tape[s].heightCm && height(tape[s].heightCm, locale) },
      { icon: MoveHorizontal, label: t.fight.tapeRows.reach, get: (s: Side) => tape[s].reachCm && reach(tape[s].reachCm, locale) },
      {
        icon: Footprints,
        label: t.fight.tapeRows.stance,
        get: (s: Side) => tape[s].stance && (t.fight.stances[tape[s].stance] ?? tape[s].stance),
      },
    ];
    for (const { icon, label, get } of extra) {
      const red = get("red");
      const blue = get("blue");
      if (red || blue) rows.push({ icon, label, red: red ?? NONE, blue: blue ?? NONE });
    }
  }

  return (
    <div className="border border-line bg-card">
      <h3 className="px-3.5 py-2.5 font-display text-[22px] font-black uppercase italic">
        {t.fight.tape}
      </h3>
      {rows.map((row) => (
        <TapeRow key={row.label} {...row} />
      ))}
    </div>
  );
}

// Before the fight: the likeliest way it ends. After it: who won and how, and whether the model called it.
function Outcome({ bout, past }: { bout: Bout; past?: PastBout }) {
  const { t } = useLocale();
  const methods = readMethods(bout);
  const winner = past && readPastBout(past).winner;
  const right = past && pickedRight(past);
  const box = "border border-line bg-card px-[18px] py-4";
  const big = "mt-1.5 font-display text-[30px] leading-none font-black uppercase italic desk:text-[34px]";

  if (past) {
    const how = past.method === "other" ? "" : t.method[past.method];
    return (
      <div className={box}>
        <p className="kicker flex items-center gap-1.5 text-ink2">
          <Trophy size={15} aria-hidden="true" /> {t.home.result}
        </p>
        <p className={big}>
          {winner ? bout[winner].lastName : past.result === "draw" ? t.past.draw : t.past.noContest}{" "}
          {winner && how && <span className="text-blue">{how}</span>}
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink2">
          R{past.round} · {past.time}
          {right !== undefined && <RightWrong right={right} words />}
        </p>
      </div>
    );
  }
  if (!methods) return null;
  const { side, method, pct } = methods.likeliest;
  return (
    <div className={box}>
      <p className="kicker flex items-center gap-1.5 text-ink2">
        <Target size={15} aria-hidden="true" /> {t.home.likely}
      </p>
      <p className={big}>
        {bout[side].lastName} <span className="text-eye">{t.home.likelyBy(t.methods.by[method])}</span>
      </p>
      <p className="mt-2 flex flex-wrap gap-x-[18px] text-sm text-ink2">
        <span>
          <b className="font-display text-[22px] text-eye">{pct}%</b> {t.home.chance}
        </span>
        <span>
          <b className="font-display text-[22px] text-ink">{methods.decision}%</b> {t.home.judges}
        </span>
      </p>
    </div>
  );
}

// Marco's own pick, when he made one, and once it's over whether he got it right.
export function AuthorLine({ bout, past }: { bout: AnyBout; past?: PastBout }) {
  const { t } = useLocale();
  const pick = bout.authorPick;
  if (!pick) return null;
  const right = past && authorRight(past);
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span>
        {t.card.authorPick}: <b className="text-ink">{bout[pick.side].lastName}</b>{" "}
        <span className="text-ink2">· {t.card.confidence(pick.confidence)}</span>
      </span>
      {right !== undefined && <RightWrong right={right} label={right ? t.past.authorRight : t.past.authorWrong} />}
    </span>
  );
}

// Two fighters face to face: the photos, the names with VS between them, the model's and the odds' bars, then the
// tale of the tape, how it ends or ended, and the editor's note. The home page's main event, and the top of every
// fight's own page, where the names are the page's title.
export function Matchup({
  bout,
  past,
  tape,
  titleAs: Title = "h3",
  link = false,
  fantasy = false,
}: {
  bout: Bout;
  past?: PastBout; // once it's over
  tape?: Fight["tape"]; // on the fight's own page
  titleAs?: "h1" | "h3";
  link?: boolean; // to the fight's own page
  fantasy?: boolean; // never booked, so no odds row
}) {
  const { t } = useLocale();
  const { model, market } = readBout(bout);
  const winner = past && readPastBout(past).winner;
  // Like a fight that's over, only a known rank shows on a fantasy fight: some ranks there aren't known.
  const over = Boolean(past) || fantasy;
  // "Red corner · MEX · #8" over each name, mirrored for blue.
  const label = (side: Side) => {
    const fighter = bout[side];
    const facts = [fighter.country].filter(Boolean);
    const color = <span className={side === "red" ? "text-red" : "text-blue"}>{side === "red" ? t.home.redCorner : t.home.blueCorner}</span>;
    return (
      <span className={cn("kicker min-w-0", side === "blue" && "text-right")}>
        {side === "red" ? (
          <>
            {color}
            {facts.map((f) => ` · ${f}`)}
          </>
        ) : (
          <>
            {facts.map((f) => `${f} · `)}
            {color}
          </>
        )}
      </span>
    );
  };
  const name = (side: Side) => (
    <span
      className={cn("block min-w-0 font-display leading-[.85] font-black uppercase italic", side === "blue" && "text-right")}
      // Sized by the width of the names' row, so long names get smaller and both fit next to each other.
      style={{ fontSize: `clamp(22px, ${Math.min(17, 78 / bout[side].lastName.length).toFixed(2)}cqw, 78px)` }}
    >
      {/* To the fighter's page: links between pages help Google find them. */}
      <Link href={fighterHref(bout[side].name)} className="transition-colors hover:text-eye">
        {bout[side].lastName}
      </Link>
    </span>
  );

  return (
    <>
      {/* Phones: the two photos side by side, then the names and bars under them. */}
      <div className="mt-3.5 grid grid-cols-2 items-end gap-3 desk:grid-cols-[270px_minmax(0,1fr)_270px] desk:gap-[26px]">
        <Portrait bout={bout} side="red" pick={model?.side === "red" ? model.pct : undefined} won={winner ? winner === "red" : undefined} over={over} />
        <div className="order-last col-span-2 desk:order-none desk:col-span-1">
          <p className="flex justify-between gap-3 text-ink2">
            {label("red")}
            {label("blue")}
          </p>
          <Title className="@container grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-3 desk:gap-4">
            {name("red")}
            <span className="pb-1 font-display text-[40px] font-black text-ink2 italic desk:text-[54px]">VS</span>
            {name("blue")}
          </Title>
          <div className="mt-4 grid grid-cols-[70px_minmax(0,1fr)] items-center gap-x-3 gap-y-2 desk:grid-cols-[82px_minmax(0,1fr)]">
            <span className="kicker text-eye">{t.home.model}</span>
            {model ? (
              <SplitBar split={model} color="var(--eye)" ink="var(--eye-ink)" label={t.card.ourPick} />
            ) : (
              <span className="text-sm text-ink2">{t.card.noPick}</span>
            )}
            {!fantasy && (
              <>
                <span className="kicker text-blue">{t.home.odds}</span>
                {market ? (
                  <SplitBar split={market} color="var(--blue)" ink="#fff" label={t.home.favorite} />
                ) : (
                  <span className="text-sm text-ink2">{past ? t.past.noOdds : t.card.noOdds}</span>
                )}
              </>
            )}
          </div>
        </div>
        <Portrait bout={bout} side="blue" pick={model?.side === "blue" ? model.pct : undefined} won={winner ? winner === "blue" : undefined} over={over} />
      </div>

      <div className="mt-[18px] grid items-start gap-[18px] desk:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <TaleOfTape bout={bout} tape={tape} over={over} />
        <div className="flex flex-col gap-3">
          <Outcome bout={bout} past={past} />
          {bout.note && <EditorsNote note={bout.note} title={t.fight.note} id={`note-${bout.id}`} bar />}
          {bout.authorPick && (
            <p className="text-[15px]">
              <AuthorLine bout={bout} past={past} />
            </p>
          )}
          {link && (
            <Link
              href={`/fights/${bout.slug}`}
              className="inline-flex items-center gap-1.5 self-start font-ui text-[15px] font-extrabold tracking-[.06em] text-eye uppercase hover:text-ink"
            >
              {t.card.details}
              <span className="sr-only"> {t.card.of(bout.red.name, bout.blue.name)}</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
