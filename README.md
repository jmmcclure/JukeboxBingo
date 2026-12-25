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

**Themes:** the whole app restyles to match the genre: storybook night (Disney), honky-tonk (Country), arena stage (Rock), disco (Pop), and one each for Motown, '90s Hip Hop, Dad Rock, Metal and 2000s Hits. Each has its own jukebox cabinet, lettering, backdrop and bingo dauber. All artwork is original SVG in `web/art.js`; fonts are self-hosted with licenses in `web/fonts/LICENSES.txt`. Animations turn off when the device asks for reduced motion.

**Clip length:** Settings → *Clip length* ◀ ▶ (3, 5, 7, 10, 12, 15, 20, 25, 30, 45 or 60 seconds; default 10). Each clip starts at a random point 35–65% into the song and always fits before the end.

## Shield app

`android/` is a small Android TV app that shows the hosted game full screen and works with the regular remote, so web updates need no reinstall. It needs the Android SDK and a JDK, but not Gradle.

```powershell
.\android\build.ps1 -Install <shield-ip>:5555 -Adb <path to adb.exe>
```

The app has its own sign-in and settings, separate from any browser on the Shield. To sign it in from the PC, wake the Shield, open Jukebox Bingo on it, and run:

```powershell
python tools\pair_tv.py <client id> <shield-ip>:5555 <path to adb.exe>   # needs: pip install websocket-client
```

**Sound:** songs play through the Shield's own Spotify app, so they come out of whatever the Shield is connected to. The game starts Spotify in the background. Spotify for Android TV must be installed and set to the same account as the game; if someone switched its profile, use Settings → *Open Spotify* to switch it back. (Spotify refuses to license songs to the app's built-in web player.)

## Connect Spotify (one time)

Requires Spotify **Premium** for the playing account.

1. developer.spotify.com → Dashboard → Create app.
2. Redirect URIs (add both, exactly): `https://jmmcclure.github.io/JukeboxBingo/` and `http://127.0.0.1:8888/`. API: **Web API** (+ Web Playback SDK).
3. In the app: Settings → paste the **Client ID** → Connect Spotify. (No client secret is used.) Settings shows the exact redirect URI for the URL you're on.
4. The Shield app always plays on the Shield and has no speaker choice. In a browser, *Jukebox Bingo (this screen)* is the default; Settings → Refresh speakers lists the others.
5. Turn Test mode off.

## Remote / keyboard

| Key | Action |
| --- | --- |
| Arrows | Move focus (on *Check a card*, ◀ ▶ change the card number) |
| OK / Enter | Activate the focused button (*Next song* is focused by default) |
| Back / Esc | Go back |
| Space, Play/Pause | Next song |
| R / V / C / M | Replay / Reveal / Check card / Menu |

## Print the cards

`tools/make_cards.py` prints 12 full-page jukebox cards per genre (US Letter, one card per sheet) from `web/data.js`, using the app's artwork, then checks every square of every PDF against the data.

```powershell
pip install pymupdf playwright
playwright install chromium
python tools\make_cards.py "C:\Users\jason\OneDrive\Documents\Jukebox Bingo"
```

The layout is `tools/print/cards.html`.

## Updating songs

To create playlists from new kit CSVs, see `python tools\make_playlists.py` (sign in, match, review, create). Then add the playlist ids to `GENRES` in `tools/build_data.py`.

Edit the kit CSVs and the Spotify playlists, then refresh the data. Card grids are kept, so printed cards stay valid; the script stops if a card uses a song that is no longer in the CSV.

```powershell
python tools\build_data.py "C:\Users\jason\OneDrive\Documents\Jukebox Bingo"
node --test
```
