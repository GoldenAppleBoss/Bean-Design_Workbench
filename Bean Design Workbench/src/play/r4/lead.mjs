// Common feed solution across both Seed masses. No mass sensor or driver waypoints.
import {
  wrap,
  advance,
  intercept,
  aimed,
  direct,
  hub,
  pivot,
  goals,
} from "./trajectory.mjs";
const { sin, cos, min, max, hypot, abs, atan2, PI, sqrt } = Math;
export const defaults = {
  reserve: 0.04,
  releaseMargin: 0.022,
  maxOmega: 0.95,
  maxAccel: 1.3,
  age: 0.05,
};
const finite = Number.isFinite;
export function blocked(b, g, c = defaults) {
  if (
    !g ||
    ![
      g.x,
      g.y,
      g.normal,
      g.z,
      g.depth,
      b.x,
      b.y,
      b.a,
      b.vx,
      b.vy,
      b.omega,
      b.ax ?? 0,
      b.ay ?? 0,
      b.alpha ?? 0,
      b.age ?? 0,
    ].every(finite)
  )
    return "Telemetry";
  if (b.disabled || b.age > c.age) return "Pose stale";
  if (
    abs(b.omega) > c.maxOmega ||
    abs(b.alpha || 0) > 1.2 ||
    hypot(b.ax || 0, b.ay || 0) > c.maxAccel
  )
    return "Steady speed";
  return null;
}
export function track(b, g) {
  const h = hub(b);
  return wrap(atan2(g.y - h.y, g.x - h.x) - b.a - PI);
}
export function confirm(b, g, k, heading) {
  let margin = Infinity;
  for (const s of k.ks) {
    const reserve = aimed(b, g, 0, s, heading);
    if (!finite(reserve)) return -Infinity;
    margin = min(margin, reserve);
  }
  return margin;
}
// Approximate mid-bore crossing for the planner only. Keep both the light
// and heavy cases. A launch can miss if the midpoint is too high/low,
// or if the velocity tangent makes even the 73.66 mm waist too wide.
// Every surviving row still goes through the calibrated rotating model.
function possible(b, g, c, s, k, yaw, reserve) {
  // Bound this approximation to the measured R4B rows and field ports.
  // Other fixtures and control settings take the original full prediction.
  if (
    g.r !== goals[0].r ||
    g.depth !== goals[0].depth ||
    g.z !== goals[0].z ||
    !(
      k.v >= 4 &&
      k.v <= 7 &&
      abs(k.spin) < 20 &&
      k.t > 0.2 &&
      k.t < 0.32 &&
      abs(k.w) < 1e-5 &&
      (k.m === 0.17 || k.m === 0.2) &&
      reserve >= 0.04 &&
      reserve <= 0.13
    )
  )
    return true;
  const t = k.t,
    ax = b.ax || 0,
    ay = b.ay || 0,
    omega = b.omega;
  const angle = b.a + t * omega,
    d = angle + PI + yaw,
    dx = cos(d),
    dy = sin(d);
  const px = pivot * cos(angle),
    py = pivot * sin(angle);
  const x = px + k.x * dx - k.y * dy,
    y = py + k.y * dx + k.x * dy;
  const vx = b.vx + t * ax - omega * y + dx * k.v - dy * k.w,
    vy = b.vy + t * ay + omega * x + dy * k.v + dx * k.w;
  const U = -vx * c - vy * s;
  if (U <= 0.1) return false;
  const dist =
    (b.x - g.x + x + t * (b.vx + 0.5 * ax * t)) * c +
    (b.y - g.y + y + t * (b.vy + 0.5 * ay * t)) * s;
  if (dist <= 0.127) return false;
  const tau = (dist + g.depth / 2) / U;
  // Broad phase only. Tau is the vacuum flight time to the midpoint.
  // For drag rate d, the gravity drop integral (-log(1-d*tau)-d*tau)/d²
  // starts with these three terms. The nominal .026/m drag and .0026
  // transverse spin coefficients are between axial and broadside values.
  // Inflate the aperture by 32 mm + 150 mm/s² times tau² for the neglected
  // profile changes, Magnus and higher terms. This is an engineering screen,
  // not a mathematical guarantee over arbitrary aerodynamic parameters.
  const v = sqrt(vx * vx + vy * vy + k.vz * k.vz);
  const loss = 0.026 * v;
  const K = tau * tau * (0.5 + tau * loss * (1 / 3 + tau * loss * 0.25));
  const lift = 0.0026 * k.spin * (dx * vx + dy * vy);
  const z = k.z - g.z + k.vz * tau - (9.81 - lift) * K;
  const q = (s * vx - c * vy) / U,
    w = (k.vz - (9.81 - lift) * (tau + 1.5 * loss * tau * tau)) / U;
  const slope = sqrt(q * q + w * w);
  const margin =
    g.r - abs(z) - 0.07366 * sqrt(1 + slope * slope) - 0.5 * g.depth * slope;
  return margin + (0.032 + 0.15 * tau * tau) >= reserve;
}
export function solve(
  b,
  g,
  rows,
  { reserve = 0.04, lock = null, refine = true } = {},
) {
  let best = null;
  const c = cos(g.normal),
    s = sin(g.normal),
    h = hub(b);
  if ((h.x - g.x) * c + (h.y - g.y) * s < 0.4) return null;
  for (const row of rows) {
    const k = row.ks;
    const near = intercept(b, g, k[0]),
      far = intercept(b, g, k[1]);
    if (!finite(near + far)) continue;
    const diff = wrap(far - near);
    const center = wrap(near + 0.5 * diff);
    if (abs(diff) > 0.25) continue;
    const density = refine ? [0, -0.25, 0.25] : [0];
    for (const t of lock == null ? density : [0]) {
      const heading = lock ?? wrap(center + t * diff);
      if (
        !possible(b, g, c, s, k[1], heading, reserve) ||
        !possible(b, g, c, s, k[0], heading, reserve)
      )
        continue;
      const heavy = aimed(b, g, 0, k[1], heading);
      if (!(heavy >= reserve) || (best && heavy <= best.reserve)) continue;
      const room = min(heavy, aimed(b, g, 0, k[0], heading));
      if (room >= reserve && (!best || room > best.reserve)) {
        best = {
          rpm: row.rpm,
          ratio: row.ratio,
          heading,
          reserve: room,
          lead: wrap(heading - direct(b, g, k[0])),
          row,
        };
      }
    }
  }
  return best;
}
// Find the earliest robust window the two drives can reach. The measured
// controls still check both angles and RPM just before commitment.
const windows = new WeakMap();
export function search(
  b,
  g,
  rows,
  feasible,
  { start = 0, end = 1.5, step = 0.05, lock = null, reserve = 0.04 } = {},
) {
  if (blocked(b, g)) return null;
  // Reuse identical projected states, including a second sweep with a
  // different motor deadline and every future instant of a motionless pose.
  const signature = [
    g.x,
    g.y,
    g.z,
    g.normal,
    g.depth,
    g.r,
    b.x,
    b.y,
    b.a,
    b.vx,
    b.vy,
    b.omega,
    b.ax || 0,
    b.ay || 0,
    reserve,
  ].join("/");
  let cache = windows.get(rows);
  if (cache?.signature !== signature || cache.values.size > 250) {
    cache = { signature, values: new Map() };
    windows.set(rows, cache);
  }
  const stopped = !(b.vx || b.vy || b.ax || b.ay || b.omega);
  function lookup(t, at, lock) {
    const key = (stopped ? 0 : t) + ":" + lock;
    if (!cache.values.has(key))
      cache.values.set(key, solve(at, g, rows, { lock, reserve }));
    return cache.values.get(key);
  }
  for (let t = start; t <= end + 1e-8; t += step) {
    const at = advance(b, t);
    const k = lookup(t, at, lock);
    if (k && feasible(k, t)) return { ...k, wait: t };
    if (k && lock == null && abs(k.heading) > PI - 0.16) {
      // A feasible turn can meet the aperture before reaching the opposite
      // cable stop. Evaluate that angle against both independent flight curves.
      for (const sign of [-1, 1]) {
        const bound = lookup(t, at, sign * (PI - 0.015));
        if (bound && feasible(bound, t)) return { ...bound, wait: t };
      }
    }
  }
  return null;
}
export function gripTarget(yaw, current) {
  // The long axis is bidirectional. Grip zero is chassis +Y and launcher zero is −X.
  let best = Infinity,
    target;
  for (let n = -2; n <= 2; n++) {
    const a = yaw + PI * 0.5 + n * PI;
    // Favor co-turning to avoid sweeping a loaded tip under the opposite tire.
    const cost = abs(current - a) + 0.4 * abs(yaw - PI / 2 - a);
    if (abs(a) > PI - 0.015 || abs(yaw - a) > PI || cost >= best) continue;
    target = a;
    best = cost;
  }
  return target;
}
export function travel(delta, limit, accel, v = 0) {
  // Respect speed already accumulated by the powered head as it aims
  // during reload. Decelerate to rest first only when overshoot is unavoidable.
  const d = abs(delta),
    u = v * (delta < 0 ? -1 : 1),
    braking = (u * u) / (2 * accel);
  if (u > 0 && d < braking) return u / accel + 2 * sqrt((braking - d) / accel);
  const peak = sqrt(accel * d + u * u * 0.5);
  if (peak <= limit) return (2 * peak - u) / accel;
  return (
    (2 * limit - u) / accel + (d + braking - (limit * limit) / accel) / limit
  );
}
