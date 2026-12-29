import { dist, wrap, yawQuat } from "./math.mjs";
import Motion from "../crystal/motion.js";
import { mineGap } from "./mine.mjs";
// SI coordinates measured from parts 0–30, 148–201, 322–345, 644–696 and 1025–1035.
// Each ring exists in exactly one of the Mine, the field, a hand or a stack.
export const shades = ["Yellow", "Orange", "Green", "Purple"];
export const dyes = [0xffdc26, 0xff6818, 0x19df6d, 0xab4dea];
export const openings = [
  ["Leave only", "Clear the tape and save all three preloads for the drivers."],
  [
    "Cave rush",
    "Three matched upper preloads. Outer lane collects the local yellow while the inside pair split midfield.",
  ],
  [
    "Color sort",
    "Start three lower stacks. Recover the local yellow and two different midfield colors.",
  ],
  [
    "Far bank",
    "Two lanes work the local supply. The inside robot sweeps the south midline.",
  ],
  [
    "Classifier lead",
    "One preload secures a Classifier entry. Two upper routes cycle in separate south lanes.",
  ],
];
export const paths = ["South bank", "Inside south", "North"];
const { cos, sin, hypot, atan2, abs, min, max, PI } = Math;
const near = (a, f) => a.reduce((p, q) => (!p || f(q) < f(p) ? q : p), null);
const clamp = (v, l, h) => min(h, max(v, l));
const mine = [-2.772, -1.168, 0.436, 2.04],
  middle = [3.429, 1.651, 2.54, 0.762];
export const staged = [
  0, 3, 4, 5, 9, 10, 11, 12, 16, 19, 23, 24, 27, 28, 29, 30, 1032, 1033,
];
const cave = (s) => ({ x: 4.129 * s, y: 0 });
function goal(s, i) {
  const upper = i >= 8,
    j = upper ? i - 8 : i,
    angle = upper ? PI / 4 + (j * PI) / 2 : PI / 8 + (j * PI) / 4;
  const r = upper ? 0.308 : 0.825,
    reach = upper ? 1.3462 : 0.762;
  const ux = s * cos(angle),
    uy = sin(angle),
    c = cave(s);
  const color = (
    upper
      ? s > 0
        ? [3, 1, 0, 2]
        : [2, 0, 1, 3]
      : s > 0
        ? [1, 2, 0, 3, 1, 2, 0, 3]
        : [3, 0, 2, 1, 3, 0, 2, 1]
  )[j];
  return {
    x: c.x + r * ux,
    y: r * uy,
    z: upper ? 0.816 : 0.486,
    level: upper ? 2 : 1,
    team: +(s < 0),
    color,
    stack: [],
    id: i,
    dock: {
      x: c.x + (r + reach) * ux,
      y: (r + reach) * uy,
      a: atan2(-uy, -ux),
    },
  };
}
const slot = (s) => ({
  x: 8.245 * s,
  y: 1.442,
  z: 0.727,
  team: +(s < 0),
  dock: { x: 7.4322 * s, y: 1.442, a: s > 0 ? 0 : PI },
});
const onyx = (b) => (b.m.mechanism || b.m.id) === "strata";
const hookX = -0.5 * 0.0254,
  hookY = 12.35 * 0.0254;
// Each pawl must straddle the same straight section of the 1.5 in bar.
export function captured(b, g, side) {
  const hx = b.x + hookX * cos(b.a) - side * hookY * sin(b.a);
  const hy = b.y + hookX * sin(b.a) + side * hookY * cos(b.a);
  return (
    b.hookFault !== (side < 0 ? "left" : "right") &&
    abs(hx - b.s * [4.699, 5.316][g.rung]) < 0.01 &&
    abs(hy - g.y) < 0.341
  );
}
// IDs 0 and 1 are the central pair. IDs 2 and 3 are the next pair out.
const freeLane = (m, b, i) =>
  m.climbs[b.team].every((n) => n >= 2 && n !== i + 2);
const routeClear = (m, b, i, high) =>
  freeLane(m, b, i) && (!high || !m.climbs[b.team].includes(i + 4));
export const exitDock = (s, i, b, request = false) => {
  const highExit = request && onyx(b);
  const a = (highExit && s < 0 ? !i : i) ? 0 : PI;
  return {
    x: s * [4.699, 5.316][i] - (onyx(b) ? hookX : 0) * cos(a),
    y: onyx(b) ? (s > 0 ? 3.604 : 3.63) : s > 0 ? 3.566 : 3.58,
    a,
    rung: i,
    highExit,
    summit: highExit && request === "summit",
  };
};
const point = (s, x, y, cmd = "drive", rest = {}) => ({
  x: s * x,
  y,
  cmd,
  ...rest,
});
export function initCavern(m, selection, custom) {
  const report = (m.auton = {
    selection,
    styles: [],
    errors: [],
    holds: [],
    contacts: 0,
    margin: Infinity,
  });
  m.mine = [
    [12, 12, 12, 12],
    [12, 12, 12, 12],
  ];
  m.classified = [0, 0];
  m.coop = [0, 0];
  m.gems = ["cave", "cave"];
  m.climbs = [[], []];
  m.exitPlans = [null, null];
  for (const s of [1, -1]) {
    const team = +(s < 0),
      cfg = selection?.teams?.[team],
      crew = m.bots.slice(team * 3, team * 3 + 3);
    const choice =
      cfg?.style ?? (Array.isArray(selection) ? selection[team] : selection);
    const k =
      choice === "random"
        ? 1 + Math.floor(m.rand() * 4)
        : openings[+choice]
          ? +choice
          : 1;
    report.styles.push(k);
    const poles = Array.from({ length: 12 }, (_, i) => goal(s, i));
    m.goals.push(...poles);
    for (let i = 0; i < 4; i++) {
      for (const [x, y] of [
        [s * 6.67, mine[i]],
        [0, s * middle[i]],
      ]) {
        const p = m.drop(x, y, "crystal", i, 0, 0, 0.0258);
        p.color = i;
      }
    }
    const order =
      cfg?.order?.map((index) => crew.find((b) => b.i === index)) || crew;
    if (
      order.length !== 3 ||
      !order.every(Boolean) ||
      new Set(order).size < 3
    ) {
      report.errors.push("Choose three different robots");
      continue;
    }
    order.forEach((b, lane) => {
      const tune = cfg?.tune?.[lane] || {},
        pace = clamp(tune.speed || b.autoSpeed || b.speed, 0.6, b.m.speed);
      b.autoSpeed = pace;
      b.pickSpeed = clamp(tune.sweep || 1.85, 0.5, pace);
      b.openDelay = clamp(tune.delay || 0, 0, 12);
      b.autoLane = lane - 1;
      b.set = 2;
      b.caveLane = lane;
      b.routeRadius = hypot(b.hx, b.hy);
      b.spawn = b.x = s * m.g.line;
      b.y = [-3.45, -1.97, 2.04][lane];
      b.a = s > 0 ? PI : 0;
      const list = (b.plan = [point(s, m.g.line, b.y, "start")]);
      const add = (x, y) => list.push(point(s, x, y));
      const score = (g) => list.push({ ...g.dock, cmd: "score", target: g });
      const local = lane === 0 || (lane === 2 && k === 3);
      const first = poles[(k === 2 ? [6, 5, 2] : [11, 10, 9])[lane]];
      b.load = 1;
      b.color = first.color;
      m.mine[team][b.color]--;
      b.stage = 1;
      b.dock = exitDock(s, lane === 0 ? 1 : 0, b);
      if (k === 0) add(3.17, b.y);
      else {
        // Stay below the staged ring at (±6.67, 2.04) going both ways.
        // Driving straight into the slot used to plow it into the wall.
        if (lane === 2 && k === 4) {
          add(5.96, 1.14);
          score(slot(s));
        } else {
          add(
            [5.44, 2.8, 2.8][lane],
            lane === 0 ? -2.13 : lane === 1 ? -1.86 : 1.86,
          );
          score(first);
        }
        const color =
          lane === 0
            ? 0
            : lane === 1
              ? s > 0
                ? 1
                : 2
              : k === 3
                ? 3
                : s > 0
                  ? 3
                  : 1;
        const x = local ? 6.67 : 0,
          y = local ? mine[color] : middle[color] * (lane === 1 ? -1 : 1);
        if (lane === 0) add(5.85, -1.99);
        if (lane === 2 && k === 3) add(4.35, 1.98);
        if (lane === 2 && k === 4) add(5.95, 1.2);
        if (!local) add(2.22, lane === 1 ? -1.78 : 1.84);
        const p = { x: x * s, y };
        list.push(
          point(
            s,
            x + (local ? -1 : 1) * (onyx(b) ? 0.77 : 0.828),
            y,
            "collect",
            { p, a: local ? (s === 1 ? PI : 0) : s === 1 ? 0 : PI },
          ),
        );
        const candidates = poles.filter(
          (g) => g.color === color && Math.sign(g.dock.y) === Math.sign(y),
        );
        const second = near(
          candidates,
          (g) => dist(g.dock, list.at(-1)) + (g.level === 1 ? 0.7 : 0),
        );
        if (!local) add(2.1, lane === 1 ? -1.82 : 1.84);
        if (lane === 0) add(5.47, -2.1);
        // Choose an accessible stack on this side if the matching pole is across the Cave.
        const sameSide = (g) => abs(g.dock.x) > 4.13 === local;
        score(
          second && sameSide(second)
            ? second
            : near(
                poles.filter((g) => sameSide(g) && g.level === 2),
                (g) => dist(g.dock, list.at(-1)),
              ),
        );
      }
      if (custom.some((p) => dist(b, p) < p.r + b.routeRadius))
        report.errors.push("Obstacle blocks station " + (b.i + 1));
      for (let i = 1; i < list.length; i++)
        if (
          custom.some(
            (p) => segment(p, list[i - 1], list[i]) < p.r + b.routeRadius,
          )
        ) {
          report.holds.push(b.i);
          list.length = i;
          break;
        }
    });
  }
  for (const b of m.bots)
    for (const w of m.bots)
      if (w.i > b.i)
        report.margin = min(
          report.margin,
          dist(b, w) - b.routeRadius - w.routeRadius,
        );
}
function segment(p, a, b) {
  const x = b.x - a.x,
    y = b.y - a.y,
    t = clamp(((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1), 0, 1);
  return hypot(a.x + t * x - p.x, a.y + t * y - p.y);
}
function steer(b, p, speed, angle = p.a) {
  const x = p.x - b.x,
    y = p.y - b.y,
    r = hypot(x, y);
  const v = min(speed, 3.7 * r, Math.sqrt(5.4 * r)) / (r || 1);
  b.stickRate = null;
  b.requestX = x * v;
  b.requestY = y * v;
  b.requestYaw = angle == null ? 0 : wrap(angle - b.a);
  return r;
}
const fast = (b) => hypot(b.vx, b.vy);
const duration = {
  intake: 0.91,
  high: 2.42,
  low: 1.83,
  slot: 1.42,
  climb: 3.3,
  gem: 3.9,
  jewel: 2.25,
};
function begin(b, mode, target, auto = false) {
  b.job = { mode, target, t: 0, auto };
  b.requestX = b.requestY = b.requestYaw = 0;
  if (mode === "climb") {
    b.engaged = 1;
    if (target.highExit) b.job.start = { x: b.x, y: b.y };
  }
}
function grab(m, b, p, auto) {
  if (!p || b.load || b.gem || !m.pieces.includes(p)) return false;
  m.physics.remove(p);
  m.pieces.splice(m.pieces.indexOf(p), 1);
  b.color = p.color;
  b.load = 1;
  b.cycles++;
  b.seek = null;
  b.dest = null;
  const x = b.x - p.x,
    y = b.y - p.y;
  begin(
    b,
    "intake",
    {
      x: p.x,
      y: p.y,
      reach: (x * cos(b.a) + y * sin(b.a)) / 0.0254,
      side: (x * sin(b.a) - y * cos(b.a)) / 0.0254,
    },
    auto,
  );
  b.job.from = b.rollerDown || 0;
  b.job.startSpin = b.roll || 0;
  return true;
}
function drop(m, b) {
  if (!b.load) return;
  const x = b.x - 0.72 * cos(b.a),
    y = b.y - 0.72 * sin(b.a);
  if (!openSpot(m, x, y)) {
    b.action = "Eject blocked";
    return;
  }
  const p = m.drop(
    x,
    y,
    "crystal",
    b.color,
    -1.2 * cos(b.a),
    -1.2 * sin(b.a),
    0.19,
  );
  p.color = b.color;
  b.load = 0;
  b.dest = null;
  b.goal = null;
  b.action = "Eject";
}
function progress(m, b) {
  const j = b.job,
    g = j.target,
    k = j.mode;
  // Keep the rim above the post if contact has shifted the chassis.
  // Reverse the same raise-and-extend path with the ring still retained.
  if ((k === "gem" || k === "jewel") && !j.released && j.t >= 0.26) {
    const reach = k === "gem" ? 1.557 : onyx(b) ? 0.7366 : 0.9144;
    const miss = hypot(
      b.x - g.x + reach * (cos(b.a) - cos(g.a)),
      b.y - g.y + reach * (sin(b.a) - sin(g.a)),
    );
    if (
      miss > (k === "gem" ? 0.023 : 0.045) ||
      dist(b, g) > 0.048 ||
      abs(wrap(g.a - b.a)) > 0.032
    )
      j.retreat = true;
  }
  if ((k === "low" || k === "high") && !j.released && j.t >= 0.396) {
    const reach = k === "high" ? 1.3462 : 0.762;
    const miss = hypot(
      b.x + reach * cos(b.a) - g.x,
      b.y + reach * sin(b.a) - g.y,
    );
    if (miss > 0.051 || g.stack.length >= 4) j.retreat = true;
  }
  if (j.retreat) {
    b.action = "Lost alignment · retract";
    j.t = max(0, j.t - 1 / 60 / duration[k]);
    if (!j.t) {
      m.log(
        b,
        k === "gem"
          ? "Pickup cancelled"
          : k === "jewel"
            ? "Cone retained"
            : "Lift aborted · ring retained",
      );
      b.job = b.dest = b.goal = null;
    }
    return;
  }
  const exit = k === "climb" && onyx(b);
  const high = exit && g.highExit;
  const mode = g?.summit ? "summit" : high ? "traverse" : "climb";
  const seconds = Motion.length[mode];
  if (
    exit &&
    j.t * seconds >= 0.94 &&
    (!high || j.t * seconds < Motion.times.firstShift) &&
    (!captured(b, g, -1) || !captured(b, g, 1))
  ) {
    b.action = "Check hook signals";
    if (!j.failed) {
      j.failed = true;
      m.log(b, "Exit inhibited · both hooks required");
    }
    // Hold the brake. Resume only after both switches agree.
    return;
  }
  j.failed = false;
  j.t = min(
    1,
    j.t +
      1 /
        60 /
        (exit
          ? seconds
          : m.demo
            ? {
                low: 3.4,
                high: 4.4,
                intake: 2.6,
                climb: 4.5,
                slot: 2.4,
                gem: 6.2,
                jewel: 3,
              }[k]
            : duration[k]),
  );
  if (k === "intake")
    b.action =
      j.t < 0.36
        ? "Grip tread"
        : j.t < 0.67
          ? "Over bumper"
          : j.t < 0.87
            ? "Index belts"
            : "Stage ring";
  if (k !== "intake")
    b.action = {
      low: "Thread L1",
      high: "Thread L2",
      slot: "Classifier",
      gem: "Grip Gemstone",
      jewel: "Lower Gemstone",
      climb: "Winch",
    }[k];
  if (exit && !high) b.action = Motion.sample("climb", j.t * seconds).status;
  if (high) {
    const time = j.t * seconds;
    if (time >= 3.1 && j.miss == null) {
      const X = b.s * [4.076, 5.94][g.rung];
      const angle = b.a,
        reach = hookX + 0.623824;
      j.miss =
        !!b.highFault ||
        [-1, 1].some(
          (side) =>
            abs(b.x + reach * cos(angle) - side * 0.28473 * sin(angle) - X) >
              0.01 ||
            abs(b.y + reach * sin(angle) + side * 0.28473 * cos(angle) - g.y) >
              0.341,
        );
    }
    // The CAD pose solves both lengths from the fixed rung centers.
    // Keep the collision shell with the chassis throughout the transfer.
    if (g.summit && time >= 8.67 && j.topMiss == null) {
      const X = b.s * [3.543, 6.4725][g.rung],
        reach = hookX + 45.52 * 0.0254;
      j.topMiss =
        !!b.topFault ||
        [-1, 1].some(
          (side) =>
            abs(j.start.x + reach * cos(b.a) - side * hookY * sin(b.a) - X) >
              0.01 ||
            abs(j.start.y + reach * sin(b.a) + side * hookY * cos(b.a) - g.y) >
              0.341,
        );
    }
    const q = (b.exitPose = Motion.sample(mode, time, {
      highFault: j.miss,
      topFault: j.topMiss,
    }));
    b.action = q.status;
    const x = j.start.x + q.dx * 0.0254 * cos(b.a),
      y = j.start.y + q.dx * 0.0254 * sin(b.a);
    b.body.setTranslation({ x, y, z: 0.134 + q.lift * 0.0254 }, true);
    b.x = x;
    b.y = y;
    if (q.lift >= 4 && !b.hanging) {
      b.end = 20;
      b.hanging = true;
      b.lift = 1;
      m.award(b, 20, "Cave Exit · Low");
    }
    if (q.onHigh && !q.onLow && !j.shifted) {
      j.shifted = true;
      const list = m.climbs[b.team],
        i = list.indexOf(g.rung);
      if (i >= 0) list[i] = g.rung + 2;
      m.log(b, "High held · opposite low lane open");
    }
    if (q.onTop && !q.onHigh && !j.transferred) {
      j.transferred = true;
      const list = m.climbs[b.team],
        i = list.indexOf(g.rung + 2);
      if (i >= 0) list[i] = g.rung + 4;
      m.log(b, "Traversal held · center lane open");
    }
    if (j.t === 1) {
      b.job = b.goal = b.dest = b.exit = null;
    }
    return;
  }
  const release =
    k === "slot"
      ? 0.55
      : k === "climb"
        ? 1
        : k === "gem"
          ? 0.53
          : k === "jewel"
            ? 0.49
            : 0.535;
  if (j.t >= release && !j.released) {
    j.released = true;
    if (k === "high" || k === "low") {
      b.tries++;
      const reach = g.level === 2 ? 1.3462 : 0.762;
      const error = hypot(
        b.x + reach * cos(b.a) - g.x,
        b.y + reach * sin(b.a) - g.y,
      );
      if (
        b.load &&
        g.stack.length < 4 &&
        error < 0.05715 &&
        dist(b, cave(b.s)) < 1.8
      ) {
        const points = 1 + g.level + (g.color === b.color) + (m.ticks <= 900);
        g.stack.push({ color: b.color, time: m.t });
        b.hits++;
        b.load = 0;
        m.award(
          b,
          points,
          shades[b.color] +
            " L" +
            g.level +
            (g.color === b.color ? " · matched" : ""),
        );
      } else m.log(b, "Placement missed · retained");
    } else if (k === "slot" && b.load) {
      b.tries++;
      if (dist(b, g.dock) < 0.14 && abs(wrap(g.dock.a - b.a)) < 0.14) {
        b.hits++;
        b.load = 0;
        m.classified[g.team]++;
        m.mine[g.team][b.color]++;
        if (g.team === b.team) m.award(b, 1, "Classifier");
        else {
          m.coop[b.team]++;
          m.points[g.team]++;
          m.log(b, "Coop · opposing Classifier +1");
        }
      }
    } else if (k === "climb") {
      b.end += 20;
      b.hanging = true;
      b.lift = 1;
      m.award(b, 20, "Cave Exit");
    } else if (k === "gem") {
      m.gems[b.team] = "carried";
      b.gem = true;
      b.legalPickup = m.left <= 15 && m.access === b.team;
      if (!b.legalPickup) m.log(b, "Practice cone · no points");
    } else if (
      k === "jewel" &&
      dist(b, g) < 0.05 &&
      abs(wrap(g.a - b.a)) < 0.035
    ) {
      b.gem = false;
      const legal =
        b.legalPickup && m.left <= 15 && m.access === b.team && !b.end;
      m.gems[b.team] = legal ? "jewelry" : "practice";
      if (legal) {
        b.end = 30;
        m.award(b, 30, "Gemstone");
      } else {
        m.log(b, "Practice placement · no points");
        m.restoreCone ??= [];
        m.restoreCone[b.team] = m.t + 2.5;
      }
    }
  }
  if (j.t === 1) {
    if (j.auto) b.stage++;
    if (k === "intake") {
      b.rollerDown = b.deploy = 0;
      b.roll = ((j.startSpin || 0) + (onyx(b) ? 35 : 49)) % (2 * PI);
    }
    b.job = b.dest = b.goal = b.seek = null;
    b.aimAge = 0;
    if (k === "climb") b.action = "Hanging";
  }
}
function dock(m, b, g, mode, auto) {
  const p = g.dock || g;
  b.stickRate = null;
  b.action =
    mode === "climb"
      ? "Align rung"
      : mode === "slot"
        ? "Align slot"
        : mode === "gem"
          ? "Align Gemstone"
          : mode === "jewel"
            ? "Align Jewelry"
            : "Align L" + g.level;
  b.goal = g;
  // Turn outside the face before closing the last few inches. Turning
  // a square bumper at its final dock can wedge the corners into the Cave.
  if (
    (g.level || mode === "gem") &&
    abs(wrap(p.a - b.a)) > 0.15 &&
    dist(b, p) < 0.78
  ) {
    steer(
      b,
      { x: p.x - 0.34 * cos(p.a), y: p.y - 0.34 * sin(p.a), a: p.a },
      1.08,
    );
    return;
  }
  const r = steer(b, p, auto ? b.autoSpeed : b.live ? 1.57 : b.speed);
  const precision =
    mode === "gem" || mode === "jewel" || (mode === "climb" && onyx(b));
  if (
    r < (mode === "climb" && onyx(b) ? 0.007 : precision ? 0.009 : 0.034) &&
    abs(b.requestYaw) < (precision ? 0.006 : 0.015) &&
    fast(b) < 0.095 &&
    abs(b.omega) < 0.18
  ) {
    if (mode === "climb") {
      if (
        !routeClear(m, b, g.rung, g.highExit) ||
        (onyx(b) && (!captured(b, g, -1) || !captured(b, g, 1)))
      )
        return;
      m.climbs[b.team].push(g.rung);
    }
    begin(b, mode, g, auto);
  }
}
function runAuto(m, b) {
  const q = b.plan[b.stage];
  if (!q || m.t < b.openDelay) {
    b.action = q ? "Start delay" : "Route complete";
    return;
  }
  if (q.cmd === "drive") {
    b.action = "Leave";
    if (
      steer(b, q, b.autoSpeed, b.plan[b.stage + 1]?.a) <
      (b.stage === b.plan.length - 1 ? 0.045 : 0.16)
    )
      b.stage++;
  } else if (q.cmd === "score") {
    if (!b.load) {
      b.stage++;
      return;
    }
    dock(
      m,
      b,
      q.target,
      q.target.level === 1 ? "low" : q.target.level === 2 ? "high" : "slot",
      true,
    );
  } else {
    if (b.load) {
      b.stage++;
      return;
    }
    b.action = "Intake";
    const p = near(
      m.pieces.filter((p) => dist(q.p, p) < 0.46),
      (p) => dist(p, q.p),
    );
    if (!p) {
      b.stage++;
      return;
    }
    steer(b, q, b.pickSpeed);
    b.deploy = 1;
    if (atMouth(b, p)) grab(m, b, p, true);
  }
}
// Admission requires a deployed intake, a low disc and tread overlap. The
// inner bound includes rings pressed between the bumper and a wall.
const atMouth = (b, p) => {
  const x = b.x - p.x,
    y = b.y - p.y,
    depth = x * cos(b.a) + y * sin(b.a);
  const side = abs(x * sin(b.a) - y * cos(b.a));
  const wide = onyx(b),
    down = b.rollerDown || 0;
  return (
    down >= 0.96 &&
    depth >= b.hx + 0.104 &&
    depth <= (wide ? 0.805 : 0.866) &&
    side <= (wide ? 0.233 : 0.226) &&
    p.z <= 0.062 &&
    abs(p.vz || 0) < 0.84
  );
};
// Route around the two octagons and the four Exit posts using a small
// visibility graph. A docking pose may approach closer than a transit edge.
const nodes = [],
  blocks = [];
for (const s of [-1, 1]) {
  blocks.push({ ...cave(s), r: 1.69 });
  for (let j = 0; j < 12; j++) {
    const a = (j * PI) / 6;
    nodes.push({ x: s * 4.13 + 1.98 * cos(a), y: 1.98 * sin(a) });
  }
  for (const x of [3.33, 6.69]) blocks.push({ x: s * x, y: 2.84, r: 0.77 });
  for (const x of [2.3, 4.34, 5.67, 7.55]) nodes.push({ x: x * s, y: 2.02 });
  nodes.push({ x: s * 5, y: 3.38 });
}
function clear(a, b) {
  return !blocks.some(
    (c) => segment(c, a, b) < min(c.r, dist(c, a) - 0.006, dist(c, b) - 0.006),
  );
}
const edges = nodes.map((a) =>
  nodes.map((b) => (clear(a, b) ? dist(a, b) : Infinity)),
);
function via(b, to) {
  if (clear(b, to)) return to;
  const cost = nodes.map((n) => (clear(n, to) ? dist(n, to) : Infinity)),
    closed = new Set();
  for (let i = 0; i < nodes.length; i++) {
    let j = -1;
    for (let k = 0; k < cost.length; k++)
      if (!closed.has(k) && cost[k] < (j < 0 ? Infinity : cost[j])) j = k;
    if (j < 0) break;
    closed.add(j);
    for (let k = 0; k < cost.length; k++)
      cost[k] = min(cost[k], cost[j] + edges[j][k]);
  }
  let best,
    closest = Infinity;
  nodes.forEach((n, i) => {
    const l = dist(n, b) + cost[i];
    if (l < closest && clear(b, n) && dist(n, b) > 0.11) {
      best = n;
      closest = l;
    }
  });
  return best || to;
}
function travel(m, b, to) {
  if (
    !b.via ||
    b.think <= 0 ||
    dist(b, b.via) < 0.18 ||
    dist(to, b.lastTo) > 0.23
  ) {
    b.via = via(b, to);
    b.lastTo = { ...to };
    b.think = 0.22;
  }
  steer(b, b.via, b.speed, to.a);
}
function avoid(m, b) {
  const speed = hypot(b.requestX, b.requestY);
  if (speed < 0.05) return;
  for (const w of m.bots) {
    if (w === b || (w.team !== b.team && b.guard === w.i)) continue;
    const r = dist(b, w);
    if (r > 1.68 || !r) continue;
    const x = (w.x - b.x) / r,
      y = (w.y - b.y) / r,
      into = x * b.requestX + y * b.requestY;
    if (into < 0.01) continue;
    const f = clamp((1.62 - r) * 2, 0, 1);
    const offset = b.requestX * y - b.requestY * x,
      side =
        (abs(offset) < 0.12 ? 1 : Math.sign(offset)) * min(speed, 1.32) * f;
    b.requestX += y * side - x * into * f;
    b.requestY += -x * side - y * into * f;
  }
}
const free = (m, b, g) =>
  !m.bots.some(
    (w) =>
      w !== b &&
      w.team === b.team &&
      (w.dest === g || w.job?.target === g || w.seek === g),
  );
function selectPole(m, b, manual) {
  const reserve = !manual && m.auton.styles[b.team] === 4 && m.t < 135;
  const list = m.goals.filter(
    (g) =>
      !(reserve && [8, 9].includes(g.id)) &&
      g.team === b.team &&
      g.stack.length < 4 &&
      (!manual || g.level === b.set) &&
      (manual || g !== b.avoidGoal || m.t > b.retryAt) &&
      (manual || free(m, b, g)),
  );
  return near(
    list,
    (g) =>
      dist(b, g.dock) +
      (g.color !== b.color ? (manual ? 1.6 : 4.5) : 0) +
      (clear(b, g.dock) ? 0 : 1.65) -
      g.level * 0.68 -
      g.stack.length * 0.16,
  );
}
function openSpot(m, x, y, r = 0.155) {
  if (
    abs(x) > m.g.x - r ||
    abs(y) > m.g.y - r ||
    (m.physics.mines && mineGap(x, y) < r)
  )
    return false;
  return (
    !m.bots.some((w) => {
      const X = x - w.x,
        Y = y - w.y;
      return (
        hypot(
          max(0, abs(X * cos(w.a) + Y * sin(w.a)) - w.hx),
          max(0, abs(Y * cos(w.a) - X * sin(w.a)) - w.hy),
        ) < r
      );
    }) && !m.pieces.some((p) => hypot(x - p.x, y - p.y) < r + 0.145)
  );
}
function feed(m, b, s = b.s) {
  const team = +(s < 0),
    stock = m.mine[team];
  if (!stock.some((n) => n) || m.nextFeed?.[team] > m.t) return;
  const col = near(
    shades.map((_, color) => ({ color })).filter((c) => stock[c.color]),
    (c) =>
      m.goals
        .filter((g) => g.team === team && g.color === c.color)
        .reduce((a, g) => a + g.stack.length, 0) -
      0.04 * stock[c.color],
  );
  // Sample the inside edge of the diagonal Mine wall. Check the whole throw
  // before releasing. A robot at the chute redirects the feed down the rail.
  for (const offset of [0, 0.38, -0.38, 0.73, -0.65, 0.97]) {
    const x = s * (-7.3 + offset * 0.866),
      y = -3.28 - offset * 0.5;
    for (const skew of [0, 1, -1]) {
      const vx = (0.88 + skew * 1.05) * s,
        vy = 1.26 - skew * 0.52;
      if (
        ![0, 0.09, 0.18, 0.27, 0.36, 0.45].every((t) =>
          openSpot(m, x + t * vx, y + t * vy),
        )
      )
        continue;
      const p = m.drop(x, y, "crystal", col.color, vx, vy, 0.79, 0.44);
      p.source = team;
      p.color = col.color;
      stock[col.color]--;
      m.nextFeed ??= [0, 0];
      m.nextFeed[team] = m.t + 1.45;
      return p;
    }
  }
}
function gemDock(m, b) {
  if (b.gem) {
    const a = atan2(-b.y, -b.x),
      reach = onyx(b) ? 0.7366 : 0.9144;
    return { x: -reach * cos(a), y: -reach * sin(a), a };
  }
  const faces = [];
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + PI / 8;
    if (
      !b.live &&
      m.goals.some(
        (g) =>
          g.team === b.team &&
          g.level === 2 &&
          g.stack.length &&
          [i, (i + 3) % 4].includes(g.id - 8),
      )
    )
      continue;
    faces.push({
      x: b.s * (4.129 + 1.557 * cos(a)),
      y: 1.557 * sin(a),
      a: atan2(-sin(a), -b.s * cos(a)),
    });
  }
  return near(faces, (g) => dist(b, g));
}
// A triple finish starts with a traversal. Keep the trailing robot
// outside the center corridor until the other chassis has swung clear.
export function planExit(m, lead, side) {
  const team = lead.team;
  const first = exitDock(lead.s, side, lead, "summit");
  const others = m.bots.filter(
    (b) =>
      b !== lead &&
      b.team === team &&
      onyx(b) &&
      !b.gem &&
      !b.end &&
      !b.engaged,
  );
  const next = near(others, (w) =>
    dist(w, exitDock(lead.s, 1 - side, w, true)),
  );
  const last = others.find((b) => b !== next);
  const roles = [lead, next, last].filter(Boolean);
  const plan = roles.map((b, n) => ({
    i: b.i,
    dock:
      n === 0 ? first : exitDock(b.s, n === 1 ? 1 - side : side, b, n === 1),
  }));
  m.exitPlans[team] = plan;
  return plan;
}
function coordinatedExit(m, b, u) {
  const team = b.team;
  if (b.gem || b.end || !onyx(b) || (!m.trial && m.left > 15)) return false;
  let plan = m.exitPlans[team];
  if (!plan && !m.climbs[team].length) {
    const group = m.bots.filter(
      (w) => w.team === team && onyx(w) && !w.gem && !w.job && !w.end,
    );
    const auto =
      !u &&
      group.length === 3 &&
      group.every((w) => !w.live && dist(w, { x: w.s * 5.01, y: 3.58 }) < 2.2);
    if (!u?.summit && !auto) return false;
    const lead = auto
      ? near(group, (w) =>
          min(...[0, 1].map((i) => dist(w, exitDock(w.s, i, w, "summit")))),
        )
      : b;
    const g = near(
      [0, 1].map((i) => exitDock(lead.s, i, lead, "summit")),
      (p) => dist(lead, p),
    );
    if (dist(lead, g) > 1.85) return false;
    plan = planExit(m, lead, g.rung);
  }
  if (!plan) return false;
  const n = plan.findIndex((p) => p.i === b.i);
  if (n < 0) return false;
  const byRole = (k) => m.bots.find((w) => w.i === plan[k]?.i);
  const first = byRole(0),
    second = byRole(1);
  if (
    !first ||
    (!first.engaged && !m.trial && m.t - (first.exitRequested ?? m.t) > 0.3)
  ) {
    m.exitPlans[team] = null;
    return false;
  }
  if (u && (!u.climb || u.x || u.y || u.turn)) return false;
  if (n === 0) {
    if (u && !u.summit) {
      m.exitPlans[team] = null;
      return false;
    }
    b.exitRequested = m.t;
  }
  const g = plan[n].dock;
  b.exit = g;
  b.goal = b.seek = b.dest = null;
  b.requestX = b.requestY = b.requestYaw = 0;
  const isClear = (leader) => leader?.exitPose?.dx > 12;
  // If a transfer stalls on High, its neighboring Low stays unavailable.
  const ready =
    n === 0 ||
    (n === 1 && isClear(first)) ||
    (n === 2 && isClear(second) && first.exitPose?.dx > 41.5);
  if (ready) {
    dock(m, b, g, "climb", false);
  } else {
    const wide = n === 2 && !(second?.exitPose?.dx > 6);
    const wait = {
      ...g,
      x: g.x + (wide ? 0.6 * cos(plan[0].dock.a) : 0),
      y: g.y - (wide ? 1.3 : 0.96),
    };
    if (!u && dist(b, wait) > 1.7) travel(m, b, wait);
    else steer(b, wait, 1.65);
    b.action = wide
      ? "Wait for Traversal"
      : n === 1
        ? "Stage for High"
        : "Stage for Low";
  }
  return true;
}
export function startExitTrial(m, lead, side) {
  const plan = planExit(m, lead, side);
  if (plan.length !== 3) {
    m.exitPlans[lead.team] = null;
    return false;
  }
  m.demo = lead;
  m.trial = plan;
  for (const p of m.pieces) m.physics.remove(p);
  m.pieces = [];
  for (const b of m.bots) {
    const n = plan.findIndex((p) => p.i === b.i);
    if (n < 0) {
      b.body.setEnabled(false);
      continue;
    }
    const g = plan[n].dock;
    const x = g.x + (n === 2 ? 0.6 * cos(plan[0].dock.a) : 0),
      y = g.y - [0.12, 1.08, 1.3][n],
      a = g.a;
    Object.assign(b, {
      x,
      y,
      a,
      load: 0,
      live: false,
      stage: 0,
      midX: x,
      midY: y,
      midA: a,
      tickX: x,
      tickY: y,
      tickAngle: a,
    });
    b.body.setTranslation({ x, y, z: 0.134 }, true);
    b.body.setRotation(yawQuat(a), true);
  }
  return true;
}
function runExitTrial(m) {
  for (const b of m.bots)
    if (b.team === m.demo.team) {
      if (b.job) progress(m, b);
      else if (!b.hanging) coordinatedExit(m, b);
    }
  m.physics.tick(false);
  m.done =
    m.t >= 15 ||
    m.bots
      .filter((b) => b.team === m.demo.team)
      .every((b) => b.hanging && !b.job);
}

function manageEnd(m, b, u) {
  if (u && !u.climb && u.score && b.set >= 3) {
    const top = b.set === 3;
    if (
      b.load ||
      (top && (b.gem || m.gems[b.team] !== "cave")) ||
      (!top && !b.gem)
    ) {
      b.action = b.load
        ? "Clear ring first"
        : b.gem
          ? "Select center"
          : "Select available cone";
      return true;
    }
    const dest = gemDock(m, b);
    if (dist(b, dest) > 1.75) {
      b.action = top ? "Approach Cave" : "Approach center";
      return true;
    }
    if (!top && m.bots.some((w) => w !== b && w.job?.mode === "jewel")) {
      b.action = "Center occupied";
      return true;
    }
    if (
      top &&
      m.bots.some((w) => w !== b && w.team === b.team && w.job?.mode === "gem")
    ) {
      b.action = "Cone reserved";
      return true;
    }
    dock(m, b, dest, top ? "gem" : "jewel", false);
    return true;
  }
  if (m.left > 15) return false;
  const gem = m.access === b.team && m.gems[b.team] === "cave" && !b.load;
  if (!u && (b.gem || (gem && b.caveLane === 1))) {
    const dest = gemDock(m, b);
    if (dest) {
      if (!u && !clear(b, dest)) travel(m, b, dest);
      else if (!u || dist(b, dest) < 1.4)
        dock(m, b, dest, b.gem ? "jewel" : "gem", false);
      else return false;
      return true;
    }
  }
  if (b.gem || b.end || (u && !u.climb)) return false;
  // Stage the next climber outside the swept bumper envelope. The
  // far-side low lane opens as soon as the transfer unloads the low pair.
  if (u?.traverse && onyx(b) && !m.climbs[b.team].length) {
    const first = near(
      [0, 1].map((i) => exitDock(b.s, i, b, true)),
      (g) => dist(b, g),
    );
    if (dist(b, first) <= 1.85) {
      b.highUntil = m.t + 0.1;
      b.highSide = first.rung;
    }
  }
  const lead = m.bots.find(
    (w) =>
      w !== b &&
      w.team === b.team &&
      ((w.job?.target?.highExit && !w.job.shifted && !w.job.miss) ||
        (w.highUntil > m.t &&
          !w.job &&
          !w.hanging &&
          (!u?.traverse || w.i < b.i))),
  );
  if (lead) {
    const next = exitDock(
      b.s,
      1 - (lead.job?.target?.rung ?? lead.highSide),
      b,
    );
    if (
      dist(b, next) < 1.86 &&
      (u ||
        !m.bots.some(
          (w) =>
            w !== b &&
            w.team === b.team &&
            w !== lead &&
            !w.engaged &&
            dist(w, next) < dist(b, next),
        ))
    ) {
      steer(b, { ...next, y: next.y - 1.04 }, 1.39);
      b.action = "Stage for opposite Low";
      b.exit = null;
      return true;
    }
    return false;
  }
  // Only one bumper footprint can fit between the two low rung centers
  // (24.3 inches apart). Reserve the corridor for the closest teammate.
  if (![0, 1].some((i) => freeLane(m, b, i))) return false;
  if (!u) {
    const mates = m.bots.filter(
      (w) => w.team === b.team && !w.engaged && !w.live && !w.gem && !w.job,
    );
    const winner =
      mates.find((w) => w.exit) ||
      near(mates, (w) => dist(w, { x: 5 * b.s, y: 3.4 }));
    if (winner !== b) return false;
  }
  const spots = [0, 1]
    .map((i) => exitDock(b.s, i, b, u?.summit ? "summit" : !!u?.traverse))
    .filter(
      (g) =>
        routeClear(m, b, g.rung, g.highExit) &&
        !m.bots.some(
          (w) =>
            w !== b &&
            w.team === b.team &&
            w.exit?.rung === g.rung &&
            !w.live &&
            !u,
        ),
    );
  const g =
    spots.find((g) => g.rung === b.exit?.rung) ||
    near(spots, (g) => dist(g, b));
  if (!g || (u && dist(b, g) > 1.85)) return false;
  b.exit = g;
  if (!u && (abs(b.x) < 4.04 || abs(b.x) > 5.94 || b.y < 1.8)) {
    const stage = { x: g.x, y: 2.08, a: g.a };
    if (abs(b.x) > 2 && b.y > 1.78 && abs(b.x) < 7.9) steer(b, stage, b.speed);
    else travel(m, b, stage);
    b.action = "Approach Exit";
  } else dock(m, b, g, "climb", false);
  return true;
}
function driveHuman(m, b, u) {
  const speed =
    (b.m.speed * (u.speed || 1)) / max(1, hypot(u.x || 0, u.y || 0));
  const manual = () => {
    b.stickRate = clamp((u.turn || 0) / 0.83, -1, 1);
    b.requestX = (u.x || 0) * speed;
    b.requestY = (u.y || 0) * speed;
    if (u.turn || !b.goal) b.requestYaw = (u.turn || 0) * 0.95;
  };
  b.action = "Drive";
  b.goal = b.dest = b.seek = b.exit = null;
  manual();
  if (manageEnd(m, b, u)) {
    if (!b.job && (u.x || u.y || u.turn)) manual();
    return;
  }
  if (b.load && u.eject) {
    drop(m, b);
    return;
  }
  if (u.intake && abs(abs(b.x) - 7.15) < 1.65 && b.y < -1.78 && !b.called) {
    const fed = feed(m, b, b.x < 0 ? 1 : -1);
    if (fed) {
      b.action = "Mine throw";
      b.called = true;
      b.feedTarget = fed;
    }
  }
  if (u.intake && !b.load && !b.gem) {
    b.deploy = 1;
    b.action = "Slapdown";
    const ring = near(
      m.pieces.filter((p) => atMouth(b, p)),
      (p) => dist(p, b),
    );
    if (ring) {
      grab(m, b, ring, false);
      manual();
      return;
    }

    const called =
      b.feedTarget &&
      m.pieces.includes(b.feedTarget) &&
      dist(b, b.feedTarget) < 1.85;
    const p = called
      ? b.feedTarget
      : near(
          m.pieces.filter((p) => p.z < 0.095),
          (p) => dist(p, b),
        );
    if (
      p &&
      p.z < 0.095 &&
      dist(p, b) < (called ? 1.85 : 1.45) &&
      !u.turn &&
      !u.x &&
      !u.y
    ) {
      const a = atan2(b.y - p.y, b.x - p.x),
        reach = onyx(b) ? 0.703 : 0.798;
      // Leave room to swing the bumper around at the slanted station wall.
      if (abs(wrap(a - b.a)) > 0.48 && abs(b.x) > 6.2 && b.y < -2.35) {
        steer(b, { x: Math.sign(b.x) * 6.46, y: -2.23, a }, 1.12);
      } else
        steer(b, { x: p.x + reach * cos(a), y: p.y + reach * sin(a), a }, 1.13);
    }
  } else if (b.load && (u.score || u.special)) {
    const g = u.special ? slot(Math.sign(b.x) || b.s) : selectPole(m, b, true);
    if (!g) {
      b.action = "Level full · switch level";
      return;
    }
    b.goal = g;
    if (dist(b, g.dock) > 1.55) {
      b.action = u.special ? "Approach Classifier" : "Approach L" + b.set;
      return;
    }
    dock(m, b, g, u.special ? "slot" : b.set === 1 ? "low" : "high", false);
    if (!b.job && (u.x || u.y || u.turn)) manual();
  }
}
function bot(m, b) {
  if (manageEnd(m, b)) return;
  if (
    (b.role === "Defend" && !b.load) ||
    (b.role === "Flex" &&
      !b.load &&
      m.left < 48 &&
      m.left > 17 &&
      m.total(b.team) > m.total(1 - b.team))
  ) {
    const w = near(
      m.bots.filter((w) => w.team !== b.team && !w.engaged),
      (w) => dist(w, b) - (w.load ? 3 : 0),
    );
    if (w) {
      b.guard = w.i;
      b.action = "Cover lane";
      const x = clamp(w.x + w.vx * 0.42, -7, 7),
        y = clamp(w.y + w.vy * 0.42, -3.2, 2);
      const r = hypot(x - w.s * 4.13, y) || 1,
        k = max(1, 2.6 / r);
      travel(m, b, { x: w.s * 4.13 + (x - w.s * 4.13) * k, y: y * k });
      return;
    }
  }
  b.guard = null;
  if (b.load) {
    if (b.dest && m.t - b.committedAt > 9) {
      b.avoidGoal = b.dest;
      b.retryAt = m.t + 5;
      b.dest = null;
      b.via = null;
    }
    if (!b.dest || b.dest.stack?.length === 4) {
      b.committedAt = m.t;
      const cooperate =
        b.role === "Flex" &&
        m.coop[b.team] < 2 &&
        m.left > 40 &&
        b.s * b.x < -4.8;
      b.dest = cooperate ? slot(-b.s) : selectPole(m, b, false) || slot(b.s);
    }
    const g = b.dest;
    b.goal = g;
    if (clear(b, g.dock) && dist(b, g.dock) < 1.65)
      dock(
        m,
        b,
        g,
        g.level === 1 ? "low" : g.level === 2 ? "high" : "slot",
        false,
      );
    else {
      travel(m, b, g.dock);
      b.action = "Carry " + shades[b.color];
    }
    return;
  }
  if (b.seek && m.t - b.seekTime > 7 && m.pieces.includes(b.seek)) {
    b.skip = b.seek;
    b.skipUntil = m.t + 8;
    b.seek = null;
  }
  if (!m.pieces.includes(b.seek)) {
    b.seek = near(
      m.pieces.filter(
        (p) =>
          (p.source == null || p.source === b.team) &&
          (b.skip !== p || m.t > b.skipUntil) &&
          !m.bots.some((w) => w !== b && w.seek === p),
      ),
      (p) => dist(p, b) + 0.62 * dist(p, cave(b.s)) + (clear(b, p) ? 0 : 2),
    );
    b.seekTime = m.t;
    b.via = null;
  }
  if (!b.seek) {
    const waiting = m.bots.some(
      (w) =>
        w !== b &&
        w.team === b.team &&
        !w.load &&
        (w.seek?.source === b.team ||
          (!w.seek &&
            dist(w, { x: -6.48 * b.s, y: -2.5 }) <
              dist(b, { x: -6.48 * b.s, y: -2.5 }))),
    );
    if (waiting && dist(b, { x: -6.48 * b.s, y: -2.5 }) < 2.3) {
      b.action = "Yield Mine";
      travel(m, b, { x: -5.01 * b.s, y: -2.42 });
      return;
    }
    const p = { x: -6.42 * b.s, y: -2.42, a: atan2(0.56, 0.61 * b.s) };
    b.action = "Mine feed";
    if (dist(b, p) < 0.9) {
      b.seek = feed(m, b);
      b.seekTime = m.t;
    }
    travel(m, b, p);
    return;
  }
  const p = b.seek;
  if (atMouth(b, p)) {
    grab(m, b, p, false);
    return;
  }
  const a = atan2(b.y - p.y, b.x - p.x);
  const target = {
    x: clamp(p.x + (onyx(b) ? 0.766 : 0.82) * cos(a), -7.58, 7.58),
    y: clamp(p.y + (onyx(b) ? 0.766 : 0.82) * sin(a), -3.48, 3.48),
    a,
  };
  b.action = "Intake";
  b.deploy = dist(b, p) < 1.65 ? 1 : 0;
  travel(m, b, target);
}
export function cavernDrive(m, b, u) {
  if (!u?.intake || abs(b.x) < 5.4 || b.y > -1.64) {
    b.called = false;
    b.feedTarget = null;
  }
  if (u?.set) b.set = u.set;
  if (b.job) {
    const collecting = b.job.mode === "intake";
    progress(m, b);
    if (collecting && u) {
      b.stickRate = clamp((u.turn || 0) / 0.83, -1, 1);
      const v =
        (b.m.speed * (u.speed || 1)) / max(1, hypot(u.x || 0, u.y || 0));
      b.requestX = (u.x || 0) * v;
      b.requestY = (u.y || 0) * v;
      b.requestYaw = (u.turn || 0) * 0.95;
    }
    return;
  }
  if (b.hanging) return;
  b.deployLast = b.deploy;
  b.deploy = 0;
  const down = !b.load && !b.gem && (u ? u.intake : b.deployLast);
  b.rollerDown = clamp((b.rollerDown || 0) + (down ? 1 / 13 : -1 / 14), 0, 1);
  if (b.rollerDown) b.roll = ((b.roll || 0) + 0.4) % (2 * PI);
  if (m.ticks <= 900) {
    runAuto(m, b);
    return;
  }

  if (coordinatedExit(m, b, u)) return;
  if (u) {
    driveHuman(m, b, u);
    return;
  }
  bot(m, b);
  avoid(m, b);
}
export function caveTick(m) {
  for (const t of [0, 1])
    if (m.gems[t] === "practice" && m.t >= m.restoreCone[t]) m.gems[t] = "cave";
  if (m.ticks === 135 * 60 + 180) {
    const lead = m.classified[0] - m.classified[1] || m.total(0) - m.total(1);
    m.access = lead ? +(lead < 0) : +(m.rand() > 0.5);
    m.log(m.bots[m.access * 3], "Gemstone access");
  }
  for (const b of m.bots) {
    if (m.ticks === 900 && b.job?.auto) {
      if (b.job.mode === "intake") b.job.auto = false;
      else {
        b.job = null;
        b.goal = null;
      }
    }
    if (m.ticks === 1080) {
      b.deploy = 0;
      // Vary AI pace by seed for series runs. Preserve manual and path velocities.
      b.speed *= 1 - m.rand() * (0.018 + 0.012 * (3 - b.level));
    }
  }
}
export function standing(m, t) {
  const complete = shades.map(
    (_, c) =>
      m.goals.filter(
        (g) =>
          g.team === t &&
          g.color === c &&
          g.stack.length === 4 &&
          g.stack.every((p) => p.color === c),
      ).length,
  );
  const sort = min(2, ...complete),
    move = m.bots
      .filter((b) => b.team === t)
      .reduce((n, b) => n + (b.leftLine ? 2 : 0) + (b.hanging ? 20 : 0), 0);
  return {
    complete,
    sort,
    move,
    coop: m.coop[t],
    classifier: m.classified[t],
    gem: m.gems[t],
    rp: sort + (move >= 26) + (m.coop[t] >= 2) + (m.total(t) > m.total(1 - t)),
  };
}
export function caveDemo(m) {
  if (m.trial) return runExitTrial(m);
  const b = m.demo;
  if (!m.sequence) {
    m.sequence = m.cycle
      ? ["intake", "low", "intake", "high", "intake", "slot", "gem", "jewel"]
      : ["climb"];
  }
  if (!b.job) {
    const mode = m.sequence.shift();
    if (!mode) {
      m.done = true;
      return;
    }
    const pick = mode === "intake",
      next = pick ? m.sequence[0] : mode;
    const g =
      next === "gem" || next === "jewel"
        ? gemDock(m, b)
        : next === "climb"
          ? b.dock
          : next === "slot"
            ? slot(b.s)
            : m.goals.filter((g) => g.team === b.team)[next === "low" ? 5 : 10];
    const p = g.dock || g;
    b.x = p.x;
    b.y = p.y;
    b.a = p.a;
    b.body.setTranslation({ x: b.x, y: b.y, z: 0.134 }, true);
    b.body.setRotation(yawQuat(b.a), true);
    if (m.cycle) m.cycle.stage = mode;
    if (pick) {
      const reach = onyx(b) ? 31.5 : 33;
      b.color = g.color ?? 1;
      b.load = 1;
      begin(b, mode, {
        x: b.x - reach * 0.0254 * cos(b.a),
        y: b.y - reach * 0.0254 * sin(b.a),
        reach,
        side: 4,
      });
    } else begin(b, mode, g);
  }
  progress(m, b);
}
