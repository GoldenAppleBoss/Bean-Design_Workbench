import { reach, rect, trackBlockade } from "./referee-geometry.mjs";
const { abs, hypot, max, min } = Math;
const across = (b) => b.x * b.s + reach(b, 0) < 0;

// TOWER includes the base plate. Use the wheel contacts for the plate:
// bumpers extending over its edge don't imply that the robot is touching it.
export function atTower(m, b) {
  if (m.left > 30) return false;
  if (b.hang?.clamped) return true;
  if (b.x * b.s < 6.35) return false;
  const y = 0.289 * b.s;
  if ([-1, 1].some((k) => rect(b, 7.23 * b.s, y + k * 0.617, 0.058, 0.056)))
    return true;
  if (rect(b, b.s * m.g.x, y, 0.022, 0.626)) return true;
  const c = Math.cos(b.a),
    s = Math.sin(b.a);
  for (const u of [-b.axleX, b.axleX])
    for (const v of [-b.axleY, b.axleY]) {
      if (
        b.s * (b.x + u * c - v * s) >= m.g.x - 1.148 &&
        abs(b.y + u * s + v * c - y) <= 0.4953
      )
        return true;
    }
  return false;
}

export function rebuiltRobot(m, b, penalty) {
  const crossed = m.ticks <= m.g.auto * 60 && across(b);
  if (crossed && !m.ref.blocked.has(b.i)) {
    penalty(m, b, "G403", "Auto center crossing", true);
    m.ref.blocked.add(b.i);
  }
  if (!crossed) m.ref.blocked.delete(b.i);
  // Only measure modeled extensions. Where a frame size isn't known,
  // use the occupied bumper envelope as a conservative lower bound.
  const over =
    max(b.nose || 0, b.hopper?.front || 0) - (b.frameHalfLength ?? b.hx) >
      0.3048 + 1e-6 || max(b.hopper?.crown || 0, b.top || 0) > 0.762 + 1e-6;
  b.overTicks = over ? (b.overTicks || 0) + 1 : 0;
  if (b.overTicks === 180) penalty(m, b, "G413", "Extension limit", true);
}

export function rebuiltPair(m, b, v, state, penalty, contact) {
  const cross = !contact.indirect && m.ticks <= m.g.auto * 60 && across(b);
  if (cross && !state.cross)
    penalty(m, b, "G403", "Auto contact across line", true, v);
  state.cross = cross;
  if (!atTower(m, v)) {
    state.tower = null;
    return;
  }
  const floor = v.hang?.up > 0.006 ? 30 : 0;
  if (!state.tower) {
    state.tower = penalty(
      m,
      b,
      "G420",
      contact.indirect ? "Tower contact through fuel" : "Tower interference",
      true,
      v,
      floor,
    );
  } else if (floor && !state.tower.endFloor) {
    // Same incident, but now the climber is clear of the carpet.
    state.tower.endFloor = floor;
    m.ref.retally = true;
  }
}

// A pass through a portal doesn't constitute a blockade. Require a
// stationary or actively defending chassis that leaves no usable lane.
function obstructs(b, side, lo, hi, width) {
  if (abs(b.x - side * 3.645) > 0.52 + reach(b, 0)) return false;
  const y = abs(b.y),
    half = reach(b, Math.PI / 2);
  return y > lo && y < hi && max(y - half - lo, hi - y - half) < width;
}
const span = (b) => min(b.hx, b.hy) * 2;
function towerBlock(wall, side, width) {
  // The upright pair has front access, two side approaches and the
  // alliance wall behind it. Require defenders to span both approach lanes.
  const group = wall.filter(
    (b) =>
      b.x * side > 5.76 && b.x * side < 7.31 && abs(b.y - side * 0.289) < 1.46,
  );
  if (group.length < 2) return;
  const intervals = group
    .map((b) => [
      b.y - side * 0.289 - reach(b, Math.PI / 2),
      b.y - side * 0.289 + reach(b, Math.PI / 2),
    ])
    .sort((a, b) => a[0] - b[0]);
  let edge = -1.26;
  for (const [lo, hi] of intervals) {
    if (lo - edge >= width) return;
    edge = max(edge, hi);
  }
  if (1.26 - edge < width && intervals[0][0] < -0.65 && edge > 0.65)
    return group;
}

// Flood a robot-centre grid only for a plausible standing wall. This
// catches a complete quarantine against the wall, hub, or another obstacle
// even if it isn't one of the named openings. Check the route is passable
// without the group and that a single defender can't seal it by itself.
function quarantine(m, wall, opponents, width) {
  const x = opponents.reduce((s, b) => s + b.x, 0) / opponents.length;
  const y = opponents.reduce((s, b) => s + b.y, 0) / opponents.length;
  if (opponents.some((b) => hypot(b.x - x, b.y - y) > 2.2)) return;
  const group = wall.filter((b) => hypot(b.x - x, b.y - y) < 3);
  if (group.length < 2) return;
  const r = width / 2,
    step = 0.2,
    n = 33,
    mid = (n - 1) / 2;
  const map = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++) {
    const u = x + ((i % n) - mid) * step,
      v = y + (Math.floor(i / n) - mid) * step;
    if (
      abs(u) > m.g.x - r ||
      abs(v) > m.g.y - r ||
      m.obstacles.some((p) => hypot(u - p.x, v - p.y) < r + p.r)
    ) {
      map[i] = 128;
      continue;
    }
    group.forEach((b, k) => {
      if (rect(b, u, v, r, r)) map[i] |= 1 << k;
    });
  }
  function escape(mask) {
    const seen = new Uint8Array(n * n),
      queue = [];
    for (const b of opponents)
      queue.push(
        (mid + Math.round((b.y - y) / step)) * n +
          mid +
          Math.round((b.x - x) / step),
      );
    while (queue.length) {
      const i = queue.pop();
      if (seen[i]) continue;
      seen[i] = 1;
      if (i < n || i >= n * n - n || i % n === 0 || i % n === n - 1)
        return true;
      for (const j of [i - 1, i + 1, i - n, i + n])
        if (!seen[j] && !(map[j] & (128 | mask))) queue.push(j);
    }
    return false;
  }
  if (!escape(7) && escape(0) && group.every((_, k) => escape(1 << k)))
    return group;
}
export function rebuiltTeam(m, team, penalty) {
  const wall = m.bots.filter(
    (b) =>
      b.team === team &&
      !b.engaged &&
      (!b.body || b.body.isEnabled()) &&
      !(b.intaking && b.guard == null) &&
      !b.feeding &&
      (hypot(b.vx, b.vy) < 0.48 || (b.guard != null && abs(b.vx) < 0.6)),
  );
  const judge = (bots, reason) =>
    trackBlockade(m, team, bots, "G419", reason, penalty);
  if (wall.length < 2) return judge([]);
  const opponents = m.bots.filter(
    (b) => b.team !== team && (!b.body || b.body.isEnabled()),
  );
  if (!opponents.length) return judge([]);
  const width = min(...opponents.map(span));
  for (const side of [1, -1]) {
    for (const [lo, hi, reason] of [
      [2.79, m.g.y, "Both trenches blocked"],
      [0.715, 2.59, "Both bumps blocked"],
    ]) {
      const group = wall.filter((b) => obstructs(b, side, lo, hi, width));
      if (group.some((b) => b.y < 0) && group.some((b) => b.y > 0))
        return judge(group, reason);
    }
  }
  const tower = towerBlock(wall, opponents[0].s, width);
  if (tower) return judge(tower, "Tower access blocked");
  const box = quarantine(m, wall, opponents, width);
  if (box) return judge(box, "Opponents boxed in");
  if (
    !m.supply[1 - team] &&
    !m.hubQueue.length &&
    !m.flights.length &&
    m.pieces.length
  ) {
    const fuel = quarantine(m, wall, m.pieces, width);
    if (fuel) return judge(fuel, "All loose fuel isolated");
  }
  return judge([]);
}

// Attribute the launch to its release position even if the shooter crosses
// the tape during flight. A continuous stream is one shooting incident.
export function markRelease(m, f) {
  if (f.type !== "fuel" || m.demo) return;
  const b = f.b;
  f.aimed = !!(f.manual && b.hood && !f.feed);
  f.autoRelease = m.ticks <= m.g.auto * 60;
  f.illegalRelease = !m.zone(b);
  if (!f.illegalRelease) {
    b.illegalBurst = null;
    return;
  }
  if (!b.illegalBurst || m.ticks - b.illegalBurst.last > 24)
    b.illegalBurst = {};
  f.burst = b.illegalBurst;
  f.burst.last = m.ticks;
}
export function checkEntry(m, f, penalty) {
  if (
    !f.illegalRelease ||
    m.demo ||
    f.burst?.called ||
    f.called ||
    (f.p?.team != null && f.p.team !== f.b.team)
  )
    return;
  f.called = true;
  if (f.burst) f.burst.called = true;
  penalty(m, f.b, "G407", "Shot from outside alliance zone", true, null, 0, {
    auto: f.autoRelease ?? m.ticks <= m.g.auto * 60,
  });
}
export function checkEjection(m, p, penalty) {
  const b = p.ejectedBy;
  if (!b || m.demo || m.done || m.ticks - p.ejectedTick > 120) return;
  // Only explicit outward ejections qualify. Misses, deflections and
  // outpost returns must not be treated as intentional field exits.
  if (abs(p.x) > m.g.x && p.x * b.s > 0 && abs(p.y - b.s * 3.28) < 0.61) return;
  if (m.ticks - (b.ejectTick ?? -Infinity) > 30) {
    penalty(m, b, "G405", "Fuel ejected out of bounds", !!b.ejectTick);
  }
  b.ejectTick = m.ticks;
}
