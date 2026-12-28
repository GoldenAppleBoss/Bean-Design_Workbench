// Local CAD coordinates, metres and seconds. Motion interpolates the same joints
// and piece contact centres as Playground. No state is integrated between samples.
import { grip, carried, reefHeight } from "./teams.mjs";
import { rad, handleManta, mantaPiece, stageZ } from "./advantage.mjs";
import { advanceHang } from "./climbing.mjs";
import { mounts, cageDock } from "./reef-cage.mjs";
import { interviews } from "./interviews.mjs";
import { pipeR, ballR } from "./reef-play.mjs";

const { PI, sin, cos, min, max } = Math;
const clamp = (u) => min(1, max(0, u));
const ease = (x) => {
  const u = clamp(x);
  return u * u * (3 - 2 * u);
};
const mix = (a, b, u) => a + (b - a) * u;
const blend = (a, b, u) => a.map((x, i) => mix(x, b[i], u));
const path = (points, u) => {
  const f = clamp(u) * (points.length - 1),
    i = min(points.length - 2, Math.floor(f));
  return blend(points[i], points[i + 1], f - i);
};
const profiles = {
  manta: [
    "Rear pivot",
    "The collector drops from 100° to 5° behind the mast.",
    "Tunnel and hard stop",
    "The tunnel runs past the final grip point, then reverses to back-index the tube.",
    "82° elevator",
    "Tilt the wrist only after clearing the elevator brace.",
    "Side arm",
    "The side grapple catches the cage and rolls it under the chain.",
  ],
  citrus25: [
    "Four-bar collector",
    "The two links swing together and carry the roller frame forward.",
    "Centering wheels",
    "The lower wheels direct the tube toward the shared scoring tool.",
    "String lift",
    "The moving frame travels half as far as the carriage on the Beta model.",
    "Cage wheels",
    "The competition wheel-and-latch assembly is reconstructed on the Beta chassis.",
  ],
  baja25: [
    "Floor roller",
    "The added roller pivots forward on the simulated floor pickup.",
    "Locating tongue",
    "The simulated feed ends at the carrier on the cascading elevator.",
    "Nested lift",
    "The intermediate stage travels just over half the carriage stroke.",
    "Cage linkage",
    "The sprung barb enters between the posts before the rope pulls it in.",
  ],
  spectre: [
    "Lower the boom",
    "The low shoulder brings both horizontal rows of grippy wheels to the floor.",
    "Retract the tool",
    "The horizontal wheels take the tube while the vertical pair centers it. The head retracts with the piece.",
    "Telescoping boom",
    "Watch the shoulder angle and two sliding sections change together.",
    "Sliding carriage",
    "The carriage moves toward the shoulder as the boom lifts the chassis.",
  ],
  aurelia: [
    "Coaxial pickup",
    "The coral and algae arms rotate about a common pivot with different offsets.",
    "Coral channel",
    "The long front roller feeds the coral channel beneath the nested mast.",
    "Tilting mast",
    "Four sections share the reach. The differential wrist pitches while the mast tips.",
    "Cage capture",
    "The algae collector deploys to brace the robot for the pull.",
  ],
  firefly: [
    "Lower the pickup",
    "The front collector sweeps down while the scoring head clears the entry.",
    "Side belt",
    "The off-axis belt squares the tube behind the white rollers before the tool accepts it.",
    "Counterbalanced lift",
    "The two-sided tool presents the selected roller face.",
    "Magnetic rollers",
    "The modeled latch closes after the cage reaches the magnetic capture wheels.",
  ],
  bread25: [
    "Floating roller",
    "The leading roller and star-wheel shaft guide the tube over the bumper toward the centering wedges.",
    "Star indexer",
    "The asymmetric wheel bank moves the coral to the spring-assisted carriage.",
    "Cascade lift",
    "The two moving stages extend above the fixed frame.",
    "Spring deployment",
    "The collector presents first. The loaded pull lasts 1.5 s in this sequence.",
  ],
  undertow: [
    "Rear four-bar",
    "The pickup extends behind the scoring tool in about 0.15 s.",
    "Eight-wheel indexer",
    "Both pickup routes meet in the powered tunnel. V guides locate the tube in the wrist.",
    "Belt elevator",
    "The two-stage belt lift travels 52 inches in about 0.3 s at full stroke.",
    "Roller claw",
    "Two flex wheels guide a cage pipe into the latch before the winch pulls.",
  ],
  daisy25: [
    "Sprung pickup",
    "The rollers rise over the incoming tube.",
    "Direct transfer",
    "Sprung rollers deliver the tube directly to the wrist.",
    "Lantern shoulder",
    "The continuous elevator, shoulder and wrist coordinate to reach the placement height.",
    "Sprung harpoon",
    "The sprung hooks catch between the posts. The shoulder balances the cage before the final vertical lift.",
  ],
  vortex25: [
    "Paired rollers",
    "The later front collector pivots forward with its spring-supported roller.",
    "Opposed star wheels",
    "The two banks move coral toward the cup.",
    "Rotating cup",
    "The slip-ring spindle turns the opposite face toward algae.",
    "Cage jack",
    "The later jack trajectory is estimated from the reference views.",
  ],
  kit25: [
    "Adapted floor roller",
    "This extra collector belongs to the Playground adaptation.",
    "L1 tray",
    "The opposed rollers carry the tube through the fixed-height tray.",
    "Tray alignment",
    "The original kit scores into the trough. This model has no high lift.",
  ],
  coral: [
    "Wide pickup",
    "The simulated pickup carries a tube over the front bumper.",
    "Roller funnel",
    "The two banks center the coral for the end effector.",
    "Coral carriage",
    "The model extends to the selected branch height.",
    "Shallow cage",
    "The hooks open for the higher cage.",
  ],
  algae: [
    "Pivoting pickup",
    "The simulated front pickup drops below the tool.",
    "Centering rollers",
    "The model funnels the tube into the common tool.",
    "Arm carriage",
    "The jointed tool raises the retained piece.",
    "Deep cage",
    "The two hooks close before the pull.",
  ],
  flex: [
    "Wide pickup",
    "The shared pickup deploys ahead of the bumper.",
    "Center transfer",
    "The transfer guides the tube to the shared wrist.",
    "Tilting lift",
    "The carriage follows the lift toward the selected level.",
    "Deep cage",
    "The linkage retracts as the frame rises.",
  ],
};
const step = (duration, title, note) => ({ duration, title, note });
function recipe(id, title, steps, sample) {
  const end = [0];
  for (const s of steps) end.push(end.at(-1) + s.duration);
  return {
    id,
    title,
    steps,
    sample(t, opts = {}) {
      t = min(end.at(-1), max(0, t));
      const progress = (i) => clamp((t - end[i]) / steps[i].duration);
      const elapsed = (i) => progress(i) * steps[i].duration;
      return sample(progress, elapsed, opts, t);
    },
  };
}
function mantaTarget(b, level) {
  // Resolve published setpoints with the same controller and clearance logic.
  const temp = {
    m: b.m,
    ma: {
      ground: 100 * rad,
      wrist: 10.5 * rad,
      travel: 0.025,
      tunnel: 0,
      algae: 0,
    },
    set: level,
    type: "coral",
    mode: "coral",
    load: 1,
    goal: {},
    roller: 0,
  };
  for (let i = 0; i < 100 && !temp.ma.ready; i++) handleManta(temp);
  return temp.ma;
}
function setManta(b, travel, wrist) {
  Object.assign(b.ma, {
    travel,
    wrist,
    ground: (100 - 95 * b.deploy) * rad,
    arm: b.hang?.cageAngle ?? 35 * rad,
    transfer: null,
    tunnel: b.belt + b.rotor,
    algae: b.rotor,
    ready: false,
  });
  b.elevator = stageZ(travel);
  b.wristAngle = -wrist;
}
export function reefManual(b, p) {
  if (!b.ma) return;
  b.ma.travel = max(0.025, min(1.584, (p.elevator || 0) * 0.0254));
  b.ma.wrist = (p.arm || 0) * rad;
  b.ma.ground = (100 - 0.95 * (p.intake || 0)) * rad;
  b.ma.tunnel = b.ma.algae = (p.drive || 0) * rad;
  b.ma.arm = b.hang?.cageAngle ?? 35 * rad;
  b.ma.transfer = null;
  b.elevator = stageZ(b.ma.travel);
  b.wristAngle = -b.ma.wrist;
}
export function reefHeld(b) {
  const coral = b.type === "coral";
  const position = b.ma ? mantaPiece(b) : grip(b);
  return {
    type: b.type,
    pos: position.slice(0, 3),
    rotation: coral
      ? [PI / 2, PI / 2 + (b.ma ? -b.ma.wrist : b.wristAngle || 0), 0]
      : [0, 0, 0],
    scale: coral ? [1, 1, 1] : [1.034, 0.936, 1.034],
    held: true,
  };
}

export function reefReview(b) {
  const id = b.m.id,
    t = b.m.teamModel,
    ref = interviews[id];
  if (!profiles[id]) return null;
  const [pickup, pickNote, index, indexNote, lift, liftNote, cage, cageNote] =
    profiles[id];
  const kit = id === "kit25",
    manta = id === "manta",
    poof = id === "undertow",
    jack = id === "spectre",
    daisy = id === "daisy25";
  const back = poof || manta,
    sign = back ? -1 : 1;
  const a = t?.assembly;
  const deploy =
    a?.travel ?? (manta ? 95 / 305 : id === "citrus25" ? 0.28 : 0.39);
  const handoff = a?.handoff ?? (manta ? 0.69 : 0.4);
  const raise = kit ? 0.21 : 1.32 / (t?.rate ?? (manta ? 1.94 : 1.85));
  const nose = a?.nose ?? (manta ? 0.66 : id === "citrus25" ? 0.64 : 0.56);
  const roller = 1.53 / (a?.radius ?? 0.046);
  const targets = manta
    ? [null, ...[1, 2, 3, 4].map((level) => mantaTarget(b, level))]
    : null;
  function reset(type) {
    Object.assign(b, {
      type,
      mode: type,
      deploy: 0,
      roller: 0,
      belt: 0,
      rotor: 0,
      elevator: 0.49,
      wristAngle: 0,
      load: 0,
      acquire: null,
      placing: null,
      feeding: null,
      goal: null,
      hang: null,
      lift: 0,
      intaking: false,
      bargeLift: 0,
      set: kit ? 1 : 4,
    });
    if (manta) setManta(b, 0.025, 10.5 * rad);
  }
  function coral(station) {
    const delivery = station ? (manta ? 0.49 : 0.42) : handoff;
    const direction = station ? "Feed from station" : "Coral";
    return recipe(
      station ? "station" : "coral",
      direction,
      [
        step(
          station ? 0.31 : deploy,
          station ? "Present the chute" : pickup,
          station
            ? "The intake stays folded as a tube enters from above the rear bumper."
            : pickNote,
        ),
        step(
          0.35,
          station ? "Chute entry" : "Roll in",
          station
            ? poof
              ? "The tube falls down the 50° funnel."
              : "The tube slides down the station ramp."
            : "Follow the tube into the mouth. Entry angle changes the approach and centering path.",
        ),
        step(delivery, index, indexNote),
        step(
          0.39,
          "Hold coral",
          "Check the contact point as the intake returns. The wrist retains the tube.",
        ),
        step(raise, lift, liftNote),
        step(
          0.35,
          "Place and eject",
          kit
            ? "The tray rollers send the tube toward the trough."
            : "The scoring wheels reverse and the tube clears the tool along its release axis.",
        ),
        step(
          raise + 0.14,
          "Return",
          "After release the scoring mechanism returns to its receiving pose.",
        ),
      ],
      (u, dt, opts) => {
        reset("coral");
        const level = (b.set = kit
          ? 1
          : Math.round(min(4, max(1, Number(opts.level) || 4))));
        const p = ease(u(0)),
          q = ease(u(1)),
          f = u(2),
          hold = ease(u(3)),
          height = ease(u(4)) - ease(u(6)),
          out = u(5);
        const entry = station
          ? 0
          : Number.isFinite(opts.entry)
            ? opts.entry
            : 0.7;
        const y = sin(entry) * 0.092;
        const from = station
          ? manta
            ? [-0.38, 0, 0.98]
            : poof
              ? [-0.269, 0, 1.147]
              : id === "baja25"
                ? [-0.322, 0, 0.947]
                : [-0.31, 0, 0.856]
          : [sign * nose, y, pipeR + 0.006];
        const start = station
          ? [from[0] - 0.26, 0, from[2] + 0.32]
          : [sign * (nose + 0.32), y, pipeR];
        b.deploy = station
          ? 0
          : p * (1 - (jack ? ease(f) : manta ? ease((f - 0.41) / 0.52) : hold));
        b.roller = station
          ? 0
          : roller * (dt(0) * 0.4 + dt(1) + min(dt(2), delivery * 0.7));
        b.belt = 32 * (dt(1) * 0.45 + dt(2) + dt(3) * 0.09);
        b.rotor = 26 * (dt(2) * 0.51 - dt(5));
        b.intaking = f < 1;
        b.load = f >= 1 && out === 0 ? 1 : 0;
        b.placing = out > 0 && out < 1 ? { guided: true } : null;
        b.elevator += height * (level === 1 ? 0.005 : reefHeight(b) - 0.6);
        b.wristAngle = [0, 0, -0.34, -0.34, -0.81][level] * height;
        if (manta) {
          const target = targets[level];
          b.belt -= min(0.115, max(0, dt(2) - delivery + 0.115)) * 47;
          setManta(
            b,
            mix(0.025, target.travel, height),
            mix(
              10.5 * rad,
              target.wrist,
              level === 4 ? ease((height - 0.55) / 0.45) : height,
            ),
          );
          if (q >= 1 && f < 1)
            b.ma.transfer = { from, station, duration: delivery, t: dt(2) };
        }
        const piece = reefHeld(b);
        piece.held = !!b.load;
        if (q < 1) piece.pos = blend(start, from, q);
        else if (f < 1) {
          if (manta) piece.pos = mantaPiece(b).slice(0, 3);
          else if (kit)
            piece.pos = path(
              station
                ? [from, [-0.16, 0, 0.79], [0.073, 0, 0.686], piece.pos]
                : [from, [0.469, y / 2, 0.239], [0.355, 0, 0.372], piece.pos],
              f,
            );
          else {
            b.acquire = {
              age: f * (a?.handoff ?? 0.34),
              point: from,
              source: station,
            };
            piece.pos = carried(b);
          }
        }
        if (f < 1) {
          const twist = ease(f / 0.7);
          piece.rotation = [
            PI / 2,
            PI / 2 +
              (manta
                ? -mantaPiece(b)[3]
                : station
                  ? 0.56 * (1 - twist)
                  : 0.24 * sin(f * PI)),
            entry * (1 - twist),
          ];
          if (id === "firefly") piece.pos[1] += 0.094 * sin(PI * f);
        } else if (out > 0) {
          const theta = b.wristAngle;
          piece.pos[0] += 0.57 * out * cos(theta);
          piece.pos[2] -= 0.57 * out * sin(theta) + 0.115 * out * out;
          piece.rotation[1] += out * 0.22;
        }
        return u(6) > 0 ? [] : [piece];
      },
    );
  }
  function algae(processor) {
    const floor = manta;
    return recipe(
      processor ? "processor" : "algae",
      processor ? "Processor" : "Algae",
      [
        step(
          deploy + 0.2,
          floor ? "Reach the floor" : "Approach reef algae",
          floor
            ? "Point the wrist toward the carpet on the side opposite the coral tunnel."
            : "Move the scoring head to the lower reef ball and leave room for the collector.",
        ),
        step(
          0.42,
          "Pinch algae",
          "The inward rollers compress the ball. The displayed deformation is an estimate.",
        ),
        step(
          0.48,
          "Retain algae",
          "The ball stays attached to the moving tool while it clears the pickup.",
        ),
        step(
          raise + 0.12,
          processor ? "Lower to processor" : "Raise to barge",
          processor ? "Present the ball near the low goal." : liftNote,
        ),
        step(
          0.36,
          processor ? "Roll out" : "Release upward",
          processor
            ? "Reverse the gripper for a low pass."
            : "Reverse the wheels at the top of the stroke. The free trajectory includes gravity.",
        ),
        step(
          raise + 0.2,
          "Reset wrist",
          "The released ball leaves the review volume as the lift retracts.",
        ),
      ],
      (u, dt) => {
        reset("algae");
        const reach = ease(u(0)),
          pinch = ease(u(1)),
          carry = ease(u(2)),
          h = ease(u(3)) - ease(u(5)),
          out = u(4);
        b.set = processor ? 1 : 4;
        b.intaking = pinch < 1;
        b.load = pinch >= 1 && !out ? 1 : 0;
        b.bargeLift = processor ? 0 : h;
        b.rotor =
          22 * (dt(0) * 0.3 + dt(1) + 0.09 * (dt(2) + dt(3)) - 1.65 * dt(4));
        b.roller = jack || poof || manta ? 0 : roller * (dt(0) * 0.61 + dt(1));
        b.deploy = jack || poof || manta ? 0 : reach * (1 - carry);
        b.elevator =
          0.49 + 0.29 * (reach - carry) + (processor ? -0.07 : 1.21) * h;
        b.wristAngle = -0.15 * reach + (processor ? 0.17 : -0.76) * h;
        if (manta) {
          setManta(
            b,
            0.025 +
              0.05 * reach +
              0.025 * carry +
              ((processor ? 0.21 : 1.584) - 0.1) * h,
            (10.5 - 88.5 * reach + 38 * carry + (processor ? -30 : 40) * h) *
              rad,
          );
        }
        const piece = reefHeld(b);
        piece.held = !!b.load;
        const target = floor ? [0.88, 0, ballR] : [0.857, 0, 0.89];
        piece.pos = blend(target, piece.pos, pinch);
        const squeeze = pinch * (1 - ease(out * 4));
        piece.scale = [
          1 + 0.034 * squeeze,
          1 - 0.064 * squeeze,
          1 + 0.034 * squeeze,
        ];
        piece.rotation = [0, 1.28 * pinch - 6.6 * out, 0];
        if (out) {
          const s = dt(4);
          piece.pos[0] += (processor ? 1.75 : 2.45) * s;
          piece.pos[2] = max(
            ballR,
            piece.pos[2] + (processor ? 0.22 : 4.5) * s - 4.905 * s * s,
          );
        }
        return u(5) > 0 ? [] : [piece];
      },
    );
  }
  function check() {
    return recipe(
      "check",
      "System check",
      [
        step(deploy, pickup, pickNote),
        step(
          0.64,
          "Intake rollers",
          "Run the ground rollers alone and check the direction of rotation.",
        ),
        step(0.56, index, indexNote),
        step(
          deploy,
          "Retract pickup",
          "Stop the rollers and check clearance at the folded position.",
        ),
        step(
          0.72,
          "Tool reversal",
          "Spin the gripper inwards, coast briefly and reverse it.",
        ),
        step(raise + 0.22, lift, liftNote),
        step(
          0.52,
          kit ? "Tray reversal" : "Wrist sweep",
          kit
            ? "Reverse the tray to clear the outlet."
            : "Move through the scoring poses with the lift raised.",
        ),
        step(
          raise + 0.16,
          "Return to home",
          "Check the carriage and intake at their lower limits.",
        ),
      ],
      (u, dt) => {
        reset("coral");
        b.deploy = ease(u(0)) - ease(u(3));
        b.roller = roller * dt(1);
        b.belt = 29 * dt(2);
        b.rotor =
          24 * (min(0.31, dt(4)) - max(0, dt(4) - 0.41) - (kit ? dt(6) : 0));
        const h = ease(u(5)) - ease(u(7));
        b.elevator += kit ? 0 : 1.32 * h;
        b.wristAngle = kit ? 0 : -0.82 * sin(u(6) * PI);
        if (manta)
          setManta(b, 0.025 + 1.559 * h, (10.5 - 58.5 * sin(u(6) * PI)) * rad);
        return [];
      },
    );
  }
  function climb() {
    const p = mounts[id],
      [present, catchTime, verify, seconds] = p.times;
    return recipe(
      "climb",
      "Climb",
      [
        step(present, cage, "Align the " + p.face + " bumper. " + cageNote),
        step(
          catchTime,
          "Capture cage",
          "Watch the hook or latch move into its loaded position.",
        ),
        step(
          verify,
          "Check latch",
          "The lift waits for capture before pulling.",
        ),
        step(
          seconds,
          "Lift chassis",
          p.rotation
            ? "The cage turns about its eye while the climber pulls the frame under the chain."
            : "The chassis rises while both hooks stay on the cage.",
        ),
        ...(p.settle
          ? [
              step(
                p.settle,
                "Settle",
                "The cage and chassis swing together beneath the chain.",
              ),
            ]
          : []),
      ],
      (u, dt, opts, time) => {
        reset("coral");
        const d =
          b.dock?.cy != null ? b.dock : cageDock({ m: b.m, s: -1, i: 0 });
        const proxy = {
          m: b.m,
          manta,
          dock: d,
          x: d.x,
          y: d.y,
          a: d.a,
          vx: 0,
          vy: 0,
          omega: 0,
          engaged: time - 1 / 60,
        };
        advanceHang({ key: "reef", demo: true }, proxy);
        b.hang = proxy.hang;
        b.lift = proxy.lift;
        if (manta) {
          // Match the separate collector and wrist stops and slew rates in
          // handleManta. The grapple takes longer to swing into position.
          b.deploy = min(30, 305 * time) / 95;
          setManta(b, 0.025, max(-10, 10.5 - 215 * time) * rad);
        } else if (
          daisy ||
          id === "vortex25" ||
          id === "baja25" ||
          id === "citrus25"
        ) {
          b.deploy = b.hang.arm;
          b.wristAngle = -0.15;
        }
        return [];
      },
    );
  }
  const runs = [coral(false)];
  if (manta || kit || poof || id === "baja25") runs.push(coral(true));
  if (!kit) runs.push(algae(false), algae(true));
  runs.push(check());
  if (b.m.climb) runs.push(climb());
  const sources = [];
  const add = (label, url) => {
    if (url && !sources.some((s) => s.url === url))
      sources.push({ label, url });
  };
  add("Team CAD", t?.source?.cad);
  add("Technical binder", t?.source?.binder);
  add(
    manta ? "Robot code" : kit ? "KitBot mesh" : "Team reference",
    ref?.source,
  );
  add("Behind the Bumpers", ref?.btb);
  add("Additional reference", ref?.extra);
  if (poof) add("Undertow overview", "https://www.team254.com/frc/2025/");
  if (manta)
    add(
      "Build thread",
      "https://www.chiefdelphi.com/t/frc-6328-mechanical-advantage-2025-build-thread/477314",
    );
  const summary =
    ref?.detail ||
    "BEAN simulation concept. " +
      indexNote +
      " " +
      liftNote +
      " Travel and timing are estimated.";
  return { summary, sources, runs, height: kit ? 1.36 : manta ? 3.36 : 3.25 };
}
