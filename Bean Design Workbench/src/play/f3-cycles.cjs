// Capture the same DEM as the bench. Sampling the recording gives the
// inspector reversible scrubbing without assigning a lane or a spline.
"use strict";
require("../dumper-f3/motion.js");
require("../dumper-f3/contact.js");
require("../dumper-f3/fuel.js");
const m = 0.0254,
  hz = 60,
  r = (x) => Math.round(x * 1e5) / 1e5;
const clip = (x) => Math.min(1, Math.max(0, x));
function cycle(sim, n, pass) {
  const frames = [];
  const o = {
    field: false,
    fold: 108,
    speed: 0,
    pickup: false,
    kicker: false,
    feeding: false,
  };
  sim.reset("empty", o);
  for (let j = 0; j <= 390; j++) {
    const t = j / hz,
      a = sim.options;
    if (j === 43)
      for (let k = 0; k < n; k++)
        sim.add([34, (k - (n - 1) / 2) * 6.16, 2.955], [-74, 0, 0]);
    const angles = Object.fromEntries(
      Object.entries(sim.angles).map(([k, x]) => [k, r(x)]),
    );
    const pieces = sim.balls.map((b) => [
      b.p.map((x) => r(x * m)),
      !!b.received && !b.launched,
      b.patches.map((p) => p.map(r)),
      !!b.launched,
    ]);
    frames.push([
      r(sim.fold),
      r(sim.wall),
      r(a.pitch),
      r(sim.stats.rpm),
      angles,
      pieces,
      Array.from(sim.net.heights, (z) => Math.round(z * 1000)),
      r(a.crown),
      { ...sim.pid },
    ]);
    a.pickup = a.kicker = t >= 0.55 && t < 4.9 && sim.stats.shots < n;
    sim.targetRPM = t >= 1.65 && t < 4.9 ? 1590 : 0;
    a.primer = t >= 2.5 && t < 4.9;
    a.compress = a.jog = a.primer && sim.stats.shots < n;
    a.feeding =
      a.primer || (a.pickup && !a.compress && !sim.beams[1] && !sim.beams[2]);
    a.hopperFirst = false;
    // Command position at the stops. The loaded fold and wall drives
    // determine actual travel and clearance throughout the stroke.
    a.fold = t < 2.5 ? 0 : 108;
    for (let i = 1; i <= 16; i++) {
      const s = t + i / 960;
      a.pitch = pass
        ? 10 * (clip((s - 1.65) / 0.6) - clip((s - 4.9) / 0.6))
        : 0;
      sim.step(1 / 960);
    }
  }
  return { frames, shots: sim.stats.shots, captured: sim.stats.captured };
}
module.exports = (model) => {
  const sim = new globalThis.Fuel(model);
  const cycles = {};
  for (const key of ["fuel", "ferry"])
    cycles[key] = [1, 2, 3, 4].map((n) => cycle(sim, n, key === "ferry"));
  return cycles;
};
if (require.main === module) {
  const runs = module.exports(
    require("./pack-dumper-f3.cjs").readModel(process.argv[2]),
  );
  for (const [k, v] of Object.entries(runs))
    for (const c of v)
      console.log(
        k,
        c.captured,
        c.shots,
        c.frames[147][5].map((p) => p[1]),
        c.frames.at(-1)[5].map((p) => p[3]),
        c.frames[180][3],
      );
}
