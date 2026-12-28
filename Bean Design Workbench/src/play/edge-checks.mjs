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
    minGap = Infinity;
  // Preserve the existing 111 frames for approach and seating after
  // accounting for the actual deployment stroke. Late starts must have
  // captured the same Seed before the original endpoint.
  const budget = 111 + Math.ceil(60 * mouth.time);
  for (let tick = 0; tick < budget; tick++) {
    if (tick === 145 && !b.acquiring) break;
    m.step(1, {
      x: moving ? cos(a) : 0,
      y: moving ? sin(a) : 0,
      intake: tick >= delay,
    });
    assert.equal(m.inventory(), 60);
    if (b.action === "Clear intake arc") held++;
    if (p.body) {
      minD = Math.min(minD, hypot(p.x - b.x, p.y - b.y));
      const forward = (p.x - b.x) * cos(b.a) + (p.y - b.y) * sin(b.a);
      minGap = Math.min(
        minGap,
        forward - rollerReach(b.a - orientation, p.z, p.r),
      );
    }
    if (b.acquiring?.fault) reason = b.acquiring.fault;
    if (b.load === 2 && seated(b)) {
      reason = p.body ? "wrong" : "ok";
      break;
    }
  }
  if (tag === "pinned") {
    assert(
      minGap > 0.002 && minGap < 0.036,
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
    for (const d of [0.58, 0.64, 0.675, rollerReach(yaw * rad) - 0.004])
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
      // A shifted approach can make contact with a deeply pinned end-on Seed.
      if (yaw === 90)
        for (const offset of [-0.05, 0.05])
          test("corner offset", X, Z, a, 0, yaw, 1.45, 0, offset);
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
