import { frames, minute, horizon, bucket } from "./mtf.js";
import { useRef, useState, useLayoutEffect } from "react";
import {
  EyeOff,
  LockKeyhole,
  MousePointer2,
  Minus,
  Plus,
  Trash2,
  MoveUpRight,
  RotateCcw,
  Pencil,
} from "lucide-react";
import { N, H, ema, rsi, atr } from "./engine.js";
const green = "#30d6ae",
  red = "#ff687f",
  lime = "#c1f972",
  blue = "#a898ff";
export function Chart({
  a,
  p,
  set,
  draw,
  count,
  hit,
  frame,
  changeFrame,
  cutoff,
  riskBars,
  locked,
}) {
  const [layers, toggle] = useState(["EMA 20", "Volume"]),
    [tool, choose] = useState("Pan"),
    [zoom, z] = useState(80),
    [offset, pan] = useState(0);
  const [lines, mark] = useState([]),
    [hover, point] = useState([]);
  const host = useRef(null),
    drag = useRef(""),
    start = useRef([]);
  const [[w, h], resize] = useState([800, 490]);
  useLayoutEffect(() => {
    const ob = new ResizeObserver(
      ([e]) =>
        e.contentRect.width > 0 &&
        e.contentRect.height > 0 &&
        resize([e.contentRect.width, e.contentRect.height]),
    );
    ob.observe(host.current);
    return () => ob.disconnect();
  }, []);
  const mobile = w < 540,
    axis = mobile ? 55 : 66,
    W = w - axis,
    R = layers.includes("RSI") ? 65 : 0,
    V = layers.includes("Volume") ? 48 : 0,
    Y = h - 31 - R - V;
  const size = frames[frame],
    span = size * minute,
    now = cutoff + count * minute;
  const back = locked || draw ? 0 : offset,
    last = a.length - back;
  const added = Math.max(0, last - N),
    scroll = Math.max(0, added - H);
  const first = N - zoom - back + scroll;
  const slots =
    size > 15
      ? (bucket(cutoff + (horizon - 1) * minute, size) -
          bucket(cutoff - minute, size)) /
        span
      : H;
  const split = W * (mobile ? 0.7 : 0.765),
    dx = split / zoom,
    step = (W - split) / slots;
  const boundary = N - back + scroll;
  const x = (i) =>
    i < boundary ? (i - first + 0.5) * dx : split + (i - boundary + 0.5) * step;
  const hitTime = hit ? bucket(cutoff + (hit - 1) * minute, size) : -1;
  const hitIndex = hit ? a.findIndex((b) => b.timestamp === hitTime) : -1;
  const entryX = back ? split : x(N - 1) + dx / 2;
  const shade = Math.min(W, split + (added - scroll) * step);
  const origin = a[first].timestamp;
  // Interpolate drawing anchors within actual UTC buckets, including non-trading gaps.
  function timeAt(u) {
    const pos = u < split ? first + u / dx : boundary + (u - split) / step;
    const idx = Math.floor(pos);
    return (
      (a[idx]?.timestamp ?? a.at(-1).timestamp + (idx - a.length + 1) * span) +
      (pos - idx) * span
    );
  }
  function project(t) {
    const idx = a.findIndex((b) => b.timestamp === bucket(t, size));
    if (idx < 0)
      return t < origin
        ? ((t - origin) / span) * dx
        : split +
            (a.length - boundary + (t - a.at(-1).timestamp) / span - 1) * step;
    return (
      x(idx) +
      ((t - a[idx].timestamp) / span - 0.5) * (idx < boundary ? dx : step)
    );
  }
  const sketchX = (i) =>
    !locked || size === 15
      ? split + ((i + 0.5) * (W - split)) / H
      : size < 15
        ? x(N + ((i + 1) * 15) / size - 1)
        : project(cutoff + ((i + 1) * 15 - 0.5) * minute);
  const visible = a.slice(first, last),
    vol = Math.max(...visible.map((b) => b.volume), 1),
    v = atr(riskBars);
  const low = Math.min(
      ...visible.map((b) => b.low),
      100 - (draw ? 4 : 1) * v,
      ...lines.filter((l) => l.length === 1).map((l) => l[0]),
      ...p.path,
      ...(!draw ? [p.sl, p.tp] : []),
    ),
    high = Math.max(
      ...visible.map((b) => b.high),
      100 + (draw ? 4 : 1) * v,
      ...lines.filter((l) => l.length === 1).map((l) => l[0]),
      ...p.path,
      ...(!draw ? [p.sl, p.tp] : []),
    );
  const range = high - low,
    y = (n) => 18 + ((high - n) * (Y - 34)) / range,
    price = (py) => high - ((py - 18) * range) / (Y - 34);
  const fmt = (n) => n.toFixed(v < 0.04 ? 3 : 2);
  const active = !locked;
  const levels = draw ? [100] : [p.tp, p.sl, 100];
  const center = draw ? y(100) : Math.max(34, Math.min(Y - 34, y(100)));
  const labelY = (n) =>
    n === 100
      ? center
      : n > 100
        ? Math.min(y(n), center - 22)
        : Math.max(y(n), center + 22);
  const nearby = (n, t) =>
    Math.min(Math.abs(t - y(n)), Math.abs(t - labelY(n)));
  function position(e) {
    const box = e.currentTarget.getBoundingClientRect();
    return [
      Math.max(0, Math.min(W, e.clientX - box.left)),
      Math.max(0, Math.min(Y, e.clientY - box.top)),
    ];
  }
  function update(e) {
    const [u, t] = position(e),
      val = price(t),
      [u0, t0, old] = start.current;
    point([u, t]);
    if (!active) return;
    const kind = drag.current;
    if (kind === "sl" || kind === "tp") {
      const d = p.side * (kind === "tp" ? 1 : -1);
      set({
        ...p,
        [kind]:
          100 +
          d *
            Math.min(95, Math.max(v * 0.25, Math.min(6 * v, (val - 100) * d))),
      });
    } else if (kind === "draw") {
      let i = Math.min(
          H - 1,
          Math.max(0, Math.floor(((u - split) * H) / (W - split))),
        ),
        arr = p.path.slice(0, i),
        prev = arr.at(-1) ?? 100,
        len = arr.length;
      for (let j = len; j <= i; j++)
        arr.push(
          prev +
            ((Math.max(0.001, val) - prev) * (j - len + 1)) / (i - len + 1),
        );
      set({ ...p, path: arr });
    } else if (kind === "Pan" && !draw)
      pan(Math.max(0, Math.min(N - zoom, old + Math.round((u - u0) / dx))));
    else if (kind === "Level" || kind === "Trend")
      mark((prev) => [
        ...prev.slice(0, -1),
        kind === "Level" ? [val] : [timeAt(u0), price(t0), timeAt(u), val],
      ]);
  }
  function changeZoom(n) {
    z(Math.min(80, Math.max(30, n)));
    pan(0);
  }
  const candles = visible.map((b, j) => {
    const i = first + j,
      c = b.close >= b.open ? green : red,
      bw = Math.max(1, Math.min(i >= boundary ? step : dx, dx * 1.7) * 0.69);
    return (
      <g key={i} data-candle={i} data-close={b.close} data-volume={b.volume}>
        {hitIndex === i && (
          <>
            <rect
              x={x(i) - (i < boundary ? dx : step) / 2}
              width={i < boundary ? dx : step}
              height={Y + V}
              fill={lime}
              opacity=".19"
            />
            <text x={x(i)} y={12} textAnchor="middle" fill={lime}>
              ▼
            </text>
          </>
        )}
        <path stroke={c} d={`M${x(i)} ${y(b.high)}V${y(b.low)}`} />
        <rect
          x={x(i) - bw / 2}
          width={bw}
          y={y(Math.max(b.close, b.open))}
          height={Math.max(1, Math.abs(y(b.open) - y(b.close)))}
          fill={c}
        />
        {!!V && (
          <rect
            x={x(i) - bw / 2}
            width={bw}
            y={Y + V - (b.volume / vol) * V}
            height={(b.volume / vol) * V}
            fill={c}
            opacity=".36"
          />
        )}
      </g>
    );
  });
  return (
    <section className="panel chart">
      <div className="mtf">
        <div role="group" aria-label="Timeframe">
          {Object.keys(frames).map((f) => (
            <button
              key={f}
              aria-pressed={f === frame}
              onClick={() => {
                drag.current = "";
                pan(0);
                point([]);
                changeFrame(f);
              }}
            >
              {f}
            </button>
          ))}
        </div>
        <span>BLIND ASSET • {frame}</span>
      </div>
      <div className="tools flex items-center">
        <strong>
          <EyeOff size={16} /> {locked ? "+" + count + "m" : "5h forecast"}
        </strong>
        {["EMA 20", "EMA 50", "RSI", "Volume"].map((l, i) => (
          <button
            key={l}
            onClick={() =>
              toggle(
                layers.includes(l)
                  ? layers.filter((x) => x !== l)
                  : [...layers, l],
              )
            }
            className={layers.includes(l) ? "on" : ""}
          >
            <i style={{ background: [blue, "#ffbc67", "#69bcff", green][i] }} />
            {l}
          </button>
        ))}
      </div>
      <div ref={host} className="plot">
        <svg
          width={w}
          height={h}
          style={{
            touchAction: "none",
            cursor: draw ? "crosshair" : "default",
          }}
          onWheel={(e) => active && changeZoom(zoom + Math.sign(e.deltaY) * 10)}
          onPointerDown={(e) => {
            if (!active) return;
            const [u, t] = position(e);
            e.currentTarget.setPointerCapture(e.pointerId);
            start.current = [u, t, offset];
            if (draw && u >= split - 6) drag.current = "draw";
            else if (
              !draw &&
              tool === "Pan" &&
              Math.min(nearby(p.sl, t), nearby(p.tp, t)) < 12
            )
              drag.current = nearby(p.sl, t) < nearby(p.tp, t) ? "sl" : "tp";
            else {
              drag.current = tool;
              if (tool !== "Pan") mark((old) => [...old, [price(t)]]);
            }
            if (!["sl", "tp"].includes(drag.current)) update(e);
          }}
          onPointerMove={(e) => {
            if (
              drag.current &&
              Math.abs(position(e)[1] - start.current[1]) < 2 &&
              ["sl", "tp"].includes(drag.current)
            )
              return;
            update(e);
          }}
          onLostPointerCapture={() => {
            drag.current = "";
            point([]);
          }}
          onPointerLeave={() => point([])}
        >
          <defs>
            <pattern
              id="stripe"
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(35)"
            >
              <path d="M0 0V10" stroke="#929bc5" opacity=".095" />
            </pattern>
            <clipPath id="bounds">
              <rect width={W} height={Y} />
            </clipPath>
          </defs>
          {Array.from({ length: 7 }, (_, i) => {
            let n = low + (range * i) / 6;
            return (
              <g key={i}>
                <path stroke="#202733" d={`M0 ${y(n)}H${W}`} />
                {levels.every((m) => Math.abs(labelY(m) - y(n)) > 17) && (
                  <text x={W + 8} y={y(n) + 4}>
                    {fmt(n)}
                  </text>
                )}
              </g>
            );
          })}
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <path d={`M${(split * i) / 4} 0V${h - 25}`} stroke="#202733" />
              <text
                x={Math.max(16, (split * i) / 4)}
                y={h - 9}
                textAnchor="middle"
              >
                {i === 4 && !back && !scroll
                  ? locked
                    ? "Entry"
                    : "Now"
                  : Math.round(((i - 4) * zoom) / 4) - back + scroll}
              </text>
            </g>
          ))}
          <text x={W - 3} y={h - 9} textAnchor="end">
            {scroll ? "+" + count + "m" : "+5h"}
          </text>
          {count < horizon && shade < W && (
            <g transform={`translate(${shade} 0)`}>
              <rect width={W - shade} height={h - 26} fill="#171d2b" />
              <rect width={W - shade} height={h - 26} fill="url(#stripe)" />
            </g>
          )}
          <path
            d={`M${entryX} 0V${h - 25}`}
            stroke="#7a86a0"
            strokeDasharray="4 5"
          />
          {active && !p.path.length && (
            <g
              transform={`translate(${(split + W) / 2} ${Y * 0.56})`}
              textAnchor="middle"
              color="#a0acc2"
            >
              {draw ? (
                <Pencil x={-9} y={-23} size={18} />
              ) : (
                <LockKeyhole x={-9} y={-23} size={18} />
              )}
              <text y={11} fill="#b1bbcd">
                {draw ? "Sketch" : mobile ? "Hidden" : "5h hidden"}
              </text>
            </g>
          )}
          {candles}
          {hitIndex >= 0 && hitIndex < first && (
            <text x={8} y={14} fill={lime}>
              ← Exit +{hit}m
            </text>
          )}
          <g clipPath="url(#bounds)">
            {[20, 50].map(
              (n, j) =>
                layers.includes("EMA " + n) && (
                  <polyline
                    key={n}
                    fill="none"
                    stroke={j ? "#ffbc67" : blue}
                    strokeWidth="1.55"
                    points={ema(a.slice(0, last), n)
                      .slice(first)
                      .map((v, i) => x(first + i) + "," + y(v))
                      .join(" ")}
                  />
                ),
            )}
            {lines.map(([i, b, k, c], j) => (
              <path
                key={j}
                data-level={b === undefined ? i : undefined}
                stroke="#67bcff"
                strokeWidth="2"
                d={
                  b === undefined
                    ? `M0 ${y(i)}H${W}`
                    : `M${project(i)} ${y(b)}L${project(k)} ${y(c)}`
                }
              />
            ))}
          </g>
          {!!R && (
            <g>
              <rect y={Y + V + 3} width={W} height={R} fill="#8873ff0c" />
              <text x={8} y={Y + V + 17}>
                RSI 14
              </text>
              {[30, 70].map((n) => (
                <path
                  key={n}
                  stroke="#444660"
                  strokeDasharray="3 4"
                  d={`M0 ${Y + V + R * (1 - n / 100)}H${W}`}
                />
              ))}
              <polyline
                fill="none"
                stroke={blue}
                points={rsi(a.slice(0, last))
                  .map((n, i) =>
                    i >= first && isFinite(n)
                      ? x(i) + "," + (Y + V + R * (1 - n / 100))
                      : "",
                  )
                  .join(" ")}
              />
            </g>
          )}
          {levels.map((n) => {
            let c = n === 100 ? "#97aac9" : n === p.tp ? green : red;
            return (
              <g
                key={n}
                data-price={n}
                style={{ cursor: n === 100 ? "default" : "ns-resize" }}
                transform={`translate(0 ${y(n)})`}
              >
                <path
                  d={`M0 0H${W}`}
                  stroke={c}
                  strokeDasharray="5 4"
                  opacity=".8"
                />
                <g transform={`translate(0 ${labelY(n) - y(n)})`}>
                  <rect
                    x={W + 1}
                    width={axis - 3}
                    height={20}
                    y={-10}
                    rx={4}
                    fill={c}
                  />
                  <text
                    x={W + axis / 2}
                    y="4"
                    fill="#0b121b"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    {fmt(n)}
                  </text>
                  {n !== 100 && (
                    <>
                      <rect
                        x={7}
                        y={-10}
                        width={47}
                        height={20}
                        fill="#101720"
                        stroke={c}
                        rx={5}
                      />
                      <text x={14} y={4} fill={c}>
                        ≡ {n === p.tp ? "TP" : "SL"}
                      </text>
                    </>
                  )}
                </g>
              </g>
            );
          })}
          {draw && (
            <polyline
              fill="none"
              stroke={lime}
              clipPath="url(#bounds)"
              strokeWidth={2.5}
              points={
                entryX +
                "," +
                y(100) +
                " " +
                p.path.map((n, i) => sketchX(i) + "," + y(n)).join(" ")
              }
            />
          )}
          {hover.length > 0 && !drag.current && (
            <path
              stroke="#9faaba"
              opacity=".45"
              strokeDasharray="3 4"
              d={`M${hover[0]} 0V${h - 26} M0 ${hover[1]}H${W}`}
            />
          )}
        </svg>
      </div>
      <div className="foot flex items-center">
        {[
          MousePointer2,
          Minus,
          MoveUpRight,
          Trash2,
          Minus,
          Plus,
          RotateCcw,
        ].map((Icon, i) => {
          const name = [
            "Pan",
            "Level",
            "Trend",
            "Clear drawings",
            "Zoom out",
            "Zoom in",
            "Reset view",
          ][i];
          return (
            <button
              disabled={!active}
              key={name}
              title={name}
              aria-label={name}
              className={tool === name ? "selected" : ""}
              onClick={() =>
                i < 3
                  ? choose(name)
                  : i === 3
                    ? (mark([]), set({ ...p, path: [] }))
                    : changeZoom(i === 6 ? 80 : zoom + (i === 4 ? 10 : -10))
              }
            >
              <Icon size={16} />
            </button>
          );
        })}
        <small className="ml-auto">
          {now % span !== 0
            ? "Forming " +
              Math.floor((now % span) / minute) +
              "/" +
              size +
              "m · "
            : ""}

          {locked
            ? hit
              ? "Exit +" + hit + "m"
              : "1m execution"
            : back
              ? "Viewing −" + back + " bars"
              : draw
                ? "Draw in the shaded area"
                : tool === "Pan"
                  ? "Zoom to pan • Drag TP / SL"
                  : tool + " tool"}
        </small>
      </div>
    </section>
  );
}
