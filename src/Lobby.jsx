import { GraduationCap } from "lucide-react";
import {
  ArrowRight,
  Play,
  Volume2,
  VolumeX,
  CalendarDays,
  Shield,
  Zap,
  SlidersHorizontal,
  CircleHelp,
} from "lucide-react";
import { hoverSound } from "./synth.js";
import "./lobby.css";
export function AudioBar({ sound, volume, adjust, mini = false }) {
  const label = sound ? "Mute" : "Unmute";
  return (
    <div className="audio-bar">
      <button
        type="button"
        title={label}
        aria-label={label}
        onClick={() => adjust(!sound, volume || 38)}
      >
        {sound ? <Volume2 /> : <VolumeX />}
      </button>
      {!mini && (
        <input
          aria-label="Master volume"
          type="range"
          min={0}
          max={100}
          value={volume}
          title={volume + "%"}
          style={{
            background:
              "linear-gradient(90deg," +
              (sound ? "#bcf87a" : "#6c7388") +
              " " +
              volume +
              "%,#303947 0)",
          }}
          onChange={(e) => adjust(+e.target.value > 0, +e.target.value)}
        />
      )}
    </div>
  );
}
const prices = [
  150, 145, 156, 139, 131, 138, 121, 115, 93, 100, 107, 95, 80, 88, 102, 110,
  124, 116, 102, 97, 74, 84, 69, 55, 61, 42, 33,
];
function LogoChart() {
  const curve =
    "M 14 169 C 105 172 152 137 204 120 S 273 90 324 114 S 407 129 465 86 S 536 80 608 22";
  return (
    <svg aria-hidden className="logo-plot" viewBox="0 0 640 199">
      <defs>
        <linearGradient id="lineglow">
          <stop stopColor="#5bbca0" stopOpacity="0" />
          <stop offset=".35" stopColor="#49eab9" />
          <stop offset="1" stopColor="#d7ff69" />
        </linearGradient>
        <linearGradient id="fog" x2="0" y2="1">
          <stop stopColor="#9ffb82" stopOpacity=".18" />
          <stop offset="1" stopColor="#2aaf9a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="under" d={curve + " V197H14Z"} fill="url(#fog)" />
      {prices.slice(1).map((close, i) => {
        const open = prices[i],
          x = 58 + i * 20,
          c = close < open ? "#54ddb1" : "#ae95ef";
        return (
          <g
            key={i}
            className="mini-bar"
            style={{ animationDelay: i * 0.043 + "s" }}
            fill={c}
          >
            <path
              stroke={c}
              strokeWidth="1.6"
              d={`M${x} ${Math.min(open, close) - 6 - (i % 7)}V${Math.max(open, close) + 7 + (i % 6)}`}
            />
            <rect
              x={x - 4.5}
              y={Math.min(open, close)}
              width="9"
              height={Math.abs(close - open)}
              rx="1.4"
            />
          </g>
        );
      })}
      <path
        d={curve}
        className="trace"
        stroke="url(#lineglow)"
        strokeWidth="4"
        pathLength="1"
        strokeLinecap="round"
        fill="none"
      />
      <g className="tip">
        <circle cx="608" cy="22" r="15" fill="#bdfa74" opacity=".16" />
        <circle cx="608" cy="22" r="5" fill="#e8ffb0" />
      </g>
    </svg>
  );
}
export function Intro(props) {
  return (
    <section className="splash">
      <div className="matrix" aria-hidden />
      <div className="intro-center">
        <LogoChart />
        <h1>
          Chart<span>Quest</span>
        </h1>
        <button className="launch" onClick={props.play}>
          <Play size={21} fill="currentColor" />
          PLAY
        </button>
      </div>
      <div className="intro-foot">
        <span>Analyze the past. Predict the next move.</span>
        <AudioBar {...props} mini />
      </div>
    </section>
  );
}
const options = [
  {
    title: "Quick Play",
    meta: "5 rounds",
    copy: "Read five random charts and build a win streak.",
    icon: Zap,
    color: "#bdf879",
    peaks: [87, 69, 79, 53, 59, 34, 51, 22, 27, 8],
  },
  {
    title: "Survival",
    meta: "Funded challenge",
    copy: "Grow $10,000 by 10% within a 5% drawdown limit.",
    icon: Shield,
    color: "#af9aff",
    peaks: [89, 65, 72, 46, 54, 30, 43, 23, 45, 11],
  },
  {
    title: "Daily Challenge",
    meta: "3 rounds",
    copy: "Take on today’s shared charts and climb the leaderboard.",
    icon: CalendarDays,
    color: "#52e3d2",
    peaks: [81, 60, 80, 49, 63, 56, 31, 47, 24, 14],
  },
];
export function Lobby({
  learn,
  done,
  choose,
  open,
  xp,
  level,
  title,
  win,
  rounds,
  resume,
}) {
  return (
    <main className="lobby scene">
      <div className="player-line">
        <div>
          <small>
            LEVEL {level}　/　{title.toUpperCase()}
          </small>
          <h1>Choose your mode</h1>
        </div>
        <div className="career">
          {[
            [xp, "Total XP"],
            [rounds, "Rounds"],
            [win, "Win rate"],
          ].map(([value, label]) => (
            <div key={label}>
              <b>{value}</b>
              <small>{label}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="cards">
        {[0, 2, 1].map((i) => {
          const { title, copy, icon: Icon, color, meta, peaks } = options[i];
          return (
            <button
              key={title}
              aria-label={title}
              className="mode-card"
              style={{ "--tint": color }}
              onClick={() => choose(i)}
              onMouseEnter={hoverSound}
            >
              <div className="scenery">
                <svg
                  className="terrain"
                  viewBox="0 0 324 134"
                  preserveAspectRatio="none"
                  aria-hidden
                >
                  {Array.from({ length: 12 }, (_, j) => (
                    <polyline
                      key={j}
                      points={peaks
                        .map(
                          (p, k) =>
                            k * 36 +
                            "," +
                            (p + 17 + j * 5 + Math.sin(k + j * 0.22) * j),
                        )
                        .join(" ")}
                      stroke={color}
                      strokeWidth={j === 0 ? 2 : 1}
                      fill="none"
                      opacity={0.73 - j * 0.055}
                    />
                  ))}
                </svg>
                <span>
                  <Icon size={29} strokeWidth={1.8} />
                </span>
              </div>
              <div className="mode-details">
                <small>{meta}</small>
                <strong>{title}</strong>
                <p>{copy}</p>
                <div>
                  {resume === i ? "Resume game" : "Start game"}
                  <ArrowRight size={18} />
                </div>
              </div>
            </button>
          );
        })}
      </div>
      <button
        className="academy-card"
        onMouseEnter={hoverSound}
        onClick={learn}
      >
        <GraduationCap />
        <div>
          <small>ACADEMY / LEARN</small>
          <strong>Trading Academy</strong>
        </div>
        <span>6 modules · 18 hands-on challenges</span>
        <b>{done}/6 mastered</b>
        <ArrowRight />
      </button>
      <div className="hub-links">
        <button onClick={() => open("How to play")}>
          <CircleHelp />
          How to play
        </button>
        <button onClick={() => open("Settings")}>
          <SlidersHorizontal />
          Settings & CSV
        </button>
      </div>
    </main>
  );
}
