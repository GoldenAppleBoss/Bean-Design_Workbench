// R4F CAD transport. Run a fresh Playground match for each selected heading,
// then sample immutable copies of the match state without advancing on seek.
import { Match, lineup } from "./engine.mjs";
import { crossing, lane, sprint } from "./r4practice.mjs";
import { parkYaw, rotationFor } from "./r4/launcher.mjs";
import { barnPose } from "./bio-barn.mjs";
import { Quaternion, Euler } from "three";
const { cos, sin, PI, hypot, min, max } = Math,
  rad = PI / 180,
  hz = 60;
const zeros = () => [0, 0, 0, 0];
function pose({
  head = parkYaw,
  grip = 0,
  open = 0.146,
  mouth = 1,
  roller = 0,
  index = 0,
  lower = -index,
  inner = (index * 36) / 15,
  outer = -inner,
  wheels = [0, 0, 0],
  transfer = zeros(),
  rpm = 0,
  leg = 0,
  tread = 0,
  hang = null,
  pods = null,
} = {}) {
  const s = {
    open,
    motors: wheels.map((angle) => ({ angle })),
    M: transfer.map((angle) => ({ angle })),
  };
  const pickup = {
    rollerAngle: roller,
    indexAngle: index,
    lowerIndexAngle: lower,
    turnAngle: inner,
    lowerTurnAngle: outer,
    seeds: [],
  };
  return {
    hang,
    pods,
    leg,
    trackTravel: tread,
    turretYaw: head,
    shuttleYaw: grip,
    rollerAngle: roller,
    indexAngle: index,
    mouth,
    deploy: 0,
    rpm,
    r4: { pickup, h: { head: { q: head }, grip: { q: grip }, s, p: null } },
  };
}
export function manualR4(b, p, spin = {}) {
  const d = (p.drive || 0) * rad;
  const rotor = d + (spin.rotor || 0),
    feed = d + (spin.meter || 0);
  Object.assign(
    b,
    pose({
      mouth: (p.intake ?? 100) / 100,
      head: (p.turret ?? 94.8) * rad,
      grip: (p.shuttle || 0) * rad,
      open: (p.guide ?? 146) / 1000,
      leg: (p.leg || 0) / 100,
      tread: (p.tread || 0) / 1000,
      roller: d + (spin.roller || 0),
      index: d + (spin.index || 0),
      wheels: [rotor, rotor, rotor],
      transfer: zeros().fill(feed),
    }),
  );
  return [];
}
function snapshot(m, b, ids) {
  const { h, pickup, seeds, shots } = b.r4;
  const config = pose({
    head: h.head.q,
    grip: h.grip.q,
    open: h.s.open,
    mouth: b.mouth,
    roller: pickup.rollerAngle,
    index: pickup.indexAngle,
    lower: pickup.lowerIndexAngle,
    inner: pickup.turnAngle,
    outer: pickup.lowerTurnAngle,
    wheels: h.s.motors.map((o) => o.angle),
    transfer: h.s.M.map((o) => o.angle),
    rpm: b.rpm,
    pods: b.pods?.map(({ angle, roll }) => ({ angle, roll })),
  });
  // Render in a chassis-following frame. Field Seeds remain free until the
  // same admission tick as in the match. The mesh's long axis is local +Y.
  const c = cos(b.a),
    s = sin(b.a);
  const position = (p) => [
    (p.x - b.x) * c + (p.y - b.y) * s,
    (p.y - b.y) * c - (p.x - b.x) * s,
    p.z,
  ];
  const draw = seeds.map((p) => ({
    id: p.fieldId,
    type: "seed",
    held: true,
    pos: [p.x, p.y, p.z],
    rotation: [p.pitch || 0, p.theta || 0, p.yaw],
    rotationOrder: "ZXY",
  }));
  for (const p of m.pieces)
    if (ids.includes(p.id)) {
      const q = p.body.rotation(),
        r = new Euler().setFromQuaternion(
          new Quaternion(q.x, q.y, q.z, q.w),
          "ZYX",
        );
      draw.push({
        id: p.id,
        type: "seed",
        held: false,
        pos: position(p),
        rotation: [r.x, r.y, r.z - b.a],
      });
    }
  for (const f of m.flights)
    if (f.b === b && ids.includes(f.id)) {
      const [tilt, , yaw] = rotationFor(f);
      draw.push({
        id: f.id,
        type: "seed",
        held: false,
        pos: position(f),
        rotation: [tilt, 0, yaw - b.a],
      });
    }
  return {
    config,
    draw,
    speed: hypot(b.vx, b.vy),
    shots: shots.length,
    hits: b.hits,
    held: b.load,
  };
}

export function recordLane(degrees, slot = 0) {
  const slots = lineup("beforecore");
  slots[slot].id = "bioturret-r4";
  const m = new Match("beforecore", slots, 1833, [], 1);
  try {
    const fast = degrees === "sprint" ? sprint(m, slot) : null;
    const { b, r, ids, control } = fast
      ? fast
      : degrees === null
        ? crossing(m, slot)
        : lane(m, { degrees, slot });
    const frames = [snapshot(m, b, ids)];
    const phases = [];
    let phase;
    for (let tick = 0; tick < 850; tick++) {
      const n = r.events.filter((e) => e.what === "mouth").length;
      const next =
        n === 0
          ? "First pickup"
          : n === 1
            ? "Second pickup"
            : fast
              ? "Queue and hold"
              : r.shots.length === 0
                ? "First shot"
                : r.shots.length === 1
                  ? "Reload and shoot"
                  : "Flight";
      if (next !== phase) {
        phase = next;
        phases.push({
          title: next,
          duration: 0,
          note:
            next === "Reload and shoot"
              ? "The lower register aligns to receive the second Seed while the shooter tracks the Silo."
              : next === "Flight"
                ? "Follow the released Seed to the selected Silo."
                : "The camera follows the robot in the Playground practice lane.",
        });
      }
      const step = phases.at(-1);
      step.duration += 1 / hz;
      m.step(slot, control());
      frames.push(snapshot(m, b, ids));
      if (
        fast?.result().done ||
        (r.shots.length === 2 && !m.flights.length) ||
        r.h.phase === "Fault" ||
        (tick > 300 && !r.events.length)
      )
        break;
    }
    phases.at(-1).note = fast
      ? fast.result().text
      : "Playground recorded " +
        b.hits +
        " of 2 hits. " +
        (b.hits === 2
          ? "Release speeds in m/s — " +
            r.shots.map((q) => q.exitSpeed.toFixed(3)).join(" and ") +
            "."
          : r.h.reason);
    return {
      frames,
      phases,
      ids,
      shots: r.shots,
      hits: b.hits,
      events: r.events.slice(),
    };
  } finally {
    m.dispose();
  }
}

export function r4Review(b) {
  let active, heading, frame;
  function record(degrees) {
    if (!active || heading !== degrees) {
      active = recordLane(degrees);
      heading = degrees;
    }
    return active;
  }
  const pair = {
    id: "pair",
    title: "Two Seeds on the move",
    seedTest: true,
    r4Lane: true,
    stepsFor({ angle = 0 } = {}) {
      return record(angle).phases;
    },
    sample(t, { angle = 0 } = {}) {
      const { frames } = record(angle);
      frame = frames[min(frames.length - 1, max(0, Math.round(t * hz)))];
      Object.assign(b, frame.config);
      return frame.draw;
    },
    readout() {
      return [
        ["Speed", frame.speed.toFixed(3) + " m/s"],
        ["Launcher", (b.turretYaw / rad).toFixed(1) + "°"],
        ["Held", String(frame.held)],
        ["Hits", frame.hits + "/2"],
      ];
    },
  };
  return {
    summary:
      "The two-Seed run records the Playground lane from the floor to the Silo at 60 Hz. The camera follows the chassis. Change the starting heading to rerun the match. Intake folding and the Barn climb are unloaded motion previews.",
    runs: [
      pair,
      {
        ...pair,
        id: "crossing",
        r4Lane: false,
        seedTest: false,
        title: "Two Seeds at half speed",
        stepsFor() {
          return record(null).phases;
        },
        sample(t) {
          return pair.sample(t, { angle: null });
        },
      },
      {
        ...pair,
        id: "sprint",
        r4Lane: false,
        seedTest: false,
        title: "Full-speed pickup",
        stepsFor() {
          return record("sprint").phases;
        },
        sample(t) {
          return pair.sample(t, { angle: "sprint" });
        },
        readout() {
          return pair.readout().slice(0, 3);
        },
      },
      {
        id: "fold",
        title: "Intake fold",
        steps: [
          { title: "Deploy", duration: 0.9, note: "Unloaded 2910 deployment." },
          {
            title: "Retract",
            duration: 0.9,
            note: "Return to stow with the launcher parked.",
          },
        ],
        sample(t) {
          Object.assign(b, pose({ mouth: 0.5 - 0.5 * cos((PI * t) / 0.9) }));
          return [];
        },
      },
      {
        id: "climb",
        title: "Barn climb",
        steps: [
          {
            title: "Lift and climb",
            duration: 6.25,
            note: "Unloaded Barn linkage and tread preview.",
          },
        ],
        sample(t) {
          const { rise, forward, pitch, leg, tread } = barnPose(t, true);
          Object.assign(
            b,
            pose({
              mouth: 0,
              leg,
              tread,
              hang: { up: rise, forward, pitch, barn: true },
            }),
          );
          return [];
        },
      },
    ],
  };
}
