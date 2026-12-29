import assert from "node:assert/strict";
import { Match } from "./engine.mjs";
import {
  contact,
  railContact,
  diameter,
  height,
  approach,
} from "./bio-channel.mjs";
import {
  poweredOverlap,
  advanceTransfer,
  advancePickup,
  passiveLimits,
  beamState,
  feedRPM,
  mouth,
  pickTime,
  pickPose,
  rail,
  seedShape,
  seedPose,
  seated,
  slot,
} from "./bio-pick.mjs";
const dt = 1 / 60;
const near = (a, b, t = 1e-8) => assert(Math.abs(a - b) < t, a + " != " + b);
const span = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
// Powered contact must continue between roller contacts. Sample the interpolated
// centerline between knots as well as the CAD points themselves.
const roofs = new Set(),
  beds = new Set();
let low = Infinity,
  peak = 0,
  leastUpper = Infinity,
  leastLower = Infinity;
for (let i = 0; i <= 4000; i++) {
  const x = 680 + ((approach.at(-1)[0] - 680) * i) / 4000,
    z = height(x);
  const { above, below, pinch, roof, bed } = contact(x, z);
  assert(poweredOverlap({ above, below, roof, bed }) > 0 && pinch < 20);
  roofs.add(roof);
  beds.add(bed);
  if (x < mouth.x * 1000) {
    leastUpper = Math.min(leastUpper, above);
    leastLower = Math.min(leastLower, below);
    low = Math.min(low, pinch);
  }
  peak = Math.max(peak, pinch);
  const [angle, scale] = seedShape(x * 0.001, 0, z * 0.001);
  assert(Number.isFinite(angle) && scale > 0 && scale <= 1);
  if (!bed) near(scale * diameter, 2 * z);
  else if (x > 303) near(scale * diameter, diameter - Math.max(0, pinch));
}
// v3 uses a separate 24.199 mm hinge contact between the bend run and crown.
assert.deepEqual([...roofs], [0, 1, 3]);
assert.deepEqual([...beds], [0, 1, 2, 3, 4, 5, 6]);
near(peak, 19.254, 0.01);
console.log(
  "4001 sections from first contact to the fixed receiver. Peak pinch, minimum pinch aft of lead, minimum upper and lower overlap (mm)",
  ...[peak, low, leastUpper, leastLower].map((x) => +x.toFixed(3)),
);
// Check the 72 mm split separately. A nominal Seed can lose contact
// here even if the first handoff into the fixed belts worked.
let least = Infinity,
  greatest = 0;
for (let j = 0; j <= 4090; j++) {
  const s = 304 - j / 10,
    { above, below, pinch } = railContact(s);
  assert(above > 0 && below > 0 && pinch < 20);
  least = Math.min(least, above, below);
  greatest = Math.max(greatest, pinch);
  near(
    seedShape(seedPose(s * 0.001, 0)[0], 0)[1] * diameter,
    diameter - pinch,
    1e-6,
  );
}
near(least, 0.218, 0.01);
near(greatest, 19.632, 0.01);
assert(railContact(0.5, 143).above < 0);
console.log(
  "4091 rail sections. Minimum one-sided overlap and peak pinch (mm)",
  least.toFixed(3),
  greatest.toFixed(3),
);
// Restart at different X samples. Nominal, half-speed and stopped rollers
// must yield different progress regardless of elapsed match time.
function rig(j = 1, forward = mouth.face, size = diameter) {
  const f = { j, forward, size, age: 0, side: 0.005, yaw: 0, z: size * 0.0005 };
  return {
    load: j + 1,
    mouth: 1,
    deploy: 0,
    leg: 0,
    rpm: feedRPM,
    seedCenters: j ? [rail.rear, rail.door] : [rail.door],
    seedSides: j ? [0, f.side] : [f.side],
    seedYaws: j ? [0, 0] : [0],
    acquiring: f,
  };
}
for (const j of [0, 1])
  for (const forward of [mouth.face, mouth.x, 0.595, mouth.back]) {
    const b = rig(j, forward),
      f = b.acquiring;
    let pose = pickPose(f),
      state;
    for (let i = 0; i < 60 && state !== "seated"; i++) {
      state = advanceTransfer(b, dt);
      const next = pickPose(f);
      assert(
        span(next, pose) < 0.036 && next[0] <= pose[0] && next[1] === pose[1],
      );
      if (j) assert.equal(b.seedCenters[0], rail.rear);
      assert(!f.fault);
      pose = next;
    }
    assert.equal(state, "seated");
    near(f.age, pickTime(j));
    assert(f.entered && span(pose, seedPose(slot(j), 0, f.side)) < 1e-8);
  }
{
  const b = rig();
  b.rpm /= 2;
  advanceTransfer(b, 0.1);
  near(b.acquiring.age, 0.05);
  b.rpm = 0;
  for (let i = 0; i < 11; i++) assert.equal(advanceTransfer(b, dt), "jam");
  near(b.acquiring.age, 0.05);
  assert.equal(advanceTransfer(b, dt), "timeout");
  assert(b.acquiring.reverse);
  b.rpm = -feedRPM;
  assert.equal(advanceTransfer(b, 0.1), "reverse");
  assert.equal(advancePickup(b, 0.1), "release");
}
for (const [name, value] of Object.entries({
  mouth: 0.998,
  deploy: 0.001,
  leg: 0.001,
  engaged: 1,
  tilting: true,
  indexing: { j: 0 },
  seedCenters: [rail.rear + 0.001, rail.door],
})) {
  const b = rig();
  b[name] = value;
  assert.equal(advanceTransfer(b, 1), "hold", name);
  assert.equal(b.acquiring.age, 0);
}
// Smaller and larger circular sections start with opposing contacts. Both
// lose the nominal envelope farther up the path, for different reasons.
for (const [size, x, reason] of [
  [137, mouth.x, "Lost contact"],
  [155, mouth.face, "Excess compression"],
]) {
  const b = rig(1, x, size);
  assert.equal(advanceTransfer(b, 1), "timeout");
  assert(b.acquiring.age > 0 && b.acquiring.age < mouth.over);
  assert.equal(b.acquiring.fault, reason);
  assert(!seated(b));
  console.log(
    reason,
    size,
    "mm section stopped at X (mm)",
    +(pickPose(b.acquiring)[0] * 1000).toFixed(2),
  );
}
console.log(
  "Two pockets × four entry positions, half drive rate, stall timeout, reverse and seven motion interlocks passed.",
);
function fixture(beforeEntry = false) {
  const m = new Match("beforecore"),
    b = m.bots[1];
  m.ticks = 1080;
  m.t = 15;
  b.mouth = 1;
  b.vx = 1;
  const seed = m.drop(b.x + mouth.face, b.y, 0.07366);
  m.supply[0]--;
  m.pickup(b);
  assert.equal(b.load, 2);
  assert.equal(seed.body, null);
  if (beforeEntry) return { m, b, seed };
  for (let i = 0; i < 72 && b.acquiring && !b.acquiring.transferred; i++) {
    m.drive(b, {});
    m.updateSeeds(new Map(), false);
  }
  assert(b.acquiring.transferred);
  assert.equal(b.acquiring.passive.status, "ready");
  assert(b.acquiring.age > 0 && b.acquiring.entered);
  m.drive(b, {});
  return { m, b, seed };
}
// Operate the actual match controller. Supply sensor faults in place of
// the nominal beam readings, without changing the driven positions.
const corrupt = {
  "blocked entry": () => ({ entry: true, seat: false }),
  "occupied seat": () => ({ entry: false, seat: true }),
  "lost entry": () => ({ entry: false, seat: false }),
  "lost seat": (...args) => ({ ...beamState(...args), seat: false }),
  "uncleared entry": (...args) => {
    const r = beamState(...args);
    return { ...r, entry: r.entry || r.seat };
  },
};
for (const [fault, read] of Object.entries(corrupt)) {
  const { m, b, seed } = fixture(true);
  const entry = b.acquiring;
  let jam = false,
    reversed = false;
  for (let tick = 0; tick < 120 && b.acquiring; tick++) {
    m.drive(b, tick % 2 ? { score: true } : { fold: true });
    const age = b.acquiring.age;
    m.updateSeeds(new Map(), true, read);
    assert.equal(b.acquiring.age, age);
    m.updateSeeds(new Map(), false, read);
    jam ||= !!b.acquiring?.fault;
    reversed ||= !!b.acquiring?.reverse;
    assert.equal(b.mouth, 1);
    assert.equal(b.deploy, 0);
    assert.equal(b.seedCenters[0], rail.rear);
    assert.equal(m.inventory(), 60);
    assert.equal(b.tries, 0);
    assert.equal(m.flights.length, 0);
    m.climb(b);
    assert(!b.engaged);
  }
  assert(jam && reversed && seated(b) && b.load === 1, fault);
  assert.equal(m.pieces.length, 1);
  // The offset shoes steer even a centered Seed. A purge must leave at
  // the last guided lateral position, without snapping back to the entry.
  const q = m.pieces[0];
  assert(Math.abs(entry.side) <= passiveLimits.feedY);
  near(q.x, b.x + passiveLimits.x);
  near(q.y, b.y + entry.side, 0.001);
  near(q.z, seed.z);
  assert(q.body && q.vx > 0);
  console.log(fault, "→", m.events[1].text, "→", m.events[0].text);
  m.dispose();
}
for (const ticks of [3, 10, 17, 24, 35]) {
  const { m, b } = fixture();
  for (let i = 0; i < ticks; i++) {
    m.drive(b, { fold: true });
    m.updateSeeds(new Map(), false);
  }
  let previous = b.acquiring
    ? pickPose(b.acquiring)
    : seedPose(rail.front, 0, b.seedSides[1]);
  let moved = 0;
  for (let i = 0; i < 150; i++) {
    m.drive(b, { eject: true });
    m.updateSeeds(new Map(), false);
    assert.equal(m.inventory(), 60);
    assert.equal(b.seedCenters[0], rail.rear);
    if (b.acquiring) {
      const pose = pickPose(b.acquiring);
      assert(
        b.acquiring.reverse &&
          pose[0] >= previous[0] &&
          span(pose, previous) < 0.036,
      );
      assert.equal(b.mouth, 1);
      assert.equal(b.deploy, 0);
      moved++;
      previous = pose;
    }
  }
  assert(moved && b.load === 1 && seated(b) && b.mouth === 0);
  assert.equal(m.pieces.length, 1);
  const q = m.pieces[0];
  assert(span([q.x - b.x, q.y - b.y, q.z], previous) < 0.036);
  m.dispose();
}
console.log(
  "Five purge points including a fully seated pair. Rear isolated with Q held, zero extra shots or lost Seeds.",
);
