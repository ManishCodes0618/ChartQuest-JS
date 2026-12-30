export const reactions = [
  "Bounce higher",
  "Reject lower",
  "Break through and hold",
  "Sweep and reverse",
];
const box = (from, to, lo, hi, label, tone) => ({
  from,
  to,
  lo,
  hi,
  label,
  kind: "box",
  tone,
});
const line = (from, to, v, label, tone) => ({
  ...box(from, to, v, v, label, tone),
  kind: "line",
});
const violet = "#b6a2ff",
  gold = "#ffbc70";
export function pattern(id, variant, practice = 0) {
  const down = variant === 1,
    fail = variant === 2;
  let closes = [],
    tail = [],
    marks = [],
    target = 0,
    title = "",
    detail = "",
    action = down ? 1 : 0;
  const extremes = {};
  function low(i, v) {
    extremes[i] = [v, extremes[i]?.[1]];
  }
  function high(i, v) {
    extremes[i] = [extremes[i]?.[0], v];
  }
  if (id === 0) {
    closes = [
      93, 95, 94, 97, 100, 98, 96, 93, 95, 98, 100, 97, 95, 96, 94, 97, 100, 98,
      95, 97, 99,
    ];
    for (const i of [4, 10, 16]) high(i, 102);
    marks = [box(4, 27, 100, 102, "Supply", violet)];
    if (variant === 0) {
      closes.push(103, 106, 105, 107, 104, 102.6);
      low(26, 101);
      marks = [
        box(4, 20, 100, 102, "Supply", violet),
        box(21, 33, 100, 102, "New support"),
        line(20, 23, 103, "Break", gold),
      ];
      tail = [104, 106, 105, 108, 110, 109, 112];
      title = "Ceiling becomes a floor";
      detail =
        "Three rallies stalled at the same band. Two closes above it preceded a pullback from above. The retest held and the next swing made a higher high.";
    } else if (fail) {
      tail = [99.4, 97, 98, 95, 94, 92, 93];
      high(21, 104.5);
      marks.push(line(19, 21, 104.5, "Sweep", gold));
      action = 3;
      title = "A wick through resistance";
      detail =
        "The next wick ran beyond the zone, yet the close fell below its lower edge. Price then moved away from resistance. Contrast this with sustained closes above the band.";
    } else {
      tail = [97, 95, 96, 94, 92, 93, 91];
      high(20, 101.3);
      title = "Repeated supply";
      detail =
        "Three distinct peaks define resistance. The fourth test touched the lower half and closed underneath. Each earlier swing had time to move away.";
    }
  } else if (id === 1) {
    closes = [
      94, 97, 96, 98, 100, 97, 96, 93, 95, 94, 97, 100, 98, 96, 94, 95, 97, 96,
      99,
    ];
    high(4, 101);
    high(11, 101);
    marks = [line(4, 25, 101, down ? "SSL · $$$" : "BSL · $$$", violet)];
    target = 19;
    if (fail) {
      tail = [103, 104, 102, 105, 107, 106, 109];
      action = 2;
      title = "Acceptance beyond the highs";
      detail =
        "The next candle closed above the equal highs. Subsequent closes held the breakout, so the move lacked a sweep back inside.";
    } else {
      tail = [98, 96, 97, 94, 91, 92, 89];
      high(19, 104.5);
      marks.push(line(17, 19, 104.5, "Sweep", gold));
      action = 3;
      title = down ? "Sell-side sweep" : "Buy-side sweep";
      detail = down
        ? "The lower wick ran below two equal lows. The close reclaimed them and the next move was up."
        : "The upper wick traded through the equal highs and closed beneath them. Follow-through moved lower.";
    }
  } else if (id === 2) {
    closes = [
      93, 95, 94, 92, 94, 96, 95, 93, 94, 95, 94, 96, 105, 107, 106, 109, 111,
      110, 108, 109, 106, 104,
    ];
    high(11, 97);
    low(13, 103);
    low(21, 102);
    marks = [box(11, 28, 97, 103, down ? "Bearish FVG" : "Bullish FVG")];
    target = 12;
    tail = fail
      ? [101, 98, 96, 94, 95, 92, 90]
      : [105, 108, 107, 110, 113, 112, 114];
    if (fail) action = 2;
    title = fail
      ? "Full traversal"
      : down
        ? "Bearish imbalance"
        : "Bullish imbalance";
    detail = fail
      ? "Price returned through the entire gap, closed beyond the far boundary and continued lower. A gap can fail as a reaction area."
      : "Candles 12 and 14 leave a wick-to-wick interval around the impulse. The return trades partway into that band before moving away again.";
  } else if (id === 3) {
    closes = [
      93, 95, 94, 97, 99, 101, 98, 97, 95, 96, 98, 97, 99, 96, 104, 107, 106,
      109, 108, 105, 103, 101, 100,
    ];
    high(5, 102);
    low(13, 95);
    high(13, 99.5);
    low(22, 98.6);
    marks = [
      box(13, 29, 95, 99.5, down ? "Bearish OB" : "Bullish OB"),
      line(5, 14, 102, "BOS", gold),
    ];
    target = 13;
    tail = fail
      ? [97, 94, 93, 94, 92, 91, 89]
      : [102, 105, 104, 107, 109, 108, 112];
    if (fail) action = 2;
    title = fail
      ? "Block invalidated"
      : down
        ? "Supply at the origin"
        : "Demand at the origin";
    detail = fail
      ? "The return closed through the far edge of the origin candle. This example invalidates the block instead of assuming another bounce."
      : "The last opposing candle sits immediately before the displacement through the marked swing. The first retest enters its full range and rejects.";
  } else if (id === 4) {
    closes = [
      91, 93, 96, 98, 96, 94, 95, 97, 100, 103, 101, 99, 97, 99, 101, 103, 106,
      108, 107, 105, 103, 102,
    ];
    high(3, 99);
    high(9, 104);
    low(5, 93);
    low(12, 96);
    low(21, 101);
    marks = [
      line(3, 8, 99, down ? "LL" : "HH", violet),
      line(9, 16, 104, "BOS", gold),
      line(12, 28, 96, down ? "LH" : "HL"),
    ];
    target = 16;
    if (fail) {
      closes.push(100, 98);
      tail = [95, 93, 94, 92, 89, 90, 88];
      marks[2] = line(12, 24, 96, "CHoCH", violet);
      action = 2;
    } else tail = [105, 107, 106, 109, 112, 111, 114];
    title = fail
      ? "Change of character"
      : down
        ? "Bearish continuation"
        : "Bullish continuation";
    detail = fail
      ? "The prior break was bullish. The protected higher low then failed on a close. The change warns of weakness, with additional lower closes in this example."
      : "After a pullback, price closed through the second swing extreme. The protected swing held on the next test and the trend extended.";
  } else {
    closes = [
      107, 105, 102, 100, 103, 106, 105, 108, 106, 104, 101, 100, 102, 105, 107,
      104, 103, 101, 100,
    ];
    low(3, 98);
    low(11, 98);
    low(18, 99);
    marks = [box(3, 26, 98, 100, down ? "Supply" : "Demand", violet)];
    target = 19;
    closes.push(103);
    low(19, 96);
    marks.push(
      line(16, 26, 95.4, down ? "Stop above wick" : "Stop below wick", gold),
    );
    tail = fail
      ? [101, 98, 95, 94, 96, 92, 91]
      : [105, 104, 107, 110, 109, 112, 113];
    if (fail) action = 2;
    title = fail
      ? "When confirmation fails"
      : down
        ? "Bearish engulfing at supply"
        : "Bullish engulfing at demand";
    detail = fail
      ? "Despite the initial reclaim, the next decline reached the buffered stop. Confirmation cannot remove loss risk."
      : "The rejection wick extends past the band. The new body covers the prior body and closes outside the band. The dashed line illustrates an invalidation buffer beyond the wick.";
  }
  const mirror = down && id !== 0;
  const cut = closes.length;
  const prices = closes.concat(tail);
  const shift = practice ? 7 + id * 3 + practice : 0;
  const price = (v) => +(shift + (mirror ? 200 - v : v)).toFixed(2);
  const bars = prices.map((c, i) => {
    const o = prices[i - 1] ?? c - 1;
    const lo =
      extremes[i]?.[0] ??
      Math.min(o, c) - [0.54, 0.35, 0.69, 0.42, 0.58][(i + practice) % 5];
    const hi =
      extremes[i]?.[1] ??
      Math.max(o, c) + [0.48, 0.68, 0.38, 0.57][(i + practice) % 4];
    return {
      open: price(o),
      close: price(c),
      low: price(mirror ? hi : lo),
      high: price(mirror ? lo : hi),
    };
  });
  const extra = practice
    ? Array.from({ length: practice + 2 }, (_, i) => {
        const open = bars[0].open,
          d = [-2, 1, -1, 0.4, 0];
        return {
          open: open + d[i],
          close: i === practice + 1 ? open : open + d[i + 1],
          low: open + Math.min(d[i], d[i + 1], 0) - 0.4,
          high: open + Math.max(d[i], d[i + 1], 0) + 0.5,
        };
      })
    : [];
  const n = extra.length;
  return {
    bars: extra.concat(bars),
    cut: cut + n,
    target: target + n,
    title,
    detail,
    action,
    marks: marks.map((m) => ({
      ...m,
      lo: price(mirror ? m.hi : m.lo),
      hi: price(mirror ? m.lo : m.hi),
      from: m.from + n,
      to: m.to + n,
    })),
  };
}
export const marking = [1, 0, 0, 0, 0, 0],
  forecast = [2, 2, 1, 0, 2, 1];
export function overlap(a, b, low, high) {
  const lo = Math.min(a, b),
    hi = Math.max(a, b);
  return (
    Math.max(0, Math.min(hi, high) - Math.max(lo, low)) /
    (Math.max(hi, high) - Math.min(lo, low))
  );
}
export function grade(id, s, selection) {
  if (id !== 0 && id !== 2) return selection[0] === s.target;
  const m = s.marks[0];
  return overlap(selection[0], selection[1], m.lo, m.hi) >= 0.5;
}
export const solved = (mask) => [1, 2, 4].filter((b) => mask & b).length;
export const mastered = (mask) => (mask & 127) === 127;
export function reward(mask) {
  return (mask & 8 ? 30 : 0) + solved(mask) * 20 + (mastered(mask) ? 60 : 0);
}
export const academyXP = (p) =>
  Object.values(p).reduce((n, m) => n + reward(m), 0);
