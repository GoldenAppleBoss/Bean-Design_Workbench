// Start from the two-Seed practice lane. A second drivetrain crosses
// the firing lane under wheel power. No pose writes once the run starts.
import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
import { lane } from "./r4practice.mjs";
const slots = lineup("beforecore");
slots[0].id = "bioturret-r4";
function run(speed, direction, turn = 0, ease = false) {
  const m = new Match("beforecore", slots, 1833, [], 1);
  try {
    const { b, r, control, ids } = lane(m),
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
      traffic = 0,
      turnTicks = 0,
      excess = 0,
      peakYaw = 0;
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
        // Hold the same release request through the collision. In the
        // recovery case the driver eases the stick after a 100 ms flick.
        u.turn =
          ease && h.clock - start >= 0.1 - 1e-9 ? 0.05 * Math.sign(turn) : turn;
        if (Math.abs(u.turn) > 0.8) turnTicks++;
      }
      const vy = b.vy;
      m.step(0, u);
      if (r.traffic) traffic++;
      if (Math.abs(b.omega) > 0.95) excess++;
      peakYaw = Math.max(peakYaw, Math.abs(b.omega));
      assert(b.load >= 0 && b.load <= 2);
      assert.notEqual(h.phase, "Fault", h.reason);
      if (h.fire) assert(Math.abs(h.fire.pose.omega) <= 0.95);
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
    if (turn !== 0 && !ease) {
      assert.deepEqual(
        r.seeds.map((p) => p.fieldId),
        ids,
      );
      assert.equal(r.shots.length, 0);
      assert.equal(m.flights.length, 0);
    } else {
      assert.deepEqual(
        r.shots.map((s) => s.id),
        ids,
      );
      assert(r.shots.every((s) => s.result === "hit" && s.rim > 0));
      assert.equal(b.tries, 2);
      assert.equal(b.load, 0);
    }
    const report = {
      ease,
      turnTicks,
      excess,
      peakYaw,
      phase: h.phase,
      tries: b.tries,
      load: b.load,
      releaseSpeeds: r.shots.map((s) => s.exitSpeed),
      speed,
      direction,
      turn,
      closest,
      dv,
      traffic,
      contact,
      first,
      latency: first == null ? null : first - contact,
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
  const spinning = run(1.5, -1, turn);
  assert(spinning.dv > 0.3 && spinning.traffic > 0 && spinning.contact > 0);
  assert(
    spinning.peakYaw > 3 && spinning.excess > 300 && spinning.turnTicks > 300,
  );
  assert.equal(spinning.phase, "Holding");
  assert.equal(spinning.reason, "Steady speed");
  assert.equal(spinning.first, undefined);
  assert.equal(spinning.latency, null);
  assert.equal(spinning.releaseSpeeds.length, 0);
  assert.equal(spinning.tries, 0);
  assert.equal(spinning.hits, 0);
  assert.equal(spinning.misses, 0);
  assert.equal(spinning.load, 2);
  const q = run(1.5, -1, turn, true);
  assert.equal(q.turnTicks, 6);
  assert(q.excess > 0 && q.peakYaw > 3);
  assert.equal(q.releaseSpeeds.length, 2);
  assert.equal(q.yaw.length, 2);
  assert(q.dv > 0.3 && q.traffic > 0 && q.latency > 0 && q.latency < 1.5);
  assert(q.releaseSpeeds.every((s) => s > 0.45));
  assert(
    q.yaw.every((w) => Math.sign(w) === Math.sign(turn) && Math.abs(w) > 0.15),
  );
  assert.equal(q.hits, 2);
  assert.equal(q.misses, 0);
}
