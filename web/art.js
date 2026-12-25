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
    motown: {
      nameSize: 70,
      narrow: "M4 580 V170 Q4 112 64 110 Q76 42 142 46 Q160 4 200 4 Q240 4 258 46 Q324 42 336 110 Q396 112 396 170 V580 Q396 596 380 596 H20 Q4 596 4 580Z",
      wide: "M4 730 V190 Q4 122 84 120 Q104 50 330 58 Q450 4 620 4 Q790 4 910 58 Q1136 50 1156 120 Q1236 122 1236 190 V730 Q1236 746 1220 746 H20 Q4 746 4 730Z",
      emblem: `<path fill-rule="evenodd" d="M0 52 C-20 34 -54 12 -54 -18 C-54 -36 -41 -48 -26 -48 C-14 -48 -5 -42 0 -32 C5 -42 14 -48 26 -48 C41 -48 54 -36 54 -18 C54 12 20 34 0 52Z M-10 -22 V6 A10 8.500 0 1 0 -4 13 V-11 L16 -15 V1 A10 8.500 0 1 0 22 8 V-29Z"/>`,
    },
    hiphop: {
      nameSize: 47,
      narrow: "M4 580 V116 L30 90 H86 V40 Q86 4 122 4 H278 Q314 4 314 40 V90 H370 L396 116 V580 Q396 596 380 596 H20 Q4 596 4 580Z",
      wide: "M4 730 V120 L34 90 H300 V38 Q300 4 334 4 H906 Q940 4 940 38 V90 H1206 L1236 120 V730 Q1236 746 1220 746 H20 Q4 746 4 730Z",
      emblem: `<path fill-rule="evenodd" d="M-32-26 V-40 Q-32-48 -24-48 H24 Q32-48 32-40 V-26 H48 Q56-26 56-18 V32 Q56 40 48 40 H-48 Q-56 40 -56 32 V-18 Q-56-26 -48-26Z M-23-26 H23 V-39 H-23Z M-31-9 A17 17 0 1 0 -30.900-9Z M31-9 A17 17 0 1 0 31.100-9Z M-9-15 H9 V-7 H-9Z M-9 0 H9 V6 H-9Z M-9 13 H9 V19 H-9Z"/><circle cx="-31" cy="8" r="8"/><circle cx="31" cy="8" r="8"/>`,
    },
    dadrock: {
      nameSize: 48,
      narrow: "M4 580 V124 Q4 100 28 90 L176 14 Q200 2 224 14 L372 90 Q396 100 396 124 V580 Q396 596 380 596 H20 Q4 596 4 580Z",
      wide: "M4 730 V150 Q4 126 30 118 L580 12 Q620 4 660 12 L1210 118 Q1236 126 1236 150 V730 Q1236 746 1220 746 H20 Q4 746 4 730Z",
      emblem: `<path d="M-58-28 Q-30-36 -8-28 Q0-31 8-28 Q30-36 58-28 L56-18 Q55 8 32 8 Q12 8 7-16 Q0-21 -7-16 Q-12 8 -32 8 Q-55 8 -56-18Z"/><path d="M0 20 Q10 12 24 18 Q36 24 50 16 Q46 42 22 40 Q8 39 0 30 Q-8 39 -22 40 Q-46 42 -50 16 Q-36 24 -24 18 Q-10 12 0 20Z"/>`,
    },
    metal: {
      nameSize: 88,
      narrow: "M4 580 V56 L46 128 L92 38 L134 94 L200 4 L266 94 L308 38 L354 128 L396 56 V580 Q396 596 380 596 H20 Q4 596 4 580Z",
      wide: "M4 730 V44 L74 128 L220 44 L340 96 L620 4 L900 96 L1020 44 L1166 128 L1236 44 V730 Q1236 746 1220 746 H20 Q4 746 4 730Z",
      emblem: `<path fill-rule="evenodd" d="M0-54 C-34-54 -50-32 -50-8 C-50 8 -44 16 -34 22 L-30 38 H-20 V50 H-8 V40 H-4 V50 H4 V40 H8 V50 H20 V38 H30 L34 22 C44 16 50 8 50-8 C50-32 34-54 0-54Z M-38-12 L-12-2 Q-12 14 -24 14 Q-38 12 -38-12Z M38-12 L12-2 Q12 14 24 14 Q38 12 38-12Z M0 10 L7 25 H-7Z"/>`,
    },
    hits2000: {
      nameSize: 42,
      narrow: "M4 580 V112 Q4 46 70 46 H108 Q126 4 170 4 H230 Q274 4 292 46 H330 Q396 46 396 112 V580 Q396 596 380 596 H20 Q4 596 4 580Z",
      wide: "M4 730 V140 Q4 50 94 50 H400 Q428 4 490 4 H750 Q812 4 840 50 H1146 Q1236 50 1236 140 V730 Q1236 746 1220 746 H20 Q4 746 4 730Z",
      emblem: `<path fill-rule="evenodd" d="M-16-56 H16 Q24-56 24-48 V-6 H-24 V-48 Q-24-56 -16-56Z M-16-47 V-15 H16 V-47Z M-24 0 H24 V46 Q24 54 16 54 H-16 Q-24 54 -24 46Z M-17 8 h9 v7 h-9z M-4.500 8 h9 v7 h-9z M8 8 h9 v7 h-9z M-17 21 h9 v7 h-9z M-4.500 21 h9 v7 h-9z M8 21 h9 v7 h-9z M-17 34 h9 v7 h-9z M-4.500 34 h9 v7 h-9z M8 34 h9 v7 h-9z"/><path d="M30-56 h5 v22 h-5z"/>`,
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
    motown: () => `
      ${range(24, (i) => `<rect x="${i * 80}" width="81" height="1080" fill="hsl(${342 + rnd(i, 1) * 6} 80% ${i % 2 ? 12 + rnd(i, 2) * 3 : 20 + rnd(i, 3) * 4}%)"/>`)}
      <g fill="#ffc24a" opacity=".13">${range(12, (i) => `<path transform="rotate(${i * 15 - 82.5} 960 1120)" d="M960 1120 L900 -200 H1020Z"/>`)}</g>
      <path fill="#5a0a28" d="M0 0 H1920 V30 ${range(12, (i) => `Q${1840 - i * 160} 92 ${1760 - i * 160} 30 `)}Z"/>
      <path fill="none" stroke="#ffc24a" stroke-width="7" d="M1920 30 ${range(12, (i) => `Q${1840 - i * 160} 92 ${1760 - i * 160} 30 `)}"/>
      ${[0, 1, 2].map((k) => `<g class="twinkle tw${k}">${range(25, (i) => (i % 3 === k ? `<circle cx="${i * 80}" cy="12" r="18" fill="#ffd98a" opacity=".25"/><circle cx="${i * 80}" cy="12" r="7" fill="#fff2c9"/>` : ""))}</g>`).join("")}
      <path fill="#2a0410" d="M0 990 H1920 V1080 H0Z"/><path fill="#ffc24a" d="M0 984 H1920 V992 H0Z"/>`,
    hiphop: () => {
      const block = (salt, w, base, rise, fill) => range(Math.ceil(1920 / w) + 1, (i) => `<rect x="${i * w - 20}" y="${(base - rnd(i, salt) * rise).toFixed(0)}" width="${w + 2}" height="1080" fill="${fill}"/>`);
      const lit = (k) => range(16, (i) => {
        const top = 800 - rnd(i, 2) * 330;
        return range(8, (r) => range(3, (c) => { const y = top + 26 + r * 42, pick = Math.floor(rnd(i * 31 + r * 7 + c, 6) * 7); return pick === k && y < 1040 ? `<rect x="${i * 125 + c * 34}" y="${y.toFixed(0)}" width="20" height="24" fill="#ffd97a"/>` : ""; }));
      });
      return `<circle cx="1560" cy="190" r="74" fill="#ffe9b0"/>${block(1, 90, 640, 260, "#2a2558")}${block(2, 125, 800, 330, "#171a3e")}
        ${[0, 1, 2].map((k) => `<g class="twinkle tw${k}">${lit(k)}</g>`).join("")}
        <path fill="#0a0d22" d="M0 1000 H1920 V1080 H0Z"/><path fill="none" stroke="#0a0d22" stroke-width="7" d="${range(33, (i) => `M${i * 60} 1000 V930 `)}M0 933 H1920 M0 962 H1920"/>`;
    },
    dadrock: () => `
      <defs><clipPath id="dadSun"><path d="M0 0 H1920 V500 H0Z M0 514 H1920 V560 H0Z M0 580 H1920 V622 H0Z M0 648 H1920 V684 H0Z"/></clipPath></defs>
      <circle cx="960" cy="560" r="300" fill="#ffe08a" clip-path="url(#dadSun)"/>
      <path fill="#7b3f55" d="M0 720 L200 560 L330 650 L520 500 L760 690 L980 620 L1190 690 L1420 520 L1600 640 L1760 560 L1920 680 V1080 H0Z"/>
      <path fill="#3d2c49" d="M0 780 L260 690 L560 770 L960 740 L1380 775 L1680 680 L1920 760 V1080 H0Z"/>
      <path fill="#1d2233" d="M930 752 H990 L1560 1080 H360Z"/>
      <g class="tile-lit" fill="#ffd36b"><path d="M957 762 H963 L965 790 H955Z M954 812 H966 L969 858 H951Z M949 892 H971 L976 960 H944Z M941 1002 H979 L985 1080 H935Z"/></g>
      <path fill="none" stroke="#f6e2ad" stroke-width="5" d="M926 752 L342 1080 M994 752 L1578 1080"/>`,
    metal: () => `
      <defs><linearGradient id="beamG" x2="0" y2="1"><stop stop-color="#6dff3b" stop-opacity=".42"/><stop offset="1" stop-color="#6dff3b" stop-opacity="0"/></linearGradient></defs>
      <path fill="none" stroke="#1c2a20" stroke-width="5" d="${range(34, (i) => `M${i * 120 - 1080} 0 l1080 1080 M${i * 120 - 1080} 1080 l1080 -1080 `)}"/>
      ${[320, 960, 1600].map((x, i) => `<g transform="translate(${x} -30)"><path class="beam bm${i}" fill="url(#beamG)" d="M-14 0 H14 L250 1050 H-250Z"/></g>`).join("")}
      <path class="twinkle tw1" fill="#d9ffcb" d="M230 0 L150 210 H205 L120 430 L290 170 H232 L300 0Z M1700 0 L1640 170 H1690 L1600 390 L1780 140 H1722 L1770 0Z"/>
      <g class="drift" fill="#8dff63">${range(46, (i) => `<circle cx="${(rnd(i, 1) * 2100 - 90).toFixed(0)}" cy="${(300 + rnd(i, 2) * 760).toFixed(0)}" r="${(2 + rnd(i, 3) * 4).toFixed(1)}" opacity="${(0.3 + rnd(i, 4) * 0.6).toFixed(2)}"/>`)}</g>
      <path fill="#030504" d="M0 1080 V960 ${range(24, (i) => `L${i * 80 + 40} ${(860 + rnd(i, 7) * 90).toFixed(0)} L${i * 80 + 80} ${(960 + rnd(i, 8) * 50).toFixed(0)} `)}V1080Z"/>`,
    hits2000: () => `
      <g fill="none" stroke="#fff" opacity=".2">${range(5, (i) => `<circle cx="1590" cy="250" r="${70 + i * 62}" stroke-width="${22 - i * 3}"/>`)}${range(4, (i) => `<circle cx="210" cy="760" r="${60 + i * 58}" stroke-width="${18 - i * 3}"/>`)}</g>
      <g class="drift">${range(26, (i) => { const x = (rnd(i, 1) * 2060 - 70).toFixed(0), y = (rnd(i, 2) * 860).toFixed(0), r = 14 + rnd(i, 3) * 46; return `<circle cx="${x}" cy="${y}" r="${r.toFixed(0)}" fill="${i % 4 ? "#c9f4ff" : "#ff9c2b"}" opacity=".3"/><circle cx="${(x - r * 0.32).toFixed(0)}" cy="${(y - r * 0.36).toFixed(0)}" r="${(r * 0.24).toFixed(0)}" fill="#fff" opacity=".75"/>`; })}</g>
      ${[0, 1, 2].map((k) => `<g class="tile-lit tw${k}">${range(32, (i) => (i % 3 === k ? range(Math.ceil(2 + rnd(i, 5) * 6), (r) => `<rect x="${i * 60 + 6}" y="${1050 - r * 26}" width="48" height="19" rx="5" fill="${r > 5 ? "#ff9c2b" : "#eafcff"}"/>`) : ""))}</g>`).join("")}`,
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
