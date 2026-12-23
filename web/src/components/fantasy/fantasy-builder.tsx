"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale } from "@/components/providers/locale-provider";
import { Avatar } from "@/components/ui/avatar";
import type { PastFighter, WeightClass, WinMethod } from "@/lib/data";
import { lastName } from "@/lib/derive";
import type { Opponent, RosterEntry as Entry } from "@/lib/fantasy-pairs";
import { cn } from "@/lib/utils";

// From pipeline/fantasy.py, served by app/fantasy-data: everyone active first, then one fighter's opponents at a time.
type Chance = { pct: number; ending: { mine: boolean; method: WinMethod; pct: number }; judges: number };
type Person = Entry & { fighter: PastFighter };
type Loaded = { methods: WinMethod[]; roster: Person[] };

const ROSTER_URL = "/fantasy-data/roster";
const SHOWN = 60; // results in a list at most

const plain = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const getJson = <T,>(url: string): Promise<T> =>
  fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))));

function load(raw: { methods: WinMethod[]; roster: Entry[] }): Loaded {
  const roster = raw.roster.map((e) => ({
    ...e,
    fighter: { name: e.name, lastName: e.lastName ?? lastName(e.name), photo: e.photo ?? undefined, country: e.country ?? undefined },
  }));
  return { methods: raw.methods, roster };
}

// The first fighter's opponents, by their place in the roster.
function toChances(rows: Opponent[], methods: WinMethod[]) {
  return new Map<number, Chance>(
    rows.map(([j, pct, code, ending, judges]) => [
      j,
      { pct, ending: { mine: code < methods.length, method: methods[code % methods.length], pct: ending }, judges },
    ]),
  );
}

// "Light Heavyweight" + women -> "light-heavyweight" or "womens-flyweight", like the site's weight classes.
const weightOf = (a: Entry, b: Entry) => {
  const heavier = a.lbs >= b.lbs ? a : b;
  return `${heavier.women ? "womens-" : ""}${heavier.division.toLowerCase().replace(/\s+/g, "-")}` as WeightClass;
};

function Picker({
  label,
  id,
  options,
  chosen,
  onChoose,
  disabled,
  hint,
  showAll,
}: {
  label: string;
  id: string;
  options: Person[];
  chosen?: Person;
  onChoose: (person: Person | null) => void;
  disabled?: boolean;
  hint?: string;
  showAll?: boolean; // list everyone before anything is typed
}) {
  const { t } = useLocale();
  const [query, setQuery] = useState("");
  const found = useMemo(() => {
    const q = plain(query.trim());
    if (!q && !showAll) return [];
    return options.filter((o) => !q || plain(o.name).includes(q));
  }, [options, query, showAll]);

  if (chosen) {
    return (
      <div className="flex items-center gap-3 border border-line bg-card p-3">
        <Avatar fighter={chosen.fighter} picked className="size-14" />
        <div className="min-w-0 flex-1">
          <p className="kicker text-ink2">{label}</p>
          <p className="truncate font-display text-[22px] leading-tight font-black uppercase italic">{chosen.name}</p>
          <p className="text-[13.5px] text-ink2">{chosen.division}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setQuery("");
            onChoose(null);
          }}
          className="border border-line px-3 py-1.5 font-ui text-[14px] font-extrabold tracking-[.06em] text-ink2 uppercase hover:text-ink"
        >
          {t.fantasy.change}
          <span className="sr-only"> {chosen.name}</span>
        </button>
      </div>
    );
  }

  return (
    <div className={cn("border border-line bg-card p-3", disabled && "opacity-60")}>
      <label htmlFor={id} className="kicker block text-ink2">
        {label}
      </label>
      <input
        id={id}
        type="search"
        autoComplete="off"
        value={query}
        disabled={disabled}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t.fantasy.placeholder}
        className="mt-2 w-full border border-line bg-bg px-3 py-2 text-base text-ink placeholder:text-ink3 focus:border-eye focus:outline-none"
      />
      {hint && <p className="mt-2 text-[13.5px] text-ink2">{hint}</p>}
      {!disabled && (query.trim() || showAll) && (
        <ul className="mt-2 max-h-72 divide-y divide-line overflow-y-auto border border-line">
          {found.length === 0 && <li className="px-3 py-2 text-[14px] text-ink2">{t.fantasy.noMatch}</li>}
          {found.slice(0, SHOWN).map((o) => (
            <li key={o.id}>
              <button
                type="button"
                onClick={() => onChoose(o)}
                className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-card2 focus-visible:bg-card2"
              >
                <Avatar fighter={o.fighter} className="size-9" />
                <span className="min-w-0 flex-1 truncate font-semibold">{o.name}</span>
                <span className="text-[13px] text-ink2">{o.division}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Pick two active fighters and see the model's chances, from numbers worked out on the author's PC.
export function FantasyBuilder() {
  const { t } = useLocale();
  const [data, setData] = useState<Loaded | "loading" | "failed">("loading");
  const [first, setFirst] = useState<number | null>(null);
  const [second, setSecond] = useState<number | null>(null);
  // The first fighter's opponents, loaded when they're picked.
  const [faced, setFaced] = useState<{ of: number; chances: Map<number, Chance> } | "failed" | null>(null);

  useEffect(() => {
    let live = true;
    getJson<{ methods: WinMethod[]; roster: Entry[] }>(ROSTER_URL)
      .then((raw) => live && setData(load(raw)))
      .catch(() => live && setData("failed"));
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (first === null || typeof data !== "object") return;
    let live = true;
    getJson<Opponent[]>(`/fantasy-data/${first}`)
      .then((rows) => live && setFaced({ of: first, chances: toChances(rows, data.methods) }))
      .catch(() => live && setFaced("failed"));
    return () => {
      live = false;
    };
  }, [first, data]);

  const roster = useMemo(() => (typeof data === "object" ? data.roster : []), [data]);
  const chances = faced && faced !== "failed" && faced.of === first ? faced.chances : undefined;
  const opponents = useMemo(
    () => [...(chances?.keys() ?? [])].map((i) => roster[i]).sort((x, y) => x.name.localeCompare(y.name)),
    [chances, roster],
  );

  if (data === "loading") return <p className="mt-4 text-ink2">{t.fantasy.loading}</p>;
  if (data === "failed" || faced === "failed") return <p className="mt-4 text-ink2">{t.fantasy.failed}</p>;

  const a = first === null ? undefined : roster[first];
  const b = second === null ? undefined : roster[second];
  const chance = second === null ? undefined : chances?.get(second);

  return (
    <div className="mt-4 grid gap-4 desk:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Picker
        label={t.fantasy.first}
        id="fantasy-first"
        options={roster}
        chosen={a}
        onChoose={(person) => {
          setFirst(person ? roster.indexOf(person) : null);
          setSecond(null);
          setFaced(null);
        }}
      />
      <Picker
        key={first ?? "none"}
        label={t.fantasy.second}
        id="fantasy-second"
        options={opponents}
        chosen={b}
        onChoose={(person) => setSecond(person ? roster.indexOf(person) : null)}
        disabled={!chances}
        hint={!a ? t.fantasy.pickFirst : chances ? t.fantasy.opponents(opponents.length) : t.fantasy.loading}
        showAll={Boolean(chances)}
      />
      {a && b && (
        <section aria-live="polite" className="border border-l-[6px] border-line border-l-eye bg-card px-5 py-[18px] desk:col-span-2">
          <p className="kicker text-ink2">
            {t.weight[weightOf(a, b)]} · {t.card.rounds(5)}
          </p>
          {chance ? (
            <>
              <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 font-display text-[28px] font-black italic">
                <span className={chance.pct >= 50 ? "text-eye" : "text-ink2"}>{chance.pct}%</span>
                <div className="flex h-5 -skew-x-12 gap-1" aria-hidden="true">
                  <div className={cn("bg-eye", chance.pct < 50 && "opacity-30")} style={{ width: `${chance.pct}%` }} />
                  <div className={cn("flex-1 bg-eye", chance.pct >= 50 && "opacity-30")} />
                </div>
                <span className={chance.pct < 50 ? "text-eye" : "text-ink2"}>{100 - chance.pct}%</span>
              </div>
              <div className="mt-1 flex justify-between gap-3 font-semibold">
                <span>{a.fighter.lastName}</span>
                <span className="text-right">{b.fighter.lastName}</span>
              </div>
              <p className="mt-3 text-[15.5px] leading-relaxed">
                {chance.pct >= 50
                  ? t.fight.chance(a.name, b.name, chance.pct)
                  : t.fight.chance(b.name, a.name, 100 - chance.pct)}{" "}
                {t.fight.ending(
                  (chance.ending.mine ? a : b).fighter.lastName,
                  t.methods.by[chance.ending.method],
                  chance.ending.pct,
                  chance.judges,
                )}
              </p>
            </>
          ) : (
            <p className="mt-2 text-ink2">{t.fantasy.noChance}</p>
          )}
        </section>
      )}
    </div>
  );
}
