import { useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Eye,
  EyeOff,
  Award,
  Layers,
  Flame,
  ScanLine,
  Box,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";
import { StudyChart } from "./StudyChart.jsx";
import { lessons } from "./lessons.js";
import {
  pattern,
  grade,
  marking,
  forecast,
  reactions,
  solved,
  mastered,
  reward,
  academyXP,
  overlap,
} from "./patterns.js";
import { beep } from "./synth.js";
import "./academy.css";
const icons = [Layers, Flame, ScanLine, Box, TrendingUp, ShieldCheck];
const bits = (n) => [1, 2, 4, 8, 16, 32, 64].filter((b) => b & n).length;
const tabs = ["Learn", "Examples", "Practice Quiz"];
const countDone = (p) => lessons.filter((_, i) => mastered(p[i])).length;
const top = () => window.scrollTo(0, 0);
function Reference({ id }) {
  const s = pattern(id, 0);
  if (id === 0) {
    // Reflect the three resistance tests to illustrate demand separately from the supply quiz.
    const source = pattern(0, 1);
    s.bars = source.bars.map((b) => ({
      open: 200 - b.open,
      close: 200 - b.close,
      low: 200 - b.high,
      high: 200 - b.low,
    }));
    s.marks = [
      { kind: "box", from: 4, to: 27, lo: 98, hi: 100, label: "Demand" },
    ];
    s.cut = source.cut;
  }
  const notes = [
    "At candles 5, 11 and 17, the lower tips reach 98 while the bodies stop at 100. Shade 98–100. The next decline enters that band and rebounds.",
    "The two equal peaks form a reference at 101. Candle 20 spikes above them and closes below 101.",
    "Compare candle 12’s high of 97 with candle 14’s low of 103. The highlighted interval is six points wide.",
    "Candle 14 is the final down candle. Candle 15 closes above the earlier peak at 102. The return later tests the origin.",
    "The first two swing highs rise from 99 to 104. Candle 17 closes above 104 after a higher low at 96.",
    "The wick reaches 96 and the bullish body covers the prior bearish body. A simulated buffer of 0.6 puts the example stop at 95.4.",
  ];
  return (
    <div className="reference">
      <h3>
        {id === 0
          ? "Worked example · Building a demand zone"
          : "Read the chart"}
      </h3>
      <StudyChart s={s} count={s.bars.length} hints inspect />
      <p>{notes[id]}</p>
      {id === 0 && (
        <>
          <h3>Three ways to read the next test</h3>
          <p>
            <b>Hold</b>　Price enters the band, then closes above 100. The
            example shows this reaction.
          </p>
          <p>
            <b>Fakeout</b>　A wick dips under 98 and the candle finishes back
            above 98. Check whether the next close reclaims 100.
          </p>
          <p>
            <b>Break and flip</b>　Price closes below 98 and stays below. If the
            return from underneath stalls at 98–100, the former demand band may
            act as supply.
          </p>
        </>
      )}
    </div>
  );
}
export function Academy({ progress, change, back, storage }) {
  const [id, topic] = useState(-1),
    [tab, stage] = useState(0),
    [idx, step] = useState(0);
  const lesson = lessons[id],
    mask = progress[id] || 0;
  function visit(i, t = 0, n = 0) {
    if (id >= 0 && tab === 1) credit(16 << idx);
    topic(i);
    stage(t);
    step(n);
    top();
  }
  function credit(bit) {
    const next = mask | bit;
    if (next === mask) return 0;
    change({ ...progress, [id]: next });
    return reward(next) - reward(mask);
  }
  const total = Object.values(progress).reduce((v, m) => v + bits(m), 0);
  return (
    <main className="academy scene">
      <div className="between academy-nav">
        <button onClick={() => (id < 0 ? back() : visit(-1))}>
          <ArrowLeft />
          {id < 0 ? "Back to Menu" : "All modules"}
        </button>
        <span>
          {academyXP(progress)} XP　·　{countDone(progress)} / 6 mastered
        </span>
      </div>
      {!storage && (
        <p role="alert">
          Storage unavailable. Progress will last for this session.
        </p>
      )}
      {id < 0 ? (
        <>
          <div className="academy-title">
            <div>
              <small>CHARTQUEST　/　LEARN</small>
              <h1>Trading Academy</h1>
              <p>Read the setup. Inspect the candles. Test your judgment.</p>
            </div>
            <div className="overall">
              <div className="between">
                <strong>Course progress</strong>
                <b>{Math.round((total / 42) * 100)}%</b>
              </div>
              <progress value={total} max={42} />
              <small>
                {total} of 42 steps ·{" "}
                {Object.values(progress).reduce((n, m) => n + solved(m), 0)} of
                18 challenges solved
              </small>
            </div>
          </div>
          <div className="topics">
            {lessons.map((l, i) => {
              const Icon = icons[i],
                m = progress[i] || 0;
              return (
                <button
                  key={i}
                  className="panel topic"
                  onClick={() => {
                    const remaining = [0, 1, 2].find((j) => !(m & (16 << j)));
                    const quiz = [0, 1, 2].find((j) => !(m & (1 << j)));
                    if (!(m & 8) || mastered(m)) visit(i);
                    else if (remaining !== undefined) visit(i, 1, remaining);
                    else visit(i, 2, quiz ?? 0);
                  }}
                >
                  <div className="between">
                    <Icon />
                    <small>MODULE 0{i + 1}</small>
                  </div>
                  <h2>{l.title}</h2>
                  <p>{l.brief}</p>
                  <progress max={7} value={bits(m)} />
                  <div className="between">
                    <small>{solved(m)}/3 solved</small>
                    <b>
                      {mastered(m)
                        ? "★ Concept Mastered"
                        : m
                          ? "Continue →"
                          : "Start →"}
                    </b>
                  </div>
                </button>
              );
            })}
          </div>
          <p className="academy-note">
            All charts are scripted simulations. The labels describe patterns
            under this course’s rules. They cannot establish who placed orders
            or predict future returns.
          </p>
        </>
      ) : (
        <>
          <div className="module-head">
            <small>MODULE 0{id + 1}　/　06</small>
            <h1>{lesson.title}</h1>
            <div>
              {mastered(mask) ? (
                <b className="lime">★ Concept Mastered</b>
              ) : (
                <span>
                  {bits(mask)}/7 steps · {solved(mask)}/3 solved
                </span>
              )}
            </div>
          </div>
          <div className="study-tabs">
            {tabs.map((t, i) => (
              <button
                key={t}
                aria-pressed={tab === i}
                onClick={() => visit(id, i)}
              >
                {t}
                {(
                  i === 0
                    ? mask & 8
                    : i === 1
                      ? (mask & 112) === 112
                      : solved(mask) === 3
                ) ? (
                  <CheckCircle2 size={14} />
                ) : null}
              </button>
            ))}
          </div>
          {tab === 0 ? (
            <div className="learn-layout">
              <section className="panel lesson-copy">
                {[lesson.brief, lesson.why, lesson.spot, lesson.avoid].map(
                  (v, j) => (
                    <div key={j}>
                      <h3>
                        {
                          [
                            "What it is",
                            "Why it happens",
                            "How to spot it",
                            "Common mistakes",
                          ][j]
                        }
                      </h3>
                      <p>{v}</p>
                    </div>
                  ),
                )}
                <Reference id={id} />
              </section>
              <section className="panel checklist">
                <h3>Quick checklist</h3>
                {lesson.checks.map((c) => (
                  <div key={c}>
                    <CheckCircle2 />
                    {c}
                  </div>
                ))}
                <button
                  className="cta"
                  onClick={() => {
                    credit(8);
                    visit(id, 1);
                  }}
                >
                  {mask & 8 ? "Review examples" : "Complete lesson · +30 XP"}
                  <ArrowRight />
                </button>
              </section>
            </div>
          ) : (
            <>
              <div className="subtabs">
                {[0, 1, 2].map((j) => (
                  <button
                    key={j}
                    aria-pressed={idx === j}
                    onClick={() => visit(id, tab, j)}
                  >
                    {tab === 1
                      ? "Example " + (j + 1)
                      : ["1 · Mark", "2 · Predict", "3 · Check"][j]}
                    {mask & (tab === 1 ? 16 << j : 1 << j) ? " ✓" : ""}
                  </button>
                ))}
              </div>
              <Activity
                key={[id, tab, idx].join("-")}
                id={id}
                example={tab === 1}
                idx={idx}
                mask={mask}
                credit={credit}
                next={() =>
                  idx < 2
                    ? visit(id, tab, idx + 1)
                    : tab === 1
                      ? visit(id, 2)
                      : visit(-1)
                }
              />
            </>
          )}
          <div className="study-bottom">
            <span>
              <Award size={17} /> Mastery bonus · 60 XP for the lesson, three
              examples and three correct answers.
            </span>
            <button onClick={back}>Back to Menu</button>
          </div>
        </>
      )}
    </main>
  );
}
function Activity({ id, example, idx, mask, credit, next }) {
  const l = lessons[id],
    mark = !example && idx === 0,
    predict = !example && idx === 1,
    mc = !example && idx === 2;
  const s = pattern(
    id,
    example ? idx : mark ? marking[id] : forecast[id],
    example ? 0 : idx + 1,
  );
  const [hints, toggle] = useState(true),
    [count, setCount] = useState(example ? s.bars.length : s.cut),
    [playing, play] = useState(false);
  const [selection, select] = useState([]),
    [choice, pick] = useState(-1),
    [result, answer] = useState(null),
    [bonus, earn] = useState(0);
  const done = result !== null,
    band = id === 0 || id === 2;
  const visible = mark
    ? id === 1
      ? s.target + 3
      : id === 2
        ? s.target + 5
        : s.cut
    : count;
  const expected = predict ? s.action : l.correct;
  useEffect(() => {
    if (!playing) return;
    if (count >= s.bars.length) {
      play(false);
      return;
    }
    const t = setTimeout(() => setCount((n) => n + 1), 380);
    return () => clearTimeout(t);
  }, [count, playing, s.bars.length]);
  function replay() {
    setCount(s.cut);
    play(true);
  }
  function submit(n = choice) {
    if (done) return;
    const correct = mark ? grade(id, s, selection) : n === expected;
    answer(correct);
    if (correct) earn(credit(1 << idx));
    beep(correct ? 690 : 128, correct ? 0.14 : 0.23);
    if (correct) setTimeout(() => beep(930, 0.18), 100);
    if (predict) replay();
  }
  function retry() {
    play(false);
    setCount(s.cut);
    select([]);
    pick(-1);
    answer(null);
    earn(0);
  }
  const detail = mark
    ? l.reason
    : predict
      ? s.detail
      : l.explanations[expected];
  const shown = example ? hints : predict || done;
  return (
    <section className="panel activity">
      <div className="between act-heading">
        <h3>
          {example
            ? s.title
            : mark
              ? l.task
              : predict
                ? [
                    "How does the next candle sequence treat supply?",
                    "Do the equal highs hold or give way?",
                    "How does price respond to the bearish gap?",
                    "What follows this return to the bullish block?",
                    "What happens at the protected low?",
                    "What follows the upper wick at supply?",
                  ][id]
                : l.question}
        </h3>
        {example && (
          <button
            className="annotate"
            aria-label="Toggle Annotations"
            aria-pressed={hints}
            onClick={() => toggle(!hints)}
          >
            {hints ? <Eye /> : <EyeOff />}Toggle Annotations
          </button>
        )}
      </div>
      {!mc && (
        <StudyChart
          s={s}
          count={visible}
          hints={shown}
          inspect={example}
          mode={mark ? (band ? "band" : "bar") : undefined}
          selection={selection.length ? selection : undefined}
          select={select}
          answered={done}
        />
      )}
      {example && (
        <p>
          {playing
            ? "Replaying the outcome…"
            : hints
              ? s.detail
              : "Locate the setup yourself, then turn on annotations to compare."}
        </p>
      )}
      {mark && (
        <p>
          {selection.length
            ? band
              ? "Your band　" +
                Math.min(...selection) +
                " – " +
                Math.max(...selection)
              : "Your choice　Candle " + (selection[0] + 1)
            : band
              ? "Cover at least half of the combined range. Dragging across the whole chart will miss."
              : "Count candles from the left, starting at 1."}
        </p>
      )}
      {!mark && !example && (
        <div className="choices">
          {(mc ? l.choices : reactions).map((c, i) => (
            <button
              key={c}
              disabled={done}
              className={
                done && i === expected
                  ? "right"
                  : done && choice === i
                    ? "wrong"
                    : choice === i
                      ? "chosen"
                      : ""
              }
              onClick={() => {
                pick(i);
                if (mc) submit(i);
              }}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      {done && (
        <div className={"feedback " + (result ? "good" : "bad")} role="status">
          <strong>
            {result
              ? "Correct" +
                (bonus ? " · +" + bonus + " XP" : " · Already credited")
              : "Review the answer"}
          </strong>
          {mark && (
            <p>
              {band
                ? "Overlap " +
                  Math.round(
                    100 *
                      overlap(
                        selection[0],
                        selection[1],
                        s.marks[0].lo,
                        s.marks[0].hi,
                      ),
                  ) +
                  "% · Blue marks the answer."
                : "Candle " + (s.target + 1) + " is outlined in green."}
            </p>
          )}
          {mc ? (
            l.choices.map((c, i) => (
              <p key={i}>
                <b>
                  {expected === i ? "✓" : "×"} {c}
                </b>{" "}
                — {l.explanations[i]}
              </p>
            ))
          ) : (
            <p>
              {predict ? reactions[expected] + ". " : ""}
              {detail}
            </p>
          )}
        </div>
      )}
      <div className="activity-actions">
        {(example || (predict && done)) && (
          <button className="sub" onClick={replay}>
            <RotateCcw size={16} />
            Replay Outcome
          </button>
        )}
        {example ? (
          <button className="cta" onClick={next}>
            {idx < 2 ? "Next example" : "Start practice"}
            <ArrowRight />
          </button>
        ) : !done ? (
          !mc && (
            <button
              disabled={mark ? !selection.length : choice < 0}
              className="cta"
              onClick={() => submit()}
            >
              {mark ? "Check answer" : "Reveal Outcome"}
            </button>
          )
        ) : (
          <>
            <button className="sub" onClick={retry}>
              {result ? "Try again" : "Retry"}
            </button>
            <button className="cta" onClick={next}>
              {idx < 2 ? "Next challenge" : "All modules"}
              <ArrowRight />
            </button>
          </>
        )}
      </div>
      {example && (
        <small>
          {mask & (16 << idx)
            ? "Reviewed ✓"
            : "Continue to record this example as reviewed."}
        </small>
      )}
    </section>
  );
}
