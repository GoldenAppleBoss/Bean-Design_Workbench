// BioTurret R3, SI, world XYZ, Z up. Target-free 3D free flight.
// Shape and mass are the two project scenarios. No measured flight
// coefficients, inertia or center of pressure are available for this Seed.
// Estimate a homogeneous ellipsoid. Broadside Cd=0.54 recovers the earlier
// 170 g k ~ .057/m; axial Cd, lift, CP offset and damping are hypotheses.
// Vary them independently of the controller. The ball never seeks its goal.
import field from "./bio-layout.json" with { type: "json" };
const { cos, sin, sqrt, abs, min, max, atan2, hypot } = Math;
const A = 0.127,
  B = 0.07366,
  core = A - B,
  Ip = (A * A + B * B) / 5,
  Ia = 0.4 * B * B;
const bore = field.silos[0].boreDepth / 1e3,
  R = field.silos[0].portRadius / 1e3;
export const seedAir = Object.freeze({
  rho: 1.225,
  gravity: 9.81,
  axialCd: 0.32,
  crossCd: 0.54,
  liftSlope: 0.5,
  liftCap: 0.3,
  cpFraction: 0.06,
  rotDamping: 0.06,
});
export const axisFor = (bearing, pitch) => [
  cos(bearing) * cos(pitch),
  sin(bearing) * cos(pitch),
  sin(pitch),
];
// The Seed mesh's long axis is local +Y. It is a surface of revolution.
export function rotationFor({ axis: [x, y, z] }) {
  return [atan2(z, hypot(x, y)), 0, atan2(-x, y)];
}
const norm = (x, y, z) => sqrt(x * x + y * y + z * z);
// State x,v,n,L where n is a unit vector down the football and L is
// inertial angular momentum. World angular velocity is I(n)^-1 L.
// Keep roll and transverse rates distinct. Torque-free L stays constant.
const y = new Float64Array(12),
  mid = new Float64Array(12),
  d = new Float64Array(12);
function pack(f) {
  const { axis, mass } = f;
  if (!axis || !(mass > 0 && isFinite(mass)))
    throw Error("Need measured exit axis and scenario mass in kg");
  y[0] = f.x;
  y[1] = f.y;
  y[2] = f.z;
  y[3] = f.vx;
  y[4] = f.vy;
  y[5] = f.vz;
  const length = norm(...axis);
  if (!(length > 0)) throw Error("Invalid long axis");
  for (let i = 0; i < 3; i++) y[i + 6] = axis[i] / length;
  if (f.L) {
    for (let i = 0; i < 3; i++) y[i + 9] = f.L[i];
  } else {
    // Positive pitch is nose-up. Pitch rate is not a rifle spiral.
    const b = atan2(y[7], y[6]),
      { spin = 0, omega = 0, axialSpin = 0 } = f;
    const w = f.angularVelocity ?? [spin * sin(b), -spin * cos(b), omega];
    const wn = w[0] * y[6] + w[1] * y[7] + w[2] * y[8];
    for (let i = 0; i < 3; i++)
      y[i + 9] =
        mass * (Ip * w[i] + ((Ia - Ip) * wn + Ia * axialSpin) * y[i + 6]);
  }
  if (!y.every(Number.isFinite)) throw Error("Invalid launch state");
  f.age ??= 0;
  f.tumble ??= 0;
}
function unpack(f) {
  f.x = y[0];
  f.y = y[1];
  f.z = y[2];
  f.vx = y[3];
  f.vy = y[4];
  f.vz = y[5];
  const nx = y[6],
    ny = y[7],
    nz = y[8];
  f.axis = [nx, ny, nz];
  f.L = [y[9], y[10], y[11]];
  const dot = nx * y[9] + ny * y[10] + nz * y[11],
    k = (dot * (1 / Ia - 1 / Ip)) / f.mass;
  f.angularVelocity = [
    y[9] / (Ip * f.mass) + k * nx,
    y[10] / (Ip * f.mass) + k * ny,
    y[11] / (Ip * f.mass) + k * nz,
  ];
  f.rotation = atan2(-nx, ny);
  f.pitch = atan2(nz, sqrt(nx * nx + ny * ny));
  f.spin =
    f.angularVelocity[0] * cos(f.rotation) +
    f.angularVelocity[1] * sin(f.rotation);
  f.omega = f.angularVelocity[2];
  return f;
}
function rhs(q, mass, a, wind) {
  const nx = q[6],
    ny = q[7],
    nz = q[8],
    lx = q[9],
    ly = q[10],
    lz = q[11];
  const z = 1 / (mass * Ip),
    k = ((lx * nx + ly * ny + lz * nz) * (1 / Ia - 1 / Ip)) / mass;
  const wx = z * lx + k * nx,
    wy = z * ly + k * ny,
    wz = z * lz + k * nz;
  d[0] = q[3];
  d[1] = q[4];
  d[2] = q[5];
  d[6] = (ly * nz - lz * ny) * z;
  d[7] = (lz * nx - lx * nz) * z;
  d[8] = (lx * ny - ly * nx) * z;
  const u = q[3] - (wind?.[0] ?? 0),
    v = q[4] - (wind?.[1] ?? 0),
    w = q[5] - (wind?.[2] ?? 0);
  const speed = max(1e-12, norm(u, v, w)),
    c = (nx * u + ny * v + nz * w) / speed,
    cs = min(1, c * c);
  const area = Math.PI * B * sqrt(A * A + (B * B - A * A) * cs);
  const cd = a.crossCd + (a.axialCd - a.crossCd) * cs;
  const pressureArea = 0.5 * a.rho * area * speed,
    drag = -pressureArea * cd;
  // Magnus acts perpendicular to both rotation and relative velocity.
  const mx = wy * w - wz * v,
    my = wz * u - wx * w,
    mz = wx * v - wy * u;
  const lift =
    pressureArea *
    min(
      (a.liftSlope * B) / speed,
      (a.liftCap * speed) / max(1e-12, norm(mx, my, mz)),
    );
  d[3] = (drag * u + lift * mx) / mass;
  d[4] = (drag * v + lift * my) / mass;
  d[5] = (drag * w + lift * mz) / mass - a.gravity;
  // Drag center ahead of mass by signed cpFraction * A * cos(attack).
  // A symmetric body has no preferred tip. Pressure torque can amplify
  // incidence. A negative cpFraction gives the opposite tendency.
  const moment = drag * a.cpFraction * A * c,
    decay = -pressureArea * a.rotDamping * B * B;
  d[9] = moment * (ny * w - nz * v) + decay * wx;
  d[10] = moment * (nz * u - nx * w) + decay * wy;
  d[11] = moment * (nx * v - ny * u) + decay * wz;
}
function unit(q) {
  const k = 1 / norm(q[6], q[7], q[8]);
  q[6] *= k;
  q[7] *= k;
  q[8] *= k;
}
function advance(f, h, a) {
  rhs(y, f.mass, a, f.wind);
  for (let i = 0; i < 12; i++) mid[i] = y[i] + d[i] * h * 0.5;
  unit(mid);
  rhs(mid, f.mass, a, f.wind);
  for (let i = 0; i < 12; i++) y[i] += d[i] * h;
  unit(y);
  f.tumble += norm(d[6], d[7], d[8]) * h;
  f.age += h;
}
// No target required, for dynamics tests and free-flight visualization.
export function freeFlight(f, dt, limit = 1 / 600) {
  if (!(dt >= 0 && limit > 0 && Number.isFinite(dt)))
    throw Error("Invalid time step");
  pack(f);
  const air = f.air ? { ...seedAir, ...f.air } : seedAir;
  for (let t = 0; t < dt - 1e-12; t += limit)
    advance(f, min(limit, dt - t), air);
  return unpack(f);
}
// Coarser controller prediction, mutates a candidate. Negative normal
// velocity required. The independent field solver does not see this state.
export function predict(f, normalDistance, normal = 0) {
  pack(f);
  const a = f.air ? { ...seedAir, ...f.air } : seedAir,
    c = cos(normal),
    s = sin(normal);
  const tx = y[0] * c + y[1] * s - normalDistance;
  for (let i = 0; i < 80; i++) {
    const dist = y[0] * c + y[1] * s - tx,
      u = -y[3] * c - y[4] * s;
    if (abs(dist) < 1e-6) return unpack(f);
    if (u <= 0.1 || dist < 0 || f.age > 1.5) return null;
    const w = norm(y[9], y[10], y[11]) / (Ip * f.mass);
    const h = min(0.05, 0.22 / (w || 1), dist / (u * max(1, 16 - i)));
    advance(f, h, a);
  }
  return null;
}
// Estimate spare room at mid-bore by projecting a capsule along the
// velocity vector. For aiming only. The scorer checks the entire bore.
export function marginAtBore(f, g) {
  const c = cos(g.normal),
    s = sin(g.normal),
    v = f.vx * c + f.vy * s;
  if (v >= 0) return -Infinity;
  const l = (f.vy * c - f.vx * s) / v,
    h = f.vz / v;
  const [x, y, z] = f.axis,
    normal = x * c + y * s;
  const dx = core * (y * c - x * s - l * normal),
    dz = core * (z - h * normal);
  const across = (f.y - g.y) * c - (f.x - g.x) * s,
    up = f.z - g.z;
  return (
    R -
    max(hypot(across + dx, up + dz), hypot(across - dx, up - dz)) -
    B * hypot(1, l, h) -
    0.5 * bore * hypot(l, h)
  );
}
function bounce(f, c, s) {
  const v = y[3] * c + y[4] * s;
  if (v < 0) {
    y[3] -= 1.33 * v * c;
    y[4] -= 1.33 * v * s;
  }
  unpack(f);
  return "miss";
}
// Bound the Seed by the same 254 x 147.32 mm capsule as the field.
// Sample its rotating axis against the finite CAD bore with a half-step
// padding in both space and time. Require the entire tail to clear.
export function stepShot(f, dt, obstacles = []) {
  const { g } = f,
    c = cos(g.normal),
    s = sin(g.normal);
  const air = f.air ? { ...seedAir, ...f.air } : seedAir;
  pack(f);
  f.frontSeen ??= (y[0] - g.x) * c + (y[1] - g.y) * s > A;
  for (let left = dt; left > 1e-10; ) {
    const nearBore = (y[0] - g.x) * c + (y[1] - g.y) * s < 0.41;
    const h = min(left, nearBore ? 1 / 1200 : 1 / 600);
    left -= h;
    const speed = norm(y[3], y[4], y[5]);
    advance(f, h, air);
    const nx = y[6],
      ny = y[7],
      nz = y[8];
    if (y[2] <= B + core * abs(nz) || f.age > 1.5) {
      unpack(f);
      return "miss";
    }
    for (const o of obstacles) {
      if (y[2] > 0.5 + A) continue;
      const x = y[0] - o.x,
        dy = y[1] - o.y;
      if (x * x + dy * dy > (o.r + A) ** 2) continue;
      const along = max(
        -core,
        min(core, (nx * x + ny * dy) / max(1e-10, nx * nx + ny * ny)),
      );
      const ax = x - along * nx,
        ay = dy - along * ny,
        r = hypot(ax, ay);
      if (r < o.r + B) return bounce(f, ax / (r || 1), ay / (r || 1));
    }
    const distance = (y[0] - g.x) * c + (y[1] - g.y) * s;
    const pad =
      (speed + 9.81 * h + (core * norm(y[9], y[10], y[11])) / (Ip * f.mass)) *
      h *
      0.5;
    if (distance > A + pad) {
      f.frontSeen = true;
      continue;
    }
    if (!f.frontSeen) {
      unpack(f);
      return "miss";
    }
    const dx = c * nx + s * ny,
      dy = c * ny - s * nx;
    const lateral = (y[1] - g.y) * c - (y[0] - g.x) * s,
      vertical = y[2] - g.z;
    const step = core / 16,
      r = B + step / 2 + pad;
    for (let i = -16; i <= 16; i++) {
      const offset = i * step,
        q = distance + dx * offset;
      const wall = max(0, q, -q - bore);
      if (wall >= r) continue;
      const rim = max(
        0,
        R - hypot(lateral + dy * offset, vertical + nz * offset),
      );
      const reserve = hypot(wall, rim) - r;
      f.margin = min(f.margin ?? Infinity, reserve);
      if (reserve <= 0) {
        // Hand a rejected shot back to the field at its front face.
        const back = max(0, B + abs(dx) * core - distance);
        y[0] += back * c;
        y[1] += back * s;
        return bounce(f, c, s);
      }
    }
    if (distance < -(bore + abs(dx) * core + B + pad)) {
      unpack(f);
      return "hit";
    }
  }
  unpack(f);
  return "flight";
}
