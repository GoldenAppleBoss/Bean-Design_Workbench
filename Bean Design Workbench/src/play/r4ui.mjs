// Match UI only. The lane and the inspector use the same Match.step as a driver.
import { crossing, sprint } from "./r4practice.mjs";
export const controls = `<p>Take a station after autonomous. The turret tracks the selected Silo independently of the chassis. Collection starts the wheels and aims the empty head. Hold feed to shoot while driving or turning. Drive and turn freely. Feed waits for a clear shot. Full-speed pickup holds full stick through both entries. Run two Seeds demonstrates a 50% speed pass.</p>
<table><tr><th>Action</th><th>Xbox</th><th>Keyboard</th></tr>
<tr><td>Drive and turn</td><td>Sticks</td><td>WASD · J/L</td></tr>
<tr><td>Collect up to two Seeds</td><td>Hold LT</td><td>Hold F</td></tr>
<tr><td>Prefire without intake</td><td>B</td><td>Z</td></tr>
<tr><td>Request feed while moving</td><td>Hold RT</td><td>Hold Space</td></tr>
<tr><td>North, south or nearest</td><td>RB</td><td>X</td></tr>
<tr><td>Cancel prefire and fold</td><td>X</td><td>E</td></tr>
<tr><td>Reverse lower intake</td><td>LB</td><td>Q</td></tr>
<tr><td>Park empty and climb</td><td>Y</td><td>G</td></tr></table>
<p>Hold feed for the next shot. A second Seed waits in the powered index while the lower receiver reopens. Watch the status for acceleration, range and clearance limits. After a bump, keep holding feed to reacquire. A hit or hard brake after feed begins can still spoil the shot.</p>
<p><a href="./inspect.html?inspect=bioturret-r4" target="_blank" rel="noopener">Inspect the mechanism</a> · <a href="./bioturret-r4/index.html" target="_blank" rel="noopener">Download STEP</a></p>`;
const deg = (n) => Math.round((n * 180) / Math.PI) + "°";
export function summary(b) {
  const { h, shots, target, side, pickup } = b.r4;
  const mark = target?.side === 1 ? "North" : "South";
  const last = shots.at(-1);
  const note =
    h.phase === "Fault"
      ? h.reason
      : b.r4.traffic
        ? "Clear nearby traffic"
        : h.p
          ? h.reason
          : pickup.seeds.length
            ? pickup.phase
            : last?.result === "hit"
              ? "Scored"
              : b.action;
  return [
    b.load + "/2 Seeds",
    note,
    target ? (side ? mark : "Auto " + mark) : "Nearest",
    deg(b.turretYaw) + " yaw",
    Math.round(b.rpm) + " rpm",
    Math.hypot(b.vx, b.vy).toFixed(2) + " m/s",
  ].join(" · ");
}
export function startLane(sim, slot, fast = false) {
  const run = fast ? sprint(sim, slot) : crossing(sim, slot),
    { b, r } = run;
  const step = sim.step.bind(sim);
  function result() {
    if (fast) return run.result().text;
    return (
      b.hits +
      "/2 scored · " +
      r.shots
        .map(
          (q, i) =>
            "Seed " + (i + 1) + " at " + q.exitSpeed.toFixed(3) + " m/s",
        )
        .join(" · ")
    );
  }
  sim.r4Lane = { result, slot, fast };
  sim.step = () => {
    step(slot, run.control());
    if (
      (fast && run.result().done) ||
      (r.shots.length >= 2 && !sim.flights.length) ||
      sim.ticks >= 1080 + 850 ||
      r.h.phase === "Fault"
    )
      sim.done = true;
  };
}
