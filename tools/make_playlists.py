"""Create public Spotify playlists from the kit CSVs, using your own Spotify developer app.

Usage:
  python tools/make_playlists.py login  <client id>     opens Spotify in your browser; choose Agree
  python tools/make_playlists.py match  "<kit>" <name>...   find each song and save the picks for review
  python tools/make_playlists.py create "<kit>" <name>...   create the playlists from the saved picks
  python tools/make_playlists.py logout                 forget the saved sign-in

<name> is the CSV name, for example: Motown "Dad Rock"
The app needs http://127.0.0.1:8888/ as a redirect URI (stop serve.py first).
"""
import base64, csv, hashlib, http.server, json, os, re, secrets, sys, tempfile, time, unicodedata
import urllib.error, urllib.parse, urllib.request, webbrowser

REDIRECT = "http://127.0.0.1:8888/"
WORK = os.path.join(tempfile.gettempdir(), "jukebox-bingo")
TOKEN = os.path.join(WORK, "token.json")
NOT_ORIGINAL = re.compile(r"karaoke|tribute|cover|remix|instrumental|sped up|slowed|nightcore|\blive\b|acoustic|rerecorded|re-recorded|demo|radio edit|reimagined|a cappella|acapella|made famous", re.I)


def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower().replace("&", "and")
    return re.sub(r"[^a-z0-9]", "", s)


def request(method, url, token=None, form=None, body=None):
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    data = urllib.parse.urlencode(form).encode() if form else None
    if body is not None:
        data, headers["Content-Type"] = json.dumps(body).encode(), "application/json"
    for _ in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data, headers, method=method), timeout=30) as r:
                return json.loads(r.read() or "null")
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise SystemExit(f"Spotify {e.code}: {e.read().decode()[:300]}")
            time.sleep(int(e.headers.get("Retry-After", 3)) + 1)
    raise SystemExit("Spotify is rate limiting; try again later.")


def sign_in(client_id, scope):
    """Authorization Code + PKCE in the default browser; returns Spotify's token response."""
    verifier, state = secrets.token_urlsafe(64), secrets.token_urlsafe(16)
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    got = {}

    class Handler(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            q = dict(urllib.parse.parse_qsl(urllib.parse.urlparse(self.path).query))
            if q.get("state") == state:
                got.update(q)
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(b"<h1>Jukebox Bingo is connected. You can close this tab.</h1>" if got.get("code") else b"<h1>That page had expired. Please use the newest Spotify tab.</h1>")

        def log_message(self, *args):
            pass

    # Windows lets two servers share a port when reuse is on, and an old one would swallow the sign-in.
    http.server.HTTPServer.allow_reuse_address = False
    server = http.server.HTTPServer(("127.0.0.1", 8888), Handler)
    server.timeout = 5
    webbrowser.open("https://accounts.spotify.com/authorize?" + urllib.parse.urlencode({
        "client_id": client_id, "response_type": "code", "redirect_uri": REDIRECT, "state": state,
        "scope": scope, "code_challenge_method": "S256", "code_challenge": challenge}))
    print("Waiting for you to choose Agree in the browser...", flush=True)
    end = time.time() + 6 * 3600
    while not got and time.time() < end:
        server.handle_request()
    server.server_close()
    if "code" not in got:
        raise SystemExit(f"Not signed in: {got.get('error', 'timed out')}")
    return request("POST", "https://accounts.spotify.com/api/token", form={
        "grant_type": "authorization_code", "code": got["code"], "redirect_uri": REDIRECT,
        "client_id": client_id, "code_verifier": verifier})


def login(client_id, extra_scopes=""):
    t = sign_in(client_id, f"playlist-modify-public {extra_scopes}".strip())
    os.makedirs(WORK, exist_ok=True)
    with open(TOKEN, "w") as f:
        json.dump({"access_token": t["access_token"]}, f)
    print("Signed in.")


def token():
    with open(TOKEN) as f:
        return json.load(f)["access_token"]


def score(track, title, artist):
    name, names = track["name"], [norm(a["name"]) for a in track["artists"]]
    lead = norm(artist.split(",")[0])
    if not any(lead in n or n in lead for n in names) or norm(title) not in norm(name):
        return -1
    extra = norm(re.sub(r"\(.*?\)|\[.*?\]| - .*", "", name)) == norm(re.sub(r"\(.*?\)", "", title))
    album = track["album"]
    return 10 * (not NOT_ORIGINAL.search(name + " " + album["name"])) + 4 * extra + 2 * (album["album_type"] == "album") + (album["album_type"] == "single")


def match(kit, names):
    os.makedirs(WORK, exist_ok=True)
    for name in names:
        with open(os.path.join(kit, f"Jukebox Bingo - {name}.csv"), encoding="utf-8-sig") as f:
            rows = list(csv.DictReader(f))
        picks = []
        for r in rows:
            lead = r["artist"].split(",")[0]
            q = urllib.parse.urlencode({"q": f"{r['title']} {lead}", "type": "track", "limit": 10})
            found = request("GET", f"https://api.spotify.com/v1/search?{q}", token())["tracks"]["items"]
            ranked = sorted(((score(t, r["title"], r["artist"]), -i, t) for i, t in enumerate(found)), key=lambda x: x[:2], reverse=True)
            best = ranked[0] if ranked and ranked[0][0] >= 10 else None
            t = best and best[2]
            picks.append({"title": r["title"], "artist": r["artist"], "uri": t and t["uri"]})
            print(f"{'  ' if t else '!!'} {r['title']} / {r['artist']}  ->  " + (f"{t['name']} / {', '.join(a['name'] for a in t['artists'])} / {t['album']['name']} ({t['album']['release_date'][:4]}) {t['duration_ms'] // 1000}s" if t else "NOT FOUND"))
        with open(os.path.join(WORK, f"{name}.json"), "w", encoding="utf-8") as f:
            json.dump(picks, f, ensure_ascii=False, indent=1)
        print(f"== {name}: {sum(bool(p['uri']) for p in picks)} of {len(picks)}\n")


def create(names):
    for name in names:
        with open(os.path.join(WORK, f"{name}.json"), encoding="utf-8") as f:
            uris = [p["uri"] for p in json.load(f)]
        if None in uris or len(set(uris)) != len(uris):
            raise SystemExit(f"{name}: some songs are missing or repeated; fix the picks first")
        p = request("POST", "https://api.spotify.com/v1/me/playlists", token(), body={
            "name": f"Jukebox Bingo - {name}", "public": True, "description": "Songs for the Jukebox Bingo cards."})
        request("POST", f"https://api.spotify.com/v1/playlists/{p['id']}/items", token(), body={"uris": uris})
        print(f"{name}: {p['id']}  https://open.spotify.com/playlist/{p['id']}", flush=True)


if __name__ == "__main__":
    cmd, args = (sys.argv[1] if len(sys.argv) > 1 else ""), sys.argv[2:]
    if cmd == "login" and args:
        login(*args[:2])
    elif cmd == "match" and len(args) > 1:
        match(args[0], args[1:])
    elif cmd == "create" and len(args) > 1:
        create(args[1:])
    elif cmd == "logout":
        if os.path.exists(TOKEN):
            os.remove(TOKEN)
    else:
        raise SystemExit(__doc__)
