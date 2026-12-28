// Moving collision envelope measured in the intake-forward chassis frame.
// A powered mouth consumes fuel via sweep(). The external structure still
// collides with the field and with both bumpers and collectors of other bots.
import R from "@dimforge/rapier3d-compat";
import { liveF3 } from "./dumper-live.mjs";
import { bumpHeight } from "./terrain.mjs";
const { max, min, sin, cos, abs } = Math;
export function pickupFootprint(b) {
  const d = b.deploy || 0,
    t = b.teamFuel?.assembly;
  if (b.f3) {
    // Sweep the 2 in roller about the common jackshaft. The sliding
    // webbing can remain ahead of the roller as the arm lifts.
    const { angle, front } = b.hopper,
      c = cos(angle),
      s = sin(angle);
    const x = 12 + 10.519383 * c + 2.95 * s,
      z = 9 + 10.519383 * s - 2.95 * c;
    return {
      front: max(b.hx, front, (x + 1) * 0.0254),
      half: 0.3523,
      low: max(0, (z - 1) * 0.0254 - 0.025),
    };
  }
  const end = t
    ? t.nose + t.radius
    : b.remy
      ? 0.637
      : b.note
        ? 0.402
        : b.darwin
          ? 0.684
          : b.m.id === "kit26"
            ? 0.57
            : 0.599;
  const slide = t?.kind === "slide" || b.remy;
  const length = slide
    ? end - 0.298 * (1 - d)
    : 0.31 + (end - 0.31) * cos((1 - d) * (b.note ? 2.79 : 2.19));
  // Some carriages can stay extended with the intake lifting.
  const front = max(b.hx, b.hopper?.front || 0, d > 0.005 ? length : 0);
  return {
    front,
    half: min(b.hy - 0.018, b.inlet.span + 0.012),
    low: slide ? max(0, 0.18 - 0.26 * d) : max(0, (1 - d) * 0.43),
  };
}
export function extension(b, dt) {
  const c = b.extension,
    r = b.ride;
  const { front, half, low } = pickupFootprint(b);
  const extended =
    front > b.hx + 0.003 && !b.hang && b.col.collisionGroups() !== 0;
  const group = extended
    ? liveF3(b) || (b.intaking && b.load < b.m.cap)
      ? 0x00010003
      : 0x00010007
    : 0;
  if (c.collisionGroups() !== group) c.setCollisionGroups(group);
  // A powered slide grows without rigid-body velocity. Resolve its
  // stroke against the last static contact before integrating wheel forces.
  // Limit the correction to the moving nose and preserve lateral motion.
  const growth = max(0, front - (b.nose || b.hx));
  if (extended && !b.locked) {
    let dx = 0,
      dy = 0;
    for (const n of b.wallNormals || []) {
      const alignment = n.x * cos(b.a) + n.y * sin(b.a);
      if (alignment <= 0 || n.depth == null) continue;
      const travel = min(
        0.026,
        growth * alignment + max(0, n.depth - 0.003) * 0.6,
      );
      const push = max(0, travel - dx * n.x - dy * n.y);
      dx += push * n.x;
      dy += push * n.y;
    }
    if (dx || dy) {
      const t = b.body.translation();
      b.body.setTranslation({ x: t.x - dx, y: t.y - dy, z: t.z }, true);
    }
  }
  b.nose = front;
  if (!extended) {
    b.skid = 0;
    return;
  }
  const ca = cos(b.a),
    sa = sin(b.a),
    pitch = sin(r?.pitch || 0),
    roll = sin(r?.roll || 0);
  // Sample the whole leading edge. The sprung pickup rides up the incline
  // before the wheels reach it. A fast strike also imparts drag and yaw.
  let depth = 0,
    side = 0;
  if (abs(abs(b.x) - 3.645) < 1.52)
    for (const j of [-1, -0.5, 0, 0.5, 1]) {
      const v = half * j,
        u = front - 0.033;
      const x = b.x + u * ca - v * sa,
        y = b.y + u * sa + v * ca;
      const z =
        bumpHeight("rebuilt", x, y) -
        (r?.lift || 0) +
        u * pitch -
        v * roll -
        low -
        0.015;
      if (z > depth) {
        depth = z;
        side = v;
      }
    }
  const old = b.skid || 0;
  b.skid = max(depth, old - 1.85 * dt);
  if (depth > 0.0001) {
    const advance = b.vx * ca + b.vy * sa - b.omega * side;
    const load = min(
      b.mass * 5,
      depth * 1340 + (max(0, depth - old) * 24) / dt,
    );
    const drag = min(max(0, advance) * b.mass * 0.23, load * dt);
    b.body.applyImpulse({ x: -ca * drag, y: -sa * drag, z: 0 }, true);
    b.body.applyTorqueImpulse({ x: 0, y: 0, z: side * drag }, true);
  }
  const l = front - b.hx,
    x = b.hx + l / 2,
    z = 0.118 + low + b.skid - x * pitch;
  // Keep a small overlap with our own bumper at the hinge.
  if (abs((b.lastLength || 0) - l) > 0.0002) {
    if (liveF3(b)) {
      // Chamfer the swept guard from the low mouth up to the beam.
      // Only robots and the perimeter use this support hull. Loose field
      // fuel uses the separate moving cheek, tread and beam triangles.
      const u = l / 2 + 0.006,
        a = min(l * 0.25, 0.04),
        points = [];
      for (const s of [-1, 1])
        for (const [x, z] of [
          [-u, -0.093],
          [u - a, -0.093],
          [u, -0.048],
          [u, 0.068],
          [u - a, 0.093],
          [-u, 0.093],
        ]) {
          points.push(x, s * (half - (x === u ? 0.012 : 0)), z);
        }
      c.setShape(new R.ConvexPolyhedron(Float32Array.from(points)));
    } else c.setHalfExtents({ x: l / 2 + 0.006, y: half, z: 0.093 });
    b.lastLength = l;
  }
  if (abs((b.lastZ ?? 9) - z) > 0.0002 || b.lastFront !== front) {
    c.setTranslationWrtParent({ x, y: 0, z: z - 0.134 });
    b.lastZ = z;
    b.lastFront = front;
  }
}

// Mechanisms also advance between the last physics substep and drawing.
// Project the two moving roller tips against the field perimeter here so
// that a new stroke cannot appear beyond the glass for one display frame.
export function containTips(b, field) {
  if (b.hang || b.locked || !b.col.collisionGroups()) return;
  const { front, half } = pickupFootprint(b);
  if (front <= b.hx) return;
  const ca = cos(b.a),
    sa = sin(b.a);
  const excess = (p, limit) =>
    Math.sign(p) * min(0.032, max(0, abs(p) - limit));
  const dx = excess(b.x + front * ca, field.x - half * abs(sa));
  const dy = excess(b.y + front * sa, field.y - half * abs(ca));
  if (!dx && !dy) return;
  b.x -= dx;
  b.y -= dy;
  b.body.setTranslation({ x: b.x, y: b.y, z: b.body.translation().z }, true);
}
