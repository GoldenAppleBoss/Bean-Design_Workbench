// REBUILT §§5.4, 6.4 and 6.5. Two clocks matter here: shift boundaries
// use field time, but fuel keeps moving while the field clock is stopped.
// https://firstfrc.blob.core.windows.net/frc2026/Manual/HTML/2026GameManual.htm
export const assessmentSeconds = 3;
const hz = 60,
  transitionEnd = 30,
  shift = 25;
export function hubActive(m, team) {
  if (m.t >= m.g.time) return false;
  return (
    m.t < transitionEnd ||
    m.left <= m.g.end ||
    (Math.floor((m.t - transitionEnd) / shift) + m.first) % 2 === team
  );
}
// Both counters can be open even while just one hub is lit. A ball
// entering an unlit hub can also reach the sensor after it lights.
export function hubCounting(m, team) {
  if (m.done) return false;
  if (m.t >= m.g.time) return m.ticks <= m.finishTick;
  return (
    hubActive(m, team) || (m.t - transitionEnd) % shift <= assessmentSeconds
  );
}
export function shiftGrace(m, team) {
  if (m.t >= m.g.time || hubActive(m, team)) return 0;
  return Math.max(0, assessmentSeconds - ((m.t - transitionEnd) % shift));
}
// FIRST measured a mean 1.32 s from the funnel to the fuel counter.
// https://firstfrc.blob.core.windows.net/frc2026/FieldAssets/2026-fuel-counter-assessment.pdf
// Timing spread, lane selection, wheel speed and spacing are estimates.
// Each of the four lanes has its own service time, so simultaneous shots
// cannot spawn two balls on top of one another in the same outlet.
export const hubHalf = 0.597;
export function enterHub(m, f) {
  const { b, p } = f;
  const side = Math.sign(p.x);
  const preferred = Math.floor(m.rand() * 4),
    speed = 2.4 + 1.2 * m.rand(),
    spread = (m.rand() - 0.5) * 0.92;
  const ready = m.ticks + Math.round(hz * (1.32 + (m.rand() - 0.5) * 0.42));
  let lane = preferred;
  for (let i = 1; i < 4 && p.exits[lane] > ready; i++) {
    const j = (preferred + i) % 4;
    if (p.exits[j] < p.exits[lane]) lane = j;
  }
  const exit = Math.max(p.exits[lane], ready);
  p.exits[lane] = exit + 4;
  m.hubQueue.push({
    b,
    p,
    lane,
    entered: m.ticks,
    exit,
    x0: f.x ?? p.x,
    y0: f.y ?? p.y,
    x: p.x - side * (hubHalf + 0.077),
    y: (lane - 1.5) * 0.268,
    z: 0.411,
    vx: -side * speed,
    vy: (lane - 1.5) * 0.74 + spread,
  });
}
// Guided from the funnel to a lane, then through the motorized counter.
// The last segment ends at the same pose used to release the rigid body.
export function hubPosition(q, tick) {
  const u = Math.min(
    1,
    (tick - q.entered) / Math.max(1, q.exit - q.entered - 14),
  );
  const v = Math.max(0, 1 - (q.exit - tick) / 14);
  return [
    q.x0 + (q.p.x - q.x0) * u + (q.x - q.p.x) * v,
    q.y0 + (q.y - q.y0) * u,
    q.p.z + (q.z - q.p.z) * u * (2 - u),
  ];
}
export function processHubs(m) {
  // Compact in place, preserving admission order for same-tick exits.
  let n = 0;
  for (const q of m.hubQueue) {
    if (q.exit > m.ticks) {
      m.hubQueue[n++] = q;
      continue;
    }
    const { b, p, x, y, z, vx, vy } = q;
    const out = m.drop(x, y, "fuel", -1, vx, vy, z, 0);
    out.fromHub = true;
    m.ref.returns.add(out);
    if (p.team === b.team) b.hits++;
    else b.misses++;
    if (hubCounting(m, p.team)) {
      p.scored++;
      if (p.team === b.team) m.award(b, 1, "Hub");
      else {
        // A ball in the other hub scores for its owner, without inventing
        // a successful shot by a robot on the receiving alliance.
        p.received = (p.received || 0) + 1;
        m.points[p.team]++;
        m.log(b, "Opponent hub · " + (p.team ? "Blue" : "Red") + " +1");
      }
    } else m.log(b, "Inactive hub");
  }
  m.hubQueue.length = n;
}
