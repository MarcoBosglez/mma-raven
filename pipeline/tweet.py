"""Posts the model's picks to X (Twitter) from the site's own files. Previews by default; --send posts.

    python -m pipeline.tweet card       the next card as a thread: one post for the card, then one per fight
    python -m pipeline.tweet changes    a reply under a fight whose pick changed since the thread went up
    python -m pipeline.tweet results    one post with how the model did, once the card is scored
    python -m pipeline.tweet authorize  once: approve the bot in the browser, signed in to the bot's X account
    python -m pipeline.tweet login      only signs in to X, to check the keys in .env; posts nothing
    add --send to really post. Without it, the posts are only printed.

Each fight's post carries that fight's picture from the site (both fighters' photos, the names and the model's
chances), so the site has to be deployed with the card before the thread goes up.

Signs in with OAuth 2.0 (apps made since December 2026 can't use OAuth 1.0a). Needs X_CLIENT_ID and X_CLIENT_SECRET
from the X developer console (Keys and Tokens, OAuth 2.0 keys) in .env, never in git. Then run `authorize` once: it
opens X in the browser, you approve, and it keeps a refresh token with the scopes posting needs. (The console's own
Access Token button makes one without tweet.write.) The app's callback URI must include CALLBACK below. X hands out a
new refresh token every time one is used and the old one stops working, so the current one lives in
data/cache/x_token.json. A refresh token put in .env as X_REFRESH_TOKEN is used instead, once.
What was posted is kept in data/cache/tweets_sent.json, so nothing goes out twice.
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
TOKEN_URL = "https://api.x.com/2/oauth2/token"
TOKEN = ROOT / "data" / "cache" / "x_token.json"
AUTHORIZE_URL = "https://x.com/i/oauth2/authorize"
CALLBACK = "http://127.0.0.1:8765/callback"
SCOPES = "tweet.read tweet.write users.read media.write offline.access"
KEYS = ("X_CLIENT_ID", "X_CLIENT_SECRET")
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
    """(picked corner, the model's whole percent for that corner). 50 when the odds decided a coin flip, as on the site."""
    p = fight["prediction"]
    side = p["pick"]
    if p.get("odds_decided"):
        return side, 50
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


def keep_token(token, from_env=None):
    TOKEN.parent.mkdir(parents=True, exist_ok=True)
    TOKEN.write_text(json.dumps({"refresh_token": token["refresh_token"], "from_env": from_env}), encoding="utf-8")


def authorize():
    """OAuth 2.0 with PKCE: opens X's approval page, catches the answer on CALLBACK and keeps the refresh token."""
    import base64
    import hashlib
    import secrets
    import webbrowser
    from http.server import BaseHTTPRequestHandler, HTTPServer
    from urllib.parse import parse_qs, urlencode, urlparse

    import requests
    from dotenv import load_dotenv
    load_dotenv(ROOT / ".env")
    missing = [k for k in KEYS if not os.environ.get(k)]
    if missing:
        sys.exit(f"Missing in .env: {', '.join(missing)}")
    client = os.environ["X_CLIENT_ID"]
    verifier = secrets.token_urlsafe(64)
    state = secrets.token_urlsafe(16)
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    url = AUTHORIZE_URL + "?" + urlencode({
        "response_type": "code", "client_id": client, "redirect_uri": CALLBACK, "scope": SCOPES,
        "state": state, "code_challenge": challenge, "code_challenge_method": "S256"})
    got = {}

    class Answer(BaseHTTPRequestHandler):
        def do_GET(self):
            query = parse_qs(urlparse(self.path).query)
            if urlparse(self.path).path == "/callback":
                got.update({k: v[0] for k, v in query.items()})
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.end_headers()
            self.wfile.write("Done. You can close this tab and go back to the terminal.".encode())

        def log_message(self, *args):
            pass

    server = HTTPServer(("127.0.0.1", 8765), Answer)
    print("Opening X in the browser. Sign in as the bot's account and approve. If nothing opens, go to:\n" + url)
    webbrowser.open(url)
    while not got:
        server.handle_request()
    server.server_close()
    if got.get("state") != state:
        sys.exit("The answer from X didn't match this request; run authorize again.")
    if "code" not in got:
        sys.exit(f"X didn't approve: {got.get('error', 'no code')} {got.get('error_description', '')}")
    answer = requests.post(TOKEN_URL, auth=(client, os.environ["X_CLIENT_SECRET"]), timeout=30, data={
        "grant_type": "authorization_code", "code": got["code"], "redirect_uri": CALLBACK,
        "code_verifier": verifier, "client_id": client})
    if answer.status_code >= 300:
        sys.exit(f"X refused the sign-in: {answer.status_code} {answer.text}")
    token = answer.json()
    pasted = os.environ.get("X_REFRESH_TOKEN", "").strip()
    # A token already in .env counts as used, so it doesn't replace this one.
    keep_token(token, hashlib.sha256(pasted.encode()).hexdigest() if pasted else None)
    print(f"Signed in. Scopes: {token.get('scope', '')}")
    if pasted:
        print("You can delete the X_REFRESH_TOKEN line from .env now.")


class Poster:
    """Posts for real with --send; otherwise prints and hands back made-up ids."""

    def __init__(self, send):
        self.send, self.count, self.pictures = send, 0, True
        if send:
            import requests
            from dotenv import load_dotenv
            load_dotenv(ROOT / ".env")
            missing = [k for k in KEYS if not os.environ.get(k)]
            if missing:
                sys.exit(f"Missing in .env: {', '.join(missing)}")
            self.session = requests.Session()
            self.session.headers["Authorization"] = f"Bearer {self.sign_in()}"

    def sign_in(self):
        """Trades the refresh token for a two-hour access token, and keeps the new refresh token X sends back."""
        import requests
        import hashlib
        kept = json.loads(TOKEN.read_text(encoding="utf-8")) if TOKEN.exists() else {}
        pasted = os.environ.get("X_REFRESH_TOKEN", "").strip()
        mark = hashlib.sha256(pasted.encode()).hexdigest() if pasted else None
        # A refresh token newly pasted in .env wins over the kept one; after its first use the kept one takes over.
        saved = None if pasted and kept.get("from_env") != mark else kept.get("refresh_token")
        refresh = saved or pasted
        if not refresh:
            sys.exit("No X sign-in yet: run  python -m pipeline.tweet authorize")
        answer = requests.post(TOKEN_URL, auth=(os.environ["X_CLIENT_ID"], os.environ["X_CLIENT_SECRET"]), timeout=30,
                               data={"grant_type": "refresh_token", "refresh_token": refresh,
                                     "client_id": os.environ["X_CLIENT_ID"]})
        if answer.status_code >= 300:
            hint = (" The saved token in data/cache/x_token.json may be old: delete that file and put a newly generated"
                    " refresh token in .env." if saved else " Generate a new one in the developer console.")
            sys.exit(f"X refused the refresh token: {answer.status_code} {answer.text}.{hint}")
        token = answer.json()
        TOKEN.parent.mkdir(parents=True, exist_ok=True)
        keep_token(token, kept.get("from_env") if saved else mark)
        self.scopes = scopes = token.get("scope", "").split()
        if "tweet.write" not in scopes:
            sys.exit(f"This token can't post (its scopes: {' '.join(scopes)}). Check the app has Read and write "
                     "permission, then generate the token again.")
        if not {"media", "media.write"} & set(scopes):  # asked for as media.write, granted as media
            self.pictures = False
            print("This token can't upload pictures (no media scope), so the posts go without them.")
        return token["access_token"]

    def upload(self, url):
        """Uploads a picture from the site to X and gives its media id, or None if the site didn't serve one."""
        import requests
        if not self.pictures:
            return None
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
    args.add_argument("what", choices=["card", "changes", "results", "login", "authorize"])
    args.add_argument("--send", action="store_true", help="really post; without it the posts are only printed")
    a = args.parse_args()
    if a.what == "authorize":
        return authorize()
    if a.what == "login":
        poster = Poster(True)
        return print(f"Signed in to X. Scopes: {' '.join(poster.scopes)}. Pictures: {'yes' if poster.pictures else 'no'}.")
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
