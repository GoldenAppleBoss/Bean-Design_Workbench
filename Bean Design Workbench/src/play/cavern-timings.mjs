// Reproduce Onyx timing assumptions with the headless Playground match clock.
// A full ring cycle is release to release, with a fresh capture in between.
// A climb begins with the first Exit route commitment including travel.
import { Match, lineup } from "./engine.mjs";
const cycles = [],
  exits = [],
  hooks = [],
  attempts = [];
for (const seed of [1833, 2485, 2026])
  for (const style of [1, 2, 3, 4]) {
    const m = new Match(
      "crystal",
      lineup("crystal").map((b) => ({ ...b, level: 3, role: "Cycle" })),
      seed + style,
      [],
      style,
    );
    const stamps = m.bots.map(() => ({}));
    while (!m.done) {
      m.step();
      if (m.t <= 15) continue;
      for (const b of m.bots) {
        const rec = stamps[b.i],
          j = b.job;
        if (j?.mode === "intake") rec.collected = true;
        if (j?.mode === "slot" || j?.mode === "gem") rec.score = null;
        if (
          j?.released &&
          (j.mode === "low" || j.mode === "high") &&
          j !== rec.previous &&
          !b.load
        ) {
          rec.previous = j;
          if (rec.score && rec.collected)
            cycles.push({
              time: m.t - rec.score,
              mode: j.mode,
              matched: j.target.color === b.color,
            });
          rec.score = m.t;
          rec.collected = false;
        }
        if (b.exit && !rec.try) {
          rec.try = m.t;
          attempts.push(rec);
        }
        if (j?.mode === "climb" && !rec.hook) rec.hook = m.t;
        if (b.hanging && !rec.done) {
          rec.done = true;
          exits.push(m.t - rec.try);
          hooks.push(m.t - rec.hook);
        }
      }
    }
    console.log(
      "Match",
      seed + style,
      style,
      "cycles",
      cycles.length,
      "exits",
      exits.length,
    );
    m.dispose();
  }
function stats(label, v) {
  v.sort((a, b) => a - b);
  const mid = Math.floor(v.length / 2);
  console.log(
    label,
    "n, min, median, p90, max",
    v.length,
    ...[
      v[0],
      (v[mid] + v[v.length - 1 - mid]) / 2,
      v[Math.ceil(v.length * 0.9) - 1],
      v.at(-1),
    ].map((n) => n?.toFixed(2)),
  );
}
console.log("attempts", attempts.length);
stats("Exit", exits);
stats("Hook", hooks);
stats(
  "Ring",
  cycles.map((x) => x.time),
);
for (const level of ["low", "high"]) {
  stats(
    level,
    cycles.filter((x) => x.mode === level).map((x) => x.time),
  );
  stats(
    level + " matched",
    cycles.filter((x) => x.mode === level && x.matched).map((x) => x.time),
  );
}
