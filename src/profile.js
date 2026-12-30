export function read(key, def) {
  try {
    return JSON.parse(localStorage.getItem("cq:" + key) ?? "null") ?? def;
  } catch {
    return def;
  }
}
export function save(key, val) {
  try {
    localStorage.setItem("cq:" + key, JSON.stringify(val));
    return true;
  } catch {
    return false;
  }
}
export { beep } from "./synth.js";
export function stats(rows) {
  const trades = rows.filter((r) => !r.sketch),
    sum = (rs) => rs.reduce((s, r) => s + r.pct, 0);
  const gains = sum(trades.filter((r) => r.pct > 0)),
    loss = -sum(trades.filter((r) => r.pct < 0));
  return [
    rows.length,
    rows.length
      ? Math.round((rows.filter((r) => r.win).length * 100) / rows.length) + "%"
      : "—",
    trades.length
      ? (trades.reduce((s, r) => s + r.rr, 0) / trades.length).toFixed(2)
      : "—",
    loss ? (gains / loss).toFixed(2) : gains ? "∞" : "—",
  ];
}
