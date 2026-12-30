import { Match, lineup } from "./engine.mjs";
import { lane } from "./r4practice.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
function pair(degrees, opt = {}) {
  const slots = lineup("beforecore"),
    seat = opt.slot || 0;
  slots[seat].id = "bioturret-r4";
  const m = new Match("beforecore", slots, 1833, [], 1);
  try {
    const { b, r, ids, control } = lane(m, { degrees, ...opt }),
      h = r.h;
    let parked = false,
      last = "",
      n = 0,
      reload = [],
      trace = [],
      peakCarry = 0,
      peakSlew = 0,
      previous = h.head.q,
      minimumRPM = Infinity,
      peakDrift = 0,
      minSeparation = Infinity;
    for (; n < 850; n++) {
      m.step(seat, control());
      peakCarry = Math.max(peakCarry, b.load);
      peakSlew = Math.max(peakSlew, Math.abs(h.head.q - previous));
      previous = h.head.q;
      const da = b.a - (degrees * Math.PI) / 180;
      peakDrift = Math.max(
        peakDrift,
        Math.abs(Math.atan2(Math.sin(da), Math.cos(da))),
      );
      if (b.load === 2) {
        const [p, q] = r.seeds;
        minSeparation = Math.min(
          minSeparation,
          Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) - 0.254,
        );
      }
      if (r.shots.length === 1) {
        reload.push(h.head.q);
        parked ||= !!r.park || h.phase === "Fault";
        minimumRPM = Math.min(
          minimumRPM,
          ...h.s.motors.map((w) => (Math.abs(w.w) * 30) / Math.PI),
        );
      }

      assert.equal(m.inventory(), 60);
      assert.ok(b.load <= 2 && b.load >= 0);
      assert.ok(
        [
          b.x,
          b.y,
          h.head.q,
          h.grip.q,
          b.inertia,
          b.rpm,
          ...r.seeds.flatMap((p) => [p.x, p.y, p.z]),
        ].every(Number.isFinite),
      );
      if (opt.verbose && (n % 30 === 0 || last !== b.action)) {
        last = b.action;
        const rnd = (x) => +x?.toFixed(3);
        trace.push([
          n,
          b.action,
          ...[b.x, b.y, b.vx, b.vy, b.omega, h.head.q, h.grip.q].map(rnd),
          ...[...r.seeds].map((p) => [p.x, p.y, p.z].map(rnd)),
        ]);
      }
      if (
        (r.shots.length === 2 && !m.flights.length) ||
        h.phase === "Fault" ||
        (n > 300 && !r.events.length)
      )
        break;
    }
    if (opt.verbose)
      console.log(
        trace.map((x) => x.join(" ")).join("\n"),
        r.events,
        r.pickup.events.map((p) => [p.what, p.id, p.t]),
        r.shots,
      );
    const events = r.pickup.events;
    const pickupSpeeds = r.events
      .filter((e) => e.what === "mouth")
      .map((e) => e.speed);
    const ok =
      h.phase !== "Fault" &&
      peakDrift < 0.01 &&
      pickupSpeeds.length === 2 &&
      pickupSpeeds.every((v) => v > 0.25) &&
      ids.every(
        (id, i) =>
          ["admit", "roller", "index", "bend", "receiver"].every((k) =>
            events.some((t) => t.what === k && t.id === id),
          ) &&
          r.shots[i]?.id === id &&
          r.shots[i].result === "hit" &&
          r.shots[i].bits === 7 &&
          r.shots[i].exitSpeed > 0.25 &&
          r.shots[i].speed > 0.25,
      ) &&
      b.hits === 2 &&
      b.misses === 0 &&
      b.tries === 2 &&
      b.load === 0 &&
      reload.length > 0 &&
      peakCarry === 2 &&
      !parked &&
      minimumRPM > 0 &&
      peakSlew < 0.06 &&
      minSeparation > 0;
    return {
      degrees,
      ok,
      ids,
      n,
      pickupSpeeds,
      parked,
      peakCarry,
      peakSlew,
      minimumRPM,
      peakDrift,
      minSeparation,
      reason: h.reason,
      loads: b.load,
      events: events.map((p) => p.what).join("/"),
      shots: r.shots,
      twist: h.twist,
      minYaw: Math.min(...reload),
      maxYaw: Math.max(...reload),
      hits: b.hits,
    };
  } finally {
    m.dispose();
  }
}
const [a = "0", z = a, stride = "1", output = "", raw = "{}"] =
  process.argv.slice(2);
const opt = JSON.parse(raw);
for (let i = +a; i <= +z; i += +stride) {
  const q = pair(i, opt);
  if (!q.ok && !output) process.exitCode = 1;
  if (opt.inspector) {
    const { recordLane } = await import("./r4review.mjs");
    const { frames, hits, shots, ids } = recordLane(i, opt.slot);
    assert.deepEqual(shots, q.shots);
    assert.deepEqual(ids, q.ids);
    assert.equal(hits, 2);
    assert.equal(frames.at(-1).hits, 2);
    assert.equal(frames.at(-1).held, 0);
    assert.equal(frames[0].draw.length, 2);
    assert.equal(frames[0].held, 0);
    assert(frames.some((f) => f.held === 2));
    for (const frame of frames) {
      assert.equal(frame.draw.length + frame.hits, 2);
      assert.equal(
        new Set(frame.draw.map((p) => p.id)).size,
        frame.draw.length,
      );
      for (const p of frame.draw)
        assert(
          ids.includes(p.id) &&
            p.pos.every(Number.isFinite) &&
            p.rotation.every(Number.isFinite),
        );
    }
    q.inspectorFrames = frames.length;
  }
  if (output) fs.appendFileSync(output, JSON.stringify(q) + "\n");
  console.log(
    i,
    q.ok,
    q.n,
    q.reason,
    q.hits,
    q.ok
      ? q.shots.map((s) => [+s.exitSpeed.toFixed(2), +s.rim.toFixed(3)])
      : q.events,
  );
}
