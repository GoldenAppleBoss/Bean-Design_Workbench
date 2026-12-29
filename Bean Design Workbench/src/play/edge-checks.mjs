import assert from "node:assert/strict";
import { Match } from "./engine.mjs";
import { bioLayout } from "./beforecore.mjs";
import { seated, mouth, rollerReach } from "./bio-pick.mjs";
const { hypot, PI, sin, cos, abs } = Math,
  rad = PI / 180;
const results = {};
function test(
  tag,
  x,
  y,
  normal,
  bearing,
  yaw,
  range,
  delay = 0,
  side = 0,
  neighbor = 0,
) {
  const m = new Match("beforecore"),
    b = m.bots[1];
  m.ticks = 1080;
  m.t = 15;
  m.human = () => {};
  const drive = m.drive.bind(m);
  m.drive = (o, u) => {
    if (o === b) drive(o, u);
  };
  for (const o of m.bots) if (o !== b) o.body.setEnabled(false);
  const a = normal + PI + bearing * rad,
    orientation = a - yaw * rad;
  const r = 0.074 + 0.05334 * abs(sin(orientation - normal));
  const px = x + r * cos(normal),
    py = y + r * sin(normal);
  Object.assign(b, {
    x: px - range * cos(a) + side * sin(a),
    y: py - range * sin(a) - side * cos(a),
    a,
  });
  b.body.setTranslation({ x: b.x, y: b.y, z: 0.134 }, true);
  b.body.setRotation({ x: 0, y: 0, z: sin(a / 2), w: cos(a / 2) }, true);
  function add(X, Y) {
    const q = m.drop(X, Y, 0.07366);
    m.supply[0]--;
    q.q = { x: 0, y: 0, z: sin(orientation / 2), w: cos(orientation / 2) };
    q.body.setRotation(q.q, true);
    return q;
  }
  if (neighbor) add(px + neighbor * sin(normal), py - neighbor * cos(normal));
  const p = add(px, py);
  const moving = range > 1;
  let reason = "miss",
    minD = 10,
    held = 0,
    minGap = Infinity,
    oldGap = Infinity,
    retry = false;
  const reach = rollerReach(yaw * rad, p.z, p.r, b.m.id === "biobean");
  // Preserve the existing 111 frames for approach and seating after
  // accounting for the actual deployment stroke. Late starts must have
  // captured the same Seed before the original endpoint.
  const budget = 111 + Math.ceil(60 * mouth.time);
  for (let tick = 0; tick < budget; tick++) {
    if (tick === 145 && !b.acquiring) break;
    if (b.action === "Back up to deploy") {
      assert(p.body && !b.acquiring && b.mouth < 1);
      retry = true;
    }
    // A driver must physically back out of an unsafe drop. For a stop
    // short of contact, verify that spinning alone cannot move the Seed.
    const short = tag === "stopped" && range > reach;
    if (short && tick === 75) assert(p.body && !b.acquiring && b.load === 1);
    // A wall hit can yaw the chassis. Back out along the new heading,
    // stop once the axle clears and resume as the linkage finishes.
    const forward = (px - b.x) * cos(b.a) + (py - b.y) * sin(b.a);
    const drive = retry
      ? forward < 0.63 && b.mouth < 1
        ? -0.22
        : b.mouth < 0.94
          ? 0
          : 0.32
      : moving
        ? 1
        : short && tick >= 75
          ? 0.2
          : 0;
    const heading = retry ? b.a : a;
    m.step(1, {
      x: drive * cos(heading),
      y: drive * sin(heading),
      intake: tick >= delay,
    });
    assert.equal(m.inventory(), 60);
    if (b.action === "Clear intake arc") held++;
    if (p.body) {
      minD = Math.min(minD, hypot(p.x - b.x, p.y - b.y));
      const forward = (p.x - b.x) * cos(b.a) + (p.y - b.y) * sin(b.a);
      oldGap = Math.min(
        oldGap,
        forward - rollerReach(b.a - orientation, p.z, p.r),
      );
      minGap = Math.min(
        minGap,
        forward -
          rollerReach(b.a - orientation, p.z, p.r, b.m.id === "biobean"),
      );
    }
    if (b.acquiring?.fault) reason = b.acquiring.fault;
    if (b.load === 2 && seated(b)) {
      reason = p.body ? "wrong" : "ok";
      break;
    }
  }
  if (tag === "pinned" || tag === "pinned offset") {
    if (tag === "pinned")
      assert(
        oldGap > 0.002 && oldGap < 0.036,
        "original pinned corner fixture changed",
      );
    assert(
      minGap > 0.002 && minGap < 0.065 && minGap > oldGap,
      "expected positive clearance to the shorter intake",
    );
    assert(p.body && b.load === 1 && !b.acquiring, "cannot pick through a gap");
    reason = "ok";
  }
  if (tag === "outside" || tag === "obstructed") {
    if (tag === "outside")
      assert(minGap > 0, "expected a measurable gap outside roller reach");
    assert(p.body && b.load === 1 && !b.acquiring, "invalid pickup in " + tag);
    if (tag === "obstructed") assert(held > 0, "sweep should stay interlocked");
    reason = "ok";
  }
  const key = tag;
  const r0 = (results[key] ??= { n: 0, ok: 0, f: [] });
  r0.n++;
  if (reason === "ok") r0.ok++;
  else
    r0.f.push([
      bearing,
      yaw,
      range,
      delay,
      side,
      reason,
      held,
      +minD.toFixed(3),
      +p.z.toFixed(3),
    ]);
  m.dispose();
}
const m = new Match("beforecore"),
  Y = m.g.y;
for (const s of [-1, 1]) {
  const silo = m.faces.find((w) => s * w.x > 0 && w.u > 0.99 && w.u < 1.04);
  for (const a of [-40, -25, 25, 40])
    for (const yaw of [0, 45, 90])
      for (const delay of [0, 50]) {
        test("rail", 0, s * Y, (-s * PI) / 2, a, yaw, 1.6, delay);
        test(
          "Silo",
          silo.x,
          silo.y - s * silo.v,
          (-s * PI) / 2,
          a,
          yaw,
          1.6,
          delay,
        );
        test(
          "Barn",
          s * bioLayout.toe(s),
          0,
          s > 0 ? PI : 0,
          a,
          yaw,
          1.6,
          delay,
        );
      }
  for (const a of [-30, 0, 30])
    for (const yaw of [-60, 0, 90])
      for (const side of [-0.045, 0.045])
        test("side", 0, s * Y, (-s * PI) / 2, a, yaw, 1.6, 0, side);
  for (const yaw of [0, 45, 90]) {
    for (const d of [
      0.58,
      0.64,
      0.675,
      rollerReach(yaw * rad) - 0.004,
      rollerReach(yaw * rad, 0.07366, 0.07366, true) - 0.004,
    ])
      test("stopped", 0, s * Y, (-s * PI) / 2, 0, yaw, d);
    for (const d of [0.755, 0.77, 0.79])
      test("outside", 0, s * Y, (-s * PI) / 2, 0, yaw, d);
  }
  for (const step of [-0.38, -0.3, 0.3, 0.38])
    for (const yaw of [0, 90])
      test("cluster", 0, s * Y, (-s * PI) / 2, 0, yaw, 0.65, 0, 0, step);
  for (const yaw of [0, 45, 90])
    test("outside", 0, s * Y, (-s * PI) / 2, 0, yaw, 0.856);
  for (const dir of [-1, 1]) {
    test("obstructed", 0, s * Y, (-s * PI) / 2, 0, 0, 0.65, 0, 0, dir * 0.27);
    test("obstructed", 0, s * Y, (-s * PI) / 2, 0, 90, 0.65, 0, 0, dir * 0.212);
  }
  // Rail and Silo form a right-angle corner. Enter along the bisector.
  for (const dir of [-1, 1])
    for (const yaw of [0, 45, 90]) {
      const x = silo.x + dir * silo.u,
        a = Math.atan2(-s, dir),
        o = a + PI - yaw * rad;
      const u = 0.074 + 0.05334 * abs(sin(o)),
        v = 0.074 + 0.05334 * abs(cos(o)),
        r = 0.074 + 0.05334 * abs(sin(yaw * rad));
      const X = x + dir * u - r * cos(a),
        Z = s * (Y - v) - r * sin(a);
      for (const delay of [0, 50]) {
        // At the bumper stop the shorter lead falls just shy of a pinned Seed.
        test("pinned", X, Z, a, 0, yaw, 1.45, delay);
        // Approach a loose Seed 60 mm farther out on the same bisector.
        test(
          "near corner",
          X + 0.06 * cos(a),
          Z + 0.06 * sin(a),
          a,
          0,
          yaw,
          1.45,
          delay,
        );
      }
      // The 2910 nose is 27 mm shorter end-on. Check the contact gap
      // at both offsets and require a pickup once clear of the corner.
      if (yaw === 90)
        for (const offset of [-0.05, 0.05]) {
          test("pinned offset", X, Z, a, 0, yaw, 1.45, 0, offset);
          test(
            "corner offset",
            X + 0.06 * cos(a),
            Z + 0.06 * sin(a),
            a,
            0,
            yaw,
            1.45,
            0,
            offset,
          );
        }
    }
}
for (const d of bioLayout.doors)
  for (const a of [-22, 22])
    for (const yaw of [0, 45, 90])
      for (const delay of [0, 55]) {
        // Start on the open side of the Door, clear of the Barn wing.
        const t = -Math.sign(d.x * d.y) * 0.61;
        test(
          "Door",
          d.x - t * sin(d.normal),
          d.y + t * cos(d.normal),
          d.normal,
          a,
          yaw,
          1.55,
          delay,
        );
      }
m.dispose();
for (const [name, q] of Object.entries(results))
  console.log(name, q.ok, q.n, JSON.stringify(q.f.slice(0, 4)));
assert(Object.values(results).every((q) => q.ok === q.n));
