// Cyclone, Broncobots 2026 Technical Book pp. 10–11. The hook and
// feed wheels have independent drives. The ring holds eight balls,
// separate from the single vertical transfer through the turret bearing.
const { PI, cos, sin, hypot, min, max } = Math;
export const dye = {
  radius: 0.2794,
  orbit: 0.201,
  slots: 8,
  hookRps: 2.5,
  wheelRps: 95,
  feedLimit: 18,
};
const tau = 2 * PI,
  pitch = tau / dye.slots;
const sites = Array.from({ length: dye.slots }, (_, i) => [
  dye.orbit * cos(i * pitch),
  -dye.orbit * sin(i * pitch),
]);
export function initRotor() {
  return {
    angle: 0,
    wheels: 0,
    hookSpeed: 0,
    wheelSpeed: 0,
    wait: 0,
    transfers: 0,
  };
}
export function ringLoad(b, c, i) {
  const [u, v] = sites[i],
    f = c.ball;
  c.station = i;
  f.x = b.teamFuel.x + u;
  f.y = v;
  f.z = 0.242;
  f.vx = f.vy = f.vz = 0;
}
export function advanceRotor(b, dt, run) {
  const d = b.hopper.dye,
    x = b.teamFuel.x;
  const ring = Array(dye.slots).fill(null);
  let transfer = null;
  for (const c of b.cargo) {
    if (c.passing || c.pick) continue;
    if (c.radial != null) transfer = c;
    else if (c.station != null) ring[c.station] = c;
  }
  // Gravity fills the nearest free sector. Interpolate the fall into
  // the annulus so a loose ball never teleports across the magazine.
  for (const c of b.cargo) {
    if (
      c.pick ||
      c.passing ||
      c.radial != null ||
      c.station != null ||
      c.ball.z > 0.367
    )
      continue;
    let j = -1,
      dist = 0.22;
    for (let i = 0; i < ring.length; i++)
      if (!ring[i]) {
        const [u, v] = sites[i],
          r = hypot(c.ball.x - x - u, c.ball.y - v);
        if (r < dist) {
          dist = r;
          j = i;
        }
      }
    if (j < 0) continue;
    ring[j] = c;
    c.station = j;
  }
  for (const [i, c] of ring.entries())
    if (c) {
      const [u, v] = sites[i],
        f = c.ball;
      const distance = hypot(x + u - f.x, v - f.y, 0.242 - f.z);
      const t = min(1, (dt * 2.25) / max(0.00001, distance));
      f.x += t * (x + u - f.x);
      f.y += t * (v - f.y);
      f.z += t * (0.242 - f.z);
      f.vx = f.vy = f.vz = 0;
    }
  const powered = run && !!b.load;
  d.wait = max(0, d.wait - dt);
  const drive = powered && (!transfer || transfer.radial < 0.8);
  d.hookSpeed += max(
    -40 * dt,
    min(40 * dt, (drive ? dye.hookRps : 0) - d.hookSpeed),
  );
  d.wheelSpeed += max(
    -950 * dt,
    min(950 * dt, (powered ? dye.wheelRps : 0) - d.wheelSpeed),
  );
  d.angle -= tau * dt * d.hookSpeed;
  d.wheels += tau * dt * d.wheelSpeed;
  // Only take fuel when the rotating wedge reaches its sector. A
  // staged piece holds the hook until the throat is released.
  if (powered && !transfer && d.wait === 0 && d.wheelSpeed >= 80) {
    const index = Math.round(-d.angle / pitch),
      c = ring[index % ring.length];
    if (c && c.ball.z < 0.256 && Math.abs(d.angle + index * pitch) < 0.17) {
      c.radial = 0;
      c.startAngle = -index * pitch;
      delete c.station;
      transfer = c;
      d.wait = 1 / dye.feedLimit;
      d.transfers++;
    }
  }
  if (!transfer) return [];
  const c = transfer;
  c.radial = min(1, c.radial + (dt * (d.wheelSpeed / dye.wheelRps)) / 0.051);
  const t = c.radial,
    r = dye.orbit * (1 - t),
    a = c.startAngle - 0.29 * t;
  c.ball.x = x + r * cos(a);
  c.ball.y = r * sin(a);
  c.ball.z = 0.242 + 0.076 * t * t;
  c.lane = 0;
  return t >= 1 ? [c] : [];
}
