import { Match, lineup } from "./engine.mjs";
import assert from "node:assert/strict";
import { attitude } from "./mechanisms.mjs";
import { hasSpace } from "./pickup.mjs";
import { bumpHeight } from "./terrain.mjs";
const { abs, cos, sin, PI, hypot, max, min } = Math;
function cross(
  speed,
  {
    heading = 0,
    lane = 1.693,
    end = 1,
    reverse = false,
    id = "dumper",
    loaded = false,
    steer = false,
    path = 0,
  } = {},
) {
  const slots = lineup("rebuilt");
  slots[0].id = id;
  const m = new Match("rebuilt", slots),
    b = m.bots[0],
    sign = reverse ? -end : end;
  const x = end * (reverse ? 4.87 : 2.42),
    a = (heading * PI) / 180 + (sign < 0 ? PI : 0);
  const vx = sign * speed * cos(path),
    vy = speed * sin(path);
  for (const p of m.pieces) m.physics.remove(p);
  m.pieces = [];
  m.ticks = 1440;
  m.t = 21;
  b.live = true;
  if (!loaded) {
    b.load = 0;
    b.cargo = [];
  } else assert(b.load > 0);
  for (const o of m.bots.slice(1)) o.body.setEnabled(false);
  Object.assign(b, {
    x,
    y: lane - 1.225 * Math.tan(path),
    a,
    vx,
    vy,
    omega: 0,
    requestX: vx,
    requestY: vy,
    stickRate: 0,
  });
  b.body.setTranslation({ x, y: b.y, z: 0.134 }, true);
  b.body.setRotation({ x: 0, y: 0, z: sin(a / 2), w: cos(a / 2) }, true);
  b.body.setLinvel({ x: vx, y: vy, z: 0 }, true);
  let airtime = 0,
    peak = 0,
    pitch = 0,
    roll = 0,
    hit = 0,
    minZ = 0,
    dist = 0,
    prev,
    landed = false,
    commands = 0,
    frames = 0;
  for (let tick = 0; tick < 460; tick++) {
    const test = steer && b.ride?.air > 0.035 && commands < 3;
    b.requestX = test ? -vx : vx;
    b.requestY = test ? 3 : vy;
    b.stickRate = test ? 3 : 0;
    m.physics.tick(false);
    const r = b.ride,
      p = attitude(b);
    if (!r) {
      if (sign * (b.x - x) > 2.4) break;
      continue;
    }
    assert(
      [r.lift, r.vz, r.pitch, r.roll, r.wp, r.wr, b.vx, b.vy].every(
        Number.isFinite,
      ),
    );
    assert(abs(b.body.translation().z - 0.134 - r.lift) < 0.0002);
    if (r.landing > 0) landed = true;
    peak = max(peak, p.lift);
    minZ = min(minZ, p.lift);
    pitch = max(pitch, abs(p.pitch));
    roll = max(roll, abs(p.roll));
    hit = max(hit, r.load);
    if (r.air > airtime) {
      airtime = r.air;
      dist = r.air * hypot(b.vx, b.vy);
    }
    if (prev && r.air > 0.018) {
      assert.equal(r.contacts, 0);
      assert.equal(b.effort, 0);
      assert.equal(b.turnTorque, 0);
      assert(abs((r.vz - prev.z) * 60 + 9.81) < 1e-5, "ballistic flight");
      assert(
        hypot(prev.vx - b.vx, prev.vy - b.vy) < 1e-4,
        "coast without steering or braking",
      );
      assert(!hasSpace({ ...b, deploy: 1 }, 0.54, 0, 0.09, m.ticks));
      if (test) commands++;
      frames++;
    }
    prev = { z: r.vz, vx: b.vx, vy: b.vy };
  }
  assert(sign * (b.x - x) > 2.4 && !b.ride, "cross and settle on carpet");
  assert(peak < 0.4 && minZ > -0.025 && pitch < 0.85 && roll < 0.85);
  if (steer) assert.equal(commands, 3);
  if (airtime > 0.04) assert(landed && frames && hit > 1.2);
  console.log(
    id,
    speed,
    heading,
    lane,
    sign,
    "peak mm / longest flight ms / travel mm",
    ...[peak, airtime, dist].map((z) => Math.round(1000 * z)),
  );
  m.dispose();
  return { peak, pitch, roll, airtime, landed, dist };
}
assert.equal(bumpHeight("rebuilt", 3.645, 1.693), 0.1654);
assert.equal(bumpHeight("beforecore", 3.645, 1.693), 0);
const slow = cross(0.8),
  mid = cross(2.5),
  fast = cross(4.77, { steer: true });
assert(!slow.airtime && slow.pitch > 0.2 && slow.roll < 0.001);
assert(mid.airtime > 0.03 && mid.peak > slow.peak);
assert(fast.airtime > mid.airtime && fast.peak > mid.peak && fast.dist > 0.55);
for (const end of [-1, 1])
  for (const lane of [-1.693, 1.693])
    for (const reverse of [false, true]) {
      const mirrored = cross(4.77, { end, lane, reverse });
      assert(abs(mirrored.airtime - fast.airtime) < 0.006);
    }
for (const heading of [-20, 45, 90]) {
  const atAngle = cross(4.55, { heading });
  assert(atAngle.roll > 0.04 && atAngle.airtime > 0.04);
}
for (const path of [-0.2, 0.2])
  assert(cross(4.2, { heading: (path * 180) / PI, path }).roll > 0.04);
for (const id of ["darwin", "note", "kit26", "remy", "dumper"])
  assert(cross(4, { id, loaded: true }).airtime > 0.04);
assert.equal(cross(4, { lane: 3.4 }).peak, 0);
