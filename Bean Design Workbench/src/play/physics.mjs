import { robotSpec } from "./robots/index.mjs";
import { clamp, coast, wrap, yawQuat } from "./math.mjs";
import { isSummit, exitSpeed, summitLead } from "./summit-fire.mjs";
import { containMine } from "./mine.mjs";
// Simulation coordinates are SI, +Z up. Both the renderer and series worker run this world.
import { pipeR, pipeHalf, ballR } from "./reef-play.mjs";
import { sampleContacts, judgeRelease } from "./referee.mjs";
import {
  pieceKg,
  ratings,
  syncPayload,
  driveForces,
  transfer,
} from "./drive.mjs";
import R from "@dimforge/rapier3d-compat";
import { climbOrigin } from "./climbing.mjs";
import { moveSystems } from "./flow.mjs";
import { f3, afterRow } from "./dumper-f3.mjs";
import { fieldShell } from "./dumper-shell.mjs";
import { liveF3 } from "./dumper-live.mjs";
import {
  bore,
  drum,
  channels,
  summitRow,
  advanceCargo,
  worldPoint,
  robotVector,
  insertPose,
  panelPose,
  aligned,
  mailbox,
  panelRadius,
  panelHalf,
  reach,
  dockError,
} from "./mechanisms.mjs";
await R.init();

// Referee, controls and mechanism commands use the 60 Hz match clock.
// Rigid bodies, tire forces, collisions and goal crossings use smaller steps.
export const SUBSTEPS = 2,
  physicsHz = 60 * SUBSTEPS;
const G = 9.81,
  step = 1 / 60,
  { sin, cos, abs, hypot, PI, sqrt } = Math;
const vec = (x, y, z = 0) => ({ x, y, z });
export const ballGroup = 0x0004000f;
const botGroup = 0x00010007,
  solidGroup = 0x00020005,
  ballOnly = 0x00080004;
const { RigidBodyDesc: Body, ColliderDesc: C, RigidBodyType: Kind } = R;
const materials = {
  crystal: [0.1397, pieceKg.crystal, 0.24, 0.56, 0.65],
  seed: [0.07366, pieceKg.seed, 0.33, 0.64, 0.52],
  // radius, mass, rebound, sliding friction, flight drag
  fuel: [0.075, pieceKg.fuel, 0.54, 0.44, 0.092],
  bubble: [0.0889, pieceKg.bubble, 0.64, 0.54, 0.138],
  algae: [ballR, pieceKg.algae, 0.735, 0.64, 0.13],
  panel: [0.3048, pieceKg.panel, 0.18, 0.72, 0.14],
  coral: [pipeR, pieceKg.coral, 0.23, 0.44, 0.11],
};
import { extension, containTips } from "./nose.mjs";
import { ride } from "./terrain.mjs";
export { bumpHeight } from "./terrain.mjs";
export function dimensions(m) {
  const {
    half: [hx, hy],
    top,
  } = robotSpec(m);
  const spec = ratings(m);
  return {
    hx,
    hy,
    ...spec,
    mass: spec.empty,
    top,
  };
}
export class Physics {
  constructor(match, custom) {
    this.m = match;
    const w = (this.world = new R.World(vec(0, 0, -G)));
    this.mines = !!match.field.mines && !custom.length;
    this.steps = 0;
    this.pairs = new Map();
    this.impacts = new Map();
    // Keep drive and swept scoring at 120 Hz. Bound work on dense fuel piles.
    const [solver, ccd] = match.field.solver || [5, 4];
    // Animation mode keeps a single contact pass for the field and bumpers.
    // Controllers and officials still run on the exact same 60 Hz clock.
    this.substeps = match.animated ? 1 : SUBSTEPS;
    this.interval = step / this.substeps;
    w.timestep = this.interval;
    w.numSolverIterations = match.animated ? 2 : solver;
    w.maxCcdSubsteps = match.animated ? 1 : ccd;
    this.queue = new R.EventQueue(true);
    this.vehicles = new Map();
    this.ballBodies = new Map();
    this.troughs = new Map();
    this.field(custom);
    for (let b of match.bots) this.vehicle(b);
    for (let p of match.pieces) this.spawn(p);
  }
  dispose() {
    if (!this.world) return;
    this.queue.free();
    this.world.free();
    this.world = null;
    this.vehicles.clear();
    this.ballBodies.clear();
  }
  fixed(c, x, y, z, q = yawQuat(0), piecesOnly = false, rebound = 0.32) {
    const wall = !piecesOnly && this.m.field.slickWalls;
    if (wall) c.setFrictionCombineRule(R.CoefficientCombineRule.Min);
    return this.world.createCollider(
      c
        .setTranslation(x, y, z)
        .setRotation(q)
        .setFriction(wall ? 0.078 : 0.43)
        .setRestitution(rebound)
        .setCollisionGroups(piecesOnly ? ballOnly : solidGroup),
    );
  }
  field(custom) {
    const m = this.m,
      { x: X, y: Y } = m.g;
    const box = (x, y, z, w, d, h, a = 0, only = false, r = 0.32) =>
      this.fixed(C.cuboid(w / 2, d / 2, h / 2), x, y, z, yawQuat(a), only, r);
    box(0, 0, -0.06, 2 * X + 0.3, 2 * Y + 0.3, 0.12, 0, true, 0.39);
    for (let s of [-1, 1]) {
      box(s * (X + 0.055), 0, 1.04, 0.11, 2 * Y + 0.24, 2.08, 0, false, 0.38);
      box(0, s * (Y + 0.055), 0.267, 2 * X + 0.22, 0.11, 0.534, 0, false, 0.45);
      m.field.colliders(this, s, box);
    }
    m.field.collidersAfter?.(this, box);
    for (let o of custom)
      this.fixed(C.cylinder(0.25, o.r), o.x, o.y, 0.25, {
        x: Math.SQRT1_2,
        y: 0,
        z: 0,
        w: Math.SQRT1_2,
      });
  }
  vehicle(b) {
    Object.assign(b, dimensions(b.m), {
      requestX: 0,
      requestY: 0,
      requestYaw: 0,
      omega: 0,
      bump: 0,
      contact: 0,
      contacts: 0,
      defended: 0,
      drift: 0,
      impact: 0,
      misses: 0,
    });
    const body = (b.body = this.world.createRigidBody(
      Body.dynamic()
        .setTranslation(b.x, b.y, 0.134)
        .setRotation(yawQuat(b.a))
        .enabledTranslations(true, true, false)
        .enabledRotations(false, false, true)
        .setGravityScale(0)
        .setCcdEnabled(true)
        .setSoftCcdPrediction(0.205)
        .setCanSleep(false),
    ));
    const c = C.cuboid(b.hx, b.hy, 0.116)
      .setMass(0)
      .setFriction(0.46)
      .setRestitution(0.079)
      .setContactSkin(0.009)
      .setCollisionGroups(botGroup)
      .setActiveEvents(R.ActiveEvents.CONTACT_FORCE_EVENTS)
      .setContactForceEventThreshold(70);
    b.col = this.world.createCollider(c, body);
    this.vehicles.set(b.col.handle, b);
    if (b.inlet) {
      b.extension = this.world.createCollider(
        C.cuboid(0.01, 0.01, 0.01)
          .setMass(0)
          .setCollisionGroups(0)
          .setFriction(0.11)
          .setRestitution(0.025)
          .setContactSkin(0.003)
          .setFrictionCombineRule(R.CoefficientCombineRule.Min)
          .setActiveEvents(R.ActiveEvents.CONTACT_FORCE_EVENTS)
          .setContactForceEventThreshold(70),
        body,
      );
      this.vehicles.set(b.extension.handle, b);
    }
    syncPayload(b);
    // A piece can strike a robot above its bumper. This shell has no effect on chassis mass.
    if (b.dumper) {
      // Only a raised roof intersects the overhead beam. The bumper itself fits under it.
      b.roof = this.world.createCollider(
        C.cuboid(0.465, 0.349, 0.018)
          .setTranslation(0.156, 0, 0.438)
          .setCollisionGroups(0)
          .setMass(0)
          .setRestitution(0.03),
        body,
      );
    }
    const channels = this.m.field.channels && b.m.type !== "panel";
    if (channels)
      for (let s of [-1, 1]) {
        this.world.createCollider(
          C.cuboid(0.317, 0.055, 0.144)
            .setTranslation(0, s * 0.28, 0.254)
            .setMass(0)
            .setCollisionGroups(ballOnly)
            .setRestitution(0.25),
          body,
        );
      }
    if (b.m.type === "panel" || b.m.extra === "hybrid") {
      for (let s of [-1, 1])
        this.world.createCollider(
          C.cuboid(0.047, 0.031, b.chop ? 0.524 : 0.579)
            .setTranslation(
              b.chop ? 0.23 : -0.287,
              (b.chop ? 0.298 : 0.344) * s,
              b.chop ? 0.635 : 0.669,
            )
            .setMass(0)
            .setCollisionGroups(ballOnly)
            .setRestitution(0.29),
          body,
        );
      this.world.createCollider(
        C.cuboid(0.039, b.chop ? 0.316 : 0.366, 0.026)
          .setTranslation(b.chop ? 0.23 : -0.3, 0, b.chop ? 1.15 : 1.236)
          .setMass(0)
          .setCollisionGroups(ballOnly)
          .setRestitution(0.29),
        body,
      );
      b.carried = this.world.createRigidBody(Body.kinematicPositionBased());
      this.panelShape(b.carried, ballOnly);
      b.carried.setEnabled(false);
      if (b.m.type === "panel") return;
    }
    // Leave the paired rear exits clear of the simplified shell.
    b.upper = this.world.createCollider(
      C.cuboid(
        channels ? 0.266 : Math.min(0.333, b.hx - 0.041),
        Math.min(0.333, b.hy - 0.045),
        (b.top - 0.24) / 2,
      )
        .setTranslation(channels ? 0.067 : 0, 0, (b.top + 0.24) / 2 - 0.134)
        .setCollisionGroups(ballOnly)
        .setMass(0)
        .setRestitution(0.27),
      body,
    );
  }
  panelShape(body, group, e = 0.18, mu = 0.72) {
    const up = { x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 };
    const add = (shape, m) =>
      this.world.createCollider(
        shape
          .setMass(m)
          .setRestitution(e)
          .setFriction(mu)
          .setCollisionGroups(group),
        body,
      );
    if (this.m.animated) {
      add(C.cylinder(panelHalf, panelRadius).setRotation(up), pieceKg.panel);
      return;
    }
    // Open three-spoke wheel. The gaps, thin rim and knob all participate in contacts.
    for (let i = 0; i < 18; i++) {
      const a = (i * PI) / 9;
      add(
        C.cuboid(0.015, 0.051, panelHalf)
          .setRotation(yawQuat(a))
          .setTranslation(0.289 * cos(a), 0.289 * sin(a), 0),
        0.75 / 18,
      );
      if (i % 6 === 0)
        add(
          C.cuboid(0.132, 0.016, panelHalf)
            .setRotation(yawQuat(a))
            .setTranslation(0.157 * cos(a), 0.157 * sin(a), 0),
          0.08,
        );
    }
    add(C.cylinder(panelHalf, 0.062).setRotation(up), 0.085);
    add(
      C.cylinder(0.026, 0.029).setRotation(up).setTranslation(0, 0, 0.031),
      0.08238,
    );
    add(
      C.cylinder(0.008, 0.05).setRotation(up).setTranslation(0, 0, 0.058),
      0.09,
    );
  }
  panelContact(b, part) {
    const c = b.carried,
      show = b.panelReserve || (b.load > 0 && b.type === "panel");
    if (!show) {
      if (c.isEnabled()) c.setEnabled(false);
      return;
    }
    const [x, y, z, pitch] = panelPose(b, b.load - 1);
    const [X, Y, Z] = worldPoint(b, [x, y, z]);
    const h = sin(pitch / 2),
      k = cos(pitch / 2),
      s = sin(b.a / 2),
      w = cos(b.a / 2);
    const q = { x: -s * h, y: w * h, z: s * k, w: w * k },
      pos = vec(X, Y, Z + b.body.translation().z - 0.134);
    // A newly gripped piece starts at its pickup pose, never sweeps in from its last use.
    if (!c.isEnabled() || b.panelCount !== b.load) {
      c.setEnabled(true);
      c.setTranslation(pos, true);
      c.setRotation(q, true);
      b.panelCount = b.load;
    }
    // Interpolate the commanded carriage pose over the control interval.
    // Applying the entire stroke in the first substep would double its speed.
    if (part < this.substeps - 1) {
      const t = 1 / (this.substeps - part),
        last = c.translation(),
        rot = c.rotation();
      for (const k of ["x", "y", "z"])
        pos[k] = last[k] + t * (pos[k] - last[k]);
      const sign =
        q.x * rot.x + q.y * rot.y + q.z * rot.z + q.w * rot.w < 0 ? -1 : 1;
      for (const k of ["x", "y", "z", "w"])
        q[k] = rot[k] * (1 - t) + sign * q[k] * t;
      const mag = hypot(q.x, q.y, q.z, q.w);
      for (const k of ["x", "y", "z", "w"]) q[k] /= mag;
    }
    c.setNextKinematicTranslation(pos);
    c.setNextKinematicRotation(q);
  }
  spawn(p, shot = false) {
    // Only reef algae stay fixed. Each lollipop uses two separate bodies.
    if (!shot && p.mounted) return;
    let [r, mass, e, mu, drag] = materials[p.type];
    const panel = p.type === "panel";
    p.z = p.z || (panel ? panelHalf : r) + 0.0004;
    p.vz = p.vz || 0;
    p.r = r;
    if (this.m.animated && (p.type === "fuel" || p.type === "bubble")) {
      // Loose balls use floor coordinates. Returns and shots follow a sampled
      // arc with the actual launch velocity instead of creating rigid bodies.
      p.animated = true;
      if (!shot && (p.z > r + 0.001 || p.vz || p.vx || p.vy)) {
        p.origin = [p.x, p.y, p.z];
        p.velocity = [p.vx, p.vy, p.vz];
        p.age = 0;
      }
      return p;
    }
    let body = (p.body = this.world.createRigidBody(
      Body.dynamic()
        .setTranslation(p.x, p.y, p.z)
        .setLinvel(p.vx, p.vy, p.vz)
        .setLinearDamping(drag)
        .setAngularDamping(p.type === "algae" ? 0.33 : 0.83)
        .setCcdEnabled(
          shot || panel || p.type === "coral" || p.type === "algae",
        )
        .setSoftCcdPrediction(shot || p.type === "algae" ? 0 : 0.046),
    ));
    if (panel) {
      this.panelShape(body, ballGroup, e, mu);
      p.q = body.rotation();
    } else {
      if (p.type === "crystal") {
        body.setEnabledRotations(false, false, true, true);
        body.enableCcd(true);
        if (this.m.animated) {
          this.world.createCollider(
            C.cylinder(0.0254, r)
              .setRotation({ x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 })
              .setMass(mass)
              .setFriction(mu)
              .setRestitution(e)
              .setCollisionGroups(ballGroup),
            body,
          );
          this.ballBodies.set(body.handle, p);
          if (!p.vx && !p.vy && p.z < 0.027) body.sleep();
          return p;
        }
        // Open CRYSTAL bore. Adjacent capsule centerlines meet at their endpoints.
        // Balance the radial error between the middle and the ends of every chord.
        // A 20-sided approximation bounds this error to 0.71 mm on both surfaces.
        const count = 20,
          halfAngle = PI / count,
          d = (0.1143 * 2 * cos(halfAngle)) / (1 + cos(halfAngle)),
          halfChord = d * Math.tan(halfAngle);
        for (let i = 0; i < count; i++) {
          const angle = (2 * PI * i) / count;
          this.world.createCollider(
            C.capsule(halfChord, 0.0254)
              .setTranslation(d * cos(angle), d * sin(angle), 0)
              .setRotation(yawQuat(angle))
              .setMass(mass / count)
              .setFriction(mu)
              .setRestitution(e)
              .setCollisionGroups(ballGroup),
            body,
          );
        }
        this.ballBodies.set(body.handle, p);
        if (!p.vx && !p.vy && p.z < 0.027) body.sleep();
        return p;
      }
      const shape = p.type === "seed" ? C.capsule(0.05334, r)
        : p.type === "coral" ? C.cylinder(pipeHalf, r) : C.ball(r);
      if (p.type === "coral" && p.staged) {
        body.setRotation(
          { x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 },
          false,
        );
        body.setTranslation(vec(p.x, p.y, pipeHalf + 0.0001), false);
      }
      if (p.type === "seed" || p.type === "coral") p.q = body.rotation();
      if (p.type === "coral" && !this.m.animated) {
        // Twelve facets around a hollow bore. The body has the mass and
        // rotational inertia of a pipe, with open ends for rim contacts.
        for (let i = 0; i < 12; i++) {
          const a = (i * PI) / 6,
            d = (pipeR + 0.0508) / 2;
          const facet = C.cuboid(0.003175, pipeHalf, 0.01463)
            .setTranslation(d * cos(a), 0, -d * sin(a))
            .setRotation({ x: 0, y: sin(a / 2), z: 0, w: cos(a / 2) });
          this.world.createCollider(
            facet
              .setMass(mass / 12)
              .setFriction(mu)
              .setRestitution(e)
              .setCollisionGroups(ballGroup),
            body,
          );
        }
      } else {
        if (p.type === "algae")
          shape.setRestitutionCombineRule(R.CoefficientCombineRule.Max);
        this.world.createCollider(
          shape
            .setMass(mass)
            .setRestitution(e)
            .setCollisionGroups(ballGroup)
            .setFriction(mu),
          body,
        );
      }
    }
    this.ballBodies.set(body.handle, p);
    if (!(p.vx || p.vy || p.vz) && p.z < (panel ? panelHalf : r) + 0.002)
      body.sleep();
    return p;
  }
  remove(p) {
    if (!p.body) return;
    this.ballBodies.delete(p.body.handle);
    this.world.removeRigidBody(p.body);
    p.body = null;
  }
  support(p, held) {
    p.vx = p.vy = p.vz = 0;
    if (held) p.body.setBodyType(Kind.Fixed, true);
    else {
      // Discard cached bumper impulses on release. Applying the fixed
      // contact impulse to a loose 170 g body would launch it.
      const q = p.q;
      this.remove(p);
      this.spawn(p);
      p.body.setRotation(q, true);
      p.q = q;
    }
  }
  setLocked(b, locked) {
    if (!!b.locked === locked) return;
    const body = b.body;
    body.setBodyType(locked ? Kind.Fixed : Kind.Dynamic, true);
    b.locked = locked;
    b.vx = b.vy = b.omega = b.ax = b.ay = 0;
    b.brake = null;
    b.pressure = [];
    if (!locked) {
      body.setLinvel(vec(0, 0), true);
      body.setAngvel(vec(0, 0), true);
    }
  }
  motor(b, disabled, part) {
    const sub = this.interval;
    if (!part) {
      syncPayload(b);
      b.tickVX = b.vx;
      b.tickVY = b.vy;
      b.tickX = b.x;
      b.tickY = b.y;
      b.tickAngle = b.a;
      b.tickOmega = b.omega;
      b.tickTravel = b.meters;
    }
    if (this.m.field.ramps && b.col.collisionGroups() !== 0) {
      const r = b.engaged ? null : ride(b, sub, disabled);
      if (b.engaged) b.ride = null;
      // Move the collision shell with the wheels. Keep the planar yaw
      // constraint, including for contact with other robots on the jump.
      const z = 0.134 + (r?.lift || 0);
      if (!b.hang && abs(z - b.body.translation().z) > 0.0001)
        b.body.setTranslation(vec(b.x, b.y, z), true);
    }
    if (liveF3(b)) fieldShell(b, this.world);
    if (b.extension) extension(b, sub);
    if (disabled || b.engaged > 0) {
      this.setLocked(b, true);
      b.turnTorque = b.measuredAlpha = b.effort = b.slipping = 0;
      b.pushLimited = false;
      if (b.hang) {
        const [x, y, z] = climbOrigin(b),
          t = b.hang.roll,
          p = b.hang.pitch || 0,
          r = 0.134;
        const heading = b.a + (b.hang.yaw || 0);
        const s = sin(heading / 2),
          c = cos(heading / 2),
          u = sin(t / 2),
          v = cos(t / 2),
          w = sin(p / 2),
          k = cos(p / 2);
        const side = -r * sin(t),
          ahead = r * sin(p) * cos(t);
        b.body.setTranslation(
          vec(
            x + ahead * cos(heading) - side * sin(heading),
            y + ahead * sin(heading) + side * cos(heading),
            z + r * cos(p) * cos(t),
          ),
          true,
        );
        b.body.setRotation(
          {
            x: c * k * u - s * w * v,
            y: s * k * u + c * w * v,
            z: s * k * v - c * w * u,
            w: c * k * v + s * w * u,
          },
          true,
        );
      }
      return;
    }
    this.setLocked(b, false);
    if (b.roof && !liveF3(b)) {
      // A disabled compound collider can remain in the CCD sweep. Filter its
      // contacts explicitly so a retracted roof always clears the crossbar.
      const mask = b.hopper.crown + 0.004 > 0.565 ? 0x00100020 : 0;
      if (b.roof.collisionGroups() !== mask) b.roof.setCollisionGroups(mask);
    }
    if (b.dumper && b.hopper.crown > 0.56 && abs(b.y) > 2.75) {
      // A loaded crown can't pass through the 22.25-inch trench. Brake at the
      // entrance. AI takes a bump instead, preserving the load.
      const dx = abs(b.x) - 3.645,
        dir = Math.sign(b.x * dx);
      if (abs(dx) < 0.88 + (b.vx * b.vx) / 14 && b.requestX * dir < 0) {
        b.requestX = b.live ? 0 : dir * 0.45;
        if (!b.live) b.requestY = -Math.sign(b.y) * 2.6;
        b.action = "High hopper · use bump";
      }
    }
    const turn = b.a - b.tickAngle;
    // A wheel pointed into a wall was spending almost all of its
    // traction trying to achieve impossible normal velocity. Request
    // only the tangential component, leaving contact impulses to Rapier.
    const x = b.requestX,
      y = b.requestY;
    if (this.m.field.slickWalls)
      for (const n of b.wallNormals || []) {
        const dot = b.requestX * n.x + b.requestY * n.y;
        if (dot > 0) {
          b.requestX -= n.x * dot;
          b.requestY -= n.y * dot;
        }
      }
    driveForces(b, !!b.ride?.ramp, sub, b.requestYaw - wrap(turn));
    b.requestX = x;
    b.requestY = y;
  }
  sync(b, final) {
    if (b.locked && b.hang) return;
    let t = b.body.translation(),
      q = b.body.rotation(),
      v = b.body.linvel(),
      move = hypot(t.x - b.x, t.y - b.y);
    b.x = t.x;
    b.y = t.y;
    b.a = 2 * Math.atan2(q.z, q.w);
    b.measuredAlpha = b.locked ? 0 : (b.body.angvel().z - b.tickOmega) / step;
    b.vx = b.locked ? 0 : v.x;
    b.vy = b.locked ? 0 : v.y;
    b.omega = b.locked ? 0 : b.body.angvel().z;
    b.meters += move;
    if (!final) {
      b.midX = b.x;
      b.midY = b.y;
      b.midA = b.a;
      return;
    }
    b.stuck =
      (hypot(b.requestX, b.requestY) > 1.1 &&
        b.meters - b.tickTravel < 0.44 * step) ||
      b.stuck > 0.72
        ? b.stuck + step
        : 0;
    if (b.stuck > 1.4) b.stuck = 0;
    b.bump = Math.max(0, b.bump - step);
    b.impact *= 0.894;
  }
  normal() {
    let u = Math.max(1e-8, this.m.rand()),
      v = this.m.rand();
    return sqrt(-2 * Math.log(u)) * cos(2 * PI * v);
  }
  // Vision commands chassis yaw. It cannot turn a ball once it leaves the rollers.
  bargeSpeed(b) {
    // Fixed 2.50 m setup, calibrated from the actual release height. Use
    // the same drag integral as the match without aiming at a live goal.
    const t = bore(b),
      d = 2.5 - t.exit[0],
      h = 2.25 - t.exit[2] - 0.017;
    let T = Math.sqrt((2 * Math.max(0.2, d * Math.tan(t.pitch) - h)) / G);
    const drag = materials.algae[4];
    for (let i = 0; i < 4; i++) {
      const I = coast(drag, T);
      T -= ((G * (T - I)) / drag - d * Math.tan(t.pitch) + h) / (G * I);
    }
    return (d * drag) / (-Math.expm1(-drag * T) * cos(t.pitch));
  }
  heading(b, p) {
    if (b.turret && b.type === "fuel") {
      // The barrel already carries turret yaw. Return only residual aim error
      // in the chassis frame, using the same drag and pivot velocity as launch.
      const s = this.solution(b, p),
        I = coast(materials.fuel[4], s.T);
      const aim = Math.atan2(p.y - s.y - s.uy * I, p.x - s.x - s.ux * I);
      return aim - s.offset;
    }
    const t = bore(b, p),
      [x, y] = t.exit,
      dx = p.x - b.x,
      dy = p.y - b.y,
      d = hypot(dx, dy) || 0.001;
    const lane = y * cos(t.offset) - x * sin(t.offset);
    const time = Math.min(
      1.6,
      Math.sqrt(
        (2 * Math.max(0.1, (d - 0.32) * Math.tan(t.pitch) - p.z + t.exit[2])) /
          G,
      ),
    );
    const cross = (b.vy * dx - b.vx * dy) / d;
    return (
      Math.atan2(dy, dx) -
      t.offset -
      Math.asin(clamp((lane + cross * time) / d, -0.7, 0.7))
    );
  }
  solution(b, p, lane, releasing = false) {
    const t =
        lane == null
          ? bore(b, p)
          : isSummit(b)
            ? channels(b)[lane]
            : drum(lane, b),
      drag = materials[b.type][4];
    const ride = b.ride,
      lift = ride?.lift || 0;
    let [x, y, z] = worldPoint(b, t.exit);
    const [ax, ay, az] = robotVector(b, [
      cos(t.offset) * cos(t.pitch),
      sin(t.offset) * cos(t.pitch),
      sin(t.pitch),
    ]);
    const pitch = Math.atan2(az, hypot(ax, ay)),
      offset = Math.atan2(ay, ax) - b.a;
    const rx = x - b.x,
      ry = y - b.y,
      rz = z - lift - 0.004;
    const wx = ride ? ride.wr * cos(b.a) - ride.wp * sin(b.a) : 0,
      wy = ride ? ride.wr * sin(b.a) + ride.wp * cos(b.a) : 0;
    // Chassis angular velocity acts at the bearing. The rotating muzzle
    // also has velocity relative to that bearing, even at a standstill.
    const turret = b.turret && b.type === "fuel",
      pivot = b.teamFuel?.x ?? -0.21,
      side = b.teamFuel?.assembly.pivotY ?? 0;
    const rate = turret ? (releasing ? b.turretRate || 0 : -b.omega) : 0;
    const ux =
      b.vx -
      b.omega * ry +
      wy * rz -
      rate * (ry - pivot * sin(b.a) - side * cos(b.a));
    const uy =
        b.vy +
        b.omega * rx -
        wx * rz +
        rate * (rx - pivot * cos(b.a) + side * sin(b.a)),
      uz = (ride?.vz || 0) + wx * ry - wy * rx;
    let dx = p.x - x,
      dy = p.y - y,
      r = hypot(dx, dy) || 0.01;
    // Aim deeper into the opening for shallow entry angles. The ball
    // must clear the front lip before descending to the recessed sensor.
    // An animated bubble has no rim to deflect it into a recessed pocket.
    // Aim at the actual sensor plane for a clean crossing.
    const lead = this.m.animated ? 0 : isSummit(b)
      ? summitLead(b, p)
      : b.type === "bubble"
        ? pitch < 0.68 && p.z > 1
          ? 0.17
          : pitch > 0.68 && p.z < 1
            ? 0.063
            : 0.115
        : 0;
    dx += (dx / r) * lead;
    dy += (dy / r) * lead;
    const slope = Math.tan(pitch),
      h = p.z - z - (this.m.animated ? this.m.field.sensorDrop || 0 : 0);
    // Invert the linear drag model, including translation and omega cross r at the exit.
    let lo = 0.033,
      hi = 2.4,
      I,
      T,
      D;
    for (let i = 0; i < 18; i++) {
      T = (lo + hi) / 2;
      I = coast(drag, T);
      D = hypot(dx - ux * I, dy - uy * I);
      if (D * slope + uz * I - (G * (T - I)) / drag - (this.m.animated ? 0 : G * step * T * 0.12) > h)
        lo = T;
      else hi = T;
    }
    const speed = D / (I * cos(pitch)),
      descending = (speed * sin(pitch) + uz) * Math.exp(-drag * T) - G * I;
    const plan = {
      x,
      y,
      z,
      ux,
      uy,
      uz,
      speed,
      T,
      descending,
      offset,
      pitch,
      lift,
    };
    if (isSummit(b) && lane == null) {
      plan.armed = summitRow(b, p, true).map((c) => c.lane);
      plan.count = plan.armed.length || 1;
    }
    return plan;
  }
  // Transfer the actual exit state. Do not regenerate speed or direction
  // from the targeting solution, or charge energy against the drum twice.
  launchF3(f) {
    const { b, exit } = f,
      r = b.ride;
    const [x, y, z] = worldPoint(
      b,
      exit.p.map((v) => v * 0.0254),
    );
    const [vx, vy, vz] = robotVector(
      b,
      exit.v.map((v) => v * 0.0254),
    );
    const [sx, sy, sz] = robotVector(b, exit.w);
    const wx = r ? r.wr * cos(b.a) - r.wp * sin(b.a) : 0,
      wy = r ? r.wr * sin(b.a) + r.wp * cos(b.a) : 0;
    const dx = x - b.x,
      dy = y - b.y,
      dz = z - (r?.lift || 0) - 0.004;
    const velocity = [
      vx + b.vx + wy * dz - b.omega * dy,
      vy + b.vy + b.omega * dx - wx * dz,
      vz + (r?.vz || 0) + wx * dy - wy * dx,
    ];
    const [u, v, w] = velocity;
    let out = f;
    if (f.lost) {
      out = this.m.drop(x, y, "fuel", -1, u, v, z, w);
      out.droppedBy = b;
      out.dropTick = this.m.ticks;
    } else {
      judgeRelease(this.m, f);
      Object.assign(f, {
        x,
        y,
        z,
        vx: u,
        vy: v,
        vz: w,
        age: 0,
        trail: [],
        spread: 0,
        origin: [x, y, z],
        velocity,
      });
      this.spawn(f, true);
      this.m.flights.push(f);
    }
    out.body.setAngvel(vec(sx + wx, sy + wy, sz + b.omega), true);
    delete f.exit;
    delete f.piece;
    return out;
  }
  launch(f) {
    judgeRelease(this.m, f);
    const { b } = f,
      s = this.solution(b, f.p, f.lane, true),
      skill = f.manual ? 3 : b.level;
    const spread =
      (f.type === "fuel"
        ? [0.066, 0.052, 0.04, 0.033]
        : [0.033, 0.021, 0.012, 0.007])[skill] +
      0.006 * hypot(b.vx, b.vy) +
      0.004 * abs(b.omega) +
      0.055 * b.impact +
      0.026 * (s.lift > 0);
    const angle = b.a + s.offset + this.normal() * spread;
    const pitch = s.pitch + this.normal() * spread * 0.53;
    const commanded =
      b.f3 && b.rpm > 0
        ? b.rpm * f3.metresPerRpm
        : isSummit(b) && b.rpm > 0
          ? exitSpeed(b.rpm, b.feeding?.summitRow?.length || 1)
          : b.rpm > 0
            ? (b.rpm *
                2 *
                PI *
                (b.teamFuel?.assembly.flywheel ||
                  (b.dumper || b.note
                    ? 0.0508
                    : b.type === "bubble"
                      ? 0.0381
                      : 0.066)) *
                0.84) /
              60
            : s.speed;
    const v =
      clamp(commanded, 2.4, 14) *
      clamp(
        1 + this.normal() * spread * (f.type === "fuel" ? 1.1 : 0.58),
        0.76,
        1.24,
      );
    const vx = s.ux + v * cos(pitch) * cos(angle),
      vy = s.uy + v * cos(pitch) * sin(angle),
      vz = s.uz + v * sin(pitch);
    Object.assign(f, {
      x: s.x,
      y: s.y,
      z: s.z,
      vx,
      vy,
      vz,
      age: 0,
      trail: [],
      spread,
      origin: [s.x, s.y, s.z],
      velocity: [vx, vy, vz],
    });
    delete f.piece;
    this.spawn(f, true);
    if (f.type === "algae")
      f.body.setAngvel(vec(5 * sin(angle), -5 * cos(angle), b.omega), true);
  }
  crossed(f, z0, x0, y0) {
    if ((f.feed && f.type !== "fuel") || f.z >= z0) return null;
    const field = this.m.field;
    let goals = f.p.net ? [f.p] : this.m.goals;
    for (let g of goals) {
      const plane = g.net ? 2.28 : g.z - (field.sensorDrop || 0);
      if (
        z0 < plane ||
        f.z >= plane ||
        (f.type !== "fuel" && g.team != null && g.team !== f.b.team)
      )
        continue;
      let t = (z0 - plane) / (z0 - f.z),
        x = x0 + t * (f.x - x0) - g.x,
        y = y0 + t * (f.y - y0) - (g.net ? -f.b.s * 2.145 : g.y);
      if (field.inside) {
        if (field.inside(f, g, x, y)) return g;
      } else if (
        g.net
          ? abs(x) < 0.52 - f.r && abs(y) < 1.48 - f.r
          : hypot(x, y) < 0.523 - f.r + 0.006
      )
        return g;
    }
    return null;
  }
  read(p) {
    let v = p.body.linvel(),
      x = p.body.translation();
    if (p.type !== "fuel" && p.type !== "bubble") p.q = p.body.rotation();
    p.vx = v.x;
    p.vy = v.y;
    p.vz = v.z;
    p.x = x.x;
    p.y = x.y;
    p.z = x.z;
  }
  // Closed form of the launcher's drag approximation. Check the same
  // swept goal opening as live shots, so poor aim still results in misses.
  animateBall(p) {
    const drag = materials[p.type][4], t = p.age, d = coast(drag, t);
    const [x, y, z] = p.origin, [vx, vy, vz] = p.velocity;
    p.x = x + vx * d;
    p.y = y + vy * d;
    p.z = z + vz * d - G * (t - d) / drag;
    const decay = Math.exp(-drag * t);
    p.vx = vx * decay;
    p.vy = vy * decay;
    p.vz = vz * decay - G * d;
  }
  stopBall(p) {
    p.x = clamp(p.x, -this.m.g.x + p.r, this.m.g.x - p.r);
    p.y = clamp(p.y, -this.m.g.y + p.r, this.m.g.y - p.r);
    p.z = p.r;
    p.vx = p.vy = p.vz = 0;
    p.fromHub = false;
    p.origin = null;
  }
  loose(f) {
    let m = this.m,
      p = {
        id: m.next++,
        type: f.type,
        team: f.type === "fuel" ? -1 : f.b.team,
        body: f.body,
        r: f.r,
        free: true,
      };
    if (f.animated) {
      Object.assign(p, { animated: true, x: f.x, y: f.y });
      this.stopBall(p);
    } else {
      if (f.type === "algae")
        p.body
          .collider(0)
          .setRestitutionCombineRule(R.CoefficientCombineRule.Max);
      this.read(p);
      p.body.enableCcd(p.type === "algae");
      p.body.setSoftCcdPrediction(p.type === "algae" ? 0 : 0.046);
      this.ballBodies.set(p.body.handle, p);
      f.body = null;
    }
    m.pieces.push(p);
    if (!f.feed) {
      f.b.misses++;
      m.log(f.b, "Missed");
    }
  }
  tick(disabled) {
    const m = this.m,
      w = this.world;
    this.impacts.clear();
    this.pairs.clear();
    if (m.animated) {
      for (const p of m.pieces) {
        if (!p.animated || !p.origin) continue;
        p.age += step;
        this.animateBall(p);
        if (p.z <= p.r) this.stopBall(p);
      }
    }
    const sub = this.interval;
    for (let part = 0; part < this.substeps; part++) {
      const final = part === this.substeps - 1;
      for (const b of m.bots) {
        this.motor(b, disabled, part);
        if (b.carried) this.panelContact(b, part);
      }
      w.step(this.queue);
      this.steps++;
      if (this.mines) for (const p of m.pieces) containMine(p);
      for (const b of m.bots) {
        this.sync(b, final);
        if (this.substeps === 1) {
          // The follow camera interpolates through the midpoint of each tick.
          b.midX = (b.tickX + b.x) / 2;
          b.midY = (b.tickY + b.y) / 2;
          b.midA = b.tickAngle + wrap(b.a - b.tickAngle) / 2;
        }
      }
      sampleContacts(this, disabled, part, this.substeps);
      this.queue.drainContactForceEvents((e) => {
        const a = this.vehicles.get(e.collider1()),
          b = this.vehicles.get(e.collider2());
        if (!a || !b) return;
        const id = Math.min(a.i, b.i) * 6 + Math.max(a.i, b.i);
        let p = this.impacts.get(id);
        if (!p) this.impacts.set(id, (p = { a, b, impulse: 0 }));
        p.impulse += e.totalForceMagnitude() * sub;
      });
      // A fast ball can cross the target plane and rebound within a single
      // video frame. Judge the individual swept segments, not the chord.
      for (let i = m.flights.length - 1; i >= 0; i--) {
        const f = m.flights[i];
        if (f.type === "seed" || f.direct || f.type === "panel") continue;
        const { x, y, z } = f;
        f.age += sub;
        if (f.animated) this.animateBall(f);
        else this.read(f);
        if (!part && m.ticks % 2 === 0) {
          f.trail.push([x, y, z]);
          if (f.trail.length > 6) f.trail.shift();
        }
        let g = this.crossed(f, z, x, y);
        if (g?.net) {
          f.entered = true;
          f.body
            .collider(0)
            .setRestitutionCombineRule(R.CoefficientCombineRule.Average);
          g = null;
        }
        if (
          f.entered &&
          f.p.net &&
          f.z >= 2.09 &&
          f.z <= 2.31 &&
          abs(f.vz) < 0.62 &&
          abs(f.x) < 0.35 &&
          abs(f.y + f.b.s * 2.145) < 1.36
        )
          g = f.p;
        if (g) {
          f.p = g;
          f.hit = true;
          if (g.net) {
            // Keep the body, out of the intake and scoring candidate lists.
            const ball = {
              id: m.next++,
              body: f.body,
              team: f.b.team,
              type: "algae",
              r: f.r,
            };
            ball.body.setLinearDamping(2.8);
            ball.body.collider(0).setRestitution(0.04);
            this.ballBodies.set(ball.body.handle, ball);
            this.read(ball);
            m.netBalls.push(ball);
            f.body = null;
          } else this.remove(f);
          m.land(f);
        } else if (
          f.z < f.r + 0.07 ||
          f.age > 2.9 ||
          f.z < 0 ||
          abs(f.y) > m.g.y + 0.15 ||
          abs(f.x) > m.g.x + 0.15
        )
          this.loose(f);
        else continue;
        m.flights.splice(i, 1);
      }
    }
    for (const { a, b, impulse } of this.impacts.values()) {
      if (m.ticks <= m.g.auto * 60) m.auton.contacts++;
      for (const [car, other] of [
        [a, b],
        [b, a],
      ]) {
        // Let the impulse solver transfer momentum. During a hard hit only,
        // the receiving tires take a few control frames to regain full braking.
        if (m.field.hardHits && !disabled && !car.locked && !car.recovery) {
          const dx = car.x - other.x,
            dy = car.y - other.y,
            sep = hypot(dx, dy) || 1;
          const nx = dx / sep,
            ny = dy / sep;
          const incoming = other.tickVX * nx + other.tickVY * ny;
          const closing = incoming - car.tickVX * nx - car.tickVY * ny;
          const kick = (car.vx - car.tickVX) * nx + (car.vy - car.tickVY) * ny;
          const strength =
            clamp((Math.min(incoming, closing) - 2.25) / 2.5, 0, 1) *
            clamp((kick - 1) / 1.7, 0, 1);
          if (strength > 0.01) car.recovery = { nx, ny, strength, left: 0.14 };
        }
        if (!car.bump) car.contacts++;
        car.bump = 0.14;
        car.impact = Math.max(
          car.impact,
          Math.min(1, impulse / (car.mass * 1.3)),
        );
        if (car.team !== other.team) {
          if (car.lastContact !== m.ticks) {
            car.contact += step;
            car.lastContact = m.ticks;
          }
          if (car.guard === other.i) {
            car.defended += step;
            car.pin += step;
          }
        }
      }
    }
    // Keep sleeping balls out of the per-tick JS loop. Rapier wakes them on contact.
    const outside = [];
    w.forEachActiveRigidBody((body) => {
      let p = this.ballBodies.get(body.handle);
      if (!p || p.id == null) return;
      this.read(p);
      if (p.z < -0.3 || abs(p.x) > m.g.x + 0.25 || abs(p.y) > m.g.y + 0.25) {
        outside.push(p);
        return;
      }
      if (p.fromHub && p.z <= p.r + 0.01) p.fromHub = false;
      if (
        p.type !== "panel" &&
        p.z < (p.type === "crystal" ? 0.026 : p.r) + 0.012 &&
        abs(p.vz) < 0.28
      ) {
        let speed = hypot(p.vx, p.vy);
        // A capsule can have almost no translation while tipping down onto
        // its side. Keep it awake until the long axis is nearly horizontal.
        const resting =
          p.type === "coral"
            ? hypot(...Object.values(body.angvel())) < 0.38
            : p.type !== "seed" ||
              (abs(2 * (p.q.x * p.q.w + p.q.y * p.q.z)) < 0.035 &&
                abs(body.angvel().z) < 0.25);
        if (resting && speed < 0.09 && abs(p.vz) < 0.06) {
          p.vx = p.vy = p.vz = 0;
          body.sleep();
        } else if (speed > 0.07) {
          let k = Math.max(
            0,
            1 -
              ((p.type === "algae" ? 0.34 : p.type === "coral" ? 0.46 : 0.77) *
                step) /
                speed,
          );
          body.setLinvel(vec(k * p.vx, k * p.vy, p.vz), false);
        }
      }
    });
    m.field.settlePieces?.(this);
    for (let p of outside) {
      const index = m.pieces.indexOf(p);
      if (index >= 0) m.pieces.splice(index, 1);
      this.remove(p);
      m.field.retired?.(m, p);
    }
    if (m.field.takeOver) {
      m.field.takeOver(this, disabled);
      return;
    }
    for (let i = m.flights.length - 1; i >= 0; i--) {
      let f = m.flights[i];
      if (!f.direct && f.type !== "panel") continue;
      f.age += step;
      if (f.type === "panel") {
        if (!f.captured) {
          if (disabled && m.t <= m.g.auto) {
            f.age -= step;
            continue;
          }
          const b = f.b;
          if (disabled || !aligned(b, f.p, true)) {
            // Stop the carriage before capture. A shove cannot pull the panel into a slot.
            b.returning = { start: insertPose(b, f), age: 0, held: true };
            b.placing = null;
            b.start = true;
            b.cool = 0.27;
            b.misses++;
            b.goal = b.seek = null;
            b.think = 0;
            m.log(b, "Mailbox alignment lost");
            m.flights.splice(i, 1);
            continue;
          }
          if (f.age < 0.99) continue;
          const error = dockError(b, f.p),
            slot = mailbox(f.p);
          let depth = ((f.age - 0.74) * (reach + 0.032)) / 0.33 - 0.032;
          if (!slot.top) depth -= error.long / cos(slot.pitch);
          if (depth < reach) continue;
          b.returning = { start: insertPose(b, f), age: 0, held: false };
          f.captured = true;
          f.capturedAt = f.age;
          b.load--;
          syncPayload(b);
          b.start = !!b.load;
          b.placing = null;
          b.cool = 0.35;
          b.goal = b.seek = null;
          b.think = 0;
        }
        if (f.age < f.capturedAt + 0.34) continue;
        f.hit = true;
        m.flights.splice(i, 1);
        m.land(f);
        continue;
      }
      if (f.direct) {
        if (f.age < f.length) continue;
        m.flights.splice(i, 1);
        f.hit =
          hypot(f.b.x - f.startX, f.b.y - f.startY) < 0.21 &&
          abs(wrap(f.b.a - f.bearing)) < 0.24;
        m.land(f);
        continue;
      }
    }
    if (m.field.ownMechanisms) return;
    if (!disabled)
      for (const b of m.bots) {
        syncPayload(b);
        if (b.placing?.handoff && (b.placing.handoff -= step) <= 0)
          b.placing = null;
        if (b.returning && (b.returning.age += step) >= 0.36)
          b.returning = null;
        if (b.pickup && (b.pickup.age += step) >= 0.56) b.pickup = null;
        moveSystems(b, m);
        if (b.extension) containTips(b, m.g);
        const live = liveF3(b);
        const f = live ? b.hopper.release : advanceCargo(b, step);
        if (!f) continue;
        if (live) b.hopper.release = null;
        const batch = f.batch || [f];
        const transfers = [];
        for (let shot of batch) {
          const piece = shot.piece;
          if (live) transfers.push(this.launchF3(shot));
          else {
            this.launch(shot);
            m.flights.push(shot);
          }
          if (!shot.lost && (b.type === "fuel" || isSummit(b))) {
            b.releaseTicks = (b.releaseTicks || []).filter(
              (t) => m.ticks - t < 60,
            );
            b.releaseTicks.push(m.ticks);
            b.peakOutput = Math.max(b.peakOutput || 0, b.releaseTicks.length);
          }
          b.cargo.splice(b.cargo.indexOf(piece), 1);
          b.load--;
        }
        syncPayload(b);
        for (const shot of live ? transfers : batch) transfer(b, shot, false);
        if (live) {
          if (batch.some((x) => !x.lost)) b.lastShot = m.ticks;
          if (!b.load) {
            b.goal = b.seek = null;
            b.think = 0;
          }
          continue;
        }
        if (b.f3) b.rpm = afterRow(b.rpm, batch.length, pieceKg.fuel);
        else
          b.rpm *=
            1 -
            (b.teamFuel
              ? 0.022 * batch.length
              : b.dumper
                ? 0.036 * batch.length
                : isSummit(b)
                  ? 0.08 * batch.length
                  : 0.08);
        if (f.summitRow)
          b.lastSummitLane = batch.length === 1 ? batch[0].lane : null;
        b.feeding = null;
        b.lastShot = m.ticks;
        if (!b.load) {
          b.goal = b.seek = null;
          b.think = 0;
        }
      }
  }
}
