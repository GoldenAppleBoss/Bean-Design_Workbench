// BioTurret R4B, deployed geometry. One controller owns both pickups, the
// differential receiver, three wheel drives and both releases for the match.
import { TurretMatch } from "./bioturret-match.mjs";
import { facing, rollerReach, strokeAt, travel } from "./bio-pick.mjs";
import { syncPayload, transfer } from "./drive.mjs";
import { createPickup, addPickup, stepPickup } from "./r4pickup.mjs";
import {
  mount,
  update,
  accept,
  localSeed,
  parkYaw,
  goals,
  stepShot,
  rotationFor,
  shotTimeStep,
} from "./r4/launcher.mjs";
const { PI, sin, cos, max, min, abs, hypot, atan2 } = Math;
const dt = 1 / 60,
  sub = shotTimeStep,
  wrap = (a) => atan2(sin(a), cos(a));
export const isR4 = (id) => id === "bioturret-r4";
const dist = (a, b) => hypot(a.x - b.x, a.y - b.y);
function chassis(b, t) {
  const k = t / dt,
    lerp = (a, z) => a + k * (z - a);
  return {
    x: lerp(b.tickX, b.x),
    y: lerp(b.tickY, b.y),
    a: b.tickAngle + k * wrap(b.a - b.tickAngle),
    vx: lerp(b.tickVX, b.vx),
    vy: lerp(b.tickVY, b.vy),
    omega: lerp(b.tickOmega, b.omega),
    ax: (b.vx - b.tickVX) / dt,
    ay: (b.vy - b.tickVY) / dt,
    alpha: (b.omega - b.tickOmega) / dt,
    age: dt,
  };
}
function pose(b) {
  const r = b.r4,
    { h, pickup } = r;
  b.turretYaw = h.head.q;
  b.shuttleYaw = h.grip.q;
  b.rpm = b.flyRPM = (Math.abs(h.s.motors[0].w) * 30) / PI;
  b.rollerAngle = pickup.rollerAngle;
  b.indexAngle = pickup.indexAngle;
  r.seeds = h.p ? [localSeed(h, b), ...pickup.seeds] : pickup.seeds.slice();
  b.seedCenters = [];
  b.seedSides = [];
  b.seedYaws = [];
  b.load = r.seeds.length;
  if (b.load > 2) throw Error("R4B capacity exceeded");
}
function setup(b, preload) {
  const r = (b.r4 = {
    h: mount(b),
    pickup: createPickup(),
    seeds: [],
    shots: [],
    events: [],
    prime: false,
    intake: 0,
  });
  if (preload)
    addPickup(r.pickup, {
      x: 0.159,
      y: 0,
      z: 0.258,
      vx: 0,
      vy: 0,
      vz: 0,
      spin: 0,
      omega: 0,
      theta: 0,
      yaw: 0,
      roll: 0,
      stage: "index",
      fieldId: "preload-" + b.i,
    });
  pose(b);
  syncPayload(b);
}
function note(b, what, id, extra = {}) {
  const { h, events } = b.r4;
  events.push({
    what,
    id,
    clock: h.clock,
    yaw: h.head.q,
    grip: h.grip.q,
    speed: hypot(b.vx, b.vy),
    ...extra,
  });
  if (events.length > 96) events.shift();
}
function solve(f, duration, bars) {
  const state = stepShot(f, duration, bars);
  const [tilt, , a] = rotationFor(f),
    x = sin(tilt / 2),
    w = cos(tilt / 2);
  f.rotation = a;
  f.q = {
    x: x * cos(a / 2),
    y: x * sin(a / 2),
    z: w * sin(a / 2),
    w: w * cos(a / 2),
  };
  if (state !== "flight") {
    f.record.result = state;
    f.record.rim = f.margin;
    f.record.flight = f.age;
    note(f.b, state, f.id);
  }
  return state;
}
function release(match, b, f, remaining) {
  const { h, shots } = b.r4,
    id = f.fieldId;
  const record = {
    id,
    time: h.clock - f.remaining,
    speed: hypot(h.lastFire.pose.vx, h.lastFire.pose.vy),
    exitSpeed: hypot(b.vx, b.vy),
    heading: f.heading,
    feedYaw: h.lastFire.heading,
    angularSpeed: h.lastFire.pose.omega,
    delay: f.delay,
    lead: h.lastFire.lead,
    bore: f.bore,
    bits: f.contactBits,
    port: f.g.side,
    x: f.x,
    y: f.y,
    z: f.z,
    velocity: [f.vx, f.vy, f.vz],
  };
  shots.push(record);
  Object.assign(f, {
    b,
    id,
    record,
    integrate: solve,
    type: "seed",
    kind: "silo",
    origin: { x: f.x, y: f.y, z: f.z },
    bearing: atan2(f.vy, f.vx),
    velocity: record.velocity,
    r: 0.07366,
    trail: [],
  });
  // Advance only the unused time in the exact release tick. The next field
  // tick owns subsequent flight and the ordinary Silo score bookkeeping.
  solve(f, remaining + f.remaining, match.imported);
  match.flights.push(f);
  transfer(b, f, false);
  b.tries++;
  b.plan.push({ x: b.x, y: b.y, cmd: "Silo" });
  match.log(b, "Seed " + id + " · R4B release");
  note(b, "release", id);
}
function eject(match, b, q) {
  const c = cos(b.a),
    s = sin(b.a),
    dx = q.x * c - q.y * s,
    dy = q.x * s + q.y * c;
  const p = match.drop(
    b.x + dx,
    b.y + dy,
    q.z,
    b.vx + c * q.vx - s * q.vy - b.omega * dy,
    b.vy + s * q.vx + c * q.vy + b.omega * dx,
    q.vz,
    b.team,
  );
  p.id = q.fieldId;
  const a = b.a + q.yaw;
  p.q = { x: 0, y: 0, z: sin(a / 2), w: cos(a / 2) };
  p.body.setRotation(p.q, true);
  p.body.setAngvel(
    { x: -sin(a) * q.spin, y: cos(a) * q.spin, z: b.omega + q.omega },
    true,
  );
  transfer(b, p, false);
  note(b, "return", p.id);
  b.wait = 0.25;
}
export class R4Match extends TurretMatch {
  constructor(...args) {
    super(...args);
    this.r4Bots = this.bots.filter((b) => isR4(b.m.id));
    for (const b of this.r4Bots) setup(b, true);
    // R2 and BioBean continue to run their own independent controllers.
    this.stationView.bots = this.stationView.bots.filter((b) => !b.r4);
    for (const g of this.goals) {
      const port = goals.find((item) => dist(item, g) < 0.00001);
      if (!port) throw Error("R4 field datums disagree");
      g.depth = port.depth;
      g.r = port.r;
      g.silo = port.silo;
    }
  }
  previewClimb(i) {
    const b = this.bots[i];
    if (b.r4) {
      this.supply[b.team] += b.load;
      setup(b, false);
    }
    return super.previewClimb(i);
  }
  climb(b) {
    if (
      b.r4 &&
      (b.load ||
        abs(b.turretYaw - parkYaw) > 0.005 ||
        abs(b.shuttleYaw) > 0.005 ||
        b.mouth > 0.002)
    ) {
      b.action = "Park for Barn";
      return;
    }
    super.climb(b);
  }
  goal(b, door, manual) {
    if (!isR4(b.m.id)) return super.goal(b, door, manual);
    const { g, aim } = super.goal(b, false, manual);
    return {
      g,
      aim,
      p: {
        x: g.x + 2.05 * cos(aim) + 0.194 * cos(b.a),
        y: g.y + 2.05 * sin(aim) + 0.194 * sin(b.a),
      },
    };
  }
  pickup(b) {
    if (!b.r4) return super.pickup(b);
    const r = b.r4;
    if (
      r.h.phase === "Fault" ||
      this.disabled ||
      this.done ||
      b.engaged ||
      b.mouth !== 1 ||
      b.load >= 2 ||
      b.wait > 0 ||
      r.reverse ||
      r.pickup.seeds.some((p) => p.x >= 0.3)
    )
      return;
    for (const p of this.pieces) {
      if (
        p.type !== "seed" ||
        !p.body ||
        p.z > 0.09 ||
        p.z < 0.066 ||
        dist(p, b) > 0.94
      )
        continue;
      const c = cos(b.a),
        s = sin(b.a),
        dx = p.x - b.x,
        dy = p.y - b.y,
        x = c * dx + s * dy,
        y = c * dy - s * dx;
      const { yaw, roll } = facing(p, b.a);
      if (
        x < b.hx ||
        x > rollerReach(yaw, p.z, p.r, true) ||
        abs(y) > 0.173 ||
        abs(roll) > (5 * PI) / 180 ||
        this.contactFace(b, p) < 0
      )
        continue;
      const v = p.body.angvel(),
        u = p.vx - b.vx,
        w = p.vy - b.vy;
      const seed = addPickup(r.pickup, {
        fieldId: p.id,
        x,
        y,
        z: p.z,
        vx: u * c + w * s + b.omega * y,
        vy: w * c - u * s - b.omega * x,
        vz: p.vz,
        yaw: -yaw,
        omega: v.z - b.omega,
        roll,
        theta: 0,
        spin: v.y * cos(b.a - yaw) - v.x * sin(b.a - yaw),
      });
      if (!seed) return;
      note(b, "mouth", p.id, { x, y, z: p.z, entry: seed.vx });
      transfer(b, p, true);
      this.pieces.splice(this.pieces.indexOf(p), 1);
      this.physics.remove(p);
      pose(b);
      syncPayload(b);
      b.seek = null;
      b.lastPickup = this.t;
      b.wait = 0.1;
      this.log(b, "Seed " + p.id + " · R4B intake");
      return;
    }
  }
  drive(b, u) {
    if (!b.r4) return super.drive(b, u);
    const r = b.r4,
      h = r.h;
    b.live = !!u && this.t >= 15;
    if (this.t < 15) b.autoTicks++;
    b.cool = max(0, b.cool - dt);
    b.wait = max(0, b.wait - dt);
    b.stickRate = null;
    b.requestX = b.requestY = b.requestYaw = 0;
    b.guard = null;
    b.collecting = false;
    b.mouthTo = b.deployTo = b.deploy = 0;
    b.goal = b.shotSpot = null;
    if (b.engaged) {
      this.ascent(b);
      return;
    }
    r.reverse = r.trigger = r.recover = false;
    r.park =
      !b.load && (b.live ? u.climb && this.left <= 20 : this.left <= 17.45);
    if (r.park) {
      r.prime = false;
      // Bring the launcher to rest before slewing toward the Barn.
      if (
        abs(h.head.q - parkYaw) < 0.08 &&
        abs(h.head.v) < 0.3 &&
        abs(h.grip.q) < 0.08
      )
        this.align(b);
      b.requestYaw = max(-0.21, min(0.21, b.requestYaw));
    } else if (b.live) {
      r.reverse = !!u.eject;
      r.recover = r.reverse && h.phase === "Fault";
      // Start the wheel ramp and preposition the empty head during collection.
      // Driver release remains a separate, live request.
      if (u.intake || u.hood || u.score) r.prime = true;
      if (u.fold || r.reverse) r.prime = false;
      r.trigger = !!u.score && !r.reverse;
      b.collecting = !!u.intake && !u.fold && b.load < 2;
      b.mouthTo = b.collecting || r.reverse ? 1 : 0;
      const v = (b.speed * (u.speed ?? 1)) / max(1, hypot(u.x || 0, u.y || 0));
      b.requestX = (u.x || 0) * v;
      b.requestY = (u.y || 0) * v;
      // While requesting a shot, meter a full stick (or digital J/L) to
      // a trackable turn rate. Releasing feed restores full evasive yaw.
      // Never clamp measured speed, including rotation from contact.
      const turn = u.turn || 0;
      const steering = r.follow?.steering ?? 0.095;
      b.stickRate =
        r.trigger && b.load ? max(-steering, min(steering, turn)) : turn;
      if (u.special) r.side = r.side === 1 ? -1 : r.side === -1 ? 0 : 1;
    } else if (b.load) {
      const { p } = this.goal(b, false, false);
      b.shotSpot = p;
      b.seek = null;
      // Cruise into the firing corridor. Give the intercept solver steady
      // velocity while the ordinary field planner still avoids defenders.
      const approach = dist(b, p);
      this.go(b, p, b.a, approach > 2.3 ? 1 : 0.92 / b.speed);
      r.prime = true;
      r.trigger = true;
    } else if (this.t < 15 && this.t > 5 && b.cycles) {
      // Do not begin another collection without a full travel and firing
      // window before the 3 s motor cutoff. Hold the unloaded chassis.
      r.prime = false;
      r.park = true;
      b.seek = null;
      b.action = "Await teleop";
    } else {
      r.prime = false;
      this.take(b);
    }
    if (b.engaged) return;
    const selected =
      b.live && r.side
        ? this.goals.find((p) => p.team === b.team && p.side === r.side)
        : this.goal(b, false, b.live).g;
    r.target = h.fire?.g || selected;
    if (r.prime || r.trigger) b.goal = r.target;
    // A release takes about 240 ms, during which aim cannot be corrected.
    // Withhold commitment when the relative velocity predicts bumper contact.
    r.traffic = !!(
      r.trigger &&
      !h.fire &&
      h.p &&
      this.bots.some((o) => {
        if (o === b || !o.body.isEnabled()) return false;
        const x = o.x - b.x,
          y = o.y - b.y,
          v = o.vx - b.vx,
          w = o.vy - b.vy;
        const reach = hypot(b.hx, b.hy) + hypot(o.hx, o.hy);
        // Check rotating corners, including a turn with little closing speed.
        // A pair of stationary neighboring robots may still shoot.
        if (
          hypot(x, y) < reach + 0.035 &&
          (abs(o.omega) > 0.1 || hypot(v, w) > 0.05)
        ) {
          for (let i = 0; i <= 7; i++) {
            const t = 0.04 * i,
              a = b.a + t * b.omega,
              d = o.a + t * o.omega,
              X = x + t * v,
              Y = y + t * w;
            const c = abs(cos(a - d)),
              s = abs(sin(a - d));
            // The other chassis can curve towards us during the transfer.
            // Reserve 18 mm of contact skin plus lateral acceleration uncertainty.
            const pad = 0.018 + 0.5 * min(6, o.force / o.mass) * t * t;
            if (
              abs(X * cos(a) + Y * sin(a)) <=
                b.hx + o.hx * c + o.hy * s + pad &&
              abs(Y * cos(a) - X * sin(a)) <=
                b.hy + o.hy * c + o.hx * s + pad &&
              abs(X * cos(d) + Y * sin(d)) <=
                o.hx + b.hx * c + b.hy * s + pad &&
              abs(Y * cos(d) - X * sin(d)) <= o.hy + b.hy * c + b.hx * s + pad
            )
              return true;
          }
        }
        const approach = -(x * v + y * w);
        if (approach < 0.1) return false;
        const t = min(0.28, approach / (v * v + w * w));
        return hypot(x + t * v, y + t * w) < reach + 0.035;
      })
    );
    if (!r.trigger || !b.load) r.pressure = 0;
    if (r.traffic) {
      r.pressure = (r.pressure || 0) + dt;
      r.trigger = false;
    }
    if (r.pickup.seeds.some((p) => p.x > 0.28)) b.mouthTo = 1;
    // Limit commanded driving speed, never the measured speed or the Seed.
    // Plan a rolling second shot from the live velocity across the port.
    // Only pace a held pair. Letting go, reversing or retargeting gives
    // steering back immediately. The drive still has to brake under load.
    const pace = r.follow;
    if (
      pace &&
      (!b.live ||
        !u.score ||
        r.reverse ||
        !b.load ||
        pace.g !== r.target ||
        b.requestX * pace.x + b.requestY * pace.y < 0)
    )
      r.follow = null;
    const maxDrive = r.reverse
      ? 0.25
      : b.mouthTo
        ? b.mouth === 1
          ? 1.15
          : 0.65
        : !b.live || u.score || h.fire
          ? (r.follow?.limit ?? 1.8)
          : b.speed;
    const k = min(1, maxDrive / max(1e-9, hypot(b.requestX, b.requestY)));
    b.requestX *= k;
    b.requestY *= k;
    if (b.load) {
      const dx = b.requestX - b.vx,
        dy = b.requestY - b.vy;
      const gain = min(1, (dt * 2.2) / max(1e-9, hypot(dx, dy)));
      b.requestX = b.vx + gain * dx;
      b.requestY = b.vy + gain * dy;
    }
    // The swerve can yaw faster than either rotating stage. After a shot
    // let the empty head brake away from a cable stop before a sharp turn.
    // Limit only the commanded motion, never actual angular velocity.
    if (!b.load && (!r.prime || !b.collecting)) {
      const spare =
        PI - max(abs(h.head.q), abs(h.grip.q), abs(h.head.q - h.grip.q));
      const factor = min(1, max(0, (spare - 0.42) / 0.6));
      if (b.stickRate != null) b.stickRate *= factor;
      else if (factor < 1)
        b.requestYaw =
          Math.sign(b.requestYaw) * min(abs(b.requestYaw), 0.45 * factor);
    }
    const next = travel(r.intake, b.mouthTo, dt / 0.9);
    const blocked =
      next > r.intake &&
      this.pieces.some((p) => {
        const dx = p.x - b.x,
          dy = p.y - b.y,
          x = dx * cos(b.a) + dy * sin(b.a),
          y = dy * cos(b.a) - dx * sin(b.a);
        return x > b.hx && x < 0.72 && abs(y) < 0.29 && p.z < 0.4;
      });
    if (!blocked) r.intake = next;
    b.mouth = strokeAt(r.intake, 1);
    if (b.mouthTo && b.mouth === 1) this.pickup(b);
    if (!b.live && b.action === "Await teleop" && this.t < 15) return;
    b.action = blocked
      ? "Clear intake sweep"
      : r.park
        ? "Park for Barn"
        : r.reverse
          ? "Reverse intake"
          : h.p
            ? h.reason
            : b.load
              ? r.pickup.phase
              : b.collecting
                ? "Intake"
                : r.prime
                  ? "Tracking Silo"
                  : "Drive";
  }
  updateSeeds(impacts, disabled) {
    super.updateSeeds(impacts, disabled);
    for (const b of this.r4Bots) {
      if (b.engaged) continue;
      const r = b.r4,
        { h, pickup } = r;
      for (let i = 0; i < 2; i++) {
        const o = chassis(b, i * sub),
          c = cos(o.a),
          s = sin(o.a);
        const active = pickup.activeGrip;
        const { received, ejected } = stepPickup(pickup, sub, {
          canLoad: h.canLoad && !disabled,
          intake: !disabled && b.mouth === 1 && !!b.mouthTo,
          reverse: !disabled && r.reverse,
          disabled,
          approach: c * o.vx + s * o.vy,
          omega: o.omega,
          alpha: o.alpha,
          ax: c * o.ax + s * o.ay,
          ay: c * o.ay - s * o.ax,
          east: h.s.M[0].v,
          west: h.s.M[1].v,
        });
        const f = update(h, o, r.target, {
          disabled,
          prime: !disabled && r.prime,
          trigger: !disabled && r.trigger,
          traffic: r.traffic,
          activeGrip: active || pickup.activeGrip,
          east: pickup.w[3],
          west: pickup.w[4],
          park: r.park,
          recover: r.recover,
        });
        if (f) {
          release(this, b, f, (1 - i) * sub);
          if (
            b.live &&
            r.trigger &&
            pickup.seeds.length &&
            (hypot(b.vx, b.vy) > 1.15 || abs(b.omega) > 0.18)
          ) {
            const g = r.target,
              nx = -sin(g.normal),
              ny = cos(g.normal);
            const lateral = (b.x - g.x) * nx + (b.y - g.y) * ny;
            const cross = b.vx * nx + b.vy * ny;
            // Budget the reload and lead interval, leaving roughly one
            // metre of lateral offset at the far side of the aperture.
            const distance = 0.9 - Math.sign(cross) * lateral;
            const factor = min(
              1,
              max(0, distance) / max(0.001, 2.8 * abs(cross)),
            );
            // A delayed pair or a fast crossing has less room for the
            // re-opening receiver. Retain translational control and just
            // trim the yaw demand for that pair after sustained pressure.
            const delayed = r.pressure > 0.25;
            const speed = hypot(b.vx, b.vy);
            const floor = delayed || speed > 1.15 ? 0.45 : 0.65;
            r.follow = {
              g,
              x: b.vx,
              y: b.vy,
              steering: delayed ? 0.045 : 0.055,
              limit: min(1.8, max(floor, speed * factor)),
            };
            r.pressure = 0;
          }
          if (!pickup.seeds.length) {
            b.cycles++;
            b.batch = false;
          }
        }
        if (received) {
          if (!accept(h, chassis(b, (i + 1) * sub), received))
            throw Error("R4B attempted transfer to occupied receiver");
          note(b, "receiver", received.fieldId, {
            x: received.x,
            y: received.y,
            z: received.z,
          });
        }
        for (const p of ejected) eject(this, b, p);
      }
      pose(b);
      syncPayload(b);
    }
  }
}
