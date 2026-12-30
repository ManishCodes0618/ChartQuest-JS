import Papa from "papaparse";
import { starts, minute } from "./mtf.js";
export function parse(raw, asset, frame, market) {
  const rows = Papa.parse(raw.trim(), { skipEmptyLines: "greedy" });
  if (rows.errors.length) throw Error(rows.errors[0].message);
  const head = rows.data.shift().map((s) =>
    s
      .trim()
      .toLowerCase()
      .replace(/^\d+\. /, ""),
  );
  const cols = [
    ["timestamp", "date", "datetime", "time"],
    ["open"],
    ["high"],
    ["low"],
    ["close"],
    ["volume", "tick_volume"],
  ].map((names) => head.findIndex((c) => names.includes(c)));
  if (cols.slice(0, 5).includes(-1))
    throw Error(
      "Expected date or timestamp, open, high, low, close and optional volume.",
    );
  const bars = rows.data
    .map((row, i) => {
      const [t, ...values] = cols.map((c) => (c < 0 ? "0" : row[c]?.trim()));
      const [open, high, low, close, volume] = values.map((v) =>
        v ? Number(v) : NaN,
      );
      const timestamp = /^\d{10,13}$/.test(t)
        ? Number(t) * (t.length === 10 ? 1000 : 1)
        : Date.parse(
            t?.replace(" ", "T") +
              (/^\d{4}-\d\d-\d\d[ T][\d:.]+$/.test(t) ? "Z" : ""),
          );
      if (
        !t ||
        !Number.isFinite(new Date(timestamp).getTime()) ||
        ![open, high, low, close, volume].every(Number.isFinite) ||
        low <= 0 ||
        volume < 0 ||
        low > Math.min(open, close) ||
        high < Math.max(open, close)
      )
        throw Error("Invalid row " + (i + 2));
      return { timestamp, open, high, low, close, volume };
    })
    .sort((a, b) => a.timestamp - b.timestamp);
  if (
    frame !== "1m" ||
    bars.some(
      (b, i) =>
        b.timestamp % minute !== 0 ||
        (i > 0 && bars[i - 1].timestamp === b.timestamp),
    )
  )
    throw Error("Use unique 1m candles timestamped at the minute open.");
  if (!starts(bars).length)
    throw Error(
      "Need 19,200 prior minutes plus 300 continuous 1m candles starting on a quarter hour. Try at least 19,515 rows.",
    );
  return { asset, frame, market, bars, sim: false };
}
