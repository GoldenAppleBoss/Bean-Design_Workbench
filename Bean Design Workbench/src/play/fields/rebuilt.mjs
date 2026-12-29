import R from "@dimforge/rapier3d-compat";
import { dist, wrap } from "../math.mjs";
import {
  assessmentSeconds,
  enterHub,
  hubActive,
  hubHalf,
  processHubs,
} from "../hub.mjs";
import { fuelStart } from "../layout.mjs";
import { judgeEjection, judgeHubEntry } from "../referee.mjs";
const C = R.ColliderDesc,
  { PI, cos, sin, hypot } = Math;
export const spec = {
  name: "REBUILT",
  year: "2026",
  x: 8.27,
  y: 4.035,
  auto: 20,
  time: 160,
  end: 30,
  piece: "fuel",
  info: "Collect fuel in midfield. Shoot from your zone into the active hub, feed during inactive shifts and climb the tower at the wall.",
};
export const lineup = [
  "dumper",
  "darwin",
  "tower",
  "darwin",
  "kit26",
  "shooter",
];
export const side = -1,
  supply = 24,
  autoPace = [0.73, 0.139],
  assessment = assessmentSeconds;
// Bot planner and driver settings.
export const fullAt = 0.66,
  earlyLoad = 5,
  optionalClimb = true,
  fireWithin = 0.78,
  sourceReach = 0.8,
  driveAndShoot = true,
  holdsPosition = true,
  tactics = true; // bots choose between scoring, ferrying and defense
// Physics settings. Dense fuel piles bound the solver work.
export const solver = [3, 2],
  slickWalls = true,
  ramps = true,
  hardHits = true;
export function begin(m) {
  m.hubQueue = [];
}
export const place = (s, lane) => ({
  x: s * 5.18,
  y: lane * 2.25,
  dock: { x: s * 6.55, y: s * 0.289 + lane * 1.13, z: 1.6 },
});
export const preload = (robot) => Math.min(robot.cap, 8);
export function pieces(m, t, s) {
  m.obstacles.push(
    { x: s * 3.645, y: 0, r: 0.89 },
    { x: s * 3.6, y: 2.7, r: 0.15 },
    { x: s * 3.6, y: -2.7, r: 0.15 },
  );
  m.goals.push({
    x: s * 3.645,
    y: 0,
    z: 1.83,
    team: t,
    exits: [0, 0, 0, 0],
    scored: 0,
  });
  if (!t) for (let [x, y] of fuelStart) m.drop(x, y, "fuel", -1);
}
export const active = hubActive;
export const period = (m) =>
  m.t < 30 ? "Open hubs" : "Shift " + (1 + Math.floor((m.t - 30) / 25));
export const stock = (m, b) => ({
  x: b.s * 7.38,
  y: b.s * 3.28,
  source: true,
  type: "fuel",
});
export const target = (m, b) => m.goals[b.team];
export const approach = (m, b) => ({
  x: b.s * (5.74 + 0.5 * Math.abs(b.lane)),
  y: b.lane * 2.19,
});
export const zone = (m, b) =>
  b.s * b.x + b.hx * Math.abs(cos(b.a)) + b.hy * Math.abs(sin(b.a)) >= 4.24;
// Trench and low-return routes stay light during auto.
export const full = (m, b) =>
  ((b.autoLane === -1 && !b.sweepLead) || b.lowReturn) &&
  m.t <= m.g.auto &&
  b.load >= 19;
// A descending rim crossing admits the ball. Only its exit scores.
export function land(m, f) {
  judgeHubEntry(m, f);
  enterHub(m, f);
}
// A high-capacity robot sweeps a strip of midfield fuel in one pass.
// Select the strip using current positions, never a pre-filled inventory.
export function cycle(m, b) {
  const active = m.active(b.team),
    s = b.s,
    goal = m.goals[b.team];
  const inside = b.x * s > 4.52;
  const lane = Math.sign(b.y) || b.lane || 1;
  const edge =
    m.t < 30
      ? 30
      : m.t < 130
        ? 30 + 25 * (1 + Math.floor((m.t - 30) / 25))
        : 160;
  const close =
    active &&
    edge < 130 &&
    (edge !== 30 || m.first !== b.team) &&
    edge - m.t < 3.5 + b.load / b.m.rate;
  b.think = 0.18;
  if (b.inlet.total !== b.previousIntake) {
    b.lastIntake = m.t;
    b.previousIntake = b.inlet.total;
  }
  const stalled = m.t - b.lastIntake > 4.2;
  // A late partial burst can leave fuel aboard at the shift boundary.
  // Return to midfield during downtime rather than waiting on a short load.
  if (!active && edge - m.t > 6 && b.load < b.m.cap * 0.85) b.goal = null;
  if (
    b.load &&
    (b.goal ||
      b.load >= Math.ceil(b.m.cap * 0.91) ||
      m.left < 5 ||
      (active &&
        ((close && b.load >= Math.min(10, b.m.cap)) ||
          (stalled && b.load >= Math.min(19, b.m.cap * 0.42)))))
  ) {
    b.goal = goal;
    b.seek = { x: 5.38 * s, y: lane * 1.79 };
    b.action = "Align";
    return;
  }
  b.goal = null;
  b.action = active ? "Intake" : "Stock up";
  if (inside || s * b.x > 2.45) {
    b.seek = { x: s * 1.95, y: lane * 1.78 };
    return;
  }
  b.seek =
    sweep(m, b, (p) => Math.abs(p.x) <= 2.78 && Math.abs(p.y) <= 3.76) ||
    m.collectGoal(b);
}
// The next place to drive through for the most fuel, among pieces that pass.
export function sweep(m, b, pass) {
  const cells = new Map();
  for (const p of m.pieces) {
    if (!pass(p) || !m.eligible(p, b)) continue;
    const k = Math.floor(p.x * 1.4) * 20 + Math.floor(p.y * 1.4);
    const cell = cells.get(k) || { x: 0, y: 0, n: 0 };
    cell.x += p.x;
    cell.y += p.y;
    cell.n++;
    cells.set(k, cell);
  }
  let cost = Infinity,
    pick;
  for (const cell of cells.values()) {
    const x = cell.x / cell.n,
      y = cell.y / cell.n,
      dx = x - b.x,
      dy = y - b.y,
      d = hypot(dx, dy);
    const turn = Math.abs(wrap(Math.atan2(dy, dx) - b.a));
    const price =
      d + 1.12 * turn - 0.46 * Math.min(12, cell.n) + (d < 0.47 ? 2 : 0);
    if (price < cost) {
      cost = price;
      pick = { x, y };
    }
  }
  return pick;
}
export function controls(m, b, u) {
  if (u.special) b.boost = 1.4;
}
// Keep a real landing target through spin-up, indexing and recovery.
// Pick a side once to prevent a target flip while crossing midfield.
export function aimPoint(m, b, u) {
  if (m.zone(b) || u.hood) return m.goals[b.team];
  if (!b.goal?.ferry) b.ferrySide = b.y < 0 ? -1 : 1;
  return landing(b, b.ferrySide);
}
export const landing = (b, side) => ({
  x: b.s * 5.92,
  y: side * 2.26,
  z: 0.16,
  ferry: true,
});
export function collect(m, b) {
  if (b.take <= 0 && b.load < b.m.cap) {
    let q = m.pieces.find(
      (w) =>
        Math.abs(w.x - b.x) < 0.72 &&
        Math.abs(w.y - b.y) < 0.72 &&
        (w.x - b.x) * cos(b.a) + (w.y - b.y) * sin(b.a) > 0.25 &&
        dist(w, b) < 0.705,
    );
    if (q) m.takePiece(b, q);
  }
}
// Table 6-3 uses fuel alone to assign the first active hub.
export const autoScore = (m) => m.goals.map((g) => g.scored);
export function colliders(physics, s, box) {
  const x = 3.645 * s;
  // Preserve the bumper envelope. The ball shell follows the CAD base
  // (47 in square) so an emerging ball clears the neutral-side face.
  box(x, 0, 0.675, 1.43, 1.43, 1.35).setCollisionGroups(0x00020001);
  box(x, 0, 0.675, 2 * hubHalf, 2 * hubHalf, 1.35, 0, true);
  physics.fixed(
    C.cylinder(0.16, 0.492),
    x,
    0,
    1.43,
    { x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 },
    true,
  );
  // A descending crossing of this rim admits fuel to the counter.
  for (let i = 0; i < 16; i++) {
    let a = (2 * PI * i) / 16;
    box(
      x + 0.554 * cos(a),
      0.554 * sin(a),
      1.715,
      0.066,
      0.226,
      0.234,
      a,
      true,
      0.54,
    );
  }
  for (let k of [-1, 1]) {
    box(x, 2.69 * k, 0.369, 0.19, 0.2, 0.74);
    box(x, 3.389 * k, 0.612, 0.18, 1.29, 0.094, 0, true);
    physics.world.createCollider(
      C.cuboid(0.09, 0.645, 0.047)
        .setTranslation(x, 3.389 * k, 0.612)
        .setCollisionGroups(0x00200010),
    );
    for (let side of [-1, 1]) {
      let a = (side * PI) / 12;
      physics.fixed(
        C.cuboid(0.292, 0.927, 0.008),
        x + 0.282 * side,
        k * 1.693,
        0.082,
        { x: 0, y: sin(a / 2), z: 0, w: cos(a / 2) },
        true,
      );
    }
  }
  // The crossbar is above the bumpers. Keep the two uprights solid.
  for (let k of [-1, 1])
    box(s * 7.23, s * 0.289 + k * 0.617, 0.84, 0.077, 0.073, 1.68);
  for (let h of [0.686, 1.143, 1.6])
    box(s * 7.208, s * 0.289, h, 0.043, 1.19, 0.043, 0, true);
}
export function settlePieces(physics) {
  if (physics.m.hubQueue.length) processHubs(physics.m);
}
export function retired(m, p) {
  judgeEjection(m, p);
  m.supply[p.x < 0 ? 0 : 1]++;
}
