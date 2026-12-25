(() => {
  const DATA = window.BINGO_DATA;
  const Lib = window.BingoLib;
  const Sp = window.Spotify_;
  const Art = window.BingoArt;
  const TV = window.JukeboxTV; // added by the Shield app
  const store = Sp.store;
  const $app = document.getElementById("app");
  const $party = document.getElementById("party");
  document.getElementById("backdrop").innerHTML = Art.backdrop();

  const settings = Object.assign(
    { clip: 10, autoReveal: true, testMode: true, deviceId: "", deviceName: "" },
    JSON.parse(store.get("settings") || "{}"),
  );
  const saveSettings = () => store.set("settings", JSON.stringify(settings));

  const S = {
    screen: "home", genre: null, game: null,
    phase: "ready", // ready | loading | playing | done | error
    endAt: 0, checkCard: 1, menuConfirm: false,
    devices: [], localDevice: "", account: "",
  };
  let playSeq = 0;
  let timer = null;

  // ---------- game state ----------
  const gameKey = (g) => "game." + g.id;
  function loadGame(g) {
    const saved = JSON.parse(store.get(gameKey(g)) || "null");
    return saved && saved.order && saved.order.length === g.songs.length ? saved : newGame(g);
  }
  function newGame(g) {
    const game = { order: Lib.shuffle(g.songs.length), pos: -1, starts: {}, revealed: false };
    store.set(gameKey(g), JSON.stringify(game));
    return game;
  }
  const saveGame = () => store.set(gameKey(S.genre), JSON.stringify(S.game));
  const calledSet = () => new Set(S.game.order.slice(0, S.game.pos + 1));
  const currentIdx = () => (S.game.pos >= 0 ? S.game.order[S.game.pos] : null);
  const progressOf = (g) => {
    const saved = JSON.parse(store.get(gameKey(g)) || "null");
    return saved ? saved.pos + 1 : 0;
  };

  // ---------- playback ----------
  const speaker = () => Lib.pickSpeaker(S.devices, { savedId: settings.deviceId, localId: S.localDevice, tvName: TV && TV.name() });

  async function resolveDevice() {
    if (settings.testMode) return null;
    S.devices = await Sp.devices();
    if (TV && !speaker()) {
      TV.startSpotify();
      for (let i = 0; i < 15 && !speaker(); i++) {
        await new Promise((r) => setTimeout(r, 1000));
        S.devices = await Sp.devices();
      }
    }
    if (speaker()) return speaker().id;
    throw new Error(TV
      ? `The Shield's Spotify isn't ready. Go to Menu, Settings, Open Spotify and choose ${S.account || "the game's account"}. Then come back and press Replay.`
      : "No Spotify speaker found. Pick one in Settings.");
  }

  async function playClip() {
    const idx = currentIdx();
    if (idx === null) return;
    const song = S.genre.songs[idx];
    const clipMs = settings.clip * 1000;
    const start = S.game.starts[idx];
    if (start == null || start + clipMs > song.ms) { S.game.starts[idx] = Lib.clipStart(song.ms, clipMs); saveGame(); }
    const seq = ++playSeq;
    clearTimeout(timer);
    S.phase = "loading"; render();
    try {
      Sp.activateLocal();
      const device = await resolveDevice();
      if (seq !== playSeq) return;
      if (device) {
        S.playingDevice = device;
        await Sp.play(device, song.uri, S.game.starts[idx]);
        // Stopped while the song was loading: silence it, unless another clip has taken over.
        if (seq !== playSeq) { if (S.phase === "done") Sp.pause(device); return; }
        await Sp.waitUntilPlaying(device, song.uri, S.game.starts[idx]);
      }
    } catch (e) {
      if (seq !== playSeq) return;
      if (S.playingDevice) Sp.pause(S.playingDevice);
      S.playingDevice = null;
      S.phase = "error"; render(); toast(e.message, TV ? 12000 : 6000);
      return;
    }
    if (seq !== playSeq) return;
    S.phase = "playing"; S.endAt = Date.now() + clipMs;
    render(); tick(seq);
  }

  function tick(seq) {
    if (seq !== playSeq) return;
    const left = Math.max(0, S.endAt - Date.now());
    const count = document.getElementById("count");
    const ring = document.getElementById("ring");
    if (count) count.textContent = Math.ceil(left / 1000);
    if (ring) ring.style.strokeDashoffset = String(100 - (left / (settings.clip * 1000)) * 100);
    if (left <= 0) return endClip();
    timer = setTimeout(() => tick(seq), 100);
  }

  function endClip() {
    clearTimeout(timer);
    playSeq++;
    if (S.playingDevice) Sp.pause(S.playingDevice);
    S.playingDevice = null;
    S.phase = "done";
    if (settings.autoReveal) S.game.revealed = true;
    saveGame(); render();
  }

  function next() {
    if (S.phase === "playing" || S.phase === "loading") endClip();
    if (S.game.pos + 1 >= S.game.order.length) return toast("Every song has been called.");
    S.game.pos++; S.game.revealed = false; saveGame();
    playClip();
  }

  // ---------- actions ----------
  const actions = {
    genre: (el) => { S.genre = DATA.find((g) => g.id === el.dataset.id); S.game = loadGame(S.genre); S.phase = "ready"; go("caller"); },
    next,
    replay: () => (currentIdx() === null ? toast("Press Next song to start.") : playClip()),
    reveal: () => { if (currentIdx() !== null) { S.game.revealed = !S.game.revealed; saveGame(); render(); } },
    stop: () => endClip(),
    check: () => go("check"),
    menu: () => { S.menuConfirm = false; go("menu"); },
    home: () => { stopIfPlaying(); go("home"); },
    settings: () => { stopIfPlaying(); go("settings"); },
    back: () => back(),
    newgame: () => {
      if (!S.menuConfirm) { S.menuConfirm = true; render(); return; }
      S.game = newGame(S.genre); S.phase = "ready"; go("caller", "next"); toast("New game: songs reshuffled.");
    },
    clip: (el) => { cycleClip(el.dataset.dir === "-" ? -1 : 1); },
    autoReveal: () => { settings.autoReveal = !settings.autoReveal; saveSettings(); render(); },
    testMode: () => {
      if (settings.testMode && !Sp.signedIn()) return toast("Connect Spotify first, or keep test mode on.");
      settings.testMode = !settings.testMode; saveSettings(); render();
    },
    connect: async () => {
      const input = document.getElementById("clientId");
      if (input) store.set("clientId", input.value.trim() || null);
      try { await Sp.login(); } catch (e) { toast(e.message); }
    },
    signout: () => { Sp.signOut(); settings.testMode = true; saveSettings(); S.account = ""; render(); },
    devices: async () => {
      try { S.devices = await Sp.devices(); render(); if (!S.devices.length) toast("No speakers yet. Open Spotify on the Shield, then refresh."); }
      catch (e) { toast(e.message); }
    },
    openSpotify: () => TV.openSpotify(),
    device: (el) => { settings.deviceId = el.dataset.id; settings.deviceName = el.dataset.name; saveSettings(); render(); },
    card: (el) => adjustCard(el.dataset.dir === "-" ? -1 : 1),
  };

  function cycleClip(d) {
    settings.clip = Lib.stepClip(settings.clip, d);
    saveSettings(); render();
  }
  function adjustCard(d) {
    const n = S.genre.cards.length;
    S.checkCard = ((S.checkCard - 1 + d + n) % n) + 1;
    render(); celebrate();
  }
  function celebrate() {
    const won = S.screen === "check" && Lib.bingoLines(S.genre.cards[S.checkCard - 1], calledSet()).length;
    $party.innerHTML = won ? Art.celebration(S.genre.id) : "";
  }
  function stopIfPlaying() { if (S.phase === "playing" || S.phase === "loading") endClip(); }
  function go(screen, focus) { S.screen = screen; render(focus || null, true); celebrate(); }
  function back() {
    const up = { caller: "home", check: "caller", menu: "caller", settings: S.genre ? "caller" : "home" }[S.screen];
    if (up === "home") stopIfPlaying();
    if (up) go(up);
    return !!up;
  }
  // Called by the Android TV app: Back returns false on the home screen, where it should leave the app.
  window.jukeboxBack = back;
  window.jukeboxStop = stopIfPlaying;

  // ---------- rendering ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const btn = (act, label, extra = "", icon = "") => `<button class="btn" data-nav data-act="${act}" ${extra}>${icon ? Art.icon(icon) : ""}<span>${label}</span></button>`;
  const stepper = (act, dir, label) => `<button class="stepper" data-nav data-act="${act}" data-dir="${dir}" aria-label="${label}">${Art.icon(dir === "-" ? "prev" : "next")}</button>`;
  const modeBadge = () => settings.testMode
    ? `<span class="badge warn">Test mode · no audio</span>`
    : `<span class="badge ok">Spotify · ${esc(settings.deviceName || "auto speaker")}</span>`;
  const wordmark = () => `<div class="wordmark"><span class="script">Jukebox</span>${Art.bingoBalls()}</div>`;
  const topBar = (lead, title, right = "") => `<header class="top">${lead}<div class="titles">${title}</div>
    <div class="top-right">${wordmark()}${right || modeBadge()}</div></header>`;

  function viewHome() {
    const at = Math.max(0, DATA.findIndex((g) => g.id === document.body.dataset.theme));
    const tiles = DATA.map((g, i) => {
      const n = progressOf(g);
      const meta = n ? `${n} of ${g.songs.length} called` : `${g.songs.length} songs · ${g.cards.length} cards`;
      return `<button class="tile" data-nav data-act="genre" data-id="${g.id}" data-theme="${g.id}" aria-label="${esc(g.name)}, ${meta}" ${i === at ? "data-primary" : ""}>${Art.cabinet(g.id, esc(g.name), meta)}</button>`;
    }).join("");
    return `<header class="marquee">${wordmark()}<h1>Pick your jukebox</h1>${modeBadge()}</header>
      <section class="tiles" style="--at:${at}">${tiles}</section>
      <footer class="bar">${btn("settings", "Settings", "", "gear")}<span class="hint">Arrows move · OK selects · Back returns</span></footer>`;
  }

  function viewCaller() {
    const g = S.genre, game = S.game, idx = currentIdx();
    const song = idx === null ? null : g.songs[idx];
    const n = game.pos + 1;
    let line, hub = Art.emblem(g.id);
    if (!song) {
      line = `<div class="prompt">Drop the needle</div><p class="sub">Press <b>OK</b> to play the first song</p>`;
    } else if (S.phase === "loading") {
      line = `<div class="prompt">Cueing song ${n}</div><p class="sub">Daubers ready…</p>`;
    } else if (S.phase === "playing") {
      hub = `<div id="count" class="count">${settings.clip}</div>`;
      line = `<div class="prompt">Name that tune!</div><div class="eq" aria-hidden="true">${"<i></i>".repeat(14)}</div>`;
    } else if (game.revealed) {
      line = `<div class="reveal"><div class="song-title" id="songTitle">${esc(song.title).replace("fragilistic", "fragilistic&shy;")}</div><div class="song-sub">${esc(song.sub)}</div></div>`;
    } else {
      line = `<div class="prompt">What was it?</div><p class="sub">Press <b>Reveal</b> to show the title</p>`;
    }
    const called = game.order.slice(0, n).map((i, k) => ({ i, k })).reverse()
      .map(({ i, k }) => {
        const hide = i === idx && !game.revealed;
        return `<li class="${i === idx ? "now" : ""}">${Art.ball(k + 1)}<span class="slip"><span class="t ${g.songs[i].title.length > 30 ? "long" : ""}">${hide ? "? ? ?" : esc(g.songs[i].title)}</span><span class="s">${hide ? "Now playing" : esc(g.songs[i].sub)}</span></span></li>`;
      }).join("");
    const playing = S.phase === "playing" || S.phase === "loading";
    return `${topBar(Art.ball(song ? n : "★", "big"), `<h1 class="neon">${esc(g.name)}</h1><p>${song ? `Song ${n} of ${g.songs.length}` : `${g.songs.length} songs loaded`}</p>`)}
      <section class="caller">
        <div class="stage ${S.phase}">${Art.stage(g.id)}
          <div class="turntable">${Art.record(g.id)}
            <svg class="ring" viewBox="0 0 36 36" aria-hidden="true"><circle class="ring-bg" cx="18" cy="18" r="17"/>${S.phase === "playing" ? `<circle id="ring" class="ring-fg" cx="18" cy="18" r="17" pathLength="100"/>` : ""}</svg>
            <svg class="arm" viewBox="0 0 120 400" aria-hidden="true"><circle cx="80" cy="50" r="38"/><path d="M80 14 V210 L48 300"/><rect x="26" y="290" width="34" height="62" rx="7" transform="rotate(18 43 320)"/></svg>
            <div class="hub">${hub}</div></div>
          <div class="line">${line}</div></div>
        <aside class="called"><h2>Now called <span>${n}</span></h2><ol>${called || `<li class="empty">Songs show up here as they're called</li>`}</ol></aside>
      </section>
      <footer class="bar">
        ${btn("next", "Next song", "data-primary", "play")}
        ${playing ? btn("stop", "Stop", "", "stop") : btn("replay", "Replay", "", "replay")}
        ${btn("reveal", game.revealed ? "Hide" : "Reveal", "", "eye")}
        ${btn("check", "Check a card", "", "check")}
        ${btn("menu", "Menu", "", "menu")}
      </footer>`;
  }

  function viewCheck() {
    const g = S.genre, card = g.cards[S.checkCard - 1], called = calledSet();
    const lines = Lib.bingoLines(card, called);
    const win = new Set(lines.flat());
    const cells = card.map((si, i) => {
      const cls = `cell ${si === null || called.has(si) ? "hit" : ""} ${win.has(i) ? "win" : ""}`;
      const daub = `<i class="daub" style="--turn:${(i * 37) % 40 - 20}deg"></i>`;
      if (si === null) return `<div class="${cls} free">${daub}<b>FREE</b></div>`;
      const s = g.songs[si];
      return `<div class="${cls}">${daub}<b>${esc(s.title)}</b><small>${esc(s.sub)}</small></div>`;
    }).join("");
    const result = lines.length
      ? `<div class="verdict yes">BINGO! ${lines.map(Lib.describeLine).join(" · ")}</div>`
      : `<div class="verdict no">No bingo yet · ${card.filter((s) => s === null || called.has(s)).length} of 25 marked</div>`;
    return `${topBar(`<div class="picker">${stepper("card", "-", "Previous card")}${Art.ball(S.checkCard, "big")}${stepper("card", "+", "Next card")}</div>`,
        `<h1 class="neon">Card ${S.checkCard}</h1><p>${esc(g.name)}</p>`, result)}
      <section class="grid">${[..."BINGO"].map((c, i) => `<div class="hdr">${Art.ball(c, "b" + i)}</div>`).join("")}${cells}</section>
      <footer class="bar">${btn("back", "Back to calling", "", "back")}<span class="hint">◀ ▶ change card · daubed squares have been called</span></footer>`;
  }

  function viewMenu() {
    const g = S.genre, n = S.game.pos + 1;
    return `${topBar(Art.emblem(g.id, "lead"), `<h1 class="neon">Menu</h1><p>${esc(g.name)}</p>`)}
      <section class="menu"><div class="keys">
        ${btn("back", "Keep calling", "", "back")}
        ${btn("newgame", S.menuConfirm ? "Press again to reshuffle" : "New game", S.menuConfirm ? "data-danger" : "", "replay")}
        ${btn("home", "Change genre", "", "note")}
        ${btn("settings", "Settings", "", "gear")}
      </div>${Art.cabinet(g.id, esc(g.name), `${n} of ${g.songs.length} called`)}</section>`;
  }

  function viewSettings() {
    const signedIn = Sp.signedIn();
    const devs = S.devices.map((d) => `<button class="chip ${d === speaker() ? "on" : ""}" data-nav data-act="device" data-id="${esc(d.id)}" data-name="${esc(d.name)}">${esc(d.name)}${d.is_active ? " ●" : ""}</button>`).join("");
    return `${topBar("", `<h1 class="neon">Settings</h1>`)}
      <section class="settings">
        <div class="row"><label>Clip length</label>
          <div class="ctl">${stepper("clip", "-", "Shorter clip")}<span class="val">${settings.clip} seconds</span>${stepper("clip", "+", "Longer clip")}</div></div>
        <div class="row"><label>Reveal title when clip ends</label>
          <div class="ctl">${btn("autoReveal", settings.autoReveal ? "On" : "Off")}</div></div>
        <div class="row"><label>Spotify</label>
          <div class="ctl">${signedIn
            ? `<span class="val">${esc(S.account || "Connected")}</span>${btn("signout", "Sign out")}`
            : `<input id="clientId" data-nav placeholder="Spotify Client ID" value="${esc(Sp.clientId())}" spellcheck="false">${btn("connect", "Connect Spotify")}`}</div></div>
        <div class="row"><label>Test mode (no audio)</label>
          <div class="ctl">${btn("testMode", settings.testMode ? "On" : "Off")}</div></div>
        ${signedIn ? `<div class="row"><label>Speaker</label><div class="ctl wrap">${TV
          ? `<span class="val">This Shield</span>${btn("openSpotify", "Open Spotify", "", "note")}`
          : `${devs || `<span class="val dim">Press refresh</span>`}${btn("devices", "Refresh speakers", "", "replay")}`}</div></div>` : ""}
        <p class="note">Redirect URI for your Spotify app: <code>${esc(Sp.redirectUri())}</code></p>
      </section>
      <footer class="bar">${btn("back", "Back", "", "back")}</footer>`;
  }

  const VIEWS = { home: viewHome, caller: viewCaller, check: viewCheck, menu: viewMenu, settings: viewSettings };

  function fitTitle() {
    const el = document.getElementById("songTitle");
    if (!el) return;
    for (let size = 4.6; size > 1.6; size -= 0.2) {
      el.style.fontSize = size + "rem";
      if (el.scrollWidth <= el.clientWidth && el.offsetHeight <= el.closest(".line").clientHeight * 0.72) break;
    }
  }

  let shown = {};
  function render(focusAct, fresh) {
    const active = document.activeElement;
    const keep = !fresh && active && active.dataset ? { act: active.dataset.act, id: active.dataset.id, dir: active.dataset.dir } : null;
    // Entrance animations only run when that part of the screen actually changed.
    const now = { screen: S.screen, song: S.game && S.game.pos, phase: S.phase + (S.game && S.game.revealed), card: S.checkCard };
    const changed = Object.keys(now).filter((k) => shown[k] !== now[k]).map((k) => "new-" + k);
    shown = now;
    $app.className = ["screen-" + S.screen, ...changed].join(" ");
    // Keeps looping animations in step when a re-render replaces their elements.
    $app.style.setProperty("--clock", `-${Math.round(performance.now())}ms`);
    if (S.screen !== "home" && S.genre) document.body.dataset.theme = S.genre.id;
    $app.innerHTML = VIEWS[S.screen]();
    fitTitle();
    const list = focusables();
    const match = (e, k) => e.dataset.act === k.act && (k.id == null || e.dataset.id === k.id) && (k.dir == null || e.dataset.dir === k.dir);
    const target = (focusAct && list.find((e) => e.dataset.act === focusAct))
      || (keep && list.find((e) => match(e, keep)))
      || list.find((e) => e.hasAttribute("data-primary")) || list[0];
    if (target) target.focus({ preventScroll: true });
    if (S.phase === "playing") tick(playSeq);
  }

  // ---------- remote / keyboard ----------
  const focusables = () => [...$app.querySelectorAll("[data-nav]")].filter((e) => !e.disabled && e.offsetParent !== null);

  function moveFocus(dir) {
    const cur = document.activeElement, list = focusables();
    if (!list.includes(cur)) return list[0] && list[0].focus();
    const a = cur.getBoundingClientRect();
    const ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, bestScore = Infinity;
    for (const e of list) {
      if (e === cur) continue;
      const b = e.getBoundingClientRect();
      const dx = b.left + b.width / 2 - ax, dy = b.top + b.height / 2 - ay;
      const horiz = dir === "left" || dir === "right";
      const ahead = { left: dx < -2, right: dx > 2, up: dy < -2, down: dy > 2 }[dir];
      if (!ahead) continue;
      const score = horiz ? Math.abs(dx) + Math.abs(dy) * 3 : Math.abs(dy) + Math.abs(dx) * 0.5;
      if (score < bestScore) { bestScore = score; best = e; }
    }
    if (best) best.focus({ preventScroll: true });
  }

  const KEY_DIRS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
  document.addEventListener("keydown", (e) => {
    const el = document.activeElement;
    const typing = el && el.tagName === "INPUT";
    if (KEY_DIRS[e.key]) {
      if (typing && (e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
      e.preventDefault();
      // On the card screen, left/right always flips the card number.
      if (S.screen === "check" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) return adjustCard(e.key === "ArrowLeft" ? -1 : 1);
      // Left/right on a jukebox always moves to its neighbor, wrapping at the ends.
      if (el && el.dataset.act === "genre" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        const tiles = [...el.parentElement.children], step = e.key === "ArrowLeft" ? -1 : 1;
        return tiles[(tiles.indexOf(el) + step + tiles.length) % tiles.length].focus({ preventScroll: true });
      }
      // Up from the home footer returns to the jukebox in the middle, not the nearest one.
      if (S.screen === "home" && e.key === "ArrowUp") return $app.querySelector(`.tile[data-id="${document.body.dataset.theme}"]`).focus({ preventScroll: true });
      return moveFocus(KEY_DIRS[e.key]);
    }
    if (typing) { if (e.key === "Enter") actions.connect(); return; }
    // Holding a remote button repeats it; one press should only ever call one song.
    if (e.repeat) return e.preventDefault();
    if (["Escape", "Backspace", "BrowserBack", "GoBack"].includes(e.key)) { e.preventDefault(); return back(); }
    if (S.screen === "caller") {
      const shortcut = { MediaPlayPause: "next", MediaTrackNext: "next", " ": "next", MediaTrackPrevious: "replay", r: "replay", v: "reveal", c: "check", m: "menu", ContextMenu: "menu" }[e.key];
      if (shortcut) { e.preventDefault(); return actions[shortcut](); }
    }
  });

  $app.addEventListener("focusin", (e) => {
    if (e.target.dataset.act !== "genre") return;
    document.body.dataset.theme = e.target.dataset.id;
    const strip = e.target.parentElement;
    strip.style.setProperty("--at", [...strip.children].indexOf(e.target));
  });

  $app.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (el && actions[el.dataset.act]) actions[el.dataset.act](el);
  });

  let toastTimer = null;
  function toast(msg, ms = 3500) {
    const t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), ms);
  }

  // ---------- startup ----------
  async function start() {
    try {
      if (await Sp.handleCallback()) { settings.testMode = false; saveSettings(); toast("Spotify connected."); S.screen = "settings"; }
    } catch (e) { toast(e.message, 6000); }
    if (Sp.signedIn()) {
      Sp.me().then((m) => { S.account = m.display_name || m.id; if (S.screen === "settings") render(); }).catch(() => {});
      if (TV) TV.startSpotify();
      else Sp.startLocalPlayer((id) => { S.localDevice = id; });
      if (S.screen === "settings") actions.devices();
    }
    render();
    if (document.fonts) document.fonts.ready.then(fitTitle);
  }
  start();
})();
