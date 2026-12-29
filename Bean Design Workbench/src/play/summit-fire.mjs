// Lowline Summit. The interval is per lane. One pair shares the same upper
// and lower drums, but each piece keeps its physical lane through release.
export const summitInterval = 0.25,
  drumThreshold = 0.9;
export const isSummit = (b) => b.m.id === "summit" && b.type === "bubble";

// Six-ball RT trials, grouped by opening height, center range and absolute
// approach angle. Each cell stores shots per lane, R/L hits and hits split
// by inside/outside lane. Only hits in the intended opening count.
// The bound is a conservative screen, not a hardware guarantee.
// One-sided Wilson lower bound on the weakest measured lane split.
export function qualifies(n, ...hits) {
  if (n < 300 || hits.length !== 4) return false;
  const q = Math.min(...hits) / n,
    z = 1.645;
  const lower =
    (q +
      (z * z) / (2 * n) -
      z * Math.sqrt((q * (1 - q) + (z * z) / (4 * n)) / n)) /
    (1 + (z * z) / n);
  return lower >= drumThreshold;
}
const bands = [
  // height, min range, max range, then [0,5), [5,10), [10,16) degrees
  [
    0.88,
    3.15,
    3.5,
    [360, 347, 343, 348, 342],
    [360, 328, 324, 339, 313],
    [360, 334, 319, 340, 313],
  ],
  [
    0.88,
    3.5,
    4.5,
    [360, 341, 350, 341, 350],
    [360, 344, 348, 348, 344],
    [360, 348, 346, 349, 345],
  ],
  [
    0.88,
    4.5,
    5,
    [360, 350, 349, 350, 349],
    [360, 346, 350, 346, 350],
    [357, 341, 348, 347, 342],
  ],
  [
    1.42,
    6.1,
    6.5,
    [360, 178, 190, 191, 177],
    [360, 191, 201, 218, 174],
    [360, 192, 193, 193, 192],
  ],
].map(([height, near, far, ...cells]) => ({
  height,
  near,
  far,
  cells: cells.map(([n, r, l, i, o]) => ({
    accuracy: (r + l) / (2 * n),
    drum: qualifies(n, r, l, i, o),
  })),
}));
export function pairedEstimate(b, p) {
  if (!Number.isFinite(p?.a) || p.upper) return null;
  const dx = p.x - b.x,
    dy = p.y - b.y,
    r = Math.hypot(dx, dy);
  const band = bands.find((q) => p.z === q.height && r >= q.near && r < q.far);
  if (!band) return null;
  const c = Math.cos(p.a),
    s = Math.sin(p.a);
  const angle =
    (Math.atan2(Math.abs(dy * c - dx * s), dx * c + dy * s) * 180) / Math.PI;
  return (
    band.cells[angle < 5 ? 0 : angle < 10 ? 1 : angle < 16 ? 2 : 3] ?? null
  );
}
// Match the calibration conditions. Lower bot precision, free aim, impacts
// and unsettled motion all fall back to independent lane targeting.
export function useDrum(b, p, forecast = false) {
  // RT already commands the robot to settle on this mark. Aim down the
  // centerline while braking, but require a settled chassis to commit.
  const braking =
    forecast &&
    b.live &&
    b.shotSpot?.p === p &&
    Math.hypot(b.x - b.shotSpot.x, b.y - b.shotSpot.y) < 0.16;
  return !!(
    (b.live || b.level === 3) &&
    !b.hood &&
    !b.ride?.lift &&
    b.impact <= 0.003 &&
    (braking ||
      (Math.hypot(b.vx, b.vy) <= 0.035 && Math.abs(b.omega) <= 0.035)) &&
    pairedEstimate(b, p)?.drum
  );
}
// Calibrated downrange aim offset in meters, without changing the opening or spread.
export function summitLead(b, p) {
  const r = Math.hypot(p.x - b.x, p.y - b.y);
  if (p.z === 0.88 && r >= 3.15 && r < 5) return 0.165 - 0.036 * (r - 4.15);
  return p.z > 1 ? 0.17 : 0.115;
}
export function chooseRow(heads, drum, lastLane) {
  if (heads.length < 2 || drum) return heads;
  return [heads.find((c) => c.lane !== lastLane) ?? heads[0]];
}
// Extend the shot lab's nominal angular momentum / loss estimate to two
// simultaneous contacts. These are model inputs, not measured motor data.
const radius = 0.0381,
  inertia = 0.0009396415844227498,
  unit = (Math.PI * radius) / 30;
export function exitSpeed(rpm, count, entry = 1.4, loss = 1.25) {
  const u = rpm * unit,
    q = 0.142 * radius ** 2 * count;
  const after = (2 * inertia * u + q * entry) / (2 * inertia + q);
  return Math.sqrt(Math.max(0, (1 - loss) * u * u + loss * after * after));
}
export function requiredRPM(speed, count) {
  // Positive root of the same quadratic. Avoid iterative solves at 60 Hz.
  const q = 0.142 * radius ** 2 * count,
    ratio = (2 * inertia) / (2 * inertia + q),
    feed = (1 - ratio) * 1.4;
  const a = 1.25 * ratio * ratio - 0.25,
    half = 1.25 * ratio * feed;
  return (
    (Math.sqrt(half * half + a * (speed * speed - 1.25 * feed * feed)) - half) /
    (a * unit)
  );
}
export const recovered = (rpm, target) =>
  target > 0 && Math.abs(rpm - target) <= 0.01 * target;
export const gateParts = {
  Q22: [0, "in", 3.68],
  J4: [0, "in", 3.68],
  Q29: [0, "in", 3.68, true],
  Q79: [1, "in", 3.68],
  J17: [1, "in", 3.68],
  Q86: [1, "in", 3.68, true],
  Q40: [0, "out", 4.2],
  Q47: [0, "out", 4.2, true],
  Q97: [1, "out", 4.2],
  Q104: [1, "out", 4.2, true],
};
