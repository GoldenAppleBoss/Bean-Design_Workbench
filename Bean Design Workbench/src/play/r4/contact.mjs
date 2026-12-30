// R4 bench, centered and aligned. SI units. Solve in the azimuth frame (+x toward goal).
// Represent an ellipsoid as the exact union of its inscribed normal spheres.
// Search the 1D medial axis instead of applying contacts at the mass center.
import G from "./bioturret-contact.json" with { type: "json" };
const { sin, cos, abs, hypot, min, max, sqrt, PI, atan2, asin } = Math;
const clamp = (x, l, h) => min(h, max(x, l)),
  A = 0.127,
  C = -0.194;
export const bank = {
  angle: (36 * PI) / 180,
  z: 0.58,
  station: 0.145,
  stationR: 0.112,
  upper: 1.2,
  entry: 0.054,
  tilt: 81,
  beltz: 0.501,
  r: 0.101,
};
// The existing throat delivers broadside along its local Y. Preserve its actual
// heading and angular velocity when changing coordinates at the optical gate.
export function axial(s, p, h, ctl) {
  const a = s.turretYaw + PI,
    c = cos(a),
    d = sin(a),
    b = s.b,
    m = s.mass;
  const ca = cos(p.yaw - a),
    sa = sin(p.yaw - a),
    cp = cos(p.pitch),
    sp = sin(p.pitch);
  let ux = ca * cp,
    uy = sa * cp,
    uz = sp;
  let X = c * (p.x - C) + d * p.y,
    Y = c * p.y - d * (p.x - C),
    Z = p.z;
  const v = c * p.vx + d * p.vy,
    w = c * p.vy - d * p.vx,
    r = p.vz;
  let fx = -m * (c * (ctl.ax || 0) + d * (ctl.ay || 0)),
    fy = -m * (c * (ctl.ay || 0) - d * (ctl.ax || 0)),
    fz = -m * 9.81;
  const it = (m * (A * A + b * b)) / 5,
    il = (m * 2 * b * b) / 5;
  const wx = p.rollRate * ux + p.spin * sa - p.omega * ca * sp * cp;
  const wy = p.rollRate * uy - p.spin * ca - p.omega * sa * sp * cp,
    wz = p.rollRate * uz + p.omega * cp * cp;
  let tx = 0,
    ty = 0,
    tz = 0;
  const K = s.layout ?? bank,
    S = sin(K.angle),
    L = cos(K.angle),
    e = A * A - b * b,
    lim = e / A;
  p.station =
    X * cos((K.tilt * PI) / 180) + (Z - K.beltz) * sin((K.tilt * PI) / 180);
  let x0 = 0,
    y0 = 0,
    z0 = 0,
    t0 = 0,
    g = 0;
  // Contact against swept line, or finite inclined rectangle in a belt plane.
  // Solve the incoming pair and tip fences in the measured lower frame,
  // then transform normals and axes for accumulation in the upper frame.
  const delta = s.gripYaw === undefined ? 0 : s.gripYaw - a,
    gc = cos(delta),
    gs = sin(delta);
  function gap(t, x, y, z, dx, dy, dz, len, rad, span = 0, register = false) {
    let i = X + t * ux - x,
      j = Y + t * uy - y,
      k = Z + t * uz - z;
    if (register) {
      const px = X + t * ux,
        py = Y + t * uy;
      i = gc * px + gs * py - x;
      j = gc * py - gs * px - y;
    }
    const signed = i * dx + j * dy + k * dz,
      f = clamp(signed, 0, len);
    if (span < 0) {
      j -= clamp(j, span, -span);
    }
    if (span > 0) {
      const coord = k * dx - i * dz,
        u = clamp(abs(coord), 0.004, span) * (coord < 0 ? -1 : 1);
      k -= u * dx;
      i += u * dz;
    }
    i -= f * dx;
    j -= f * dy;
    k -= f * dz;
    // Finite cylinders. Project to the edge of the actual disk if beyond a tire end.
    const side = signed - f,
      dist = sqrt(max(1e-15, i * i + j * j + k * k - side * side));
    if (abs(side) > 0) {
      const c = min(1, rad / dist);
      i -= c * (i - side * dx);
      j -= c * (j - side * dy);
      k -= c * (k - side * dz);
      rad = 0;
    }
    const n = sqrt(i * i + j * j + k * k) || 1e-10;
    x0 = (register ? gc * i - gs * j : i) / n;
    y0 = (register ? gs * i + gc * j : j) / n;
    z0 = k / n;
    t0 = t;
    g = b * sqrt(1 - (t * t) / e) + rad - n;
    return ux * x0 + uy * y0 + uz * z0 + (b * t) / (e * sqrt(1 - (t * t) / e));
  }
  function patch(
    x,
    y,
    z,
    dx,
    dy,
    dz,
    len,
    rad,
    span,
    tag,
    U,
    V,
    W,
    speed,
    mu,
    scale = 1,
  ) {
    const register = (tag === 8 || tag === 10) && s.gripYaw !== undefined;
    let lo = -lim,
      hi = lim;
    for (let i = 0; i < 13; i++) {
      const mid = (lo + hi) * 0.5;
      if (gap(mid, x, y, z, dx, dy, dz, len, rad, span, register) < 0) lo = mid;
      else hi = mid;
    }
    if (tag >= 16 && tag <= 18 && s.priming && s.state !== "fire")
      p.minHeldWheelGap = min(p.minHeldWheelGap ?? Infinity, -g);
    if (g <= 0) return;
    if (register) {
      const tx = dx,
        u = U;
      dx = gc * tx - gs * dy;
      dy = gs * tx + gc * dy;
      U = gc * u - gs * V;
      V = gs * u + gc * V;
    }
    const rate = register ? s.gripRate : s.headRate;
    const rr = b * sqrt(1 - (t0 * t0) / e) - 0.5 * g;
    const lx = t0 * ux - x0 * rr,
      ly = t0 * uy - y0 * rr,
      lz = t0 * uz - z0 * rr;
    const vx = v + wy * lz - wz * ly + rate * (Y + ly),
      vy = w + wz * lx - wx * lz - rate * (X + lx),
      vz = r + wx * ly - wy * lx;
    const vn =
      x0 * vx +
      y0 * vy +
      z0 * vz -
      (tag === 10 ? (x0 * U + y0 * V + z0 * W) * speed : 0);
    const n = max(
      0,
      scale * (s.stiffness * g - 2 * sqrt(m * s.stiffness) * vn),
    );
    if (tag === 10) {
      s.tipP = max(s.tipP, n * abs(vn - x0 * vx - y0 * vy - z0 * vz));
      s.peakTip = max(s.peakTip, n);
      s.tipWork = max(s.tipWork, 0.5 * scale * s.stiffness * g * g);
    }
    if (!n) return;
    if (
      (tag >= 16 && tag <= 18) ||
      tag === 8 ||
      tag === 9 ||
      tag === 11 ||
      tag === 12
    ) {
      // Material velocity tangent to each wheel at the actual contact normal.
      const uu = dy * z0 - dz * y0,
        vv = dz * x0 - dx * z0,
        ww = dx * y0 - dy * x0;
      const sign =
        tag === 11 ? 1 : tag === 12 ? -1 : tag < 16 ? -Math.sign(y) : -1;
      U = uu * sign;
      V = vv * sign;
      W = ww * sign;
    }
    const uv = x0 * U + y0 * V + z0 * W;
    const sx = (U - uv * x0) * speed - (vx - vn * x0),
      sy = (V - uv * y0) * speed - (vy - vn * y0),
      sz = (W - uv * z0) * speed - (vz - vn * z0);
    const f =
      (n * mu * s.mu) / max(s.creep ?? 0.12, sqrt(sx * sx + sy * sy + sz * sz));
    const j = f * (sx * U + sy * V + sz * W);
    const q = n * x0 + f * sx,
      l = n * y0 + f * sy,
      o = n * z0 + f * sz;
    fx += q;
    fy += l;
    fz += o;
    tx += ly * o - lz * l;
    ty += lz * q - lx * o;
    tz += lx * l - ly * q;
    if (s.priming) {
      const load = (X + lx) * l - (Y + ly) * q;
      if (tag === 8 || tag === 10) s.reaction += load;
      else s.upperReaction += load;
    }
    p.peak = max(p.peak, g);
    s.peak = max(s.peak, g);
    s.peakLoad = max(s.peakLoad, n);
    if (tag === 8 || tag === 9) {
      s.M[(tag - 8) * 2 + (y > 0 ? 1 : 0)].force += j;
      p.mask |= tag === 8 ? 8 : 1024;
    }
    if (tag === 9) {
      s.transportLoad += j;
      p.entry = true;
      p.mask |= 1024;
    }
    if (tag === 10) {
      p.mask |= 64;
    }
    if (tag === 11 || tag === 12) {
      s.shaftImpulse[tag - 11] += j * h;
      p.mask |= 128;
    }
    if (tag >= 16 && tag <= 18) {
      s.motors[tag - 16].force += j;
      p.contactBits |= 1 << (tag - 16);
      p.wheel = true;
      p.boost = p.contactBits === 7;
      p.mask |= 16;
    }
  }
  const D = K.station;
  if (s.early && Z < 0.419) {
    for (const [tag, y, z] of [
      [11, -0.079905665, 0.32544],
      [12, 0.079905665, 0.32544],
      [12, 0.07208, 0.27605],
    ]) {
      if (abs(Z - z) > 0.09 && abs(p.pitch) < 0.026) continue;
      for (let i = -3; i <= 3; i++)
        patch(
          (i - 0.5) * 0.0254,
          y,
          z,
          1,
          0,
          0,
          0.0254,
          0.0127,
          0,
          tag,
          0,
          0,
          1,
          s.bankSpeed[tag - 11],
          0.6,
          s.scale,
        );
    }
  }
  for (const side of [-1, 1]) {
    const k = side > 0 ? 1 : 0;
    // Fixed to receiver: finite flat tip cheeks. Z along the stock, width along Y.
    if (s.guide) {
      const reach = s.open - 0.1365,
        arm = sqrt(0.025 ** 2 - reach ** 2);
      const z = 0.38 - arm + sqrt(0.025 ** 2 - 0.0095 ** 2);
      patch(
        side * s.open,
        0,
        z,
        0,
        0,
        1,
        0.05,
        0,
        -0.053,
        10,
        -side,
        0,
        -reach / arm,
        s.closeSpeed,
        s.wallMu,
        s.tipK / s.stiffness,
      );
    }
    for (let j = -s.pairs; j <= s.pairs; j++)
      patch(
        -0.0127 + j * 0.0254,
        side * 0.101,
        0.384,
        1,
        0,
        0,
        0.0254,
        0.0381,
        0,
        8,
        0,
        0,
        1,
        s.M[k].v,
        0.6,
        s.recvK ?? 1,
      );
    if (s.gripOnly) continue;
    const u = cos((K.tilt * PI) / 180),
      v = sin((K.tilt * PI) / 180);
    patch(
      K.entry - v * 0.0127,
      side * K.r,
      K.beltz + u * 0.0127,
      v,
      0,
      -u,
      0.0254,
      0.0381,
      0,
      9,
      u,
      0,
      v,
      s.M[k + 2].v,
      0.6,
    );
  }
  if (!s.gripOnly) {
    // R4F passive guides. Head coordinates from cad/guides.py (metres).
    // Tag 19 has zero surface drive. Its reactions load the yaw carrier.
    for (const side of [-1, 1])
      patch(-0.017, side * 0.083, 0.497, 0, 0, 1, 0.202, 0.006,
        0, 19, 0, 0, 0, 0, 0.14);
    patch(0.133, -0.05, 0.456, 0, 1, 0, 0.1, 0.006,
      0, 19, 0, 0, 0, 0, 0.12);
    for (let j = -12; j <= 12; j++) {
      const t = (lim * j) / 12,
        rr = b * b * (1 - (t * t) / e);
      const station = L * (X + t * ux) + S * (Z - K.z + t * uz),
        ds = max(0, D - 0.06435 - station, station - D + 0.058);
      if (ds * ds < rr) {
        const bound =
          hypot(Y + t * uy, -S * (X + t * ux) + L * (Z - K.z + t * uz)) +
          sqrt(rr - ds * ds);
        p.bore = min(p.bore ?? 1, 0.114 - bound);
      }
    }

    for (let i = 0; i < 3; i++) {
      const y = i === 0 ? 0 : (i === 1 ? 1 : -1) * Math.SQRT1_2,
        z = i === 0 ? 1 : -Math.SQRT1_2;
      const dx = y * S,
        dy = z,
        dz = -y * L;
      patch(
        L * D - K.stationR * S * z - dx * 0.0127,
        K.stationR * y - dy * 0.0127,
        K.z + S * D + K.stationR * L * z - dz * 0.0127,
        dx,
        dy,
        dz,
        0.0254,
        G.wr,
        0,
        16 + i,
        L,
        0,
        S,
        s.motors[i].w * G.wr,
        0.6,
      );
    }
  }
  // Integrate angular momentum (the long principal axis precesses).
  const Xw = wx + (h * tx) / it,
    Yw = wy + (h * ty) / it,
    Zw = wz + (h * tz) / it;
  const roll = Xw * ux + Yw * uy + Zw * uz;
  const nx = ux + h * (Yw * uz - Zw * uy),
    ny = uy + h * (Zw * ux - Xw * uz),
    nz = uz + h * (Xw * uy - Yw * ux);
  const length = sqrt(nx * nx + ny * ny + nz * nz);
  const hx = it * Xw + (il - it) * p.rollRate * ux,
    hy = it * Yw + (il - it) * p.rollRate * uy,
    hz = it * Zw + (il - it) * p.rollRate * uz;
  ux = nx / length;
  uy = ny / length;
  uz = nz / length;
  const hor = max(0.001, hypot(ux, uy));
  p.rollRate = (hx * ux + hy * uy + hz * uz) / il;
  p.omega = (hz - uz * p.rollRate * il) / (it * hor * hor);
  p.spin = (hx * uy - hy * ux) / (it * hor);
  p.pitch = asin(clamp(uz, -1, 1));
  p.yaw = atan2(uy, ux) + a;
  p.theta += h * p.rollRate;
  p.vx += ((fx * c - fy * d) * h) / m;
  p.vy += ((fx * d + fy * c) * h) / m;
  p.vz += (fz * h) / m;
  p.x += p.vx * h;
  p.y += p.vy * h;
  p.z += p.vz * h;
  if (p.wheel && p.stage === "shuttle") {
    p.stage = "wheel";
    s.events.push({ what: "wheel", id: p.id, t: s.time });
  }
  p.out = p.wheel && X * L + (Z - K.z) * S > D && !(p.mask & 16);
  p.maxPitch = max(p.maxPitch || 0, abs(p.pitch));
  p.minPitch = min(p.minPitch || 0, p.pitch);
  p.u = X;
  p.d = (Z - K.z) * L - X * S;
  if (!Number.isFinite(p.x + p.z + p.omega + p.spin))
    throw Error("Nonfinite R3 contact");
}
