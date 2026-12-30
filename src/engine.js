import { prepare, starts, historySize, horizon, minute } from "./mtf.js";
export const N = 80,
  H = 20;
export const markets = ["Forex", "Gold", "Crypto", "Indices", "Other"];
function rng(key) {
  let s = 2166136261;
  for (const c of key) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return (s + 0.5) / 4294967296;
  };
}
export function scenario(key, data) {
  const r = rng(key);
  if (data) {
    const valid = starts(data.bars);
    if (!valid.length) throw Error("No valid one-minute scenario");
    const i = valid[Math.floor(r() * valid.length)];
    return { ...data, bars: data.bars.slice(i, i + historySize + horizon) };
  }
  const j = Math.floor(r() * 6),
    minutes = 1;
  let p = [1.09, 183, 2370, 64900, 5300, 22900][j],
    base =
      [0.0007, 0.001, 0.0017, 0.004, 0.0012, 0.0014][j] *
      Math.sqrt(minutes / 15);
  let vol = base,
    anchor = p,
    drift = 0,
    left = 0;
  const start =
    Date.UTC(2017, 0, 1) +
    Math.floor(r() * 2500) * 86400000 +
    (1 + Math.floor(r() * 15)) * 15 * minute;
  const normal = () =>
    Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r());
  const bars = [];
  for (let i = 0; i < historySize + horizon; i++) {
    if (left-- <= 0) {
      anchor = p;
      drift = [-0.52, 0, 0, 0.52][Math.floor(r() * 4)];
      left = 10 + Math.floor(r() * 19);
    }
    const z = normal(),
      open = p;
    const pull = drift === 0 ? -0.24 * Math.log(p / anchor) : 0;
    p *= Math.exp(vol * (z + drift) + pull - (vol * vol) / 2);
    let high = Math.max(p, open) * Math.exp(vol * (0.08 + 0.64 * r())),
      low = Math.min(p, open) * Math.exp(-vol * (0.08 + 0.64 * r()));
    if (i > 8 && r() < 0.09) {
      const recent = bars.slice(-8);
      if (p < open)
        high = Math.max(
          high,
          Math.max(...recent.map((b) => b.high)) * (1 + vol * 0.3),
        );
      else
        low = Math.min(
          low,
          Math.min(...recent.map((b) => b.low)) * (1 - vol * 0.3),
        );
    }
    bars.push({
      timestamp: start + i * minutes * 60000,
      open,
      close: p,
      high,
      low,
      volume: Math.round((1500 * (0.3 + r() + Math.abs(z)) * vol) / base),
    });
    vol = Math.min(
      base * 2.6,
      Math.sqrt(0.08 * base ** 2 + 0.78 * vol ** 2 + 0.14 * (vol * z) ** 2),
    );
  }
  return {
    asset: ["EUR/USD", "GBP/JPY", "XAU/USD", "BTC/USD", "S&P 500", "Nifty 50"][
      j
    ],
    market: markets[[0, 0, 1, 2, 3, 3][j]],
    frame: "1m",
    bars,
    sim: true,
  };
}
export function normalize(data) {
  const entry = data.bars[historySize - 1].close;
  return data.bars.map((b) => ({
    ...b,
    open: (b.open / entry) * 100,
    high: (b.high / entry) * 100,
    low: (b.low / entry) * 100,
    close: (b.close / entry) * 100,
  }));
}
// The benchmark never follows the selected viewport.
export function mask(data) {
  return prepare(normalize(data), 15).live(horizon);
}
export function settle(minutes, p, streak) {
  const benchmark = prepare(minutes, 15).live(horizon);
  return score(benchmark, p, streak, minutes.slice(historySize));
}
export function ema(a, n) {
  let v = a[0].close;
  return a.map((b) => (v += ((b.close - v) * 2) / (n + 1)));
}
export function rsi(a) {
  let g = 0,
    l = 0;
  return a.map((b, i) => {
    const d = b.close - (a[i - 1]?.close ?? b.close);
    g = g * (i > 14 ? 13 / 14 : 1) + Math.max(0, d);
    l = l * (i > 14 ? 13 / 14 : 1) + Math.max(0, -d);
    return i < 14 ? NaN : g + l ? (100 * g) / (g + l) : 50;
  });
}
export function atr(a) {
  return Math.max(
    0.000001,
    a
      .slice(N - 14, N)
      .reduce(
        (s, b, i) =>
          s +
          Math.max(
            b.high - b.low,
            Math.abs(b.high - a[N - 15 + i].close),
            Math.abs(b.low - a[N - 15 + i].close),
          ),
        0,
      ) / 14,
  );
}
export function describe(a) {
  const e = ema(a, 20),
    f = ema(a, 50),
    v = atr(a),
    trend = Math.abs(e[N - 1] - f[N - 1]) > v ? "Trending" : "Ranging";
  const end = a.at(-1).close;
  return {
    trend,
    bias: Math.sign(e[N - 1] - f[N - 1]),
    text:
      "At entry, EMA 20 was " +
      (e[N - 1] > f[N - 1] ? "above" : "at or below") +
      " EMA 50 and RSI was " +
      rsi(a)[N - 1].toFixed(0) +
      ". " +
      (end > Math.max(...a.slice(N - 20, N).map((b) => b.high))
        ? "Price closed above the prior 20-bar high"
        : end < Math.min(...a.slice(N - 20, N).map((b) => b.low))
          ? "Price closed below the prior 20-bar low"
          : "Price finished within the prior 20-bar range") +
      " (" +
      (end - 100).toFixed(3) +
      "%).",
  };
}
export function score(a, p, streak, execution) {
  const { side, lev, sl, tp, path } = p,
    v = atr(a),
    future = path.length || !execution ? a.slice(N) : execution,
    sketch = path.length > 0;
  let hit = future.length,
    reason = "Time exit",
    exit = future.at(-1).close,
    accuracy = 0,
    error = 0;
  if (sketch) {
    future.forEach((b, i) => {
      if (Math.sign(path[i] - 100) === Math.sign(b.close - 100)) accuracy++;
      error += (path[i] - b.close) ** 2 / H;
    });
    accuracy /= H;
    error = Math.sqrt(error) / v;
  } else
    for (const [i, b] of future.entries()) {
      const stop = side === 1 ? b.low <= sl : b.high >= sl,
        target = side === 1 ? b.high >= tp : b.low <= tp;
      if (stop || target) {
        hit = i + 1;
        const gapTarget = side * (b.open - tp) >= 0;
        const loss = stop && !gapTarget;
        reason = loss ? "Stop loss" : "Take profit";
        exit = loss ? (side * (b.open - sl) < 0 ? b.open : sl) : tp;
        break;
      }
    }
  const rr = sketch ? 0 : Math.abs((tp - 100) / (sl - 100)),
    pct = sketch ? 0 : Math.max(-100, (exit - 100) * side * lev);
  const quality = 0.6 * accuracy + 0.4 / (1 + error);
  const win = sketch ? quality >= 0.6 : pct > 0;
  const mult = 1 + Math.min(streak, 5) * 0.1;
  const points = Math.round(
    (sketch
      ? 200 * quality
      : win
        ? 60 +
          Math.min(80, 40 * pct) +
          Math.min(60, (20 * (pct / lev)) / Math.abs(sl - 100))
        : 5) * mult,
  );
  return {
    hit,
    reason: sketch ? "Path match" : reason,
    exit,
    accuracy,
    error,
    quality,
    win,
    points,
    pct,
    rr,
    mult,
    sketch,
  };
}
export function defaults(a, side = 1) {
  const risk = Math.min(40, 1.6 * atr(a));
  return {
    side,
    lev: 2,
    sl: 100 - side * risk,
    tp: 100 + side * 2 * risk,
    path: [],
  };
}
export function equity(rows) {
  let balance = 10000,
    peak = balance;
  for (const r of rows) {
    balance *= 1 + r.pct / 100;
    peak = Math.max(peak, balance);
  }
  const failed = balance <= peak * 0.95 + 1e-8;
  return { balance, peak, failed, finished: failed || balance >= 11000 - 1e-8 };
}
