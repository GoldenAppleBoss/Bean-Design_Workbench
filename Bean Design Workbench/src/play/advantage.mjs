// Joint centres measured in the AdvantageScope component GLBs, in metres.
// Travel limits and target poses per Team 6328 RobotCode2025Public and
// RobotCode2026Public. Only the end stops and measured geometry are fixed.
// Contact speeds, grip, settling and shot scatter are model parameters.
export const rad = Math.PI / 180;
const { sin, cos, hypot, PI, abs, max, min } = Math;
const clip = (x, l = 0, h = 1) => max(l, min(h, x));
const toward = (x, target, rate) => x + clip(target - x, -rate / 60, rate / 60);
const ease = (x) => ((x = clip(x)), x * x * (3 - 2 * x));
const mix = (x, y, u) => x.map((v, i) => v + (y[i] - v) * u);
const local = (b, p) => [
  (p.x - b.x) * cos(b.a) + (p.y - b.y) * sin(b.a),
  (p.y - b.y) * cos(b.a) - (p.x - b.x) * sin(b.a),
  p.z || 0,
];
export const mechanism = (b) => b.m.mechanism || b.m.id;
export function set6328(b) {
  b.darwin = mechanism(b) === "darwin";
  b.manta = mechanism(b) === "manta";
  if (b.darwin) {
    b.hoodAngle = b.hoodTarget = 10 * rad;
  }
  if (b.manta)
    b.ma = {
      travel: 0.025,
      wrist: 10.5 * rad,
      ground: 100 * rad,
      arm: 35 * rad,
      transfer: null,
      tunnel: 0,
      algae: 0,
      mode: "Indexed",
      ready: false,
    };
}
export const maxSlam = 145.8170667799 * rad,
  minSlam = 17.4088627799 * rad;
export const darwinFront = (a) =>
  0.316992 +
  0.1829816 * cos(a) +
  (0.1829816 * sin(a) - 0.0607822) / Math.tan(70 * rad) +
  0.1724406;
const table = [
  [1.12, 10],
  [1.52, 20],
  [2.01, 23],
  [2.73, 26],
  [3.51, 29],
  [3.93, 32],
  [4.4, 34],
  [4.68, 36],
  [4.9, 38],
];
export function hoodTarget(b, p) {
  if (!p) return 10 * rad;
  let d = hypot(b.x - 0.151 * cos(b.a) - p.x, b.y - 0.151 * sin(b.a) - p.y);
  for (let i = 1; i < table.length; i++) {
    const [x, a] = table[i - 1],
      [y, v] = table[i];
    if (d <= y) return rad * (a + (v - a) * clip((d - x) / (y - x)));
  }
  return 38 * rad;
}
export function rotateHood(b, p) {
  b.hoodTarget = hoodTarget(b, p);
  const id = b.teamFuel?.id;
  if (id === "op26") b.hoodTarget = clip(b.hoodTarget, 16.5 * rad, 50.5 * rad);
  if (id === "windup26") b.hoodTarget = clip(b.hoodTarget, 12 * rad, 36 * rad);
  if (id === "poofs26") b.hoodTarget = clip(b.hoodTarget, 0, 48.5 * rad);
  if ((id === "downpour" || id === "bear26") && p) {
    // Send a steep reverse shot across the wheel at short range when facing the hub.
    const dx = p.x - b.x,
      dy = p.y - b.y;
    if (hypot(dx, dy) < 3.15 && dx * cos(b.a) + dy * sin(b.a) > 0)
      b.hoodTarget = -10 * rad;
  }
  if (!b.feeding) b.hoodAngle = toward(b.hoodAngle, b.hoodTarget, 135 * rad);
}
// Late-season short robot. The ball enters below the back roller, travels
// against the drum and leaves on the tangent selected by the movable hood.
export function darwinPoints(angle, y) {
  const pt = (x, z) => [x, y, z];
  const path = [
    pt(0.738, 0.075),
    pt(0.605, 0.076),
    pt(0.536, 0.122),
    pt(0.504, 0.191),
    pt(0.477, 0.257),
    pt(0.429, 0.321),
    pt(0.37, 0.349),
    pt(0.298, 0.316),
    pt(0.219, 0.307),
    pt(0.095, 0.292),
    pt(-0.014, 0.279),
    pt(-0.065, 0.273),
    pt(-0.113, 0.276),
    pt(-0.15, 0.306),
    pt(-0.171, 0.35),
    pt(-0.169, 0.399),
    pt(-0.153, 0.45),
  ];
  for (let i = 0; i <= 5; i++) {
    let q = (angle * i) / 5;
    path.push(pt(-0.264 + 0.113 * cos(q), 0.486 + 0.113 * sin(q)));
  }
  const last = path.at(-1);
  path.push(pt(last[0] - 0.117 * sin(angle), last[2] + 0.117 * cos(angle)));
  return path;
}
export const mantaZ = [0, 0.49, 0.81, 1.21, 1.81];
const pitch = [0, 0, -20, -20, -48].map((d) => d * rad);
export const stageX = (h) => 0.0825 + (0.23495 + h) * cos(82 * rad);
export const stageZ = (h) => 0.029 + (0.23495 + h) * sin(82 * rad);
const travelFor = (z) => clip((z - 0.029) / sin(82 * rad) - 0.23495, 0, 1.584);
function coralGoal(level) {
  let a = pitch[level];
  return [
    level === 1
      ? 0.48
      : travelFor(mantaZ[level] + 0.107 + 0.267 * cos(PI / 2 + a)),
    a,
  ];
}
export function mantaDock(level) {
  const [h, w] = coralGoal(level);
  return stageX(h) + 0.335 * cos(w) + (level === 4 ? 0.12 : 0.15);
}
export function mantaIndex(b, p) {
  const from = local(b, p),
    rear = p.type === "coral";
  if (!p.z) from[2] = rear ? 0.065 : 0.203;
  if (p.source) from[2] = 0.98;
  b.ma.transfer = {
    from,
    station: !!p.source,
    coral: rear,
    t: 0,
    high: from[2] > 0.44,
    duration: rear ? (p.source ? 0.49 : 0.69) : 0.33,
  };
  b.ma.ready = false;
}
export function handleManta(b) {
  const q = b.ma,
    f = q.transfer,
    score = b.goal && b.load && !f;
  let h = 0.025,
    w = 10.5 * rad,
    ground = 100 * rad;
  q.mode = b.load ? "Indexed" : "Receive";
  if (b.engaged) {
    ground = 70 * rad;
    w = -10 * rad;
    q.mode = "Cage";
  } else if (f) {
    if (!f.coral) {
      h = f.high ? travelFor(f.from[2] - 0.03) : 0.075;
      w = f.high ? -55 * rad : -78 * rad;
    }
    if (!f.station && f.coral && f.t < 0.285) ground = 5 * rad;
    if (
      abs(q.travel - h) < 0.045 &&
      abs(q.wrist - w) < 0.14 &&
      (!f.coral || f.station || q.ground < 0.24 || f.t > 0.26)
    )
      f.t += 1 / 60;
    q.mode = !f.coral
      ? "Grasp algae"
      : f.t < f.duration - 0.21
        ? f.station
          ? "Funnel"
          : "Ground transfer"
        : f.t < f.duration - 0.115
          ? "Hard stop"
          : "Back-index";
    if (f.t >= f.duration) q.transfer = null;
  } else if (b.placing?.guided) {
    h = q.travel;
    w = q.wrist;
    q.mode = "Dispense";
  } else if (
    (b.type === "coral" && score) ||
    (b.live && b.manualHeight && !score && !b.intaking)
  ) {
    [h, w] = coralGoal(b.set);
    if (b.set === 1) ground = 90 * rad;
    q.mode = "Raise L" + b.set;
  } else if (b.load && b.type === "algae") {
    [h, w] = !score
      ? [0.1, -40 * rad]
      : b.goal.processor
        ? [0.21, -70 * rad]
        : [1.584, 0];
    q.mode = !score
      ? "Retain algae"
      : b.goal.processor
        ? "Processor"
        : "Barge throw";
  } else if (
    (b.intaking || (b.seek && b.action === "Intake")) &&
    b.mode === "coral" &&
    (b.live || b.ground || (b.seek && !b.seek.source))
  ) {
    ground = 5 * rad;
    q.mode = "Floor intake";
  } else if (b.intaking && b.mode === "algae") {
    h = b.reefPickup ? travelFor(b.reefPickup.p.z - 0.03) : 0.075;
    w = (b.reefPickup ? -55 : -78) * rad;
  }
  // Keep the wrist clear of the elevator brace while passing it.
  if (w < -25 * rad && h > 0.9 && q.travel < 0.85) w = -10 * rad;
  if (h < 0.85 && q.wrist < -27 * rad && q.travel > 0.87) {
    h = 0.89;
    w = -10 * rad;
  }
  q.travel = toward(q.travel, h, 2.28);
  q.wrist = toward(q.wrist, w, 215 * rad);
  q.ground = toward(q.ground, ground, 305 * rad);
  q.arm = b.hang?.cageAngle ?? 35 * rad;
  q.ready =
    !q.transfer &&
    !!score &&
    abs(q.travel - h) < 0.007 &&
    abs(w - q.wrist) < 0.018 &&
    (b.type !== "coral" ||
      (abs(q.travel - coralGoal(b.set)[0]) < 0.007 &&
        abs(q.wrist - pitch[b.set]) < 0.018));
  if (q.ground < 1) b.roller += 0.91;
  if (f || b.intaking || b.placing)
    q.tunnel += f && f.t > f.duration - 0.115 ? -0.29 : 0.73;
  if (b.mode === "algae" && (b.intaking || b.load || b.feeding))
    q.algae += b.feeding ? 1.35 : 0.57;
  b.deploy = clip((100 - q.ground / rad) / 95);
  b.elevator = stageZ(q.travel);
}
export function wristPoint(q, x, z = 0) {
  return [
    stageX(q.travel) + x * cos(q.wrist) - z * sin(q.wrist),
    0,
    stageZ(q.travel) + x * sin(q.wrist) + z * cos(q.wrist),
  ];
}
export function mantaPiece(b) {
  const q = b.ma,
    f = q.transfer;
  const algae = b.type === "algae";
  const held = algae ? wristPoint(q, 0.1798, 0.3114) : wristPoint(q, 0.09144);
  if (!f) return [...held, q.wrist];
  const t = clip(f.t / f.duration);
  if (algae) return [...mix(f.from, held, ease(t)), 0];
  const line = f.station
    ? [f.from, [-0.29, 0, 0.745], [-0.185, 0, 0.462], [-0.116, 0, 0.287]]
    : [
        f.from,
        [-0.6, 0, 0.101],
        [-0.499, 0, 0.214],
        [-0.324, 0, 0.314],
        [-0.116, 0, 0.287],
      ];
  line.push(
    wristPoint(q, -0.062),
    wristPoint(q, 0.081),
    wristPoint(q, 0.147),
    held,
  );
  let v = t * (line.length - 1),
    i = min(Math.floor(v), line.length - 2);
  return [
    ...mix(line[i], line[i + 1], v - i),
    f.station
      ? -0.87 * (1 - ease(t / 0.49)) + q.wrist * ease(t / 0.49)
      : q.wrist * ease(t / 0.62),
  ];
}
export function mantaThrow(b) {
  const hold = wristPoint(b.ma, 0.1798, 0.3114);
  return [
    hold,
    [hold[0] + 0.05, 0, hold[2] + 0.092],
    [hold[0] + 0.112, 0, hold[2] + 0.216],
  ];
}
export function guidedPose(f) {
  const u = clip(f.age / f.length),
    dist = u * (0.55 + 0.45 * u);
  return [
    f.x0 + (f.x - f.x0) * dist,
    f.y0 + (f.y - f.y0) * dist,
    f.z0 + (f.z - f.z0) * dist + f.arc * dist * (1 - dist),
    f.startA +
      Math.atan2(sin(f.bearing - f.startA), cos(f.bearing - f.startA)) * dist,
    f.wrist + (f.finishAngle - f.wrist) * ease((u - 0.5) * 2),
  ];
}
