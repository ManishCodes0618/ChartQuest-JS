export const lessons = [
  {
    title: "Support & Resistance Zones",
    brief:
      "Support is a band where earlier declines stalled. Resistance is the corresponding ceiling. Think of a demand or supply area with two edges.",
    why: "Buyers and sellers can return near an earlier turning point at slightly different prices. On a breakout, traders who missed the move may join on a retest. A former ceiling can become a floor.",
    spot: "Find two or more separate swings. For resistance, shade from the cluster of body tops to the highest repeated wick. For support, reverse the rule. Here a breakout needs a close through the far edge and follow-through. A brief pierce that closes back inside can be a fakeout.",
    avoid:
      "Counting adjacent candles as separate tests exaggerates the evidence. Repeated tests can also exhaust a level. Keep an isolated sweep separate from the original band.",
    checks: [
      "Look for a move away between tests.",
      "Use the repeated bodies and wick tips as edges.",
      "Distinguish a close outside from a wick outside.",
      "On a retest, check which side now holds.",
    ],
    task: "Drag vertically across the resistance band shared by the first three swing highs. Include the body tops and wick tips.",
    reason:
      "Three separate rallies end in this band. Its lower edge connects the body tops and its upper edge contains the repeated highs.",
    question:
      "Price closes above a resistance band twice. A pullback touches its upper edge and closes above it. What is the best description?",
    choices: [
      "A confirmed bearish reversal",
      "A possible support flip",
      "A failed breakout by definition",
    ],
    correct: 1,
    explanations: [
      "The pullback held above the band, so there is no bearish break.",
      "The old ceiling held as a floor on a test from above.",
      "Failure would require price to lose the reclaimed area.",
    ],
  },
  {
    title: "Liquidity & Sweeps",
    brief:
      "Equal highs and lows are clusters of similar turning points. Traders call the area above the highs buy-side liquidity (BSL) and the area below lows sell-side liquidity (SSL).",
    why: "Short stops and breakout buys may cluster above highs. Triggered orders can accelerate a spike. If opposing sales absorb it, price can fall back. The inverse can happen below lows.",
    spot: "Compare several swing tips. A sweep runs past the tips and closes back across the level. Traders sometimes call this a stop hunt, but a chart cannot tell you anyone’s intent.",
    avoid:
      "A fast move through a level can continue. Calling every penetration a sweep ignores where the candle closes.",
    checks: [
      "Find at least two similar swing extremes.",
      "Identify which side may hold stops.",
      "Look for a run beyond the extreme.",
      "Check the close and subsequent direction.",
    ],
    task: "Tap the candle that sweeps the equal highs and closes back below them.",
    reason:
      "Its upper wick exceeds both prior peaks, but the body closes below their shared level.",
    question:
      "A candle trades below two equal lows and closes above them. Which interpretation fits?",
    choices: [
      "A buy-side sweep",
      "Proof of deliberate manipulation",
      "A possible sell-side sweep",
    ],
    correct: 2,
    explanations: [
      "Buy-side liquidity is above highs.",
      "Candles record prices without identifying motives.",
      "Sell stops can sit below lows. Price traded through that area and reclaimed it.",
    ],
  },
  {
    title: "Fair Value Gaps",
    brief:
      "An FVG is a three-candle pattern. The outer candles’ wick ranges do not overlap across a directional middle candle.",
    why: "A rapid directional move can leave a price interval only the middle candle traversed. A later return into that interval is often called mitigation.",
    spot: "Bullish gap = candle 1 high to candle 3 low. Bearish gap = candle 3 high to candle 1 low. A partial revisit leaves part of the interval unfilled. A trade through the far edge fills it under this lesson’s rule.",
    avoid:
      "Body-only gaps can disappear when you include wicks. A revisit is possible, never guaranteed. A gap does not mean zero trades occurred there.",
    checks: [
      "Use three consecutive bars.",
      "Compare the outer wicks.",
      "Check that the middle candle drives the move.",
      "Track the deepest revisit after candle 3.",
    ],
    task: "Drag vertically across the bullish gap around the largest green candle. Use the two outer wicks.",
    reason:
      "The first candle’s high lies below the third candle’s low. Only the interval between those prices counts.",
    question:
      "Candle 1 has a low of 106. Candle 3 has a high of 103 after a strong down candle. What formed?",
    choices: [
      "A bearish FVG from 103 to 106",
      "A bullish FVG from 103 to 106",
      "No gap because the middle candle traded there",
    ],
    correct: 0,
    explanations: [
      "The third high is below the first low, leaving a three-point bearish interval.",
      "A bullish gap needs the third low above the first high.",
      "The outer ranges define the gap. The middle bar normally crosses it.",
    ],
  },
  {
    title: "Order Blocks",
    brief:
      "Here a bullish order block is the last down candle before a forceful rally through a swing high. A bearish block uses the last up candle before a downside break.",
    why: "Some traders interpret the origin of a move as an area of concentrated orders. The candles alone cannot establish institutional participation or remaining orders.",
    spot: "Start at a close through a clear swing. Trace the impulse back to the last opposite candle. This course marks its full wick range. On a first return, compare a rejection at the near edge with a deeper test of the midpoint.",
    avoid:
      "Every opposite candle is not a block. Require displacement and a structural close. No entry within a block is universally optimal.",
    checks: [
      "Locate the old swing first.",
      "Verify the close through it.",
      "Mark the last opposite bar before the impulse.",
      "Watch the retest for rejection or a close through.",
    ],
    task: "Tap the last bearish candle before the strong rally that closes above the earlier swing high.",
    reason:
      "The selected down candle is the origin of the impulse that breaks structure. Its high and low define the full bullish block.",
    question:
      "Which candle marks this lesson’s bearish block after a sharp break below a swing low?",
    choices: [
      "The largest red candle in the drop",
      "The last green candle before the impulse",
      "The first red candle after the retest",
    ],
    correct: 1,
    explanations: [
      "The large red candle is the displacement itself.",
      "The final opposing candle before the downside break defines the origin.",
      "A later retest happens after the block has formed.",
    ],
  },
  {
    title: "Market Structure",
    brief:
      "Higher highs (HH) and higher lows (HL) form an uptrend. Lower highs (LH) and lower lows (LL) form a downtrend.",
    why: "Swing sequences show how far each side can push. A break of structure (BOS) extends a trend. A change of character (CHoCH) warns that its protected swing has failed.",
    spot: "Use one timeframe. In an uptrend, a close above a swing high is bullish continuation. A close below the higher low that launched the last break warns of a shift. Reverse the rules in a downtrend.",
    avoid:
      "Treating every internal pivot or wick as a structural break creates conflicting signals. A CHoCH needs follow-through to support a reversal thesis.",
    checks: [
      "Compare two completed swing pairs.",
      "Mark the swing that launched the break.",
      "Use a closing price beyond the swing.",
      "Separate continuation from a change of direction.",
    ],
    task: "Tap the first candle to close above the second swing high, confirming continuation after the higher low.",
    reason:
      "This close clears the second swing high. The rising sequence remains intact, so this is a bullish BOS.",
    question:
      "A 15m uptrend wicks below its protected higher low but closes back above. Is CHoCH confirmed here?",
    choices: [
      "Yes, any wick confirms",
      "Yes, because it made a new high",
      "No, this rule requires a close below",
    ],
    correct: 2,
    explanations: [
      "A wick alone could be a sweep.",
      "A new high would support continuation, not a downside change.",
      "The protected low held on a closing basis. Wait for a close through it.",
    ],
  },
  {
    title: "Confirmation & Risk",
    brief:
      "A rejection wick records an excursion that failed to hold. An engulfing candle’s body covers the preceding opposite body. Location gives these shapes context.",
    why: "A move into a zone may meet opposing orders. The close shows whether the push held. A stop models where the setup fails, while position size controls planned exposure.",
    spot: "At demand, compare the lower wick with the band. Look for a reclaim or bullish engulfing body. In this simulation the invalidation point sits below both the zone and the sweep tip, plus a small buffer. Mirror this at supply.",
    avoid:
      "Stops inside the tested band can trigger during a normal retest. Wider stops require smaller size for the same planned risk. Gaps and slippage can increase actual loss.",
    checks: [
      "Locate the band before reading the candle.",
      "Compare open and close for engulfing.",
      "Find the farther of the wick tip and zone edge.",
      "Divide planned cash risk by risk per unit.",
    ],
    task: "Tap the long lower wick candle that reclaims support. Its tip is the low a buffered protective stop would need to clear.",
    reason:
      "The sweep reaches below the support band before closing back above it. A simulated long stop below the wick also clears the zone.",
    question:
      "In a simulated long, support spans 98–100 and the sweep reaches 97.4. With a 0.2 buffer beyond both, where is the stop?",
    choices: ["97.2", "97.8", "98.2"],
    correct: 0,
    explanations: [
      "The lower extreme is 97.4. Subtract the 0.2 buffer.",
      "This clears the zone but remains above the sweep low.",
      "This sits inside support and does not clear either extreme.",
    ],
  },
];
