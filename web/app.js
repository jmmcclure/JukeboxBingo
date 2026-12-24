(() => {
  const DATA = window.BINGO_DATA;
  const Lib = window.BingoLib;
  const Sp = window.Spotify_;
  const store = Sp.store;
  const $app = document.getElementById("app");
  const CLIP_CHOICES = [5, 10, 15, 20, 30];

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
  async function resolveDevice() {
    if (settings.testMode) return null;
    const list = await Sp.devices();
    S.devices = list;
    const pick = list.find((d) => d.id === settings.deviceId)
      || list.find((d) => d.id === S.localDevice)
      || list.find((d) => /shield/i.test(d.name))
      || list.find((d) => d.is_active) || list[0];
    if (!pick) throw new Error("No Spotify speaker found. Open Spotify on the Shield (or this PC), then try again.");
    return pick.id;
  }

  async function playClip() {
    const idx = currentIdx();
    if (idx === null) return;
    const song = S.genre.songs[idx];
    const clipMs = settings.clip * 1000;
    if (S.game.starts[idx] == null) { S.game.starts[idx] = Lib.clipStart(song.ms, clipMs); saveGame(); }
    const seq = ++playSeq;
    clearTimeout(timer);
    S.phase = "loading"; render();
    try {
      Sp.activateLocal();
      const device = await resolveDevice();
      if (device) {
        await Sp.play(device, song.uri, S.game.starts[idx]);
        await Sp.waitUntilPlaying(song.uri);
        S.playingDevice = device;
      }
    } catch (e) {
      if (seq !== playSeq) return;
      S.phase = "error"; render(); toast(e.message, 6000);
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
    device: (el) => { settings.deviceId = el.dataset.id; settings.deviceName = el.dataset.name; saveSettings(); render(); },
    card: (el) => adjustCard(el.dataset.dir === "-" ? -1 : 1),
  };

  function cycleClip(d) {
    const i = CLIP_CHOICES.indexOf(settings.clip);
    settings.clip = CLIP_CHOICES[(i + d + CLIP_CHOICES.length) % CLIP_CHOICES.length];
    saveSettings(); render();
  }
  function adjustCard(d) {
    const n = S.genre.cards.length;
    S.checkCard = ((S.checkCard - 1 + d + n) % n) + 1;
    render();
  }
  function stopIfPlaying() { if (S.phase === "playing" || S.phase === "loading") endClip(); }
  function go(screen, focus) { S.screen = screen; render(focus || null, true); }
  function back() {
    const up = { caller: "home", check: "caller", menu: "caller", settings: S.genre ? "caller" : "home" }[S.screen];
    if (up === "home") stopIfPlaying();
    if (up) go(up);
  }

  // ---------- rendering ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const btn = (act, label, extra = "") => `<button class="btn" data-nav data-act="${act}" ${extra}>${label}</button>`;
  const modeBadge = () => settings.testMode
    ? `<span class="badge warn">TEST MODE · no audio</span>`
    : `<span class="badge ok">Spotify · ${esc(settings.deviceName || "auto speaker")}</span>`;

  function viewHome() {
    const tiles = DATA.map((g) => {
      const n = progressOf(g);
      return `<button class="tile" data-nav data-act="genre" data-id="${g.id}">
        <span class="tile-name">${esc(g.name)}</span>
        <span class="tile-meta">${n ? `${n} / ${g.songs.length} called` : `${g.songs.length} songs · 12 cards`}</span>
      </button>`;
    }).join("");
    return `<header class="top"><div><div class="eyebrow">JUKEBOX BINGO</div><h1>Pick a genre</h1></div>${modeBadge()}</header>
      <section class="tiles">${tiles}</section>
      <footer class="bar">${btn("settings", "⚙ Settings")}<span class="hint">Arrows move · OK selects · Back returns</span></footer>`;
  }

  function viewCaller() {
    const g = S.genre, game = S.game, idx = currentIdx();
    const song = idx === null ? null : g.songs[idx];
    const n = game.pos + 1;
    let stage;
    if (!song) {
      stage = `<div class="big-prompt">Press <b>OK</b> to play the first song</div>`;
    } else if (S.phase === "loading") {
      stage = `<div class="big-prompt pulse">Cueing song ${n}…</div>`;
    } else if (S.phase === "playing") {
      stage = `<svg class="ring" viewBox="0 0 36 36"><circle class="ring-bg" cx="18" cy="18" r="15.9"/><circle id="ring" class="ring-fg" cx="18" cy="18" r="15.9" pathLength="100"/></svg>
        <div id="count" class="count">${settings.clip}</div>`;
    } else {
      stage = game.revealed
        ? `<div class="reveal"><div class="song-title">${esc(song.title)}</div><div class="song-sub">${esc(song.sub)}</div></div>`
        : `<div class="big-prompt">Song hidden · press <b>Reveal</b></div>`;
    }
    const called = game.order.slice(0, game.pos + 1).map((i, k) => ({ i, k })).reverse()
      .map(({ i, k }) => {
        const hide = i === idx && !game.revealed;
        return `<li class="${i === idx ? "now" : ""}"><span class="num">${k + 1}</span><span class="t">${hide ? "• • •" : esc(g.songs[i].title)}</span><span class="s">${hide ? "" : esc(g.songs[i].sub)}</span></li>`;
      }).join("");
    const playing = S.phase === "playing" || S.phase === "loading";
    return `<header class="top"><div><div class="eyebrow">JUKEBOX BINGO · ${esc(g.name.toUpperCase())}</div>
        <h1>${song ? `Song ${n} <span class="of">of ${g.songs.length}</span>` : "Ready"}</h1></div>${modeBadge()}</header>
      <section class="caller">
        <div class="stage ${S.phase}">${stage}</div>
        <aside class="called"><h2>Called <span>${n}</span></h2><ol>${called || `<li class="empty">Nothing called yet</li>`}</ol></aside>
      </section>
      <footer class="bar">
        ${btn("next", "▶ Next song", "data-primary")}
        ${playing ? btn("stop", "■ Stop") : btn("replay", "↻ Replay")}
        ${btn("reveal", game.revealed ? "🙈 Hide" : "👁 Reveal")}
        ${btn("check", "✓ Check a card")}
        ${btn("menu", "☰ Menu")}
      </footer>`;
  }

  function viewCheck() {
    const g = S.genre, card = g.cards[S.checkCard - 1], called = calledSet();
    const lines = Lib.bingoLines(card, called);
    const win = new Set(lines.flat());
    const cells = card.map((si, i) => {
      if (si === null) return `<div class="cell free ${win.has(i) ? "win" : ""}">FREE</div>`;
      const s = g.songs[si];
      return `<div class="cell ${called.has(si) ? "hit" : ""} ${win.has(i) ? "win" : ""}"><b>${esc(s.title)}</b><small>${esc(s.sub)}</small></div>`;
    }).join("");
    const result = lines.length
      ? `<div class="verdict yes">BINGO! ${lines.map(Lib.describeLine).join(" · ")}</div>`
      : `<div class="verdict no">No bingo yet · ${card.filter((s) => s === null || called.has(s)).length} of 25 marked</div>`;
    return `<header class="top"><div><div class="eyebrow">CHECK A CARD · ${esc(g.name.toUpperCase())}</div>
        <h1>Card <button class="stepper" data-nav data-act="card" data-dir="-" aria-label="Previous card">◀</button>
        <span class="cardno">${String(S.checkCard).padStart(2, "0")}</span>
        <button class="stepper" data-nav data-act="card" data-dir="+" data-adjust="card" aria-label="Next card">▶</button></h1></div>${result}</header>
      <section class="grid"><div class="hdr">B</div><div class="hdr">I</div><div class="hdr">N</div><div class="hdr">G</div><div class="hdr">O</div>${cells}</section>
      <footer class="bar">${btn("back", "← Back to calling")}<span class="hint">◀ ▶ change card number · highlighted = already called</span></footer>`;
  }

  function viewMenu() {
    return `<header class="top"><div><div class="eyebrow">JUKEBOX BINGO · ${esc(S.genre.name.toUpperCase())}</div><h1>Menu</h1></div>${modeBadge()}</header>
      <section class="menu">
        ${btn("back", "← Keep calling")}
        ${btn("newgame", S.menuConfirm ? "Press again to reshuffle and restart" : "⟲ New game (reshuffle)", S.menuConfirm ? "data-danger" : "")}
        ${btn("home", "♫ Change genre")}
        ${btn("settings", "⚙ Settings")}
      </section>`;
  }

  function viewSettings() {
    const signedIn = Sp.signedIn();
    const devs = S.devices.map((d) => `<button class="chip ${d.id === settings.deviceId ? "on" : ""}" data-nav data-act="device" data-id="${esc(d.id)}" data-name="${esc(d.name)}">${esc(d.name)}${d.is_active ? " ●" : ""}</button>`).join("");
    return `<header class="top"><div><div class="eyebrow">JUKEBOX BINGO</div><h1>Settings</h1></div>${modeBadge()}</header>
      <section class="settings">
        <div class="row"><label>Clip length</label>
          <div class="ctl"><button class="stepper" data-nav data-act="clip" data-dir="-">◀</button><span class="val">${settings.clip} seconds</span><button class="stepper" data-nav data-act="clip" data-dir="+">▶</button></div></div>
        <div class="row"><label>Reveal title when clip ends</label>
          <div class="ctl">${btn("autoReveal", settings.autoReveal ? "On" : "Off")}</div></div>
        <div class="row"><label>Spotify</label>
          <div class="ctl">${signedIn
            ? `<span class="val">${esc(S.account || "Connected")}</span>${btn("signout", "Sign out")}`
            : `<input id="clientId" data-nav placeholder="Spotify Client ID" value="${esc(Sp.clientId())}" spellcheck="false">${btn("connect", "Connect Spotify")}`}</div></div>
        <div class="row"><label>Test mode (no audio)</label>
          <div class="ctl">${btn("testMode", settings.testMode ? "On" : "Off")}</div></div>
        ${signedIn ? `<div class="row"><label>Speaker</label><div class="ctl wrap">${devs || `<span class="val dim">Press refresh</span>`}${btn("devices", "↻ Refresh speakers")}</div></div>` : ""}
        <p class="note">Redirect URI for your Spotify app: <code>${esc(Sp.redirectUri())}</code></p>
      </section>
      <footer class="bar">${btn("back", "← Back")}</footer>`;
  }

  const VIEWS = { home: viewHome, caller: viewCaller, check: viewCheck, menu: viewMenu, settings: viewSettings };

  function render(focusAct, fresh) {
    const active = document.activeElement;
    const keep = !fresh && active && active.dataset ? { act: active.dataset.act, id: active.dataset.id, dir: active.dataset.dir } : null;
    $app.className = "screen-" + S.screen;
    $app.innerHTML = VIEWS[S.screen]();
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
      return moveFocus(KEY_DIRS[e.key]);
    }
    if (typing) { if (e.key === "Enter") actions.connect(); return; }
    if (["Escape", "Backspace", "BrowserBack", "GoBack"].includes(e.key)) { e.preventDefault(); return back(); }
    if (S.screen === "caller") {
      const shortcut = { MediaPlayPause: "next", MediaTrackNext: "next", " ": "next", MediaTrackPrevious: "replay", r: "replay", v: "reveal", c: "check", m: "menu", ContextMenu: "menu" }[e.key];
      if (shortcut) { e.preventDefault(); return actions[shortcut](); }
    }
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
      Sp.me().then((m) => { S.account = `${m.display_name || m.id}${m.product === "premium" ? " · Premium" : " · not Premium (playback needs Premium)"}`; if (S.screen === "settings") render(); }).catch(() => {});
      Sp.startLocalPlayer((id) => { S.localDevice = id; });
      if (S.screen === "settings") actions.devices();
    }
    render();
  }
  start();
})();
