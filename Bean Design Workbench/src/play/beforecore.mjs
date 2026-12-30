import { best, clamp, dist, wrap, yawQuat } from "./math.mjs";
import * as beforecore from "./fields/beforecore.mjs";
import { startPassive as start2910 } from "./mounted.mjs";
import { instance } from "./registry.mjs";
// The transfer can lose opposed contact on higher-speed arrivals. Limit
// the requested chassis speed, never the measured piece velocity or pose.
export const intakeSpeed2910 = 3.3;
// 7691 beforeCore. Origins, normals and tape from the supplied Onshape AP242 field.
// Full-size collisions, drivetrain forces and loose Seeds run in the shared Rapier world.
// CAD exit datums feed the ballistic model. Barn ascent uses the sampled track.
import { shareLanes, driverLane } from "./traffic.mjs";
import { Physics } from "./physics.mjs";
import { officials } from "./referee.mjs";
import { barnPose, climbDuration, seatedLocks } from "./bio-barn.mjs";
import { releaseSeed, stepShot, launcher } from "./bio-shot.mjs";
import {
  mouth,
  opening,
  rollerReach,
  pickTime,
  rail,
  seated,
  advanceSeed,
  seedPose,
  travel,
  moveMouth,
  movePitch,
  facing,
  pickupRoll,
  inThroat,
  feedRPM,
  advancePickup,
  feedStation,
  beamState,
  alignedSeed,
  sectionFits,
  rearMotion,
} from "./bio-pick.mjs";
import { diameter, liner } from "./bio-channel.mjs";
import { startPassive, passiveLimits } from "./passive.mjs";
const { abs, atan2, cos, hypot, min, max, sin, PI, sign } = Math;
const inch = 0.0254,
  dt = 1 / 60;
// Drive encoder feedback, in robot-forward m/s. Reduce the head setpoint
// from 2.10 to 1.95 m/s between 1.5 and 2.3 m/s approach. No Seed pose,
// angle or velocity is available to this controller. Latch the approach
// setting so only sensed head load triggers recovery on a fast pickup.
export function intakeTread2910(b) {
  const forward = b.vx * cos(b.a) + b.vy * sin(b.a);
  return 2.1 - 0.15 * clamp((forward - 1.5) / 0.8, 0, 1);
}
const headRadius = 0.02595,
  receiverRadius = 0.0242;
const zero = () => [0, 0],
  pair = (f) => [f(0), f(1)],
  xy = (x, y) => ({ x, y }),
  dir = (a) => xy(cos(a), sin(a));
const shifted = (p, a, r) => xy(p.x + r * cos(a), p.y + r * sin(a));
const sx = (team) => (team ? 1 : -1);
import field from "./bio-layout.json" with { type: "json" };
const startX = Math.abs(field.lines[0].polyline[0][0]) * 0.001,
  stepX = Math.abs(field.lines[0].polyline[2][0]) * 0.001,
  elbowY = field.lines[0].polyline[1][1] * 0.001;
const barn = (s) => field.barns[+(s > 0)];
const toe = (s) => abs(barn(s).toeCenter[0]) * 0.001,
  offset = (s) => barn(s).toeCenter[1] * 0.001;
const position = ([x, y, z = 0]) => ({
  x: x * 0.001,
  y: y * 0.001,
  z: z * 0.001,
});
const ports = field.silos.flatMap((d) =>
  d.ports.map((p) => ({
    ...position(p.center),
    normal: atan2(d.inward[1], d.inward[0]),
    side: sign(p.center[1]),
    team: +(p.alliance === "blue"),
    exitX: p.exit[0] * 0.001,
    hinge: position(p.hinge),
    axis: p.axis,
    openDegrees: p.openDegrees,
  })),
);
const doors = field.doors.map((d, id) => {
  const team = +(d.alliance === "blue"),
    side = sign(d.center[1]),
    normal = atan2(d.inward[1], d.inward[0]);
  return {
    ...position(d.center),
    id,
    normal,
    team,
    side,
    holes: [...d.deposits]
      .reverse()
      .map((q) => ({ ...position(q), normal, team, side, door: true })),
  };
});
export const openings = ["Silo pair", "Split targets", "Door rush"];
export const bioLayout = { ports, doors, startX, toe };
// Choose a clear chassis footprint on a direct approach. Seed orientation
// does not enter this calculation. Only the autonomous driver uses it.
function approachAngle(b, p) {
  const bearing = atan2(p.y - b.y, p.x - b.x);
  const direct = abs(wrap(bearing - b.a)) < 0.004 ? b.a : bearing;
  for (const angle of [
    direct,
    bearing,
    bearing + 0.35,
    bearing - 0.35,
    bearing + 0.78,
    bearing - 0.78,
    bearing + PI / 2,
    bearing - PI / 2,
    bearing + PI,
  ]) {
    const { x, y } = shifted(p, angle, -passiveLimits.x),
      reach = b.hx * (abs(cos(angle)) + abs(sin(angle)));
    if (
      abs(y) + reach > field.halfExtents[1] * 0.001 ||
      abs(x) + reach > toe(sign(x))
    )
      continue;
    if (
      field.silos.some(
        (s) =>
          abs(x - 0.001 * s.center[0]) < reach + 0.0005 * s.size[0] &&
          abs(y - 0.001 * s.center[1]) < reach + 0.0005 * s.size[1],
      )
    )
      continue;
    return angle;
  }
}
// Aim from the physical exit of each mechanism, independent of the hinge.
const siloDistance = 84 * inch - seedPose(rail.silo, 1)[0],
  doorDistance = 6.5 * inch + seedPose(rail.door, 0)[0];
const crest = (b) => b.s * (toe(b.s) - barnPose(climbDuration).offset);
const aligned = (b) =>
  abs(b.y - b.dock.y) < 0.01 &&
  abs(b.x - b.dock.x) < 0.025 &&
  abs(wrap(b.a - b.dock.a)) < 0.0174 &&
  hypot(b.vx, b.vy) < 0.13;
const onBarn = (b) =>
  b.s * b.x >= toe(b.s) - 0.452 && abs(b.y - offset(b.s)) < 2;
export class BeforeCore {
  constructor(g, slots, library, seed, custom, selection, physics = true) {
    Object.assign(this, {
      g,
      field: beforecore,
      animated: !physics,
      key: "beforecore",
      seed,
      t: 0,
      ticks: 0,
      done: false,
      points: zero(),
      auto: zero(),
      events: [],
      pieces: [],
      flights: [],
      placed: [],
      next: 0,
      goals: ports.map((p) => ({
        ...p,
        count: 0,
        limit: 10 + Math.floor(this.rand() * 3),
        dumps: 0,
      })),
      bank: zero(),
      supply: [27, 27],
      returns: zero(),
      deposits: zero(),
      dumps: zero(),
      leave: zero(),
      pending: [],
      feedAt: doors.map(() => 1),
      imported: custom,
      obstacles: [...custom],
    });
    officials(this);
    const style = ["0", "1", "2"].includes(String(selection))
      ? Number(selection)
      : null;
    this.auton = {
      selection,
      styles: pair(() => style ?? Math.floor(this.rand() * 3)),
      errors: [],
      holds: [],
      contacts: 0,
    };
    this.bots = slots.map(({ id, role, level, driver }, i) => {
      const m = instance(library[id]),
        team = +(i >= 3),
        s = sx(team),
        lane = (i % 3) - 1,
        y = lane * 1.55,
        face = s === 1 ? PI : 0;
      const dock = {
        x: s * (toe(s) - 0.451),
        y: lane * 1.22 + offset(s),
        a: face,
      };
      let b = {
        animated: this.animated,
        i,
        m,
        team,
        s,
        lane,
        level,
        driver,
        role,
        x: s * startX,
        y,
        spawn: s * startX,
        stationY: y,
        dock,
        a: face,
        vx: 0,
        vy: 0,
        guard: null,
        pin: 0,
        cool: 0,
        wait: 0,
        action: "One preload",
        type: "seed",
        mode: "seed",
        speed: m.speed * [0.59, 0.74, 0.89, 1][level],
        load: 1,
        seedCenters: [rail.rear],
        seedSides: [0],
        seedYaws: [0],
        mouth: 0,
        deploy: 0,
        acquiring: null,
        leg: 0,
        grade: 0,
        gradeZ: 0,
        rpm: 0,
        flyRPM: 0,
        engaged: 0,
        lift: 0,
        scoreDoor: false,
        meters: 0,
        earned: 0,
        hits: 0,
        tries: 0,
        cycles: 0,
        end: 0,
        stuck: 0,
        autoTicks: 0,
        infractions: 0,
        plan: [],
        cargo: [],
      };
      b.plan.push({ x: b.x, y: b.y, cmd: "Preload" });
      const mode = this.auton.styles[b.team],
        dest = this.goal(
          b,
          (mode === 2 && b.lane !== 0) || (mode === 1 && b.lane === -b.s),
          false,
        );
      b.plan.push({ ...dest.p, cmd: "score" });
      if (custom.some((p) => dist(p, b) < p.r + 0.51))
        this.auton.errors.push("CAD obstacle at station " + (i + 1));
      return b;
    });
    // Derive contact faces from the same boxes as the rigid-body world.
    this.faces = [];
    for (const s of [-1, 1])
      this.fieldWalls(s, (x, y, z, w, d, h, a = 0) => {
        if (z - h / 2 < 0.16)
          this.faces.push({ x, y, c: cos(a), s: sin(a), u: w / 2, v: d / 2 });
      });
    this.physics = new Physics(this, custom);
  }
  rand() {
    this.seed = (Math.imul(1664525, this.seed) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }
  get disabled() {
    return (
      (this.ticks >= 900 && this.ticks < 1080) ||
      (this.ticks >= 9180 && !this.done)
    );
  }
  get remainingDelay() {
    return this.ticks < 1080 ? 18 - this.ticks / 60 : 156 - this.ticks / 60;
  }
  get left() {
    return max(0, this.g.time - this.t);
  }
  get phase() {
    return this.done
      ? "Final"
      : this.ticks >= 9180
        ? "Settle"
        : this.disabled
          ? "Disabled"
          : this.t < 15
            ? "Auto"
            : this.left <= 20
              ? "Endgame"
              : "Teleop";
  }
  active() {
    return true;
  }
  control() {
    return 0;
  }
  total(t) {
    return this.points[t] + this.foulPoints[t];
  }
  log(b, text, n = 0) {
    this.events.unshift({ i: b.i, t: this.t, text, n });
    if (this.events.length > 180) this.events.pop();
  }
  award(b, text, n) {
    b.earned += n;
    this.points[b.team] += n;
    this.log(b, text, n);
  }
  dispose() {
    this.physics.dispose();
  }
  fieldWalls(s, box) {
    for (const d of doors.filter((d) => sx(d.team) === s)) {
      const p = shifted(d, d.normal, -2.5 * inch);
      box(p.x, p.y, 0.61, 5 * inch, 83 * inch, 1.22, d.normal);
    }
    box(
      s * 84.946176 * inch,
      s * 124.403417 * inch,
      0.94,
      80 * inch,
      36 * inch,
      74 * inch,
    );
    box(s * (toe(s) + 20 * inch), offset(s), 0.38, 40 * inch, 152 * inch, 0.76);
    for (const v of [-1, 1])
      for (let i = 0; i < 8; i++) {
        const half = (i + 1) * 1.5 * inch;
        box(
          s * (toe(s) + (i + 0.5) * 5 * inch),
          offset(s) + v * (76 * inch + half),
          0.38,
          5 * inch,
          half * 2,
          0.76,
        );
      }
  }
  drop(x, y, z, vx = 0, vy = 0, vz = 0, team = 0) {
    if (typeof z === "string") {
      // Match.drop accepts arbitrary practice pieces, in the shared game order.
      const [, , type, t, u, v, h, w] = arguments;
      const piece = {
        id: this.next++,
        x,
        y,
        type,
        team: t,
        vx: u,
        vy: v,
        z: h,
        vz: w,
      };
      this.pieces.push(piece);
      this.physics.spawn(piece);
      return piece;
    }
    const p = { id: this.next++, x, y, z, vx, vy, vz, team, type: "seed" };
    this.pieces.push(p);
    this.physics.spawn(p);
    return p;
  }
  recover(p) {
    this.drop(
      clamp(p.x, -6.65, 6.65),
      clamp(p.y, -1.96, 1.96),
      0.16,
      0,
      0,
      0,
      p.team,
    );
  }
  inventory() {
    return (
      this.supply[0] +
      this.supply[1] +
      this.bank[0] +
      this.bank[1] +
      this.pending.length +
      this.flights.length +
      this.pieces.length +
      this.goals.reduce((v, p) => v + p.count, 0) +
      this.bots.reduce((v, b) => v + b.load, 0)
    );
  }
  // An untouched human-player feed does not spend a banked point. Returning a deposit does.
  feed(d, returned = false) {
    const t = d.team;
    if (
      this.t < this.feedAt[d.id] ||
      !(returned ? this.bank[t] : this.supply[t])
    )
      return;
    const p = shifted(d, d.normal, 0.16),
      n = dir(d.normal),
      v = 2.45 + 1.4 * this.rand();
    if (returned) {
      this.bank[t]--;
      this.returns[t]++;
      this.points[t]--;
      this.bots[3 * t].earned--;
      this.log(this.bots[3 * t], "Returned banked Seed · −1");
    } else this.supply[t]--;
    this.drop(p.x, p.y, 0.717, n.x * v, n.y * v, 0.32, t);
    this.feedAt[d.id] = this.t + 1.12;
  }
  human() {
    for (const d of doors) {
      let crowded = this.pieces.filter(
        (p) => p.x * sx(d.team) > 3.4 && p.y * d.side > 0,
      ).length;
      if (crowded < 3) this.feed(d);
      if (
        !this.supply[d.team] &&
        this.t > 34 &&
        this.left > 22 &&
        this.bank[d.team] > 0 &&
        this.returns[d.team] < 5 &&
        crowded < 2
      )
        this.feed(d, true);
    }
    while (this.pending[0]?.due <= this.t) {
      const { g } = this.pending.shift(),
        v = 1.55 + this.rand() * 1.5;
      this.drop(
        g.exitX,
        g.y - g.side * 0.16,
        0.16,
        (this.rand() - 0.5) * 1.6,
        -g.side * v,
        0.16,
        g.team,
      );
    }
  }
  // Require an unobstructed line from the bumper to the loose Seed.
  // A near face also provides a backstop for stationary roller engagement.
  contactFace(b, p) {
    let gap = min(this.g.x - abs(p.x), this.g.y - abs(p.y));
    if (gap < 0) return -1;
    for (const w of this.faces) {
      const dx = p.x - w.x,
        dy = p.y - w.y;
      const x = dx * w.c + dy * w.s,
        y = dy * w.c - dx * w.s;
      if (abs(x) > w.u + 1 || abs(y) > w.v + 1) continue;
      const ax = abs(x) - w.u,
        ay = abs(y) - w.v;
      if (ax < 0 && ay < 0) return -1;
      gap = min(gap, hypot(max(0, ax), max(0, ay)));
      const u = (b.x - p.x) * w.c + (b.y - p.y) * w.s,
        v = (b.y - p.y) * w.c - (b.x - p.x) * w.s;
      let lo = 0,
        hi = 1;
      if (abs(u) < 1e-8) {
        if (ax > 0) continue;
      } else {
        lo = max(lo, (-sign(u) * w.u - x) / u);
        hi = min(hi, (sign(u) * w.u - x) / u);
      }
      if (abs(v) < 1e-8) {
        if (ay > 0) continue;
      } else {
        lo = max(lo, (-sign(v) * w.v - y) / v);
        hi = min(hi, (sign(v) * w.v - y) / v);
      }
      if (hi > lo) return -1;
    }
    for (const o of this.imported) {
      const dx = b.x - p.x,
        dy = b.y - p.y,
        u = o.x - p.x,
        v = o.y - p.y;
      const t = clamp((u * dx + v * dy) / (dx * dx + dy * dy || 1), 0, 1);
      if (hypot(u - t * dx, v - t * dy) < o.r) return -1;
      gap = min(gap, hypot(u, v) - o.r);
    }
    return gap;
  }
  // A 60 kg robot can numerically drive the 170 g capsule through
  // the carpet on a hard approach. When it is wedged between the
  // bumper and a wall, support the load on the field until the roller
  // picks it up or the bumper backs off. A glancing pass stays dynamic.
  supportPinned() {
    for (const q of this.pieces) {
      if (!q.pinned && (q.z > 0.084 || q.z < 0.066)) continue;
      let support = false;
      for (const b of this.bots) {
        if (
          (!b.live && !b.mouthTo) ||
          b.engaged ||
          b.acquiring ||
          b.load >= 2 ||
          !b.body.isEnabled()
        )
          continue;
        const x = q.x - b.x,
          y = q.y - b.y;
        if (abs(x) > 0.74 || abs(y) > 0.74) continue;
        const c = cos(b.a),
          s = sin(b.a),
          f = x * c + y * s,
          h = -x * s + y * c;
        if (f < 0.42 || abs(h) > 0.13) continue;
        const { yaw, roll } = facing(q, b.a);
        if (abs(h) > opening(yaw) || abs(roll) > mouth.roll) continue;
        const depth = 0.07366 + 0.05334 * abs(sin(yaw)),
          closing = b.vx * c + b.vy * s;
        if (
          f >
          b.hx + depth + (q.pinned ? 0.048 : 0.021 + dt * max(0, closing))
        )
          continue;
        const gap = this.contactFace(b, q);
        if (gap < 0 || gap > max(depth, 0.127) + 0.009) continue;
        const next = this.contactFace(b, shifted(q, b.a, 0.02));
        if (next > gap - 0.013) continue;
        support = true;
        break;
      }
      if (!!q.pinned !== support) {
        this.physics.support(q, support);
        q.pinned = support;
      }
    }
  }
  pickup(b) {
    if (
      this.done ||
      this.disabled ||
      b.load >= 2 ||
      b.wait > 0 ||
      b.mouth !== 1 ||
      b.deploy !== 0 ||
      b.engaged ||
      b.indexing ||
      !seated(b)
    )
      return;
    const c = cos(b.a),
      s = sin(b.a);
    for (let p of this.pieces) {
      const x = p.x - b.x,
        y = p.y - b.y,
        forward = c * x + s * y,
        side = -s * x + c * y;
      // A real overlap with the deployed intake is required. Pass the
      // loose Seed’s current pose and velocity to the local contact model.
      if (
        p.type !== "seed" ||
        !p.body ||
        !sectionFits(2000 * p.r, b.m.id === "biobean") ||
        p.z > mouth.ceiling ||
        p.z < 0.066 ||
        forward > passiveLimits.x + 0.18 ||
        forward < b.hx - 0.032
      )
        continue;
      const { skew, yaw, roll } = facing(p, b.a);
      if (abs(roll) > mouth.roll) continue;
      const vx = p.vx - b.vx,
        vy = p.vy - b.vy,
        speed = -(c * vx + s * vy + b.omega * side);
      const lateral = c * vy - s * vx - b.omega * forward,
        omega = b.omega - p.body.angvel().z;
      // Sweep to the lip at any drive speed. A piece that is already
      // under a roller need not recross a single trigger plane.
      if (abs(side) > liner.open || speed < -0.1) continue;
      const gap = this.contactFace(b, p);
      if (gap < 0) continue;
      const backed = gap <= 0.156;
      // Even against a wall the roller must first reach the actual Seed.
      // The internal liners cannot pick up a Seed ahead of the tread.
      const fresh = b.m.id === "biobean";
      const reach = rollerReach(yaw, p.z, p.r, fresh);
      const delay =
        forward > reach + 1e-6 ? (forward - reach) / max(0.001, speed) : 0;
      if (
        delay > dt ||
        abs(side + lateral * delay) > opening(yaw + omega * delay)
      )
        continue;
      if (speed <= 0.06 && !backed && forward > mouth.face) continue;
      if (
        !backed &&
        (forward < b.hx + 0.028 || (forward < 0.57 && speed < 0.06))
      )
        continue;
      const initial = {
        forward: forward - speed * delay,
        side: side + lateral * delay,
        yaw: yaw + omega * delay,
        speed: max(0, speed),
        lateral,
        omega,
        diameter: 2 * p.r,
        mass: p.body.mass(),
      };
      const incoming = { ...initial, z: p.z, vertical: p.vz || 0 };
      const passive = this.animated ? null : fresh
        ? start2910({
            ...incoming,
            tread: intakeTread2910(b),
            loadRecovery: true,
          })
        : startPassive(incoming);
      if (fresh && passive) passive.mounted2910 = true;
      if (passive?.status === "fault") continue;
      this.pieces.splice(this.pieces.indexOf(p), 1);
      this.physics.remove(p);
      const j = b.load;
      b.acquiring = {
        j,
        initial,
        delay,
        forward,
        side,
        z: p.z,
        age: 0,
        yaw,
        skew,
        roll,
        size: 2000 * p.r,
        entered: false,
        reverse: false,
        passive,
      };
      b.seedSides[j] = side;
      b.seedYaws[j] = yaw;
      b.seedCenters.push(rail.door);
      b.load++;
      b.wait = pickTime(j);
      b.lastPickup = this.t;
      b.seek = null;
      b.action = "Take Seed";
      return;
    }
  }
  goal(b, door, manual) {
    if (door) {
      const list = doors.filter((p) => p.team === b.team);
      const d =
        !manual && b.alternateDoor
          ? list.find((p) => p.side === b.alternateDoor)
          : best(
              list,
              (g) =>
                dist(g, b) + (manual ? 0 : g.side !== (b.lane || -b.s) ? 4 : 0),
            );
      // The opening next to the sideline leaves clearance to the wing of the Barn.
      const g = d.holes[0];
      return { g, aim: g.normal + PI, p: shifted(g, g.normal, doorDistance) };
    }
    const list = this.goals.filter((p) => p.team === b.team);
    let g = manual
      ? best(list, (p) => dist(b, p))
      : list.find((p) => p.side === b.s);
    // Two distinct shooting lanes feed one pocket without queuing on the same pose.
    const spread = b.lane === 0 ? -0.165 : b.lane === b.s ? 0.455 : -0.78;
    const aim = g.normal + spread;
    return { g, aim, p: shifted(g, aim, siloDistance) };
  }
  score(b, door, manual) {
    if (
      this.disabled ||
      this.done ||
      b.engaged ||
      b.leg ||
      b.acquiring ||
      !b.load
    )
      return;
    let { g, aim, p } = this.goal(b, door, manual);
    // An occupied Door has one useful approach. Stage outside the
    // shooting lane while a teammate is lining up or feeding.
    if (
      !manual &&
      door &&
      this.bots.some(
        (o) =>
          o !== b &&
          o.team === b.team &&
          (o.live || o.i < b.i || o.indexing) &&
          o.goal === g &&
          o.load,
      )
    ) {
      b.stale = 0;
      b.action = "Yield at Door";
      this.go(b, { x: 4.8 * b.s, y: 1.5 * g.side }, aim, 0.65);
      return;
    }
    const goal = p;
    if (door && abs(wrap(aim - b.a)) > 0.073 && dist(b, p) < 1.28)
      p = shifted(g, g.normal, 1.17);
    if (door && b.s * b.x < 5.84 && abs(b.y) > 1.88)
      p = { x: 5.93 * b.s, y: g.side * 1.7 };
    if (!manual) {
      b.lastHits ??= b.hits;
      if (b.lastHits !== b.hits) {
        b.lastHits = b.hits;
        b.stale = 0;
      }
      b.stale = (b.stale || 0) + dt;
      if (b.stale > 4.9) {
        // A loose Seed can wedge between a bumper and a Door. Back out once,
        // then try the other Door if the same cargo still cannot clear.
        if (door && b.retryAt === b.hits) {
          // A second blocked Door must not cause endless cross-field trips.
          // Keep this batch together and use the vacant outer Silo lane.
          if (b.secondDoorAt === b.hits) {
            b.targetType = "silo";
            b.alternateDoor = null;
          } else {
            b.alternateDoor = -g.side;
            b.secondDoorAt = b.hits;
          }
        }
        if (door) b.retryAt = b.hits;
        b.escape = this.t + 0.85;
        b.stale = 0;
      }
      if (b.escape > this.t)
        p = door
          ? shifted(g, g.normal, 1.64)
          : shifted(goal, aim + (b.lane ? -0.71 : 0.71), 1.42);
    }
    b.goal = g;
    b.shotSpot = p;
    b.action = door ? "Align to Door" : "Aim rear at Silo";
    this.go(b, p, aim);
    if (dist(b, p) < 0.085 && p === goal) {
      b.requestX = (p.x - b.x) * 4;
      b.requestY = (p.y - b.y) * 4;
    }
    if (b.mouth) {
      b.action = "Retract pickup";
      return;
    }
    // A second Silo shot requires a complete downstroke. The front pocket
    // cannot hand its Seed to the rear until the two paths meet at 4°.
    if (
      !door &&
      (b.seedCenters[0] > rail.rear || b.seedCenters[1] > rail.front)
    ) {
      b.action = b.deploy ? "Lower rear to 4°" : "Index to rear";
      return;
    }
    b.deployTo = door ? 0 : 1;
    if (b.deploy !== b.deployTo) {
      b.action = door ? "Lower rear to 4°" : "Raise rear to 37°";
      return;
    }
    if (
      p !== goal ||
      !b.load ||
      b.cool > 0 ||
      b.wait > 0 ||
      dist(b, p) > (door ? 0.048 : 0.065) ||
      abs(wrap(aim - b.a)) > (door ? 0.057 : 0.045) ||
      hypot(b.vx, b.vy) > 0.18 ||
      abs(b.omega) > 0.3
    )
      return;
    const j = door ? b.load - 1 : 0,
      exit = door ? rail.door : rail.silo;
    // Do not admit a second Seed into an occupied lane or move an
    // unaligned piece past the independent front and rear stops.
    if (
      !b.seedCenters.every(
        (s, k) =>
          alignedSeed(b, k) && (k === j || s === (k ? rail.front : rail.rear)),
      )
    )
      return;
    if (!door && b.flyRPM < launcher.silo.rpm) {
      b.action = "Spin up rear";
      return;
    }
    b.indexing = { door, j, g, p: goal };
    b.action = door
      ? b.seedCenters[j] < rail.front
        ? "Index to front"
        : "Feed Door"
      : "Feed Silo";
    if (b.seedCenters[j] !== exit) return;
    this.fire(b, b.indexing);
  }
  fire(b, { door, j, g, p }) {
    if (
      !b.load ||
      !alignedSeed(b, j) ||
      b.seedCenters[j] !== rail[door ? "door" : "silo"] ||
      b.mouth ||
      b.acquiring ||
      b.engaged ||
      b.deploy !== (door ? 0 : 1)
    )
      return;
    b.committed = null;
    b.rpm = door ? launcher.door.rpm : b.flyRPM;
    b.plan.push({ x: p.x, y: p.y, cmd: door ? "Door" : "Silo" });
    const eps =
      (this.rand() + this.rand() + this.rand() - 1.5) *
      [0.094, 0.052, 0.031, 0.017][b.level];
    this.flights.push(releaseSeed(b, j, g, eps));
    b.load--;
    b.tries++;
    b.indexing = null;
    b.cool = door ? 0.39 : 0.5;
    b.seedCenters.splice(j, 1);
    b.seedSides.splice(j, 1);
    b.seedYaws.splice(j, 1);
    if (!b.load) {
      b.batch = false;
      b.cycles++;
      b.alternateDoor = b.retryAt = b.secondDoorAt = null;
    }
    b.action = door ? "Bank Seed" : "Fire rear";
  }
  eject(b) {
    if (
      this.disabled ||
      this.done ||
      b.engaged ||
      b.leg ||
      b.indexing ||
      b.committed
    )
      return;
    if (b.acquiring) {
      b.acquiring.reverse = true;
      return;
    }
    if (!b.load || b.cool || b.deploy || !seated(b)) return;
    b.mouthTo = 1;
    b.action = "Open to reverse";
    if (b.mouth !== 1) return;
    const j = b.load - 1;
    // Reverse the exposed piece along the same route. A rear Seed stays at
    // its stop for the entire purge, including while the intake deploys.
    b.acquiring = {
      j,
      forward: mouth.face,
      side: b.seedSides[j],
      z: 0.07366,
      age: pickTime(j),
      yaw: b.seedYaws[j],
      reverse: true,
    };
  }
  purgeClear(b) {
    const f = b.acquiring,
      a = b.a - f.yaw;
    const p = shifted(
      shifted(b, b.a, max(f.forward, passiveLimits.x)),
      b.a + PI / 2,
      f.side,
    );
    // Test both end caps of the loose capsule and its midpoint before
    // advancing. A blocked purge stays in the robot until the driver backs up.
    for (const d of [-0.05334, 0, 0.05334]) {
      const q = shifted(p, a + PI / 2, d);
      if (this.contactFace(b, q) < diameter * 0.0005) return false;
    }
    return true;
  }
  reverseOut(b) {
    const { j, side, forward, z, yaw } = b.acquiring,
      roll = pickupRoll(b.acquiring);
    const p = shifted(shifted(b, b.a, forward), b.a + PI / 2, side);
    const vx = b.vx - b.omega * (p.y - b.y) + cos(b.a) * mouth.transport;
    const vy = b.vy + b.omega * (p.x - b.x) + sin(b.a) * mouth.transport;
    const q = this.drop(p.x, p.y, z, vx, vy, 0, b.team),
      angle = (b.a - yaw) * 0.5;
    q.q = {
      x: cos(angle) * sin(roll / 2),
      y: sin(angle) * sin(roll / 2),
      z: sin(angle) * cos(roll / 2),
      w: cos(angle) * cos(roll / 2),
    };
    q.body.setRotation(q.q, true);
    q.body.setAngvel({ x: 0, y: 0, z: b.omega }, true);
    b.load--;
    b.seedCenters.splice(j, 1);
    b.seedSides.splice(j, 1);
    b.seedYaws.splice(j, 1);
    b.acquiring = null;
    b.batch = false;
    b.wait = 0.32;
    b.cool = 0.32;
    b.rpm = 0;
    b.purgeDone = true;
    this.log(b, "Reversed Seed");
  }
  fly() {
    for (let i = this.flights.length - 1; i >= 0; i--) {
      const f = this.flights[i],
        { g, b } = f;
      f.trail.push([f.x, f.y, f.z]);
      if (f.trail.length > 13) f.trail.shift();
      const state = (f.integrate || stepShot)(f, dt, this.imported);
      if (state === "flight") continue;
      if (f.shot) f.shot.result = state;
      this.flights.splice(i, 1);
      if (state === "miss") {
        b.misses++;
        this.log(b, "Miss · in play");
        const q = this.drop(f.x, f.y, f.z, f.vx, f.vy, f.vz, b.team);
        q.q = f.integrate ? f.q : yawQuat(f.rotation);
        if (f.integrate) {
          q.id = f.id;
          const [x, y, z] = f.angularVelocity;
          q.body.setAngvel({ x, y, z }, true);
        }
        q.body.setRotation(q.q, true);
        q.body.enableCcd(true);
        continue;
      }
      b.hits++;
      if (g.door) {
        this.bank[b.team]++;
        this.deposits[b.team]++;
        this.award(b, "Barn Door", 1);
        continue;
      }
      if (++g.count < g.limit) {
        this.log(b, "Silo · " + g.count + "/" + g.limit);
        continue;
      }
      this.dumps[b.team]++;
      g.dumps++;
      for (let j = 0; j < g.count; j++)
        this.pending.push({ due: this.t + 0.18 * j, g });
      this.pending.sort((a, b) => a.due - b.due);
      g.released = this.t;
      g.count = 0;
      g.limit = 10 + Math.floor(this.rand() * 3);
      this.award(b, "Silo release", this.ticks < 1080 ? 22 : 11);
    }
  }
  go(b, p, a, slow = 1) {
    // Route around the Silo footprint, angled end panels and team traffic.
    if (abs(b.x) > 3.18 && abs(b.y) > 1.91 && p.x * sign(b.x) < 3.48)
      p = xy(sign(b.x) * 4.18, sign(b.y) * 1.4);
    else if (abs(b.x) < 1.18 && abs(b.y) > 1.91 && p.x * sign(b.y) > 0.78)
      p = xy(sign(b.x) * 0.42, sign(b.y) * 1.46);
    if (
      abs(b.x) < 3.76 &&
      abs(p.x) > 3.72 &&
      abs(p.y) > 1.87 &&
      abs(b.y) < 1.91
    )
      p = xy(sign(p.x) * 4.05, sign(p.y) * 1.57);
    let x = p.x - b.x,
      y = p.y - b.y,
      d = hypot(x, y),
      gain = min(4.6, min(slow * b.speed, Math.sqrt(9.4 * d)) / max(0.001, d));
    b.requestX = gain * x;
    b.requestY = gain * y;
    b.requestYaw = wrap(a - b.a);
    for (const o of this.bots) {
      if (
        o === b ||
        !d ||
        o === b.seek ||
        o.i === b.guard ||
        (o.team === b.team && this.left > 18)
      )
        continue;
      let h = dist(b, o);
      if (h > 1.72 || h < 0.01) continue;
      let forward = ((o.x - b.x) * x + (o.y - b.y) * y) / d,
        across = ((o.y - b.y) * x - (o.x - b.x) * y) / d;
      if (forward < 0.12 || forward > d + 0.24 || abs(across) > 1.02) continue;
      const side = abs(across) > 0.12 ? -sign(across) : 1;
      let v = side * min(2.7, (1.76 - h) * 4.5) * (1 - abs(across) / 1.08);
      b.requestX -= (y / d) * v;
      b.requestY += (x / d) * v;
    }
  }
  take(b) {
    let prev = b.seek;
    if (prev && !this.pieces.includes(prev)) prev = null;
    const partners = this.bots.filter((o) => o !== b && o.team === b.team);
    const target = best(this.pieces, (p) => {
      if (
        p.x * p.y > 0 &&
        abs(p.x) < 3.18 &&
        abs(p.x) > 1.14 &&
        abs(p.y) > 2.68
      )
        return Infinity;
      if (p === b.skip && this.t < b.until) return Infinity;
      if (this.bots.some((other) => other !== b && other.seek === p))
        return Infinity;
      if (partners.some((o) => o.live && o.collecting && driverLane(o, p)))
        return Infinity;
      const angle = approachAngle(b, p);
      if (angle === undefined) return Infinity;
      const contact = shifted(p, angle, -passiveLimits.x);
      // Reserve the space a robot will occupy, not just a single piece ID.
      for (const o of partners) {
        if (o.shotSpot && dist(contact, o.shotSpot) < 1.1) return Infinity;
        if (
          o.seek &&
          this.pieces.includes(o.seek) &&
          (dist(p, o.seek) < 0.83 ||
            (o.pickSpot && dist(contact, o.pickSpot) < 1.04))
        )
          return Infinity;
      }
      if (p.z > 0.15 && hypot(p.vx, p.vy, p.vz) < 0.1) return Infinity;
      return (
        dist(b, p) +
        (p === prev ? -1.2 : 0) +
        (b.s * p.x < 0 ? 4 : 0) +
        (b.lane * p.y < 0 ? 0.86 : 0)
      );
    });
    b.seek = target;
    b.pickSpot = null;
    b.mouthTo = 1;
    b.deployTo = 0;
    b.action = "Find Seed";
    if (!target) {
      this.go(b, xy(4.9 * b.s, 1.26 * b.lane), b.dock.a);
      return;
    }
    if (prev === target) b.hunt = (b.hunt || 0) + dt;
    else b.hunt = 0;
    if (b.hunt > 3.1) {
      b.skip = target;
      b.until = this.t + 4;
      b.hunt = 0;
    }
    const a = approachAngle(b, target);
    b.pickSpot = shifted(target, a, -passiveLimits.x);
    const distance = dist(b, target);
    // The AI uses two waypoints for a clear run through the mouth. A
    // missed pass requires a new run, just as it does for a driver.
    const across = abs((target.y - b.y) * cos(a) - (target.x - b.x) * sin(a));
    if (target !== prev || distance < mouth.x - 0.03) b.runIn = false;
    if (
      b.mouth === 1 &&
      abs(wrap(a - b.a)) < 0.05 &&
      across < 0.065 &&
      distance > passiveLimits.x + 0.12
    )
      b.runIn = true;
    const gap = b.runIn ? passiveLimits.x - 0.24 : passiveLimits.x + 0.31;
    let p = shifted(target, a, -gap);
    if (
      p.x * p.y > 0 &&
      abs(p.y) > 2.08 &&
      abs(p.x) > 3.5 &&
      b.x * sign(p.x) < 3.76
    )
      p = xy(sign(p.x) * 4.18, sign(p.y) * 1.46);
    this.go(
      b,
      p,
      a,
      b.runIn ? 1 : distance < 1.6 ? mouth.speed / b.speed : 0.87,
    );
    b.action = "Intake";
    this.pickup(b);
  }
  climb(b) {
    if (
      this.disabled ||
      this.done ||
      b.engaged ||
      b.leg ||
      b.mouth ||
      b.deploy ||
      b.tilting ||
      b.indexing ||
      b.committed ||
      !seated(b)
    )
      return;
    if (this.demo !== b && (this.left > this.g.end || !aligned(b))) return;
    // The sampled Barn path assumes one unobstructed lane the full way up.
    const span = abs(crest(b) - b.x);
    for (const o of this.imported) {
      const d = b.s * (o.x - b.x);
      if (
        d >= -b.hx - o.r &&
        d <= span + b.hx + o.r &&
        abs(o.y - b.y) < b.hy + o.r
      ) {
        b.action = "Barn lane obstructed";
        return;
      }
    }
    b.rpm = b.flyRPM = 0;
    b.barnPower = true;
    b.barnLocked = false;
    b.engaged = 1;
    b.action = "Lower traction belts";
    b.climbAt = this.ticks;
    b.cool = 0;
    b.mouth = b.mouthTo = b.deploy = b.deployTo = 0;
    b.indexing = null;
    b.entryX = b.x;
    b.entryY = b.y;
    b.entryA = b.a;
    b.goal = b.shotSpot = b.seek = null;
    this.log(b, "Barn · deploy");
  }
  ascent(b) {
    if (
      b.barnLocked ||
      b.barnPower === false ||
      !b.engaged ||
      b.mouth ||
      b.deploy ||
      b.acquiring ||
      b.indexing ||
      !seated(b)
    )
      return;
    const seconds = (this.ticks - b.climbAt) / 60;
    const sample = barnPose(seconds),
      mix = clamp(seconds / 0.56, 0, 1);
    const { step } = sample;
    b.x = b.entryX * (1 - mix) + b.s * (toe(b.s) - sample.offset) * mix;
    b.y = b.entryY;
    b.a = b.entryA + wrap(b.dock.a - b.entryA) * mix;
    b.gradeZ = sample.rise + max(0, barn(b.s).toeCenter[2] * 0.001) * mix;
    b.grade = sample.pitch;
    b.leg = sample.leg;
    b.trackTravel = sample.tread;
    b.body.setTranslation({ x: b.x, y: b.y, z: 0.134 + b.gradeZ }, true);
    b.body.setRotation(yawQuat(b.a), true);
    b.action =
      {
        Lower: "Lower belts",
        Approach: "Approach",
        Transfer: "Bridge the toe",
        Ascend: "Drive up Barn",
        Seat: "Seat the track dogs",
        Hold: "Verify mechanical hold",
      }[step] || step;
    if (sample.done && sample.locked && !b.lift) {
      b.barnPower = false;
      b.barnLocked = true;
      b.action = "Locked · motors off";
      b.lift = 1;
      b.lockTick = this.ticks;
      this.log(b, "Barn · locked");
    }
  }
  align(b) {
    b.action = "Align to Barn";
    b.batch = false;
    b.seek = null;
    b.deployTo = 0;
    const p = b.dock;
    if (b.s * b.x < -3.18 && abs(b.y) > 1.78) {
      this.go(b, { x: -4.13 * b.s, y: 1.16 * sign(b.y) }, p.a);
      return;
    }
    if (abs(b.y) > 2.07 || (b.s * b.x < 3.78 && abs(b.y) > 1.67)) {
      this.go(b, { x: 5.86 * b.s, y: 1.43 * sign(b.y) }, p.a);
      return;
    }
    // If two alliance partners arrive in reversed lane order, give the
    // outer station a clear crossing behind the robot nearer the ramp.
    if (!b.retry && b.s * b.x > 4.6 && abs(b.y - p.y) > 0.65) {
      const crossing = this.bots.find(
        (o) =>
          o !== b &&
          o.team === b.team &&
          !o.engaged &&
          o.s * o.x > 4.6 &&
          (o.y - b.y) * (o.dock.y - p.y) < 0 &&
          abs(o.y - o.dock.y) > 0.65,
      );
      if (crossing) {
        const lane = b.i > crossing.i ? 5.1 : 6.53;
        this.go(
          b,
          { x: b.s * lane, y: abs(b.x - crossing.x) < 1.05 ? b.y : p.y },
          p.a,
          0.72,
        );
        return;
      }
    }
    // While clearing the lane, let the collector finish its approach
    // before returning to the rear-first alignment waypoint.
    if (!b.retry && b.s * b.x > 6.3 && abs(b.y - p.y) > 0.8) {
      this.go(b, { x: 5.95 * b.s, y: p.y }, p.a);
      return;
    }
    // Rotate to the front intake if a loose Seed is trapped between bumper and ramp.
    const obstruction = best(this.pieces, (q) =>
      b.s * q.x > 6.84 && b.s * q.x < toe(b.s) && abs(q.y - p.y) < 0.58
        ? dist(q, p)
        : Infinity,
    );
    if (
      b.s * b.x > 5.97 &&
      this.left > 8.9 &&
      obstruction &&
      !b.retry &&
      (b.lastCleared !== obstruction.id ||
        (this.left > 10 &&
          abs(obstruction.y - p.y) < 0.5 &&
          approachAngle(b, obstruction) !== undefined))
    ) {
      b.lastCleared = obstruction.id;
      b.retry = { target: obstruction, stage: "back", end: this.t + 3.7 };
    }
    if (b.retry) {
      const job = b.retry,
        q = job.target,
        retreat = { x: 6.22 * b.s, y: p.y };
      b.action = "Clear ramp entry";
      if (job.stage === "back") {
        // Leave carpet in front of the open intake for a purge. Move the
        // chassis back a little farther if another Seed blocks the swing.
        if (job.blocked && b.load === 2) retreat.x = 6.64 * b.s;
        this.go(b, retreat, p.a, 0.7);
        if (
          b.load === 2 &&
          !b.acquiring &&
          b.cool <= 0 &&
          b.s * b.x < 6.72 &&
          abs(wrap(b.a - p.a)) < 0.24
        ) {
          this.eject(b);
        }
        if (dist(b, retreat) < 0.18 && b.load < 2) job.stage = "collect";
      } else if (job.stage === "collect") {
        const a = approachAngle(b, q);
        if (
          a === undefined ||
          q.z > mouth.ceiling ||
          abs(facing(q, a).roll) > mouth.roll
        ) {
          // No clear horizontal pickup. Keep the arm folded and brush the
          // obstruction with a bumper corner before the next approach.
          const along = b.dock.a + PI,
            side = q.y < p.y ? -1 : 1;
          const brush = shifted(q, along, -0.51);
          brush.y += side * 0.16;
          this.go(b, brush, along + b.s * side * 0.4, 0.31);
        } else {
          b.mouthTo = 1;
          this.go(
            b,
            abs(wrap(a - b.a)) > 0.22
              ? retreat
              : shifted(
                  q,
                  a,
                  b.mouth < 1 ? -mouth.wait - 0.016 : 0.21 - passiveLimits.x,
                ),
            a,
            mouth.speed / b.speed,
          );
          this.pickup(b);
        }
        if (
          !this.pieces.includes(q) ||
          b.load === 2 ||
          abs(q.y - p.y) > 0.62 ||
          b.s * q.x < 6.84
        ) {
          job.stage = "clear";
          b.deployTo = 0;
        }
      } else {
        this.go(b, retreat, p.a, 0.68);
        if (dist(b, retreat) < 0.2 && abs(wrap(b.a - p.a)) < 0.24)
          b.retry = null;
      }
      if (this.t >= job.end || this.left < 8.5) b.retry = null;
      return;
    }
    // Rotate before entering the last bumper length. The diagonal of the
    // bumper square cannot turn freely once the rear corner is at the toe.
    if (abs(wrap(b.a - p.a)) > 0.12 && b.s * b.x > 5.96) {
      b.action = "Square to ramp";
      this.go(b, { x: b.s * (toe(b.s) - 1.08), y: p.y }, p.a, 0.64);
      return;
    }
    this.go(b, p, p.a);
    if (aligned(b)) this.climb(b);
  }
  previewClimb(i) {
    this.demo = this.bots[i];
    this.ticks = 0;
    this.t = 0;
    this.done = false;
    for (const b of this.bots) {
      b.body.setEnabled(b.i === i);
      if (b.i !== i) continue;
      b.x = b.s * (toe(b.s) - barnPose(0).offset);
      b.y = b.dock.y;
      b.a = b.dock.a;
      b.deploy = b.mouth = b.leg = b.lift = b.engaged = b.tilting = 0;
      b.indexing = b.committed = b.acquiring = null;
      this.supply[b.team] += b.load;
      b.load = 0;
      b.seedCenters = [];
      b.seedSides = [];
      b.seedYaws = [];
      this.climb(b);
      this.ascent(b);
    }
  }
  drive(b, u) {
    const auto = this.t < 15,
      live = !!u && !auto;
    b.live = live;
    b.cool = max(0, b.cool - dt);
    b.wait = max(0, b.wait - dt);
    b.stickRate = null;
    b.requestX = b.requestY = b.requestYaw = 0;
    b.goal = b.shotSpot = b.indexing = null;
    b.deployTo = 0;
    b.guard = null;
    b.mouthTo = 0;
    if (b.engaged) {
      this.ascent(b);
      return;
    }
    if (auto) b.autoTicks++;
    b.collecting = live && u.intake && !u.fold && !u.eject && b.load < 2;
    if (b.driver && !live) {
      b.speed =
        b.m.speed * (0.51 + 0.49 * (auto ? b.driver.auto : b.driver.skill));
    }
    if (b.committed) {
      // The Seed has left its last driven contact. Releasing the button
      // here cannot pull it back through a spinning pair of launch wheels.
      const { door, j, g, p } = b.committed;
      b.indexing = b.committed;
      b.goal = g;
      b.shotSpot = p;
      b.deployTo = door ? 0 : 1;
      if (b.seedCenters[j] === rail[door ? "door" : "silo"])
        this.fire(b, b.committed);
    } else if (live) {
      b.seek = b.pickSpot = null;
      b.runIn = false;
      if (!u.eject) b.purgeDone = false;
      if (u.special) b.scoreDoor = !b.scoreDoor;
      if (u.hood && !b.returnHeld)
        this.feed(
          best(
            doors.filter((d) => d.team === b.team),
            (d) => dist(d, b),
          ),
          true,
        );
      b.returnHeld = !!u.hood;
      if (u.climb && this.left <= 20) this.align(b);
      else if (u.score && b.load) this.score(b, b.scoreDoor, true);
      else {
        // Preserve the stick direction and lower gears. The intake speed
        // limit is applied to the translation request below, before physics.
        const intake = !!u.intake && !u.fold && !u.eject;
        const scale =
          (b.speed * (u.speed ?? 1)) / max(1, hypot(u.x || 0, u.y || 0));
        b.requestX = (u.x || 0) * scale;
        b.requestY = (u.y || 0) * scale;
        b.stickRate = u.turn || 0;
        b.action = u.climb
          ? "Climb opens at 0:20"
          : b.scoreDoor
            ? "Door selected"
            : "Silo selected";
        if (intake) {
          b.deployTo = 0;
          if (b.load < 2) {
            b.mouthTo = 1;
            b.action = b.mouth < 1 ? "Open intake" : "Intake running";
            this.pickup(b);
          } else b.action = "Full · 2/2";
        }
        if (u.fold) b.deployTo = 0;
        if (u.eject && !b.purgeDone) this.eject(b);
      }
    } else if (this.left <= 17.45 + (3 - b.level) * 0.53 + b.lane * 0.22)
      this.align(b);
    else if (b.role === "Defend" && !auto && this.left > 20) {
      const q = this.bots[3 * (1 - b.team) + (b.i % 3)];
      b.guard = q.i;
      this.go(
        b,
        { x: clamp(q.x, -3.6, 3.6), y: clamp(q.y, -1.8, 1.8) },
        atan2(q.y - b.y, q.x - b.x),
      );
      b.action = "Defend";
    } else {
      let route = this.auton.styles[b.team],
        door = auto
          ? (route === 2 && b.lane !== 0) || (route === 1 && b.lane === -b.s)
          : (b.role === "Flex" && b.lane === -b.s) ||
            (b.role === "Cycle" && b.lane === -b.s);
      if (
        !auto &&
        b.role === "Flex" &&
        this.goals.some(
          (g) => g.team === b.team && g.side === b.s && g.limit - g.count <= 2,
        )
      )
        door = false;
      if (auto && b.cycles === 0 && b.lane === -b.s && route === 0)
        door = false;
      const shouldShoot =
        b.load &&
        (b.batch ||
          b.load === 2 ||
          b.cycles === 0 ||
          !this.pieces.length ||
          this.t - b.lastPickup > 2.6 ||
          (auto && this.t > 12.5));
      if (shouldShoot) {
        b.batch = true;
        b.seek = null;
        if (!b.targetType) b.targetType = door ? "door" : "silo";
        this.score(b, b.targetType === "door", false);
      } else {
        b.targetType = null;
        b.stale = 0;
        this.take(b);
      }
    }
    if (b.engaged) return;
    // The pickup, rear pivot and Barn tracks do not deploy together. Return
    // an interrupted shot to its pocket before moving the rear stage.
    if (b.acquiring) {
      if (live && u.eject) b.acquiring.reverse = true;
      b.mouthTo = 1;
      b.deployTo = 0;
      b.indexing = null;
      const f = b.acquiring;
      b.action = f.reverse
        ? "Reverse Seed"
        : inThroat(f)
          ? "Roll Seed in"
          : "Index Seed";
    }
    if (b.mouthTo) b.deployTo = 0;
    if (b.m.id === "biobean" && b.mouthTo && !b.acquiring) {
      const v = hypot(b.requestX, b.requestY);
      if (v > intakeSpeed2910) {
        b.requestX *= intakeSpeed2910 / v;
        b.requestY *= intakeSpeed2910 / v;
      }
    }
    // A Seed blocking deployment must be cleared in reverse. Allow steering
    // while the head lowers, then restore forward drive at the working stop.
    if (!b.mouthTo || b.mouth === 1) b.wallRetry = false;
    if (b.wallRetry) {
      const c = cos(b.a),
        s = sin(b.a),
        toward = max(0, c * b.requestX + s * b.requestY);
      b.requestX -= c * toward;
      b.requestY -= s * toward;
    }
    const fold = !b.deploy && (b.acquiring || seated(b)) ? b.mouthTo : 0;
    // Keep the existing protective sweep for the tread and guards. Reserve the extra
    // 127 mm half-length of an end-on Seed and clearance for the guards.
    const next = moveMouth(b.mouth, fold, dt);
    const c = cos(b.a),
      s = sin(b.a);
    // With a reachable wall Seed, the compliant outer bands can brush
    // a neighbor. Only the guide sweep must stay clear in that case.
    // Against a corner, two bumper faces can hit the walls before
    // the Seed center reaches the usual single-wall distance. Require
    // both front corners to be inside the 10 mm field contact margin.
    const cornerStop = () =>
      [-1, 1].every((sign) => {
        const gap = this.contactFace(b, {
          x: b.x + c * b.hx - sign * s * b.hy,
          y: b.y + s * b.hx + sign * c * b.hy,
        });
        return gap >= 0 && gap <= 0.01;
      });
    const atWall =
      fold &&
      b.mouth < 1 &&
      next >= mouth.guard &&
      b.load < 2 &&
      this.pieces.some((q) => {
        const x = q.x - b.x,
          y = q.y - b.y,
          f = c * x + s * y,
          h = abs(-s * x + c * y);
        if (
          f < 0.4 ||
          f > 0.81 ||
          h > 0.135 ||
          q.z < 0.066 ||
          q.z > mouth.ceiling
        )
          return false;
        const gap = this.contactFace(b, q),
          { roll, yaw } = facing(q, b.a);
        return (
          gap >= 0 &&
          gap <= 0.156 &&
          abs(roll) <= mouth.roll &&
          h <= opening(yaw)
        );
      });
    // A late deployment can drop the roller behind a wall-pinned Seed.
    // Hold the linkage until the driver backs up past the lead axle.
    let overrun = false;
    const blocked =
      fold &&
      b.mouth < 1 &&
      next >= mouth.guard &&
      this.pieces.some((q) => {
        const x = q.x - b.x,
          y = q.y - b.y,
          f = c * x + s * y;
        const side = abs(-s * x + c * y);
        if (
          f <= b.hx + 0.028 ||
          f >= mouth.clear ||
          side >= mouth.span ||
          q.z >= 0.19
        )
          return false;
        // A centered Seed under the rollers can enter on touchdown. Keep
        // the sweep interlock for the linkages and off-axis obstructions.
        if (b.load < 2 && q.z <= mouth.ceiling && q.z >= 0.066) {
          const { yaw, roll } = facing(q, b.a);
          const gap = this.contactFace(b, q);
          if (gap < 0) return false;
          if (
            atWall &&
            side > liner.half + 0.0016 + 0.07366 + 0.05334 * abs(cos(yaw))
          )
            return false;
          if (abs(roll) <= mouth.roll && side <= opening(yaw)) {
            if (b.m.id === "biobean" && gap <= 0.156 && f < 0.62215647) {
              overrun = true;
              return true;
            }
            if (
              gap <= 0.156 ||
              c * b.vx + s * b.vy > 0.1 ||
              (f <= rollerReach(yaw, q.z, q.r, b.m.id === "biobean") &&
                cornerStop())
            )
              return false;
          }
        }
        return true;
      });
    if (blocked) {
      if (overrun) b.wallRetry = true;
      b.action = overrun ? "Back up to deploy" : "Clear intake arc";
      if (b.retry?.stage === "back") b.retry.blocked = true;
    } else {
      const landed = b.mouth < 1 && next === 1;
      b.mouth = next;
      if (landed && b.mouthTo && !b.acquiring) this.pickup(b);
    }
    const aim = b.mouth ? 0 : b.seedCenters[0] < rail.rear ? 1 : b.deployTo;
    b.tilting = b.deploy !== aim;
    b.deploy = movePitch(b.deploy, aim, dt);
    // Rear wheels accelerate separately. A Door shot powers the fixed
    // indexer, never the rear wheels. The spin-up time is an estimate.
    const target = b.goal && !b.goal.door && !b.mouth ? launcher.silo.rpm : 0;
    const prev = b.flyRPM;
    b.flyRPM = travel(prev, target, (dt * launcher.silo.rpm) / 0.32);
    b.rpm = b.acquiring
      ? b.acquiring.reverse
        ? -feedRPM
        : feedRPM
      : b.mouth === 1 && b.mouthTo && b.load < 2
        ? feedRPM
        : b.mouth
          ? 0
          : b.indexing?.door
            ? launcher.door.rpm
            : b.flyRPM;
    b.flyAngle = (b.flyAngle || 0) + ((prev + b.flyRPM) * dt * PI) / 60;
  }
  updateSeeds(impacts, disabled, read = beamState) {
    this.fly();
    for (const b of this.bots) {
      if (b.engaged) continue;
      if (disabled) {
        // An airborne Seed continues through the nip under its own momentum.
        // Driven transfers and all mechanism motion remain disabled.
        if (b.committed) {
          const { door, j } = b.committed;
          if (!door)
            b.seedCenters[j] = rearMotion.station(
              rearMotion.timeAt(b.seedCenters[j]) + dt,
            );
          if (b.seedCenters[j] === rail[door ? "door" : "silo"])
            this.fire(b, b.committed);
        }
        continue;
      }
      const j = b.acquiring?.j ?? b.indexing?.j ?? 0,
        from = b.seedCenters[j];
      // b.rpm is the common feed enable and direction for advancePickup.
      // The mounted head has its own SI speed, applied once in contact
      // dynamics and again here for its shaft angle, never as a time scale.
      const rigid = b.m.id === "biobean";
      const receiving = rigid && inThroat(b.acquiring);
      const head = receiving ? b.acquiring.passive : null;
      const tread = rigid
        ? (b.acquiring?.passive?.tread ?? intakeTread2910(b))
        : 0;
      const priorTravel = head?.driveTravel || 0,
        priorTime = head?.age || 0;
      if (b.acquiring) {
        if (b.acquiring.reverse && !this.purgeClear(b)) {
          b.action = "Clear discharge path";
          b.rpm = 0;
          continue;
        }
        let state;
        if (this.animated) {
          // The renderer samples pickPose from this same transport clock.
          const f = b.acquiring;
          f.age = travel(f.age, f.reverse ? 0 : pickTime(j), dt);
          f.yaw = b.seedYaws[j] = travel(f.yaw, 0, dt * 6);
          f.side = b.seedSides[j] = travel(f.side, 0, dt * 0.8);
          b.seedCenters[j] = feedStation(f);
          if (f.reverse && !f.age) state = "release";
          else if (f.age === pickTime(j)) state = "seated";
        } else state = advancePickup(b, dt, read);
        if (state === "seated") {
          b.acquiring = null;
          b.wait = 0;
          b.lastPickup = this.t;
          this.log(b, b.load === 2 ? "Full · 2/2" : "Indexed · 1/2");
          if (b.load === 2) b.batch = true;
        } else if (state === "release") this.reverseOut(b);
        else if (state === "timeout") {
          b.action = b.acquiring.fault + " · reversing";
          this.log(b, b.action);
          b.rpm = 0;
        } else if (state === "jam" || state === "hold") {
          b.rpm = 0;
          b.action =
            state === "hold" ? "Transfer interlock" : b.acquiring.fault;
        }
      } else if (!b.tilting) {
        for (let k = 0; k < b.load; k++)
          b.seedCenters[k] = advanceSeed(b, k, dt);
      }
      // Animate each bank from actual travel, including cancellation,
      // reverse and front-to-rear refill. The untouched bank stays put.
      if (b.mouth) {
        // Integrate the actual ramp over substeps. The rest of this frame
        // can include free spin before first contact or after handoff.
        const elapsed = head ? head.age - priorTime : 0;
        const distance =
          (((head?.driveTravel || 0) -
            priorTravel +
            max(0, dt - elapsed) * tread) *
            b.rpm) /
          feedRPM;
        b.rollerAngle =
          (b.rollerAngle || 0) +
          (rigid ? distance / headRadius : (dt * b.rpm * PI) / 30);
        // The D:R timing drive runs before the magazine starts indexing.
        if (receiving)
          b.indexAngle =
            (b.indexAngle || 0) + (0.59 * distance) / receiverRadius;
      }
      const to = b.seedCenters[j];
      if (
        b.indexing &&
        (b.indexing.door ? to === rail.door : to <= rearMotion.last)
      )
        b.committed = b.indexing;
      if (Number.isFinite(to) && Number.isFinite(from) && to !== from) {
        const d = (from - to) / 0.033748;
        if (max(from, to) > -0.03)
          b.indexAngle =
            (b.indexAngle || 0) + (rigid ? (from - to) / receiverRadius : d);
        if (min(from, to) < 0.042)
          b.meterAngle =
            (b.meterAngle || 0) +
            (max(from, rearMotion.last) - max(to, rearMotion.last)) / 0.033748;
      }
    }
  }
  leaveCheck() {
    for (const b of this.bots) {
      const radius = b.hx * (abs(cos(b.a)) + abs(sin(b.a))) + 0.0254;
      const x = b.x * b.s,
        y = -b.y * b.s;
      const over =
        (y - radius <= elbowY && abs(x - startX) <= radius) ||
        (y + radius >= elbowY && abs(x - stepX) <= radius) ||
        (abs(y - elbowY) <= radius &&
          x >= stepX - radius &&
          x <= startX + radius);
      if (!over) {
        this.leave[b.team]++;
        this.award(b, "Leave", 2);
      }
    }
  }
  finish() {
    if (this.done) return;
    for (let b of this.bots) {
      const held =
        b.engaged &&
        b.lift &&
        b.barnLocked &&
        b.barnPower === false &&
        seatedLocks(b.leg, b.trackTravel) &&
        this.ticks - b.lockTick >= 180 &&
        abs(b.x - crest(b)) < 0.01 &&
        abs(b.y - b.dock.y) < 0.01 &&
        abs(wrap(b.a - b.dock.a)) < 0.0174 &&
        !b.mouth &&
        !b.deploy &&
        seated(b);
      if (held) b.end = 10;
      else if (onBarn(b)) b.end = 2;
      if (b.end) this.award(b, b.end === 10 ? "Climbed Barn" : "Parked", b.end);
    }
    this.done = true;
  }
  step(player = -1, u = {}) {
    if (this.done) return;
    if (this.demo) {
      this.ticks++;
      this.t = this.ticks / 60;
      let b = this.bots[this.demo.i];
      this.ascent(b);
      if (this.ticks >= Math.ceil(climbDuration * 60)) {
        this.done = true;
        b.end = b.lift ? 10 : 0;
      }
      return;
    }
    const off = this.disabled;
    if (!off) {
      this.human();
      // Publish the human command first, regardless of station number.
      const driver = this.t >= 15 ? this.bots[player] : null;
      // All three Barn lanes earn the same points. Once per endgame, keep
      // partners in their approach order instead of forcing crossed paths.
      if (this.left <= 20 && !this.assignedBarn) {
        this.assignedBarn = true;
        for (const team of [0, 1]) {
          const free = this.bots.filter(
            (b) => b.team === team && b !== driver && !b.engaged,
          );
          const docks = free.map((b) => b.dock).sort((a, b) => a.y - b.y);
          free
            .sort((a, b) => a.y - b.y || a.i - b.i)
            .forEach((b, i) => {
              b.dock = docks[i];
            });
        }
      }
      for (const b of this.bots)
        if (b !== driver) b.live = b.collecting = false;
      if (driver) this.drive(driver, u);
      for (const b of this.bots) if (b !== driver) this.drive(b, null);
      if (this.left > 18 || driver) shareLanes(this, this.left <= 18);
      this.supportPinned();
    }
    this.physics.tick(off);
    this.ticks++;
    this.t =
      this.ticks <= 900
        ? this.ticks / 60
        : this.ticks < 1080
          ? 15
          : min(150, (this.ticks - 180) / 60);
    if (this.ticks === 900) this.leaveCheck();
    if (this.ticks === 1080) {
      this.auto = [this.total(0), this.total(1)];
      for (const b of this.bots) {
        b.targetType = null;
        b.indexing = null;
        b.stale = 0;
      }
    }
    if (this.ticks >= 9360) this.finish();
  }
}
