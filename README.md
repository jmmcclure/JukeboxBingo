# Jukebox Bingo — Caller

A TV-friendly caller app for printed Jukebox Bingo cards. It plays a short clip from the **middle** of each song through Spotify, hides the title until the clip ends, tracks called songs, and checks any printed card for a bingo.

The cards and caller sheets are printed from the kit folder (`OneDrive\Documents\Jukebox Bingo`); this app only replaces the caller's job.

## Run it

- **Hosted:** https://jmmcclure.github.io/JukeboxBingo/ (GitHub Pages, deployed from `web/` on every push to `main` after `node --test` passes).
- **Local (PC testing):**

```powershell
python serve.py          # http://127.0.0.1:8888  (use 127.0.0.1, not localhost)
node --test              # logic + data tests
```

Test mode (default) runs the whole flow without audio.

**Themes:** the whole app restyles to match the genre: storybook night (Disney), honky-tonk (Country), arena stage (Rock) and disco (Pop). Each has its own jukebox cabinet, lettering, backdrop and bingo dauber. All artwork is original SVG in `web/art.js`; fonts are self-hosted with licenses in `web/fonts/LICENSES.txt`. Animations turn off when the device asks for reduced motion.

**Clip length:** Settings → *Clip length* ◀ ▶ (3, 5, 7, 10, 12, 15, 20, 25, 30, 45 or 60 seconds; default 10). Each clip starts at a random point 35–65% into the song and always fits before the end.

## Connect Spotify (one time)

Requires Spotify **Premium** for the playing account.

1. developer.spotify.com → Dashboard → Create app.
2. Redirect URIs (add both, exactly): `https://jmmcclure.github.io/JukeboxBingo/` and `http://127.0.0.1:8888/`. API: **Web API** (+ Web Playback SDK).
3. In the app: Settings → paste the **Client ID** → Connect Spotify. (No client secret is used.) Settings shows the exact redirect URI for the URL you're on.
4. Settings → Refresh speakers → pick one: *Jukebox Bingo (this screen)*, your Spotify desktop app, or **SHIELD** (open Spotify on the Shield first).
5. Turn Test mode off.

## Remote / keyboard

| Key | Action |
| --- | --- |
| Arrows | Move focus (on *Check a card*, ◀ ▶ change the card number) |
| OK / Enter | Activate the focused button (*Next song* is focused by default) |
| Back / Esc | Go back |
| Space, Play/Pause | Next song |
| R / V / C / M | Replay / Reveal / Check card / Menu |

## Updating songs or cards

Edit the kit CSVs/PDFs and the Spotify playlists, then regenerate the data:

```powershell
pip install pymupdf
python tools\build_data.py "C:\Users\jason\OneDrive\Documents\Jukebox Bingo"
node --test
```
