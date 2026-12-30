// Run with Node 22+ next to engine.mjs. Each case begins in the paired
// pickup lane. Once play starts only driver inputs are changed. No body
// pose, velocity, Seed, heading, target or clock is written by this test.
import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
import { lane } from "./r4practice.mjs";

const slots = lineup("beforecore");
slots[0].id = "bioturret-r4";
const cases = [];
for (const speed of [0.62, 1, 1.4, 1.8]) {
  for (const turn of [0, 0.025, -0.055, 0.1, -0.2])
    cases.push({ kind: "cross", speed, turn });
}
for (const degrees of [10, 45, 90, 120, -40, -90, -180])
  cases.push({ kind: "approach", degrees, speed: 0.62, turn: 0 });
for (const speed of [0.62, 1, 1.4]) {
  for (const turn of [0.01, 0.025, -0.045, 0.07, -0.09])
    cases.push({ kind: "vary", speed, turn });
}

const round = (k, v) => (typeof v === "number" ? +v.toFixed(5) : v);
function run({ kind, speed, turn, degrees = 0 }) {
  const m = new Match("beforecore", slots, 1833, [], 1);
  try {
    // Center the crossing three seconds into a constant-speed traversal.
    const dx = 0.82 - 3 * (speed - 0.62);
    const { b, r, ids, control } = lane(m, { degrees, speed, dx });
    const h = r.h;
    let trigger,
      maxYawRate = 0,
      peakCarry = 0;
    const feed = [],
      observed = [];
    for (let tick = 0; tick < 670; tick++) {
      const u = control();
      if (u.score) {
        trigger ??= h.clock;
        const t = h.clock - trigger;
        if (kind === "vary") {
          u.turn = turn * Math.sin(t * 1.75);
          u.x += (0.1 * Math.sin(t * 2.2)) / b.speed;
          u.y = (0.06 * Math.sin(t * 1.15)) / b.speed;
        } else u.turn = turn;
      }
      m.step(0, u);
      assert.equal(m.inventory(), 60);
      assert.ok(b.load >= 0 && b.load <= 2);
      assert.notEqual(h.phase, "Fault", h.reason);
      assert.ok(Math.max(...h.twist) <= Math.PI + 1e-6);
      peakCarry = Math.max(peakCarry, b.load);
      if (trigger !== undefined) {
        maxYawRate = Math.max(maxYawRate, Math.abs(b.omega));
        if (h.clock - trigger > 1) observed.push(b.vx);
      }
      if (r.shots.length === 1) assert.ok(!r.park);
      const f = h.fire;
      if (f && f.fieldId !== feed.at(-1)?.id) {
        assert.equal(f.fieldId, ids[feed.length]);
        assert.ok(f.clock >= trigger && f.yawError < 0.001);
        assert.ok(f.rate.every((v) => Math.abs(v) < 0.01));
        feed.push({
          id: f.fieldId,
          sinceTrigger: f.clock - trigger,
          speed: Math.hypot(f.pose.vx, f.pose.vy),
          yawRate: f.pose.omega,
          lead: f.lead,
        });
      }
      if (r.shots.length === 2 && !m.flights.length) break;
    }
    assert.equal(peakCarry, 2);
    const mouths = r.events.filter((e) => e.what === "mouth");
    assert.deepEqual(
      mouths.map((e) => e.id),
      ids,
    );
    assert.ok(mouths.every((e) => e.speed > 0.25));
    assert.equal(feed.length, r.shots.length);
    assert.equal(b.hits, b.tries);
    assert.equal(b.hits, r.shots.length);
    const releases = r.shots.map((s, i) => {
      assert.equal(s.id, ids[i]);
      const flow = r.pickup.events.filter((e) => e.id === s.id);
      for (const k of ["admit", "roller", "index", "bend", "receiver"])
        assert.ok(flow.some((e) => e.what === k));
      assert.equal(s.result, "hit");
      assert.equal(s.bits, 7);
      assert.ok(
        s.bore > 0 && s.rim > 0 && s.speed > 0.25 && s.exitSpeed > 0.25,
      );
      return {
        ...feed[i],
        exitAt: s.time - trigger,
        exitSpeed: s.exitSpeed,
        rim: s.rim,
      };
    });
    // Detect a disabled turning stick, a frozen drive, or a controller
    // that silently reduces the commanded fast crossings to a crawl.
    assert.ok(observed.length && Math.max(...observed) >= speed - 0.12);
    if (turn) assert.ok(maxYawRate > Math.abs(turn));
    if (kind === "vary")
      assert.ok(Math.max(...observed) - Math.min(...observed) > 0.1);
    return {
      kind,
      speed,
      turn,
      degrees,
      maxYawRate,
      requested: ids.length,
      scored: releases.length,
      releases,
      unresolved: ids.length - releases.length,
      ...(releases.length < ids.length && { lastState: h.reason }),
    };
  } finally {
    m.dispose();
  }
}

const results = [];
for (const opt of cases) {
  const q = run(opt);
  results.push(q);
  console.log(JSON.stringify(q, round));
}
const sum = (rows, key) => rows.reduce((n, q) => n + q[key], 0);
const pairs = (rows) => rows.filter((q) => q.scored === 2).length;
const steady = results.filter((q) => q.kind !== "vary");
const variable = results.filter((q) => q.kind === "vary");
console.log(
  JSON.stringify(
    {
      cases: results.length,
      pairs: pairs(results),
      requested: sum(results, "requested"),
      scored: sum(results, "scored"),
      unresolved: sum(results, "unresolved"),
    },
    round,
  ),
);
// The outer envelope is intentionally stressful. Leaving the Silo window
// with a Seed still held counts as an unresolved request, never as a score.
for (const q of results) {
  const nominal =
    q.kind === "approach" ||
    (q.speed === 0.62 && Math.abs(q.turn) <= 0.1) ||
    (q.speed === 1 && Math.abs(q.turn) <= 0.025) ||
    (q.kind === "cross" && q.speed === 1.4 && !q.turn);
  if (nominal) assert.equal(q.scored, 2, JSON.stringify(q, round));
}
assert.ok(
  steady.some((q) => q.releases.some((s) => Math.abs(s.yawRate) > 0.4)),
);
assert.ok(steady.some((q) => q.releases.some((s) => s.exitSpeed > 1.65)));
assert.ok(
  variable.some(
    (q) =>
      q.releases.length === 2 &&
      q.releases[0].yawRate * q.releases[1].yawRate < 0,
  ),
);
assert.equal(pairs(steady), steady.length);
assert.equal(pairs(variable), variable.length);
assert.equal(sum(results, "scored"), 84);
