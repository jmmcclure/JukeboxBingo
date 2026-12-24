// Original vector artwork: jukebox cabinets, record, backdrops, icons and the bingo celebration.
// Colors come from the CSS variables of the closest [data-theme].
(() => {
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  // Repeatable pseudo-random numbers so artwork never shifts between renders.
  const rnd = (i, salt) => { const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return x - Math.floor(x); };

  const THEMES = {
    disney: {
      nameSize: 37,
      narrow: "M4 580 V205 C4 115 128 98 200 4 C272 98 396 115 396 205 V580 Q396 596 380 596 H20 Q4 596 4 580Z",
      wide: "M4 730 V210 Q4 84 150 84 H430 C545 84 588 52 620 4 C652 52 695 84 810 84 H1090 Q1236 84 1236 210 V730 Q1236 746 1220 746 H20 Q4 746 4 730Z",
      emblem: `<path d="M0-52 Q6-6 52 0 Q6 6 0 52 Q-6 6 -52 0 Q-6-6 0-52Z"/><path d="M36-46 Q38-32 52-30 Q38-28 36-14 Q34-28 20-30 Q34-32 36-46Z"/><path d="M-34 20 Q-32 32 -20 34 Q-32 36 -34 48 Q-36 36 -48 34 Q-36 32 -34 20Z"/>`,
    },
    country: {
      nameSize: 50,
      narrow: "M4 580 V150 Q4 118 36 118 H66 V84 Q66 4 200 4 Q334 4 334 84 V118 H364 Q396 118 396 150 V580 Q396 596 380 596 H20 Q4 596 4 580Z",
      wide: "M4 730 V138 Q4 104 38 104 H262 V74 Q262 4 620 4 Q978 4 978 74 V104 H1202 Q1236 104 1236 138 V730 Q1236 746 1220 746 H20 Q4 746 4 730Z",
      emblem: `<path fill-rule="evenodd" d="M-46-44 H-22 V6 A22 24 0 0 0 22 6 V-44 H46 V6 A46 48 0 0 1 -46 6Z M-37-32 h6 v8 h-6z M31-32 h6 v8 h-6z M-37-8 h6 v8 h-6z M31-8 h6 v8 h-6z M-4 38 h8 v8 h-8z"/><path d="M0-34 L5-20 L20-20 L8-11 L12 3 L0-5 L-12 3 L-8-11 L-20-20 L-5-20Z"/>`,
    },
    rock: {
      nameSize: 82,
      narrow: "M4 580 V150 L56 66 H146 L200 4 L254 66 H344 L396 150 V580 Q396 596 380 596 H20 Q4 596 4 580Z",
      wide: "M4 730 V170 L78 84 H500 L620 4 L740 84 H1162 L1236 170 V730 Q1236 746 1220 746 H20 Q4 746 4 730Z",
      emblem: `<path d="M14-54 L-34 8 H-6 L-16 54 L36-12 H6Z"/>`,
    },
    pop: {
      nameSize: 80,
      narrow: "M4 580 V200 A196 196 0 0 1 396 200 V580 Q396 596 380 596 H20 Q4 596 4 580Z",
      wide: "M4 730 V270 Q4 4 330 4 H910 Q1236 4 1236 270 V730 Q1236 746 1220 746 H20 Q4 746 4 730Z",
      emblem: `<g transform="rotate(38)"><path d="M-23-22 A23 23 0 1 1 23-22 V-17 H-23Z M-21-11 H21 L11 46 Q10 52 4 52 H-4 Q-10 52 -11 46Z"/></g><path d="M-34-46 l3.500 9 9 3.500 -9 3.500 -3.500 9 -3.500-9 -9-3.500 9-3.500Z M34 16 l4 11 11 4 -11 4 -4 11 -4-11 -11-4 11-4Z"/>`,
    },
  };

  // Stacked strokes, clipped to the outline, read as parallel neon tubes around any cabinet shape.
  function tubes(path, id, inside = "") {
    const s = (w, cls) => `<path class="${cls}" d="${path}" stroke-width="${w}"/>`;
    return `<clipPath id="${id}"><path d="${path}"/></clipPath>
      <g clip-path="url(#${id})"><path class="cab" d="${path}"/>${inside}
        ${s(68, "t-edge")}${s(60, "t-a")}${s(50, "t-a-hot")}${s(44, "t-edge")}${s(34, "t-b")}${s(24, "t-b-hot")}${s(18, "t-edge")}${s(12, "t-chrome")}</g>`;
  }

  const discSvg = (genre, label = "JUKEBOX BINGO") => `
    <circle class="vinyl" r="190"/>${range(9, (i) => `<circle class="groove" r="${104 + i * 9.6}"/>`)}
    <g class="spin"><path class="sheen" d="M0 0 L-52-182 A190 190 0 0 1 30-187Z M0 0 L52 182 A190 190 0 0 1 -30 187Z"/>
      <circle class="label" r="92"/><circle class="label-line" r="86"/>
      <path id="lbl-${genre}" d="M-70 0 A70 70 0 0 1 70 0 A70 70 0 0 1 -70 0" fill="none"/>
      <text class="label-text" textLength="425"><textPath href="#lbl-${genre}">${label} ★ ${label} ★</textPath></text></g>`;

  function record(genre) {
    return `<svg class="disc" viewBox="-200 -200 400 400" aria-hidden="true">${discSvg(genre)}</svg>`;
  }

  function cabinet(genre, name, meta) {
    const t = THEMES[genre];
    return `<svg class="cabinet" viewBox="0 0 400 600" aria-hidden="true">
      ${tubes(t.narrow, "cab-" + genre)}
      <clipPath id="win-${genre}"><rect x="62" y="150" width="276" height="150" rx="14"/></clipPath>
      <g clip-path="url(#win-${genre})"><rect class="window" x="62" y="150" width="276" height="150"/>
        <g transform="translate(200 302) scale(.7)">${discSvg(genre)}</g></g>
      <rect class="window-rim" x="62" y="150" width="276" height="150" rx="14"/>
      <text class="cab-name" x="200" y="${345 + t.nameSize * 0.36}" font-size="${t.nameSize}">${name}</text>
      <rect class="strip" x="72" y="394" width="256" height="40" rx="5"/><text class="strip-text" x="200" y="422">${meta}</text>
      <g class="grille">${range(12, (i) => `<rect x="${66 + i * 23.2}" y="448" width="13" height="104" rx="6"/>`)}</g>
      <circle class="medal" cx="200" cy="500" r="50"/><g class="emblem" transform="translate(200 500) scale(.68)">${t.emblem}</g>
    </svg>`;
  }

  const stage = (genre) => `<svg class="stage-art" viewBox="0 0 1240 750" preserveAspectRatio="none" aria-hidden="true">${tubes(THEMES[genre].wide, "stage-" + genre)}</svg>`;
  const emblem = (genre, cls = "") => `<svg class="emblem ${cls}" viewBox="-60 -60 120 120" aria-hidden="true">${THEMES[genre].emblem}</svg>`;

  const ball = (text, cls = "") => `<span class="ball ${cls}"><i>${text}</i></span>`;
  const bingoBalls = () => `<span class="balls" aria-hidden="true">${[..."BINGO"].map((c, i) => ball(c, "b" + i)).join("")}</span>`;

  const ICONS = {
    play: "M7 4 L20 12 L7 20Z", stop: "M5 5 H19 V19 H5Z",
    replay: "M12 5 V1 L6 6.5 L12 12 V8 A5.5 5.5 0 1 1 6.5 13.5 H3.5 A8.5 8.5 0 1 0 12 5Z",
    eye: "M12 5 C6 5 2.5 9.5 1 12 C2.500 14.500 6 19 12 19 C18 19 21.500 14.500 23 12 C21.500 9.500 18 5 12 5Z M12 8 A4 4 0 1 1 12 16 A4 4 0 1 1 12 8Z",
    check: "M9.500 19.500 L2.500 12.500 L5 10 L9.500 14.500 L19 5 L21.500 7.500Z",
    menu: "M3 5 H21 V8 H3Z M3 10.500 H21 V13.500 H3Z M3 16 H21 V19 H3Z",
    gear: "M10 1.500 H14 L14.600 4.700 L16.800 5.900 L19.900 4.800 L21.900 8.200 L19.400 10.400 V13.600 L21.900 15.800 L19.900 19.200 L16.800 18.100 L14.600 19.300 L14 22.500 H10 L9.400 19.300 L7.200 18.100 L4.100 19.200 L2.100 15.800 L4.600 13.600 V10.400 L2.100 8.200 L4.100 4.800 L7.200 5.900 L9.400 4.700Z M12 8.500 A3.500 3.500 0 1 0 12 15.500 A3.500 3.500 0 1 0 12 8.500Z",
    back: "M11 4 L3 12 L11 20 V15 H21 V9 H11Z",
    prev: "M16 4 L6 12 L16 20Z", next: "M8 4 L18 12 L8 20Z",
    note: "M9 3 L21 1 V16.500 A3.500 3.500 0 1 1 18 13.200 V6 L12 7 V19 A3.500 3.500 0 1 1 9 15.700Z",
  };
  const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${ICONS[name]}"/></svg>`;

  const svgBg = (body) => `<svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
  const star5 = "M0-10 L2.900-3.100 L10-3.100 L4.300 1.500 L6.200 8.700 L0 4.400 L-6.200 8.700 L-4.300 1.500 L-10-3.100 L-2.900-3.100Z";

  const BACKDROPS = {
    disney: () => `
      ${[0, 1, 2].map((k) => `<g class="twinkle tw${k}" fill="#fff">${range(38, (i) => `<circle cx="${(rnd(i, k) * 1920).toFixed(0)}" cy="${(rnd(i, k + 5) * 860).toFixed(0)}" r="${(1 + rnd(i, k + 9) * 2.2).toFixed(1)}"/>`)}</g>`).join("")}
      <g class="twinkle tw1" fill="#ffe9a8">${range(9, (i) => `<path transform="translate(${(rnd(i, 21) * 1880 + 20).toFixed(0)} ${(rnd(i, 22) * 700 + 40).toFixed(0)}) scale(${(0.2 + rnd(i, 23) * 0.25).toFixed(2)})" d="M0-52 Q6-6 52 0 Q6 6 0 52 Q-6 6 -52 0 Q-6-6 0-52Z"/>`)}</g>
      <path fill="#fff3c9" transform="translate(1350 78)" d="M-6-46 A46 46 0 1 0 42 24 A38 38 0 1 1 -6-46Z"/>
      <path class="shoot" stroke="#fff" stroke-width="3" stroke-linecap="round" d="M300 120 l-150 -56"/>
      <path fill="#33246f" d="M0 900 Q260 760 560 880 T1140 850 T1920 870 V1080 H0Z"/><path fill="#1c1650" d="M0 990 Q380 860 820 980 T1920 940 V1080 H0Z"/>`,
    country: () => `
      ${range(12, (i) => `<rect x="${i * 160}" width="157" height="1080" fill="hsl(${22 + rnd(i, 1) * 5} 48% ${11 + rnd(i, 2) * 5}%)"/>
        <path fill="none" stroke="#000" stroke-opacity=".22" stroke-width="3" d="M${i * 160 + 40} 0 q${20 - rnd(i, 3) * 40} 540 0 1080 M${i * 160 + 105} 0 q${30 - rnd(i, 4) * 60} 400 0 1080"/>`)}
      <path fill="none" stroke="#120a05" stroke-width="5" d="M0 10 Q240 110 480 20 T960 20 T1440 20 T1920 20"/>
      ${range(3, (k) => `<g class="twinkle tw${k}">${range(24, (i) => { if (i % 3 !== k) return ""; const x = 40 + i * 80, y = 20 + Math.sin((x % 480) / 480 * Math.PI) * (Math.floor(x / 480) % 2 ? -4 : 44); return `<circle cx="${x}" cy="${y + 16}" r="30" fill="#ffb347" opacity=".22"/><circle cx="${x}" cy="${y + 16}" r="9" fill="#ffe3a1"/>`; })}</g>`)}`,
    rock: () => `
      <defs><linearGradient id="beamR" x2="0" y2="1"><stop stop-color="#ff2b2b" stop-opacity=".6"/><stop offset="1" stop-color="#ff2b2b" stop-opacity="0"/></linearGradient>
      <linearGradient id="beamW" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      ${[200, 580, 960, 1340, 1720].map((x, i) => `<g transform="translate(${x} -30)"><path class="beam bm${i % 3}" fill="url(#beam${i % 2 ? "W" : "R"})" d="M-14 0 H14 L210 1000 H-210Z"/></g>`).join("")}
      <g fill="#030304">${range(26, (i) => { const x = i * 78 - 10, y = 1012 + rnd(i, 3) * 34; return `<circle cx="${x}" cy="${y.toFixed(0)}" r="30"/><rect x="${x - 46}" y="${(y + 24).toFixed(0)}" width="92" height="90" rx="34"/>${i % 4 === 1 ? `<path stroke="#030304" stroke-width="17" stroke-linecap="round" d="M${x + 38} ${(y + 40).toFixed(0)} L${x + 52} ${(y - 62).toFixed(0)}"/>` : ""}`; })}</g>`,
    pop: () => `
      <g class="drift">${range(44, (i) => `<ellipse cx="${(rnd(i, 1) * 2100 - 90).toFixed(0)}" cy="${(rnd(i, 2) * 800).toFixed(0)}" rx="${(10 + rnd(i, 3) * 20).toFixed(0)}" ry="${(7 + rnd(i, 3) * 13).toFixed(0)}" fill="${["#ff8fd0", "#7ff6f8", "#ffe76b"][i % 3]}" opacity="${(0.12 + rnd(i, 4) * 0.3).toFixed(2)}"/>`)}</g>
      ${range(3, (k) => `<g class="tile-lit tw${k}">${range(3, (r) => range(16, (c) => {
        if ((r * 2 + c) % 3 !== k) return "";
        const y0 = [850, 905, 980][r], y1 = [905, 980, 1080][r], sx = (y) => 0.55 + (y - 850) / 230;
        const px = (i, y) => (960 + (i - 8) * 170 * sx(y)).toFixed(0);
        return `<path fill="${["#ff3ea5", "#2de2e6", "#ffe14d", "#9b5cff"][(c + r * 3) % 4]}" d="M${px(c, y0)} ${y0} H${px(c + 1, y0)} L${px(c + 1, y1)} ${y1} H${px(c, y1)}Z"/>`;
      }))}</g>`)}`,
  };
  const backdrop = () => Object.keys(BACKDROPS).map((k) => `<div class="bg bg-${k}">${svgBg(BACKDROPS[k]())}</div>`).join("");

  function celebration(genre) {
    const bits = range(70, (i) => {
      const inner = i % 3 ? "" : `<svg viewBox="-10 -10 20 20"><path d="${star5}"/></svg>`;
      return `<i class="bit c${i % 4} ${inner ? "star" : ""}" style="left:${(rnd(i, 1) * 100).toFixed(1)}%;--d:${(rnd(i, 2) * 1.2).toFixed(2)}s;--s:${(2 + rnd(i, 3) * 1.6).toFixed(2)}s;--r:${(rnd(i, 4) * 1400 - 700).toFixed(0)}deg;--x:${(rnd(i, 5) * 16 - 8).toFixed(1)}rem">${inner}</i>`;
    });
    return `<div class="party" data-theme="${genre}">${bits}<div class="party-balls">${bingoBalls()}</div></div>`;
  }

  const scene = (genre) => BACKDROPS[genre]();

  window.BingoArt = { tubes, scene, cabinet, stage, record, emblem, ball, bingoBalls, icon, backdrop, celebration };
})();
