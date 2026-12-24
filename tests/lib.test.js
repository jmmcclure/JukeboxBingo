const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { bingoLines, describeLine, clipStart } = require("../web/lib.js");

const card = [...Array(25).keys()].map((i) => (i === 12 ? null : i));

test("free space counts toward the middle row, column and both diagonals", () => {
  const called = new Set([10, 11, 13, 14]);
  assert.deepStrictEqual(bingoLines(card, called).map(describeLine), ["Row 3"]);
  const diag = new Set([0, 6, 18, 24]);
  assert.deepStrictEqual(bingoLines(card, diag).map(describeLine), ["Diagonal"]);
});

test("no bingo until a full line is called", () => {
  assert.strictEqual(bingoLines(card, new Set([0, 1, 2, 3])).length, 0);
  assert.deepStrictEqual(bingoLines(card, new Set([2, 7, 17, 22])).map(describeLine), ["Column N"]);
});

test("clip starts mid-song and always fits before the end", () => {
  for (const r of [0, 0.5, 0.999]) {
    const s = clipStart(200000, 10000, () => r);
    assert.ok(s >= 70000 && s <= 130000 && s + 10000 <= 198000, `start ${s}`);
  }
  assert.ok(clipStart(15000, 10000, () => 1) + 10000 <= 15000);
});

test("generated data matches the printed kit", () => {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../web/data.js"), "utf8"), ctx);
  const data = JSON.parse(JSON.stringify(ctx.window.BINGO_DATA));
  assert.deepStrictEqual(data.map((g) => g.id), ["disney", "country", "rock", "pop"]);
  for (const g of data) {
    assert.strictEqual(g.songs.length, 42, g.id);
    assert.strictEqual(new Set(g.songs.map((s) => s.uri)).size, 42, `${g.id} unique tracks`);
    assert.strictEqual(g.cards.length, 12, g.id);
    for (const c of g.cards) {
      assert.strictEqual(c[12], null);
      const songs = c.filter((x) => x !== null);
      assert.strictEqual(new Set(songs).size, 24, `${g.id} card has 24 distinct songs`);
      assert.ok(songs.every((x) => x >= 0 && x < 42));
    }
  }
});
