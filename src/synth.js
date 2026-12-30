// One gesture-unlocked graph for the entire app. The audio clock drives all notes.
let ctx,
  master,
  bed,
  next = 0,
  tick = 0;
let enabled = false;
const chords = [
  [38, 53, 57, 60, 64],
  [38, 53, 57, 60, 64],
  [34, 53, 57, 62, 65],
  [34, 53, 55, 60, 62],
  [41, 52, 57, 60, 67],
  [41, 52, 57, 60, 67],
  [36, 50, 55, 60, 64],
  [36, 52, 55, 58, 62],
];
function tone(bus, hz, time, attack, life, level, shape = "sine", pan = 0) {
  const c = ctx,
    osc = c.createOscillator(),
    env = c.createGain(),
    pos = c.createStereoPanner();
  osc.type = shape;
  osc.frequency.value = hz;
  pos.pan.value = pan;
  env.gain.setValueAtTime(0, time);
  env.gain.linearRampToValueAtTime(level, time + attack);
  env.gain.exponentialRampToValueAtTime(0.00001, time + life);
  osc.connect(env).connect(pos).connect(bus);
  osc.start(time);
  osc.stop(time + life + 0.01);
}
const hz = (note) => 440 * 2 ** ((note - 69) / 12);
function schedule() {
  const c = ctx;
  if (c.state !== "running" || !enabled) return;
  if (next < c.currentTime) next = c.currentTime + 0.025;
  const eighth = 60 / 76 / 2;
  while (next < c.currentTime + 0.26) {
    const bar = Math.floor(tick / 8),
      beat = tick % 8,
      voicing = chords[bar];
    if (!beat) {
      voicing.slice(1).forEach((key, i) => {
        const f = hz(key),
          pan = (i - 1.5) * 0.29;
        tone(bed, f, next, 0.72, 7.6, 0.055, "triangle", pan);
        tone(bed, f * 1.002, next, 0.9, 8.5, 0.039, "sine", -pan);
      });
      tone(bed, hz(voicing[0]), next, 0.34, 5, 0.11);
    }
    if ([0, 3, 6].includes(beat))
      tone(
        bed,
        hz(voicing[0] + 12),
        next,
        0.034,
        0.68,
        beat === 0 ? 0.083 : 0.045,
      );
    if (beat === [5, 2, 6, 4, 3, 7, 1, 5][bar]) {
      const note = [76, 81, 77, 74, 79, 72, 76, 74][bar];
      tone(bed, hz(note), next, 0.085, 2.7, 0.036, "sine", 0.42);
      tone(bed, hz(note), next + eighth * 1.5, 0.11, 2.4, 0.013, "sine", -0.52);
    }
    tick = (tick + 1) % 64;
    next += eighth;
  }
}
export function audioSettings(on, volume) {
  enabled = on && volume > 0;
  try {
    if (!ctx && enabled) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      const low = ctx.createBiquadFilter();
      low.type = "lowpass";
      low.frequency.value = 1300;
      low.Q.value = 0.34;
      bed = ctx.createGain();
      bed.gain.value = 0;
      bed.connect(low).connect(master);
      ctx.onstatechange = schedule;
      window.setInterval(schedule, 85);
    }
    if (!ctx) return;
    if (enabled && ctx.state !== "running")
      void ctx
        .resume()
        .then(schedule)
        .catch(() => {});
    const now = ctx.currentTime;
    master.gain.setTargetAtTime(enabled ? volume / 100 : 0, now, 0.014);
    bed.gain.setTargetAtTime(enabled ? 0.65 : 0, now, 0.45);
    schedule();
  } catch {
    /* A browser without Web Audio can still play silently. */
  }
}
export function beep(freq, len = 0.05) {
  if (!enabled || !ctx) return;
  try {
    tone(master, freq, ctx.currentTime, 0.005, len, 0.105);
    if (len > 0.1) navigator.vibrate?.(18);
  } catch {}
}
let lastHover = 0;
export function hoverSound() {
  const t = performance.now();
  if (t - lastHover < 90) return;
  lastHover = t;
  if (enabled && ctx) tone(master, 740, ctx.currentTime, 0.006, 0.075, 0.037);
}
