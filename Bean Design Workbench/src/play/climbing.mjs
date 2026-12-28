// Endgame kinematics shared by chassis physics, mechanism rendering and scoring.
// The lift is constrained by a closed grip at the assigned field contact.
import { rad, mechanism } from "./advantage.mjs";
import { cageDock, cageMotion } from "./reef-cage.mjs";
const { sin, cos, hypot, abs, atan2, PI } = Math,
  inch = 0.0254;
export const studyLift = (b) =>
  ["summit", "climb", "secure", "h2"].includes(mechanism(b));
const wrap = (a) => atan2(sin(a), cos(a));
function ramp(t, d, T, a) {
  const v = d / (T - a);
  return t <= 0
    ? 0
    : t >= T
      ? d
      : t < a
        ? (v * t * t) / (2 * a)
        : t > T - a
          ? d - (v * (T - t) ** 2) / (2 * a)
          : v * (t - a / 2);
}
export function docks(m) {
  for (let team of [0, 1]) {
    let slots = m.bots.filter((b) => b.team === team);
    if (m.key === "rebuilt") slots.sort((a, b) => b.m.climb - a.m.climb);
    // The twin rear hooks require the centre of a rung. Reserve the far
    // face for Remy so the other robots can share the two front approaches.
    if (m.key === "rebuilt" && slots.some((b) => b.remy))
      slots.push(
        slots.splice(
          slots.findIndex((b) => b.remy),
          1,
        )[0],
      );
    for (let [index, b] of slots.entries()) {
      const { s, lane } = b,
        level = b.m.climb,
        id = mechanism(b);
      let x,
        y,
        z,
        a,
        seat = level;
      if (m.key === "heist") {
        const turn = studyLift(b) && id !== "summit",
          offset = b.chop
            ? 0.453
            : turn
              ? 0.00635
              : id === "summit"
                ? 0.06096
                : 0;
        a = turn ? PI / 2 : s === 1 ? PI : 0;
        x = s * 4.14 - offset * cos(a);
        y = lane * 1.58 - offset * sin(a);
        z = 1.726;
      } else if (m.key === "reef") {
        b.dock = cageDock(b);
        continue;
      } else {
        // Opposite faces of the same rung. Two front grips clear each other.
        const far = index === 2 && level;
        a = (s > 0 ? 0 : PI) + (far ? PI : 0);
        x = s * (far ? 7.775 : 6.639);
        y = s * 0.289 + (far ? 0 : index === 0 ? -0.465 : 0.465);
        if (!level) {
          x = s * 6.11;
          y = lane * 1.95;
        }
        z = [0, 0.686, 1.143, 1.6][level];
        if (b.remy) {
          a += PI;
          x = s * (7.208 + (far ? 1 : -1) * 0.458);
          if (far || slots.filter((q) => q.m.climb).length <= 2) y = s * 0.289;
        }
      }
      b.dock = { x, y, a, z, seat };
      // Extend the wrist to the plate. The tower is behind the deployed pad,
      // leaving the turret and elevator uprights outside the truss envelope.
      if (b.chop) b.dock.padX = (s * 4.14 - x) * cos(a);
    }
  }
}
export function dockControl(b) {
  const d = b.dock,
    dx = d.x - b.x,
    dy = d.y - b.y;
  if (!b.m.climb) return hypot(dx, dy) < 0.35;
  if (
    hypot(dx, dy) > 0.019 ||
    abs(wrap(d.a - b.a)) > 0.033 ||
    hypot(b.vx, b.vy) > 0.1 ||
    abs(b.omega) > 0.14
  )
    return false;
  return (
    !b.feeding &&
    !b.placing &&
    !b.pickup &&
    !b.ma?.transfer &&
    !(d.cy != null && b.acquire)
  );
}
function tower(t, b, o) {
  if (b.chop) {
    o.reach = ramp(t, 1, 1.36, 0.26);
    o.close = ramp(t - 1.36, 1, 0.55, 0.12);
    o.clamped = t >= 1.91;
    o.phase =
      t < 1.36
        ? "Present suction pad"
        : t < 1.91
          ? "Build vacuum"
          : t < 2.12
            ? "Check seal"
            : "Retract elevator";
    o.lift = ramp(t - 2.12, 1, 1.84, 0.32);
    o.up = 0.9144 * o.lift;
    o.duration = 3.96;
  } else if (mechanism(b) === "summit") {
    // Fold-flat Summit. compactMotion.js, 7-stage lift and hinged shoes.
    o.arm = ramp(t, 1, 0.65, 0.16);
    o.reach = inch * ramp(t - 0.65, 47.92, 1.78, 0.26);
    o.unfold = ramp(t - 0.78, 1, 0.57, 0.12);
    o.jaw =
      inch *
      (ramp(t - 1.37, 0.32, 0.5, 0.09) - ramp(t - 2.43, 0.32, 0.55, 0.09));
    o.clamped = t >= 2.98;
    o.duration = 5.56;
    o.phase =
      t < 0.65
        ? "Unfold intake"
        : t < 0.78
          ? "Raise rails"
          : t < 1.35
            ? "Rotate shoes"
            : t < 1.87
              ? "Open jaws"
              : t < 2.43
                ? "Reach pad"
                : t < 2.98
                  ? "Clamp faces"
                  : t < 3.24
                    ? "Verify grip"
                    : "Hoist";
    o.lift = ramp(t - 3.24, 1, 2.32, 0.38);
    o.up = o.lift * 47 * inch;
  } else {
    const low = b.m.climb === 1;
    o.reach = inch * ramp(t, 40.5, 1.45, 0.23);
    o.close = ramp(t - 1.45, 1, 0.8, 0.1);
    o.clamped = t >= 2.25;
    o.phase =
      t < 1.45
        ? "Extend rails"
        : t < 2.25
          ? "Close jaws"
          : t < 2.5
            ? "Verify grip"
            : "Hoist";
    o.lift = ramp(t - 2.5, 1, low ? 1.14 : 1.95, 0.34);
    o.up = o.lift * (low ? 12 : 36) * inch;
    o.duration = low ? 3.64 : 4.45;
  }
}
function rungs(t, b, o) {
  if (b.remy) {
    // Constrain the actual paired hooks to the first tower rung. The body
    // translates as they rotate past vertical, keeping the contact stationary.
    o.reach = ramp(t, 1, 1.08, 0.23);
    o.clamped = t >= 1.32;
    o.lift = ramp(t - 1.53, 1, 1.31, 0.27);
    o.duration = 2.84;
    o.hookAngle = (135 * o.reach + 53 * o.lift) * rad;
    if (o.clamped) {
      o.up = 0.238 * (sin(135 * rad) - sin(o.hookAngle));
      o.forward = 0.238 * (cos(135 * rad) - cos(o.hookAngle));
    }
    o.phase =
      t < 1.08
        ? "Raise hook shaft"
        : !o.clamped
          ? "Catch L1"
          : t < 1.53
            ? "Tension hooks"
            : "Roll onto L1";
    return;
  }
  const extend = 0.78 + b.m.climb * 0.39;
  o.reach = ramp(t, 1, extend, 0.21);
  o.close = ramp(t - extend, 1, 0.34, 0.08);
  o.clamped = t >= extend + 0.34;
  o.duration = extend + 0.56 + 0.68 + b.m.climb * 0.5;
  o.lift = ramp(t - extend - 0.56, 1, 0.68 + b.m.climb * 0.5, 0.25);
  o.up = o.lift * [0, 0.19, 0.577, 1.026][b.m.climb];
  // The loaded Valor hook traces an arc around its upper pivot.
  if (b.m.id === "downpour" && o.clamped)
    o.forward = 0.26 - Math.sqrt(0.26 ** 2 + 0.21 ** 2 - (0.21 - o.up) ** 2);
  o.phase =
    t < extend
      ? "Raise hooks"
      : !o.clamped
        ? "Latch rung"
        : t < extend + 0.56
          ? "Tension winch"
          : "Pull to L" + b.m.climb;
}
export function advanceHang(m, b) {
  if (!b.m.climb) {
    b.action = "Parked";
    return;
  }
  if (!dockControl(b)) {
    b.action = "Align to climb";
    b.engaged = b.lift = 0;
    b.hang = null;
    return;
  }
  const o = {
    clamped: false,
    up: 0,
    roll: 0,
    side: 0,
    lift: 0,
    arm: 0,
    close: 0,
    reach: 0,
    unfold: 0,
    jaw: 0,
  };
  b.goal = null;
  b.intaking = false;
  const t = (b.engaged += 1 / 60);
  if (m.key === "heist") tower(t, b, o);
  else if (m.key === "reef") {
    // Settle the last few millimetres under the guides before loading.
    const d = b.dock,
      k = Math.min(1, 1 / Math.max(1, 13 - t * 60));
    b.x += (d.x - b.x) * k;
    b.y += (d.y - b.y) * k;
    b.a += wrap(d.a - b.a) * k;
    cageMotion(t, b, o);
  } else rungs(t, b, o);
  b.hang = o;
  b.lift = o.clamped ? o.lift : 0;
  b.action = o.phase;
  if (o.clamped && o.lift >= 1 && !b.end) {
    b.end = {
      heist: [5, 20, 35, 50],
      reef: [2, 6, 12],
      rebuilt: [0, 10, 20, 30],
    }[m.key][b.dock.seat];
    if (!o.settling) b.action = o.phase = "Hanging";
    if (!m.demo) m.award(b, b.end, "Climb");
  }
}
export function climbOrigin(b) {
  const h = b.hang,
    side = h?.side || 0;
  const f = h?.forward || 0;
  return [
    b.x - side * sin(b.a) + f * cos(b.a),
    b.y + side * cos(b.a) + f * sin(b.a),
    h?.up || 0,
  ];
}
export function lineUp(b, dt) {
  const d = b.dock,
    dx = d.x - b.x,
    dy = d.y - b.y;
  b.action = "Align to climb";
  b.requestX = dx * 3.6;
  b.requestY = dy * 3.6;
  b.requestYaw = wrap(d.a - b.a);
  if (d.cy != null && b.m.climb) {
    // Square the correct face first, then ease straight in. This keeps
    // the cage out of the swept bumper corner during the yaw correction.
    const gap = Math.min(
      0.24,
      Math.max(0, abs(dy) - 0.055, abs(b.requestYaw) * 0.24 - 0.03),
    );
    b.requestX = (dx + b.s * gap) * 3.6;
    b.action = "Align " + d.face + " · " + d.device;
  }
}
