// Match / CAD boundary. World quantities are SI. The engineering solver
// works in inches in the co-rotating, intake-forward chassis frame.
import { clamp } from "./math.mjs";
import "../dumper-f3/motion.js";
import "../dumper-f3/contact.js";
import "../dumper-f3/fuel.js";
import { f3 } from "./dumper-f3.mjs";
import { pieceKg, syncPayload } from "./drive.mjs";

const inch = 0.0254,
  rad = Math.PI / 180,
  dt = 1 / 60;
const { cos, sin, min, max, abs } = Math;
const states = new WeakMap();
let assembly;
export const liveModel = () => assembly;
// Workers have no visible rig to register the contact assembly.
export async function prepareF3(slots) {
  if (assembly || !slots.some((s) => s.id === "dumper")) return;
  const response = await fetch("dumper-f3.bin");
  if (!response.ok)
    throw Error("Dumper F3 CAD unavailable (" + response.status + ")");
  const bytes = await response.arrayBuffer();
  const data =
    new Uint8Array(bytes)[0] === 31
      ? new Response(
          new Blob([bytes])
            .stream()
            .pipeThrough(new DecompressionStream("gzip")),
        )
      : new Response(bytes);
  registerF3(await data.json());
}
export function registerF3(model) {
  if (!model?.profile?.length || !model.mesh?.length)
    throw Error("Dumper F3 requires its CAD and slide profile");
  assembly = model;
}
export const liveF3 = (b) => !!(!b.animated && b.f3 && b.m.id === "dumper" && assembly);
export const contactState = (b) => states.get(b.hopper);
// Nominal range controller. A stationary 118 in, eight-piece fixture
// brackets a working command at 1700–1800 rpm with the contact solver.
// This compensates roller losses in the command only, never at launch.
export const f3Setpoint = (v) => clamp(v / 0.00393, 1640, 2900);

export function inboundF3(b, c, p, spin) {
  const cs = cos(b.a),
    sn = sin(b.a),
    o = b.omega;
  const dx = (p.vx || 0) - b.vx,
    dy = (p.vy || 0) - b.vy;
  const a = c.ball;
  a.vx = dx * cs + dy * sn + o * a.y;
  a.vy = dy * cs - dx * sn - o * a.x;
  a.vz = (p.vz || 0) - (b.ride?.vz || 0);
  if (spin)
    c.inSpin = [
      spin.x * cs + spin.y * sn,
      spin.y * cs - spin.x * sn,
      spin.z - o,
    ];
}
function create(b, preload = 0) {
  const h = b.hopper;
  Object.assign(b.inlet, { confirmed: [], peakConfirmed: 0, handedOff: 0 });
  const sim = new globalThis.Fuel(assembly);
  const pose = preload
    ? { preload, fold: 0, wall: f3.deploy / inch }
    : {
        fold: h.angle / rad,
        wall: h.front / inch,
        crown: (h.crown - f3.rim) / inch,
      };
  sim.reset(preload ? "full" : "empty", {
    field: false,
    mass: pieceKg.fuel,
    pitch: b.hoodAngle / rad,
    speed: b.rpm / f3.rpm,
    ...pose,
    feeding: false,
    pickup: false,
    kicker: false,
    compress: false,
    jog: false,
    hopperFirst: h.hopperFirst !== false,
  });
  states.set(h, sim);
  return sim;
}
function copyBall({ p: [x, y, z], v: [vx, vy, vz] }, ball) {
  return Object.assign(ball, {
    x: x * inch,
    y: y * inch,
    z: z * inch,
    vx: vx * inch,
    vy: vy * inch,
    vz: vz * inch,
  });
}
function copyMechanism(b, sim) {
  const h = b.hopper,
    a = sim.angles;
  h.angle = sim.fold * rad;
  b.deploy = 1 - h.angle / f3.fold;
  h.jogs = sim.jogs;
  h.net = sim.net.heights;
  h.pid = sim.pid;
  h.crown = f3.rim + sim.options.crown * inch;
  h.highest = max(h.highest, h.crown);
  h.front = sim.wall * inch;
  b.contactAngles = a;
  b.roller = a.pickup || 0;
  b.belt = -(a.bank1 || 0);
  b.rearBelt = -(a.bank2 || 0);
  b.primer = -(a.primer || 0);
  b.rotor = -(a.drum || 0);
  b.rpm = sim.stats.rpm;
  b.spin = b.goalRpm ? b.rpm / b.goalRpm : 0;
}
// Loaded inspector fixture only. Keep the settled DEM instance intact:
// the first frame already contains the local imprints, knot deflections,
// residual velocities and passive shaft motion of the loaded assembly.
export function settleF3(b, preload = f3.reviewLoad) {
  if (
    !liveF3(b) ||
    b.cargo.length ||
    !Number.isInteger(preload) ||
    preload < 1 ||
    preload > f3.capacity
  )
    throw Error("Invalid F3 hopper fixture");
  const sim = create(b, preload);
  if (sim.balls.length !== preload) throw Error("Incomplete F3 settled load");
  b.cargo = sim.balls.map((contact) => ({
    s: 0,
    lane: 0,
    contact,
    ball: copyBall(contact, {}),
  }));
  b.load = b.cargo.length;
  copyMechanism(b, sim);
  syncPayload(b);
  return sim;
}
// Hold a stable association across indexing, ejection and manual removal.
// Never assign a pocket or move a captured ball to a feeder centerline.
function reconcile(sim, cargo) {
  const list = sim.balls;
  for (let j = list.length - 1; j >= 0; j--)
    if (!cargo.some((c) => c.contact === list[j])) list.splice(j, 1);
  for (const c of cargo)
    if (!c.contact) {
      const { x, y, z, vx, vy, vz } = c.ball;
      const body = (c.contact = sim.add(
        [x / inch, y / inch, z / inch],
        [vx / inch, vy / inch, vz / inch],
      ));
      if (c.inSpin) body.w = c.inSpin;
    }
}
function setMotion(b, h, sim, feed) {
  // Start the controller on the first enabled discharge, preserving its
  // phase during short RPM dips only while the driver holds the trigger.
  // Run the paired kickers during discharge as well as pickup to keep
  // the last ball from resting in the throat of the folding collector.
  const firing =
    feed || (!!b.wantFire && (h.hopperFirst !== false || sim.options.compress));
  const intake =
    !firing && ((b.intaking && !b.fold) || b.cargo.some((c) => c.pick));
  const stow = !intake && !firing && b.load <= 8;
  const compress = firing && !b.transit;
  const on = (intake || compress) && b.deploy > 0.2;
  // Stage incoming fuel until it reaches the feed lip or the throat.
  // Waiting for the throat beam alone can coast the first ball past the
  // powered bed into the gap between two passive idlers.
  const index = on && !compress && !sim.beams[1] && !sim.beams[2];
  Object.assign(sim.options, {
    pickup: on,
    kicker: on,
    feeding: feed || index,
    primer: feed,
    compress,
    jog: compress,
    hopperFirst: h.hopperFirst !== false,
    fold: stow ? 108 : 0,
    wall: stow ? 13.34 : 24.94,
  });
  sim.targetRPM = b.goalRpm;
}
function inertialLoads(b, sim, ax, ay, alpha) {
  const r = b.ride,
    g = r ? 9.81 * min(6, r.load) : 9.81;
  const pitch = r?.pitch || 0,
    roll = r?.roll || 0;
  sim.options.accel = [
    (g * sin(pitch) - ax) / inch,
    (-g * sin(roll) - ay) / inch,
    (9.81 - g * cos(pitch) * cos(roll)) / inch,
  ];
  // Centrifugal, Euler and Coriolis terms vary over the load. Use the
  // match control step for the frame velocity, internal steps for contact.
  const w = b.omega;
  sim.options.carpet = [
    (-b.vx * cos(b.a) - b.vy * sin(b.a)) / inch,
    (b.vx * sin(b.a) - b.vy * cos(b.a)) / inch - w * 22.52,
  ];
  for (const { p, v } of sim.balls) {
    const vx = v[0],
      vy = v[1];
    v[0] += dt * (alpha * p[1] + w * w * p[0] + 2 * w * vy);
    v[1] += dt * (-alpha * p[0] + w * w * p[1] - 2 * w * vx);
  }
}
export function moveF3(b, m, ax, ay, alpha) {
  const h = b.hopper,
    sim = states.get(h) || create(b),
    trigger = b.contactTrigger;
  b.contactTrigger = null;
  if (trigger) h.lastTrigger = trigger;
  reconcile(sim, b.cargo);
  setMotion(b, h, sim, !!trigger);
  inertialLoads(b, sim, ax, ay, alpha);
  // The slide, arm and elastic knots are integrated at every DEM step.
  // Interpolate the remaining external command over those same ticks.
  const o = sim.options,
    n = Math.round(dt / globalThis.Fuel.dt);
  const pitch = b.hoodAngle / rad,
    u = o.pitch;
  for (let i = 1; i <= n; i++) {
    o.pitch = u + ((pitch - u) * i) / n;
    sim.step(globalThis.Fuel.dt);
  }
  copyMechanism(b, sim);
  const batch = [];
  for (const c of b.cargo) {
    const body = c.contact,
      [x, y, z] = body.p,
      [vx] = body.v;
    copyBall(body, c.ball);
    if (c.pick && (body.received || (x < 14 && z > 10))) {
      c.pick = null;
      const q = b.inlet;
      q.confirmed = (q.confirmed || []).filter((t) => m.ticks - t < 60);
      q.confirmed.push(m.ticks);
      q.peakConfirmed = max(q.peakConfirmed || 0, q.confirmed.length);
      q.handedOff++;
    }
    // Keep solving through the shell. The match broad-phase chassis ends
    // at 0.50 m. A ball clearing the hood has not necessarily cleared that
    // collision proxy until the trailing surface is above it.
    const shot = body.launched && z * inch > b.top + 0.077;
    const aboveNet = x > 1.6 && z > globalThis.DF.netZ + o.crown + 2;
    const lost =
      !shot &&
      (aboveNet ||
        abs(y) > 17 ||
        x > 26.5 ||
        x < -17 ||
        (z < 4.3 && x < 16) ||
        (body.age > 0.16 && z < 4.3 && x > 22 && vx > 0));
    if (shot || lost) {
      const plan = h.lastTrigger || { p: m.goals[b.team], feed: false };
      batch.push({ ...plan, b, type: "fuel", piece: c, exit: body, lost });
    }
  }
  const count = batch.filter((s) => !s.lost).length;
  if (count) {
    h.widest = max(h.widest, count);
    h.bursts++;
    b.tries += count;
    h.stall = 0;
  }
  h.release = batch.length ? { batch } : null;
  // The bench records diagnostics indefinitely. A match only needs the
  // current contact state and the releases awaiting handoff to Rapier.
  sim.log.length = sim.beamLog.length = 0;
}
export function contactPlanes(b, c) {
  if (!c.contact) return null;
  return states.get(b.hopper)?.contactPatches(c.contact);
}
