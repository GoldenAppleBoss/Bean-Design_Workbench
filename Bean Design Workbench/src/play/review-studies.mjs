import { clamp } from "./math.mjs";
import {
  startPassive as begin2910,
  stepPassive as advance2910,
} from "./mounted.mjs";
import { batteryReview } from "./bio-service.mjs";
import { launchTrack } from "./bio-motion.mjs";
import { barnPose } from "./bio-barn.mjs";
import { summitReview } from "./summit-review.mjs";
// Inspection samples use the same independent joint coordinates, piece
// centerlines and climb controller as the match. Time is deterministic.
import { channels, cargoPos } from "./mechanisms.mjs";
import { advanceHang } from "./climbing.mjs";
import { launcher } from "./bio-shot.mjs";
import {
  mouth as legacyMouth,
  advanceTransfer,
  seedPose,
  pickPose,
  seedShape,
  rail,
  rearMotion,
  doorStation,
  feedRPM,
  feedStation,
  strokeAt,
} from "./bio-pick.mjs";
import onyx from "../crystal/motion.js";
import sounder from "../crystal/sounder/motion.js";
const s = (x, t, d) => clamp((x - t) / d);
const smooth = (x) => x * x * (3 - 2 * x),
  ease = (x, t, d) => smooth(s(x, t, d));
const step = (title, duration, note) => ({ title, duration, note });
function reset(b) {
  if (b.bioService) b.serviceTime = 0;
  if (b.m.id === "summit") {
    b.gates = [0, 0];
    b.inletGate = 0;
  }
  Object.assign(b, {
    indexAngle: 0,
    meterAngle: 0,
    trackTravel: 0,
    deploy: 0,
    rollerDown: 0,
    leg: 0,
    mouth: 0,
    roll: 0,
    roller: 0,
    rollerAngle: 0,
    flyAngle: 0,
    belt: 0,
    rotor: 0,
    hang: null,
    feeding: null,
    job: null,
    exitPose: null,
    rpm: 0,
    lift: 0,
    sequence: 0,
    traverse: 0,
  });
}
export function manualStudy(b, p) {
  if (b.m.game === "beforecore")
    Object.assign(b, {
      serviceTime: 0,
      mouth: p.pitch || p.leg ? 0 : p.intake / 100,
      deploy: p.leg ? 0 : (p.pitch || 0) / 100,
      leg: (p.leg || 0) / 100,
      indexAngle: b.roller * 0.57,
      meterAngle: b.roller * 0.57,
      trackTravel: (p.tread || 0) * 0.001,
      rollerAngle: b.roller,
      flyAngle: b.rotor,
    });
  if (b.m.game === "crystal")
    Object.assign(b, {
      exitPose: null,
      job: null,
      rollerDown: b.deploy,
      roll: b.roller,
      sequence: p.sequence,
      traverse: p.traverse,
    });
}
function heist(b) {
  const id = b.m.id,
    panels = ["captain", "hybrid"].includes(id),
    runs = [];
  const check = {
    id: "check",
    title: panels ? "Panel carriage" : "Drive check",
    steps: [
      step(
        panels ? "Extend carriage" : "Open collector",
        0.72,
        "Observe the support links throughout the stroke.",
      ),
      step(
        panels ? "Check the wrist" : "Run pickup",
        0.72,
        "Check the working position and clearances at both ends.",
      ),
      step("Return", 0.86, "Reverse the drives and check the travel envelope."),
    ],
    sample(t) {
      reset(b);
      b.deploy = ease(t, 0, 0.72) - ease(t, 1.44, 0.86);
      b.roller = 19 * (s(t, 0.72, 0.72) - s(t, 1.44, 0.86));
      if (panels)
        return [
          {
            type: "panel",
            pos: [0.76 * b.deploy, 0, 0.254 + 0.682 * b.deploy],
            rotation: [0, -0.35 * Math.sin(Math.PI * b.deploy), 0],
          },
        ];
      return [];
    },
  };
  runs.push(check);
  if (id === "summit") runs.push(...summitReview(b, reset));
  else if (id !== "captain") {
    const lanes = channels({ ...b, type: "bubble" });
    runs.push({
      id: "bubble",
      title: "Bubble cycle",
      steps: [
        step("Deploy", 0.56, "Bring the inlet down to the carpet."),
        step("Collect", 1.06, "Watch the two lanes through the bend."),
        step("Hold bubbles", 0.72, "Park the pair upstream of the shooter."),
        step("Feed", 0.36, "Accelerate through the contact rollers."),
        step(
          "Release and reset",
          1.05,
          "Check the exit tangent, coast and fold.",
        ),
      ],
      sample(t) {
        reset(b);
        b.type = "bubble";
        b.deploy = ease(t, 0, 0.56) - ease(t, 2.98, 0.77);
        b.roller = 34 * s(t, 0.56, 1.06);
        b.belt = 24 * s(t, 0.56, 1.06) + 12 * s(t, 2.34, 0.36);
        b.rotor = 99 * s(t, 1.68, 1.45);
        b.rpm = 2800 * (ease(t, 1.68, 0.62) - ease(t, 2.7, 0.43));
        if (t > 2.875) return [];
        return lanes.slice(0, 2).map((lane, i) => {
          const pos = cargoPos(b, {
            s:
              lane.stage * s(t, 0.56, 1.06) +
              (lane.length - lane.stage) * s(t, 2.34, 0.36),
            lane: i,
          });
          const f = Math.max(0, t - 2.7);
          pos[0] += f * 5.6 * Math.cos(lane.offset) * Math.cos(lane.pitch);
          pos[1] += f * 5.6 * Math.sin(lane.offset) * Math.cos(lane.pitch);
          pos[2] += f * 5.6 * Math.sin(lane.pitch) - 4.905 * f * f;
          return { type: "bubble", held: t >= 1.62 && t < 2.7, pos };
        });
      },
    });
  }
  if (b.m.climb) {
    const summit = id === "summit",
      reach = summit ? 2.43 : 1.45,
      clampEnd = summit ? 3.24 : 2.5;
    runs.push({
      id: "climb",
      title: "Climb",
      steps: [
        step(
          "Extend",
          reach,
          summit
            ? "Unfold the pickup and raise seven stages."
            : "Raise the tower to the contact.",
        ),
        step(
          "Clamp",
          clampEnd - reach,
          "Close the shoes before transferring the load.",
        ),
        step(
          "Lift",
          summit ? 2.32 : b.m.climb === 1 ? 1.14 : 1.95,
          "The grip stays at contact height as the chassis rises.",
        ),
      ],
      sample(t) {
        reset(b);
        const q = {
          ...b,
          x: b.dock.x,
          y: b.dock.y,
          a: b.dock.a,
          vx: 0,
          vy: 0,
          omega: 0,
          end: 0,
          engaged: t - 1 / 60,
        };
        advanceHang({ key: "heist", demo: true }, q);
        b.hang = q.hang;
        b.lift = q.lift;
        b.deploy = q.hang?.arm || 0;
        return [];
      },
    });
  }
  return {
    runs,
    summary:
      b.m.name +
      " uses the Playground joint drives and the Hero Heist field coordinates. Capture, motor response and grip timing are estimates.",
  };
}
function crystals(b) {
  const m = b.m.id === "sounder" ? sounder : onyx;
  const runs = [];
  for (const [mode, title] of [
    ["intake", "Ring pickup"],
    ["low", "L1"],
    ["high", "L2"],
    ["slot", "Center slot"],
    ["gem", "Gemstone"],
    ["climb", "Low climb"],
    ["summit", "Traversal"],
  ]) {
    const len = m.length[mode];
    if (!len) continue;
    const climb = ["climb", "summit"].includes(mode);
    const phases = [];
    for (let k = 0; k < 120; k++) {
      const q = m.sample(mode, (len * k) / 120),
        name = q.status || title;
      if (phases.at(-1)?.title === name) phases.at(-1).duration += len / 120;
      else
        phases.push(
          step(
            name,
            len / 120,
            climb
              ? "Follow the load transfer from the chassis to the hooks."
              : "Inspect the intake, linked pitch and carriage clearance.",
          ),
        );
    }
    runs.push({
      id: mode,
      title,
      steps: phases,
      sample(t) {
        reset(b);
        const q = (b.exitPose = m.sample(mode, Math.min(t, len)));
        b.deploy = q.deploy || 0;
        b.roller = -q.spin || 0;
        if (climb) {
          b.hang = { up: (q.lift || 0) * 0.0254 };
          return [];
        }
        const gem = mode === "gem",
          p = gem ? q.cone : q.ring;
        if (!p) return [];
        return [
          {
            type: gem ? "gemstone" : "crystal",
            pos: p.map((x) => x * 0.0254),
            rotation: [0, gem ? (m === onyx ? 0 : q.pitch) : q.angle || 0, 0],
            held:
              mode === "intake"
                ? t >= len * 0.9
                : Math.hypot(p[0] - q.x, p[2] - q.z) < 0.1,
          },
        ];
      },
    });
  }
  return {
    runs,
    summary:
      "The robot and piece use the same Crystal Caverns study trajectory. Hook, wrist and lift positions are design values.",
  };
}
// Contact-derived trajectory only for the mounted intake. The retained
// rear rail uses the original metered station and launch models.
function intakeStudy() {
  const state = begin2910({ forward: 0.87, speed: 1.4, tread: 2.15 });
  state.mounted2910 = true;
  const rows = [];
  while (true) {
    const bed = Math.max(
      0,
      state.ground.g || 0,
      ...state.beds.map((p) => p.g || 0),
    );
    const closure = Math.max(0, (state.top.g || 0) + bed);
    rows.push([
      state.forward,
      state.side,
      state.z,
      state.yaw,
      1 - (0.8 * closure) / 0.14732,
    ]);
    if (state.status !== "feed") break;
    advance2910(state, 1 / 1200);
  }
  if (state.status !== "ready")
    throw Error("2910 capture failed " + state.fault);
  const over = state.age,
    mouth = {
      over,
      rear: over + legacyMouth.rear - legacyMouth.over,
      front: over + legacyMouth.front - legacyMouth.over,
      time: legacyMouth.time,
    };
  // Run the proximity checks and yaw relaxation in the same metered
  // transport as the game. A sensor fault or loss of contact blocks playback.
  const stations = [0, 1].map((j) => {
    const f = {
      j,
      side: state.side,
      spin: state.omega,
      yaw: state.yaw,
      passive: state,
      size: 147.32,
      armed: true,
      entered: true,
      age: legacyMouth.over,
      crossing: [state.forward, state.side, state.z],
      transferred: true,
    };
    const b = {
      load: j + 1,
      seedCenters: j ? [rail.rear, rail.door] : [rail.door],
      seedSides: j ? [0, f.side] : [f.side],
      seedYaws: j ? [0, f.yaw] : [f.yaw],
      mouth: 1,
      deploy: 0,
      rpm: feedRPM,
      acquiring: f,
    };
    const axis = [{ pos: f.crossing, yaw: f.yaw }];
    for (let i = 0; i < 350; i++) {
      const outcome = advanceTransfer(b, 0.001);
      if (f.fault) throw Error("2910 handoff failed " + f.fault);
      axis.push({ pos: pickPose(f), yaw: f.yaw });
      if (outcome === "seated") return axis;
    }
    throw Error("2910 magazine seat not reached");
  });
  function pickup(age, j) {
    if (age < over) {
      const at = Math.max(0, age * 1200),
        i = Math.min(rows.length - 2, Math.floor(at));
      const [x, y, z, yaw, scale] = rows[i].map(
        (v, k) => v + (rows[i + 1][k] - v) * (at - i),
      );
      return {
        pos: [x - 1.4 * Math.min(0, age), y, z],
        type: "seed",
        rotation: [0, 0, -yaw],
        scale: [1, 1, scale],
        held: false,
      };
    }
    const axis = stations[j],
      i = Math.min(axis.length - 1, Math.round(1000 * (age - over)));
    const { pos, yaw } = axis[i];
    const [angle, scale] = seedShape(pos[0], 0, pos[2], true);
    return {
      pos,
      type: "seed",
      rotation: [0, angle, -yaw],
      scale: [1, 1, scale],
      held: i === axis.length - 1,
    };
  }
  return { mouth, pickup, side: state.side, yaw: stations[0].at(-1).yaw };
}
function seeds(b) {
  const transfer = b.bioRevision === 6.7 ? intakeStudy() : null,
    mouth = transfer?.mouth || legacyMouth;
  const archived = b.bioRevision === 2 || b.bioRevision === 3;
  const earlier = b.bioRevision && b.bioRevision < 5.4;
  const deploy = archived ? 0.56 : earlier ? 0.95 : mouth.time,
    pitch = archived ? 0.45 : earlier ? 0.7 : rail.pitchTime;
  const hold = deploy + 0.04,
    returnTime = archived ? 0.55 : pitch;
  const axis = (t, start, duration) => strokeAt(t - start, duration);
  // At zero chassis velocity the CAD study and the match share the same
  // release point and nominal trajectory. Stop where the Seed enters the goal.
  function flight(kind, t) {
    const track = launchTrack[kind],
      door = kind === "door";
    if (t > track.at(-1)[0]) return [];
    let i = 1;
    while (track[i][0] < t) i++;
    const a = track[i - 1],
      r = track[i],
      u = (t - a[0]) / (r[0] - a[0]);
    const sample = (j) => 0.0254 * (a[j] + u * (r[j] - a[j]));
    const pos = seedPose(rail[kind], door ? 0 : 1);
    pos[0] += sample(1) * (door ? 1 : -1);
    pos[2] = sample(3);
    return [
      { pos, type: "seed", scale: [1, 1, 1], rotation: [0, 0, 0], held: false },
    ];
  }
  function feed(age, j) {
    const station = feedStation({
      age: age - mouth.over + legacyMouth.over,
      j,
    });
    const duration = j ? mouth.front : mouth.rear;
    b.rollerAngle +=
      (transfer ? 2.15 / 0.0262 : (feedRPM * Math.PI) / 30) *
      duration *
      s(age, 0, duration);
    b.roller = b.rollerAngle;
    // The fixed D shaft drives R from first contact through the handoff.
    const approach = transfer
      ? 0.59 * 2.15 * Math.max(0, Math.min(age, mouth.over))
      : 0;
    b.indexAngle +=
      (approach + rail.door - Math.max(station, -0.03)) /
      (transfer ? 0.0242 : 0.033748);
    b.meterAngle += Math.max(0, 0.042 - station) / 0.033748;
  }
  const runs = [
    {
      id: "seed",
      title: "Seed to Silo",
      steps: [
        step(
          "Lower intake",
          deploy,
          "Watch the pickup pivot clear the front rail.",
        ),
        step(
          "Feed Seed",
          mouth.rear,
          "Follow the transfer into the rear pocket.",
        ),
        step(
          "Hold Seed",
          hold,
          "Retract the intake with the Seed in the rear pocket.",
        ),
        step(
          "Pitch up",
          pitch,
          "Rotate the rear stage about the shared idler.",
        ),
        step(
          "Fire",
          rail.feedTime,
          "Check the gap as the Seed leaves the rear wheels.",
        ),
        step(
          "Reset",
          returnTime + 0.3,
          "Coast the flywheels and flatten the rear stage.",
        ),
      ],
      sample(t) {
        reset(b);
        const k = t - deploy - mouth.rear,
          p = k - hold - pitch,
          f = Math.max(0, p - rail.feedTime);
        b.mouth = axis(t, 0, deploy) - axis(k, 0, deploy);
        feed(t - deploy, 0);
        const station = rearMotion.station(Math.max(0, p));
        b.meterAngle +=
          (rail.rear - Math.max(station, rearMotion.last)) / 0.033748;
        b.deploy = axis(k, hold, pitch) - axis(f, 0.25, returnTime);
        const spin = Math.max(0, k - 0.34),
          ramp = 0.32,
          down = Math.min(f, ramp);
        b.rpm = launcher.silo.rpm * (s(spin, 0, ramp) - down / ramp);
        b.flyAngle = b.rotor =
          ((launcher.silo.rpm * Math.PI) / 30) *
          (Math.min(spin, ramp) ** 2 / (2 * ramp) +
            Math.max(0, spin - ramp) -
            down ** 2 / (2 * ramp) -
            Math.max(0, f - ramp));
        if (f > 0) return flight("silo", f);
        if (k < 0 && transfer) return [transfer.pickup(t - deploy, 0)];
        if (k < 0) {
          const pos = pickPose({
            age: Math.max(0, t - deploy),
            j: 0,
            side: 0,
            forward: mouth.face,
            z: 0.07366,
          });
          if (t < deploy)
            pos[0] += Math.min(mouth.wait - mouth.face, deploy - t);
          return [egg(pos, false)];
        }
        const pos = seedPose(
          station,
          b.deploy,
          transfer?.side || 0,
          !!transfer,
        );
        const [angle, scale] = seedShape(pos[0], b.deploy, pos[2], !!transfer);
        return [
          {
            pos,
            type: "seed",
            scale: [1, 1, scale],
            rotation: [0, angle, -(transfer?.yaw || 0)],
            held: k >= 0,
          },
        ];
      },
    },
    {
      id: "pair",
      title: "Two Seed pickup",
      steps: [
        step("Deploy", deploy, "Lower the light cartridge clear of the frame."),
        step(
          "Rear pocket",
          mouth.rear,
          "Drive both intervals to the rear beam.",
        ),
        step(
          "Queue",
          0.32,
          "Hold the first Seed on the tilted belt centerline.",
        ),
        step(
          "Front pocket",
          mouth.front,
          "Brake the rear meter while feeding the forward seat.",
        ),
        step("Fold", deploy + 0.21, "Both Seeds stay inboard during recovery."),
      ],
      sample(t) {
        reset(b);
        const u = t - deploy,
          v = u - mouth.rear - 0.32;
        b.mouth = axis(t, 0, deploy) - axis(v, mouth.front, deploy);
        feed(u, 0);
        feed(v, 1);
        return [u, v].flatMap((age, j) => {
          if (age < -0.25) return [];
          if (transfer) return [transfer.pickup(age, j)];
          const held = age >= (j ? mouth.front : mouth.rear);
          const pos = held
            ? seedPose(j ? rail.front : rail.rear, 0)
            : pickPose({
                age: Math.max(0, age),
                j,
                side: 0,
                forward: mouth.face,
                z: 0.07366,
              });
          if (age < 0) pos[0] -= age;
          return [egg(pos, held)];
        });
      },
    },
    {
      id: "door",
      title: "Barn Door",
      steps: [
        step("Front seat", 0.32, "Keep the rear drive stationary."),
        step("Reverse", 0.16, "Run the front belts toward the door."),
        step("Clear", 0.55, "Release through the fixed lip."),
        step("Reload", 0.79, "Transfer the remaining Seed to the front."),
      ],
      sample(t) {
        reset(b);
        const forward = doorStation(t - 0.32),
          f = t - 0.32 - rail.feedTime;
        const next =
          rail.rear + (rail.front - rail.rear) * s(t, 1.03, rail.transferTime);
        b.indexAngle =
          -(forward - rail.front + Math.max(0, next + 0.03)) /
          (transfer ? 0.0242 : 0.033748);
        b.meterAngle = -(Math.min(0.042, next) - rail.rear) / 0.033748;
        const list = [egg(seedPose(next, 0, 0, !!transfer), true)];
        if (f <= 0) list.push(egg(seedPose(forward, 0, 0, !!transfer), true));
        else list.push(...flight("door", f));
        return list;
      },
    },
    {
      id: "climb",
      title: "Barn ascent",
      steps: [
        step(
          "Deploy",
          (b.bioRevision ?? 5) >= 5 ? 1.45 : 1.24,
          "Set both parallel arms and take up chassis weight.",
        ),
        step(
          "Approach",
          (b.bioRevision ?? 5) >= 5 ? 0.6 : 0.66,
          "Creep toward the ramp toe.",
        ),
        step("Bridge", 2.7, "Transfer from the floor onto the slope."),
        step("Ascend", 1.0, "Advance all four tracks on the incline."),
        step(
          "Hold",
          0.5,
          (b.bioRevision ?? 5) >= 5
            ? "Advance to the next tooth. Both lift and tread dogs seat under spring preload."
            : "Inspect the final pitch and brake position.",
        ),
      ],
      sample(t) {
        reset(b);
        const { rise, forward, pitch, leg, tread } = barnPose(
          t,
          (b.bioRevision ?? 5) >= 5,
        );
        b.leg = leg;
        b.trackTravel = tread;
        b.hang = { up: rise, forward, pitch, barn: true };
        return [];
      },
    },
  ];
  if (b.bioRevision >= 5.3) {
    // The 36T common drive, 24T relays and 30T traction loops turn 1:1.
    // Display pitch travel without drawing marks through the covers.
    runs.find((r) => r.id === "climb").readout = (t) => {
      const { rise, tread } = barnPose(t);
      const mm = (x) => (x * 1000).toFixed(1) + " mm";
      return [
        ["Rise", mm(rise)],
        ["Tread", mm(tread)],
        ["Drive belt", mm((tread * 36) / 30)],
        ["Relay belt", mm((tread * 24) / 30)],
      ];
    };
  }
  if (b.bioService) runs.push(batteryReview(b, reset));
  function egg(pos, held) {
    const [angle, scale] = seedShape(pos[0], 0, pos[2], !!transfer);
    return {
      pos,
      type: "seed",
      scale: [1, 1, scale],
      rotation: [0, angle, 0],
      held,
    };
  }
  return {
    runs,
    summary:
      "Two independently metered seats. Review the assumed 147.32 mm Seed, the 4° to 37° pitch stroke and the nominal " +
      ((b.bioRevision ?? 5) >= 5 ? "6.25" : "6.10") +
      " s Barn route. All timings are simulated.",
  };
}
export const studyReview = (b) =>
  b.m.game === "crystal"
    ? crystals(b)
    : b.m.game === "beforecore"
      ? seeds(b)
      : b.m.game === "heist"
        ? heist(b)
        : null;
