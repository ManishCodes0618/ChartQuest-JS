import { prepare, horizon, frames } from "./mtf.js";
import { useState, useEffect, useMemo, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Zap,
  Flame,
  Shield,
  CalendarDays,
  House,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
  ChartNoAxesCombined,
  Trophy,
  Timer,
  Upload,
  SlidersHorizontal,
  LockKeyhole,
  X,
  PencilLine,
  ChartCandlestick,
  SkipForward,
  Eye,
  Info,
} from "lucide-react";
import {
  equity,
  scenario,
  normalize,
  defaults,
  describe,
  settle,
  N,
  H,
  markets,
} from "./engine.js";
import { read, save, stats, beep } from "./profile.js";
import { parse } from "./data.js";
import { Chart } from "./Chart.jsx";
import "./style.css";
import { Lobby, Intro, AudioBar } from "./Lobby.jsx";
import { audioSettings, hoverSound } from "./synth.js";
import { Academy } from "./Academy.jsx";
import { academyXP, mastered } from "./patterns.js";
import { lessons } from "./lessons.js";
const modes = ["Quick Play", "Survival", "Daily Challenge"],
  today = () => new Date().toISOString().slice(0, 10);
const player = read(
  "player",
  "Pilot-" + Math.random().toString(36).slice(2, 10).padEnd(8, "0"),
);
save("player", player);
const total = (rs) => rs.reduce((s, r) => s + r.points, 0);
const cash = (v) =>
  "$" + v.toLocaleString("en-US", { maximumFractionDigits: 2 });
const signed = (v) => (v > 0 ? "+" : "") + v.toFixed(2) + "%";
const sign = (v) => (v >= 0 ? "green" : "red");
const online = location.protocol.startsWith("http");
function App() {
  const [progress, track] = useState(() => read("academy1", {}));
  const [storage, storeOk] = useState(true);
  function change(p) {
    track(p);
    storeOk(save("academy1", p));
  }
  const [screen, go] = useState("intro");
  const [started, start] = useState(false);
  const [volume, volumeSet] = useState(() => read("volume", 38));
  function move(to) {
    show("");
    go(to);
    window.scrollTo(0, 0);
  }
  function adjust(on, v) {
    mute(on);
    volumeSet(v);
    save("volume", v);
    save("audio", on);
    audioSettings(on, v);
    if (on && !sound) beep(620, 0.08);
  }
  const [mode, M] = useState(0),
    [seed, S] = useState(Math.random() + ""),
    [day, D] = useState(today),
    [idx, I] = useState(0);
  const [history, log] = useState(() => read("history", [])),
    [rows, record] = useState([]),
    [picks, store] = useState([]);
  const [modal, show] = useState(""),
    [sound, mute] = useState(read("audio", true)),
    [timer, time] = useState(false),
    [data, load] = useState();
  const [serverAvailable, available] = useState(false);
  useEffect(() => {
    if (online)
      fetch("/daily")
        .then((r) => r.json())
        .then((d) => available(Array.isArray(d)))
        .catch(() => {});
  }, []);
  const [board, rank] = useState([]),
    [shared, connect] = useState(false),
    [error, warn] = useState(""),
    [status, report] = useState("");
  const xp = total(history) + academyXP(progress),
    level = Math.floor(xp / 500) + 1,
    title = ["Retail", "Chartist", "Quant", "Market Maker"][
      xp >= 10000 ? 3 : xp >= 4000 ? 2 : xp >= 1000 ? 1 : 0
    ];
  const { balance, peak, failed, finished: survivalDone } = equity(rows);
  const finished =
    mode === 1 ? survivalDone : rows.length === (mode === 2 ? 3 : 5);
  const streak = rows.reduce((s, r) => (r.win ? s + 1 : 0), 0);
  const round = useMemo(
    () =>
      scenario(
        (mode === 2 ? day : seed) + "-" + idx,
        mode === 2 ? undefined : data,
      ),
    [seed, day, idx, mode, data],
  );
  function reset(m) {
    start(true);
    move("game");
    M(m);
    I(0);
    S(Math.random() + "");
    D(today());
    record([]);
    store([]);
    show("");
    report("");
    warn("");
  }
  async function leaderboard(post = false) {
    const local = read("boardMTF" + today(), []);
    rank(local);
    connect(false);
    if (!online) return;
    try {
      const r = await fetch(
        "/daily",
        post
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ player, date: day, picks }),
            }
          : {},
      );
      if (!r.ok) throw Error();
      const arr = await r.json();
      if (!Array.isArray(arr)) throw Error();
      rank(arr);
      connect(true);
      if (post) report("Submitted • First score counts");
    } catch {
      if (post) report("Submission failed. Check server or UTC date.");
    }
  }
  function finish(row, p) {
    const all = [...history, row],
      next = [...rows, row];
    log(all);
    record(next);
    store([...picks, p]);
    if (!save("history", all))
      report("Storage unavailable • This session only");
    if (mode === 2 && next.length === 3 && !read("boardMTF" + day, null))
      save("boardMTF" + day, [{ player, points: total(next) }]);
  }
  const nav = ["Menu", "Analytics", "Leaderboard"];
  const audio = { sound, volume, adjust };
  const game = screen === "game",
    inside = game || screen === "academy";
  function choose(i) {
    if (started && mode === i && !finished) {
      move("game");
      return;
    }
    if (
      started &&
      !finished &&
      mode !== i &&
      !confirm(
        "End your current session and switch modes? Completed rounds stay in Analytics.",
      )
    )
      return;
    reset(i);
  }
  function play() {
    audioSettings(sound, volume);
    beep(520, 0.095);
    move("menu");
  }
  return (
    <div
      className="app"
      onClickCapture={(e) => {
        if (
          screen === "intro" ||
          !(e.target instanceof Element) ||
          !e.target.closest("button") ||
          e.target.closest(".audio-bar")
        )
          return;
        if (screen === "menu" || e.target.closest("header")) beep(490, 0.065);
      }}
      onMouseOver={(e) => {
        if (screen === "intro" || !(e.target instanceof Element)) return;
        const btn = e.target.closest("header button,.hub-links button");
        if (
          btn &&
          !(e.relatedTarget instanceof Node && btn.contains(e.relatedTarget))
        )
          hoverSound();
      }}
    >
      {screen === "intro" && <Intro {...audio} play={play} />}
      {screen !== "intro" && (
        <header>
          <div className="shell flex items-center">
            <button
              aria-label={inside ? "Main menu" : "ChartQuest title screen"}
              title={inside ? "Main menu" : "Title screen"}
              onClick={() => move(inside ? "menu" : "intro")}
              className="brand"
            >
              <span>
                <Zap fill="currentColor" size={23} />
              </span>
              Chart<b>Quest</b>
            </button>
            <nav>
              {[House, ChartNoAxesCombined, Trophy].map((Icon, i) => (
                <button
                  key={i}
                  className={
                    modal === nav[i] || (!i && !nav.includes(modal))
                      ? "current"
                      : ""
                  }
                  onClick={() => {
                    if (!i) {
                      move(inside ? "menu" : "intro");
                      return;
                    }
                    show(nav[i]);
                    if (i === 2) leaderboard();
                  }}
                >
                  <Icon size={17} />
                  {i === 0 && !inside ? "Home" : nav[i]}
                </button>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-4">
              <AudioBar {...audio} />
              <button className="profile" onClick={() => show("Analytics")}>
                <span className="avatar">{level}</span>
                <div>
                  {title}
                  <small>{xp} XP</small>
                </div>
              </button>
            </div>
          </div>
        </header>
      )}
      {screen === "menu" && (
        <Lobby
          learn={() => move("academy")}
          done={lessons.filter((_, i) => mastered(progress[i])).length}
          {...{ choose, xp, level, title }}
          open={(name) => {
            warn("");
            show(name);
          }}
          win={stats(history)[1]}
          rounds={history.length}
          resume={started && !finished ? mode : -1}
        />
      )}
      {screen === "academy" && (
        <Academy {...{ progress, change, storage }} back={() => move("menu")} />
      )}
      {started && (
        <main
          style={game ? undefined : { display: "none" }}
          className={game ? "shell scene" : "shell"}
        >
          <div className="match flex items-center justify-between">
            <div className="tabs">
              {[Zap, Shield, CalendarDays].map((Icon, i) => (
                <button
                  key={i}
                  className={mode === i ? "active" : ""}
                  onClick={() => {
                    if (mode !== i) {
                      if (
                        rows.length &&
                        !finished &&
                        !confirm(
                          "Start a new session? Completed rounds stay in Analytics.",
                        )
                      )
                        return;
                      reset(i);
                    }
                  }}
                >
                  <Icon size={16} />
                  {modes[i]}
                </button>
              ))}
            </div>
            <div className="round flex items-center gap-3">
              <strong>
                Round {idx + 1}
                {mode !== 1 && <span> / {mode === 2 ? 3 : 5}</span>}
              </strong>
              {mode !== 1 && (
                <div className="steps">
                  {Array.from({ length: mode === 2 ? 3 : 5 }, (_, i) => (
                    <i
                      key={i}
                      style={{
                        background: rows[i]
                          ? rows[i].win
                            ? "#34d6ac"
                            : "#ff697c"
                          : i === idx
                            ? "var(--lime)"
                            : "",
                      }}
                    />
                  ))}
                </div>
              )}
              <div className="fire">
                <Flame size={17} fill="currentColor" /> {streak}{" "}
                <span>streak</span>
              </div>
              <button
                title="Import CSV or configure timer"
                onClick={() => {
                  show("Settings");
                  warn("");
                }}
              >
                <SlidersHorizontal size={18} />
              </button>
            </div>
          </div>
          {mode !== 0 && (
            <div className="notice">
              {mode === 1
                ? "Survival   •   Target $11,000   /   Trailing floor " +
                  cash(peak * 0.95) +
                  "   /   Checked at settlement"
                : day +
                  " UTC   •   3 shared simulations   /   First completed score counts"}
            </div>
          )}
          <Round
            key={seed + idx}
            {...{
              round,
              paused: !game,
              serverAvailable,
              mode,
              streak,
              sound,
              timer,
              finish,
              finished,
              failed,
              rows,
              status,
            }}
            settings={() => {
              show("Settings");
              warn("");
            }}
            next={() => (finished ? reset(mode) : I(idx + 1))}
            submit={() => {
              show("Leaderboard");
              leaderboard(true);
            }}
          />
          <div className="summary panel">
            {[
              "Session score",
              "Win rate",
              "Virtual equity",
              "Round history",
            ].map((n, i) => (
              <div key={n}>
                <small>{n}</small>
                {i === 3 ? (
                  <div className="history">
                    {rows.length ? (
                      rows.slice(-6).map((r, j) => (
                        <b key={j} className={r.win ? "green" : "red"}>
                          {r.win ? "W" : "L"}
                        </b>
                      ))
                    ) : (
                      <span>Awaiting first call</span>
                    )}
                  </div>
                ) : (
                  <strong>
                    {[total(rows) + " pts", stats(rows)[1], cash(balance)][i]}
                  </strong>
                )}
              </div>
            ))}
          </div>
          <footer>
            <span>
              <i />
              {round.sim ? "Simulated market" : "Imported CSV"} · 1m execution ·
              5h horizon
            </span>
            <button onClick={() => show("How to play")}>
              <Info size={14} /> How to play
            </button>
          </footer>
        </main>
      )}
      {modal && (
        <div
          className="veil"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) show("");
          }}
        >
          <article className="panel">
            <div className="between">
              <h2>{modal}</h2>
              <button aria-label="Close" onClick={() => show("")}>
                <X />
              </button>
            </div>
            {modal === "Analytics" ? (
              <>
                <p>
                  {title} · Level {level} · {xp} XP
                </p>
                <progress value={xp % 500} max="500" />
                <p>{500 - (xp % 500)} XP to next level</p>
                <div className="overflow-auto">
                  <table>
                    <thead>
                      <tr>
                        {["Segment", "Plays", "Wins %", "Avg R:R", "PF"].map(
                          (n) => (
                            <th key={n}>{n}</th>
                          ),
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        "Overall",
                        ...markets,
                        "Trending",
                        "Ranging",
                        "Sketch",
                        "Trade",
                      ].map((n) => {
                        const rs = history.filter(
                          (r) =>
                            n === "Overall" ||
                            n === r.market ||
                            n === r.trend ||
                            n === (r.sketch ? "Sketch" : "Trade"),
                        );
                        return (
                          <tr key={n}>
                            <td>{n}</td>
                            {stats(rs).map((s, i) => (
                              <td key={i}>{s}</td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p>
                  Profit factor uses gross positive and negative trade returns.
                  Sketches only affect plays and win rate.
                </p>
                <h3>Trading Academy · {academyXP(progress)} XP</h3>
                {lessons.map((l, i) =>
                  mastered(progress[i]) ? (
                    <p key={i} className="lime">
                      ★ Concept Mastered · {l.title}
                    </p>
                  ) : null,
                )}
                <h3>Badges</h3>
                {["Sniper Entry", "Trend Follower", "Caught the Knife"].map(
                  (n) => (
                    <p
                      key={n}
                      className={
                        history.some((r) => r.badge === n) ? "lime" : ""
                      }
                    >
                      {history.some((r) => r.badge === n) ? "★" : "☆"} {n}
                    </p>
                  ),
                )}
              </>
            ) : modal === "Leaderboard" ? (
              <>
                <p>
                  {today()} UTC · {shared ? "Shared server" : "Local scores"} ·{" "}
                  {player}
                </p>
                {board.map((b, i) => (
                  <div key={i} className="between row">
                    <strong>
                      #{i + 1}　{b.player}
                    </strong>
                    <b className="lime">{b.points} pts</b>
                  </div>
                ))}
                {!board.length && (
                  <p>Complete three Daily Challenge rounds to set a score.</p>
                )}
                {status && <p>{status}</p>}
                {!shared && (
                  <p>
                    Run the bundled Node server to share scores with other
                    players.
                  </p>
                )}
              </>
            ) : modal === "Settings" ? (
              <>
                <label className="between row">
                  30-second analysis timer
                  <input
                    type="checkbox"
                    checked={timer}
                    onChange={() => time(!timer)}
                  />
                </label>
                <p>
                  Applies immediately during analysis. The timer locks the
                  current call automatically.
                </p>
                <h3>Historical data</h3>
                <p>
                  Import 19,515+ one-minute candles (including a continuous 5h
                  window) with timestamp, open, high, low, close and optional
                  volume. Files stay on this device. Import starts a new Quick
                  Play session.
                </p>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    try {
                      const data = parse(
                        await f.get("file").text(),
                        String(f.get("asset")),
                        String(f.get("frame")),
                        String(f.get("market")),
                      );
                      load(data);
                      reset(0);
                    } catch (err) {
                      warn(String(err));
                    }
                  }}
                >
                  <input
                    name="asset"
                    placeholder="Ticker, e.g. XAU/USD"
                    required
                  />
                  <select name="market">
                    {markets.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                  <select name="frame">
                    {["1m"].map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                  <input name="file" type="file" accept=".csv" required />
                  {error && <p className="red">{error}</p>}
                  <button className="cta">
                    <Upload size={17} /> Import & play
                  </button>
                </form>
                <button
                  className="sub"
                  onClick={() => {
                    load(undefined);
                    reset(mode);
                  }}
                >
                  Restart with simulations
                </button>
              </>
            ) : (
              <>
                <p>
                  The last close is indexed to 100. Choose Long for a rise or
                  Short for a fall. Drag TP and SL to set exits, then lock your
                  prediction. If both levels trade inside one bar, the stop wins
                  unless the open already reached the target.
                </p>
                <p>
                  Sketch from the left edge of the shaded area to its right
                  edge. Missing trailing bars hold the final value. Direction
                  from entry counts for 60% and path fit for 40%. Score 60% to
                  win.
                </p>
                <p>
                  Zoom with + and −, then drag to pan. Reset returns to entry.
                  Use the horizontal or diagonal line tool to mark levels. Every
                  view shares a five-hour horizon. Sketch points are scored at
                  each 15m close. During replay the lower timeframes scroll.
                  Switch back to 15m to see your full path.
                </p>
                <p>
                  Quick Play lasts five rounds. Survival is trade only. Reach
                  $11,000 before losing 5% from peak settled equity. Daily uses
                  the same three charts worldwide each UTC day.
                </p>
                <p>
                  Win streaks add 10% per win up to 50%. Every point earns one
                  XP. Use the sliders above the chart to import CSV files or
                  enable timed rounds.
                </p>
              </>
            )}
          </article>
        </div>
      )}
    </div>
  );
}
function Round({
  paused,
  round,
  serverAvailable,
  mode,
  streak,
  sound,
  timer,
  finish,
  finished,
  failed,
  rows,
  status,
  settings,
  next,
  submit,
}) {
  const minutes = useMemo(() => normalize(round), [round]);
  const [frame, changeFrame] = useState("15m");
  const benchmark = useMemo(() => prepare(minutes, 15), [minutes]);
  const a = benchmark.past;
  const view = useMemo(() => prepare(minutes, frames[frame]), [minutes, frame]);
  const [p, set] = useState(() => defaults(a)),
    [draw, sketch] = useState(false),
    [count, C] = useState(-1),
    [speed, speedSet] = useState(2),
    [reveal, show] = useState(false),
    [seconds, T] = useState(timer ? 30 : -1);
  const game = useRef(null),
    locked = useRef(false),
    settled = useRef(false),
    [bonus, B] = useState(streak);
  const active = count < 0,
    ended = count === horizon;
  const r = useMemo(
    () => (active ? null : settle(minutes, p, bonus)),
    [active, minutes, p, bonus],
  );
  const elapsed = Math.max(0, count);
  const candles = useMemo(() => view.live(elapsed), [view, elapsed]);
  const info = describe(ended ? benchmark.live(horizon) : a);
  function lock() {
    if (locked.current) return;
    locked.current = true;
    B(streak);
    if (innerWidth <= 910) game.current?.scrollIntoView({ block: "start" });
    if (draw)
      set({
        ...p,
        path: Array.from(
          { length: H },
          (_, i) => p.path[i] ?? p.path.at(-1) ?? 100,
        ),
      });
    if (sound) beep(530, 0.14);
    C(0);
  }
  useEffect(() => {
    if (paused || !active || seconds < 0) return;
    if (!seconds) {
      lock();
      return;
    }
    const id = setTimeout(() => T(seconds - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds, active, paused]);
  useEffect(() => {
    if (!r || paused) return;
    if (ended) {
      if (settled.current) return;
      settled.current = true;
      const badge =
        !r.win || draw
          ? ""
          : r.reason === "Take profit" && r.rr >= 2 - 1e-8
            ? "Sniper Entry"
            : info.bias === p.side && info.trend === "Trending"
              ? "Trend Follower"
              : p.side === 1 && a[N - 10].close > 100
                ? "Caught the Knife"
                : "";
      finish(
        {
          ...r,
          badge,
          trend: info.trend,
          asset: round.asset,
          market: round.market,
          mode,
        },
        p,
      );
      if (sound) beep(r.win ? 900 : 155, 0.35);
      return;
    }
    const id = setTimeout(() => {
      if (sound && (count % 15 === 14 || (!draw && r.hit === count + 1))) {
        const hit = !draw && r.hit === count + 1;
        beep(hit ? (r.win ? 830 : 156) : 360, hit ? 0.23 : 0.035);
      }
      C(count + 1);
    }, 100 / speed);
    return () => clearTimeout(id);
  }, [count, speed, sound, paused]);
  useEffect(() => {
    if (active) T(timer ? 30 : -1);
  }, [timer]);
  function side(s) {
    if (s !== p.side) set({ ...p, side: s, sl: 200 - p.sl, tp: 200 - p.tp });
  }
  const risk = Math.abs(p.sl - 100),
    reward = Math.abs(p.tp - 100);
  return (
    <div className="game" ref={game}>
      <Chart
        a={candles}
        frame={frame}
        changeFrame={changeFrame}
        cutoff={view.cutoff}
        riskBars={a}
        p={p}
        set={set}
        draw={draw}
        count={Math.max(count, 0)}
        locked={!active}
        hit={r && !draw && count >= r.hit ? r.hit : 0}
      />
      <aside className="panel">
        {active ? (
          <>
            <div className="between">
              <h2>Prediction</h2>
              <button title="Timer settings" onClick={settings}>
                <Timer size={16} /> {seconds < 0 ? "Off" : seconds + "s"}
              </button>
            </div>
            <div className="switch">
              {[ChartCandlestick, PencilLine].map((Icon, i) => (
                <button
                  key={i}
                  disabled={i === 1 && mode === 1}
                  title={mode === 1 ? "Survival requires a trade" : ""}
                  className={draw === !!i ? "chosen" : ""}
                  onClick={() => {
                    sketch(!!i);
                    set({ ...p, path: [] });
                  }}
                >
                  <Icon size={16} />
                  {i ? "Sketch" : "Trade"}
                </button>
              ))}
            </div>
            {draw ? (
              <>
                <h3>Sketch 20 × 15m closes</h3>
                <p>
                  Drag across the shaded area. Start at the last close and trace
                  where you think price will go.
                </p>
                <progress max={20} value={p.path.length} />
                <p>
                  {p.path.length} / 20 bars · Any remaining bars hold your last
                  price.
                </p>
                <button className="sub" onClick={() => set({ ...p, path: [] })}>
                  Clear path
                </button>
              </>
            ) : (
              <>
                <div className="label">Direction</div>
                <div className="sides">
                  {[ArrowUpRight, ArrowDownRight].map((Icon, i) => (
                    <button
                      key={i}
                      className={
                        (i ? "short" : "long") +
                        (p.side === (i ? -1 : 1) ? " picked" : "")
                      }
                      onClick={() => side(i ? -1 : 1)}
                    >
                      <Icon size={21} />
                      {i ? "Short" : "Long"}
                    </button>
                  ))}
                </div>
                <div className="between">
                  <div className="label">Leverage</div>
                  <b className="factor">{p.lev}×</b>
                </div>
                <input
                  aria-label="Leverage"
                  type="range"
                  min="1"
                  max="10"
                  value={p.lev}
                  style={{
                    background: `linear-gradient(to right,var(--lime) ${((p.lev - 1) * 100) / 9}%,#2b3341 0)`,
                  }}
                  onChange={(e) => set({ ...p, lev: Number(e.target.value) })}
                />
                <div className="between ends">
                  <small>1×</small>
                  <small>10×</small>
                </div>
                <div className="box">
                  <div className="between">
                    <span>
                      <i className="up" />
                      Take profit
                    </span>
                    <b className="green">{signed(reward * p.lev)}</b>
                  </div>
                  <div className="between">
                    <span>
                      <i className="down" />
                      Stop loss
                    </span>
                    <b className="red">{signed(-risk * p.lev)}</b>
                  </div>
                  <div className="between">
                    <span>Risk / reward</span>
                    <b>1 : {(reward / risk).toFixed(2)}</b>
                  </div>
                </div>
              </>
            )}
            <button
              disabled={draw && !p.path.length}
              className="cta mt-auto"
              onClick={lock}
            >
              <LockKeyhole size={17} />
              Lock prediction
              <ArrowRight className="ml-auto" size={18} />
            </button>
          </>
        ) : !ended ? (
          <>
            <h2>Bar replay</h2>
            <p>
              Elapsed {count} / 300 min · {frame} view
            </p>
            <progress max={horizon} value={count} />
            <div className="switch">
              {[1, 2, 5].map((s) => (
                <button
                  key={s}
                  className={s === speed ? "chosen" : ""}
                  onClick={() => speedSet(s)}
                >
                  {s}×
                </button>
              ))}
            </div>
            {r && !draw && count >= r.hit && (
              <h3 className={sign(r.pct)}>
                {r.reason} · Minute {r.hit}
              </h3>
            )}
            <button className="cta mt-auto" onClick={() => C(horizon)}>
              Skip replay <SkipForward size={17} />
            </button>
          </>
        ) : (
          r && (
            <>
              <div className="between">
                <h2 className={r.win ? "green" : "red"}>
                  {draw
                    ? (r.quality * 100).toFixed(1) + "% match"
                    : signed(r.pct)}
                </h2>
                <b className="lime">+{r.points} XP</b>
              </div>
              <strong>
                {draw
                  ? "Direction " +
                    Math.round(r.accuracy * 100) +
                    "% · Error " +
                    r.error.toFixed(2) +
                    " ATR"
                  : (p.side === 1 ? "Long" : "Short") +
                    " · " +
                    r.reason +
                    " · Minute " +
                    r.hit}
              </strong>
              <small>
                {r.mult.toFixed(1)}× streak multiplier{" "}
                {rows.at(-1)?.badge && " · ★ " + rows.at(-1)?.badge}
              </small>
              <div className="box">
                <b>Technical breakdown · 15m</b>
                <p>{info.text}</p>
              </div>
              {reveal ? (
                <p>
                  {round.asset} · 1m base ·{" "}
                  {new Date(benchmark.cutoff)
                    .toISOString()
                    .slice(0, 16)
                    .replace("T", " ")}{" "}
                  UTC · {round.sim ? "Simulated" : "CSV"}
                </p>
              ) : (
                <button className="sub" onClick={() => show(true)}>
                  <Eye size={16} /> Reveal market
                </button>
              )}
              {finished && (
                <strong>
                  {mode === 1
                    ? failed
                      ? "Drawdown limit reached"
                      : "Target reached"
                    : modes[mode] + " complete"}{" "}
                  · {total(rows)} pts
                </strong>
              )}
              {finished && mode === 2 && serverAvailable && (
                <button className="sub" onClick={submit}>
                  Submit to shared board <Trophy size={15} />
                </button>
              )}
              {status && <small>{status}</small>}
              <button className="cta mt-auto" onClick={next}>
                {finished ? "Play again" : "Next round"}{" "}
                <ArrowRight size={17} />
              </button>
            </>
          )
        )}
      </aside>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
