// Rules specific to the four non-REBUILT games. See season-rules.md for
// sources, measured tape dimensions and the limits of the contact model.
import { reach, rect, trackBlockade } from "./referee-geometry.mjs";
import field from "./bio-layout.json" with { type: "json" };
import { grip } from "./teams.mjs";
import { cagePose, bargePark } from "./reef-cage.mjs";
const { abs, cos, sin, PI, hypot, max, min } = Math;
const inch = 0.0254,
  bargeX = 23 * inch;
const auto = (m) => m.ticks <= m.g.auto * 60;
const beyondBarge = (b) => b.s * b.x + reach(b, 0) < -bargeX;
const barn = (s) => field.barns[+(s > 0)];

// A separating-axis test includes all six tape faces and the two axes
// of the moving bumper rectangle. 93.5 inches is across flats.
function reefZone(b) {
  const x = b.x - 4.28 * b.s,
    y = b.y;
  if (abs(x) > 2.2 || abs(y) > 2.2) return false;
  const apothem = (93.5 * inch) / 2,
    vertex = apothem / cos(PI / 6);
  for (const a of [0, PI / 3, (2 * PI) / 3, b.a, b.a + PI / 2]) {
    const h =
      vertex *
      max(
        abs(cos(a - PI / 6)),
        abs(cos(a - PI / 2)),
        abs(cos(a - (5 * PI) / 6)),
      );
    if (abs(x * cos(a) + y * sin(a)) > h + reach(b, a)) return false;
  }
  return true;
}
function heistZone(m, b) {
  if (m.left <= 20 && rect(b, b.s * 4.14, 0, 0.47, m.g.y)) return "Tower";
  if (rect(b, b.s * 5.95, -3.4575, 2.28, 0.6575)) return "Collector";
  // The diagonal HOME tape belongs to the squad across the field.
  const a = b.s > 0 ? PI - 0.88 : 0.88;
  if (b.x * cos(a) + b.y * sin(a) + reach(b, a) >= 6.89) return "Home";
}

// The tower tapes end two diagonal seams in the non-convex launch zone.
// Corners alone can straddle the seam with an illegal edge between them.
function heistLaunch(b) {
  const c = cos(b.a),
    s = sin(b.a),
    nose = b.hx + 0.14 * (b.deploy || 0);
  const points = [
    [nose, -b.hy],
    [nose, b.hy],
    [-b.hx, b.hy],
    [-b.hx, -b.hy],
  ].map(([u, v]) => [b.x + c * u - s * v, b.y + s * u + c * v]);
  const slope = Math.tan(0.381),
    line = (x) => -0.026 + (x - 5.94) * slope;
  for (const side of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const [x, y] = points[i],
        [u, v] = points[(i + 1) % 4];
      if (x * side > 3.67 && y > line(x * side)) return false;
      if (
        x * side > 3.67 !== u * side > 3.67 &&
        y + ((v - y) * (3.67 * side - x)) / (u - x) > line(3.67)
      )
        return false;
    }
  return true;
}

// Crystal rule 4 protects only the contacted part of a robot. These are
// the outer edges of the actual tape solids in the supplied field STEP.
function crystalZone(s, x, y) {
  const u = s * x,
    dx = abs(u - 4.13),
    dy = abs(y);
  if (
    dx <= 1.444 &&
    dy <= 1.444 &&
    max(dx, dy) + (Math.SQRT2 - 1) * min(dx, dy) <= 1.444
  )
    return "Cave";
  if (u >= 3.127 && u <= 6.905 && y >= 2.642) return "Cave Exit";
  if (u >= 8.072 && y >= 0.623 && y <= 2.261) return "Classifier";
  if (u <= -6.4 && y <= -2.887 && -0.5 * u - 0.8660254 * y >= 6.577)
    return "Mine";
}

function touchesBarn(b, s) {
  const {
    toeCenter: [x, y],
    halfClearWidth,
  } = barn(s);
  // Match the solid toe and eight small wing steps in BeforeCore.fieldWalls.
  // 20 mm accounts for the contact skin on the two colliders.
  if (s * (b.x - x / 1000) + reach(b, 0) < -0.02) return false;
  const half = halfClearWidth / 1000;
  if (rect(b, x / 1000 + s * 0.508, y / 1000, 0.528, half + 0.02)) return true;
  const side = b.y >= y / 1000 ? 1 : -1;
  for (let i = 0; i < 8; i++) {
    const h = (i + 1) * 1.5 * inch;
    if (
      rect(
        b,
        x / 1000 + s * (i + 0.5) * 5 * inch,
        y / 1000 + side * (half + h),
        0.0635 + 0.02,
        h + 0.02,
      )
    )
      return true;
  }
  return false;
}
function beyondBarnLine(b) {
  // The opposing starting tape is a stepped polyline. A robot must clear
  // both legs it overlaps, including the tape width at the elbow.
  const s = -b.s,
    points = field.lines[+(s > 0)].polyline;
  const x = s * b.x - reach(b, 0),
    near = (s * points[2][0]) / 1000 + inch,
    far = (s * points[0][0]) / 1000 + inch;
  if (x < near) return false;
  if (x > far) return true;
  const y = points[1][1] / 1000 - s * inch;
  return !rect(b, s * (far - 2), y + s * 4, 2, 4);
}
export function seasonZone(m, b) {
  if (m.key === "heist") return heistZone(m, b);
  if (m.key === "crystal") return crystalZone(b.s, b.x, b.y);
  if (m.key === "beforecore")
    return m.left <= 20 && touchesBarn(b, b.s) ? "Barn" : undefined;
  if (m.key === "reef") {
    if (m.left <= 20 && ownCage(m, b)) return "Cage";
    if (bargePark(b)) return "Barge";
    if (reefZone(b)) return "Reef";
  }
}

// Three missed solver frames debounce a glancing contact. Each rule
// keeps its own latch, including when the clock enters endgame mid-push.
function first(m, state, key) {
  const last = state[key];
  state[key] = m.ticks;
  return last == null || m.ticks - last > 4;
}
export function seasonPair(m, b, v, state, penalty, contact) {
  const key = m.key;
  if (auto(m) && (!contact?.indirect || contact.controlled)) {
    const across =
      key === "reef"
        ? beyondBarge(b)
        : key === "beforecore"
          ? beyondBarnLine(b)
          : key === "heist" && b.s * (contact?.x ?? (b.x + v.x) / 2) < 0;
    if (across && first(m, state, "across"))
      penalty(
        m,
        b,
        key === "heist" ? "G04" : "G403",
        "Auto contact across line",
        true,
        v,
      );
  }
  if (key === "reef") {
    const zone = bargePark(v) ? "Barge" : reefZone(v) ? "Reef" : null;
    if (zone && first(m, state, "protected"))
      penalty(m, b, "G427", zone + " protection", true, v);
    if (m.left <= 20 && ownCage(m, v) && first(m, state, "cage"))
      penalty(m, b, "G428", "Cage interference · Barge RP", true, v);
  } else if (key === "heist") {
    const zone = heistZone(m, v);
    if (zone && first(m, state, zone))
      penalty(
        m,
        b,
        "G14",
        zone + " protection",
        false,
        v,
        zone === "Tower" ? 50 : 0,
      );
  } else if (key === "beforecore") {
    if (m.left <= 20 && touchesBarn(v, v.s) && first(m, state, "barn"))
      penalty(m, b, "G424", "Barn interference · Barn RP", true, v);
  } else if (key === "crystal") {
    const zone = crystalZone(
      v.s,
      contact?.x ?? (b.x + v.x) / 2,
      contact?.y ?? (b.y + v.y) / 2,
    );
    if (zone && first(m, state, "protected"))
      penalty(m, b, "R4", zone + " protection", false, v);
  }
}

// Firing may have started on a legal mark before a shove or a turn.
// Check each projectile separately when it actually leaves the mechanism.
export function seasonRelease(m, f, penalty) {
  const { b, type } = f;
  if (m.key === "heist") {
    if (type === "panel") penalty(m, b, "G21", "Launched panel");
    else if (type === "bubble" && !heistLaunch(b))
      penalty(m, b, "G21", "Outside launch zone");
  } else if (m.key === "reef" && type === "coral" && !f.direct && !reefZone(b))
    penalty(m, b, "G412", "Coral launched outside Reef", true);
}

// One of each type is legal. Count a loose piece as trapped only if it
// stays inside the robot footprint and moves with it for half a second.
// Passing over a deflection or feeding the station chute is not control.
function reefExcess(m, b, state) {
  let coral = b.type === "coral" ? b.load : 0,
    algae = b.type === "algae" ? b.load : 0,
    next;
  const c = cos(b.a),
    s = sin(b.a);
  for (const p of m.pieces) {
    if (!p.body || p.mounted || p.pending || p.chute || p.z > b.top + 0.23)
      continue;
    const dx = p.x - b.x,
      dy = p.y - b.y;
    if (
      abs(dx) > 0.8 ||
      abs(dy) > 0.8 ||
      abs(c * dx + s * dy) >= b.hx ||
      abs(c * dy - s * dx) >= b.hy
    )
      continue;
    if (hypot(p.vx - b.vx, p.vy - b.vy, p.vz) > 0.24) continue;
    const ticks = (state.trapped?.get(p) || 0) + 1;
    next ??= new Map();
    next.set(p, ticks);
    if (ticks >= 30) {
      if (p.type === "coral") coral++;
      else if (p.type === "algae") algae++;
    }
  }
  state.trapped = next;
  return max(0, coral - 1) + max(0, algae - 1);
}
function possession(m, b, state, penalty) {
  let excess = 0,
    rule;
  switch (m.key) {
    case "heist": {
      rule = "G15";
      const panels =
        (b.type === "panel" ? b.load : 0) + Number(!!b.panelReserve);
      const bubbles = b.type === "bubble" ? b.load : 0;
      if (b.m.extra === "hybrid") {
        // Gadgeteer can carry 4 bubbles OR 2 panels OR 3 bubbles + 1 panel.
        const legal = max(
          min(4, bubbles),
          min(2, panels),
          min(3, bubbles) + min(1, panels),
        );
        excess = bubbles + panels - legal;
      } else
        excess =
          b.m.type === "panel"
            ? bubbles + max(0, panels - 3)
            : panels + max(0, bubbles - 6);
      break;
    }
    case "beforecore":
      rule = "G408";
      excess = max(0, b.load - 2);
      break;
    case "reef":
      rule = "G409";
      excess = reefExcess(m, b, state);
      break;
    case "crystal":
      rule = "R3";
      excess = max(0, b.load - 1);
      break;
  }
  for (let i = state.excess || 0; i < excess; i++)
    penalty(m, b, rule, "Excess possession");
  state.excess = excess;
}

// A loose ring must remain on the same moving bumper over a sustained
// distance. A single deflection, a trapped stationary ring or a ring
// entering the pickup does not count as plowing.
function crystalPlow(m, b, state, penalty) {
  const speed = hypot(b.vx, b.vy);
  if (speed < 0.35 || b.job?.mode === "intake" || b.engaged) {
    state.plow = null;
    return;
  }
  const c = cos(b.a),
    s = sin(b.a);
  let next;
  for (const p of m.pieces) {
    if (p.type !== "crystal" || p.z > 0.25) continue;
    const dx = p.x - b.x,
      dy = p.y - b.y;
    if (
      abs(dx) > 0.86 ||
      abs(dy) > 0.86 ||
      dx * b.vx + dy * b.vy < 0.26 * speed
    )
      continue;
    const x = max(0, abs(c * dx + s * dy) - b.hx),
      y = max(0, abs(c * dy - s * dx) - b.hy);
    if (
      hypot(x, y) > (p.r || 0.1397) + 0.024 ||
      p.vx * b.vx + p.vy * b.vy < 0.42 * speed * speed
    )
      continue;
    next ??= new Map();
    const q = state.plow?.get(p) || { x: p.x, y: p.y, frames: 0 };
    next.set(p, q);
    if (++q.frames >= 27 && !q.called && hypot(p.x - q.x, p.y - q.y) >= 0.45) {
      q.called = true;
      penalty(m, b, "R3", "Plowing Crystal");
    }
  }
  state.plow = next;
}

function touchesCage(b, owner) {
  if (owner.dock?.cy == null || abs(owner.dock.cy - b.y) > 0.87) return false;
  // Project only the portion of a tilting cage low enough to touch the
  // robot. Use the narrower upper shell for a shallow cage.
  const p = cagePose(owner),
    vertical = cos(p.tilt);
  const top = max(b.top || 0, (b.elevator || 0) + 0.11),
    z = p.z - (vertical > 0 ? 0.668 : 0.058) * vertical;
  if (top < z) return false;
  const near = vertical > 0 ? max(0.058, (p.z - top) / vertical) : 0.058,
    far = vertical < 0 ? min(0.668, (p.z - top) / vertical) : 0.668;
  const x = p.x - ((p.s * (near + far)) / 2) * sin(p.tilt),
    width = 0.094 + ((far - near) / 2) * sin(p.tilt);
  const shape =
    z <= 0.25
      ? b
      : {
          x: b.x,
          y: b.y,
          a: b.a,
          hx: min(0.333, b.hx - 0.041),
          hy: min(0.333, b.hy - 0.045),
        };
  if (!p.yaw) return rect(shape, x, p.y, width, 0.094);
  const dx = shape.x - p.x,
    dy = shape.y - p.y,
    c = cos(p.yaw),
    s = sin(p.yaw);
  return rect(
    {
      ...shape,
      x: p.x + dx * c + dy * s,
      y: p.y + dy * c - dx * s,
      a: shape.a - p.yaw,
    },
    x,
    p.y,
    width,
    0.094,
  );
}
const ownCage = (m, b) =>
  b.hang?.contact ||
  b.hang?.clamped ||
  (abs(b.x) < 1.5 &&
    m.bots.some((owner) => owner.team === b.team && touchesCage(b, owner)));
function reefHardware(m, b, state, penalty) {
  if (abs(b.x) > 1.5) return;
  const top = max(b.top || 0, (b.elevator || 0) + 0.11);
  if (m.bots.some((owner) => owner.team !== b.team && touchesCage(b, owner))) {
    const rule = auto(m) ? "G405" : "G418";
    if (first(m, state, rule))
      penalty(
        m,
        b,
        rule,
        auto(m) ? "Opponent cage in auto" : "Opponent cage · Barge RP",
        true,
      );
  }
  if (top >= 1.884) {
    const [x, y] = grip(b),
      c = cos(b.a),
      s = sin(b.a);
    const u = b.x + x * c - y * s,
      v = abs(b.y + x * s + y * c);
    if (abs(u) <= 0.563 && v >= 0.615 && v <= 3.675 && first(m, state, "net"))
      penalty(m, b, "G420", "Net contact", true);
  }
}
export function seasonRobot(m, b, penalty) {
  const byRobot = (m.ref.season ??= []);
  const state = (byRobot[b.i] ??= {});
  possession(m, b, state, penalty);
  if (m.key === "crystal") {
    if (auto(m) && b.x * b.s < reach(b, 0) && first(m, state, "cross"))
      penalty(m, b, "Auto", "Midline crossing", true);
    crystalPlow(m, b, state, penalty);
  } else if (m.key === "beforecore") {
    if (touchesBarn(b, -b.s)) {
      const rule = auto(m) ? "G404" : "G416";
      if (first(m, state, rule))
        penalty(
          m,
          b,
          rule,
          auto(m) ? "Opposing Barn in auto" : "Opposing Barn · Barn RP",
          true,
        );
    }
  } else if (m.key === "reef") reefHardware(m, b, state, penalty);
}

function defenders(m, team, group, penalty) {
  const sets = (m.ref.defenders ??= [{}, {}]),
    s = sets[team];
  const across = group.filter(beyondBarge);
  const arriving = across.filter((b) => !s.order?.includes(b));
  s.order = (s.order || []).filter((b) => across.includes(b)).concat(arriving);
  if (across.length <= 1) {
    s.ticks = 0;
    return;
  }
  if (!s.ticks || s.ticks % 180 === 0)
    penalty(
      m,
      s.order[1],
      "G421",
      s.ticks ? "Extra defender remains" : "Multiple defenders",
      !!s.ticks,
    );
  s.ticks = (s.ticks || 0) + 1;
}

// Sample the bumper-width approaches to a complete scoring element.
// A single defender, two unrelated duels, and pass-through traffic do
// not establish a coordinated blockade.
function closure(group, points) {
  const used = new Set();
  for (const [x, y] of points) {
    let blocked = false;
    for (const b of group) {
      if (
        abs(b.x - x) > 1.2 ||
        abs(b.y - y) > 1.2 ||
        !rect(b, x, y, 0.37, 0.37)
      )
        continue;
      blocked = true;
      used.add(b);
    }
    if (!blocked) return [];
  }
  return [...used];
}
const line = (x, lo, hi, n) =>
  Array.from({ length: n }, (_, i) => [x, lo + ((hi - lo) * i) / (n - 1)]);
export function seasonTeam(m, team, penalty) {
  const group = m.bots.filter((b) => b.team === team);
  if (m.key === "reef") defenders(m, team, group, penalty);
  const blockers = group.filter(
    (b) =>
      !b.engaged &&
      !b.hanging &&
      !b.placing &&
      !b.feeding &&
      hypot(b.vx, b.vy) < 0.48,
  );
  const s = -group[0]?.s;
  let rule,
    reason,
    found = [];
  if (m.key === "reef") {
    rule = "G426";
    reason = "Processor blockade";
    if (blockers.length >= 2) {
      found = closure(blockers, [
        [-s * 2.14, s * 3.42],
        [-s * 2.75, s * 3.42],
        [-s * 3.36, s * 3.42],
      ]);
      if (found.length < 2) {
        found = closure(blockers, line(s * 0.568, -s * 1.05, -s * 3.234, 7));
        reason = "Cage blockade";
      }
    }
  } else if (m.key === "beforecore") {
    rule = "G422";
    reason = "Barn blockade";
    if (blockers.length >= 2)
      found = closure(blockers, line(s * 7.2, -1.55, 1.55, 9));
  } else if (m.key === "crystal") {
    rule = "G419";
    reason = "Mine blockade";
    if (blockers.length >= 2) {
      found = closure(blockers, [
        [-6.36 * s, -3.34],
        [-7.0 * s, -2.96],
        [-7.61 * s, -2.61],
      ]);
      if (found.length < 2) {
        found = closure(blockers, line(s * 7.43, 0.85, 2.04, 5));
        reason = "Classifier blockade";
      }
    }
  } else if (m.key === "heist") {
    rule = "G12";
    reason = "Collector blockade";
    if (blockers.length >= 2)
      found = closure(blockers, [
        [5.74 * s, -3.38],
        [6.17 * s, -3.38],
        [6.84 * s, -3.38],
        [7.51 * s, -3.38],
        [7.77 * s, -3.38],
      ]);
  } else return;
  trackBlockade(
    m,
    team,
    found,
    rule,
    reason,
    penalty,
    m.key === "heist" ? Infinity : 180,
  );
}
