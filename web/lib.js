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

  function shuffle(n, rand = Math.random) {
    const a = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const api = { LINES, bingoLines, describeLine, clipStart, shuffle };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BingoLib = api;
})(this);
