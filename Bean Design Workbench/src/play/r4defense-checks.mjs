// Start from the two-Seed practice lane. A second drivetrain crosses
// the firing lane under wheel power. No pose writes once the run starts.
import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
import { lane } from "./r4practice.mjs";
const slots = lineup("beforecore");
slots[0].id = "bioturret-r4";
function run(speed, direction, turn = 0) {
  const m = new Match("beforecore", slots, 1833, [], 1);
  try {
    const { b, r, control } = lane(m),
      h = r.h;
    const o = m.bots[3],
      x0 = b.x + 2.01,
      y0 = b.y - direction * 1.73;
    o.body.setEnabled(true);
    o.body.setTranslation({ x: x0, y: y0, z: 0.134 }, true);
    o.body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
    Object.assign(o, { x: x0, y: y0, a: 0 });
    const drive = m.drive.bind(m);
    let start,
      approach,
      first,
      contact,
      closest = 10,
      dv = 0,
      traffic = 0;
    m.drive = (bot, u) => {
      if (bot !== o) return drive(bot, u);
      const t = h.clock - start;
      o.requestX = 0;
      o.requestY =
        direction *
        (t >= 0 && t < 0.08 + 0.94 / speed ? speed : t < 2.1 ? -1.5 : 0);
      o.requestYaw = 0;
      if (!Number.isFinite(t)) o.requestY = 0;
    };
    for (let i = 0; i < 720; i++) {
      const u = control();
      if (u.score) {
        start ??= h.clock;
        u.turn = turn;
      }
      const vy = b.vy;
      m.step(0, u);
      if (r.traffic) traffic++;
      const d = Math.hypot(o.x - b.x, o.y - b.y);
      closest = Math.min(closest, d);
      if (d < 1.28 && Math.abs(b.vy - vy) > 0.045) {
        contact ??= h.clock;
        dv = Math.max(dv, Math.abs(b.vy - vy));
      }
      if (h.fire) first ??= h.clock;
      assert.equal(m.inventory(), 60);
      if (h.phase === "Fault" || b.hits + b.misses >= 2) break;
    }
    const report = {
      releaseSpeeds: r.shots.map((s) => s.exitSpeed),
      speed,
      direction,
      turn,
      closest,
      dv,
      traffic,
      contact,
      first,
      latency: first - contact,
      hits: b.hits,
      misses: b.misses,
      reason: h.reason,
      yaw: r.shots.map((s) => s.angularSpeed),
    };
    console.log(
      JSON.stringify(report, (k, v) =>
        typeof v === "number" ? +v.toFixed(4) : v,
      ),
    );
    return report;
  } finally {
    m.dispose();
  }
}
for (const speed of [1, 1.5, 2, 2.75])
  for (const dir of [-1, 1]) {
    const q = run(speed, dir);
    assert.ok(q.dv > 0.3 && q.traffic > 0 && q.contact > 0);
    assert.ok(q.latency > 0 && q.latency < 1.5);
    assert.ok(q.releaseSpeeds.every((s) => s > 0.55));
    assert.equal(q.hits, 2);
    assert.equal(q.misses, 0);
  }
for (const turn of [-0.83, 0.83]) {
  const q = run(1.5, -1, turn);
  assert(q.dv > 0.3 && q.traffic > 0 && q.latency > 0 && q.latency < 1.5);
  assert(q.releaseSpeeds.every((s) => s > 0.45));
  assert(
    q.yaw.every((w) => Math.sign(w) === Math.sign(turn) && Math.abs(w) > 0.15),
  );
  assert.equal(q.hits, 2);
  assert.equal(q.misses, 0);
}
