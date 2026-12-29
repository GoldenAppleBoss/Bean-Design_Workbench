// Local mechanism coordinates for 254's Gadgeteer. Each sample reconstructs
// its state at absolute time, so reverse scrubbing never integrates twice.
import { coast } from "./math.mjs";
import {
  bore,
  cargoPos,
  loadCargo,
  panelPose,
  mailbox,
  insertPose,
  capturedPanel,
  floorOffset,
} from "./mechanisms.mjs";
import { advanceHang } from "./climbing.mjs";
import { interviews } from "./interviews.mjs";

const { PI, sin, cos, min, max } = Math;
const clamp = (v, hi = 1) => max(0, min(hi, v));
const ease = (u) => ((u = clamp(u)), u * u * (3 - 2 * u));
const rad = PI / 180;
const shaft = 6.7056 / 0.044,
  jaw = 1.28 / 0.031,
  feed = 1.26 / 0.031;
const steps = (rows) =>
  rows.map(([title, duration, note]) => ({ title, note, duration }));
function reset(b, type) {
  Object.assign(b, {
    type,
    mode: type,
    hang: null,
    engaged: 0,
    lift: 0,
    load: 0,
    panelReserve: false,
    panelRoll: 0,
    panelExtension: 0,
    pickup: null,
    returning: null,
    placing: null,
    deploy: 0,
    roller: 0,
    upfeed: 0,
    belt: 0,
    rpm: 0,
    rotor: 0,
    spin: 0,
    goalRpm: 0,
    turretYaw: 0,
    turretRate: 0,
    hoodAngle: 0.56,
    hoodTarget: 0.56,
    intaking: false,
    feeding: null,
    cargo: [],
  });
}
// Integrate the same 5080 rpm/s acceleration and 3700 rpm/s coast as flow.mjs.
function flywheel(b, time, off, rpm) {
  const t = max(0, time),
    u = min(t, off),
    r = min(u, rpm / 5080),
    v = clamp(t - off, rpm / 3700);
  b.rpm = max(0, r * 5080 - 3700 * v);
  b.goalRpm = t > 0 && t < off ? rpm : 0;
  b.spin = b.rpm / rpm;
  b.rotor = ((2540 * r * r + rpm * (u - r) + rpm * v - 1850 * v * v) * PI) / 30;
}
function lift(b, t) {
  // Reuse the match seal profile without advancing the live match clock.
  // The fixed plate does not move when the chassis rises.
  const padX = b.dock?.padX ?? 0.453;
  const proxy = {
    m: b.m,
    chop: true,
    dock: { padX, x: 0, y: 0, a: 0, seat: 2 },
    x: 0,
    y: 0,
    a: 0,
    vx: 0,
    vy: 0,
    omega: 0,
    engaged: clamp(t, 3.96) - 1 / 60,
  };
  advanceHang({ key: "heist", demo: true }, proxy);
  b.hang = proxy.hang;
  b.lift = proxy.lift;
  b.engaged = proxy.engaged;
  return [
    {
      type: "plate",
      pos: [padX, 0, 1.67 - floorOffset],
      rotation: [0, 0, 0],
      scale: [0.33, 0.33, 0.0127],
      held: false,
    },
  ];
}
function carriage(b, x, z, pitch) {
  b.returning = { age: 0, start: [x, 0, z, pitch], held: false };
}
export function chopManual(b, p) {
  reset(b, "panel");
  if (p.climb > 0) return lift(b, 3.96 * clamp(p.climb / 100));
  b.deploy = clamp((p.intake || 0) / 100);
  b.roller = b.rotor = b.upfeed = b.panelRoll = (p.drive || 0) * rad;
  b.belt = (b.upfeed * 0.031) / 0.0762;
  b.turretYaw = max(-2 * PI, min(2 * PI, (p.turret || 0) * rad));
  b.hoodAngle = b.hoodTarget = (90 - (p.hood ?? 58)) * rad;
  b.panelExtension = clamp((p.extension || 0) / 100);
  carriage(
    b,
    0.15 + 0.61 * b.panelExtension,
    0.49 + (p.elevator ?? 0.57 / 0.0254) * 0.0254,
    (p.arm || 0) * rad,
  );
  return [];
}
function bubble(b, t) {
  reset(b, "bubble");
  const take = 0.4,
    index = take + 0.37,
    aiming = index + 0.14,
    feedAt = aiming + 0.69;
  const speedRPM = 2198.13,
    speed = (speedRPM * 2 * PI * 0.0381 * 0.84) / 60;
  // Fitted to the same district as the Playground demonstration. The hood's
  // shot vector is the tangent at the end of the moving transfer path.
  const dt = feedAt + 0.095 + 0.0891579;
  const yaw = -1.5969165,
    hood = 0.66748;
  b.deploy = clamp(t / 0.4065) - clamp((t - 0.61) / 0.4065);
  b.intaking = t < take;
  b.roller = shaft * clamp(t - 0.08, 0.67);
  b.upfeed =
    feed * clamp(t, index) + (2.62 / 0.031) * clamp(t - feedAt, dt - feedAt);
  b.belt = (b.upfeed * 0.031) / 0.0762;
  const rotate = clamp((t - aiming) * 7, -yaw) - clamp((t - dt) * 7, -yaw);
  b.turretYaw = -rotate;
  b.hoodAngle = b.hoodTarget =
    0.56 +
    clamp((t - aiming) * 2.22, hood - 0.56) -
    clamp((t - dt) * 2.22, hood - 0.56);
  flywheel(b, t - aiming, dt - aiming, speedRPM);
  const piece = (pos, held = false) => [
    { type: "bubble", pos, held, rotation: [0, (0.919 - pos[0]) / 0.0889, 0] },
  ];
  const start = [0.681, 0, 0.0889 - floorOffset];
  if (t < take)
    return piece([0.919 - 0.238 * ease((t - 0.19) / 0.21), 0, start[2]]);
  if (t < dt) {
    loadCargo(b, false, start);
    const c = b.cargo[0],
      track = bore(b);
    b.load = 1;
    c.blend = clamp((t - take) / 0.37);
    c.s = track.stage * c.blend;
    if (t >= feedAt) {
      const age = t - feedAt,
        duration = dt - feedAt - 0.095,
        u = clamp((age - 0.095) / duration);
      b.feeding = { piece: c, age, duration };
      c.s += (track.length - track.stage) * (0.22 * u + 0.78 * u * u);
    }
    return piece(cargoPos(b, c), t >= index && t < feedAt);
  }
  // Freeze the bore at departure. The returning turret must not steer the shot.
  const exit = bore({ ...b, turretYaw: yaw, hoodAngle: hood });
  const age = t - dt,
    drag = 0.138,
    integral = coast(drag, age);
  const d = speed * cos(exit.pitch) * integral;
  return piece([
    exit.exit[0] + d * cos(exit.offset),
    exit.exit[1] + d * sin(exit.offset),
    exit.exit[2] +
      speed * sin(exit.pitch) * integral -
      (9.81 * (age - integral)) / drag,
  ]);
}
function panel(b, t) {
  reset(b, "panel");
  const grab = 0.38,
    rest = grab + 0.56,
    insert = rest + 0.3,
    capture = insert + 1.07;
  const piece = ([x, y, z, pitch], held) => [
    { type: "panel", pos: [x, y, z], rotation: [0, pitch, 0], held },
  ];
  const receive = [0.76, 0, 0.49, 0];
  b.intaking = t < grab;
  b.panelExtension = clamp(t / grab) - clamp((t - grab) / 0.38);
  b.panelRoll = jaw * (min(t, rest) - clamp(t - insert, 1.07));
  if (t < grab) return piece(receive, false);
  b.load = 1;
  if (t < rest) b.pickup = { start: receive, age: t - grab };
  const p = { x: 0, y: 1, z: 1.003, a: 0 };
  if (t >= insert) b.placing = { type: "panel", p, age: min(1.07, t - insert) };
  if (t < capture) return piece(panelPose(b, 0), true);
  const start = insertPose(b, b.placing);
  b.returning = { age: t - capture, start, held: false };
  b.load = 0;
  b.placing = null;
  const [x, , z, , pitch] = capturedPanel({
    p,
    age: t - capture,
    capturedAt: 0,
  });
  return piece([x + mailbox(p).stand, 0, z - floorOffset, pitch], false);
}
function check(b, t) {
  reset(b, "bubble");
  const sweep = (start, duration) => ease((t - start) / duration);
  b.deploy = sweep(0, 0.41) - sweep(0.9, 0.41);
  b.roller = shaft * clamp(t - 0.1, 0.8);
  b.belt = (1.26 / 0.0762) * clamp(t - 1.31, 0.61);
  b.upfeed = feed * clamp(t - 1.92, 0.59);
  // Stay inside the cable limit. Traverse the entire span, then return home.
  b.turretYaw =
    2 * PI * (-sweep(2.51, 1.38) + 2 * sweep(3.89, 2.76) - sweep(6.65, 1.38));
  b.hoodAngle = b.hoodTarget =
    0.56 -
    0.09 * sweep(2.51, 0.34) +
    0.44 * sweep(3.89, 0.45) -
    0.35 * sweep(6.65, 0.4);
  flywheel(b, t - 6.65, 0.71, 2198.13);
  if (t >= 8.03) {
    b.mode = b.type = "panel";
    const out = sweep(8.03, 0.56) - sweep(9.49, 0.56);
    b.panelExtension = out;
    carriage(
      b,
      0.15 + 0.61 * out,
      1.06 - 0.57 * out,
      (-PI / 2) * (sweep(8.59, 0.45) - sweep(9.04, 0.45)),
    );
    b.panelRoll = jaw * (clamp(t - 8.59, 0.45) - clamp(t - 9.04, 0.45));
  }
  return [];
}
export function chopReview(b) {
  const ref = interviews.chopshop;
  const run = (id, title, rows, fn) => ({
    id,
    title,
    steps: steps(rows),
    sample(t) {
      return fn(b, max(0, t));
    },
  });
  return {
    summary:
      "Team 254’s Gadgeteer uses separate bubble and panel paths. The panel wrist doubles as the suction climber. Geometry follows the CADathon reveal. Timing, compression and release speed are modeled.",
    sources: [
      { label: "Team 254 reveal", url: ref.reveal },
      { label: "Design packet", url: ref.source },
      { label: "Onshape", url: ref.extra },
    ],
    height: 1.84,
    runs: [
      run(
        "bubble",
        "Speech bubble",
        [
          [
            "Lower the chain intake",
            0.4,
            "The pivot drops as the pickup roller accelerates to a modeled surface speed of 22 ft/s.",
          ],
          [
            "Center and index",
            0.37,
            "The two 6-inch wheels turn toward the center. Alternating upfeed shafts carry the bubble to the turret throat.",
          ],
          [
            "Hold at the throat",
            0.14,
            "Stop the feed before the flywheel reaches speed. The arm folds back above the bumper.",
          ],
          [
            "Aim and spin up",
            0.69,
            "The turret turns about 92° clockwise. The hood sets a 52° release angle and the simulated wheel reaches about 2,200 rpm.",
          ],
          [
            "Feed through the hood",
            0.1841579,
            "The last shaft drives the bubble into the flywheel. The moving exit tangent sets the direction at release.",
          ],
          [
            "Release and coast",
            0.66,
            "The bubble follows its launch vector while the turret returns and the wheel coasts down.",
          ],
        ],
        bubble,
      ),
      run(
        "panel",
        "Story panel",
        [
          [
            "Reach the station",
            0.38,
            "Present the open roller gap at the station shelf. The bubble intake and feeder remain parked.",
          ],
          [
            "Take the panel",
            0.56,
            "Opposed rollers draw in the panel while the elevator raises the wrist to the carry pose.",
          ],
          [
            "Hold above the turret",
            0.3,
            "The panel is level. Pause here to inspect the gap above the shooter.",
          ],
          [
            "Set insertion height",
            0.36,
            "Move the elevator first so the panel approaches the elevated district slot at its entry height.",
          ],
          [
            "Pitch the wrist",
            0.38,
            "The 85.7:1 wrist aligns the panel with the 20° entry while the carriage reaches forward.",
          ],
          [
            "Insert and release",
            0.33,
            "Reverse the panel rollers. The leading rim advances 8 inches beyond the slot face before release.",
          ],
          [
            "Retract the carriage",
            0.36,
            "The mailbox takes the panel. The unloaded wrist returns above the turret.",
          ],
        ],
        panel,
      ),
      run(
        "climb",
        "Suction climb",
        [
          [
            "Present the pad",
            1.36,
            "Fold the intake clear. Raise the wrist and square the vacuum pad to the underside of the plate.",
          ],
          [
            "Compress the bellows",
            0.55,
            "The modeled lip stays on the plate while the carriage moves another 8 mm.",
          ],
          [
            "Check the seal",
            0.21,
            "Hold the chassis down until the assumed seal is established. Vacuum force is unverified.",
          ],
          [
            "Retract under load",
            1.84,
            "The carriage stays fixed relative to the plate. The simulation raises the chassis 36 inches.",
          ],
        ],
        (q, t) => {
          reset(q, "panel");
          return lift(q, t);
        },
      ),
      run(
        "check",
        "System check",
        [
          [
            "Intake chain",
            1.31,
            "Compare the driver and driven sprocket witness marks through deployment and stow.",
          ],
          ["Serializer", 0.61, "Run only the two opposing star wheels."],
          [
            "Upfeed",
            0.59,
            "The seven cross shafts alternate direction along the vertical channel.",
          ],
          ["First turret limit", 1.38, "Turn from home to −360°."],
          [
            "Full turret sweep",
            2.76,
            "Travel from −360° to +360° while changing hood angle.",
          ],
          [
            "Return and coast",
            1.38,
            "Center the turret and pulse the flywheel independently of the feeder.",
          ],
          [
            "Extend the carriage",
            0.56,
            "Lower the empty wrist to the station pose.",
          ],
          [
            "Wrist and panel rollers",
            0.9,
            "Turn the wrist upright and back. Reverse the opposed shafts at the top of the stroke.",
          ],
          [
            "Return to carry",
            0.56,
            "Raise the carriage with the intake folded and shooter stopped.",
          ],
        ],
        check,
      ),
    ],
  };
}
