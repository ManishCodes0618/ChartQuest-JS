import test from "node:test";
import assert from "node:assert/strict";
import {
  mask,
  scenario,
  defaults,
  score,
  atr,
  ema,
  rsi,
  N,
} from "./src/engine.js";
import { parse } from "./src/data.js";
import { stats } from "./src/profile.js";
const a = mask(scenario("test")).map((b) => ({
  ...b,
  open: 100,
  close: 100,
  low: 99.9,
  high: 100.1,
}));
const pick = { side: 1, lev: 3, sl: 99, tp: 102, path: [] };
test("reproducibility, indices and valid OHLC", () => {
  for (let i = 0; i < 8; i++) {
    const s = scenario(String(i));
    assert.deepEqual(s, scenario(String(i)));
    const b = mask(s);
    assert.equal(b.length, 100);
    assert.equal(b[79].close, 100);
    for (const v of b)
      assert.ok(
        v.low <= Math.min(v.open, v.close) &&
          v.high >= Math.max(v.open, v.close) &&
          v.volume >= 0,
      );
  }
});
test("levels and entry indicators ignore future changes", () => {
  const b = mask(scenario("a")),
    visible = b.slice(0, N);
  assert.deepEqual(defaults(b), defaults(visible));
  assert.equal(ema(b, 50)[79], ema(visible, 50)[79]);
  assert.equal(rsi(b)[79], rsi(visible)[79]);
  assert.equal(atr(b), atr(visible));
});
test("same candle defaults to stop both ways", () => {
  const b = structuredClone(a);
  b[80].low = 97;
  b[80].high = 103;
  for (const p of [pick, { ...pick, side: -1, sl: 101, tp: 98 }]) {
    const result = score(b, p, 0);
    assert.equal(result.pct, -3);
    assert.equal(result.hit, 1);
    assert.equal(result.rr, 2);
  }
});
test("gap through stop and known target at open", () => {
  const b = structuredClone(a);
  b[83].open = b[83].low = 96;
  assert.equal(score(b, pick, 0).pct, -12);
  b[83].open = b[83].high = 104;
  assert.equal(score(b, pick, 0).pct, 6);
});
test("earliest exit is final, streak capped", () => {
  const b = structuredClone(a);
  b[82].high = 102;
  b[83].low = 98;
  const r = score(b, pick, 10);
  assert.equal(r.pct, 6);
  assert.equal(r.hit, 3);
  assert.equal(r.mult, 1.5);
});
test("time exit includes last bar", () => {
  const b = structuredClone(a);
  b[99].close = b[99].high = 101;
  const r = score(b, pick, 0);
  assert.equal(r.pct, 3);
  assert.equal(r.reason, "Time exit");
});
test("sketch gives perfect fit and no change in equity", () => {
  const b = mask(scenario("test"));
  const r = score(b, { ...pick, path: b.slice(N).map((c) => c.close) }, 0);
  assert.equal(r.points, 200);
  assert.equal(r.pct, 0);
  assert.equal(r.error, 0);
});
test("CSV reverse order, validation, sample and no volume", () => {
  const header = "Date,Open,High,Low,Close\n",
    rows = Array.from({ length: historySize + horizon })
      .map((_, i) => [1700000100 + i * 60, 1, 3, 1, 2].join(","))
      .reverse();
  const read = (s) => parse(header + s, "test", "1m", "Other");
  const d = read(rows.join("\n"));
  assert.equal(d.bars[0].timestamp, 1700000100000);
  assert.equal(scenario("sample", d).bars.length, historySize + horizon);
  assert.throws(() => read(rows.slice(1).join("\n")));
  assert.throws(() => read([...rows, rows[0]].join("\n")));
  assert.throws(() => read(rows.join("\n").replace("1,3,1,2", "1,1,1,2")));
});
import { equity } from "./src/engine.js";
test("survival compounds, trails high water and settles inclusively", () => {
  assert.equal(equity([{ pct: 5 }, { pct: -5 }]).failed, true);
  assert.equal(equity([{ pct: 5 }, { pct: -4.99 }]).failed, false);
  assert.equal(equity([{ pct: 10 }]).finished, true);
  assert.equal(equity([{ pct: 4 }, { pct: 6 }]).balance, 11024);
});
test("analytics separates path scores from financial returns", () => {
  const trade = {
    ...score(a, pick, 0),
    market: "Forex",
    asset: "EUR/USD",
    trend: "Trending",
    mode: 0,
    badge: "",
  };
  assert.deepEqual(
    stats([
      { ...trade, pct: 4, win: true },
      { ...trade, pct: -2 },
      { ...trade, sketch: true, rr: 0, win: true },
    ]),
    [3, "67%", "2.00", "2.00"],
  );
});
import {
  aggregate,
  minute,
  prepare,
  horizon,
  historySize,
  frames,
} from "./src/mtf.js";
import { normalize, settle } from "./src/engine.js";
const base = normalize(scenario("aligned"));
const cut = base[historySize].timestamp;
test("exact OHLCV boundaries, unfinished buckets exclude subsequent minutes", () => {
  const bars = Array.from({ length: 7 }, (_, i) => ({
    timestamp: i * minute,
    open: i + 1,
    high: i + 3,
    low: i,
    close: i + 2,
    volume: i + 2,
  }));
  assert.deepEqual(aggregate(bars, 5, 6 * minute), [
    { timestamp: 0, open: 1, high: 7, low: 0, close: 6, volume: 20 },
    bars[5],
  ]);
  assert.deepEqual(aggregate(bars, 240, 2 * minute), [
    { timestamp: 0, open: 1, high: 4, low: 0, close: 3, volume: 5 },
  ]);
  assert.deepEqual(
    aggregate(bars, 15, 3 * minute - 1),
    aggregate(bars, 15, 2 * minute),
  );
});
test("all views share entry and replay every prefix without future contamination", () => {
  const altered = base.map((b, i) =>
    i < historySize ? b : { ...b, low: 0, high: 1e7, close: 500, volume: 1e9 },
  );
  for (const size of Object.values(frames)) {
    const view = prepare(base, size);
    assert.equal(view.past.length, 80);
    assert.equal(view.cutoff, cut);
    assert.equal(view.past.at(-1).close, 100);
    assert.deepEqual(view.past, prepare(altered, size).past);
    for (let n = 0; n <= horizon; n++) {
      const bars = view.live(n);
      assert.equal(bars.at(-1).close, base[historySize + n - 1].close);
      if ([0, 1, 4, 5, 15, 39, 60, 121, 239, 240, 300].includes(n)) {
        const expected = aggregate(
          base.slice(0, historySize + n),
          size,
          Infinity,
        ).filter((b) => b.timestamp >= view.past[0].timestamp);
        assert.deepEqual(bars, expected);
      }
    }
  }
});
test("minute order wins over ambiguous higher-timeframe extrema", () => {
  const minutes = base.map((b) => ({
    ...b,
    open: 100,
    high: 100.1,
    low: 99.9,
    close: 100,
  }));
  minutes[historySize + 1].high = 103;
  minutes[historySize + 2].low = 97;
  assert.equal(settle(minutes, pick, 0).reason, "Take profit");
  assert.equal(settle(minutes, pick, 0).hit, 2);
  assert.equal(
    settle(minutes, { ...pick, side: -1, sl: 101, tp: 98 }, 0).reason,
    "Stop loss",
  );
  minutes[historySize + 1].low = 97;
  assert.equal(settle(minutes, pick, 0).reason, "Stop loss");
});
test("five hour timeout and 20 sketch checkpoints are independent of viewport", () => {
  const prediction = {
    ...pick,
    path: prepare(base, 15)
      .live(horizon)
      .slice(N)
      .map((b) => b.close),
  };
  assert.equal(settle(base, prediction, 0).points, 200);
  assert.equal(settle(base, { ...pick, sl: 1, tp: 99999 }, 0).hit, 300);
});
import {
  pattern,
  marking,
  forecast,
  grade,
  overlap,
  reward,
  academyXP,
  mastered,
  solved,
} from "./src/patterns.js";
import { lessons } from "./src/lessons.js";
test("Academy builds deterministic OHLC, usable annotation ranges and valid checks", () => {
  assert.equal(lessons.length, 6);
  for (const [i, l] of lessons.entries()) {
    assert.ok(l.choices[l.correct]);
    assert.equal(l.explanations.length, l.choices.length);
    for (const j of [0, 1, 2])
      for (const k of [0, 1, 2]) {
        const s = pattern(i, j, k);
        assert.deepEqual(s, pattern(i, j, k));
        assert.ok(s.cut < s.bars.length);
        for (const [idx, b] of s.bars.entries()) {
          assert.ok(
            b.high >= Math.max(b.open, b.close) &&
              b.low <= Math.min(b.open, b.close),
            [i, j, k, idx].join("-"),
          );
          if (idx) assert.equal(s.bars[idx - 1].close, b.open);
        }
        for (const m of s.marks)
          assert.ok(
            m.from <= m.to && m.to < s.bars.length && m.lo <= m.hi,
            [i, j, k, m.label].join("-"),
          );
      }
  }
});
test("Marking targets match the lesson rules", () => {
  const tasks = marking.map((v, i) => pattern(i, v, 1));
  const [sr, liq, gap, ob, bos, risk] = tasks;
  const tops = sr.bars.filter((b) => b.high === sr.marks[0].hi);
  assert.equal(tops.length, 3);
  assert.ok(tops.every((b) => b.close === sr.marks[0].lo));
  const sweep = liq.bars[liq.target],
    level = liq.marks[0].hi;
  assert.ok(sweep.high > level && sweep.close < level);
  assert.equal(gap.bars[gap.target - 1].high, gap.marks[0].lo);
  assert.equal(gap.bars[gap.target + 1].low, gap.marks[0].hi);
  assert.ok(
    ob.bars[ob.target].open > ob.bars[ob.target].close &&
      ob.bars[ob.target + 1].close > ob.marks[1].hi,
  );
  assert.equal(
    bos.bars.findIndex((b) => b.close > bos.marks[1].hi),
    bos.target,
  );
  assert.ok(
    risk.bars[risk.target].low < risk.marks[0].lo &&
      risk.bars[risk.target].low > risk.marks[1].lo,
  );
  tasks.forEach((s, i) => {
    const m = s.marks[0];
    assert.equal(
      grade(i, s, i === 0 || i === 2 ? [m.hi, m.lo] : [s.target]),
      true,
    );
    assert.equal(grade(i, s, [0, 1000]), false);
  });
  assert.equal(overlap(5, 10, 0, 10), 0.5);
});
test("Predictions reflect the scripted closes and wick sequence", () => {
  for (const [i, v] of forecast.entries()) {
    const s = pattern(i, v, 2),
      m = s.marks[i === 4 ? 2 : 0],
      last = s.bars.at(-1),
      first = s.bars[s.cut];
    if (s.action === 0) assert.ok(last.close > m.hi);
    if (s.action === 1) assert.ok(last.close < m.lo);
    if (s.action === 2)
      assert.ok(
        s.bars
          .slice(s.cut)
          .every((b) => (i === 1 ? b.close > m.hi : b.close < m.lo)),
      );
    if (s.action === 3)
      assert.ok(first.high > m.hi && first.close < m.lo && last.close < m.lo);
  }
});
test("One-time mastery rewards survive repeated attempts and JSON storage", () => {
  let bits = 0;
  for (const bit of [8, 16, 32, 64, 1, 2, 4, 4, 1, 8]) bits |= bit;
  assert.equal(solved(bits), 3);
  assert.equal(mastered(bits), true);
  assert.equal(reward(bits), 150);
  assert.equal(reward(7), 60);
  assert.equal(
    academyXP(JSON.parse(JSON.stringify({ 0: bits, 1: bits }))),
    300,
  );
});
