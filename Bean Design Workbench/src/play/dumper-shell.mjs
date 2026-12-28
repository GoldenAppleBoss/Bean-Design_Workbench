// Rapier sees the exposed surfaces of the live F3, including the open
// shooter throat. Once fuel is admitted, the DEM tests every occurrence.
import R from "@dimforge/rapier3d-compat";
import DF from "../dumper-f3/motion.js";
import { liveModel } from "./dumper-live.mjs";
const inch = 0.0254,
  base = 0.004 - 0.134;
const { sin, cos } = Math,
  cache = new WeakMap();
const exposed =
  /flank$|leaf$|_rail$|gearShield|towerGuard|carrier|drum_band|hood_\d.skin|^stripper|feed_divider|hopper_panel|_sector|^crash_beam|truss$|^floor_\d\.tube|_cheek$|^apron$|^kicker\.grip$|^pickup\.\d+$/;
function surface(m, parts) {
  const xyz = [],
    indices = [];
  for (const p of parts) {
    const start = xyz.length / 3,
      [v, f] = m.mesh[p.mesh],
      [x, y, z] = p.pos,
      [u, b, w] = p.angle;
    const A = cos(u),
      B = cos(b),
      C = cos(w),
      U = sin(u),
      V = sin(b),
      W = sin(w);
    for (let j = 0; j < v.length; j += 3) {
      const a = 0.001 * v[j],
        h = 0.001 * v[j + 1],
        k = 0.001 * v[j + 2];
      const i = C * a - W * h,
        l = W * a + C * h,
        q = B * k - V * i;
      xyz.push(
        inch * (x + B * i + V * k),
        inch * (y + A * l - U * q),
        inch * (z + U * l + A * q),
      );
    }
    for (const i of f) indices.push(start + i);
  }
  return [Float32Array.from(xyz), Uint32Array.from(indices)];
}
function groups(m) {
  if (!cache.has(m)) {
    const parts = m.parts.filter(
      (p) =>
        (exposed.test(p.id) || p.group === "Hopper" || p.anchor) &&
        !p.shoe &&
        !p.edge,
    );
    const motion = (p) =>
      p.spin === "pickup"
        ? "pickup"
        : p.motion === "slide"
          ? p.slide === 0.5
            ? "middle"
            : p.slide
              ? "slide"
              : "rest"
          : p.motion || "rest";
    const group = (k) =>
      surface(
        m,
        parts.filter((p) => motion(p) === k),
      );
    const bumps = m.parts.filter(
      (p) =>
        p.group === "Bumpers" && /core$|welting|corner|sole$|cap$/.test(p.id),
    );
    const [points] = surface(m, bumps);
    const cords = m.parts.filter((p) => p.edge);
    if (cords.length !== DF.netEdges.length)
      throw Error("F3 CAD net does not match the contact mesh");
    cache.set(m, {
      points,
      cords,
      rest: group("rest"),
      middle: group("middle"),
      slide: group("slide"),
      hood: group("hood"),
      arm: group("arm"),
      pickup: group("pickup"),
    });
  }
  return cache.get(m);
}
function hinge(col, x, z, angle) {
  const c = cos(angle),
    s = sin(angle);
  col.setTranslationWrtParent({
    x: inch * (x * (1 - c) + z * s),
    y: 0,
    z: base + inch * (z * (1 - c) - x * s),
  });
  col.setRotationWrtParent({
    x: 0,
    y: -sin(angle / 2),
    z: 0,
    w: cos(angle / 2),
  });
}
function install(b, world) {
  const data = groups(liveModel()),
    C = R.ColliderDesc;
  // One convex bumper perimeter for chassis impacts. CAD welting and
  // corner caps supply the actual vertical profile.
  b.col.setShape(new R.ConvexPolyhedron(data.points));
  b.col.setTranslationWrtParent({ x: 0, y: 0, z: base });
  const attach = (desc, mask) =>
    world.createCollider(
      desc.setMass(0).setRestitution(0.24).setCollisionGroups(mask),
      b.body,
    );
  b.upper.setShape(new R.TriMesh(...data.rest));
  b.upper.setTranslationWrtParent({ x: 0, y: 0, z: base });
  const add = (key) => attach(C.trimesh(...data[key]), 0x00080004);
  const middle = add("middle"),
    slide = add("slide"),
    hood = add("hood"),
    arm = add("arm"),
    pickup = add("pickup");
  const net = data.cords.map(({ edge: [a, d] }, i) => {
    const shape = C.capsule(inch, (DF.cord * inch) / 2);
    if (!i) b.roof.setShape(shape.shape);
    const col = i ? attach(shape, 0) : b.roof;
    col.setRestitution(0.03);
    return { col, a, d };
  });
  return { arm, pickup, middle, slide, hood, net };
}
const mounted = new WeakMap();
export function fieldShell(b, world) {
  let q = mounted.get(b);
  if (!q) {
    q = install(b, world);
    mounted.set(b, q);
  }
  const { front, crown, angle } = b.hopper;
  if (angle !== q.angle) {
    hinge(q.arm, 12, 9, angle);
    hinge(q.pickup, 12, 9, angle);
    // Powered pickup transfers at the mouth before reaching the sleeve.
    q.angle = angle;
  }
  const mask = b.intaking && b.load < b.m.cap ? 0 : 0x00080004;
  if (mask !== q.mask) {
    q.pickup.setCollisionGroups(mask);
    q.mask = mask;
  }
  if (q.pitch !== b.hoodAngle) {
    hinge(q.hood, -8.24, 14.96, b.hoodAngle);
    q.pitch = b.hoodAngle;
  }
  if (q.front !== front) {
    const x = front - 24.94 * inch;
    q.middle.setTranslationWrtParent({ x: x / 2, y: 0, z: base });
    q.slide.setTranslationWrtParent({ x, y: 0, z: base });
  }
  const knots = DF.netPoints(
    front / inch,
    Math.max(0, crown / inch - DF.netZ),
    b.hopper.net,
  );
  const lift = b.ride?.lift || 0;
  // A fixed peak height does not imply a fixed shape. Both families of
  // strands follow their individual nodes, including at a sliding hem.
  for (const { col, a, d } of q.net) {
    const [x, y, z] = knots[a],
      [u, v, w] = knots[d];
    if (
      q.front === front &&
      q.lift === lift &&
      q.knots[a][2] === z &&
      q.knots[d][2] === w
    )
      continue;
    const dx = u - x,
      dy = v - y,
      dz = w - z,
      L = Math.hypot(dx, dy, dz);
    col.setHalfHeight((L * inch) / 2);
    col.setTranslationWrtParent({
      x: ((x + u) * inch) / 2,
      y: ((y + v) * inch) / 2,
      z: base + ((z + w) * inch) / 2,
    });
    // Rapier capsules run along local +Y. CAD edges are always wound in
    // increasing grid order, so the shortest rotation is well defined.
    const k = 1 / Math.sqrt(2 * L * (L + dy));
    col.setRotationWrtParent({ x: dz * k, y: 0, z: -dx * k, w: (L + dy) * k });
    const high = (Math.max(z, w) + DF.cord / 2) * inch + 0.004 + lift > 0.565;
    col.setCollisionGroups(high ? 0x00180024 : 0x00080004);
  }
  q.front = front;
  q.lift = lift;
  q.knots = knots;
}
