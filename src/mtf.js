export const frames = {
  "1m": 1,
  "5m": 5,
  "15m": 15,
  "1H": 60,
  "4H": 240,
};
export const minute = 60000,
  historySize = 80 * 240,
  horizon = 20 * 15;
export function bucket(timestamp, size) {
  const ms = size * minute;
  return Math.floor(timestamp / ms) * ms;
}
// All source timestamps are minute opens. The cutoff is exclusive.
export function aggregate(bars, size, cutoff) {
  const out = [];
  for (const bar of bars) {
    if (bar.timestamp + minute > cutoff) break;
    const timestamp = bucket(bar.timestamp, size),
      tail = out.at(-1);
    if (!tail || tail.timestamp !== timestamp) out.push({ ...bar, timestamp });
    else {
      tail.high = Math.max(tail.high, bar.high);
      tail.low = Math.min(tail.low, bar.low);
      tail.close = bar.close;
      tail.volume += bar.volume;
    }
  }
  return out;
}
// Include at most 80 entry buckets. Rebuild only the unfinished tail on replay.
export function prepare(bars, size) {
  const cutoff = bars[historySize - 1].timestamp + minute;
  const past = aggregate(bars, size, cutoff).slice(-80);
  const last = past.at(-1);
  return {
    past,
    cutoff,
    size,
    live: (elapsed) => {
      if (!elapsed) return past;
      const until = cutoff + Math.min(elapsed, horizon) * minute;
      const additions = aggregate(
        bars.slice(historySize, historySize + elapsed),
        size,
        until,
      );
      const head = additions[0];
      if (!head || head.timestamp !== last.timestamp)
        return past.concat(additions);
      return past.slice(0, -1).concat(
        {
          ...last,
          high: Math.max(last.high, head.high),
          low: Math.min(last.low, head.low),
          close: head.close,
          volume: last.volume + head.volume,
        },
        additions.slice(1),
      );
    },
  };
}
// Support market closures in prior history. Require an uninterrupted execution window.
export function starts(bars) {
  const valid = [];
  let run = 0;
  for (let i = 0; i < bars.length; i++) {
    if (i && bars[i].timestamp - bars[i - 1].timestamp === minute) run++;
    else run = 0;
    const cut = i - horizon + 1;
    if (
      cut >= historySize &&
      run >= horizon &&
      bars[cut].timestamp % (15 * minute) === 0
    )
      valid.push(cut - historySize);
  }
  return valid;
}
