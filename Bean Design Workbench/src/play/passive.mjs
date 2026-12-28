import {
  upper,
  lower as bedGeometry,
  leadSlope,
  liner,
  linerLow,
  linerHigh,
  roofBands,
  returnBand,
} from "./bio-channel.mjs";
// Passive yaw and feed from free X/Z translation and contact forces. SI throughout.
// +X is out, positive yaw takes the long axis from +Y toward +X.
const { sqrt, abs, min, max, sin, cos, PI, hypot, atan2 } = Math;
const rad = PI / 180,
  clip = (v, lo, hi) => max(lo, min(hi, v));
const h = 1 / 1200;
// Matched hinge-to-elbow bands, equal lands and 180 degrees of wrap.
// Ttight + Tslack = 2*T0. Solve the capstan inequality at the more
// heavily loaded band. These are design inputs pending a loaded test.
export function sharedTorque({
  pretension = 22,
  friction = 0.45,
  share = 0.6,
} = {}) {
  if (
    ![pretension, friction, share].every(Number.isFinite) ||
    pretension < 0 ||
    friction < 0 ||
    share < 0.5 ||
    share > 1
  )
    throw RangeError("Invalid BioBean belt conditions");
  return (0.022199 * 2 * pretension * Math.tanh((PI * friction) / 2)) / share;
}
export const passiveLimits = Object.freeze({
  x: 0.73,
  dx: 0.02,
  dy: 0.025,
  feedX: 0.30226,
  feedY: 0.0284,
  feedYaw: 3 * rad,
  entryDepth: 0.17,
  timeout: 1.2,
});
const L = passiveLimits;
// Read the same as-built geometry as the pickup and compression studies.
// Both rollers have equal speed in rpm, but different working radii.
const metres = (pair) => pair.map((v) => v * 0.001);

// WCP-1270 aluminum sleeve support, 1 in OD, 7/8 in ID, bearings at
// ±209 mm. E = 69 GPa estimate. Keep a rigid-shaft control for comparison.
const EI = (69e9 * PI * (0.0254 ** 4 - 0.022225 ** 4)) / 64;
const convert = ([a, b, r]) => [metres(a), metres(b), r * 0.001];
const bank = upper.map(convert),
  beds = bedGeometry.map(convert);
const toSI = ({ centers, half }) => ({
  centers: metres(centers),
  half: half * 0.001,
});
const topStrips = roofBands.map(toSI),
  returnStrip = toSI(returnBand);
const [A, , leadRadius] = bank[0];
export function startPassive({
  yaw = 0,
  side = 0,
  forward = L.x,
  speed = 1,
  z = 0.07366,
  vertical = 0,
  lateral = 0,
  omega = 0,
  mass = 0.17,
  length = 0.254,
  diameter = 0.14732,
  tread = 2.25,
  limit = 14,
  grip = 0.6,
  carpet = 0.28,
  stiffness = 2500,
  damping = 2 * sqrt(mass * stiffness),
  scrub = 0.045,
  creep = 0.15,
  patch = 1.2,
  lower = 0.3,
  entrain = 0.5,
  compliance = 1,
  taper = leadSlope,
  belts,
} = {}) {
  const a = length / 2,
    b = diameter / 2;
  const s = {
    limit,
    yaw,
    side,
    forward,
    speed,
    lateral,
    omega,
    mass,
    a,
    b,
    tread,
    grip,
    carpet,
    stiffness,
    damping,
    scrub,
    creep,
    patch,
    lower,
    entrain,
    compliance,
    taper,
    I: (mass * (a * a + b * b)) / 5,
    z,
    vz: vertical,
    v: speed,
    vx: -speed,
    vy: lateral,
    age: 0,
    ticks: 0,
    fraction: 0,
    status: "feed",
    fault: "",
    top: {},
    faces: bank.map(() => ({})),
    beds: beds.map(() => ({})),
    ground: {},
    torque: 0,
    peak: 0,
    peakClosure: 0,
    sideLoad: 0,
    sideDeflection: 0,
    peakLoad: 0,
    peakOmega: 0,
  };
  if (
    ![
      yaw,
      side,
      forward,
      speed,
      lateral,
      omega,
      mass,
      a,
      b,
      tread,
      grip,
      carpet,
      stiffness,
      damping,
      scrub,
      creep,
      patch,
      lower,
      entrain,
      compliance,
    ].every(Number.isFinite) ||
    min(mass, a, b, stiffness, creep) <= 0 ||
    min(grip, carpet, damping, scrub, patch, lower, entrain, compliance) < 0
  )
    fault(s, "Invalid dimensions or state");
  // Reserve a third of the grip for spin-up and losses. Split the rest
  // between opposing surfaces at their largest working radii, 1:1 rpm.
  s.bandLimit = sharedTorque(belts) / (1.5 * (bank[0][2] + beds[1][2]));
  return s;
}
function fault(s, why) {
  s.fault = why;
  s.status = "fault";
}
// A flat ellipsoid projects to an ellipse with squared semiaxes w2 and b².
// Find the separating normal at a roller.
function face(s, p, o, r) {
  const x = s.forward - o[0],
    z = s.z - o[1];
  let nx, nz, d;
  let t = atan2(z * s.w2, x * s.b * s.b);
  for (let j = 0; j < 5; j++) {
    nx = cos(t);
    nz = sin(t);
    d = sqrt(s.w2 * nx * nx + s.b * s.b * nz * nz);
    const gap = x * nx + z * nz - d;
    const step =
      (z * nx - x * nz + ((s.w2 - s.b * s.b) * nx * nz) / d) /
      max(0.01, gap + (s.w2 * s.b * s.b) / (d * d * d));
    if (abs(step) < 1e-7) break;
    t += clip(step, -0.45, 0.45);
  }
  p.nx = nx;
  p.nz = nz;
  p.d = d;
  p.g = r + d - x * nx - z * nz;
}
// For the supporting normal n, contact location is -Q n / sqrt(n·Q n).
// A positive skew puts the first lower reaction at y<0, giving negative
// generalized torque y Fx - x Fy. The silicone sleeve has no lateral bias.
// Elastoviscous normal force and a shared Coulomb budget for slip and spin.
// Carpet moves in -X, all four rollers share a shaft speed.
function apply(s, p, dir, mu, share = 1) {
  const { nx, nz, d, g } = p;
  p.N = 0;
  p.tau = 0;
  if (g <= 0) return;
  const ny = p === s.faces[0] ? -s.taper : 0;
  const width2 = s.a * s.a + s.b * s.b - s.w2;
  const support = sqrt(d * d + 2 * s.cross * nx * ny + width2 * ny * ny);
  let y = -(s.cross * nx + width2 * ny) / support,
    x = -(s.w2 * nx + s.cross * ny) / support;
  if (p === s.top) {
    if (abs(s.side + y) > 0.202) return;
    const q = clip(g / d, 0, 1);
    x *= 1 - q;
    y *= 1 - q;
  }
  // Resolve traction on the material actually present, including the
  // yaw moment at an edge when the ellipse overhangs a narrow band.
  if (p.stripY != null) y = p.stripY;
  const vx = s.vx + s.omega * y,
    vz = s.vz,
    vy = s.vy - s.omega * x;
  const vn = vx * nx + vz * nz + vy * ny;
  // Unloading foam relaxes toward zero without a tensile reaction.
  const elastic = g * s.stiffness;
  const spring =
    vn <= 0
      ? elastic - s.damping * vn
      : elastic / (1 + (s.damping * vn) / elastic);
  const N = (p.N = share * spring);
  const tx = -nz * dir,
    tz = nx * dir;
  // Once the floor drops away the powered counter-roller replaces
  // the stationary carpet. Both working surfaces now carry the Seed.
  const liftShare = clip((s.z - 0.09) / 0.02, 0, 1);
  const drive = p.rate * s.tread * (s.entrain + (1 - s.entrain) * liftShare);
  const du = (p === s.ground ? s.speed : drive) - vx * tx - vz * tz;
  const rad = s.patch * sqrt(g * s.b);
  const dy = -(p === s.ground ? 1 : s.scrub + (1 - s.scrub) * liftShare) * vy,
    twist = -s.omega * rad;
  // Estimated traction limit per driven surface in newtons.
  const motorLimit = p.index < 2 ? min(s.limit, s.bandLimit) : s.limit;
  const k =
    min(p === s.ground ? Infinity : motorLimit, N * mu) /
    max(s.creep, hypot(du, dy, twist));
  const shear = k * du,
    lat = k * dy + N * ny,
    fx = N * nx + tx * shear,
    fz = N * nz + tz * shear;
  p.shear = shear;
  s.fx += fx;
  s.fz += fz;
  s.lateralForce += lat;
  p.tau = y * fx - x * lat + rad * k * twist;
  if (p === s.bottom) {
    const y0 = clip(s.side + y, -0.209, 0.209),
      left = 0.209 + y0,
      right = 0.209 - y0;
    // First-order normal correction at the point of application of a
    // transverse load on a simply supported beam. It vanishes at the
    // midpoint and at either bearing. No load means no lateral drive.
    const slope =
      (s.compliance * N * left * right * (right - left)) / (3 * 0.418 * EI);
    s.lateralForce += N * slope;
    p.tau -= x * N * slope;
  }
  s.torque += p.tau;
}
// At the physical knee the supporting normal turns continuously between
// the taper and parallel sides. Resolve the finite top and bottom edges
// at the longitudinal contact point, including an oblique approach.
function guide(s) {
  const { half, knee, tip, end } = liner,
    slope = (liner.open - half) / (tip - knee);
  const side = Math.sign(s.side);
  if (!side || abs(s.side) + sqrt(s.a * s.a + s.b * s.b - s.w2) <= half) return;
  let slice = 1,
    x,
    y,
    nx,
    ny;
  for (let k = 0; k < 3; k++) {
    const c = (s.a * s.a + s.b * s.b - s.w2) * slice,
      width = sqrt(c);
    if (abs(s.side) + width <= half) return;
    const w = side * s.cross * slice,
      u = s.w2 * slice;
    x = w / width;
    y = side * width;
    nx = 0;
    ny = -side;
    if (s.forward + x > knee) {
      const d = sqrt(c - 2 * w * slope + u * slope * slope);
      x = (w - u * slope) / d;
      y = (side * (c - w * slope)) / d;
      if (s.forward + x < knee) {
        x = knee - s.forward;
        y = (side * (w * x + s.a * s.b * slice * sqrt(max(0, u - x * x)))) / u;
        nx = clip((w * side * y - c * x) / (u * y * side - w * x), 0, slope);
      } else nx = slope;
      const l = hypot(nx, ny);
      nx /= l;
      ny /= l;
    }
    const pos = s.forward + x;
    if (pos > tip || pos < end) return;
    const low = linerLow(pos),
      high = linerHigh(pos);
    const dz = s.z - clip(s.z, low, high),
      next = 1 - (dz / s.b) ** 2;
    if (next <= 0) return;
    if (abs(next - slice) < 1e-6) break;
    slice = next;
  }
  const g = -(s.forward + x - knee) * nx - (s.side + y - half * side) * ny;
  if (g <= 0) return;
  const vx = s.vx + s.omega * y,
    vy = s.vy - s.omega * x,
    vz = s.vz;
  const vn = vx * nx + vy * ny,
    vt = vy * nx - vx * ny;
  const N = max(0, g * s.stiffness - s.damping * vn);
  // Estimated sliding friction, using the same coefficient as the shoe.
  const k = (0.1 * N) / max(s.creep, hypot(vt, vz));
  const fx = N * nx + ny * k * vt,
    fy = N * ny - nx * k * vt;
  s.fx += fx;
  s.fz -= k * vz;
  s.lateralForce += fy;
  s.torque += y * fx - x * fy;
  s.sideLoad = max(s.sideLoad, N);
  s.sideDeflection = max(s.sideDeflection, g);
  if (s.firstGuide == null) {
    s.firstGuide = s.forward + x;
    s.guideTick = s.ticks;
  }
}

// Closest tangent on the straight run, or on the wrap at either end.
function run(s, p, [a, b, r], dir) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = hypot(dx, dz);
  if (!length) return face(s, p, a, r);
  const nx = (dir * dz) / length,
    nz = (-dir * dx) / length;
  const d = hypot(sqrt(s.w2) * nx, s.b * nz);
  const x = s.forward - a[0],
    z = s.z - a[1];
  const t =
    ((x - (nx * s.w2) / d) * dx + (z - (nz * s.b * s.b) / d) * dz) / length;
  if (t < 0 || t > length) return face(s, p, t < 0 ? a : b, r);
  p.nx = nx;
  p.nz = nz;
  p.d = d;
  p.g = r + d - x * nx - z * nz;
}
// Project the curved transverse Seed section onto each finite-width
// strip. Estimate the resultant force line by weighting positive local
// deflections. Use one force budget for a pair sharing the same drive.
function strips(s, p, { centers, half }) {
  const y = s.side - (s.cross * p.nx) / p.d,
    scale = p.d / (s.a * s.b);
  let deepest = -Infinity,
    moment = 0,
    weight = 0;
  for (const center of centers) {
    const edge = clip(y, center - half, center + half);
    const g = p.g - p.d * (1 - sqrt(max(0, 1 - ((edge - y) * scale) ** 2)));
    deepest = max(deepest, g);
    if (g > 0) {
      moment += (edge - s.side) * g;
      weight += g;
    }
  }
  p.g = deepest;
  if (weight) p.stripY = moment / weight;
}
function advance(s) {
  const { ground } = s;
  const flat = s.a * s.a - s.b * s.b,
    j = sin(s.yaw);
  s.w2 = s.b * s.b + flat * j * j;
  s.cross = flat * j * cos(s.yaw);
  s.torque = s.lateralForce = s.fx = 0;
  s.fz = -s.mass * 9.81;
  function deepest(list, profiles, dir) {
    let best = list[0];
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      run(s, p, profiles[i], dir);
      p.index = i;
      p.stripY = null;
      if (dir < 0) {
        strips(s, p, topStrips[i]);
        if (i === 0) {
          // The full-width lead roller still carries off-center arrivals.
          const nose = {};
          face(s, nose, A, leadRadius);
          if (nose.g > p.g) {
            Object.assign(p, nose);
            p.stripY = null;
          }
        }
      } else if (i >= 5) strips(s, p, returnStrip);
      if (dir < 0 && !i)
        p.g += s.taper * clip(s.side - (s.cross * p.nx) / p.d, -0.187, 0.187);
      p.rate =
        dir < 0
          ? i >= 2
            ? 0.59
            : 1
          : i < 2
            ? profiles[i][2] / leadRadius
            : i === 4
              ? 0
              : i >= 5
                ? 0.59
                : 0;
      if (p.g > best.g) best = p;
    }
    return best;
  }
  const top = (s.top = deepest(s.faces, bank, -1)),
    bed = deepest(s.beds, beds, 1);
  s.bottom = s.beds[0];
  ground.nx = 0;
  ground.nz = 1;
  ground.d = s.b;
  ground.g = s.b - s.z;
  apply(
    s,
    top,
    -1,
    s.grip * (1 + 0.25 * clip((s.forward - 0.61) / 0.04, 0, 1)),
  );
  apply(
    s,
    bed,
    1,
    bed.index < 2
      ? s.lower
      : bed.index < 4
        ? 0.015
        : bed.index === 4
          ? 0.1
          : s.lower,
  );
  apply(s, ground, 1, s.carpet);
  if (top.N > 0) {
    s.firstRoller ??= s.ticks;
    if (top.index >= 1) s.firstRear ??= s.ticks;
    s.rollerLoad = max(s.rollerLoad || 0, top.N);
  }
  if (bed.N > 0 && bed.index === 1) {
    s.firstTransfer ??= s.ticks;
    s.lowerLoad = max(s.lowerLoad || 0, bed.N);
    s.transferImpulse = (s.transferImpulse || 0) + h * bed.N;
  }
  if (top.N > 0 && bed.N > 0) s.firstPinch ??= s.ticks;
  if (s.firstPinch != null) {
    if (top.N > 0 && bed.N > 0 && top.index >= 2) s.indexContact = true;
    if (top.nx * bed.nx + top.nz * bed.nz >= 0)
      s.unopposed = (s.unopposed || 0) + 1;
    if (!top.N || !bed.N) s.freeTicks = (s.freeTicks || 0) + 1;
    s.minimum = min(s.minimum ?? 1, top.g, bed.g);
  }
  // Combined deflection includes both compliant treads. Keep this
  // separate from Seed strain. Effective series stiffness 2.5 N/mm
  // assumes Seed 3.125 N/mm plus tread pair 12.5 N/mm.
  const closure = top.g + max(ground.g, bed.g);
  s.peakClosure = max(s.peakClosure, closure);
  s.seedCompression = s.peakClosure * 0.8;
  guide(s);
  // Leading corner of each magazine web. Project the yawed ellipse
  // onto its near edge until the widest section enters the channel.
  const sign = Math.sign(s.side),
    width2 = s.a * s.a + s.b * s.b - s.w2;
  const dx = min(liner.web - s.forward, (sign * s.cross) / sqrt(width2));
  if (sign && dx * dx < s.w2) {
    const radius = sqrt(s.w2 - dx * dx);
    const half = (sign * s.cross * dx + s.a * s.b * radius) / s.w2;
    const g = abs(s.side) + half - liner.webHalf;
    if (g > 0) {
      const slope = (sign * s.cross - (s.a * s.b * dx) / radius) / s.w2;
      const ny = -sign / hypot(1, slope),
        nx = -sign * ny * slope;
      const vn =
        (s.vx + s.omega * sign * half) * nx + (s.vy - s.omega * dx) * ny;
      const force = max(0, s.stiffness * g * abs(ny) - s.damping * vn);
      s.fx += nx * force;
      s.lateralForce += ny * force;
      s.torque += (sign * half * nx - dx * ny) * force;
    }
  }
  s.peak = max(s.peak, top.g, bed.g);
  s.peakLoad = max(s.peakLoad, top.N, bed.N);
  s.vx += (h * s.fx) / s.mass;
  s.vz += (h * s.fz) / s.mass;
  s.v = hypot(s.vx, s.vz);
  s.vy += (h * s.lateralForce) / s.mass;
  s.omega += (h * s.torque) / s.I;
  s.peakOmega = max(s.peakOmega, abs(s.omega));
  s.forward += h * s.vx;
  s.z += h * s.vz;
  s.side += h * s.vy;
  s.yaw += h * s.omega;
  s.age = ++s.ticks * h;
  if (s.forward <= L.feedX) {
    if (
      s.firstPinch == null ||
      s.freeTicks ||
      top.index < 2 ||
      s.beds[5].g <= 0 ||
      !top.N ||
      !bed.N
    )
      fault(s, "Missed index");
    else if (2 * hypot(s.a * sin(s.yaw), s.b * cos(s.yaw)) > L.entryDepth)
      fault(s, "Feed skew");
    else if (abs(s.side) > L.feedY) fault(s, "Side clearance");
    else s.status = "ready";
  } else if (s.age >= L.timeout) fault(s, "Feed timeout");
}
export function stepPassive(s, dt) {
  if (s.status !== "feed") return s.status;
  if (!Number.isFinite(dt) || dt < 0) fault(s, "Invalid time step");
  s.fraction += dt;
  while (s.fraction + 1e-12 >= h && s.status === "feed") {
    advance(s);
    s.fraction -= h;
  }
  return s.status;
}
