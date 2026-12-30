// SI. Coordinates are world east, north, up. Bearing is positive CCW from +X.
import field from "./bio-layout.json" with { type: "json" };
import {
  axisFor,
  predict,
  marginAtBore,
  stepShot,
} from "./bioturret-flight.mjs";
const { cos, sin, min, max, abs, hypot, PI, atan2, sqrt } = Math;
export const goals = field.silos.flatMap((s) =>
  s.ports.map((p) => ({
    team: p.alliance,
    silo: s.id,
    x: p.center[0] * 0.001,
    y: p.center[1] * 0.001,
    z: p.center[2] * 0.001,
    normal: atan2(s.inward[1], s.inward[0]),
    depth: s.boreDepth * 0.001,
    r: s.portRadius * 0.001,
  })),
);
export const wrap = (a) => atan2(sin(a), cos(a));
export const pivot = -0.194;
export function launch(r) {
  if (
    !r.exit ||
    !Number.isFinite(
      r.v + r.vz + r.spin + r.y + r.yaw + r.rollRate + r.omega + r.pitch + r.t,
    )
  )
    return;
  const a = (r.deg * PI) / 180,
    c = cos(a),
    s = sin(a);
  return {
    m: r.m,
    t: r.t,
    x: c * r.x + s * r.y,
    y: c * r.y - s * r.x,
    z: r.z,
    v: r.v,
    w: r.side,
    vz: r.vz,
    pitch: r.pitch,
    yaw: wrap(r.yaw - a),
    spin: r.spin,
    omega: r.omega,
    roll: r.rollRate,
    bore: r.bore,
  };
}
export function advance(b, t) {
  const ax = b.ax || 0,
    ay = b.ay || 0;
  return {
    ...b,
    x: b.x + t * (b.vx + 0.5 * ax * t),
    y: b.y + t * (b.vy + 0.5 * ay * t),
    vx: b.vx + t * ax,
    vy: b.vy + t * ay,
    a: b.a + t * b.omega,
  };
}
export function hub(b) {
  const x = pivot * cos(b.a),
    y = pivot * sin(b.a);
  return {
    x: b.x + x,
    y: b.y + y,
    vx: b.vx - y * b.omega,
    vy: b.vy + x * b.omega,
  };
}
// The barrel has stopped relative to the chassis at commitment. The controller
// must bound omega before committing. The same transform is used for test/prediction.
export function seedAtExit(b, direction, k) {
  const h = hub(b),
    a = b.a + PI + direction,
    s = sin(a),
    c = cos(a);
  const rx = c * k.x - s * k.y,
    ry = s * k.x + c * k.y;
  return {
    x: h.x + rx,
    y: h.y + ry,
    z: k.z,
    vx: h.vx + c * k.v - s * k.w - b.omega * ry,
    vy: h.vy + s * k.v + c * k.w + b.omega * rx,
    vz: k.vz,
    mass: k.m,
    spin: k.spin,
    axis: axisFor(a + k.yaw, k.pitch),
    omega: b.omega + k.omega,
    axialSpin: k.roll - k.omega * sin(k.pitch),
  };
}
export function assess(f, g) {
  const c = cos(g.normal),
    s = sin(g.normal),
    start = (f.x - g.x) * c + (f.y - g.y) * s;
  if (start <= 0.127 || !predict(f, start + 0.5 * g.depth, g.normal))
    return -Infinity;
  return marginAtBore(f, g);
}
// Whole-Seed field collision check at ≤1/1200 s near the rim. No target in the ODE.
export function release(f, g, { wind, air, obstacles = [], trace } = {}) {
  const ball = { ...f, g, wind, air };
  let outcome = "flight";
  while (outcome === "flight") {
    outcome = stepShot(ball, 1 / 120, obstacles);
    if (trace)
      trace.push([
        ball.age,
        ball.x,
        ball.y,
        ball.z,
        ...ball.axis,
        ball.margin ?? null,
      ]);
  }
  return {
    outcome,
    margin: ball.margin ?? null,
    time: ball.age,
    tumble: ball.tumble,
    final: [ball.x, ball.y, ball.z],
  };
}
export function aimed(b, g, wait, k, direction) {
  const f = seedAtExit(advance(b, wait + k.t), direction, k);
  return assess(f, g);
}
export function direct(b, g, k) {
  const pose = advance(b, k.t),
    h = hub(pose);
  return wrap(atan2(g.y - h.y, g.x - h.x) - pose.a - PI);
}
export function intercept(b, g, k) {
  const pose = advance(b, k.t),
    h = hub(pose);
  const dx = g.x - h.x - 0.5 * g.depth * cos(g.normal),
    dy = g.y - h.y - 0.5 * g.depth * sin(g.normal);
  const u = k.v - pose.omega * k.y,
    v = k.w + pose.omega * k.x;
  // | d - v_chassis*t | = | muzzle + exit*t |. Earliest positive intercept.
  const A = u * u + v * v - h.vx * h.vx - h.vy * h.vy,
    B = k.x * u + k.y * v + dx * h.vx + dy * h.vy;
  const C = k.x * k.x + k.y * k.y - dx * dx - dy * dy,
    D = B * B - A * C;
  if (D <= 0 || A <= 0) return NaN;
  const t = -C / (B + sqrt(D));
  if (!(t > 0 && t <= 1.5)) return NaN;
  return wrap(
    atan2(dy - t * h.vy, dx - t * h.vx) -
      atan2(k.y + t * v, k.x + t * u) -
      pose.a -
      PI,
  );
}
