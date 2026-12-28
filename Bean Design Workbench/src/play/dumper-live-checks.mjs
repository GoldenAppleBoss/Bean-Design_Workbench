// Run with node dumper-live-checks.mjs. The headless match normally runs
// the fast batch model. Bind the same assembly used by the interactive rig.
import assert from "node:assert/strict";
import R from "@dimforge/rapier3d-compat";
import { Match } from "./engine.mjs";
import { pieceKg } from "./drive.mjs";
import { readModel } from "./pack-dumper-f3.cjs";
import { registerF3, contactState } from "./dumper-live.mjs";
import { fieldShell } from "./dumper-shell.mjs";
import DF from "../dumper-f3/motion.js";
import { shapeFuel, foamSurface } from "./dumper-foam.mjs";
import { SphereGeometry, Vector3 } from "three";

// Optional --dense retains the actual payload from the drive-through and
// repeats a 118 in fixed shooting test with each compression order.
const dense = process.argv.includes("--dense");
const assembly = readModel(
  process.argv.slice(2).find((a) => !a.startsWith("--")),
);
registerF3(assembly);
function fixture() {
  const m = new Match("rebuilt"),
    b = m.bots[0];
  for (const q of m.pieces) m.physics.remove(q);
  m.pieces = [];
  for (const a of m.bots.slice(1)) a.body.setEnabled(false);
  const place = (x, y, a) => {
    Object.assign(b, { x, y, a, vx: 0, vy: 0, omega: 0 });
    b.body.setTranslation({ x, y, z: 0.134 }, true);
    b.body.setRotation(
      { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) },
      true,
    );
  };
  return { m, b, place };
}
{
  const { m, b } = fixture(),
    cords = assembly.parts.filter((p) => p.edge);
  assert.deepEqual(
    cords.map((p) => p.edge.join()).sort(),
    DF.netEdges.map((e) => e.join()).sort(),
  );
  const inch = 0.0254;
  let worst = 0;
  for (const [wall, peak] of [
    [24.94, 40],
    [16.4, 40],
    [16.4, 23],
    [13.34, 32],
  ]) {
    const net = new Float64Array(81);
    net[peak] = 4.125;
    net[peak + 1] = 1.65;
    Object.assign(b.hopper, {
      front: wall * inch,
      crown: (DF.netZ + net[peak]) * inch,
      net,
    });
    fieldShell(b, m.physics.world);
    const knots = DF.netPoints(wall, 0, net);
    const shapes = Array.from({ length: b.body.numColliders() }, (_, i) =>
      b.body.collider(i),
    ).filter((c) => c.shapeType() === R.ShapeType.Capsule);
    assert.equal(shapes.length, DF.netEdges.length);
    for (const [j, c] of shapes.entries()) {
      const { x, y, z, w } = c.rotationWrtParent(),
        center = c.translationWrtParent();
      const axis = [
        2 * (x * y - z * w),
        1 - 2 * (x * x + z * z),
        2 * (y * z + x * w),
      ];
      const pos = [center.x, center.y, center.z + 0.134 - 0.004];
      assert(Math.abs(c.radius() - (DF.cord * inch) / 2) < 1e-7);
      for (const [k, idx] of cords[j].edge.entries()) {
        const err = Math.hypot(
          ...axis.map(
            (d, i) =>
              pos[i] + d * c.halfHeight() * (2 * k - 1) - knots[idx][i] * inch,
          ),
        );
        worst = Math.max(worst, err);
      }
    }
  }
  assert(worst < 1e-6, "Rapier strand endpoints vs CAD, error " + worst + " m");
  console.log(
    cords.length,
    "strands at four shapes, worst endpoint error",
    worst.toExponential(2),
    "m",
  );
  m.dispose();
}
{
  const { m, b, place } = fixture(),
    p = m.goals[0];
  m.bots = [b];
  place(p.x - 118 * 0.0254, p.y, Math.PI);
  b.goal = p;
  m.physics.launch = () => assert.fail("Synthetic release used in live F3");
  const seen = new Set();
  for (let i = 0; i < 220; i++) {
    m.ticks++;
    m.t += 1 / 60;
    b.cool -= 1 / 60;
    if (b.load) m.fire(b, p, true);
    m.physics.tick(false);
    for (const f of m.flights)
      if (!f.age) {
        assert(
          f.velocity.every(Number.isFinite) && f.origin[2] > b.top + 0.075,
        );
        assert(f.velocity[0] > 0 && f.velocity[2] > 0);
        assert(!seen.has(f));
        seen.add(f);
      }
  }
  const sim = contactState(b);
  assert.equal(sim.options.mass, pieceKg.fuel);
  assert.equal(b.col.shapeType(), R.ShapeType.ConvexPolyhedron);
  assert.equal(b.upper.shapeType(), R.ShapeType.TriMesh);
  assert.equal(b.roof.shapeType(), R.ShapeType.Capsule);
  assert.equal(sim.geometry.items.length, assembly.parts.length);
  assert.equal(sim.stats.shots, 8);
  assert.equal(seen.size, 8);
  assert.equal(b.load, 0);
  assert(
    !sim.pid.running && sim.pid.amplitude === 0,
    "A released trigger must stop the pulse",
  );
  assert(b.hits > 0 && sim.stats.pairs > 0 && sim.stats.contacts > 0);
  console.log(
    "118 in preload:",
    b.hits,
    "scores from",
    seen.size,
    "physical launches",
  );
  m.dispose();
}
{
  // Controller unit test only. Apply a known opposing torque directly to
  // the fold shaft, independently of the free-running contact fixtures.
  const sim = new globalThis.Fuel(assembly);
  sim.reset("empty", {
    field: false,
    compress: true,
    jog: true,
    hopperFirst: false,
    pickup: false,
    feeding: false,
  });
  sim.add([6, 0, 12]);
  function load(seconds, torque) {
    for (let i = 0; i < Math.round(seconds / globalThis.Fuel.dt); i++) {
      sim.time += globalThis.Fuel.dt;
      sim.armLoad = -torque;
      sim.actuate();
      assert(Math.abs(sim.pid.torque) <= 18 + 1e-9);
    }
  }
  load(0.45, 0);
  const start = sim.pid.amplitude;
  assert(start > 0);
  load(0.1, 18);
  assert(
    sim.pid.backing && sim.pid.amplitude < start && sim.stats.backoffs > 0,
  );
  load(0.25, 0);
  assert(!sim.pid.backing);
  sim.options.compress = false;
  load(0.1, 0);
  assert(!sim.pid.running && sim.pid.amplitude === 0);
  console.log(
    "Injected 18 N·m opposing torque, verified backoff, recovery and stop",
  );
}
for (const [rows, hopperFirst] of [
  [1, true],
  [7, true],
  ...(dense ? [[7, false]] : []),
]) {
  const { m, b, place } = fixture();
  b.hopper.hopperFirst = hopperFirst;
  place(-1.61, 0, 0);
  m.ticks = 23 * 60;
  m.t = 20;
  b.cargo = [];
  b.load = 0;
  for (let i = 0; i < 50; i++) m.step(0, { intake: true });
  const ys = rows === 1 ? [0] : [-1.5, -0.5, 0.5, 1.5];
  for (let i = 0; i < rows; i++)
    for (const y of ys)
      m.drop(b.x + 0.74 + i * 0.154, b.y + y * 0.153, "fuel", -1);
  let flex = 0,
    kicker = false,
    minPickup = Infinity;
  for (let i = 0; i < 100; i++) {
    m.step(0, { intake: true, x: 1.25 / b.speed });
    const sim = contactState(b);
    assert(!sim.pid.running, "Discharge controller ran while collecting");
    assert(
      !sim.options.primer && !sim.stats.shots,
      "Feeder released fuel without a trigger",
    );
    if (sim.balls.length) {
      kicker ||= sim.balls.some((q) =>
        sim.geometry
          .query(q.p, 2.955)
          .some((h) => h.part.id === "kicker.low.grip"),
      );
      minPickup = Math.min(minPickup, Math.abs(sim.shafts.pickup));
    }
    for (const c of b.cargo) {
      assert(!c.contact.held && c.contact.p.every(Number.isFinite));
      for (const p of c.contact.patches) flex = Math.max(flex, 2.955 - p[3]);
    }
  }
  const sim = contactState(b);
  assert.equal(b.extension.shapeType(), R.ShapeType.ConvexPolyhedron);
  assert(flex > 0.15 && flex < 1.6);
  assert.equal(m.pieces.length + b.load, rows * ys.length);
  assert.equal(b.inlet.handedOff, sim.stats.captured);
  if (rows === 1) {
    assert.equal(sim.stats.captured, 1);
    assert(b.cargo[0].contact.bank);
  } else {
    assert(sim.options.pickup && sim.options.carpet[0] < -45);
    // Look over the entire pass. The last snapshot alone can miss the
    // kicker handoff or a short torque-limited stall followed by recovery.
    assert(kicker, "No dense row made contact with the lower kicker");
    assert(
      minPickup < (0.95 * 382) / 1.375,
      "Dense load never slowed the pickup",
    );
  }
  console.log(
    rows * ys.length,
    "presented,",
    sim.stats.captured,
    "handoffs,",
    b.load,
    "in robot,",
    m.pieces.length,
    "on field, pickup minimum",
    minPickup.toFixed(1),
    "end",
    sim.shafts.pickup.toFixed(1),
    "rad/s",
  );
  if (dense) {
    // Stop driving after 100 ticks but leave the intake running through
    // three seconds. Clamp the chassis for the next stage so yaw control
    // cannot suppress a shot. Cargo positions, velocities and spins persist.
    for (let i = 100; i < 180; i++) m.step(0, { intake: true });
    const p = m.goals[0],
      before = b.load;
    place(p.x - 118 * 0.0254, p.y, Math.PI);
    m.bots = [b];
    b.goal = p;
    b.intaking = false;
    b.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    b.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    b.body.setEnabledRotations(false, false, false, true);
    b.body.setEnabledTranslations(false, false, false, true);
    b.a = m.aim(b, p);
    b.body.setRotation(
      { x: 0, y: 0, z: Math.sin(b.a / 2), w: Math.cos(b.a / 2) },
      true,
    );
    let ticks = 0,
      active = 0,
      backing = 0;
    for (; ticks < 720 && b.load; ticks++) {
      m.ticks++;
      m.t += 1 / 60;
      b.cool -= 1 / 60;
      m.fire(b, p, true);
      m.physics.tick(false);
      if (sim.pid.running) active++;
      if (sim.pid.backing) backing++;
    }
    assert(active > 0, "Active discharge never drove the pulse controller");
    const retained = b.cargo.map((c) => ({
      phase: c.contact.phase,
      position: c.contact.p,
      surfaces: sim.geometry.query(c.contact.p, 2.955).map((q) => q.part.id),
    }));
    console.log(
      JSON.stringify({
        hopperFirst,
        before,
        seconds: ticks / 60,
        launched: b.tries,
        spills: before - b.tries - b.load,
        transferred: sim.stats.captured,
        stranded: sim.stats.stranded,
        pulses: sim.jogs,
        backingFrames: backing,
        feederReversals: sim.stats.purges,
        retained,
      }),
    );
    assert.equal(before, rows * ys.length);
    assert.equal(sim.stats.captured, before);
    assert.equal(sim.stats.stranded, 0);
    assert.equal(b.load + b.tries, before);
    assert.equal(
      retained.length,
      0,
      "The fixed shot left fuel inside the robot",
    );
  }
  m.dispose();
}
const g = new SphereGeometry(0.075057, 24, 16),
  a = g.attributes.position.array,
  rest = a.slice();
shapeFuel(g, [[0, 0, -1, 2.5]]);
assert(Math.min(...a.filter((_, i) => i % 3 === 2)) >= -2.5 * 0.0254 - 1e-6);
shapeFuel(g, []);
assert.deepEqual(a, rest);
// Bound the unloaded surface approximation independently of DEM accuracy.
const foam = foamSurface(),
  t = foam.index.array;
let sag = 0;
for (let i = 0; i < t.length; i += 3) {
  const [p, q, r] = [0, 1, 2].map((k) =>
    new Vector3().fromBufferAttribute(foam.attributes.position, t[i + k]),
  );
  sag = Math.max(sag, 0.075057 - q.sub(p).cross(r.sub(p)).normalize().dot(p));
}
assert(sag < 0.0004, "Resting FUEL display mesh exceeds 0.4 mm chord error");
console.log("FUEL rest surface sag", (sag * 1000).toFixed(3), "mm");
