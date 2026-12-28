// BioBean ballistic model, SI. Nominal exit speeds and the fitted drag
// coefficient reproduce the two CAD launch studies (see bio-motion.mjs).
// This is an estimate for a broadside 170 g Seed, not measured telemetry.
import { rail, seedPose, rearExitSpeed, doorExitSpeed } from "./bio-pick.mjs";
import { diameter } from "./bio-channel.mjs";
const { cos, sin, hypot, abs, PI, max, min } = Math;
const radius = diameter * 0.0005,
  core = 0.127 - radius,
  drag = 0.057,
  gravity = 9.81;
// A 4 in rear flywheel at 2300 rpm. The Door uses the front indexer
// alone, with a 33.748 mm effective radius and 5% estimated slip.
export const launcher = {
  silo: { speed: rearExitSpeed, pitch: (37 * PI) / 180, rpm: 2300 },
  door: {
    speed: doorExitSpeed,
    pitch: (-4 * PI) / 180,
    rpm: Math.ceil((doorExitSpeed * 30) / (PI * 0.033748 * 0.95)),
  },
};
export function releaseSeed(b, j, g, error = 0) {
  const kind = g.door ? "door" : "silo",
    spec = launcher[kind];
  const [forward, side, z] = seedPose(rail[kind], b.deploy, b.seedSides[j]);
  const c = cos(b.a),
    s = sin(b.a),
    dx = c * forward - s * side,
    dy = s * forward + c * side;
  const x = b.x + dx,
    y = b.y + dy,
    yaw = b.seedYaws[j],
    rotation = b.a - yaw;
  const bearing = b.a + (g.door ? 0 : PI) + error,
    pitch = spec.pitch + error * 0.43;
  const speed = spec.speed * min(1, max(0, b.rpm / spec.rpm)),
    h = speed * cos(pitch);
  // Chassis translation and tangential velocity at the exit, not the axle.
  const vx = b.vx - b.omega * dy + h * cos(bearing),
    vy = b.vy + b.omega * dx + h * sin(bearing),
    vz = speed * sin(pitch);
  return {
    b,
    g,
    kind,
    type: "seed",
    origin: { x, y, z },
    velocity: [vx, vy, vz],
    bearing,
    rotation,
    yaw,
    r: radius,
    x,
    y,
    z,
    vx,
    vy,
    vz,
    age: 0,
    trail: [],
  };
}
// Midpoint integration. The free-flight path does not read the target.
function advance(f, h) {
  const k = drag * hypot(f.vx, f.vy, f.vz),
    u = 1 - (k * h) / 2;
  const vx = f.vx * u,
    vy = f.vy * u,
    vz = f.vz * u - (gravity * h) / 2,
    d = drag * hypot(vx, vy, vz);
  f.x += vx * h;
  f.y += vy * h;
  f.z += vz * h;
  f.vx -= d * vx * h;
  f.vy -= d * vy * h;
  f.vz -= (d * vz + gravity) * h;
  f.age += h;
}
// Project the two ends of the same capsule used by Rapier onto the
// opening, including sweep during oblique entry. For the circular Silo
// use the larger projected radius, a conservative bound on the ellipse.
function clears(f, c, s) {
  const { g } = f,
    across = (f.y - g.y) * c - (f.x - g.x) * s,
    up = f.z - g.z;
  const normal = f.vx * c + f.vy * s;
  if (normal >= 0) return false;
  const h = (f.vy * c - f.vx * s) / normal,
    v = f.vz / normal;
  const a = f.rotation - g.normal;
  const x = core * (cos(a) + sin(a) * h),
    z = core * sin(a) * v;
  if (g.door)
    return (
      abs(across) + abs(x) + radius * hypot(1, h) < 0.1651 &&
      abs(up) + abs(z) + radius * hypot(1, v) < 0.1524
    );
  return (
    max(hypot(across + x, up + z), hypot(across - x, up - z)) +
      radius * hypot(1, h, v) <
    0.3048
  );
}
function bounce(f, c, s) {
  const normal = f.vx * c + f.vy * s;
  if (normal < 0) {
    // Return to the rigid-body world at first contact. Preserve tangential
    // momentum and use the loose Seed's restitution on the normal component.
    f.vx -= 1.33 * normal * c;
    f.vy -= 1.33 * normal * s;
  }
  return "miss";
}
export function stepShot(f, dt, obstacles = []) {
  const { g } = f,
    c = cos(g.normal),
    s = sin(g.normal);
  const gap = () => c * (f.x - g.x) + s * (f.y - g.y);
  const depth = radius + core * abs(sin(f.rotation - g.normal));
  for (let left = dt; left > 1e-10;) {
    const h = min(left, 1 / 600);
    left -= h;
    const start = gap();
    advance(f, h);
    if (f.z <= radius || f.age > 1) return "miss";
    for (const o of obstacles) {
      if (f.z > 0.5 + radius) continue;
      const x = f.x - o.x,
        y = f.y - o.y,
        d = hypot(x, y);
      if (d > o.r + 0.127) continue;
      const along = max(
        -core,
        min(core, x * sin(f.rotation) - y * cos(f.rotation)),
      );
      const ax = x - along * sin(f.rotation),
        ay = y + along * cos(f.rotation),
        r = hypot(ax, ay);
      if (r < o.r + radius) return bounce(f, ax / (r || 1), ay / (r || 1));
    }
    const end = gap();
    if (end <= depth && !f.entering) {
      // Evaluate clearance at the center crossing before allowing the
      // leading surface into an opening. Never spawn a miss behind a wall.
      const vn = f.vx * c + f.vy * s;
      if (vn >= -0.1) return "miss";
      const trial = { ...f };
      advance(trial, max(0, end / -vn));
      if (!clears(trial, c, s)) {
        const penetration = max(0, depth - end);
        f.x += penetration * c;
        f.y += penetration * s;
        return bounce(f, c, s);
      }
      f.entering = true;
    }
    if (end <= 0 && start > 0) return "hit";
  }
  return "flight";
}
