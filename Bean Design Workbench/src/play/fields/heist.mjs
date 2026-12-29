import { best, clamp, dist, wrap } from "../math.mjs";
import { room } from "../flow.mjs";
import { mailbox, bore } from "../mechanisms.mjs";
import { shotPose } from "../assist.mjs";
const { PI, cos, sin, hypot } = Math;
const sign = (t) => (t ? -1 : 1);
export const spec = {
  name: "Hero Heist",
  year: "WCP",
  x: 8.23,
  y: 4.115,
  auto: 15,
  time: 135,
  end: 20,
  piece: "bubble",
  info: "Own districts with bubbles and panels. Two influence earns 10, four earns 25. Climb the home truss in the last 20 seconds.",
};
export const lineup = [
  "summit",
  "captain",
  "h2",
  "secure",
  "hybrid",
  "captain",
];
export const side = 1,
  supply = Infinity,
  autoPace = [0.73, 0.139];
// Bot planner and driver settings.
export const fullAt = 0.81,
  targetTimeout = 7.8,
  southChutes = true,
  fireWithin = 1.41,
  sourceReach = 1.05,
  relock = true,
  channels = true,
  sensorDrop = 0.095;
export function begin(m) {
  for (let a of [-1, 1]) {
    for (let i = 0; i < 6; i++)
      m.goals.push({
        x: (i - 2.5) * 1.21,
        y: a * 3.82,
        z: a > 0 ? 1.42 : 0.88,
        a: (a * PI) / 2,
        own: 0,
        bonus: 0,
      });
    for (let i = 0; i < 4; i++) {
      let upper = i >= 2,
        lane = i % 2,
        n = upper ? 0.64 : 0;
      m.goals.push({
        x: a * (6.505 + 0.785 * lane + n * cos(0.91)),
        y: 3.235 - 0.611 * lane + n * sin(0.91),
        z: upper ? 1.99 : 0.94,
        a: a > 0 ? 0.91 : PI - 0.91,
        upper,
        own: 0,
        bonus: 0,
      });
    }
  }
}
export const place = (s, lane) => ({
  x: s * 4.14,
  y: lane * 1.58,
  dock: { x: s * 4.14, y: lane * 1.58, z: 1.68 },
});
export const preload = (robot) => (robot.type === "panel" ? 1 : 3);
export function pieces(m, t, s) {
  for (let c = 0; c < 3; c++)
    for (let r = -2; r <= 2; r++)
      m.drop(s * (0.61 + c * 1.21), r * 0.61, "bubble", t);
  for (let i = 0; i < 5; i++) m.drop(s * 7.77, -1.95 + i * 0.91, "panel", t);
}
export const equip = (m, b) => (m.stockpile[b.team][b.type] -= b.load);
export function stock(m, b, kind) {
  return {
    x: b.s * (kind === "panel" ? 6.17 : 7.51),
    y: -4.04,
    source: true,
    type: kind,
  };
}
export function target(m, b, manual) {
  const s = b.s;
  if (manual) return best(m.goals, (p) => dist(b, p));
  let panel = b.type === "panel";
  return best(m.goals, (p) => {
    let score = p.own * sign(b.team),
      a = dist(b, p);
    if (panel) a = dist(b, m.approach(b, p)) + (p.upper ? 0.6 : 0);
    else
      a =
        Math.max(0, a - 5.5) +
        dist(b, m.approach(b, p)) * 0.73 +
        (Math.abs(p.x) > 5 ? 3 : 0);
    if (p === b.avoid && m.t < b.avoidUntil) a += 9;
    if (panel && !manual) {
      const spot = m.approach(b, p);
      if (m.bots.some((w) => w !== b && dist(w, spot) < 1.1)) a += 4.8;
      // Do not send both carriers down the same narrow approach.
      if (
        m.bots.some(
          (w) =>
            w !== b && w.team === b.team && w.type === "panel" && w.goal === p,
        )
      )
        a += 8;
    }
    return manual
      ? a + Math.abs(wrap(m.aim(b, p) - b.a)) * 0.65
      : a +
          (panel
            ? score === 4
              ? 25
              : score === 2
                ? -0.9
                : score <= -2
                  ? -3
                  : 0
            : score >= 2
              ? -1.5
              : score < 0
                ? 2
                : 0) +
          Math.abs(p.x - s * b.lane * 2) * 0.3 +
          m.bots.filter((w) => w !== b && w.team === b.team && w.goal === p)
            .length *
            2.5;
  });
}
export function approach(m, b, p) {
  if (b.type === "panel") {
    const { stand } = mailbox(p);
    return { x: p.x - stand * cos(p.a), y: p.y - stand * sin(p.a) };
  }
  const slope = Math.tan(bore(b).pitch);
  let x = clamp(p.x * 0.77 + b.lane * 0.66, -2.77, 2.77);
  let range = Math.max(
    3.52,
    Math.min(6.62, (2.4 * (p.z - bore(b).exit[2] + 0.08)) / slope + 2.15),
  );
  if (Math.abs(p.x) > 5)
    return { x: clamp(p.x * 0.39, -3, 3), y: p.upper ? -2.89 : -0.63 };
  const dy = Math.sqrt(Math.max(5, range ** 2 - (p.x - x) ** 2));
  return { x, y: clamp(p.y - Math.sign(p.y) * dy, -3, 2.87) };
}
export function zone(m, b) {
  const r = hypot(b.hx, b.hy) + (b.deploy || 0) * 0.14;
  return (
    Math.abs(b.x) + r <= 3.67 ||
    b.y + r * 1.08 < -0.026 + (Math.abs(b.x) - 5.94) * 0.39
  );
}
export function takeSource(m, b, p, front, side) {
  if (!m.stockpile[b.team][p.type] || front < 0.12 || Math.abs(side) > 0.43)
    return false;
  m.stockpile[b.team][p.type]--;
  return true;
}
export function tookPiece(m, b, p) {
  if (b.live || m.t <= m.g.auto || !p.source) return;
  // Preserve the pickup origin before planning the next target. Never pull
  // a stack sideways along the end wall when the chute has emptied.
  if (
    b.load >=
      (b.mode === "panel" && b.m.extra === "hybrid"
        ? room(b)
        : Math.ceil(room(b) * 0.81)) ||
    !m.stockpile[b.team][p.type]
  ) {
    b.start = true;
    b.backOut = true;
  } else b.seek = p;
}
export function land(m, { b, p, type }, auto) {
  const t = b.team,
    sg = sign(t);
  m.stockpile[t][type]++;
  let panel = type === "panel",
    v = p.own * sg,
    val = panel || v <= -2 ? 0 : (v >= 2 ? 3 : 1) * (auto ? 2 : 1),
    old = m.control(t);
  p.own = sg * (panel ? (v < 0 ? 0 : Math.min(4, v + 2)) : v >= 2 ? v : v + 1);
  if (auto && p.own === 4 * sg && !p.bonus) {
    val += 10;
    p.bonus = 1;
  }
  m.award(
    b,
    val,
    panel
      ? "Panel delivered"
      : m.control(t) > old
        ? "District taken"
        : "Bubble",
  );
  return true;
}
// Clear the end of the mailbox row before turning.
export function detour(m, b, p) {
  if (
    Math.abs(b.x) > 3.49 &&
    Math.abs(b.x) < 5.1 &&
    Math.abs(b.y) > (b.clearWall ? 2.2 : 2.61) &&
    (Math.abs(p.x) < 3.49 || p.x * b.x < 0 || b.stuck > 0.68 || b.clearWall)
  ) {
    // A bumper around the end of the mailbox row cannot cut the corner.
    // Clear its end laterally, then get inside the face before turning.
    b.clearWall = true;
    b.stuck = 0;
    return [
      Math.sign(b.x) * clamp((4.33 - Math.abs(b.x)) * 1.7, -0.15, 0.74),
      -Math.sign(b.y) * (Math.abs(b.x) < 4.12 ? 0.24 : 0.76),
    ];
  }
}
export const reachable = (q) =>
  !(Math.abs(q.x) < 4
    ? Math.abs(q.y) > 3.52
    : q.y > 3.75 - Math.max(0, Math.abs(q.x) - 5.28) * 0.77);
export const depleted = (m, b) => !m.stockpile[b.team][b.mode];
export function controls(m, b, u) {
  if (u.special && b.m.extra === "hybrid" && !b.load)
    b.mode = b.mode === "panel" ? "bubble" : "panel";
}
// Hold a clear firing mark for bubbles. Returns the mark, if there is one.
export function range(m, b, p, u) {
  // A game piece wedged between bumpers can keep the robot off its
  // firing mark even when the two bumpers never touch one another.
  const blocked =
    b.shotSpot &&
    m.t >= (b.nextRangeCheck || 0) &&
    dist(b, b.shotSpot) > 0.027 &&
    m.bots.some(
      (w) => w !== b && dist(w, b.shotSpot) < 1.15 && dist(b, w) < 1.57,
    );
  if (!b.shotSpot || b.shotSpot.p !== p || b.stuck > 0.7 || blocked) {
    b.shotSpot = shotPose(m, b, p);
    b.stuck = 0;
    b.nextRangeCheck = m.t + 0.35;
  }
  const dest = b.shotSpot;
  if (!dest) b.action = "No clear shot";
  else if (
    dist(b, dest) > 0.053 ||
    hypot(b.vx, b.vy) > 0.124 ||
    Math.abs(b.omega) > 0.17 ||
    !m.canScore(b, p)
  ) {
    b.action = "Set range · " + dist(b, dest).toFixed(1) + " m to go";
  } else if (u.score) {
    b.action = "On range";
    m.fire(b, p, true);
  }
  return dest;
}
// Share the collector chutes between partners.
export function queue(m, b, p, d, [x, y, a]) {
  if (!p.source) return [x, y, a];
  // Reserve the chute for one robot. Let it reverse before the next enters.
  const contenders = m.bots.filter(
    (w) =>
      w.team === b.team &&
      w !== b &&
      ((w.seek?.source &&
        w.mode === b.mode &&
        w.guard == null &&
        (dist(w, p) < d - 0.02 ||
          (Math.abs(dist(w, p) - d) <= 0.02 && w.i < b.i))) ||
        (Math.abs(w.x - p.x) < 0.76 &&
          w.y < -2.35 &&
          (w.backOut || !w.seek?.source || w.mode !== b.mode))),
  );
  const wait = contenders.length > 0,
    stage = {
      x: p.x - (wait ? b.s * 1.39 : 0),
      y: wait ? -1.69 : -2.03,
    };
  const dx = p.x - b.x;
  if (wait || (Math.abs(dx) > 0.48 && b.y > -2.45)) {
    [x, y] = m.steer(b, stage);
    a = -PI / 2;
    if (wait) {
      b.action = "Queue";
      if (b.load >= 2) b.start = true;
    }
  } else if (Math.abs(dx) > 0.57 && b.y < -2.45) {
    x = 0;
    y = 0.58;
    a = -PI / 2;
  } else if (d < 2.6) {
    a = -PI / 2;
    x = clamp(dx * 1.1, -0.7, 0.7);
    y = clamp((p.y + 0.79 - b.y) * 1.16, -0.67, 0.67);
  }
  return [x, y, a];
}
export function limit(m, b) {
  if (b.y < -1.93 && b.s * b.x < -2.26) {
    // Brake for the edge of the end mailbox before opposing traffic can
    // channel a scoring robot into the other collector. Exit upfield first.
    const edge = 3.207 + b.s * b.x;
    const allowed = Math.sqrt(2 * 4.3 * Math.max(0, edge));
    if (b.s * b.requestX < -allowed) b.requestX = -b.s * allowed;
    if (edge < -0.25) {
      b.action = "Clear collector";
      b.requestY = Math.max(b.requestY, 2.2);
      b.requestX = b.s * Math.min(1.1, Math.max(0, -edge - 0.83) * 1.42);
    }
  }
}
export function finish(m) {
  for (const b of m.bots)
    if (!b.end && dist(b, b.dock) < 0.78) {
      b.end = 5;
      m.award(b, b.end, "Park");
    }
}
export function colliders(physics, s, box) {
  box(s * 4.14, 0, 1.82, 0.303, 2 * physics.m.g.y, 0.288, 0, true);
}
export function collidersAfter(physics, box) {
  for (let g of physics.m.goals) {
    const part = (x, y, z, w, d, h, only = false) =>
      box(
        g.x + x * cos(g.a) - y * sin(g.a),
        g.y + x * sin(g.a) + y * cos(g.a),
        z,
        w,
        d,
        h,
        g.a,
        only,
      );
    const base = g.upper ? 0.95 : 0,
      ht = g.z - 0.35 - base;
    part(0, 0, base + ht / 2, 0.664, 0.842, ht);
    if (mailbox(g).top) part(-0.421, 0, g.z - 0.42, 0.142, 0.68, 0.41);
    else part(-0.347, 0, ht / 2, 0.029, 0.814, ht);
    for (let s of [-1, 1]) {
      // Make a deep throat. A ball can rattle on the rim without resting in the sensor plane.
      part(0.298 * s, 0, g.z - 0.165, 0.088, 0.739, 0.37, true);
      part(0, 0.316 * s, g.z - 0.165, 0.69, 0.124, 0.37, true);
    }
    part(0.348, 0, g.z + 0.133, 0.055, 0.83, 0.316, true);
  }
}
export const inside = (f, g, x, y) =>
  Math.abs(x * cos(g.a) + y * sin(g.a)) <= 0.254 - f.r + 0.011 &&
  Math.abs(y * cos(g.a) - x * sin(g.a)) <= 0.254 - f.r + 0.011;
export function retired(m, p) {
  if (p.team >= 0) m.stockpile[p.team][p.type]++;
}
