// Server only. web/data/fantasy-pairs.json (pipeline/fantasy.py) holds each pair once, under the fighter who comes
// first in the roster. The picker gets the roster, then one fighter's opponents at a time, from both directions.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { WinMethod } from "@/lib/data";

export type RosterEntry = {
  id: string;
  name: string;
  lastName: string | null;
  photo: string | null;
  country: string | null;
  division: string;
  lbs: number;
  women: boolean;
};
// [opponent's place in the roster, this fighter's chance, the favorite's likeliest win (0-2: theirs, 3-5: the opponent's,
// in the order of `methods`), its chance, chance of a decision], all in percent.
export type Opponent = [number, number, number, number, number];
type Raw = { updated: string; methods: WinMethod[]; roster: RosterEntry[]; pairs: Record<string, Opponent[]> };

let cache: { raw: Raw; opponents: Opponent[][] } | undefined;

function load() {
  if (cache) return cache;
  const raw: Raw = JSON.parse(readFileSync(join(process.cwd(), "data", "fantasy-pairs.json"), "utf-8"));
  const n = raw.methods.length;
  const opponents: Opponent[][] = raw.roster.map(() => []);
  for (const [first, rows] of Object.entries(raw.pairs)) {
    const i = Number(first);
    for (const [j, pct, code, ending, judges] of rows) {
      opponents[i].push([j, pct, code, ending, judges]);
      opponents[j].push([i, 100 - pct, (code + n) % (2 * n), ending, judges]);
    }
  }
  cache = { raw, opponents };
  return cache;
}

export const fantasyRoster = () => ({ methods: load().raw.methods, roster: load().raw.roster });
export const fantasyOpponents = (i: number) => load().opponents[i];
