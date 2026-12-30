// R4B. SI vehicle coordinates (+X front, +Y left, +Z up). Sensor and contact
// dynamics derived from feed/receive.py. The Seed is never seated by assignment.
import { infeed, freeSeed, recoverMouth } from "./bioturret-infeed.mjs";
import G from "./r4/bioturret-contact.json" with { type: "json" };
const { sqrt, abs, hypot, min, max, sin, cos, PI } = Math;
const dt = 1 / 2400,
  clip = (v, l, h) => max(l, min(h, v));
const pivot = -0.194,
  A = 0.127,
  R = 0.025 / sin(PI / 20),
  X = pivot + R / 2,
  Z = 0.32544;
const rw = 0.0127,
  rr = 0.0381,
  F = ((0.03374 / rw) * 15) / 36;
const inertia = [
  0,
  (5.5e-5 + 3 * 16e-6) / rw ** 2 + 0.75 * F ** 2,
  (5.5e-5 + 8 * 16e-6) / rw ** 2 + 0.75 * F ** 2,
  0.000055 / rr ** 2,
  0.000055 / rr ** 2,
];
const count = [0, 3, 8, 1, 1];
function faces(scale) {
  const out = [];
  const add = (x, z, x2, z2, r, y0, y1, bank, ratio, k, mu) => {
    const u = x2 - x,
      v = z2 - z;
    out.push({
      x,
      z,
      u,
      v,
      L: u || v ? 1 / (u * u + v * v) : 0,
      r,
      y0,
      y1,
      bank,
      ratio,
      k,
      mu,
    });
  };
  for (let i = 0; i < 2; i++)
    for (const y of i ? [-0.092, 0, 0.092] : [-0.023, 0.019])
      add(
        ...G.index[i],
        i ? 0.28988 : 0.284,
        i ? 0.14663 : 0.34555,
        G.indexR[i],
        y - 0.0075,
        y + 0.0075,
        i + 1,
        i ? -F : F,
        i ? 0.58 : 0.5,
        i ? 0.3 : 0.6,
      );
  function bend(x, z, bank) {
    for (let w = -3.5; w < 3.5; w++)
      add(
        x,
        z,
        x,
        z,
        rw,
        w * 0.0254,
        (w + 1) * 0.0254,
        bank,
        bank === 1 ? 1 : -1,
        scale,
        0.6,
      );
  }
  const U = 0.329632852234837,
    L = 0.1748205273967209;
  bend(X + 0.045 + 0.035, U, 1);
  bend(X + 0.045 + 0.045, L, 2);
  bend(X + 0.045, Z, 1);
  bend(X + 0.045, Z - R, 2);
  bend(X, Z, 1);
  for (let i = 0; i < 6; i++)
    bend(X - R * sin((i * PI) / 10), Z - R * cos((i * PI) / 10), 2);
  for (const d of [1, -1])
    add(
      pivot + d * 0.101,
      0.384,
      pivot + d * 0.101,
      0.384,
      rr,
      -0.0127,
      0.0127,
      d > 0 ? 3 : 4,
      d,
      0.65,
      0.6,
    );
  return out;
}
export function createPickup({
  mass = 0.17,
  layer = 1,
  b = 0.07366,
  stiffness = 2500,
  mu = 1,
} = {}) {
  return {
    mass,
    b,
    stiffness,
    mu,
    layer,
    faces: faces(layer === 1 ? 1 / 7 : 0.5),
    damp: 2 * sqrt(mass * stiffness),
    seeds: [],
    id: 0,
    time: 0,
    tick: 0,
    rem: 0,
    w: [0, 0, 0, 0, 0],
    loads: [0, 0, 0, 0, 0],
    peakTorque: [0, 0, 0, 0, 0],
    roller: 0,
    index: 0,
    rollerAngle: 0,
    indexAngle: 0,
    turnAngle: 0,
    lowerIndexAngle: 0,
    lowerTurnAngle: 0,
    activeGrip: false,
    phase: "Idle",
    peak: 0,
    events: [],
  };
}
function event(s, p, what) {
  s.events.push({
    what,
    id: p.fieldId ?? p.id,
    t: s.time,
    x: p.x,
    y: p.y,
    z: p.z,
    vx: p.vx,
    vy: p.vy,
    vz: p.vz,
    yaw: p.yaw,
  });
  if (s.events.length > 96) s.events.shift();
}
export function addPickup(s, opts = {}) {
  if (s.seeds.length >= 2) return null;
  const p = {
    ...freeSeed({ ...opts, b: s.b }),
    stage: "carpet",
    ...opts,
    id: ++s.id,
    peak: 0,
    age: 0,
    settled: 0,
    mask: 0,
  };
  s.seeds.push(p);
  event(s, p, "admit");
  return p;
}
// Finite inside faces from B-fixed.step and B-yaw.step in the deployed,
// open receiver. Neither saddle nor tip cheek extends into the index gap.
// These are intact face envelopes. Cutouts, friction and edge radii require
// validation on the assembly before treating a side strike as recoverable.
const edges = [
  [-0.355, -0.3296, 0.1016, 0.343, 0.14565],
  [-0.3296, -0.006, 0.30788, 0.343, 0.14565],
  [-0.3296, -0.246, 0.251, 0.30788, 0.14565],
  [-0.2622, -0.186, 0.1516, 0.251, 0.14565],
  [-0.186, -0.006, 0.146, 0.19045, 0.14565],
  [-0.247, -0.141, 0.38, 0.43, 0.146],
];
function bend(s, p, ax, ay, alpha) {
  // The 2-D broadside section is extended to finite-width yawed ellipses,
  // with the same Coulomb budget shared by tangential traction and lateral slip.
  const b = s.b,
    m = s.mass,
    c = cos(p.yaw),
    a = sin(p.yaw),
    b2 = b * b,
    D = A * A - b2;
  const k = b2 + D * c * c,
    rx = (A * A * b2) / k,
    xy = -D * a * c;
  let fx = -m * ax,
    fy = -m * ay,
    fz = -m * 9.81,
    spin = 0,
    yaw = 0;
  p.mask = 0;
  for (const q of s.faces) {
    if (q.bank > 2 && !s.activeGrip) continue;
    let x = p.x - q.x,
      z = p.z - q.z;
    if (q.L) {
      const t = clip((x * q.u + z * q.v) * q.L, 0, 1);
      x -= q.u * t;
      z -= q.v * t;
    }
    if (abs(x) > A + q.r || abs(z) > b + q.r) continue;
    const l = hypot(x, z),
      nx = x / l,
      nz = z / l;
    const y =
      clip(p.y - (xy * nx) / sqrt(b2 + D * (nx * a) ** 2), q.y0, q.y1) - p.y;
    const w = 1 - (y * y) / k;
    if (w <= 0) continue;
    const shift = (xy * y) / k,
      r = sqrt(w * (rx * nx * nx + b2 * nz * nz));
    const g = r - shift * nx - l + q.r;
    if (g <= 0) continue;
    const u = shift - (w * rx * nx) / r + nx * g * 0.5,
      v = (-w * b2 * nz) / r + nz * g * 0.5;
    const vx = p.vx - p.omega * y + p.spin * c * v,
      vy = p.vy + p.omega * u + p.spin * a * v,
      vz = p.vz - p.spin * (c * u + a * y);
    const n = (s.stiffness * g - s.damp * (nx * vx + nz * vz)) * q.k;
    if (n <= 0) continue;
    const slip = s.w[q.bank] * q.ratio - (vx * nz - vz * nx);
    const f = (s.mu * q.mu * n) / max(0.12, hypot(slip, vy));
    const tx = nx * n + nz * slip * f,
      ty = -vy * f,
      tz = nz * n - nx * slip * f;
    fx += tx;
    fy += ty;
    fz += tz;
    spin += c * (v * tx - u * tz) + a * (v * ty - y * tz);
    yaw += u * ty - y * tx;
    s.loads[q.bank] += slip * f * q.ratio;
    s.peak = max(s.peak, g);
    p.peak = max(p.peak, g);
    p.mask |= 1 << q.bank;
  }
  // Find the deepest side contact in ellipsoid coordinates, then apply
  // a force at that point. A gap between faces supplies no restoring force.
  if (abs(p.y) + sqrt(k) > 0.14565) {
    let best = 1,
      u,
      y,
      v;
    for (const [x0, x1, z0, z1, span] of edges) {
      const dy = Math.sign(p.y) * span - p.y;
      const dx = clip((xy * dy) / k, x0 - p.x, x1 - p.x),
        dz = clip(0, z0 - p.z, z1 - p.z);
      const rho =
        (dx * c + dy * a) ** 2 / b2 +
        (dy * c - dx * a) ** 2 / (A * A) +
        (dz * dz) / b2;
      if (rho < best) {
        best = rho;
        u = dx;
        y = dy;
        v = dz;
      }
    }
    if (best < 1 && best > 1e-12) {
      const U = (u * c + y * a) / b2,
        V = (y * c - u * a) / (A * A);
      let nx = -U * c + V * a,
        ny = -U * a - V * c,
        nz = -v / b2;
      const l = hypot(nx, ny, nz),
        g = (sqrt(best) - best) / l;
      nx /= l;
      ny /= l;
      nz /= l;
      const vx = p.vx - p.omega * y + p.spin * c * v,
        vy = p.vy + p.omega * u + p.spin * a * v,
        vz = p.vz - p.spin * (c * u + a * y);
      const vn = vx * nx + vy * ny + vz * nz,
        n = max(0, s.stiffness * g - s.damp * vn);
      const f =
        (0.2 * s.mu * n) /
        max(0.12, hypot(vx - vn * nx, vy - vn * ny, vz - vn * nz));
      const tx = n * nx - (vx - vn * nx) * f,
        ty = n * ny - (vy - vn * ny) * f,
        tz = n * nz - (vz - vn * nz) * f;
      fx += tx;
      fy += ty;
      fz += tz;
      spin += c * (v * tx - u * tz) + a * (v * ty - y * tz);
      yaw += u * ty - y * tx;
      p.sidePinch = max(p.sidePinch || 0, g);
    }
  }
  p.vx += (dt * fx) / m;
  p.vy += (dt * fy) / m;
  p.vz += (dt * fz) / m;
  p.omega += dt * ((yaw * 5) / (m * (A * A + b2)) - alpha);
  p.spin += (dt * spin * 5) / (2 * m * b2);
  p.x += dt * p.vx;
  p.y += dt * p.vy;
  p.z += dt * p.vz;
  p.yaw += dt * p.omega;
  p.theta += dt * p.spin;
}
function sensor(s, p) {
  if (s.tick % 12 !== 0) return;
  const c = s.sensor;
  const z = c.next;
  c.next = p.x < -0.139 && p.z > 0.305 ? Math.round(p.z * 2000) / 2000 : null;
  if (z === null) {
    c.req = 1;
    return;
  }
  // Hold a lateral pickup below the upper tires while the receiver closes.
  const e = (abs(p.y) > 0.003 ? 0.395 : 0.4005) - z;
  if (c.prev !== null) c.vobs += (z - c.prev - 0.005 * c.vobs) / 0.017;
  c.prev = z;
  if (abs(e) < 0.009) c.I = clip(c.I + 0.1 * e, -0.04, 0.04);
  c.req = clip(40 * e + c.I - 0.25 * c.vobs, -1, 1);
}
function speed(s, j, request) {
  const v = s.w[j],
    r = j < 3 ? rw : rr;
  const drag = ((0.008 * count[j]) / r) * clip(v / 0.03, -1, 1);
  const cap =
    j < 3
      ? min(
          0.85,
          4.11 *
            0.85 *
            max(
              0,
              10.5 / 12 -
                (Math.sign(request - v) * v) / (((7758 * PI) / 30) * r),
            ),
        )
      : ((0.549 * 0.9) / 2) *
        clip(1 - (Math.sign(request - v) * v) / (24.35 * rr * 2), 0, 1);
  const force = s.disabled
    ? 0
    : clip(
        ((request - v) * inertia[j]) / (j < 3 ? 0.008 : 0.0032),
        -cap / r,
        cap / r,
      );
  s.peakTorque[j] = max(s.peakTorque[j], abs(force * r));
  s.w[j] += (dt * (force - s.loads[j] - drag)) / inertia[j];
}
function integrate(s, ctl, out) {
  s.disabled = !!ctl.disabled;
  const [lead, second] = s.seeds,
    ready = !s.disabled && ctl.canLoad && !out.received,
    open = ready || s.activeGrip;
  if (!s.activeGrip && lead && lead.x < 0.1 && open && !ctl.reverse) {
    s.activeGrip = true;
    s.sensor = { prev: null, next: null, vobs: 0, I: 0, req: 1 };
    s.w[3] = ctl.east ?? s.w[3];
    s.w[4] = ctl.west ?? s.w[4];
    lead.stage = "bend";
    event(s, lead, "bend");
  }
  if (s.activeGrip) sensor(s, lead);
  const candidate = lead?.z > 0.364 && lead.x < 0 ? second : lead;
  const queue = !open || (!!second && candidate === second);
  // While still collecting, register the leading Seed on the powered bed.
  // Keep the pair separated during the transition from pickup to strafe.
  // Release by elapsed belt time, independent of chassis commands or aim.
  if (
    ctl.intake &&
    !queue &&
    candidate &&
    candidate.x < 0.38 &&
    candidate.x > 0.11 &&
    !s.activeGrip
  )
    candidate.indexTime ??= s.time;
  const settle =
    !queue && candidate && !s.activeGrip && s.time - candidate.indexTime < 0.35;
  let target = ctl.intake ? 4.65 / F : 0;
  if (candidate) {
    // Advance only the independent belts while the empty jaw returns.
    // Keep the grip drives with the turret until it is open and aligned.
    const recovering =
      queue &&
      !second &&
      !ctl.reverse &&
      !s.disabled &&
      ctl.recoveryGrip &&
      abs(candidate.yaw) < 0.15 &&
      abs(candidate.y) < 0.012;
    const nearZero =
      recovering &&
      abs(ctl.recoveryGrip.q) < 0.165 &&
      abs(ctl.recoveryGrip.v) < 2.4;
    const stop = !recovering ? 0.159 : nearZero ? -0.127 : 0.058;
    const distance = candidate.x - stop;
    if (candidate.x > 0.38) target = 4.65 / F;
    else if (queue || settle)
      target =
        clip(distance * 15, -0.4, min(3.25, sqrt(max(0, 40 * distance)))) / F;
    else target = min(3.25, sqrt(F * F + 40 * max(0, candidate.x - 0.115))) / F;
  }
  if (ctl.reverse) target = -0.6 / F;
  if (!ctl.intake && lead?.stage === "carpet" && !lead.contact && !ctl.reverse)
    target = 0;
  const busy = lead && lead.x < 0.3 && lead.x > -0.16;
  let mouth = busy && second ? clip(35 * (0.108 - second.z), -0.6, 1.5) : 3;
  if (s.tick % 20 === 0) s.regrip = recoverMouth(s, ctl.reverse);
  mouth = ctl.reverse
    ? -1.5
    : !ctl.intake && !s.seeds.some((p) => p.contact && p.x > 0.27)
      ? 0
      : (s.regrip ?? mouth);
  let head = 0,
    kicker = 0;
  s.loads.fill(0);
  for (const p of s.seeds) {
    const omega = ctl.omega || 0,
      alpha = ctl.alpha || 0;
    const ax =
      (ctl.ax || 0) - 2 * omega * p.vy - alpha * p.y - omega * omega * p.x;
    const ay =
      (ctl.ay || 0) + 2 * omega * p.vx + alpha * p.x - omega * omega * p.y;
    p.age += dt;
    if (p.x >= 0.1) {
      infeed(p, dt, {
        mass: s.mass,
        b: s.b,
        mu: s.mu,
        stiffness: s.stiffness,
        speed: s.roller,
        index: s.index,
        lowerIndex: s.w[2] * F,
        approach: ctl.approach ?? 1,
        ax,
        ay,
      });
      p.omega -= dt * alpha;
      s.loads[1] += p.inUpperLoad * F;
      s.loads[2] += p.inLowerLoad * F;
      head += p.inHeadLoad;
      kicker += p.inKickerLoad;
      if ((p.inTop > 0 || p.inBed > 0) && p.contact == null) {
        p.contact = s.time;
        event(s, p, "roller");
      }
      if (p.x < 0.29 && !p.indexed) {
        p.indexed = true;
        event(s, p, "index");
      }
    } else bend(s, p, ax, ay, alpha);
  }
  const fh = (0.75 * 1.1) / 0.02595,
    fk = 0.75 / 0.02595;
  const lo = max((-fh - head) / 1.40803, (-fk - kicker) / 0.63398),
    hi = min((fh - head) / 1.40803, (fk - kicker) / 0.63398);
  s.roller +=
    dt *
    (s.disabled
      ? (-head - kicker - 0.5 * s.roller) / (1.40803 + 0.63398)
      : clip(clip((mouth - s.roller) / dt, -16, 16), lo, hi));
  speed(s, 1, target);
  speed(s, 2, target);
  if (s.activeGrip) {
    speed(s, 3, s.sensor.req);
    speed(s, 4, s.sensor.req);
  } else if (ctl.east == null) {
    speed(s, 3, ready ? 1 : 0);
    speed(s, 4, ready ? 1 : 0);
  }
  s.index = s.w[1] * F;
  s.rollerAngle += (dt * s.roller) / 0.02595;
  s.indexAngle += (dt * s.index) / 0.03374;
  s.turnAngle += (dt * s.w[1]) / rw;
  s.lowerTurnAngle -= (dt * s.w[2]) / rw;
  s.lowerIndexAngle -= (dt * s.w[2] * F) / 0.03374;
  if (s.activeGrip) {
    const p = lead;
    // The open tip can already touch the Seed. Allow 10 microns of elastic
    // residual after settling (0.025 N at nominal stiffness). Preserve it in p.
    const low = abs(p.y) > 0.003;
    const held =
      !s.disabled &&
      ready &&
      (p.mask & 24) === 24 &&
      abs(p.y) + hypot(A * cos(p.yaw), s.b * sin(p.yaw)) <= 0.14601 &&
      abs(p.x - pivot) + abs(A * sin(p.yaw)) < 0.053 &&
      abs(p.x - pivot) < 0.004 &&
      p.z >= (low ? 0.394 : 0.4) &&
      p.z <= (low ? 0.401 : 0.412) &&
      abs(p.vz) < 0.025;
    p.settled = held ? p.settled + dt : 0;
    if (p.settled >= 0.06 && s.tick % 20 === 19) {
      p.east = s.w[3];
      p.west = s.w[4];
      p.ctrl = { ...s.sensor };
      p.rollRate = p.spin;
      p.stage = "receiver";
      out.received = p;
      s.seeds.shift();
      event(s, p, "receiver");
      s.activeGrip = false;
    }
  }
  for (let i = s.seeds.length - 1; i >= 0; i--) {
    const p = s.seeds[i];
    if (
      (p.x > 0.66 && !p.inTop && !p.inBed && p.vx > 0) ||
      p.z < 0 ||
      p.x < -0.42 ||
      abs(p.y) > 0.3 ||
      p.z > 0.55
    ) {
      s.seeds.splice(i, 1);
      event(s, p, "ejected");
      out.ejected.push(p);
      if (i === 0) s.activeGrip = false;
    }
  }
  s.phase = s.disabled
    ? "Disabled"
    : s.activeGrip
      ? "Powered bend"
      : s.seeds.length
        ? !open && s.seeds[0].x < 0.28
          ? "Queued"
          : "Intaking"
        : "Idle";
  s.tick++;
  s.time = s.tick * dt;
}
export function stepPickup(s, duration, ctl = {}) {
  const out = { received: null, ejected: [] };
  s.rem += duration;
  while (s.rem + 1e-12 >= dt) {
    integrate(s, ctl, out);
    s.rem -= dt;
  }
  return out;
}
