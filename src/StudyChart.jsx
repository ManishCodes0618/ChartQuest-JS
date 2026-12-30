import { useState, useRef, useEffect } from "react";
const mint = "#4ae6bb",
  blue = "#6dbbff",
  pink = "#ff7789";
export function StudyChart({
  s,
  count,
  hints,
  mode,
  selection,
  select,
  answered,
  inspect = false,
}) {
  const [width, resize] = useState(780),
    [hover, setHover] = useState(-1);
  const ref = useRef(null),
    start = useRef(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) =>
      resize(Math.max(260, e.contentRect.width)),
    );
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  const W = width - 49,
    H = 274,
    top = 40;
  const bars = s.bars.slice(0, count);
  const dx = W / (mode ? count : s.bars.length);
  const min = Math.min(...bars.map((b) => b.low)) - 2,
    max = Math.max(...bars.map((b) => b.high)) + 2;
  const y = (v) => top + ((max - v) * (H - top)) / (max - min),
    x = (i) => (i + 0.5) * dx;
  const editable = !!mode && !answered;
  function coords(e) {
    const r = e.currentTarget.getBoundingClientRect();
    return [
      Math.min(count - 1, Math.max(0, Math.floor((e.clientX - r.left) / dx))),
      +(max - ((e.clientY - r.top - top) * (max - min)) / (H - top)).toFixed(2),
    ];
  }
  const marks = s.marks.filter(
    (m) => m.from < count && (m.label !== "Sweep" || count > m.to),
  );
  const bar = bars[hover];
  return (
    <div className="study" ref={ref}>
      <div className="ohlc">
        {bar
          ? "#" +
            (hover + 1) +
            "   O " +
            bar.open +
            "   H " +
            bar.high +
            "   L " +
            bar.low +
            "   C " +
            bar.close
          : editable
            ? mode === "band"
              ? "Drag vertically to shade a price range"
              : "Select a candle"
            : "Hover or tap for OHLC"}
      </div>
      <svg
        role="img"
        aria-label="Simulated candlestick exercise"
        width="100%"
        height="305"
        style={{
          touchAction: editable ? "none" : "pan-y",
          cursor: editable ? "crosshair" : "default",
        }}
        onPointerDown={(e) => {
          const [i, v] = coords(e);
          setHover(i);
          if (!editable || !select) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = v;
          select(mode === "band" ? [v, v] : [i]);
        }}
        onPointerMove={(e) => {
          const [i, v] = coords(e);
          setHover(i);
          if (start.current !== null && editable && select)
            select(mode === "band" ? [start.current, v] : [i]);
        }}
        onLostPointerCapture={() => (start.current = null)}
        onPointerLeave={() => setHover(-1)}
      >
        {Array.from({ length: 7 }, (_, j) => {
          const n = min + ((max - min) * j) / 6;
          return (
            <g key={j}>
              <path stroke="#222d3b" d={`M0 ${y(n)}H${W}`} />
              <text x={W + 5} y={y(n) + 4}>
                {n.toFixed(1)}
              </text>
            </g>
          );
        })}
        {!mode && count < s.bars.length && (
          <rect
            x={count * dx}
            y={top}
            width={W - count * dx}
            height={H - top}
            fill="#1e2939"
            opacity=".55"
          />
        )}
        {bars.map((b, i) => {
          const c = b.close >= b.open ? mint : pink;
          return (
            <g key={i} data-index={i}>
              {hover === i && (
                <rect
                  x={i * dx}
                  width={dx}
                  y={top}
                  height={H - top}
                  fill="#fff"
                  opacity=".07"
                />
              )}
              <path
                d={`M${x(i)} ${y(b.low)}V${y(b.high)}`}
                stroke={c}
                strokeWidth={1.45}
              />
              <rect
                x={x(i) - dx * 0.32}
                width={dx * 0.64}
                y={y(Math.max(b.open, b.close))}
                height={Math.max(1, Math.abs(y(b.open) - y(b.close)))}
                fill={c}
                rx={1}
              />
              {(i + 1) % 5 === 0 && (
                <text x={x(i)} y={294} textAnchor="middle">
                  {i + 1}
                </text>
              )}
            </g>
          );
        })}
        {mode && selection && (
          <rect
            x={mode === "bar" ? selection[0] * dx : 0}
            width={mode === "bar" ? dx : W}
            y={mode === "bar" ? top : y(Math.max(...selection))}
            height={
              mode === "bar"
                ? H - top
                : Math.abs(y(selection[0]) - y(selection[1]))
            }
            fill="#ffc365"
            fillOpacity=".16"
            stroke="#ffc365"
            strokeDasharray="4 3"
          />
        )}
        {hints &&
          marks.map((m, i) => {
            const color = answered && mode ? blue : m.tone || mint;
            const from = m.from * dx,
              to = Math.min(m.to + 1, count) * dx;
            const label =
              !inspect && !answered && m.label === "CHoCH"
                ? "Protected low"
                : m.label;
            const lx = ((i + 0.5) * W) / marks.length,
              ly = y(m.hi);
            return (
              <g key={i}>
                {m.kind === "box" ? (
                  <rect
                    x={from}
                    width={to - from}
                    y={ly}
                    height={y(m.lo) - ly}
                    stroke={color}
                    fill={color}
                    fillOpacity=".15"
                  />
                ) : (
                  <path
                    d={`M${from} ${ly}H${to}`}
                    stroke={color}
                    strokeWidth={1.8}
                    strokeDasharray="5 4"
                  />
                )}
                <path
                  d={`M${lx} 24L${Math.min(to - 2, Math.max(from + 2, lx))} ${ly}`}
                  stroke={color}
                  strokeOpacity=".55"
                  strokeDasharray="2 4"
                />
                <text
                  textAnchor="middle"
                  x={lx}
                  y={18}
                  style={{
                    fill: color,
                    fontSize: width < 450 ? 10 : 12,
                    fontWeight: 650,
                  }}
                >
                  {label}
                </text>
              </g>
            );
          })}
        {answered && mode === "bar" && (
          <rect
            x={dx * s.target}
            width={dx}
            height={y(bars[s.target].low) - y(bars[s.target].high) + 10}
            y={y(bars[s.target].high) - 5}
            stroke={mint}
            strokeWidth={2.5}
            fill={mint}
            fillOpacity=".16"
            rx="3"
          />
        )}
      </svg>
      {hints && (
        <div className="keymarks">
          {marks.map((m, i) => (
            <span
              key={i}
              style={{ color: answered && mode ? blue : m.tone || mint }}
            >
              {!inspect && !answered && m.label === "CHoCH"
                ? "Protected low"
                : m.label}
              　{m.lo}
              {m.lo !== m.hi ? " – " + m.hi : ""}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
