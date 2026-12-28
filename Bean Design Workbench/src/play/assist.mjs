import { bore } from "./mechanisms.mjs";
const { sin, cos, abs, hypot, tan, PI } = Math;
const distance = (b, p) => hypot(b.x - p.x, b.y - p.y);
// Intersect a candidate arc with the overhead truss. Check both edges,
// including clearance for the ball instead of treating it as a point.
function clearTruss(shot, p) {
  const { x, z, pitch, speed, T } = shot;
  if (abs(p.x) < 4) return true;
  const decay = 0.138,
    ratio = -Math.expm1(-decay * T) / decay;
  let low = Infinity,
    high = -Infinity;
  for (let x1 of [3.895, 4.14, 4.385]) {
    const I = ((Math.sign(p.x) * x1 - x) / (p.x - x)) * ratio;
    if (!(I > 0 && I < ratio)) continue;
    const t = -Math.log1p(-decay * I) / decay,
      h = z + speed * sin(pitch) * I - (9.81 * (t - I)) / decay;
    low = Math.min(low, h);
    high = Math.max(high, h);
  }
  return low > 2.105 || high < 1.535;
}
export function shotPose(m, b, p) {
  const t = bore(b, p),
    slope = tan(t.pitch),
    h = p.z - t.exit[2];
  // For a fixed launch angle the vertical entry slope is approximately
  // tan(pitch) - 2*heightGain/range. Seed for a steep entry, then evaluate
  // actual drag and lane offset with the same solver used at release.
  // The upper districts need a longer descending arc for Summit's fixed
  // 30 degree pitch. Prefer a farther legal pose within the existing search.
  const sweet =
    b.m.id === "summit" && p.upper
      ? 8.56
      : Math.min(
          7.92,
          Math.max(2.96, (2 * h) / Math.max(0.32, slope - 0.52) + 0.64),
        );
  let winner,
    cost = Infinity;
  const pose = { ...b, vx: 0, vy: 0, omega: 0, deploy: 0 };
  for (const offset of [
    0, 0.34, -0.34, 0.72, -0.72, -0.93, 1.16, -1.16, 1.7, 2.4, 3.1, 3.86, 4.6,
  ])
    for (let k = 0; k <= 24; k++) {
      const r = sweet + offset;
      if (r < 2.32 || r > 8.62) continue;
      const angle = p.a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.088;
      const x = p.x - r * cos(angle),
        y = p.y - r * sin(angle);
      if (abs(x) > 7.38 || abs(y) > (abs(x) < 3.95 ? 2.76 : 3.29)) continue;
      pose.x = x;
      pose.y = y;
      if (
        !m.zone(pose) ||
        m.obstacles.some((o) => distance(pose, o) < o.r + 0.72)
      )
        continue;
      const costHere =
        (abs(p.x) > 5 && abs(x) < 4 && !p.upper ? 3 : 0) +
        distance(b, pose) * 0.56 +
        abs(offset) * 0.74 +
        abs(angle - p.a) * 1.47 +
        (m.bots.some((w) => w !== b && distance(w, pose) < 1.17) ? 6 : 0);
      if (costHere >= cost) continue;
      pose.a = m.physics.heading(pose, p);
      const arc = m.physics.solution(pose, p);
      if (
        !(arc.descending < (p.upper ? -1 : -1.75) && arc.speed < 13.75) ||
        !clearTruss(arc, p)
      )
        continue;
      cost = costHere;
      winner = { x, y, range: r, p };
    }
  return winner;
}
// The poles are paired about each face normal. Pick the face before
// applying left/right so an occupied branch cannot switch faces or level.
export function branchFor(m, b) {
  const angle = Math.atan2(b.y, b.x - 4.28 * b.s);
  let best,
    d = Infinity;
  for (const p of m.goals) {
    if (p.team !== b.team || (b.pole && b.pole !== p.p)) continue;
    const cost = 1 - cos(angle - p.a) + 0.002 * distance(b, p);
    if (cost < d) {
      d = cost;
      best = p;
    }
  }
  return best;
}
export function reefPickup(m, b) {
  const cx = 4.28 * b.s,
    x = b.x - cx,
    y = b.y;
  if (b.load || hypot(x, y) > 2.48) return;
  const a = (Math.round((Math.atan2(y, x) * 3) / PI) * PI) / 3;
  const p = m.pieces.find(
    (q) =>
      !q.body &&
      q.type === "algae" &&
      q.team === b.team &&
      hypot(q.x - cx - 0.68 * cos(a), q.y - 0.68 * sin(a)) < 0.055,
  );
  if (!p) return;
  const level = p.z > 1.11 ? 3 : 2;
  return { p, level, x: cx + 1.53 * cos(a), y: 1.53 * sin(a), a: a + PI };
}
