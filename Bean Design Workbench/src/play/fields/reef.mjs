import R from "@dimforge/rapier3d-compat";
import { best, clamp, dist, wrap } from "../math.mjs";
import { branchFor, reefPickup } from "../assist.mjs";
import { mantaDock } from "../advantage.mjs";
import { reefWaypoint } from "../defense.mjs";
import { assessmentSeconds } from "../hub.mjs";
import { reefStart } from "../layout.mjs";
import { settleBarge } from "../reef-cage.mjs";
import {
  judgeTroughs,
  receive,
  stationRequest,
  troughPoint,
} from "../reef-play.mjs";
const C = R.ColliderDesc,
  { PI, cos, sin, hypot } = Math;
export const spec = {
  name: "REEFSCAPE",
  year: "2025",
  x: 8.77,
  y: 4.025,
  auto: 15,
  time: 150,
  end: 20,
  piece: "coral",
  info: "Cycle coral from the angled stations to open reef branches. Clear algae for the processor or barge. Finish at the cages.",
};
export const lineup = ["manta", "flex", "algae", "coral", "kit25", "manta"];
export const side = -1,
  supply = 57,
  autoPace = [0.47, 0.175],
  loads = "coral",
  assessment = assessmentSeconds;
// Bot planner and driver settings.
export const fullAt = 0.66,
  optionalClimb = true,
  fireWithin = 0.62,
  sourceReach = 0.8,
  squareDock = true,
  fineAlign = true,
  foldToggles = "ground",
  ownDeployGate = true,
  hangsSettle = true,
  leave = 3;
export const place = (s, lane) => ({
  x: s * 1.2,
  y: lane * 2.1,
  dock: { x: s * 0.35, y: -s * (1.06 + (lane + 1) * 1.08), z: 1.85 },
});
export const preload = () => 1;
export function pieces(m, t, s) {
  let x = s * 4.28;
  m.obstacles.push({ x, y: 0, r: 1.01 }, { x: 0, y: s * 3.92, r: 0.15 });
  for (let j = 0; j < 6; j++) {
    let a = (j * PI) / 3;
    for (let p of [-1, 1])
      m.goals.push({
        x: x + 0.81 * cos(a) - p * 0.163 * sin(a),
        y: 0.81 * sin(a) + p * 0.163 * cos(a),
        a,
        p,
        team: t,
        slots: [0, 0, 0, 0, 0],
        face: j,
      });
  }
  for (let [u, y, z, type] of reefStart)
    if (u * s > 0) {
      const p = m.drop(u, y, type, t, 0, 0, z);
      p.mounted = z > 0.8;
      p.staged = type === "coral";
      if (type === "algae" && !p.mounted) p.z = 0.50799;
    }
}
export const stock = (m, b) => ({
  x: b.s * 7.67,
  y: (b.lane || Math.sign(b.y) || b.s) * 3,
  source: true,
  type: "coral",
});
export function target(m, b, manual) {
  const s = b.s;
  if (b.type === "algae")
    return b.set === 1
      ? { x: -s * 2.75, y: s * 3.83, z: 0.35, processor: true }
      : { x: 0, y: -s * 2.145, z: 2.28, net: true };
  if (manual) return branchFor(m, b);
  let set = b.set,
    goal;
  while (set > 0) {
    goal = best(m.goals, (p) => {
      if (p.team !== b.team || (set > 1 && p.slots[set])) return Infinity;
      let dx = p.x + 0.7 * cos(p.a),
        dy = p.y + 0.7 * sin(p.a);
      return (
        hypot(b.x - dx, b.y - dy) +
        (b.pole && b.pole !== p.p ? 5 : 0) +
        (!manual && m.bots.some((w) => w !== b && w.goal === p) ? 3 : 0)
      );
    });
    if (goal || manual) break;
    set--;
  }
  b.set = set;
  return goal;
}
export function approach(m, b, p) {
  if (p.net) return { x: b.s * 2.12, y: p.y };
  if (p.processor) return { x: p.x, y: p.y - 0.65 * b.s };
  const d = b.manta ? mantaDock(b.set) : 0.76;
  if (b.set === 1 && b.live && !b.pole) {
    const spot = troughPoint(b, p);
    return {
      x: spot.x + (0.099 + d) * cos(p.a),
      y: spot.y + (0.099 + d) * sin(p.a),
    };
  }
  return { x: p.x + d * cos(p.a), y: p.y + d * sin(p.a) };
}
export const canScore = (m, b, p) =>
  p.net
    ? b.live || (dist(b, p) < 3.62 && dist(b, p) > 1.99)
    : p.processor
      ? dist(b, p) < 1.35
      : dist(b, m.approach(b, p)) < (b.manta ? 0.135 : 0.56) &&
        (b.set === 1 || !p.slots[b.set]);
export const refuses = (m, b, p) =>
  !p.source &&
  !p.caught &&
  p.body &&
  ((p.type === "coral" && b.deploy < 0.8) || (!b.manta && b.deploy < 0.68));
export function acquire(b, p, point) {
  if (!b.manta) b.acquire = { age: 0, point, source: !!(p.source || p.caught) };
}
export function tookPiece(m, b) {
  b.cool = Math.max(b.cool, [1.95, 1.5, 1.2, 0.85][b.level]);
  if (!b.live) {
    b.set = b.m.extra === "L1" ? 1 : b.mode === "algae" && b.i % 2 ? 1 : 4;
    if (
      b.driver?.levels?.length &&
      b.type === "coral" &&
      m.t > m.g.auto &&
      b.m.extra !== "L1"
    ) {
      const counts = b.driver.levels.map((x) => Math.max(0.025, x));
      let n = m.rand() * counts.reduce((a, b) => a + b, 0);
      b.set = 1 + counts.findIndex((x) => (n -= x) <= 0);
    }
  }
  b.goal = null;
}
export function land(m, f, auto) {
  const { b, p, type, set } = f;
  let coral = type === "coral";
  if (coral) {
    if (set > 1) p.slots[set] = 2;
    m.placed.push(f);
  }
  m.award(
    b,
    coral
      ? [0, 2, 3, 4, 5][set] + (auto ? (set === 4 ? 2 : 1) : 0)
      : p.net
        ? 4
        : 6,
    coral ? "Coral L" + set : p.net ? "Net" : "Processor",
  );
  if (!b.live && b.driver?.telePoints != null) {
    const cycle = clamp(
      (148 * (type === "coral" ? [0, 2, 3, 4, 5][set] : 4)) /
        (0.15 + b.driver.telePoints),
      6,
      300,
    );
    b.supportUntil =
      Math.max(m.g.auto, m.t) +
      Math.max(0, cycle - 7.5) * (0.74 + 0.4 * m.rand());
  }
  return true;
}
export const route = (m, b, p) =>
  !b.live && m.ticks > (m.g.auto + 3) * 60 ? reefWaypoint(m, b, p) : p;
export const reachable = (q) => Math.abs(q.x) + Math.abs(q.y) <= 11.2;
// Switch between coral and algae when the current kind runs out.
export function fallback(m, b) {
  if (b.mode === "algae") {
    b.mode = "coral";
    return m.collectGoal(b);
  }
  if (!m.supply[b.team] && b.mode === "coral" && b.m.extra !== "L1") {
    let algae = best(m.pieces, (q) =>
      q.type === "algae" && q.team === b.team && !(q.blocked > m.t)
        ? dist(b, q)
        : Infinity,
    );
    if (algae) {
      b.mode = "algae";
      return algae;
    }
  }
}
export function controls(m, b, u) {
  if (u.intake) b.manualHeight = false;
  if (u.set === 1 && !u.pole) b.pole = 0;
  if (b.type !== "algae" || !b.load || b.set === 1 || u.climb)
    b.charging = false;
  if (u.special && !b.load) b.mode = b.mode === "coral" ? "algae" : "coral";
}
// Driver assists for reef algae, the barge and coral branches.
export function manual(m, b, u, a) {
  let dest;
  if (u.intake && !b.load && !b.ground && (b.reefPickup = reefPickup(m, b))) {
    const dock = b.reefPickup;
    b.goal = null;
    if ((b.set === 2 || b.set === 3) && b.set !== dock.level)
      b.action = "Algae on L" + dock.level;
    else {
      b.action = "Pluck L" + dock.level;
      b.mode = "algae";
      dest = dock;
      a = dock.a;
      if (
        dist(dock, b) < 0.098 &&
        Math.abs(wrap(a - b.a)) < 0.13 &&
        hypot(b.vx, b.vy) < 0.36
      ) {
        m.takePiece(b, dock.p);
        if (b.load) {
          b.reefPickup = null;
          b.autoAlgae = true;
        }
      }
    }
  } else if (
    b.load &&
    b.type === "algae" &&
    b.set !== 1 &&
    (u.score || b.charging)
  ) {
    // Driver aims with both sticks. A release before the wrist is ready
    // cancels the attempt, without a delayed shot or consuming the ball.
    b.goal = m.target(b, true);
    b.hood = true;
    b.action = b.launchReady ? "Barge · release RT" : "Barge · raising";
    if (!u.score) {
      if (b.launchReady) m.fire(b, b.goal, true);
      if (!b.feeding) {
        b.action = "Barge · cancelled";
        b.goal = null;
      }
    }
    b.charging = !!u.score;
  } else if (
    (u.pole || (u.score && b.load)) &&
    (!b.load || b.type === "coral")
  ) {
    const p = branchFor(m, b);
    b.goal = p;
    dest = m.approach(b, p);
    a = wrap(p.a + PI);
    const ready =
      dist(b, dest) < 0.046 &&
      hypot(b.vx, b.vy) < 0.17 &&
      Math.abs(wrap(a - b.a)) < 0.08;
    const full = b.set > 1 && p.slots[b.set];
    b.action =
      (b.set === 1 ? "Trough" : p.p < 0 ? "Left" : "Right") +
      " L" +
      b.set +
      (full ? " occupied" : ready ? " aligned" : " align");
    if (ready && u.score && b.load && !full) m.fire(b, p, true);
  } else return;
  return { dest, a };
}
export const request = stationRequest;
export const settleTime = (b) =>
  b.driver?.telePoints != null
    ? clamp(100 / (4 + b.driver.telePoints), 0.65, 8)
    : [1.85, 1.36, 1.05, 0.78][b.level];
export function atTeleop(m) {
  for (const b of m.bots)
    if (b.driver?.telePoints != null) {
      const period = clamp(
        (148 * (b.m.extra === "L1" ? 2 : 4)) / (0.15 + b.driver.telePoints),
        6,
        500,
      );
      b.supportUntil = m.t + Math.max(0, m.rand() * period - 6);
    }
}
export const finish = settleBarge;
export const demoPose = (car) => ({
  x: car.dock.x + car.s * 0.27,
  y: car.dock.y + 0.09 * car.s,
  a: car.dock.a - 0.16,
});
export function colliders(physics, s, box) {
  // Chamfered station walls and the six reef flats.
  for (let k of [-1, 1]) box(s * 7.92, k * 3.39, 1, 0.15, 3, 2, s * k * 0.91);
  const v = [];
  for (let z of [0, 1.16])
    for (let i = 0; i < 6; i++)
      v.push(
        0.97 * cos(((i + 0.5) * PI) / 3),
        0.97 * sin(((i + 0.5) * PI) / 3),
        z,
      );
  // The former solid reef hull blocked the entire L1 pocket. Keep the
  // bumper hull for robots, then build each open trough from its CAD edges.
  physics
    .fixed(C.convexHull(Float32Array.from(v)), s * 4.28, 0, 0)
    .setCollisionGroups(0x00020001);
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3;
    for (const [d, z, w, length, h] of [
      [0.568, 0.624, 0.045, 0.684, 1.248],
      [0.708, 0.329, 0.261, 0.84, 0.037],
      [0.822, 0.391, 0.021, 0.96, 0.132],
    ]) {
      const rail = box(
        s * 4.28 + d * cos(a),
        d * sin(a),
        z,
        w,
        length,
        h,
        a,
        true,
        0.12,
      );
      physics.troughs.set(rail.handle, s < 0 ? 0 : 1);
    }
  }
  box(0, s * 3.92, 1.1, 0.31, 0.27, 2.2);
  // Piece-only pocket below the barge chords.
  box(
    0,
    s * 2.145,
    1.907,
    1.1,
    3.06,
    0.046,
    0,
    true,
    0.015,
  ).setRestitutionCombineRule(R.CoefficientCombineRule.Min);
  for (let k of [-1, 1]) {
    box(k * 0.535, s * 2.145, 2.08, 0.055, 3.06, 0.366, 0, true, 0.19);
    box(0, s * 2.145 + k * 1.51, 2.08, 1.11, 0.04, 0.366, 0, true, 0.19);
  }
}
export function settlePieces(physics) {
  receive(physics.m);
  judgeTroughs(physics);
}
