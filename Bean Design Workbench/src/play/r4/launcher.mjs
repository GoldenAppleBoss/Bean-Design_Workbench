// BioTurret R4F live shooter. Only the calibration table is precomputed.
// Actual cargo comes from the lower rollers. Keep turret state across field pieces.
export { goals, advance, hub, pivot } from "./trajectory.mjs";
export { stepShot, rotationFor } from "./bioturret-flight.mjs";
// Additional 178 g endpoint from the same motor-limited contact bench.
// Keep the 170 g endpoint. Heavy or uncertain reads retain the entire band.
import endpoint from "./turn-calibration.json" with { type: "json" };
const lightRows = C.rows.map((row, i) => ({
  ...row,
  ks: [row.ks[0], endpoint[i]],
}));
export const parkYaw = (94.8 * Math.PI) / 180;
import { axial } from "./contact.mjs";
import { feed, yaw, ratio as yawRatio, amps, rev, gear } from "./hardware.mjs";
import C from "./calibration.json" with { type: "json" };
import { advance, hub, pivot, wrap, intercept } from "./trajectory.mjs";
import {
  solve,
  search,
  track,
  confirm,
  blocked,
  travel,
  gripTarget,
} from "./lead.mjs";
import { axisFor } from "./bioturret-flight.mjs";
const { sin, cos, hypot, min, max, PI, abs, sqrt } = Math;
const cap = (v, m) => min(m, max(-m, v)),
  R = 0.0381;
const step = 1 / 2400;
export const shotTimeStep = 1 / 120;
const inertia = { head: 0.12, grip: 0.045 }; // Looser than the enclosing-box mass estimate on the original R4.
const limits = { head: { a: 10, w: 3.5 }, grip: { a: 15, w: 3 } };
// Leave the incoming Seed space to pitch while the guides close. This
// staging angle applies only to pre-aim, never a registered shot.
const approachLimit = 2.24;
const touchdown = 0.04,
  traction = 0.15875 * 20 * 0.55;
// During a committed feed the two drives must brake together. At high
// yaw acceleration, ask both motors for the inertial acceleration the
// heavier head can sustain. Neither carrier is kinematically constrained.
function bridge(h, alpha) {
  if (!h.fire || !alpha) return null;
  const head = h.head,
    e = h.headTarget - head.q;
  const { a, w } = limits.head;
  const v = Math.sign(e) * min(w, sqrt(2 * a * 0.85 * abs(e)), 38 * abs(e));
  const demand = alpha + cap(120 * (v - head.v), a);
  const available = min(traction, yaw(head.v, demand)) - 0.06;
  const delivered = cap(demand, max(0, available) / inertia.head);
  return abs(delivered - demand) > 1e-8 ? delivered : null;
}
function servo(name, target, dt, alpha, disabled, common = null) {
  const a = limits[name.kind].a,
    w = limits[name.kind].w;
  const e = target - name.q;
  const v = Math.sign(e) * min(w, sqrt(2 * a * 0.85 * abs(e)), 38 * abs(e));
  const acc = cap((v - name.v) * 120, a);
  const damping = 0.06 * cap(name.v / 0.06, 1),
    J = inertia[name.kind];
  // A finite correction, never an infinite reaction at wheel contact.
  // The chassis acceleration, the Seed torque on the carrier and the motor
  // torque sum at the bearing. Rotate freely under load until feedback catches up.
  // A bumper impulse can overpower the nominal motion profile. If the
  // predicted stopping point reaches a cable limit, request full braking.
  // The same available torque and traction caps still apply below.
  const over =
    abs(name.q) + (name.v * name.v) / (2 * a) > PI - 0.01 &&
    name.q * name.v > 0;
  const requested = over
    ? -Math.sign(name.v) * traction
    : J * (common ?? acc + alpha) + damping;
  name.torque = disabled
    ? 0
    : cap(requested, min(traction, yaw(name.v, requested)));
  if (!disabled && abs(requested) > abs(name.torque) + 1e-9)
    name.commandLimited += dt;
  name.v += dt * ((name.torque - damping) / J - alpha);
  name.q += dt * name.v;
  name.need = max(name.need, abs(name.torque));
  name.amps = amps(name.torque / (rev.eff * yawRatio));
  name.speed = max(name.speed, abs(name.v * yawRatio));
}
function axis(kind, value) {
  return {
    kind,
    q: value,
    v: 0,
    torque: 0,
    amps: 0,
    speed: 0,
    need: 0,
    peakReaction: 0,
    impulse: 0,
    overload: 0,
    burst: 0,
    longest: 0,
    excess: 0,
    commandLimited: 0,
    drift: 0,
  };
}
const travelTime = (q, target) =>
  travel(target - q.q, limits[q.kind].w, limits[q.kind].a, q.v);
function nearest(k, b, h) {
  const safe = abs(k.heading) <= PI - 0.01;
  return safe && Number.isFinite(gripTarget(k.heading, h.grip.q));
}
export function mount(
  b,
  { mass = 0.17, mu = 1, park = parkYaw, manual = false } = {},
) {
  const s = {
    ...C.setup,
    peakTip: 0,
    tipP: 0,
    tipWork: 0,
    headRate: 0,
    mu,
    peak: 0,
    peakLoad: 0,
    transportLoad: 0,
    b: 0.07366,
    mass,
    stiffness: 2500,
    open: 0.146,
    motors: Array.from({ length: 3 }, () => ({ w: 0, force: 0, angle: 0 })),
    M: Array.from({ length: 4 }, () => ({ v: 0, force: 0, angle: 0 })),
    time: 0,
    events: [],
    state: "empty",
    priming: true,
    early: false,
  };
  return {
    manual,
    s,
    t: 0,
    n: 0,
    clock: 0,
    shots: 0,
    p: null,
    canLoad: true,
    phase: "Empty",
    head: axis("head", park),
    grip: axis("grip", 0),
    headTarget: park,
    gripGoal: 0,
    twist: [0, 0, 0],
    upperGap: 1,
    lowerGap: 1,
    peakTilt: 0,
    peakOff: 0,
    peakCurrent: 0,
    draws: Array(6).fill(0),
    row: C.rows[0],
    plan: null,
    fire: null,
    primed: false,
    reason: "Awaiting Seed",
    ready: false,
    attempt: 0,
    since: 0,
    worstError: 0,
    free: 0,
    coast: 0,
  };
}
// SI chassis-local position and twist become inertial axes about a moving pivot.
// Spin in the index model is about the long (+Y) axis. In the barrel model
// that degree of freedom is rollRate and spin is transverse pitch rate.
export function accept(h, b, seed) {
  if (h.p || !h.canLoad || h.phase === "Fault") return false;
  const c = cos(b.a),
    d = sin(b.a),
    omega = b.omega ?? 0;
  const x = seed.x - pivot,
    y = seed.y,
    dx = c * x - d * y,
    dy = d * x + c * y;
  const p = {
    x: pivot + dx,
    y: dy,
    z: seed.z,
    vx: c * seed.vx - d * seed.vy - omega * dy,
    vy: d * seed.vx + c * seed.vy + omega * dx,
    vz: seed.vz,
    yaw: b.a + PI / 2 + seed.yaw,
    omega: omega + seed.omega,
    pitch: seed.pitch ?? 0,
    spin: seed.pitchRate ?? 0,
    rollRate: seed.rollRate ?? seed.spin,
    axial: true,
    contactBits: 0,
    theta: seed.theta ?? 0,
    peak: 0,
    mask: 0,
    fieldId: seed.fieldId,
  };
  const { s } = h;
  const { prev, next, vobs, I, req } = seed.ctrl;
  if (
    ![
      p.x,
      p.y,
      p.z,
      p.vx,
      p.vy,
      p.vz,
      p.yaw,
      p.omega,
      p.pitch,
      p.spin,
      p.rollRate,
      seed.east,
      seed.west,
      prev,
      next,
      vobs,
      I,
      req,
    ].every(Number.isFinite)
  )
    throw Error("Invalid Seed handoff");
  h.ctrl = { prev, next, vobs, I, req };
  // Horizontal receivers support vertical load through normal and
  // tangential contact. This estimates that load only in a measured,
  // centered hold. Calibrate height, wheel feedback and slip on hardware.
  const w = seed.weigh;
  const est = w ? w.sum / w.n : NaN;
  const std = w ? sqrt(max(0, w.sq / w.n - est * est)) : NaN;
  h.light = w?.n >= 10 && est > 0.16 && est <= 0.171 && std < 0.02;
  h.reactionEstimate = w ? { samples: w.n, mass: est, scatter: std } : null;
  // Keep the same power limit when the guide must push a full-width offset.
  h.lowHandoff = abs(seed.y) > 0.003;
  // Close offset Seeds over 600 ms to settle pitch before the aiming window.
  s.dur = h.lowHandoff ? 0.6 : C.setup.dur;
  s.M[0].v = seed.east;
  s.M[1].v = seed.west;
  if (seed.mass != null) s.mass = seed.mass;
  h.p = p;
  h.gripGoal = 0;
  // A centered broadside Seed already has two settled contacts in the
  // powered grip. Begin rotation as the unloaded alignment guides close.
  h.earlyTurn =
    (h.shots > 0 || abs(b.omega) > 0.045) &&
    !h.lowHandoff &&
    seed.settled >= 0.06 &&
    (seed.mask & 24) === 24 &&
    abs(seed.y) < 0.0015 &&
    abs(seed.vy) < 0.025 &&
    abs(seed.yaw) < 0.025 &&
    abs(seed.omega) < 0.12;
  h.closing = 0;
  h.t = 0;
  h.n = 0;
  h.trimAfter = 0;
  h.canLoad = false;
  h.plan = null;
  h.fire = null;
  h.ready = false;
  h.phase = "Holding";
  h.reason = "Closing guides";
  h.attempt = 0;
  h.since = 0;
  h.upperGap = h.lowerGap = 1;
  h.floor = 0;
  h.free = 0;
  h.coast = 0;
  h.worstError = 0;
  h.peakTilt = 0;
  h.peakOff = 0;
  return true;
}
export function localSeed(h, b) {
  const p = h.p;
  if (!p) return null;
  const c = cos(b.a),
    d = sin(b.a),
    x = p.x - pivot,
    y = p.y;
  return {
    x: pivot + c * x + d * y,
    y: c * y - d * x,
    z: p.z,
    yaw: wrap(p.yaw - b.a - PI / 2),
    pitch: p.pitch,
    theta: p.theta,
    fieldId: p.fieldId,
  };
}
function invalidate(h, reason) {
  h.plan = null;
  h.ready = false;
  h.reason = reason;
}
const capSpeed = (s, k) =>
  max(
    ...s.motors.map((o, i) => abs((o.w * 30) / PI - k.rpm * (i ? 1 : k.ratio))),
  );
export function recommend(h, b, g, command) {
  const { s, p, head, grip, t } = h;
  if (h.phase === "Feeding" || h.phase === "Fault") return;
  if (!!command.prime !== h.primed) {
    h.primed = !!command.prime;
    h.since = t;
    h.attempt = t;
    invalidate(h, "Preparing");
  }
  const rows = h.light && abs(b.omega) > 0.045 ? lightRows : C.rows;
  const interrupted = blocked(b, g);
  // Keep a reserve for changing pose during feed in addition to the
  // ballistic margins for both masses. These are planner assumptions.
  const dynamicGuard = min(
    0.09,
    0.05 * abs(b.omega) + 0.032 * hypot(b.ax || 0, b.ay || 0),
  );
  const passive = () => {
    if (!g || !Number.isFinite(track(b, g))) return;
    // While waiting on a shot solution, do not sweep the upper stage
    // through its harness relative to a still-rotated lower register.
    const reserve =
      abs(b.omega) > 0.12 || interrupted || command.traffic ? 0.85 : 0.12;
    const target = cap(passiveBearing(b, g), PI - reserve);
    h.headTarget = grip.q + cap(target - grip.q, PI - reserve);
  };
  // Back away from the cable stops before a predicted collision, even
  // when the nominal shot would fit. Reacquire aim when the hazard clears.
  if (
    command.traffic &&
    g &&
    max(abs(h.headTarget), abs(track(b, g))) > PI - 0.85
  ) {
    const a = cap(h.headTarget, PI - 0.85);
    h.headTarget = grip.q + cap(a - grip.q, PI - 0.85);
    return invalidate(h, "Clear nearby traffic");
  }
  if (
    h.lowHandoff &&
    h.closing >= s.dur - 1e-9 &&
    abs(p.pitch) > 0.075 &&
    !h.plan
  ) {
    passive();
    h.ready = false;
    h.reason = "Leveling Seed";
    return;
  }
  if (
    h.closing < s.dur - 1e-9 &&
    (h.lowHandoff || !h.primed || interrupted || command.traffic)
  ) {
    // Preposition only the independent upper head during registration.
    // The receiver remains open until sensed closure is complete.
    if (
      g &&
      h.primed &&
      !h.lowHandoff &&
      !command.traffic &&
      abs(b.omega) < 1 &&
      Number.isFinite(b.ax + b.ay)
    ) {
      const at = advance({ ...b, ax: 0, ay: 0 }, s.dur - h.closing + 0.4);
      const estimate = intercept(at, g, h.row.ks[0]);
      if (Number.isFinite(estimate) && abs(estimate) < PI - 0.25)
        h.headTarget = grip.q + cap(estimate - grip.q, approachLimit);
    }
    h.ready = false;
    h.reason = "Closing guides";
    return;
  }
  if (!h.primed) {
    passive();
    return invalidate(h, "Press Z to prepare");
  }
  if (interrupted) {
    passive();
    return invalidate(h, interrupted);
  }
  if (h.plan?.g !== g || h.headTarget !== h.plan?.heading) h.plan = null;
  if (!h.plan && t + 1e-7 >= h.attempt) {
    h.attempt = t + 0.05;
    // With dual contact confirmed before guide closure the axes have
    // already been accelerating together. Reserve 100 ms to settle.
    // Only the search time changes. All measured release gates still apply.
    // Only spend the extra compute when a coarse search interval
    // moves the robot by more than a Seed radius.
    const concurrent =
      h.earlyTurn && h.shots > 0 && hypot(b.vx, b.vy) * 0.05 > s.b;
    let preferExtraSettle = true;
    const feasible = (k, d) => {
      if (!nearest(k, b, h)) return false;
      const gripFinal = gripTarget(k.heading, grip.q);
      const delay = max(
        travelTime(head, k.heading),
        travelTime(grip, gripFinal) + (h.earlyTurn ? 0 : max(0, s.dur - t)),
        capSpeed(s, k) / 13000,
      );
      // A large broadside-to-end-on reorientation takes a tilted tip over
      // the fixed bank. Allow the held Seed time to settle before drawing down.
      const settle =
        abs(sin(gripFinal)) > 0.84 &&
        (abs(p.pitch) > 0.018 || abs(p.spin) > 0.06 || abs(b.omega) < 0.045)
          ? s.dur +
            (preferExtraSettle && abs(sin(gripFinal)) > 0.95 ? 1.55 : 1.2)
          : 0;
      return d + 1e-7 >= max(delay + (concurrent ? 0.1 : 0.15), settle - t);
    };
    // Schedule on controller ticks for the shorter turning window. Leave
    // an additional 10 mm of predicted clearance when using the load band.
    // The live confirmation still uses measured chassis state and both
    // calibration endpoints.
    // Reject short-lived grazing opportunities at the high error bound.
    const cfg = {
      start:
        rows === lightRows
          ? Math.ceil(60 * max(0.12, s.dur + 0.12 - t) - 1e-7) / 60
          : max(0.16, s.dur + (concurrent ? 0.1 : 0.16) - t),
      end: 2.15,
      step: concurrent || rows === lightRows ? 1 / 60 : 0.05,
      reserve: max(
        0.06,
        touchdown + dynamicGuard + (rows === lightRows ? 0.01 : 0),
      ),
    };
    let k = search(b, g, rows, feasible, cfg);
    if (!k && t < s.dur + 1.55) {
      // A closing window may still be usable with the normal dwell. Keep all
      // same live clearance checks and torque caps on this second search.
      preferExtraSettle = false;
      k = search(b, g, rows, feasible, cfg);
    }
    if (k) {
      if (h.manual) {
        k.heading = track(advance(b, k.wait + k.row.ks[0].t), g);
        k.lead = 0;
      }
      h.plan = { ...k, g, at: t + k.wait };
      h.row = k.row;
      h.headTarget = k.heading;
      h.gripGoal = gripTarget(k.heading, grip.q);
    }
  }
  if (!h.plan) {
    passive();
    return invalidate(h, "No window");
  }
  const remain = max(0, h.plan.at - t);
  if (
    !h.manual &&
    abs(b.omega) > 0.045 &&
    remain > (rows === lightRows ? 0.15 : 0.24) &&
    remain < 0.6 &&
    t >= (h.trimAfter ?? 0)
  ) {
    h.trimAfter = t + (rows === lightRows ? 0.033 : 0.1);
    const pose = advance(b, remain);
    // The IMU angular acceleration typically changes during a slew.
    // Project only a short continuation for the final bearing trim.
    if (rows === lightRows && abs(b.alpha) > 0.08) {
      const hold = min(0.09, remain);
      const dw = hold * b.alpha;
      pose.a += dw * (remain - hold / 2);
      pose.omega += dw;
    }
    const better = solve(pose, g, rows, {
      reserve: max(
        touchdown + dynamicGuard,
        confirm(pose, g, h.row, h.plan.heading) +
          (rows === lightRows ? 0.006 : 0.014),
      ),
    });
    if (better && nearest(better, b, h)) {
      const next = gripTarget(better.heading, grip.q);
      if (
        max(
          travelTime(head, better.heading),
          travelTime(grip, next),
          capSpeed(s, better) / 13000,
        ) +
          (rows === lightRows ? 0.065 : 0.15) <=
        remain
      ) {
        h.plan = { ...better, g, at: h.plan.at };
        h.headTarget = better.heading;
        h.gripGoal = next;
        h.row = better.row;
      }
    }
  }
  const k = h.plan;
  const reserve = confirm(advance(b, remain), g, h.row, k.heading);
  h.reserve = reserve;
  // Recheck the measured motion at every command tick. While turning,
  // reserve extra room for the lateral impulse imparted during feed.
  if (!h.manual && reserve < touchdown + dynamicGuard) {
    h.attempt = t;
    return invalidate(h, "Reacquiring");
  }
  const yawError = max(abs(k.heading - head.q), abs(h.gripGoal - grip.q));
  const aligned = yawError < 0.001 && abs(head.v) < 0.01 && abs(grip.v) < 0.01;
  const sat =
    capSpeed(s, h.row) < 10 &&
    s.M.slice(2).every((v) => abs(v.v - C.setup.high) < 0.035);
  const stable = p.mask & 8 && abs(p.vz) < 0.04 && p.z > 0.396 && p.z < 0.412;
  h.ready =
    h.closing >= s.dur - 1e-9 && remain < 1e-7 && aligned && sat && !!stable;
  if (!h.ready) {
    h.reason = aligned ? "Preparing" : "Leading";
    return;
  }
  h.reason = "Ready";
  if (!command.trigger) return;
  h.fire = {
    fieldId: p.fieldId,
    clock: h.clock,
    rollers: s.M.map((o) => o.v),
    feed: t,
    heading: head.q,
    pose: { x: b.x, y: b.y, a: b.a, vx: b.vx, vy: b.vy, omega: b.omega },
    g,
    lead: k.lead,
    reserve,
    rpm: k.rpm,
    ratio: k.ratio,
    yawError,
    rate: [head.v, grip.v],
    velocities: s.motors.map((o) => o.w),
    z: p.z,
  };
  h.phase = "Feeding";
  h.ready = false;
  h.reason = "Feeding";
}
function fail(h, why) {
  h.phase = "Fault";
  h.reason = why;
  h.ready = false;
  h.canLoad = false;
  h.fault = { reason: why, clock: h.clock, id: h.p?.fieldId };
}
// The operator can clear a false trip only while sensors agree that the
// Seed remains gripped and clear. Never reset joint velocities or relocate it.
export function recover(h, b) {
  if (
    h.phase !== "Fault" ||
    h.fire ||
    !h.p ||
    !(h.p.mask & 8) ||
    !["Centering limit", "Envelope limit"].includes(h.reason)
  )
    return false;
  if (max(abs(h.head.q), abs(h.grip.q), abs(h.head.q - h.grip.q)) > PI)
    return false;
  const check = { ...h, lowerGap: 1, upperGap: 1 };
  envelope(check, b);
  if (!(check.lowerGap > 0 && check.upperGap > 0)) return false;
  h.upperGap = check.upperGap;
  h.lowerGap = check.lowerGap;
  h.s.peakTip = h.s.tipP = 0;
  h.phase = "Holding";
  h.reason = "Recheck grip";
  h.ready = false;
  h.primed = false;
  h.plan = null;
  h.attempt = h.t + 0.25;
  h.headTarget = h.head.q;
  h.gripGoal = h.grip.q;
  return true;
}
// Sufficient separating planes against the two last feed rollers and the
// upper pickup tires while only the lower grip is being integrated. A
// nonpositive bound halts the model instead of moving through an obstacle.
const hr = cos((62 * PI) / 180),
  hz = sin((62 * PI) / 180),
  lr = cos((67 * PI) / 180),
  lz = -sin((67 * PI) / 180);
function envelope(h, b) {
  const { p, s } = h,
    K = s.layout;
  const ax = cos(p.yaw) * cos(p.pitch),
    ay = sin(p.yaw) * cos(p.pitch),
    az = sin(p.pitch);
  const support = (x, y, z) =>
    sqrt(
      s.b * s.b + (0.127 * 0.127 - s.b * s.b) * (x * ax + y * ay + z * az) ** 2,
    );
  const F = b.a + PI + h.head.q,
    c = cos(F),
    d = sin(F),
    r = hypot(K.entry, K.r);
  const tireHalf =
    0.0127 *
    abs(
      ((hr * K.entry) / r) * sin((K.tilt * PI) / 180) -
        hz * cos((K.tilt * PI) / 180),
    );
  const dx = p.x - pivot,
    dy = p.y;
  // While reacquiring during a large azimuth change, a tilted Seed's
  // low tip can approach the fixed index shaft before the head clears.
  // Maintain a 2 mm buffer there instead of blindly lowering for the
  // upper tires. Use the same conservative support as the safety check.
  h.floor = 0;
  for (const side of [-1, 1]) {
    const x = lr * side * cos(b.a),
      y = lr * side * sin(b.a);
    let innerGap =
      lr * 0.079905665 +
      lz * (0.32544 - p.z) -
      x * dx -
      y * dy -
      0.0127 -
      support(x, y, lz);
    // Near the tangent, refine the separating plane on the exact projected
    // ellipse instead of treating a negative conservative bound as contact.
    if (innerGap < 0.0015) {
      for (let j = 25; j <= 105; j++) {
        const angle = (j * PI) / 180;
        const a = cos(angle),
          z = -sin(angle),
          X = side * a * cos(b.a),
          Y = side * a * sin(b.a);
        const g =
          a * 0.079905665 +
          z * (0.32544 - p.z) -
          X * dx -
          Y * dy -
          0.0127 -
          support(X, Y, z);
        innerGap = max(innerGap, g);
      }
    }
    h.floor = max(h.floor, p.z + (0.002 - innerGap) / 0.92);
    if (h.lowerGap > innerGap) {
      h.lowWhen = h.t;
      h.lowZ = h.p.z;
      h.lowPitch = h.p.pitch;
    }
    h.lowerGap = min(h.lowerGap, innerGap);
    if (h.fire) continue;
    const u = (hr * (K.entry * c - side * K.r * d)) / r,
      v = (hr * (K.entry * d + side * K.r * c)) / r;
    let outerGap =
      hr * r +
      hz * (K.beltz - p.z) -
      u * dx -
      v * dy -
      0.0381 -
      tireHalf -
      support(u, v, hz);
    if (outerGap < 0.002) {
      // Search for a separating plane against the finite tilted cylinder.
      const phi = (K.tilt * PI) / 180,
        X = K.entry * c - side * K.r * d - dx,
        Y = K.entry * d + side * K.r * c - dy,
        Z = K.beltz - p.z;
      const ux = sin(phi) * c,
        uy = sin(phi) * d,
        uz = -cos(phi);
      let a = Math.atan2(v, u),
        e = (62 * PI) / 180;
      for (let angle = 0.3; angle > 0.001; angle *= 0.5) {
        const aa = a,
          ee = e;
        for (let j = -1; j <= 1; j++)
          for (let k = -1; k <= 1; k++) {
            const A = aa + j * angle,
              E = ee + k * angle,
              x = cos(A) * cos(E),
              y = sin(A) * cos(E),
              z = sin(E);
            const h = x * ux + y * uy + z * uz;
            const gap =
              x * X +
              y * Y +
              z * Z -
              0.0381 * sqrt(max(0, 1 - h * h)) -
              0.0127 * abs(h) -
              support(x, y, z);
            if (gap > outerGap) {
              outerGap = gap;
              a = A;
              e = E;
            }
          }
      }
    }
    h.upperGap = min(h.upperGap, outerGap);
  }
}
function tick(h, b, dt) {
  const { s, p, ctrl, head, grip, t } = h;
  // When the cable stop precludes co-turning, let the upper cross first.
  // Draw down for upper clearance, then lift over the final fixed shaft.
  const crossing = h.headTarget < -PI / 2 + 0.015;
  // Follow measured head acceleration only during torque clipping or
  // recapture. The lower servo still sees the complete shaft load,
  // inertia, traction ceiling and available torque at its own speed.
  const priorVelocity = head.v;
  const common = bridge(h, b.alpha ?? 0);
  servo(head, h.headTarget, dt, b.alpha ?? 0, h.disabled, common);
  servo(
    grip,
    (!h.earlyTurn && h.closing < s.dur - 1e-9) || (crossing && head.q > -0.45)
      ? 0
      : h.gripGoal,
    dt,
    b.alpha ?? 0,
    h.disabled,
    common !== null || h.fire?.brakeAt != null
      ? (head.v - priorVelocity) / dt +
          (b.alpha ?? 0) +
          (head.q - head.v * dt - grip.q + h.gripGoal - h.headTarget) * 3600 +
          (priorVelocity - grip.v) * 120
      : common,
  );
  h.twist[0] = max(h.twist[0], abs(head.q));
  h.twist[1] = max(h.twist[1], abs(grip.q));
  h.twist[2] = max(h.twist[2], abs(head.q - grip.q));
  if (max(...h.twist) > PI + 1e-6) return fail(h, "Cable stop");
  // The first roll of the lower grips is still reversible. Under an IMU
  // transient brake both drives while the Seed remains on the lower pair.
  // Never retract across the upper wheels or reseat by assignment.
  if (
    h.fire &&
    !h.disabled &&
    p.mask & 8 &&
    !p.entry &&
    !p.contactBits &&
    t - h.fire.feed < 0.025 &&
    (hypot(b.ax, b.ay) > 1.5 || abs(b.alpha) > 8)
  ) {
    h.fire.brakeAt ??= t;
    h.reason = "Braking receiver";
  }
  if (h.fire?.brakeAt != null && !h.disabled && !(h.n % 12)) {
    const quiet =
      hypot(b.ax, b.ay) < 1 && abs(b.alpha) < 1 && abs(b.omega) < 0.95;
    const seated =
      p.mask & 8 &&
      !p.entry &&
      !p.contactBits &&
      abs(p.vz) < 0.04 &&
      abs(p.z - 0.4) < 0.003 &&
      abs(p.pitch) < 0.07;
    ctrl.req = cap((0.395 - p.z) * 40 - 0.25 * p.vz, 1);
    if (seated && t - h.fire.brakeAt > (abs(b.omega) > 0.95 ? 0.22 : 0.45)) {
      // A prolonged turn or full-stick reversal needs a fresh solution.
      // Keep the same gripped Seed, all motor states and the live chassis.
      h.fire = null;
      h.phase = "Holding";
      h.attempt = t + 0.05;
      invalidate(h, "Reacquiring");
    } else if (seated && quiet) {
      delete h.fire.brakeAt;
      h.reason = "Feeding";
    }
  }
  const held = !h.fire;
  const a = b.a + (held ? grip.q + PI / 2 : head.q + PI);
  s.time = t;
  s.turretYaw = a - PI;
  s.headRate = b.omega + (held ? grip.v : head.v);
  // Until the Seed clears the receiving tires and tip fences, retain
  // the actual lower axis even if its symmetric orientation differs by π.
  s.gripYaw = held ? undefined : b.a + grip.q + PI / 2;
  s.gripRate = b.omega + grip.v;
  s.gripOnly = held;
  s.state = held ? "hold" : "fire";
  s.reaction = 0;
  s.upperReaction = 0;
  if (held && !h.disabled && !(h.n % 12)) {
    const z = ctrl.next;
    ctrl.next = Math.round(p.z * 2000) / 2000;
    const draw = h.plan && h.plan.at - t <= C.setup.span;
    const raise =
      !draw && h.plan && (h.earlyTurn || t >= s.dur)
        ? crossing && head.q - grip.q > -0.58
          ? -0.0035
          : 0.0025 * min(1, abs(grip.q) / 0.45)
        : 0;
    // Blend back to the calibrated firing height as centering finishes.
    const low = h.lowHandoff
      ? min(1, max(0, (1.35 - h.closing / s.dur) / 0.4))
      : 0;
    // Lower the gripped Seed only while its tilted end can approach an upper tire.
    const prior =
      C.setup.ref -
      (C.setup.ref - 0.395 + min(0.002, max(0, h.peakOff - 0.012) * 0.4)) *
        low +
      raise -
      (draw ? C.setup.draw : 0);
    const upperRisk =
      (h.lowHandoff || (!draw && abs(p.pitch) > 0.075)) &&
      abs(sin(head.q - grip.q)) < 0.86;
    const err =
      max(
        crossing && head.q - grip.q > -0.58 ? h.floor : 0,
        upperRisk
          ? max(0.391, prior - 0.09 * max(0, abs(p.pitch) - 0.075))
          : prior,
      ) - z;
    ctrl.vobs += (z - ctrl.prev - 0.005 * ctrl.vobs) / 0.017;
    ctrl.prev = z;
    if (abs(err) < 0.009) ctrl.I = cap(ctrl.I + 20 * err * 0.005, 0.04);
    ctrl.req = cap(48 * err + ctrl.I - 0.32 * ctrl.vobs, 1);
  }
  const alpha = b.alpha ?? 0;
  const cx = pivot * cos(b.a),
    cy = pivot * sin(b.a);
  const travel = 0.146 - s.guide,
    frac = max(0, min(1, h.closing / s.dur));
  s.open = s.guide + travel * 0.5 * (1 + cos(PI * frac));
  s.closeSpeed = h.disabled ? 0 : (travel * 0.5 * PI * sin(PI * frac)) / s.dur;
  if (!h.disabled) h.closing += dt;
  p.mask = 0;
  axial(s, p, dt, {
    ax: (b.ax || 0) - cx * b.omega ** 2 - cy * alpha,
    ay: (b.ay || 0) - cy * b.omega ** 2 + cx * alpha,
  });
  if (held) h.registrationPeak = max(h.registrationPeak ?? 0, s.peakTip);
  if (!Number.isFinite(s.tipP + s.peakTip) || s.tipP > 0.55 || s.peakTip > 15)
    return fail(h, "Centering limit");
  if (held && !(p.mask & 8)) return fail(h, "Grip lost");
  if (held) {
    h.peakOff = max(h.peakOff, hypot(p.x - pivot, p.y));
    h.peakTilt = max(h.peakTilt, abs(p.pitch));
    envelope(h, b);
    if (h.lowerGap <= 0 || h.upperGap <= 0) return fail(h, "Envelope limit");
  }
  if (!held && p.z < 0.48) {
    envelope(h, b);
    if (h.lowerGap <= 0) return fail(h, "Lower bank");
  }
  // Resolve contact reactions on both independent shafts at this step.
  // A sharp load can momentarily exceed the motor torque and displace the head.
  for (const q of [head, grip]) {
    const load = q === head ? s.upperReaction : s.reaction;
    q.v -= (dt * load) / inertia[q.kind];
    q.peakReaction = max(q.peakReaction, abs(load));
    q.impulse += abs(load) * dt;
    if (abs(load) > traction) {
      q.overload += dt;
      q.burst += dt;
      q.longest = max(q.longest, q.burst);
      q.excess += dt * (abs(load) - traction);
    } else q.burst = 0;
    if (!held)
      q.drift = max(
        q.drift,
        abs(q.q - (q === head ? h.fire.heading : h.gripGoal)),
      );
  }
  if (!Number.isFinite(head.need + grip.need + head.v + grip.v))
    return fail(h, "Nonfinite yaw");
  if (!held) {
    const mismatch = abs(sin(head.q - grip.q + PI / 2));
    h.worstError = max(h.worstError, mismatch);
    if (h.worstError > 0.002) return fail(h, "Receiver skew");
  }
  drive(h, dt, held);
  h.free = p.mask ? 0 : h.free + dt;
  h.coast = max(h.coast, h.free);
  h.n++;
  h.t = h.n * dt;
  if (p.bore <= 0) return fail(h, "Bore collision");
  if (p.out) {
    if (p.contactBits !== 7 || !h.fire)
      return fail(h, "Incomplete wheel contact");
    const pose = advance(b, dt),
      origin = hub(pose),
      f = (h.exit = {
        x: origin.x + p.x - pivot,
        y: origin.y + p.y,
        z: p.z,
        vx: origin.vx + p.vx,
        vy: origin.vy + p.vy,
        vz: p.vz,
        axis: axisFor(p.yaw, p.pitch),
        spin: p.spin,
        omega: p.omega,
        axialSpin: p.rollRate - p.omega * sin(p.pitch),
        mass: s.mass,
        g: h.fire.g,
      });
    h.phase = "Released";
    h.reason = "In flight";
    h.delay = h.t - h.fire.feed;
    return;
  }
  if (
    p.z < 0.33 ||
    p.z > 0.88 ||
    hypot(p.x - pivot, p.y) > 0.5 ||
    (h.fire && h.t - h.fire.feed > 0.8)
  )
    return fail(h, "Feed failure");
}

// Use exactly the same finite power and drag laws with or without a Seed.
function drive(h, dt, held, empty = false, cmd = {}) {
  const { s, head, grip, t, ctrl } = h;
  const currents = [head.amps, grip.amps];
  const { rpm, ratio } = h.row;
  s.M.forEach((o, i) => {
    if (empty && i < 2 && cmd.activeGrip) {
      const v = i === 0 ? cmd.east : cmd.west;
      if (Number.isFinite(v)) o.v = v;
      o.angle += (dt * o.v) / R;
      currents.push(0);
      return;
    }
    const J = i < 2 ? C.setup.inertiaL : C.setup.inertiaU,
      target = empty
        ? i < 2
          ? cmd.park
            ? 0
            : 1
          : h.primed
            ? C.setup.high
            : 0
        : i < 2
          ? held || h.fire?.brakeAt != null
            ? ctrl.req
            : C.setup.low
          : C.setup.high;
    const tau = h.disabled
      ? 0
      : cap(
          (J * (target - o.v)) / ((i < 2 ? 0.0032 : 0.008) * R),
          feed(i, o.v, t, held, target),
        );
    currents.push(amps((tau * gear(i)) / rev.eff));
    o.v += (dt * (tau - 0.008 * cap(o.v / 0.03, 1) - o.force * R) * R) / J;
    o.angle += (dt * o.v) / R;
    o.force = 0;
  });
  h.peakCurrent = max(
    h.peakCurrent,
    currents.reduce((a, b) => a + b, 0),
  );
  currents.forEach((a, i) => (h.draws[i] = max(h.draws[i], a)));
  s.motors.forEach((o, i) => {
    const target = h.primed ? (rpm * (i ? 1 : ratio) * PI) / 30 : 0;
    o.w +=
      (dt *
        ((h.disabled ? 0 : cap(0.08 * (target - o.w), 0.48)) -
          o.force * 0.0508 -
          0.00005 * o.w)) /
      0.000240225;
    o.angle += dt * o.w;
    o.force = 0;
  });
}
// Only the independent receiving grip returns to align with the fixed bend.
// The firing head continues tracking the goal. No homing between shots.
// A continuous target bearing can cross the ±π cable limit while the
// receiver reopens. Start the long legal slew during the approach instead of
// waiting for an impossible wrap just as the next Seed reaches the barrel.
function passiveBearing(b, g) {
  const now = track(b, g);
  if (abs(now) < PI - 1.5 || abs(b.omega) > 0.15) return cap(now, PI - 0.01);
  const future = track(advance(b, 1.65), g);
  return cap(abs(now - future) > PI ? future : now, PI - 0.01);
}
// While the receiver reopens, pre-position the independent head and
// accelerate the wheels for the next feasible release. This is advisory:
// the loaded controller must still solve and verify the actual shot.
function preAim(h, b, g) {
  if (blocked(b, g)) return NaN;
  const delay =
    C.setup.dur + 0.42 + max(0, C.setup.dur - (h.openTime ?? C.setup.dur));
  const pose = advance(b, delay);
  const plan = solve(pose, g, C.rows, { reserve: 0.06, refine: false });
  if (plan) h.row = plan.row;
  return plan?.heading ?? intercept(pose, g, h.row.ks[0]);
}
function emptyTick(h, b, g, cmd) {
  const { head, grip, s } = h;
  h.primed = !h.disabled && !!cmd.prime && !cmd.park;
  if (cmd.park) h.headTarget = parkYaw;
  else if (g && h.primed) {
    const reserve = abs(b.omega) > 0.12 ? 0.85 : 0.15;
    if (h.preGoal !== g || h.clock >= h.preNext) {
      h.preGoal = g;
      h.preNext = h.clock + 0.075;
      h.preTarget = !cmd.traffic ? preAim(h, b, g) : NaN;
    }
    const predicted = h.preTarget;
    const target = cap(
      Number.isFinite(predicted) && !cmd.traffic
        ? predicted
        : passiveBearing(b, g),
      min(approachLimit, PI - reserve),
    );
    h.headTarget = grip.q + cap(target - grip.q, PI - reserve);
  }
  // An idle, unloaded head needs braking room when the chassis turns.
  // Hold the nearest safe angle. Never ask the loaded launcher to home.
  else if (!h.disabled) h.headTarget = cap(h.headTarget, PI - 0.9);
  servo(head, h.headTarget, step, b.alpha ?? 0, h.disabled);
  servo(grip, 0, step, b.alpha ?? 0, h.disabled);
  h.twist[0] = max(h.twist[0], abs(head.q));
  h.twist[1] = max(h.twist[1], abs(grip.q));
  h.twist[2] = max(h.twist[2], abs(head.q - grip.q));
  if (max(...h.twist) > PI + 1e-6) return fail(h, "Cable stop");
  h.canLoad =
    !h.disabled &&
    !cmd.park &&
    abs(grip.q) < 0.0005 &&
    abs(grip.v) < 0.005 &&
    s.open >= 0.146 - 1e-9;
  h.phase = h.canLoad ? "Empty" : "Recovering";
  h.reason = h.disabled
    ? "Disabled"
    : cmd.park
      ? "Parking"
      : h.canLoad
        ? "Awaiting Seed"
        : "Opening receiver";
  drive(h, step, true, true, cmd);
}
export function update(h, b, g, command = {}) {
  h.disabled = !!(b.disabled || command.disabled);
  if (!h.disabled && command.recover) recover(h, b);
  if (h.phase === "Fault") return null;
  if (h.disabled) {
    h.primed = false;
    h.canLoad = false;
    invalidate(h, "Disabled");
  }
  if (!h.disabled && h.p && h.n % 40 === 0) recommend(h, b, g, command);
  let flight = null;
  for (let i = 0; i < 20; i++) {
    h.clock += step;
    if (h.p) {
      tick(h, advance(b, i * step), step);
      if (h.exit) {
        h.preGoal = null;
        flight = h.exit;
        flight.fieldId = h.p.fieldId;
        flight.age = 0;
        flight.remaining = (19 - i) * step;
        flight.heading = h.head.q;
        flight.delay = h.delay;
        flight.contactBits = h.p.contactBits;
        flight.bore = h.p.bore;
        h.lastFire = h.fire;
        h.exit = null;
        h.shots++;
        h.gripGoal = 0;
        h.fire = null;
        h.p = null;
        h.plan = null;
        h.phase = "Recovering";
        h.canLoad = false;
        h.openTime = 0;
      }
    } else {
      if (h.openTime != null && !h.disabled) {
        h.openTime += step;
        const u = min(1, h.openTime / h.s.dur);
        h.s.open = h.s.guide + (0.146 - h.s.guide) * 0.5 * (1 - cos(PI * u));
      }
      emptyTick(h, b, g, command);
    }
    if (h.phase === "Fault") return flight;
  }
  return flight;
}
