// Live end-of-route planner. The period clock is the sole timeout. Recheck
// the reachable pieces each frame because rebounds can reopen a scoring cycle.
const { abs, cos, sin, hypot, atan2, PI, sign } = Math;
const range = (a, b) => hypot(a.x - b.x, a.y - b.y);
const clamp = (x, l, h) => Math.max(l, Math.min(h, x));
function seek(b, p, a) {
  const d = range(b, p),
    v = Math.min(b.speed, Math.sqrt(8 * d), 5.1 * d);
  b.requestX = ((p.x - b.x) * v) / (d || 1);
  b.requestY = ((p.y - b.y) * v) / (d || 1);
  b.requestYaw = atan2(sin(a - b.a), cos(a - b.a));
  return d;
}
function nearest(m, b, filter) {
  let q,
    best = Infinity;
  for (let p of m.pieces) {
    const d = range(b, p);
    if (d < best && filter(p)) {
      q = p;
      best = d;
    }
  }
  return q;
}
export function continueAuto(m, b, dt) {
  const s = b.s,
    l = b.autoLane,
    left = m.g.auto - m.t;
  b.runout = (b.runout || 0) + dt;
  if (m.key === "heist") {
    const panel = b.m.type === "panel";
    const own = (q) =>
      q.team === b.team && q.type === b.mode && q.x * s > 0.22 && q.z < 0.32;
    if (panel) {
      // The remaining wall stock is divided among the panel robots alone.
      const count = m.bots.filter(
        (w) => w.team === b.team && w.m.type === "panel",
      ).length;
      const y = l > 0 ? 1.69 : l < 0 ? -1.95 : -0.13;
      const q = nearest(
        m,
        b,
        (p) =>
          own(p) &&
          p.x * s > 5.6 &&
          abs(p.y - y) < (count === 3 ? 0.52 : count === 2 ? 1.03 : 2.19),
      );
      const last = b.plan.find((n) => n.cmd === "score");
      if (b.load) {
        const p = last.p;
        b.goal = p;
        b.action = "Finish panel";
        if (seek(b, last, p.a) < 0.04) m.fire(b, p);
      } else if (q) {
        const a = atan2(q.y - b.y, q.x - b.x),
          dock = { x: q.x - 0.81 * cos(a), y: q.y - 0.81 * sin(a) };
        b.action = "Intake";
        b.seek = q;
        seek(b, dock, a);
        m.takePiece(b, q);
      } else {
        // Prepare an unobstructed line to the source for the next period.
        b.action = "Stage for panels";
        seek(b, { x: s * 5.87, y: l * 1.83 }, -PI / 2);
      }
      return;
    }
    const y = l * 1.56;
    const q = nearest(
      m,
      b,
      (p) =>
        own(p) &&
        p.autoUnreachable !== b.i &&
        p.x * s < 4.99 &&
        abs(p.y - y) < 1.04,
    );
    const prev = b.plan.filter((n) => n.cmd === "score").at(-1);
    if (b.load && (left < 2.65 || !q || b.load >= 3 || b.goal)) {
      b.goal = prev.p;
      b.action = "Return to score";
      if (seek(b, prev, m.aim(b, b.goal)) < 0.08 && hypot(b.vx, b.vy) < 0.16)
        m.fire(b, b.goal);
    } else if (q) {
      if (b.seek !== q) b.rescan = 0;
      b.goal = null;
      b.action = "Intake";
      b.seek = q;
      const a = atan2(q.y - b.y, q.x - b.x);
      const dock = {
        x: s * clamp((q.x - 0.58 * cos(a)) * s, 0.94, 3.17),
        y: l
          ? l * clamp(l * (q.y - 0.58 * sin(a)), 1.414, 2.34)
          : clamp(q.y - 0.58 * sin(a), -0.035, 0.035),
      };
      seek(b, dock, a);
      if (abs(b.requestYaw) > 0.72 && range(q, b) < 0.85)
        b.requestX = b.requestY = 0;
      m.takePiece(b, q);
      b.rescan = (b.rescan || 0) + dt;
      if (b.rescan > 1.8) {
        q.autoUnreachable = b.i;
        b.rescan = 0;
      }
    } else {
      b.goal = null;
      b.action = "Intake";
      // Clear the back of the reserved lane, checking for long rebounds.
      // On the next pass the side roller follows the other edge of the grid.
      const side = l || 1;
      if (!b.sweepDest || range(b, b.sweepDest) < 0.17) {
        b.sweepDest =
          b.x * s < 2.08
            ? { x: s * 3.16, y: y + side * 0.28 }
            : { x: s * 0.96, y: y - side * (l ? 0.15 : 0.035) };
      }
      const a = b.sweepDest.x > b.x ? 0 : PI;
      if (l === 0) b.sweepDest.y = 0;
      seek(b, b.sweepDest, a);
      for (const q of m.pieces)
        if (own(q) && range(q, b) < 0.82) m.takePiece(b, q);
    }
    return;
  }
  if (m.key === "reef") {
    if (!l && b.type === "algae" && b.load) {
      const y = b.lastFace || -s;
      const p = b.plan.find((p) => p.p?.net).p;
      b.goal = p;
      b.set = 4;
      b.action = "Return to net";
      const next =
        b.x * s > 3.33
          ? { x: s * 3.21, y: y * 1.33 }
          : abs(b.y) > 0.75
            ? { x: s * 2.66, y: y * 0.65 }
            : { x: s * 2.32, y: -s * 0.054 };
      if (
        seek(b, next, m.aim(b, p)) < 0.12 &&
        abs(b.y) < 0.25 &&
        hypot(b.vx, b.vy) < 0.24
      )
        m.fire(b, p);
      return;
    }
    const q = nearest(
      m,
      b,
      (p) =>
        p.team === b.team && p.type === "algae" && p.z > 0.81 && p.x * s > 4.4,
    );
    if (!l && b.m.extra === "L1") {
      // Check for a dropped piece before handing the rear trough to teleop.
      const mark = nearest(
        m,
        b,
        (p) =>
          p.team === b.team &&
          p.type === "coral" &&
          p.x * s > 6.12 &&
          abs(p.y) < 1.98,
      );
      const target = b.plan.at(-1);
      if (b.load) {
        b.goal = target.p;
        b.action = "Trough";
        if (seek(b, target, m.aim(b, b.goal)) < 0.08) m.fire(b, b.goal);
      } else if (mark) {
        b.action = "Intake";
        seek(
          b,
          { x: s * 7.17, y: clamp(mark.y, -1.14, 1.14) },
          atan2(mark.y - b.y, mark.x - b.x),
        );
        m.takePiece(b, mark);
      } else {
        b.action = "Approach station";
        seek(b, { x: s * 7.29, y: 1.14 }, PI / 2);
      }
      return;
    }
    if (!l && q && b.m.extra !== "L1" && q.x * s < 4.8) {
      const y = sign(q.y || -s);
      b.lastFace = y;
      const w = m.bots.find((w) => w.team === b.team && w.autoLane === y);
      // Yield the outboard branch on approach. The centre robot can pluck
      // the fourth algae while that partner is away at the loading station.
      const open = w && w.x * s > 5.76 && w.x * s + w.vx * s * 0.38 > 5.6;
      const a = atan2(q.y - y * 1.31, q.x - s * 4.055);
      const gate =
        abs(b.y) < 1.16
          ? { x: s * 3.13, y: y * 1.39 }
          : { x: s * (open ? 4.055 : 3.41), y: y * 1.31 };
      b.action = open ? "Clear algae" : "Yield outside branch";
      b.mode = "algae";
      seek(b, gate, a);
      if (open && abs(b.requestYaw) < 0.15) m.takePiece(b, q);
    } else {
      const p = m.stock(b, "coral");
      b.action = "Approach station";
      b.mode = "coral";
      seek(
        b,
        { x: s * (l ? 6.92 : 2.61), y: l * 2.84 },
        atan2(p.y - b.y, p.x - b.x) + (b.manta ? PI : 0),
      );
      if (l) m.takePiece(b, p);
    }
    return;
  }
  const p = m.goals[b.team];
  if (b.load) {
    b.goal = p;
    b.action = "Score";
    seek(b, b.plan.at(-1), m.aim(b, p));
    m.fire(b, p);
  } else {
    b.action = "Intake";
    // Blended swerve turns are drive waypoints. Restart their reserved lane too.
    const n = b.plan.findIndex((q) => q.loop || q.cmd === "turn");
    if (n > 0) {
      b.stage = n;
      b.autoWait = 0;
    } else {
      // A tall outpost robot cannot fit through the trench. If stock runs
      // out, recover loose fuel on this side of the beam instead.
      const q = nearest(
        m,
        b,
        (q) => m.eligible(q, b) && q.x * s > 4.78 && q.y * s > 2.88,
      );
      if (!q && m.supply[b.team] > 0) {
        const src = b.plan.findIndex((n) => n.cmd === "source");
        if (src > 0) {
          b.stage = src;
          b.autoWait = 0;
          return;
        }
      }
      // Search the entire safe outpost strip for a rebound.
      const goal = q || {
        x: s * (5.94 + 1.25 * cos(b.runout * 2.02)),
        y: s * 3.38,
      };
      seek(
        b,
        {
          x: s * clamp(goal.x * s, 4.67, 7.37),
          y: s * clamp(goal.y * s, 3.21, 3.43),
        },
        atan2(goal.y - b.y, goal.x - b.x),
      );
    }
  }
}
