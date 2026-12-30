import { robotSpec } from "./robots/index.mjs";
import { clamp, wrap } from "./math.mjs";
import { isSummit, requiredRPM } from "./summit-fire.mjs";
// Live SI version of the 120 Hz hopperRun contact model in the compacting study.
// Positions are in the moving chassis frame. Gravity, inertial loads, powered
// floor slip, wall/arm displacement and finite-size contact all change the pile.
import { initRotor, advanceRotor, ringLoad } from "./dye-rotor.mjs";
import { bedHeight } from "./machine.mjs";
import { reefHeight } from "./teams.mjs";
import { rackTilt, remyPath, rackAngle, remySafety } from "./meco.mjs";
import {
  set6328,
  handleManta,
  rotateHood,
  darwinFront,
  maxSlam,
  minSlam,
  darwinPoints,
} from "./advantage.mjs";
import { cadPaths, rigData } from "./paths.mjs";
import DF from "../dumper-f3/motion.js";
import { f3 } from "./dumper-f3.mjs";
import { liveF3, moveF3, f3Setpoint } from "./dumper-live.mjs";
const { abs, min, max, hypot, cos, sin, PI } = Math;
const { pivot, parts, wall } = rigData.compactor;
const [px, , pz] = pivot,
  D = 0.150114,
  R = D / 2,
  dt = 1 / 120;
const approach = (a, b, d) => a + clamp(b - a, -d, d);
const wheel = parts.primer,
  lip = parts.feed_lip;
const lx = lip.at[0],
  lz = lip.at[2],
  lipR = R + lip.size[0] / 2 - 0.0081;
const nip = R + wheel.size[0] / 2,
  entry = wheel.at[0] + Math.sqrt(nip ** 2 - (0.27584 - wheel.at[2]) ** 2);
const arm = [
  "pickup",
  "crash_beam",
  "kicker",
  "ground",
  "guard",
  "stripper",
  "stripper_upper",
  "apron",
].map((k) => parts[k]);
export const isDumper = (b) => (b.m.mechanism || b.m.id) === "dumper";
export const isTrench = (x, y) => abs(abs(x) - 3.645) < 0.66 && abs(y) > 2.735;
export const laneY = (i) => (i - 1.5) * 0.153162;
export const desiredWall = (angle) => {
  const k = clamp((angle * 90) / PI, 0, 54),
    j = min(53, Math.floor(k));
  return wall[j] + (wall[j + 1] - wall[j]) * (k - j);
};
export function setup(b) {
  const spec = robotSpec(b.m);
  set6328(b);
  b.remy = (b.m.mechanism || b.m.id) === "remy";
  b.note = (b.m.mechanism || b.m.id) === "note";
  b.f3 = isDumper(b);
  if (b.f3) b.rearBelt = b.primer = 0;
  if (b.remy || b.f3) b.hoodAngle = b.hoodTarget = 0;
  b.teamFuel = b.m.teamModel?.year === 2026 ? b.m.teamModel : null;
  b.chop = (b.m.mechanism || b.m.id) === "chopshop";
  b.turret = !!spec.turret;
  b.turretYaw = 0;
  if (b.chop) {
    b.hoodAngle = b.hoodTarget = 0.56;
    b.panelExtension = b.panelRoll = b.upfeed = 0;
  }
  if (b.teamFuel) b.hoodAngle = b.hoodTarget = 0.18;
  const dumper = b.f3 || b.darwin || b.remy || !!b.teamFuel;
  Object.assign(b, {
    dumper,
    deploy: 0,
    spin: 0,
    rotor: 0,
    roller: 0,
    belt: 0,
    rpm: 0,
    goalRpm: 0,
    wantFire: null,
    spinHold: 0,
    transit: false,
  });
  if (dumper)
    b.hopper = {
      angle: b.remy ? 0 : b.darwin || b.teamFuel ? maxSlam : f3.fold,
      front: b.teamFuel
        ? 0.33
        : b.remy
          ? 0.33
          : b.darwin
            ? darwinFront(maxSlam)
            : f3.stow,
      crown: b.f3 ? f3.rim : 0.55,
      pressure: 0,
      locks: [0, 0, 0, 0],
      candidates: [],
      intake: [],
      rowTime: 0,
      peak: 0,
      relief: 0,
      stall: 0,
      bursts: 0,
      widest: 0,
      highest: 0,
      lastVx: 0,
      lastVy: 0,
      lastW: 0,
    };
  if (b.f3) b.hopper.hopperFirst = false;
  if (b.teamFuel?.id === "cyclone") b.hopper.dye = initRotor();
}
export function newFuel(b, c, preload, from) {
  // Start with two rows on the roller floor inside the retracted carriage.
  const n = b.cargo.length,
    side = from?.[1] || 0;
  const xyz =
    b.remy && preload
      ? [n < 4 ? -0.106 : 0.049, laneY(n % 4) * 0.98, n < 4 ? 0.25 : 0.272]
      : (b.darwin || b.teamFuel) && preload
        ? [n < 4 ? -0.113 : 0.04, laneY(n % 4) * 0.983, n < 4 ? 0.276 : 0.294]
        : preload
          ? [n < 4 ? -0.034 : 0.118, laneY(n % 4), n < 4 ? 0.28 : 0.304]
          : from || [0.645, side, R];
  const [x, y, z] = xyz;
  c.ball = { x, y, z, vx: 0, vy: 0, vz: 0 };
  if (!b.animated && b.hopper.dye && preload && n < 8) ringLoad(b, c, n);
  if (!preload) c.pick = { start: xyz, t: 0, y: clamp(side, -0.264, 0.264) };
}
export function fuelPos(c) {
  const { x, y, z } = c.ball;
  return [x, y, z];
}
export function room(b) {
  if (b.mode === "panel" && b.m.extra === "hybrid") return b.chop ? 1 : 2;
  if (b.panelReserve) return 3;
  if (!b.dumper) return b.m.cap;
  if (b.transit) return b.teamFuel?.trench || 20;
  return b.m.cap;
}
function constraints(alpha) {
  const S = sin(alpha),
    C = cos(alpha);
  return arm.map((p) => {
    let x = p.at[0] - px,
      z = p.at[2] - pz,
      t = alpha - p.angle;
    if (p === parts.ground || p === parts.guard) {
      const { x: u, z: v } = DF.shoe,
        a = DF.linkage(alpha).toe,
        xx = p.at[0] - u * 0.0254,
        zz = p.at[2] - v * 0.0254;
      x = u * 0.0254 - px + cos(a) * xx - sin(a) * zz;
      z = v * 0.0254 - pz + sin(a) * xx + cos(a) * zz;
      t += a;
    }
    return {
      x: px + C * x - S * z,
      z: pz + S * x + C * z,
      c: cos(t),
      s: sin(t),
      r: R + (p.cylinder ? p.size[0] / 2 : 0),
      w: p.cylinder ? 0 : p.size[0] / 2,
      h: p.size[2] / 2,
      live:
        p === parts.pickup
          ? 1
          : p === parts.kicker || p === parts.ground
            ? -1
            : 0,
    };
  });
}
// Beyond the first driven roller the ball rests on the moving apron.
const floor = (x) =>
  x > 0.298 ? 0.275 : 0.29972 + 0.168 * (clamp(x, -0.0254, 0.254) - 0.11684);
const inbound = darwinPoints(0, 0),
  rackPath = remyPath(0, 0);
function advancePick(c, b, elapsed) {
  const q = c.pick,
    path = b.teamFuel
      ? b.teamFuel.guide
      : b.remy
        ? rackPath
        : b.darwin
          ? inbound
          : cadPaths.dumper[0];
  q.t += elapsed;
  const v = min(
      7,
      (q.t /
        (b.f3 ? f3.transfer : b.teamFuel?.assembly.travel * 0.57 || 0.239)) *
        7,
    ),
    i = Math.floor(v),
    u = v - i,
    a = i === 0 ? q.start : path[i],
    z = path[i + 1];
  c.ball.x = a[0] + u * (z[0] - a[0]);
  c.ball.y = q.y;
  c.ball.z = a[2] + u * (z[2] - a[2]);
  if (v >= 7) {
    c.pick = null;
    const handoff = rigData.compactor.handoff.v;
    c.ball.vx = b.f3 ? handoff[0] : -0.7;
    c.ball.vz = b.f3 ? handoff[2] : 0.28;
  }
}
// Timed transfer through the real intake path, then a stable row layout.
// No rotor, spring, pile or contact solve. A release still consumes
// individual cargo through advanceCargo and each lane's cooldown.
function animateHopper(b, free, enabled, dt) {
  const h = b.hopper;
  const lanes = b.turret ? 1 : b.teamFuel?.style === "twin" ? 2 :
    b.teamFuel?.id === "omega26" ? 3 : 4;
  h.candidates = [];
  for (let i = 0; i < 4; i++) h.locks[i] -= dt;
  const rows = max(2, Math.floor((h.front + 0.134) / D));
  for (let i = 0; i < free.length; i++) {
    const c = free[i], a = c.ball;
    const row = Math.floor(i / 4), depth = row % rows;
    const y = i < lanes && lanes < 4
      ? (i - (lanes - 1) / 2) * 0.193
      : laneY(i % 4);
    const x = (b.f3 ? -0.034 : -0.106) + D * depth;
    const z = min(h.crown - R, 0.278 + 0.02 * depth +
      Math.floor(row / rows) * 0.131);
    a.x = approach(a.x, x, dt * 2.3);
    a.y = approach(a.y, y, dt * 1.8);
    a.z = approach(a.z, z, dt * 1.7);
    if (i < lanes && h.locks[i] <= 0 && abs(a.x - x) < 0.03) {
      c.lane = i;
      h.candidates.push(c);
    }
  }
  h.rowTime = enabled && h.candidates.length ? h.rowTime + dt : 0;
  h.highest = max(h.highest, h.crown);
}
function substep(b, ax, ay, angular, dt) {
  const ma = b.darwin || b.remy || b.teamFuel,
    base = b.teamFuel
      ? (x) => bedHeight(b.teamFuel.assembly, x)
      : b.remy
        ? (x) => 0.25 + 0.151 * clamp(x + 0.106, 0, 0.421)
        : ma
          ? (x) => 0.273 + 0.115 * clamp(x + 0.111, 0, 0.413)
          : floor;
  const h = b.hopper,
    loading = b.intaking && !b.fold,
    run = b.wantFire || b.feeding || b.spinHold > 0.06;
  const free = [],
    enabled = run && b.spin > 0.55;
  const staged = h.dye && !b.animated ? advanceRotor(b, dt, run) : null;
  for (let c of b.cargo) {
    if (c.passing || c.station != null || c.radial != null) continue;
    if (c.pick) {
      advancePick(c, b, dt);
      continue;
    }
    free.push(c);
  }
  // Arm and carriage use the measured 2-degree CAD stroke, including the initial dwell.

  const occupied = b.cargo.some((c) => c.pick);
  const top = ma ? maxSlam : f3.fold,
    low = ma ? minSlam : 0;
  if (b.remy) {
    const stow = b.load > 14 ? remySafety : 0;
    const ext =
      loading || occupied
        ? 0.3
        : max(stow, clamp((b.load - 13) / 17, 0, 1) * 0.3);
    h.angle = approach(h.angle, ext, (ext > h.angle ? 0.84 : 0.54) * dt);
    b.deploy = h.angle / 0.3;
    h.front = 0.33 + h.angle * cos(rackTilt);
  } else if (b.f3) {
    // Approximate the first wall press and return with a rate-limited slide.
    // Hold the arm down during the press. Bridge brief gaps between shots.
    if (!b.load || b.transit || !(b.wantFire || b.feeding || b.spinHold > 0))
      h.bulk = false;
    else if (b.load >= 40 && (b.wantFire || b.feeding)) h.bulk = true;
    if (
      b.load &&
      !b.transit &&
      h.hopperFirst !== false &&
      (b.wantFire || b.feeding)
    ) {
      h.pressHold = 0.25;
      h.pressStage ??= 1;
    } else if (
      !b.load ||
      b.transit ||
      h.hopperFirst === false ||
      (h.pressHold = (h.pressHold || 0) - dt) <= 0
    ) {
      h.pressStage = null;
      h.pressHold = 0;
    }
    const pressing = h.pressStage === 1 || h.pressStage === 2;
    let goal =
      pressing || loading || occupied
        ? 0
        : top * (1 - clamp((b.load - 12) / (f3.capacity - 12), 0, 1));
    if (h.relief > 0) {
      goal = max(0, h.angle - 0.24);
      h.relief -= dt;
    }
    const effort = 1 / (1 + min(14, h.pressure) * 0.53);
    h.angle = approach(
      h.angle,
      goal,
      dt * (goal < h.angle ? f3.open : f3.close * effort),
    );
    const wallGoal =
      pressing && h.angle < 0.027
        ? h.pressStage === 1
          ? h.bulk
            ? 17.5 * 0.0254
            : f3.stow
          : f3.deploy
        : desiredWall(h.angle);
    h.front = approach(h.front, wallGoal, dt * 0.6858);
    if (pressing && h.angle < 0.027 && h.front === wallGoal) h.pressStage++;
    b.deploy = 1 - h.angle / top;
  } else {
    const old = h.angle,
      oldFront = h.front,
      { pack } = robotSpec(b.m);
    let effort = 1 / (1 + min(14, h.pressure) * 0.53);
    const goal = clamp(
      loading || occupied
        ? low
        : top - (top - low) * clamp((b.load - pack[0]) / pack[1], 0, 1),
      low,
      top,
    );
    h.angle = approach(
      h.angle,
      goal,
      dt *
        (goal < old
          ? b.teamFuel
            ? (top - low) / b.teamFuel.assembly.travel
            : 3.39
          : 1.833 * effort),
    );
    const wallX = b.teamFuel
      ? (a) => 0.332 + (0.297 * (top - a)) / (top - low)
      : darwinFront;
    h.front = wallX(h.angle);
    if (h.front < oldFront - 0.56 * dt) {
      // Never pull the slide faster than the return mechanism can follow.
      h.angle = old + ((h.angle - old) * 0.56 * dt) / (oldFront - h.front);
      h.front = wallX(h.angle);
    }
    b.deploy = clamp((top - h.angle) / (top - low), 0, 1);
  }
  // The hard shell is driven by the lift, not deformed by individual balls.
  const high = b.teamFuel?.id === "ripcurrent";
  const { net } = robotSpec(b.m),
    { rim, stroke } = net,
    rigid = !!net.lid;
  if (rigid) {
    const requested = b.transit
      ? net.lid
      : net.lid + net.rise * clamp((b.load - 16) / 47, 0, 1);
    h.crown = approach(
      h.crown,
      requested,
      (requested > h.crown ? 0.96 : 0.69) * dt,
    );
  }
  // Tensioned covers have finite travel. Do not use the highest ball
  // to raise the lid that constrains it on the following solver step.
  const fill = clamp((b.load - 13) / max(1, b.m.cap - 13), 0, 1);
  const cover = b.transit
    ? b.f3
      ? rim
      : min(0.55, rim + 0.011)
    : rim + stroke * fill * (2 - fill);
  if (!rigid)
    h.crown = approach(h.crown, cover, dt * (cover > h.crown ? 0.4 : 0.55));
  if (b.animated) return animateHopper(b, free, enabled, dt);
  const obs = ma ? [] : constraints(h.angle),
    hem = h.front - 0.0023 - R;
  const limit = rigid ? h.crown - 0.026 : h.crown;
  const corner = b.teamFuel?.assembly.pivotY;
  let load = 0,
    overlap = 0;
  const belt = enabled ? b.teamFuel?.rate || 1.39 : loading ? 0.96 : 0.06;
  for (const c of free) {
    const f = c.ball;
    f.ox = f.x;
    f.oy = f.y;
    f.oz = f.z;
    if (f.z < base(f.x) + 0.013 && (!b.f3 || f.x <= 0.298)) {
      // Two passive supports bridge the rear bank to the powered primer.
      // A ball stranded ahead of the first bank needs the moving arm/wall.
      const drive = h.bulk ? f3.bulk : f3;
      const speed = b.f3
        ? !enabled && !loading
          ? 0
          : f.x < entry + 0.015
            ? drive.primer * 0.028575 * 0.76
            : (f.x < 0.12 ? drive.bank2 : drive.bank1) * 0.015875 * 0.47
        : f.x < 0.13
          ? belt * 1.47
          : belt;
      if (b.teamFuel && enabled && !b.turret) {
        // Roller traction follows the tangent of the inclined bed.
        f.vz += (-speed * b.teamFuel.assembly.slope - f.vz) * 0.4;
      }
      f.vx += (-speed - f.vx) * (f.x < 0.338 ? 0.4 : 0.17);
      f.vy *= 0.87;
      if (b.turret && enabled && f.x < 0.163)
        f.vy += clamp((corner - f.y) * 4, -0.41, 0.41);
    }
    f.vx +=
      dt * (-ax + angular * f.y + b.omega * b.omega * f.x + 2 * b.omega * f.vy);
    f.vy +=
      dt * (-ay - angular * f.x + b.omega * b.omega * f.y - 2 * b.omega * f.vx);
    if (b.ride) {
      // Effective gravity in the hopper vanishes in flight. On touchdown
      // the floor accelerates upward into the retained Fuel.
      const r = b.ride,
        g = 9.81 * min(6, r.load);
      f.vx += dt * g * sin(r.pitch);
      f.vy -= dt * g * sin(r.roll);
      f.vz -= dt * g * cos(r.pitch) * cos(r.roll);
    } else f.vz -= 9.81 * dt;
    f.x += dt * f.vx;
    f.y += dt * f.vy;
    f.z += dt * f.vz;
  }
  // Position-based compliant sphere contacts. Solve both sides of every pair.
  for (let pass = 0; pass < 5; pass++) {
    for (let i = 0; i < free.length; i++) {
      const a = free[i].ball;
      for (let j = i + 1; j < free.length; j++) {
        const v = free[j].ball,
          dx = v.x - a.x;
        if (abs(dx) > D) continue;
        let dy = v.y - a.y,
          dz = v.z - a.z,
          d2 = dx * dx + dy * dy + dz * dz;
        if (d2 >= D * D) continue;
        if (d2 < 1e-12) {
          v.y += 0.0001;
          continue;
        }
        const d = Math.sqrt(d2),
          k = (D / d - 1) * 0.446;
        if (pass === 4) overlap = max(overlap, D - d);
        a.x -= dx * k;
        a.y -= dy * k;
        a.z -= dz * k;
        v.x += dx * k;
        v.y += dy * k;
        v.z += dz * k;
      }
    }
    for (const c of free) {
      const a = c.ball;
      if (a.x > 0.176)
        for (const o of obs) {
          let x = a.x - o.x,
            z = a.z - o.z;
          if (o.w) {
            const u = clamp(x * o.c + z * o.s, -o.w, o.w),
              v = clamp(z * o.c - x * o.s, -o.h, o.h);
            x -= u * o.c - v * o.s;
            z -= u * o.s + v * o.c;
          }
          const d2 = x * x + z * z;
          if (d2 >= o.r * o.r || d2 < 1e-10) continue;
          let d = Math.sqrt(d2),
            pen = o.r - d,
            nx = x / d,
            nz = z / d;
          if (!pass) load += pen;
          if (o.live && nz > 0 && b.intaking) {
            const k = o.live * min(dt * 2.2, pen * 0.86);
            a.x -= nz * k;
            a.z += nx * k;
          }
          a.x += nx * pen;
          a.z += nz * pen;
        }
      if (a.x > hem && !pass) load += a.x - hem;
      if (h.dye) {
        // Allow the upper pile around the round tower. Leave clearance
        // for the ring, the rotating hook and the underside of the head.
        const dx = a.x - b.teamFuel.x,
          r = hypot(dx, a.y),
          radius = a.z > 0.342 ? 0.247 : 0.152;
        if (r < radius) {
          a.x = b.teamFuel.x + radius * (r ? dx / r : 1);
          a.y *= radius / (r || 1);
        }
        if (
          r < 0.31 &&
          a.z < 0.382 &&
          b.cargo.some(
            (c) =>
              c.station != null &&
              hypot(c.ball.x - a.x, c.ball.y - a.y) < 0.115,
          )
        )
          a.z = 0.382;
      } else if (ma) {
        // Hopper back wall and the lower face of the 63.5 mm back roller.
        if (a.z > 0.423)
          a.x = max(
            a.x,
            0.023 + R - (high ? clamp((a.z - 0.496) * 1.5, 0, 0.271) : 0),
          );
        const dx = a.x + 0.079,
          dz = a.z - (b.remy ? 0.343 : 0.357),
          r = hypot(dx, dz);
        // Powered nip compresses the foam between the 40 mm bed and
        // the 64 mm back roller. Above the throat the back roller is solid.
        if (
          r < 0.104 &&
          r > 0.00001 &&
          a.z >
            (b.teamFuel && enabled ? base(a.x) + 0.032 : enabled ? 0.302 : 0.28)
        ) {
          a.x += dx * (0.104 / r - 1);
          a.z += dz * (0.104 / r - 1);
        }
      } else if (a.x < lx + lipR) {
        const x = a.x - lx,
          z = a.z - lz;
        if (z >= 0) a.x = lx + lipR;
        else if (x > 0 && x * x + z * z < lipR * lipR) {
          let r = lipR / hypot(x, z);
          a.x = lx + x * r;
          a.z = lz + z * r;
        } else if (x <= 0) a.z = min(a.z, lz - lipR);
      }
      if (high && a.z > 0.394) {
        // The pile can wrap around the turret but never occupy its bore.
        const dx = a.x - b.teamFuel.x,
          r = hypot(dx, a.y);
        if (r < 0.249) {
          a.x = b.teamFuel.x + (0.249 * dx) / (r || 1);
          a.y *= 0.249 / (r || 1);
        }
      }
      const half = h.dye
        ? 0.302
        : high
          ? 0.258
          : ma
            ? 0.228
            : (a.x < 0.23368 ? 13.7975 : 13.96625) * 0.0254 - R;
      a.x = clamp(
        a.x,
        h.dye
          ? -0.296
          : b.remy
            ? -0.106
            : high && a.z > 0.394
              ? -0.173
              : ma
                ? -0.113
                : entry,
        hem,
      );
      a.y = clamp(a.y, -half, half);
      // Constrain the crown near its tied edges and under the sloped nose.
      const end = net.nose ?? rim;
      const bevel = max(0, 1 - (h.front - a.x) / 0.12);
      // At full crown the cross cords turn down by 1.9 in at the side
      // seams. Resolve the sphere against the sloped surface, not a flat lid.
      const sideSlope =
        (1.9 / 1.506614) * clamp((limit - rim) / f3.stroke, 0, 1);
      const binding = b.f3
        ? max(
            0,
            (abs(a.y) - 11.06 * 0.0254) * sideSlope +
              R * (hypot(1, sideSlope) - 1),
          )
        : rigid
          ? 0
          : max(0, limit - rim) * max(0, (abs(a.y) - 0.196) * 7);
      const roof = rigid
        ? limit - max(0, limit - 0.54) * clamp((a.x - 0.241) / 0.174, 0, 1)
        : limit - binding - (rim - end) * bevel;
      a.z = clamp(a.z, base(a.x), roof - R);
    }
  }
  let candidates = ma ? [] : [null, null, null, null];
  for (const c of free) {
    const a = c.ball;
    const airborne = b.f3 && a.z > base(a.x) + 0.013;
    a.vx = clamp(((a.x - a.ox) / dt) * (airborne ? 0.998 : 0.895), -2.53, 1.41);
    a.vy = clamp(((a.y - a.oy) / dt) * 0.855, -1.75, 1.75);
    a.vz = clamp(((a.z - a.oz) / dt) * (airborne ? 0.998 : 0.932), -3.8, 1.61);

    const j = clamp(Math.round(a.y / 0.153162 + 1.5), 0, 3);
    if (ma) {
      if (a.x < -0.089 && a.z < (b.remy ? 0.28 : 0.299)) candidates.push(c);
    } else if (
      h.locks[j] <= 0 &&
      hypot(a.x - wheel.at[0], a.z - wheel.at[2]) <= nip + 0.011 &&
      abs(a.y - laneY(j)) < 0.084
    ) {
      const old = candidates[j];
      if (!old || old.ball.x > a.x) {
        c.lane = j;
        candidates[j] = c;
      }
    }
  }
  h.candidates = candidates.filter(Boolean);
  if (ma) {
    const span = [];
    // A continuous drum has no lane walls. Admit adjacent pieces by
    // contact separation, keeping the exact lateral coordinate to release.
    h.candidates = h.candidates
      .sort((a, b) => a.ball.x - b.ball.x)
      .filter((c) => {
        if (span.some((y) => abs(y - c.ball.y) < 0.144)) return false;
        c.lane = span.length;
        span.push(c.ball.y);
        return true;
      });
  }
  if (b.teamFuel?.id === "omega26") {
    // Three segmented feeders, each able to admit one sphere per burst.
    const feeds = new Set();
    h.candidates = h.candidates.filter((c) => {
      const j = Math.round(c.ball.y / 0.193);
      if (feeds.has(j)) return false;
      feeds.add(j);
      return true;
    });
  }
  if (staged) h.candidates = staged;
  else if (b.turret)
    h.candidates = h.candidates
      .sort((a, b) => abs(a.ball.y - corner) - abs(b.ball.y - corner))
      .slice(0, 1);
  if (b.teamFuel?.style === "twin")
    h.candidates = [-1, 1]
      .map((sign) =>
        h.candidates.find((c) => (c.ball.y >= 0 ? 1 : -1) === sign),
      )
      .filter(Boolean);
  for (let i = 0; i < 4; i++) h.locks[i] -= dt;

  h.highest = max(h.highest, h.crown);
  h.pressure += (max(0, overlap - 0.004) * 150 + load * 25 - h.pressure) * 0.28;
  h.peak = max(h.peak, h.pressure);
  h.rowTime = enabled && h.candidates.length ? h.rowTime + dt : 0;
  h.stall =
    enabled && free.length && !h.candidates.length && !b.feeding
      ? h.stall + dt
      : 0;
  if (h.stall > 0.37 && (!b.f3 || h.angle > f3.fold - 0.02 || h.pressure > 1)) {
    h.relief = 0.118;
    h.stall = 0;
  }
}
export function moveSystems(b, m) {
  const h = b.hopper,
    sec = 1 / 60;
  let frame;
  const manual =
    b.live &&
    b.manualHeight &&
    !b.intaking &&
    !b.goal &&
    !b.engaged &&
    !b.acquire;
  if (
    b.acquire &&
    (b.acquire.age += sec) >= (b.m.teamModel?.assembly?.handoff || 0.34)
  )
    b.acquire = null;
  if (b.manta) handleManta(b);
  else if (b.m.game === "reef") {
    const z =
      b.goal && b.type === "coral" && b.set === 1
        ? 0.605
        : b.placing
          ? b.placing.z
          : manual
            ? reefHeight(b)
            : (b.reefPickup?.p.z ??
              (b.goal && b.load && !b.acquire
                ? b.type === "coral"
                  ? reefHeight(b)
                  : b.goal.processor
                    ? 0.53
                    : 1.81
                : 0.6));
    b.elevator = approach(
      b.elevator ?? 0.49,
      Math.max(0.38, z - 0.11),
      sec * (b.m.teamModel?.rate || 1.83),
    );
  }
  if (h) {
    const near = abs(abs(b.x) - 3.645);
    b.transit =
      near < 1.36 && abs(b.y) > 2.77 && b.load <= (b.teamFuel?.trench || 20);
    const dx = (b.vx - h.lastVx) * 60,
      dy = (b.vy - h.lastVy) * 60;
    const ax = clamp(dx * cos(b.a) + dy * sin(b.a), -12, 12),
      ay = clamp(dy * cos(b.a) - dx * sin(b.a), -12, 12);
    const alpha = clamp((b.omega - h.lastW) * 60, -32, 32);
    if (liveF3(b)) frame = [ax, ay, alpha];
    else if (b.animated) substep(b, 0, 0, 0, sec);
    else for (let j = 0; j < 2; j++) substep(b, ax, ay, alpha, dt);
    h.lastVx = b.vx;
    h.lastVy = b.vy;
    h.lastW = b.omega;
  } else if (!b.manta) {
    const extended =
      !(b.chop && b.mode === "panel") &&
      !b.fold &&
      ((b.intaking && !b.reefPickup) ||
        b.acquire?.point[2] < 0.2 ||
        b.cargo.some((c) => c.from && c.s < 0.46));
    b.deploy = approach(
      b.deploy,
      extended ? 1 : 0,
      sec / (b.m.teamModel?.assembly?.travel || 0.4065),
    );
  }
  const { wristRate } = robotSpec(b.m);
  if (wristRate) {
    const op = b.m.id === "op25",
      cradle = (82 * Math.PI) / 180;
    let angle = b.placing
      ? -0.47
      : b.acquire
        ? 0.32
        : b.type === "algae" && b.goal?.net
          ? -0.91
          : -0.15;
    if (op) {
      const algae = b.type === "algae";
      // Positive match pitch points down. A ground algae touches at 8.125 inches.
      const pickup = Math.asin(
        (24.766 - 8.125) /
          (18.2565 + Math.sqrt(9.625 ** 2 - 3.4523 ** 2) + 0.4),
      );
      if (algae)
        angle =
          b.goal?.net || b.charging || b.feeding
            ? -0.91
            : b.goal?.processor
              ? 0.145
              : b.load
                ? -Math.PI / 2
                : b.intaking || b.reefPickup
                  ? pickup
                  : cradle;
      else
        angle = b.acquire
          ? cradle
          : b.placing || b.goal || manual
            ? b.set === 4
              ? -Math.PI / 4
              : b.set === 1
                ? 0.06
                : 0
            : cradle;
      const direction =
        b.placing || b.feeding
          ? -1
          : b.acquire || (algae && b.intaking)
            ? 1
            : algae && b.load
              ? 0.12
              : 0;
      b.gripSpin = (b.gripSpin || 0) + direction * 30 * sec;
    }
    b.wristAngle = approach(
      b.wristAngle ?? (op ? cradle : -0.15),
      angle,
      sec * wristRate,
    );
  }
  if (b.chop) {
    // Panel jaws and bubble transfer have independent shafts. Finish drawing in
    // the last bubble even when a full magazine cancels the intake request.
    const panel = b.mode === "panel",
      taking = panel && b.intaking && !b.load && !b.hang;
    b.panelExtension = approach(b.panelExtension, taking ? 1 : 0, sec / 0.38);
    if (taking || b.pickup || b.placing)
      b.panelRoll += ((b.placing ? -1 : 1) * sec * 1.28) / 0.031;
    if (
      !panel &&
      !b.hang &&
      (b.intaking || b.feeding || b.cargo.some((c) => c.blend < 1))
    ) {
      b.upfeed += (sec * (b.feeding ? 2.62 : 1.26)) / 0.031;
      if (!b.intaking && b.deploy > 0.2) b.roller += (6.7056 * sec) / 0.044;
    }
  }
  if (b.hang) b.deploy = b.hang.arm;
  const target = b.wantFire || b.feeding?.p || b.goal;
  if (b.f3) {
    b.hoodTarget = target?.ferry || b.feeding?.feed ? f3.pass : 0;
    b.hoodAngle = approach(b.hoodAngle, b.hoodTarget, 1.1 * sec);
  }
  if (b.darwin || b.teamFuel) rotateHood(b, target);
  if (b.turret && (!b.feeding || b.type === "fuel")) {
    const fire = target?.z != null && b.type !== "panel";
    if (b.chop) {
      b.hoodTarget = fire
        ? clamp(
            0.37 + 0.067 * hypot(target.x - b.x, target.y - b.y),
            0.47,
            0.91,
          )
        : 0.56;
      b.hoodAngle = approach(b.hoodAngle, b.hoodTarget, 2.22 * sec);
    }
    const diff = fire ? m.physics.heading(b, target) - b.a : -b.turretYaw;
    const limit = (robotSpec(b.m).turret * PI) / 180;
    let goal = fire ? b.turretYaw + wrap(diff) : 0;
    if (goal > limit) goal -= 2 * PI;
    if (goal < -limit) goal += 2 * PI;
    const before = b.turretYaw;
    b.turretYaw = approach(before, goal, 7 * sec);
    b.turretRate = (b.turretYaw - before) / sec;
  }
  if (b.remy) rackAngle(b, target);
  if (b.m.game === "reef") {
    b.bargeLift =
      b.type === "algae" ? clamp(((b.elevator ?? 0.49) - 0.5) / 1.2, 0, 1) : 0;
    b.launchReady = !!(
      b.load &&
      target?.net &&
      !b.acquire &&
      b.cool <= 0 &&
      b.spin > 0.977 &&
      b.spin < 1.045 &&
      (b.ma
        ? b.ma.ready
        : b.bargeLift > 0.996 && abs(b.wristAngle + 0.91) < 0.025)
    );
  }
  const spinning =
    b.load &&
    ["bubble", "fuel", "algae"].includes(b.type) &&
    target &&
    !target.processor &&
    target.z != null;
  if (spinning) {
    b.spinHold = 0.24;
    // A driver gets a repeatable preset. Neither distance nor robot
    // velocity is compensated on manual barge launches.
    const plan =
      b.live && target.net
        ? { speed: m.physics.bargeSpeed(b) }
        : m.physics.solution(b, target);
    if (isSummit(b)) b.summitArmed = plan.armed || [];
    const v = clamp(plan.speed, 2.4, 14);
    b.goalRpm = b.f3
      ? v / f3.metresPerRpm
      : isSummit(b)
        ? requiredRPM(v, plan.count || 1)
        : (v * 60) /
          (2 *
            PI *
            (b.teamFuel?.assembly.flywheel ||
              (b.dumper || b.note
                ? 0.0508
                : b.type === "bubble"
                  ? 0.0381
                  : 0.066)) *
            0.84);
    if (frame) b.goalRpm = f3Setpoint(v);
  } else b.spinHold -= sec;
  if (isSummit(b)) {
    if (!spinning) b.summitArmed = [];
    const row = b.feeding?.summitRow;
    b.gates ??= [0, 0];
    b.inletGate = approach(b.inletGate || 0, b.intaking ? 1 : 0, sec / 0.22);
    for (let lane = 0; lane < 2; lane++) {
      const open =
        row?.some((c) => c.lane === lane) ||
        (target && b.summitArmed?.includes(lane));
      b.gates[lane] = approach(b.gates[lane], open ? 1 : 0, sec / 0.18);
    }
  }
  if (b.spinHold <= 0) b.goalRpm = 0;
  if (frame) {
    moveF3(b, m, ...frame);
    b.wantFire = null;
    return;
  }
  b.rpm = b.f3
    ? b.goalRpm + (b.rpm - b.goalRpm) * Math.exp(-sec / f3.recovery)
    : approach(b.rpm, b.goalRpm, (b.rpm > b.goalRpm ? 3700 : 5080) * sec);
  b.spin = b.goalRpm ? b.rpm / b.goalRpm : 0;
  b.rotor += ((b.rpm * PI) / 30) * sec;
  if (b.f3) {
    if ((b.intaking || b.cargo.some((c) => c.pick)) && b.deploy > 0.2)
      b.roller += f3.pickup * sec;
    if (b.intaking || b.feeding || (b.spinHold > 0 && b.spin > 0.55)) {
      const drive = b.hopper.bulk ? f3.bulk : f3;
      b.belt += drive.bank1 * sec;
      b.rearBelt += drive.bank2 * sec;
      b.primer += drive.primer * sec;
    }
  } else {
    if ((b.intaking || b.acquire) && b.deploy > 0.2)
      b.roller +=
        (robotSpec(b.m).pickupSpeed * sec) /
        (b.m.teamModel?.assembly?.radius || 0.044);
    if (b.chop) b.belt = b.upfeed;
    else if (b.intaking || b.feeding || b.wantFire || b.acquire || b.placing)
      b.belt += ((b.teamFuel?.rate || robotSpec(b.m).beltSpeed) * sec) / 0.036;
  }
  b.wantFire = null;
}
