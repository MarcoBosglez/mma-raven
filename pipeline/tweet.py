"""Posts the model's picks to X (Twitter) from the site's own files. Previews by default; --send posts.

    python -m pipeline.tweet card       the next card as a thread: one post for the card, then one per fight
    python -m pipeline.tweet changes    a reply under a fight whose pick changed since the thread went up
    python -m pipeline.tweet results    one post with how the model did, once the card is scored
    add --send to really post. Without it, the posts are only printed.

Each fight's post carries that fight's picture from the site (both fighters' photos, the names and the model's
chances), so the site has to be deployed with the card before the thread goes up.

Needs four keys from the X developer console in .env (never in git): X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN,
X_ACCESS_TOKEN_SECRET. The app must have Read and Write permission, and the access token must be made after that.
These are OAuth 1.0a keys ("Consumer Keys" and "Access Token and Secret" under Keys and tokens); the OAuth 2.0
Client ID and Secret aren't used. What was posted is kept in data/cache/tweets_sent.json, so nothing goes out twice.
"""
import argparse
import json
import math
import os
import re
import sys
import unicodedata
from datetime import date
from pathlib import Path

from mma.data import market_p_red

ROOT = Path(__file__).resolve().parents[1]
PREDICTIONS = ROOT / "web" / "data" / "predictions.json"
RESULTS = ROOT / "web" / "data" / "results.json"
SENT = ROOT / "data" / "cache" / "tweets_sent.json"
SITE = os.environ.get("SITE_URL", "https://www.mmaraven.com/").rstrip("/")
POST_URL = "https://api.x.com/2/tweets"
MEDIA_URL = "https://api.x.com/2/media/upload"
KEYS = ("X_API_KEY", "X_API_SECRET", "X_ACCESS_TOKEN", "X_ACCESS_TOKEN_SECRET")
METHODS = {"ko": "KO/TKO", "sub": "submission", "dec": "decision"}
POSITIONS = ["Main event", "Co-main"]


def slug(text):
    """The site's addresses (web/src/lib/slug.ts): 'UFC 335: Oliveira vs. Lopes' -> 'ufc-335-oliveira-vs-lopes'."""
    flat = unicodedata.normalize("NFD", text).encode("ascii", "ignore").decode().lower()
    return re.sub(r"^-|-$", "", re.sub(r"[^a-z0-9]+", "-", flat))


def whole(pct):
    """Rounded like the site (JavaScript's Math.round): 52.5 -> 53."""
    return math.floor(pct + 0.5)


def short(name):
    return name.split()[-1]


def pick_of(fight):
    """(picked corner, the model's whole percent for that corner)."""
    p = fight["prediction"]
    side = p["pick"]
    red = whole(100 * p["p_red"])
    return side, red if side == "red" else 100 - red


def likeliest(fight):
    """The way the fight most likely ends, as the site shows it: 'Garcia by KO/TKO (34%)'."""
    methods = fight.get("win_methods")
    if not methods:
        return None
    side, method = max(((s, m) for s in ("red", "blue") for m in METHODS), key=lambda sm: methods[sm[0]][sm[1]])
    return f"{short(fight[side]['name'])} by {METHODS[method]} ({whole(100 * methods[side][method])}%)"


def fight_post(fight, place):
    side, pct = pick_of(fight)
    other = "blue" if side == "red" else "red"
    lines = [f"{fight[side]['name']} over {fight[other]['name']} · {pct}%"]
    where = [POSITIONS[place]] if place < len(POSITIONS) else []
    lines.append(" · ".join([*where, fight["weight_class"] + (" title fight" if fight["title_bout"] else "")]))
    if fight["prediction"].get("odds_decided"):
        lines.append("Within 3 points of 50/50, so the pick is the betting favorite.")
    if (how := likeliest(fight)):
        lines.append(f"Most likely: {how}")
    if fight["odds"]:
        red = 100 * float(market_p_red(fight["odds"]["red"], fight["odds"]["blue"]))
        fav, fav_pct = ("red", whole(red)) if red >= 50 else ("blue", 100 - whole(red))
        lines.append(f"Betting odds {'also favor' if fav == side else 'favor'} {short(fight[fav]['name'])}, {fav_pct}%")
    if (mine := fight.get("author_pick")):
        lines.append(f"My pick: {short(fight[mine['side']]['name'])} · confidence {mine['confidence']} of 5")
    lines.append(fight_url(fight))
    return "\n".join(lines)


def fight_url(fight):
    return f"{SITE}/fights/{slug(fight['red']['name'] + ' vs ' + fight['blue']['name'] + ' ' + CARD['date'])}"


def picture(fight):
    """The fight's share picture on the site (web/src/lib/preview-image.tsx)."""
    return fight_url(fight) + "/opengraph-image"


def card_posts(card):
    picked = [(i, f) for i, f in enumerate(card["fights"]) if f["prediction"]]
    d = date.fromisoformat(card["date"])
    day = f"{d:%b} {d.day}, {d.year}"
    head = (f"{card['event']} · {day}\n"
            f"My model's picks for {len(picked)} {'fight' if len(picked) == 1 else 'fights'}, main event first.\n"
            f"{SITE}")
    return head, [(f["fight_id"], fight_post(f, i), picture(f)) for i, f in picked]


def results_post(card):
    """'… : my model got 9 of 13 fights right', once results.py has scored the card. None before that."""
    events = json.loads(RESULTS.read_text(encoding="utf-8"))["events"]
    event = next((e for e in events if e["eventId"] == card["event_id"]), None)
    if not event:
        return None
    done = [b for b in event["bouts"] if b["result"] in ("red", "blue") and b["modelRed"] is not None]
    if not done:
        return None
    right = sum(b.get("oddsPick", "red" if b["modelRed"] >= 50 else "blue") == b["result"] for b in done)
    page = f"{SITE}/past/{slug(event['event'] + ' ' + event['date'][:4])}"
    return f"{event['event']} results: my model got {right} of {len(done)} fights right.\nEvery pick and result:\n{page}"


def load_sent():
    return json.loads(SENT.read_text(encoding="utf-8")) if SENT.exists() else {}


def save_sent(sent):
    SENT.parent.mkdir(parents=True, exist_ok=True)
    SENT.write_text(json.dumps(sent, indent=1), encoding="utf-8")


class Poster:
    """Posts for real with --send; otherwise prints and hands back made-up ids."""

    def __init__(self, send):
        self.send, self.count = send, 0
        if send:
            from dotenv import load_dotenv
            from requests_oauthlib import OAuth1Session
            load_dotenv(ROOT / ".env")
            missing = [k for k in KEYS if not os.environ.get(k)]
            if missing:
                sys.exit(f"Missing in .env: {', '.join(missing)}")
            self.session = OAuth1Session(*(os.environ[k] for k in KEYS))

    def upload(self, url):
        """Uploads a picture from the site to X and gives its media id, or None if the site didn't serve one."""
        import requests
        try:
            image = requests.get(url, timeout=60)
        except requests.RequestException as e:
            return print(f"No picture ({e}); posting without it.")
        if image.status_code != 200 or not image.headers.get("content-type", "").startswith("image/"):
            return print(f"No picture at {url} ({image.status_code}); posting without it.")
        answer = self.session.post(MEDIA_URL, files={"media": ("fight.png", image.content, "image/png")},
                                   data={"media_category": "tweet_image"}, timeout=60)
        if answer.status_code >= 300:
            sys.exit(f"X refused the picture for post {self.count}: {answer.status_code} {answer.text}")
        return answer.json()["data"]["id"]

    def post(self, text, reply_to=None, image=None):
        self.count += 1
        if not self.send:
            shown = f"\n[picture: {image}]" if image else ""
            print(f"--- post {self.count}{' (reply)' if reply_to else ''}, {len(text)} characters\n{text}{shown}\n")
            return f"preview-{self.count}"
        body = {"text": text, **({"reply": {"in_reply_to_tweet_id": reply_to}} if reply_to else {})}
        if image and (media := self.upload(image)):
            body["media"] = {"media_ids": [media]}
        answer = self.session.post(POST_URL, json=body, timeout=30)
        if answer.status_code >= 300:
            sys.exit(f"X refused post {self.count}: {answer.status_code} {answer.text}")
        return answer.json()["data"]["id"]


def main():
    global CARD
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("what", choices=["card", "changes", "results"])
    args.add_argument("--send", action="store_true", help="really post; without it the posts are only printed")
    a = args.parse_args()
    CARD = json.loads(PREDICTIONS.read_text(encoding="utf-8"))
    sent = load_sent()
    mine = sent.get(CARD["event_id"], {})
    poster = Poster(a.send)

    if a.what == "card":
        if mine.get("thread") and a.send:
            return print("This card's thread is already up.")
        head, fights = card_posts(CARD)
        last = poster.post(head)
        posts = {}
        for fight_id, text, image in fights:
            last = posts[fight_id] = poster.post(text, reply_to=last, image=image)
        mine = {"thread": last, "posts": posts, "picks": {f["fight_id"]: f["prediction"]["pick"]
                                                          for f in CARD["fights"] if f["prediction"]}}
    elif a.what == "changes":
        if not mine.get("posts"):
            return print("No thread for this card yet, so nothing to update.")
        for i, f in enumerate(CARD["fights"]):
            before = mine["picks"].get(f["fight_id"])
            if f["prediction"] and before and f["prediction"]["pick"] != before and f["fight_id"] in mine["posts"]:
                poster.post("Updated pick after fight-week news:\n" + fight_post(f, i), reply_to=mine["posts"][f["fight_id"]],
                            image=picture(f))
                mine["picks"][f["fight_id"]] = f["prediction"]["pick"]
    else:
        if mine.get("results") and a.send:
            return print("The results post is already up.")
        text = results_post(CARD)
        if not text:
            return print("This card isn't scored yet.")
        poster.post(text)
        mine["results"] = True

    if a.send:
        sent[CARD["event_id"]] = mine
        save_sent(sent)
    print(f"{poster.count} {'posted' if a.send else 'previewed'}")


if __name__ == "__main__":
    main()
