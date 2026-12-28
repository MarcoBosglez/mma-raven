"""Fantasy fights: matchups that were never booked, with the model's chances.

    python -m pipeline.fantasy     after the model is trained (the Monday job runs it)

Writes two files for the site, and only the chances: the model and its stats stay on this PC.
  web/data/fantasy.json        the matchups in FEATURED, each with a page like a real fight's
  web/data/fantasy-pairs.json  every active fighter, and the chance for each pair the site lets you pick:
                               same sex, at most 25 lb apart (light heavyweight vs heavyweight too).
                               pairs[i] lists [j, i's chance, the favorite's likeliest win, its chance, chance of a decision]
                               for each j after i in roster, in percent. The ending is a place in methods, plus 3
                               when it's j's.
Active: a UFC fight in the last two years. Everyone's numbers are as of today. Each chance is the average of both
corner assignments, so who's in red doesn't matter. Every fight is five rounds, at the heavier fighter's weight.
These fights never happen, so they don't count toward the model's record.
"""
import json
import time
from datetime import date, timedelta
from pathlib import Path

import joblib
import pandas as pd

from mma.history import load_fighters, load_fights
from mma.methods import METHODS
from pipeline import scrape_ufc as ufc
from pipeline.details import none_if_nan, ufc_numbers
from pipeline.last_fights import last_fights, pro_record, rank_lookup
from pipeline.photos import load_photos
from pipeline.rankings import UNKNOWN
from pipeline.train import MODEL_PATH
from pipeline.tweet import slug

ROOT = Path(__file__).resolve().parents[1]
FEATURED_PATH = ROOT / "web" / "data" / "fantasy.json"
PAIRS_PATH = ROOT / "web" / "data" / "fantasy-pairs.json"
PHOTOS_CACHE = ROOT / "data" / "cache" / "fantasy_photos.json"   # ufc.com photos of fighters no card has shown
ACTIVE_DAYS = 730
MAX_GAP = 25
ROUNDS = 5
LBS = {"Strawweight": 115, "Flyweight": 125, "Bantamweight": 135, "Featherweight": 145, "Lightweight": 155,
       "Welterweight": 170, "Middleweight": 185, "Light Heavyweight": 205, "Heavyweight": 265}

# Marco's list, 2026-12-22. The first one is the red corner on the page.
FEATURED = [
    ("54f64b5e283b0ce7", "275aca31f61ba28c"),   # Ilia Topuria vs Islam Makhachev
    ("9e8f6c728eb01124", "f166e93d04a8c274"),   # Justin Gaethje vs Diego Lopes
    ("d661ce4da776fc20", "b50a426a33da0012"),   # Petr Yan vs Sean O'Malley
    ("e5549c82bfb5582d", "399afbabc02376b5"),   # Alex Pereira vs Tom Aspinall
    ("7ee0fd831c0fe7c3", "275aca31f61ba28c"),   # Carlos Prates vs Islam Makhachev
    ("e5549c82bfb5582d", "07f72a2a7591b409"),   # Alex Pereira vs Jon Jones
    ("399afbabc02376b5", "07f72a2a7591b409"),   # Tom Aspinall vs Jon Jones
    ("17734443a833cdf7", "c2299ec916bc7c56"),   # Quillan Salkilld vs Benoit Saint Denis
    ("009341ed974bad72", "99df7d0a2a08a8a8"),   # Jiri Prochazka vs Jan Blachowicz
    ("6e743a33d56bdaa4", "65f09bacd3957381"),   # Payton Talbott vs Cory Sandhagen
    ("52ef95b5860fb28c", "76e2870ffafbe38f"),   # Jean Silva vs Movsar Evloev
    ("eae48ff31db420c2", "9e8f6c728eb01124"),   # Arman Tsarukyan vs Justin Gaethje
    ("eae48ff31db420c2", "54f64b5e283b0ce7"),   # Arman Tsarukyan vs Ilia Topuria
    ("150ff4cc642270b9", "f166e93d04a8c274"),   # Max Holloway vs Diego Lopes
    ("d1c65d2cf2925ddd", "c1085e1701b13eca"),   # Gregory Rodrigues vs Joe Pyfer
    ("d802174b0c0c1f4e", "b4b496ec2197ee3e"),   # Magomed Ankalaev vs Navajo Stirling
    ("1ebe20ebbfa15e29", "7447e9f28508106a"),   # Zhang Weili vs Mackenzie Dern
    ("787bb1f087ccff8a", "399afbabc02376b5"),   # Ciryl Gane vs Tom Aspinall
    ("955da1675ad58a50", "e5549c82bfb5582d"),   # Josh Hokit vs Alex Pereira
]


def appearances(fights):
    """One row per fighter per UFC fight: id, name, date, weight class, fight id, and whether they won."""
    sides = []
    for me, them in (("red", "blue"), ("blue", "red")):
        sides.append(pd.DataFrame({
            "id": fights[f"{me}_id"], "name": fights[me], "date": fights["date"], "weight_class": fights["weight_class"],
            "fight_id": fights["fight_id"], "title_bout": fights["title_bout"], "them": fights[f"{them}_id"],
            "won": fights["result"] == me, "lost": fights["result"] == them}))
    return pd.concat(sides).sort_values("date")


def division(weight_class):
    """("Lightweight", 155, women?) for a standard weight class, None for catchweights and the early tournaments."""
    plain = weight_class.replace("Women's ", "")
    return (plain, LBS[plain], weight_class.startswith("Women's ")) if plain in LBS else None


def fighters_now(fights):
    """{fighter id: name, the weight class of their latest standard-weight fight, its lbs, women?, last fight}."""
    out = {}
    for fid, rows in appearances(fights).groupby("id"):
        standard = rows[rows["weight_class"].map(division).notna()]
        if standard.empty:
            continue
        plain, lbs, women = division(standard.iloc[-1]["weight_class"])
        out[fid] = {"name": rows.iloc[-1]["name"], "division": plain, "lbs": lbs, "women": women, "last": rows.iloc[-1]}
    return out


def allowed(a, b):
    """Same sex, and at most MAX_GAP lb apart, except light heavyweight vs heavyweight is fine too."""
    return a["women"] == b["women"] and (abs(a["lbs"] - b["lbs"]) <= MAX_GAP or {a["lbs"], b["lbs"]} == {205, 265})


def fight_weight(a, b):
    heavier = a if a["lbs"] >= b["lbs"] else b
    return ("Women's " if heavier["women"] else "") + heavier["division"]


def chances(model, fights, bios, pairs, today):
    """{(a, b): (a's chance, {a's and b's chance of each way to win})}, the average of a in red and a in blue."""
    rows = {}     # by fight id: a featured pair can also be in the list the other way round
    for a, b, weight in pairs:
        for red, blue in ((a, b), (b, a)):
            rows[f"{red}-{blue}"] = {"fight_id": f"{red}-{blue}", "red_id": red, "blue_id": blue, "weight_class": weight,
                                     "scheduled_rounds": ROUNDS}
    out = model.predict_matchups(fights, bios, pd.DataFrame(rows.values()), today)
    found = {}
    for a, b, _ in pairs:
        if f"{a}-{b}" not in out.index or f"{b}-{a}" not in out.index:
            continue
        first, second = out.loc[f"{a}-{b}"], out.loc[f"{b}-{a}"]
        mine = {m: (first[f"red_{m}"] + second[f"blue_{m}"]) / 2 for m in METHODS}
        theirs = {m: (first[f"blue_{m}"] + second[f"red_{m}"]) / 2 for m in METHODS}
        found[(a, b)] = ((first["p_red"] + 1 - second["p_red"]) / 2, {"a": mine, "b": theirs})
    return found


def missing_photo(fid, name):
    """The photo on the fighter's own ufc.com page, looked up once and kept. 15 seconds between pages (scrape_ufc)."""
    cache = json.loads(PHOTOS_CACHE.read_text(encoding="utf-8")) if PHOTOS_CACHE.exists() else {}
    if fid not in cache:
        words = slug(name).split("-")
        found = None
        for guess in ("-".join(words), "-".join(words[1:] + words[:1])):     # "zhang-weili", then "weili-zhang"
            found = ufc.large_photo(f"/athlete/{guess}")
            if found:
                break
        cache[fid] = found
        PHOTOS_CACHE.parent.mkdir(parents=True, exist_ok=True)
        PHOTOS_CACHE.write_text(json.dumps(cache, indent=1), encoding="utf-8")
    return cache[fid]


def standing(fid, last, ranks):
    """(rank, champion) as of their last UFC fight: their rank going in, then a title won or lost that night."""
    rank = ranks.get((last["fight_id"], fid), UNKNOWN)
    rank = None if rank == UNKNOWN or pd.isna(rank) else int(rank)
    their = ranks.get((last["fight_id"], last["them"]), UNKNOWN)
    if last["title_bout"] and last["won"] and their == 0:
        return None, True
    if rank == 0:
        return (None, False) if last["lost"] else (None, True)
    return rank, False


def corner(fid, now, fights, bios, ranks, photos, today):
    """One fighter as predictions.json has them. bios: indexed by fighter id, with the fighter_id column kept."""
    seen = photos.get(fid, {})
    photo = seen.get("photo") or missing_photo(fid, now["name"])
    rank, champion = standing(fid, now["last"], ranks)
    bio = bios.loc[fid]
    return {
        "name": now["name"], "last_name": seen.get("last_name"), "fighter_id": fid,
        "country": seen.get("country"), "flag": seen.get("flag"), "photo": photo, "photo_large": None,
        "rank": rank, "champion": champion, "record": pro_record(fights, bio, today),
        "height_cm": none_if_nan(bio["height_cm"]), "reach_cm": none_if_nan(bio["reach_cm"]),
        "stance": none_if_nan(bio["stance"]), "dob": None if pd.isna(bio["dob"]) else f"{bio['dob']:%Y-%m-%d}",
        **ufc_numbers(fights, fid, today), "last_fights": last_fights(fights, ranks, bio, today),
    }


def write(path, data):
    """Write unless only `updated` changed. Returns True if it wrote."""
    if path.exists():
        old = json.loads(path.read_text(encoding="utf-8"))
        if {k: v for k, v in old.items() if k != "updated"} == data:
            return False
    path.write_text(json.dumps({"updated": f"{date.today():%Y-%m-%d}", **data}, ensure_ascii=False, separators=(",", ":"))
                    + "\n", encoding="utf-8", newline="\n")
    return True


def main():
    started = time.monotonic()

    def done(what):
        print(f"{what}: {time.monotonic() - started:.0f}s", flush=True)

    model = joblib.load(MODEL_PATH)
    if not hasattr(model, "predict_matchups"):
        return print("Fantasy fights need the private model (mma/private/model.py); nothing written.")
    today = pd.Timestamp(date.today())
    fights, bios = load_fights(), load_fighters()
    now = fighters_now(fights)
    photos = load_photos()

    active = sorted((fid for fid, f in now.items() if f["last"]["date"] >= today - timedelta(days=ACTIVE_DAYS)),
                    key=lambda fid: now[fid]["name"])
    pairs = [(a, b, fight_weight(now[a], now[b])) for i, a in enumerate(active) for b in active[i + 1:]
             if allowed(now[a], now[b])]
    for a, b in FEATURED:
        if not allowed(now[a], now[b]):
            raise ValueError(f"{now[a]['name']} vs {now[b]['name']} breaks the {MAX_GAP} lb rule")
    featured_pairs = [(a, b, fight_weight(now[a], now[b])) for a, b in FEATURED]
    done(f"{len(active)} active fighters, {len(pairs)} pairs")
    found = chances(model, fights, bios, list(dict.fromkeys(pairs + featured_pairs)), today)
    done("chances")

    # The page where you pick two: everyone active, and per fighter the opponents after them in the list.
    index = {fid: i for i, fid in enumerate(active)}
    roster = [{"id": fid, "name": now[fid]["name"], "lastName": photos.get(fid, {}).get("last_name"),
               "photo": photos.get(fid, {}).get("photo"), "country": photos.get(fid, {}).get("country"),
               "division": now[fid]["division"], "lbs": now[fid]["lbs"], "women": now[fid]["women"]} for fid in active]
    table = {}
    for a, b, _ in pairs:
        if (a, b) not in found:
            continue
        p, methods = found[(a, b)]
        favorite = "a" if p >= 0.5 else "b"          # the favorite's likeliest way to win, as on the fight pages
        likeliest = (favorite, max(METHODS, key=lambda m: methods[favorite][m]))
        code = ("a", "b").index(likeliest[0]) * len(METHODS) + list(METHODS).index(likeliest[1])
        judges = methods["a"]["dec"] + methods["b"]["dec"]
        table.setdefault(index[a], []).append(
            [index[b], round(100 * p), code, round(100 * methods[likeliest[0]][likeliest[1]]), round(100 * judges)])
    wrote_pairs = write(PAIRS_PATH, {"methods": list(METHODS), "roster": roster, "pairs": table})
    done("pairs file")
    by_id = bios.set_index("fighter_id", drop=False)

    ranks = rank_lookup(fights)
    featured = []
    for a, b, weight in featured_pairs:
        if (a, b) not in found:
            print(f"no chance for {now[a]['name']} vs {now[b]['name']}: one of them has nothing to go on")
            continue
        p, methods = found[(a, b)]
        featured.append({
            "slug": slug(f"{now[a]['name']} vs {now[b]['name']}"), "weight_class": weight, "rounds": ROUNDS,
            "p_red": round(float(p), 4),
            "win_methods": {"red": {m: round(float(v), 4) for m, v in methods["a"].items()},
                            "blue": {m: round(float(v), 4) for m, v in methods["b"].items()}},
            "red": corner(a, now[a], fights, by_id, ranks, photos, today),
            "blue": corner(b, now[b], fights, by_id, ranks, photos, today),
        })
    wrote_featured = write(FEATURED_PATH, {"fights": featured})
    print(f"{len(featured)} featured fights, {len(active)} active fighters, {sum(map(len, table.values()))} pairs; "
          f"{'written' if wrote_featured or wrote_pairs else 'nothing changed'}")


if __name__ == "__main__":
    main()
