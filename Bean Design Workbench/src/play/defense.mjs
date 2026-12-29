// Station strategy is a driving policy. Defenders use exactly the same motors as scorers.
import { best } from "./math.mjs";
import { protectedZone } from "./referee.mjs";
export const roles = ["Cycle", "Flex", "Defend"];
const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Keep AI Processor runs and interceptions off the opponent's cage row.
// Drivers can still choose any route and remain subject to the same rules.
export function reefWaypoint(m, b, p) {
  const s = b.s,
    x = b.x * s,
    y = b.y * s,
    tx = p.x * s,
    ty = p.y * s;
  if (
    tx < -0.8 &&
    x >= -0.55 &&
    m.bots.some(
      (w) =>
        w !== b &&
        w.team === b.team &&
        (s * w.x < -0.55 ||
          (s * w.x < 0.2 &&
            s * w.x < x &&
            (w.guard != null || w.goal?.processor))),
    )
  ) {
    b.action = "Yield midfield";
    return { x: 1.74 * s, y: s * (b.lane * 1.6) };
  }
  if (tx * x < 0 && (y > -0.25 || ty > 0)) {
    if (y > 0.04 && Math.abs(x) > 0.82)
      return { x: Math.sign(b.x) * 1.2, y: -s * 0.58 };
    return { x: Math.sign(p.x) * 1.34, y: -s * 0.58 };
  }
  if (Math.abs(x) < 0.93 && ty > 0 && Math.abs(tx) > 0.93)
    return { x: Math.sign(p.x) * 1.34, y: -s * 0.58 };
  return p;
}
function protectedArea(m, p) {
  if (protectedZone(m, p)) return true;
  if (m.key === "heist")
    return (
      (Math.abs(p.x) > 3.62 && p.y < -2.32) ||
      (Math.abs(p.x) > 5.45 && p.y > 1.65)
    );
  if (m.key === "reef") {
    // Leave braking distance before the opponent's protected tape.
    return (
      (Math.abs(p.x) > 6.85 && Math.abs(p.y) > 2.08) ||
      Math.hypot(p.x - 4.28 * p.s, p.y) < 2.6 ||
      (Math.abs(p.x) < 1.68 && p.y * p.s < 0.66)
    );
  }
  return Math.abs(p.x) > 6.85;
}
function target(m, b) {
  let choice,
    cost = Infinity;
  for (let w of m.bots) {
    if (w.team === b.team || w.engaged || protectedArea(m, w)) continue;
    let tracked = m.bots.some(
      (a) => a !== b && a.team === b.team && a.guard === w.i,
    );
    let v =
      d(b, w) +
      (tracked ? 4 : 0) -
      (w.load ? 2.5 : 0) -
      Math.min(w.hits * 0.018, 2) -
      (b.guard === w.i ? 2 : 0);
    if (v < cost) {
      cost = v;
      choice = w;
    }
  }
  return choice;
}
// Back away from this opponent long enough to end a pin.
function release(m, b, w) {
  b.cooldown = 4.22;
  b.pin = 0;
  b.guard = null;
  b.think = 0;
  b.action = "Release";
  b.backX = clamp(b.x + 2.36 * (b.x - w.x), -m.g.x + 0.7, m.g.x - 0.7);
  b.backY = clamp(b.y + 2.36 * (b.y - w.y), -m.g.y + 0.7, m.g.y - 0.7);
  return { x: b.backX, y: b.backY, release: true };
}
export function defend(m, b) {
  const active =
    m.t >= m.g.auto &&
    m.left > m.g.end &&
    b.role !== "Cycle" &&
    b.cooldown <= 0;
  // A robot with a plan weighs defense against its other jobs.
  const brain = b.pilot || b.house;
  // Traffic can jam an opponent too. Yield before that becomes a pinning call.
  if (
    brain &&
    b.guard == null &&
    b.cooldown <= 0 &&
    b.pinClock > 1.65 &&
    m.left > m.g.end
  )
    return release(
      m,
      b,
      best(m.bots, (w) => (w.team === b.team ? Infinity : d(b, w))),
    );
  const opportunistic =
    b.role === "Flex" &&
    (brain
      ? brain.guards(m, b)
      : m.key === "rebuilt"
        ? !m.active(b.team)
        : !b.load && Math.floor((m.t - m.g.auto) / 14) % 3 === 0);
  const enabled = active && (b.role === "Defend" || opportunistic);
  if (!enabled) {
    if (b.guard != null) {
      b.seek = b.goal = null;
      b.think = 0;
      b.guard = null;
    }
    b.pin = 0;
    if (b.cooldown > 2) {
      b.action = "Release";
      return { x: b.backX, y: b.backY, release: true };
    }
    return null;
  }
  if (
    b.guard == null ||
    b.retarget <= m.t ||
    protectedArea(m, m.bots[b.guard])
  ) {
    let w = target(m, b);
    if (!w) {
      b.guard = null;
      b.seek = b.goal = null;
      return null;
    }
    if (b.guard !== w.i) b.pin = 0;
    b.guard = w.i;
    b.retarget = m.t + [0.67, 0.42, 0.24, 0.14][b.level];
    b.seek = b.goal = null;
  }
  let w = m.bots[b.guard],
    range = d(w, b);
  if (b.pin > 1.32 || b.pinClock > 1.65) return release(m, b, w);
  let lead = Math.min(0.8, range / (b.speed + 1)) * (0.32 + b.level * 0.23);
  let dx = (w.seek?.x ?? w.x) - w.x,
    dy = (w.seek?.y ?? w.y) - w.y,
    len = Math.hypot(dx, dy) || 1;
  let offset = range < 1.27 ? 0.12 : 0.65;
  b.action = b.bump
    ? "Contesting"
    : "Intercept " + (w.team ? "B" : "R") + ((w.i % 3) + 1);
  const maxX = m.key === "rebuilt" ? 6.45 : m.g.x - 0.83;
  return {
    x: clamp(w.x + w.vx * lead + (dx * offset) / len, -maxX, maxX),
    y: clamp(
      w.y + w.vy * lead + (dy * offset) / len,
      -m.g.y + 0.81,
      m.g.y - 0.81,
    ),
    opponent: w,
  };
}
