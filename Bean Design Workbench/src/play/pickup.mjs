// The pickup roller is continuous. Reserve only the occupied width, until a
// ball has moved one diameter off the lip. Parallel contacts remain possible.
const { abs, cos, sin } = Math;
export function fuelIntake(b) {
  const [depth, span, clear] = b.teamFuel
    ? [
        b.teamFuel.assembly.nose + b.teamFuel.assembly.radius + 0.065,
        b.teamFuel.width / 2 + 0.025,
        b.teamFuel.stages >= 8 ? 7 : 8,
      ]
    : b.note
      ? [0.466, 0.137, 10]
      : b.remy
        ? [0.697, 0.336, 8]
        : b.darwin
          ? [0.746, 0.347, 8]
          : b.f3
            ? [0.635, 0.3048, 7]
            : b.m.id === "kit26"
              ? [0.589, 0.3, 13]
              : [0.644, 0.324, 10];
  return { depth, span, clear, recent: [], total: 0, peak: 0 };
}
export function hasSpace(b, front, side, z, tick) {
  const q = b.inlet;
  const ride = b.ride;
  const height =
    (b.skid || 0) +
    (ride ? ride.lift - front * sin(ride.pitch) + side * sin(ride.roll) : 0);
  if (ride?.airborne || z - height < -0.012) return false;
  if (
    !q ||
    b.deploy < 0.81 ||
    z - height > 0.222 ||
    front < b.hx - 0.036 ||
    front > q.depth ||
    abs(side) > q.span
  )
    return false;
  if (b.f3) {
    const a = b.hopper.angle,
      c = cos(a),
      s = sin(a);
    const x = (12 + 10.51938336 * c + 2.95 * s) * 0.0254,
      h = (9 + 10.51938336 * s - 2.95 * c) * 0.0254;
    // Permit one substep of travel at the contact boundary. A raised tread
    // cannot pick up a ball simply because its floor projection overlaps.
    if (Math.hypot(front - x, z - height - h) > (1 + 2.955) * 0.0254 + 0.004)
      return false;
  }
  return !q.recent.some((v) => tick - v.t < q.clear && abs(v.y - side) < 0.142);
}
export function recordPickup(b, side, tick) {
  const q = b.inlet;
  q.recent.push({ y: side, t: tick });
  q.total++;
  q.peak = Math.max(q.peak, q.recent.length);
}
export function sweep(m, b) {
  const q = b.inlet,
    now = m.ticks;
  while (q.recent.length && q.recent[0].t <= now - 60) q.recent.shift();
  if (!b.intaking || b.deploy < 0.81 || b.feeding || b.fold) return;
  // Ball behind the chassis or just outside an edge cannot mask a valid contact.
  const c = cos(b.a),
    s = sin(b.a),
    row = [];
  for (let p of m.pieces) {
    if (abs(p.x - b.x) > 0.88 || abs(p.y - b.y) > 0.88 || !m.eligible(p, b))
      continue;
    const dx = p.x - b.x,
      dy = p.y - b.y,
      x = c * dx + s * dy,
      y = c * dy - s * dx;
    if (hasSpace(b, x, y, p.z, now)) row.push({ p, x });
  }
  row.sort((a, b) => a.x - b.x || a.p.id - b.p.id);
  for (const { p } of row) m.takePiece(b, p);
}
