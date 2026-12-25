// Pure game logic shared by the app and the Node tests.
(function (root) {
  const LINES = [];
  for (let i = 0; i < 5; i++) {
    LINES.push([0, 1, 2, 3, 4].map((c) => i * 5 + c));
    LINES.push([0, 1, 2, 3, 4].map((r) => r * 5 + i));
  }
  LINES.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);

  // card: 25 song indexes in row order, null for the free space.
  function bingoLines(card, called) {
    const marked = (i) => card[i] === null || called.has(card[i]);
    return LINES.filter((line) => line.every(marked));
  }

  function describeLine(line) {
    if (line[1] - line[0] === 1) return `Row ${line[0] / 5 + 1}`;
    if (line[1] - line[0] === 5) return `Column ${"BINGO"[line[0]]}`;
    return "Diagonal";
  }

  // Random start in the middle of the song (35%-65%), leaving room for the whole clip.
  function clipStart(durationMs, clipMs, rand = Math.random) {
    const lo = durationMs * 0.35;
    const hi = Math.min(durationMs * 0.65, durationMs - clipMs - 2000);
    if (hi <= lo) return Math.max(0, Math.floor((durationMs - clipMs) / 2));
    return Math.floor(lo + (hi - lo) * rand());
  }

  const CLIP_CHOICES = [3, 5, 7, 10, 12, 15, 20, 25, 30, 45, 60];

  // Next clip length in seconds; stops at the ends and snaps unknown values to the nearest choice.
  function stepClip(current, dir) {
    let i = CLIP_CHOICES.indexOf(current);
    if (i < 0) {
      i = CLIP_CHOICES.reduce((best, v, k) => (Math.abs(v - current) < Math.abs(CLIP_CHOICES[best] - current) ? k : best), 0);
      return CLIP_CHOICES[i];
    }
    return CLIP_CHOICES[Math.max(0, Math.min(CLIP_CHOICES.length - 1, i + dir))];
  }

  function shuffle(n, rand = Math.random) {
    const a = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Chooses the speaker: the saved one, then this device. On the Shield (tvName set) that is its own
  // Spotify app. Never guesses from the rest of the list, which could start music in another room.
  function pickSpeaker(list, { savedId, localId, tvName }) {
    const saved = list.find((d) => d.id === savedId);
    if (saved) return saved;
    if (tvName) return list.find((d) => d.type === "TV" && d.name === tvName) || null;
    return list.find((d) => d.id === localId) || list.find((d) => /shield/i.test(d.name)) || list.find((d) => d.is_active) || null;
  }

  const api = { pickSpeaker, LINES, bingoLines, describeLine, clipStart, shuffle, CLIP_CHOICES, stepClip };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BingoLib = api;
})(this);
