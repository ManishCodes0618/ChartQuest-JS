# ChartQuest Academy | JavaScript edition

## Start playing

Open **dist/index.html** directly in a browser. It contains the entire game, including styles, icons and the simulation engine. No internet connection, credentials or market feed are needed. The separate ChartQuest-JavaScript.html download is identical. Some browsers limit storage for local files. Use the server for a stable origin. Each origin has a separate local profile.

### Trading Academy

Select PLAY, then Academy / Learn. Each module has one lesson, three examples and three practice questions. Use Complete lesson to credit the lesson. Advance from each example or switch to another example to save the review. Hide the overlays to inspect the raw candles. Replay Outcome starts at the test of the marked area. The displayed OHLC values are fictional. Hover or tap to read them. Chart numbering starts at one.

Marking a band uses vertical price overlap. The intersection divided by the union must reach 50%. Drags work in either direction. Candle challenges require the exact candle by horizontal column. Gold shows your selection, blue shows the reference area, and a green outline identifies the correct candle. Reaction questions compare your prediction with one authored continuation. They test observation and recall. They do not estimate market probabilities. Each scenario check explains all three choices.

The cq:academy1 localStorage record holds seven flags per module. Bits 0–2 track solved challenges, bit 3 tracks the lesson, and bits 4–6 track reviewed examples. XP is calculated from those flags so repeats do not multiply it. Each lesson grants 30 XP, each correct challenge adds 20 XP and all seven steps grant the Concept Mastered badge plus 60 XP. The maximum is 900 XP. Analytics includes Academy XP in level and rank without mixing practice with trade statistics. Progress is local to the browser and origin. An existing game stays paused during study.

The examples use deterministic candle sequences, specified extremes and mirrored or shifted practice variants. SMC definitions differ between educators. The course specifies its own conventions. Candles cannot prove institutional participation or intent. For context see [Fidelity on support and resistance](https://www.fidelity.com/learning-center/trading-investing/technical-analysis/support-and-resistance), [FINRA on stop orders](https://www.finra.org/sites/default/files/notice_other_file_ref/Regulatory-Notice-16-19.pdf) and the [PineTrader handbook](https://pinetrading.net/assets/PineTrader_Handbook_v3_0_EN.pdf).

### Title and sound

Select PLAY to open the mode hub. The title chart is decorative and uses no scenario prices. Clicking the logo in the arena pauses the current session and opens the hub. Choose the same card to resume the chart, timer or replay. Home in the hub returns to the title. Reloading ends the in-memory session.

An original eight-bar, 76 BPM Web Audio loop combines detuned pads, a bass pulse and a delayed upper voice. One audio context serves all screens. The upper-right slider controls music and effects together. Volume and mute state use the localStorage keys cq:volume and cq:audio. If muted, click the speaker to enable audio. The sound engine uses no samples or network requests. System reduced-motion preferences disable the decorative animations.

For development on Windows, open PowerShell in the extracted ChartQuest directory. Use Node 22.17+ or Node 24 with npm. The SQLite module can print an experimental warning under Node 22.

```powershell
npm ci
npm test
npm run build
npm start
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Stop with Ctrl+C. Run `npm run dev` for Vite hot reload with local scores. Rebuild and restart to test changes on the Node server. The compiled app and source ship together.

**Multi-timeframe play.** Every round opens on 15m. Use 4H and 1H for context, then 5m or 1m to refine an entry. The green button and the Blind Asset badge show the active interval. You can switch during analysis, replay and review. Every view ends on the same completed minute. Instrument names, dates and absolute prices remain hidden until reveal.

The next five hours always determine your result. Stops and targets use 1m candles. Sketches use 20 successive 15m closes. Chart indicators recalculate for the active interval. Risk sizing, the breakdown and the classification used for badges and analytics stay on the 15m benchmark. Relative bar numbers refer to the current view. The 1m and 5m charts scroll as bars appear. Switch to 15m to review the full path or an earlier exit.

**Try a round.** Turn on EMA 50. Pick Long or Short, drag the TP and SL lines and adjust leverage. Lock the prediction. Change replay speed or skip ahead, read the breakdown and reveal the market. On round two choose Sketch, then drag left to right in the shaded region. The desktop toolbar provides pan, horizontal level, trendline, clear, zoom out, zoom in and reset in that order. Zoom in to pan backward through the 80 bars. Reset to return to the entry. Sketch mode keeps the entry in view. The sliders button opens timer and CSV settings. Music starts on PLAY unless muted. Brief vibration depends on device support.

## Reading the code

If you are familiar with JavaScript, start here:

1. `src/main.jsx` — follow `App` to see how the selected screen, game session and player profile are stored using React state. Follow `Round` for the order, replay, and scoring lifecycle.
2. `src/Lobby.jsx` — title screen, mode cards and audio controls. JSX is JavaScript with HTML-like markup for rendering React components.
3. `src/engine.js` — plain functions for synthetic OHLCV generation, price normalization, trade settlement, sketch grading and virtual equity.
4. `src/mtf.js` — time-bucket aggregation, cutoff validation and replay prefixes. A single base series powers all chart views.
5. `src/Chart.jsx` — turns prices and bar indices into SVG coordinates and handles pointer events.
6. `src/lessons.js`, `src/patterns.js`, and `src/Academy.jsx` — course content, deterministic diagram data, answer checking and mastery progress.
7. `server.js` — optional HTTP server with a SQLite daily leaderboard. `tests.js` exercises the pure functions using Node's built-in test runner.

All local imports include their file extensions. You can edit the JavaScript and JSX directly, use the existing tests to check changes, and rebuild using Vite. The old TypeScript configuration, explicit type declarations, and TypeScript-specific execution commands have been removed. The game algorithms and existing storage keys are unchanged. JSX still requires Vite to transform component markup into JavaScript that browsers understand. Plain .js engine modules use standard ES module syntax.

## 1. Architecture

The source uses modern JavaScript (ES modules) and React JSX. The Node server, CSV importer and tests run directly in Node without a TypeScript compiler. Vite builds one offline document. Tailwind utilities handle layout with a CSS theme and Lucide icons. A responsive SVG uses browser pointer capture for mouse, pen and touch. The chart needs at most 100 candles. SVG keeps the wicks, text, paths and price handles in one coordinate system. The engine uses plain data and runs unchanged in Node.

```text
ChartQuest/
  README.md                This guide
  THIRD_PARTY.txt          Bundled component notices
  package.json             Commands and dependency versions
  package-lock.json        Reproducible installation
  .gitignore               Local dependency, database and build exclusions
  postcss.config.js        Tailwind and Autoprefixer
  vite.config.js           Single-file output
  index.html               Vite entry point
  src/
    Academy.jsx            Academy navigation, lessons, grading and progress
    StudyChart.jsx         Interactive annotated SVG and selection tools
    patterns.js            Scripted OHLC, answer geometry, rewards
    lessons.js             Curriculum and scenario checks
    academy.css            Academy layout
    Lobby.jsx              Animated title, sound controls and mode cards
    lobby.css              Title motion, responsive hub and reduced motion
    synth.js               Web Audio score, scheduler and UI sounds
    main.jsx               Session controller, round lifecycle, dialogs
    Chart.jsx              SVG, indicators, viewport, drawings and replay
    mtf.js                 UTC bucketing, cutoff views and replay
    engine.js              Generator, mask, risk, grading and equity
    data.js                CSV validation and conversion
    profile.js             Persistence and stats
    style.css              Theme and breakpoints
  examples/
    sample.csv             19,500 simulated one-minute GBP/JPY candles
    sample.json            Same bars with metadata
  import.js                CLI converter
  tests.js                 Deterministic engine tests
  server.js                Optional Node HTTP and SQLite leaderboard
  dist/index.html          Ready-to-play build
```

The server creates daily.sqlite in the working directory at first launch. Ignore that file in version control. History, preferences and local daily scores use localStorage with a cq prefix. A refresh starts a fresh session. Completed history survives when storage is available. Uploaded candles stay in memory until reset to simulations or refresh.

```mermaid
flowchart TD
  A[Seeded simulation] --> C[19500 one-minute candles]
  B[Validated CSV window] --> C
  C --> D[Normalize at minute 19200]
  D --> E[Aggregate 80 visible bars per view]
  E --> F[Lock side and levels or path]
  F --> G[Resolve trade or sketch]
  G --> H[Replay 300 minutes]
  H --> I[Settle once and save history]
  I --> J[Analytics and rank]
  I --> K{Session over?}
  K -->|No| C
  K -->|Daily complete| L[Optional submission]
  L --> M[Server rescores and stores first attempt]
```

The round is keyed by session and index. Locking freezes the input and the streak multiplier. The result is computed from the full sequence after lock. Replay exposes a growing prefix every 100, 50 or 20 ms at 1×, 2× or 5× respectively. Skip moves to the same settlement. Only revealed bars contribute to automatic scale, volume range and overlays. The bucket containing the exact exit minute is highlighted. A label indicates an earlier exit if the bucket scrolls out of view. The technical summary compares entry EMA and RSI values with the final close relative to the preceding 20-bar range. It describes observations without assigning causality.

## 2. Data contracts and simulation

Each scenario has 19,200 prior minute candles and 300 future minute candles. Input timestamps are UTC minute opens. The exclusive cutoff is the final visible open plus 60,000 ms. At elapsed minute k, a candle can enter the view only when its close time is at or before cutoff + k minutes. The bucket open is floor(timestamp / intervalMs) × intervalMs. Aggregation retains the first open, highest high, lowest low, final close and summed volume. No missing minutes are invented. An incomplete 1H or 4H bucket continues to accumulate new minutes until the next UTC boundary. The chart receives only the visible prefix. Normalization divides all prices by the same entry close. Orders and horizontal levels are stored as normalized values. Diagonal endpoints use time and price.

A Data object contains asset, market, frame, sim and bars. Each bar has this shape.

```json
{"timestamp":1704067200000,"open":183.2,"high":183.6,"low":183.1,"close":183.5,"volume":820}
```

Timestamps are UTC milliseconds. Prices must be positive, finite and enclosed by low and high. Volume is nonnegative. Use one asset and only 1m data per CSV. Coarser files lack the order of minute highs and lows needed to decide trades. Replace older CSVs with minute exports. Include a single header row. The parser accepts date, datetime, time or timestamp, then open, high, low, close and optional volume or tick_volume in any order. Use ISO dates, ISO date-times, 10-digit epoch seconds or 13-digit milliseconds. Zone-free ISO times are interpreted as UTC. Convert provider-specific time zones first. Flatten multi-row headers and remove currency signs and thousands separators. Missing volume columns become zero. The parser sorts ascending and rejects duplicates and malformed OHLC rows. Earlier history may contain gaps. The importer requires 19,200 prior rows and a continuous five-hour future starting at a UTC quarter hour immediately after the last visible minute. Allow at least 19,515 consecutive minutes for alignment. The supplied 19,500-row example already aligns exactly. Exchange calendars and corporate actions are outside the importer.

Use Settings to import directly. A new Quick Play begins. Survival can use the uploaded data too. Daily always uses simulation. Sampling is with replacement, so the supplied file repeats the same window. Use longer histories for variety. The CLI exports the same schema. From Windows PowerShell use UTF-8 output.

```powershell
npm run --silent import -- examples/sample.csv GBP/JPY 1m Forex | Set-Content -Encoding utf8 converted.json
```

Pass your own file and metadata in the same order. Suggested groups are Forex, Gold, Crypto, Indices and Other. The file importer labels all CSVs as imported, including the simulated example. To connect another provider, adapt its output to Data and pass it as the second argument to scenario. Keep historical licensing and attribution requirements with the dataset.

**Generation.** scenario(key) hashes the string into a repeatable 32-bit random stream, chooses one of six instruments and a UTC quarter-hour offset, then generates 19,500 one-minute candles. Quick Play and Survival use a fresh random key. Daily uses UTC YYYY-MM-DD followed by a hyphen and the zero-based round number. Versions should remain identical across players.

Let b be the per-instrument reference volatility times sqrt(interval minutes / 15), v the current volatility, z a standard normal shock, and A the regime anchor. Each regime lasts 11–29 bars. Drift d is −0.52, 0 or +0.52. Zero drift occurs half the time. Its restoring term pulls log price back toward A and models a soft range.

```text
pull = -0.24 × ln(open / A) during ranges, otherwise 0
close = open × exp(v × (z + d) + pull - v² / 2)
next v = min(2.6b, sqrt(0.08b² + 0.78v² + 0.14(vz)²))
```

Independent wicks enclose the body. After the first nine bars, a 9% event may extend a wick through the preceding eight-bar extreme by 0.3v. Volume grows with shock magnitude and volatility. All dates and prices from this generator are synthetic. The clock runs continuously through weekends. These parameters are game defaults and have not been calibrated against exchange data.

## 3. Execution and scoring

**Blind mode.** For every price P, display 100 × P / minuteClose[19199]. The entry is exactly 100. Show relative bar offsets and no ticker or date. Plot volume relative to the maximum visible volume. EMA uses alpha 2/(n+1) initialized at the first close. RSI uses Wilder smoothing after 14 changes. Entry ATR is the arithmetic mean of the last 14 true ranges with a small positive floor. An absolute EMA20–EMA50 spread larger than entry ATR classifies a trend. All other entries are ranging.

**Trade.** Use side s = +1 for long and −1 for short. The default stop distance is 1.6 ATR capped at 40 index units. Target starts at twice that distance. Dragging constrains distances to 0.25–6 ATR with a 95-unit cap. The slider sets exposure to 1–10 times current virtual equity. The order remains active for at most 300 minutes.

1. Walk forward through every future minute in order. For a long, low ≤ SL triggers a stop and high ≥ TP triggers a target. Reverse high and low comparisons for a short.
2. A gap through the stop fills at the worse opening price. A favorable gap reaching the target at the open fills at TP without improvement. The open is the only known first price. When both levels trade and the open lies between them, the stop wins.
3. Stop scanning at the first fill. With no fill use the 300th minute close. Continuing the animation never changes the exit.

```text
planned reward/risk = |TP − 100| / |SL − 100|
P = max(−100, s × (exit − 100) × leverage)    percentage points
realized R = (P / leverage) / |SL − 100|
multiplier = 1 + 0.1 × min(5, consecutive prior wins)
win points = round((60 + min(80, 40P) + min(60, 20 × realized R)) × multiplier)
loss or flat points = round(5 × multiplier)
```

For example, long at 100 with SL 99, TP 102 and 2× leverage yields +4% at target, 2R and 180 points before streaks. A same-minute double touch from 100 gives −2%. A loss resets the next multiplier. No commissions, financing, spread or liquidation model is included. The −100% floor limits the game loss.

**Sketch.** The pointer samples one price per future column. Linear interpolation fills skipped columns. Moving backward replaces the tail. Locking holds the last drawn value through any empty tail. A timed empty sketch is flat at 100. For forecast f and actual close c, use the following.

```text
D = count(sign(fᵢ − 100) = sign(cᵢ − 100)) / 20
E = sqrt(mean((fᵢ − cᵢ)²)) / entry ATR
Q = 0.60D + 0.40 / (1 + E)
points = round(200 × Q × multiplier)
```

Q ≥ 0.60 is a win. Sketches affect XP and streaks and leave equity unchanged. Direction is measured from entry at every horizon. The error term penalizes amplitude mismatches. This design uses normalized RMSE and directional agreement.

## 4. Session rules and verification

| Mode | Completion | Data |
|---|---|---|
| Quick Play | Five completed calls | Random or imported |
| Survival | Trade only, reach $11,000 or fall to 95% of peak settled equity | Random or imported |
| Daily | Three calls per UTC seed, first saved result per identity | Simulated |

Equity starts at $10,000 and compounds by 1 + P/100. The high-water mark starts at $10,000. Drawdown checks occur at settlement only. Intrabar floating losses do not count. The optional timer is client-side and can be affected by background tab throttling.

Each point adds one XP. Level is 1 + floor(XP/500). Ranks start at 0, 1,000, 4,000 and 10,000 XP for Retail, Chartist, Quant and Market Maker. Each winning trade receives at most one badge, in priority order.

- **Sniper Entry** requires a TP fill with planned reward/risk of at least two.
- **Trend Follower** requires a trending entry aligned with the EMA spread.
- **Caught the Knife** requires a profitable long following a decline from candle 71 to entry.

Analytics pools completed attempts across sessions. Win rate includes sketches. Average planned reward/risk and profit factor use trades only. Profit factor divides gross positive percentage returns by absolute gross negative percentage returns. A dash means unavailable. Infinity means gains with no losses.

Run npm test for exact OHLCV aggregation, isolation of partial candles, cross-view parity at each replay minute, execution ordering inside larger candles, seeded reproducibility, OHLC validity, entry isolation, two-sided ambiguous fills, gap handling, first fills, streaks, time exits, path scoring, CSV validation, survival and segmented analytics. The project was also browser-tested with the offline document and the shared server. For manual regression, drag a stop, switch sides, toggle RSI, zoom, sketch, skip, import the sample, test the timer, finish Daily and verify the board.

## 5. Shared scores and production roadmap

The bundled server exposes GET / for the app and GET /daily for the top 100 on the current UTC date. POST /daily accepts JSON containing date, player and three picks. Each pick contains side, lev, sl, tp and path. For a trade path is empty. For a sketch it has 20 numbers. The server validates input bounds, regenerates the three charts, recomputes streaks and scores, then inserts into SQLite with a unique (day, player) key. Ties favor earlier insertion. The app sends picks only when the player chooses Submit. A new day rejects stale submissions. Use a persistent writable directory. For trusted network testing bind HOST to a reachable address and set PORT as needed. Everyone must use the same running server. No public instance or account system is provisioned.

**Trust boundary.** Both shipped builds hold future candles in browser memory. A player can inspect DevTools, reconstruct Daily seeds, alter the client clock, reset browser identity or replay scenarios before submitting. Recalculation protects score arithmetic only. The local leaderboard and the server each accept a first score independently. Do not award prizes from this board.

**Ranked deployment plan**

1. Move source selection, real ticker, dates, price scale and future candles to a server-only service. Generate opaque one-use scenario IDs. Return only normalized history, relative volume, rules version and expiry. Keep Daily assignments private until lock.
2. Authenticate players. Store a unique attempt per account, UTC day and round. Record server deadlines. Lock the first valid order or quantized sketch transactionally before returning any future data. Reject replays and stale or edited submissions.
3. Settle on the server with the same versioned engine. Persist the exit, score, equity, streak and event log together. Stream bars after lock or deliver a replay bundle after commit. Support reconnects by reading the committed result. Rate-limit requests and monitor duplicates and coordinated answer sharing.
4. Replace SQLite with PostgreSQL or Supabase tables for players, scenarios, attempts, trades, XP events and daily standings. Restrict future-bar reads to the backend. Enforce per-player row access, idempotent writes and leaderboard indexes. Use HTTPS, backups and retention controls.
5. Add licensed historical packs, session-aware calendars, transaction costs, accessible numeric order entry, comparative replay annotations and optional intrabar drawdown. Validate simulation distributions before claiming realism. Separate ranked attempts from practice replays.

Keep the first Daily attempt free. Optional cosmetic chart palettes, unlimited unranked replays of archived challenges, private groups and pro analytics exports can fund hosting without changing ranked scores.
