// Match-frame subsystem reviews. The mechanics consume the same shaft angles,
// hopper travel, shot paths, turret bearings and rung controller as Playground.
// No frame-to-frame integration here. Seeking backwards evaluates the same pose.
import { clamp } from "./math.mjs";
import { channels, drum } from "./mechanisms.mjs";
import { advanceHang } from "./climbing.mjs";
import { interviews } from "./interviews.mjs";
import { maxSlam, minSlam, darwinFront, rad } from "./advantage.mjs";
import { rackTilt } from "./meco.mjs";
import { dye } from "./dye-rotor.mjs";
import { desiredWall, laneY } from "./flow.mjs";
import { f3 } from "./dumper-f3.mjs";
const { sin, cos, PI, max, min, hypot } = Math;
const tau = 2 * PI,
  ramp = (t, a, d) => clamp((t - a) / d);
function ease(t, a, d) {
  const u = ramp(t, a, d);
  return u * u * (3 - 2 * u);
}
const span = (t, start, end) => max(0, min(t, end) - start);
const mix = (p, q, u) => p.map((n, i) => n + (q[i] - n) * u);
const step = (title, duration, note) => ({ title, duration, note });
function pathAt(points, u) {
  const s = [0];
  for (let i = 1; i < points.length; i++)
    s.push(s[i - 1] + hypot(...points[i].map((n, k) => n - points[i - 1][k])));
  const d = s.at(-1) * clamp(u);
  let k = 1;
  while (k < points.length - 1 && s[k] < d) k++;
  return mix(
    points[k - 1],
    points[k],
    (d - s[k - 1]) / max(0.00001, s[k] - s[k - 1]),
  );
}
// Pickup system, feed stage, launch geometry, hub and pass deflection angles
// from vertical. Fixed outlets reuse their actual terminal tangent.
const profiles = {
  dumper: [
    "Slapdown",
    "11.6-inch hopper slide",
    "Four-wide live hood",
    0,
    f3.pass / rad,
  ],
  darwin: [
    "Linked slam pivot",
    "Cam-driven front wall",
    "Movable hood",
    26,
    38,
  ],
  kit26: ["Pivot pickup", "Narrow transfer", "Fixed-angle shot", 0, 0],
  remy: [
    "7.5° intake rack",
    "Kicker and live floor",
    "Encoder hood",
    6.84,
    17.64,
  ],
  note: ["Jackshaft pivot", "Single-ball backer", "Fixed-angle shot", 0, 0],
  shooter: ["Pivot pickup", "Single throat", "Yawing shooter", 0, 0],
  runner: ["Pivot pickup", "Deep hopper", "Fixed-angle shot", 0, 0],
  tower: ["Pivot pickup", "Low hopper", "Fixed-angle shot", 0, 0],
  citrus26: [
    "Pivot collector",
    "Rigid expanding hopper",
    "Three-roller hood",
    26,
    38,
  ],
  windup26: ["Sliding collector", "Five-roller bed", "Single drum", 23, 36],
  ripcurrent: [
    "Sliding collector",
    "Curved-vane rotor",
    "Compact turret",
    29,
    38,
  ],
  poofs26: ["Linear intake", "Tipping belt floor", "Four-wide drum", 26, 46],
  op26: ["Compliant slide", "Corner singulator", "Offset turret", 26, 49],
  reblitz: [
    "Single-pivot slapdown",
    "Ten-roller incline",
    "Four-wide drum",
    26,
    38,
  ],
  omega26: ["Pivot collector", "Three feeder rollers", "Silicone drum", 29, 38],
  downpour: [
    "Single-pivot intake",
    "Progressive roller bed",
    "Three-motor drum",
    26,
    47,
  ],
  bear26: ["Sliding collector", "S-shaped feeder", "Rollerless hood", 29, 54],
  cyclone: [
    "Full-width slide",
    "Eight-pocket dye rotor",
    "Centerline turret",
    26,
    38,
  ],
};
const coverHeight = {
  reblitz: 0.538,
  op26: 0.506,
  cyclone: 0.526,
  bear26: 0.541,
  omega26: 0.516,
  windup26: 0.526,
  ripcurrent: 0.538,
  dumper: f3.rim,
};
export function rebuiltManual(b, deploy) {
  const u = (b.deploy = clamp(deploy)),
    h = b.hopper;
  if (!h) return;
  if (b.remy) {
    h.angle = 0.3 * u;
    h.front = 0.33 + h.angle * cos(rackTilt);
  } else if (b.darwin || b.teamFuel) {
    h.angle = maxSlam + (minSlam - maxSlam) * u;
    h.front = b.darwin ? darwinFront(h.angle) : 0.332 + 0.297 * u;
  } else {
    h.angle = f3.fold * (1 - u);
    h.front = desiredWall(h.angle);
  }
}
function reset(b, d = 0) {
  b.contactAngles = null;
  if (b.m.id === "dumper") {
    b.hopper.net = null;
    b.hopper.pid = null;
    b.pods = Array.from({ length: 4 }, () => ({ angle: 0, roll: 0 }));
  }
  Object.assign(b, {
    hang: null,
    lift: 0,
    skid: 0,
    deploy: d,
    roller: 0,
    belt: 0,
    rotor: 0,
    turretYaw: 0,
    hoodAngle: b.remy
      ? 0
      : b.m.id === "op26"
        ? 16.5 * rad
        : b.m.id === "windup26"
          ? 12 * rad
          : b.teamFuel || b.darwin
            ? 10 * rad
            : 0,
    rpm: 0,
    spin: 0,
    load: 0,
    cargo: [],
    feeding: null,
    intaking: false,
  });
  if (b.hopper) {
    b.hopper.candidates = [];
    b.hopper.crown = coverHeight[b.m.id] ?? 0.55;
    if (b.hopper.dye) Object.assign(b.hopper.dye, { angle: 0, wheels: 0 });
  }
  rebuiltManual(b, d);
}
function spin(b, t, start, stop, speed) {
  if (b.m.id === "dumper") {
    // Integrate the match's first-order recovery analytically for reversible scrubs.
    const up = span(t, start, stop),
      down = max(0, t - stop),
      tauM = f3.recovery;
    b.spin = (1 - Math.exp(-up / tauM)) * Math.exp(-down / tauM);
    b.rpm = b.spin * f3.rpm;
    b.rotor = ((f3.rpm * tau) / 60) * (up - tauM * b.spin);
    return;
  }
  const r =
    b.teamFuel?.assembly.flywheel || (b.dumper || b.note ? 0.0508 : 0.066);
  const w = speed / (r * 0.84),
    up = 0.61,
    down = 0.54;
  const rampUp = span(t, start, start + up),
    roll = span(t, start + up, stop),
    coast = span(t, stop, stop + down);
  b.spin = rampUp / up - coast / down;
  b.rpm = (b.spin * w * 60) / tau;
  b.rotor =
    w *
    ((rampUp * rampUp) / (2 * up) + roll + coast * (1 - coast / (2 * down)));
}
function climb(b) {
  const level = b.m.climb,
    reach = b.remy ? 1.08 : 0.78 + level * 0.39,
    latch = b.remy ? 0.45 : 0.56,
    haul = b.remy ? 1.31 : 0.68 + level * 0.5;
  const z = [0, 0.686, 1.143, 1.6][level];
  return {
    id: "climb",
    title: "Climb L" + level,
    steps: [
      step(
        b.remy
          ? "Roll hooks out"
          : b.m.id === "citrus26"
            ? "Raise rigid shell"
            : "Extend hooks",
        reach,
        "Use the L" +
          level +
          " contact at " +
          z.toFixed(3) +
          " m. The collector remains clear.",
      ),
      step(
        "Seat and tension",
        latch,
        "The chassis stays down until the modeled catch closes.",
      ),
      step(
        b.remy ? "Rotate past vertical" : "Pull the chassis",
        haul,
        b.remy
          ? "The paired hooks rotate from 135° to 188°. The frame rolls about the contact."
          : "The hook height stays fixed as the winch takes in line.",
      ),
      step(
        "Hold load",
        0.6,
        "Inspect the final stroke. The model omits load deflection.",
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
        engaged: max(0, t) - 1 / 60,
      };
      advanceHang({ key: "rebuilt", demo: true }, q);
      b.hang = q.hang;
      b.lift = q.lift;
      return [];
    },
  };
}
function contactCycle(b, id) {
  const trials = b.hopperReplay.cycles[id];
  return {
    id,
    title: id === "fuel" ? "Fuel cycle" : "Ferry",
    steps: [
      step(
        "Deploy",
        0.71,
        "Lower the collector and spin up the opposing kickers.",
      ),
      step(
        "Collect fuel",
        0.94,
        "Check the squeeze at the ground roller. The contact solver calculates traction and spin.",
      ),
      step(
        "Hold fuel",
        0.85,
        "The floor banks stage fuel at the feed lip. The primer stays stopped while the drum spins up.",
      ),
      step(
        "Feed",
        1.15,
        "The roller bed starts as the arm begins to pulse. Watch the pulse amplitude respond to fuel resistance.",
      ),
      step(
        "Follow release",
        1.25,
        "The exit direction follows the drum and hood contacts. The trace includes gravity and drag.",
      ),
      step(
        "Settle",
        1.6,
        "Check the retracted wall while the drum coasts down.",
      ),
    ],
    sample(t, options = {}) {
      const run =
        trials[max(0, min(3, Math.round(Number(options.count) || 3) - 1))];
      const [fold, wall, pitch, rpm, a, balls, net, crown = 0, pid] =
        run.frames[min(run.frames.length - 1, max(0, Math.round(t * 60)))];
      reset(b, 1 - fold / 108);
      Object.assign(b.hopper, {
        angle: fold * rad,
        front: wall * 0.0254,
        net: net?.map((z) => z * 0.001),
        crown: f3.rim + crown * 0.0254,
        pid,
      });
      Object.assign(b, {
        load: balls.filter((v) => v[1]).length,
        contactAngles: a,
        hoodAngle: pitch * rad,
        rpm,
        spin: rpm / f3.rpm,
        belt: -(a.bank1 || 0),
        rearBelt: -(a.bank2 || 0),
        primer: -(a.primer || 0),
        roller: a.pickup || 0,
        rotor: -(a.drum || 0),
      });
      return balls
        .filter(([pos]) => Math.hypot(...pos) < 2.35)
        .map(([pos, held, patches]) => ({ type: "fuel", pos, held, patches }));
    },
  };
}
function fullHopper(b) {
  const run = (options) =>
    (options?.hopperFirst === false && b.hopperReplay.intakeFirst) ||
    b.hopperReplay;
  function stepsFor(options) {
    const {
      frames,
      hold,
      first,
      last,
      initial,
      remaining,
      departed,
      spilled,
      jogs,
      backoffs,
      hopperFirst,
    } = run(options);
    return [
      ...(hold
        ? [
            step(
              "Hold settled load",
              hold / 60,
              initial.hopper +
                " balls in the hopper, " +
                initial.throat +
                " at the throat and " +
                initial.nip +
                " at the shooter nip. The net starts with " +
                initial.contacts +
                " contact points.",
            ),
          ]
        : []),
      step(
        hopperFirst ? "Press and spin up" : "Spin up",
        (first - hold) / 60,
        "The roller banks start feeding once the drum reaches operating speed.",
      ),
      step(
        "Unload",
        (last - first) / 60,
        hopperFirst
          ? "Watch the wall press while the collector stays down, then clear the folding arm."
          : "Watch the collector lift first. The wall follows the arm clearance profile.",
      ),
      step(
        "Settle",
        (frames.length - 1 - last) / 60,
        departed +
          " cleared the hood, " +
          remaining +
          " stayed in the robot and " +
          spilled +
          " spilled. The intake completed " +
          jogs +
          " pulses and backed off " +
          backoffs +
          " times.",
      ),
    ];
  }
  return {
    id: "hopper",
    title: f3.reviewLoad + "-ball discharge",
    steps: stepsFor(),
    stepsFor,
    sample(t, options) {
      const { frames } = run(options);
      const [state, load, positions, contactAngles, patches, net, pid] =
        frames[min(frames.length - 1, max(0, Math.round(t * 60)))];
      const [angle, front, crown, belt, rearBelt, primer, rotor, rpm, roller] =
        state;
      reset(b, 1 - angle / f3.fold);
      Object.assign(b.hopper, {
        angle,
        front,
        crown,
        net: net?.map((z) => z * 0.001),
        pid,
      });
      Object.assign(b, {
        load,
        belt,
        rearBelt,
        primer,
        rotor,
        rpm,
        roller,
        contactAngles,
        spin: rpm / f3.rpm,
      });
      return positions.map((pos, i) => ({
        type: "fuel",
        pos,
        held: i < load,
        patches: patches?.[i],
      }));
    },
  };
}
export function rebuiltReview(b) {
  const id = b.m.id,
    ref = interviews[id],
    team = b.teamFuel,
    spec = team?.assembly;
  const [pick, feed, head, hub, pass] = profiles[id];
  const summary =
    ref?.detail ||
    {
      dumper:
        "Dumper F3. The hinged kicker tucks under the collector as the clear sides retract. Two roller banks feed the tower primer and live hood.",
      shooter:
        "Practice turret with a moving collector, narrow feed and separate tower lift.",
      runner:
        "Practice cycler with a tall hopper, roller floor and fixed launcher.",
      tower:
        "Climb practice chassis with a shallow magazine, fixed shot and three-stage lift.",
    }[id];
  const sources = [];
  for (const [label, url] of [
    ["Design reference", ref?.source],
    ["Technical reference", ref?.extra],
    ["Team archive", team?.source?.binder],
    ["Team CAD", team?.source?.cad],
    ["Interview", ref?.btb],
  ]) {
    if (
      url &&
      !sources.some(
        (s) =>
          (s.url.split("?")[0] === url.split("?")[0] &&
            s.url.includes("drive.google")) ||
          s.url === url,
      )
    )
      sources.push({ label, url });
  }
  const wide = b.dumper && !b.turret,
    ring = id === "cyclone",
    vane = id === "ripcurrent",
    corner = id === "op26",
    bean = id === "dumper";
  const travel =
    spec?.travel ||
    (b.remy ? 0.357 : b.darwin ? 0.662 : bean ? f3.fold / f3.open : 0.4065);
  const roller = bean ? f3.pickup : 2.55 / (spec?.radius || 0.044),
    floor = bean ? f3.bank1 : (team?.rate || 1.22) / 0.036;
  const close = bean ? f3.fold / f3.close : 0.95;
  function feedF3(primerTime) {
    b.rearBelt = (b.belt * f3.bank2) / f3.bank1;
    b.primer = f3.primer * primerTime;
  }
  const rim = coverHeight[id] ?? 0.55;
  const test = {
    id: "check",
    title: "System check",
    steps: [
      step(
        pick,
        travel,
        "Open at the modeled deployment rate with rollers off.",
      ),
      step(
        "Intake rollers",
        0.86,
        "Check which shafts pull fuel over the bumper. Reverse briefly to clear the mouth.",
      ),
      step(
        feed,
        0.91,
        ring
          ? "Rotate the wedge hook separately from its feed wheels."
          : bean
            ? "Run the two floor banks and primer. Check the linked wall as the collector folds."
            : id === "citrus26"
              ? "Raise the rigid upper shell through its full 182 mm stroke."
              : "Follow the feeder shafts with the launcher stopped.",
      ),
      step(
        head,
        1.32,
        b.turret
          ? "Sweep the bearing in both directions with the chassis fixed."
          : bean
            ? "Watch the sector gear trim the hood by 10° as the drum accelerates."
            : hub
              ? "Sweep the hood while the drive wheels accelerate."
              : "Check the fixed launch tangent as speed builds.",
      ),
      step(
        "Coast and retract",
        1.34,
        "Stop the flywheel and return the collection mechanism to travel position.",
      ),
      ...(bean
        ? [
            step(
              "Swerve modules",
              2.4,
              "Bench test. Turn the forks 90° in both directions while each wheel completes one revolution.",
            ),
          ]
        : []),
    ],
    sample(t) {
      const k = t - travel,
        osc = sin(PI * ramp(k, 1.77, 1.32)),
        stroke = ease(k, 0.86, 0.46) - ease(k, 1.32, 0.45);
      reset(
        b,
        bean
          ? ramp(t, 0, travel) - ramp(k, 3.15, close)
          : ease(t, 0, travel) - ease(k, 3.15, 1.18),
      );
      b.roller = roller * (span(k, 0.03, 0.53) - span(k, 0.59, 0.83));
      b.belt = floor * span(k, 0.86, 1.77);
      if (ring) {
        b.hopper.dye.angle = -tau * dye.hookRps * span(k, 0.86, 1.31);
        b.hopper.dye.wheels = tau * dye.wheelRps * span(k, 1.31, 1.77);
      }
      if (bean) {
        feedF3(span(k, 0.86, 1.77));
        const roll = tau * ease(k, 4.43, 2.4);
        for (const pod of b.pods) {
          pod.roll = roll;
          pod.angle = (PI / 2) * sin(roll);
        }
      }
      if (id === "citrus26") b.hopper.crown = rim + 0.182 * stroke;
      if (b.turret) b.turretYaw = sin(tau * ramp(k, 1.77, 1.32)) * 1.25;
      b.hoodAngle += (pass * rad - b.hoodAngle) * osc;
      spin(b, k, 1.77, 3.09, 7);
      return [];
    },
  };
  function cycle(ferry) {
    const speed = bean ? f3.rpm * f3.metresPerRpm : ferry ? 10.4 : 7.3,
      angle = rad * (ferry ? pass : hub),
      yaw = b.turret ? (ferry ? -1.24 : 0.65) : 0;
    const stageAt = travel + 1.45,
      prime = stageAt + 0.66,
      send = prime + 0.78,
      resetAt = send + 1.68;
    const bore = bean ? drum(0, { ...b, hoodAngle: angle }) : null;
    const feedTime = bean ? f3.feed + (bore.length - bore.s[22]) / speed : 0.33;
    const steps = [
      step(pick, travel, "Check ground clearance as the collector opens."),
      step(
        "Collect fuel",
        1.45,
        "The floor roller lifts each ball into the modeled transfer path.",
      ),
      step(
        "Hold fuel",
        0.66,
        feed + " holds the sample load with the launch wheel idle.",
      ),
      step(
        b.turret ? "Aim and spin up" : "Spin up",
        0.78,
        b.turret
          ? "Track a " + Math.round(yaw / rad) + "° bearing before feeding."
          : bean || hub
            ? "Set the hood for the " + (ferry ? "pass" : "hub shot") + "."
            : "Vary wheel speed at the fixed firing angle.",
      ),
      step(
        feed,
        feedTime,
        ring
          ? "The hook reaches each sector before feed wheels push fuel up the center."
          : corner
            ? "The silicone floor narrows the queue into the quarter-pipe belts."
            : bean
              ? "The returning arm draws the hopper wall inward as the primer feeds the row."
              : wide
                ? "Watch the row enter the wheel contact arc."
                : "The next ball waits until the previous throat clears.",
      ),
      step(
        ferry ? "Ferry release" : "Hub release",
        1.68 - feedTime,
        "Follow the tangent out of the hood. Free flight uses an estimated " +
          speed.toFixed(1) +
          " m/s and gravity.",
      ),
      step(
        "Stow",
        1.45,
        bean
          ? "Check the folded collector and retracted wall as the drum coasts down."
          : "Allow the wheels to coast before returning to the starting pose.",
      ),
    ];
    return {
      id: ferry ? "ferry" : "fuel",
      title: ferry ? "Ferry" : "Fuel cycle",
      steps,
      sample(t, options = {}) {
        const count = max(
          1,
          min(
            b.note ? 1 : id === "omega26" ? 3 : 4,
            Math.round(Number(options.count) || 3),
          ),
        );
        const packing = ease(t, prime, 0.72) - ease(t, resetAt, 0.46);
        const stow = bean
            ? ramp(t, prime, close)
            : ease(t, resetAt + 0.48, close),
          aim = ease(t, prime, 0.57) - ease(t, resetAt, 0.7);
        reset(b, (bean ? ramp : ease)(t, 0, travel) - stow);
        b.hoodAngle += (angle - b.hoodAngle) * aim;
        b.turretYaw = yaw * aim;
        b.intaking = t > travel && t < stageAt;
        b.roller = roller * span(t, travel * 0.72, stageAt);
        const run = span(t, send - 0.11, send + 1.19);
        b.belt = floor * (span(t, travel, stageAt) + run);
        if (bean) feedF3(run);
        else if (b.hopper && !b.turret)
          rebuiltManual(b, b.deploy * (1 - 0.55 * packing));
        if (vane)
          b.belt =
            floor * span(t, travel, stageAt) +
            ((PI / 4) * span(t, send, send + 0.23 * count)) / (0.23 * 0.139);
        if (ring) {
          // Index the next sector at 2.5 rps, then dwell while feed wheels clear.
          b.hopper.dye.angle = -tau * dye.hookRps * span(t, send - 0.15, send);
          for (let j = 1; j < count; j++)
            b.hopper.dye.angle -=
              tau *
              dye.hookRps *
              span(t, send + 0.2 * j - 0.05, send + 0.2 * j);
          b.hopper.dye.wheels = tau * dye.wheelRps * run;
        }
        spin(b, t, prime, send + 1.2, speed);
        const pieces = [];
        for (let i = 0; i < count; i++) {
          const lane = wide
            ? id === "omega26"
              ? (i - (count - 1) / 2) * 0.19
              : bean
                ? laneY([1, 2, 0, 3][i])
                : (i - (count - 1) / 2) * 0.1515
            : (i - (count - 1) / 2) * 0.153;
          const path = b.dumper
            ? drum(bean ? [1, 2, 0, 3][i] : 0, {
                ...b,
                hopper: { ...b.hopper, candidates: [{ ball: { y: lane } }] },
              })
            : channels(b)[0];
          const pts = path.points,
            idx = b.dumper ? 12 : path.s.indexOf(path.stage);
          let lead = pts.slice(0, idx + 1),
            after = pts.slice(idx);
          if (ring || vane) {
            const x = ring ? team.x : -0.014,
              r = ring ? dye.orbit : 0.211;
            const point = (a) => [
              x + r * cos(a),
              r * sin(a),
              ring ? 0.242 : 0.298,
            ];
            const station = ring ? (-(i + 3) * PI) / 4 : PI - (i * PI) / 4;
            lead = pts.slice(0, 8).map(([x, _, z]) => [x, lane, z]);
            const [sx, sy] = point(station);
            lead.push([0.15, lane, 0.393], [sx, sy, 0.413], point(station));
            after = ring
              ? [
                  point(station),
                  [
                    x + 0.139 * cos(station + 0.095),
                    0.139 * sin(station + 0.095),
                    0.278,
                  ],
                  [x, 0, 0.318],
                  ...pts.slice(13),
                ]
              : [point(PI), [x - r, 0, 0.425], ...pts.slice(16)];
          } else if (corner) {
            lead = pts.slice(0, 8).map(([x, _, z]) => [x, lane, z]);
            lead.push([0.1, lane, 0.29]);
            after = [lead.at(-1), [-0.042, lane, 0.275], ...pts.slice(13)];
          } else if (!wide && !b.note) {
            lead = pts.slice(0, idx).map(([x, _, z]) => [x, lane, z]);
            lead.push([
              id === "kit26" ? 0.135 : 0.074,
              lane,
              id === "kit26" ? 0.251 : 0.266,
            ]);
            after =
              id === "kit26"
                ? [lead.at(-1), [0.133, lane, 0.417], ...pts.slice(idx + 2)]
                : [lead.at(-1), [-0.1, lane, 0.299], ...pts.slice(idx + 1)];
          }
          const mouth = lead[0];
          const start = travel + (wide ? 0 : i * (ring ? 0.206 : 0.16)),
            inDur = wide ? 0.79 : 0.82;
          const gap = wide ? 0 : ring ? 0.2 : vane ? 0.23 : 0.235;
          const depart = send + i * gap;
          const push = bean
            ? feedTime
            : wide
              ? 0.22
              : ring
                ? 0.13
                : vane
                  ? 0.108
                  : 0.31;
          const fly = t - depart - push;
          let pos,
            held = false;
          if (t < start)
            pos = [
              mouth[0] + 0.13 * (1 - ease(t, start - 0.3, 0.3)),
              mouth[1],
              mouth[2],
            ];
          else if (bean && t < start + f3.transfer) {
            // Match advancePick traverses the first seven CAD spans in equal time.
            const progress = ((t - start) * 7) / f3.transfer,
              index = min(6, Math.floor(progress));
            pos = mix(lead[index], lead[index + 1], progress - index);
          } else if (bean && t < start + inDur)
            pos = pathAt(
              lead.slice(7),
              ramp(t, start + f3.transfer, inDur - f3.transfer),
            );
          else if (t < start + inDur) pos = pathAt(lead, ease(t, start, inDur));
          else if (t < depart) {
            pos = lead.at(-1);
            held = true;
            if (vane) {
              const a = PI - (max(0, i - (t - send) / gap) * PI) / 4;
              if (t > send)
                pos = [-0.014 + 0.211 * cos(a), 0.211 * sin(a), 0.298];
            }
          } else if (fly < 0) {
            const u = clamp((t - depart) / push);
            pos = pathAt(
              after,
              bean ? 0.19 * u + 0.81 * u * u : 0.34 * u + 0.66 * u * u,
            );
          } else {
            const v = speed * cos(path.pitch),
              [x, y, z] = path.exit;
            pos = [
              x + v * fly * cos(path.offset),
              y + v * fly * sin(path.offset),
              z + speed * sin(path.pitch) * fly - 4.905 * fly * fly,
            ];
            if (hypot(...pos) > 2.35 || pos[2] < 0.075) continue;
          }
          if (t >= start && fly < 0)
            b.cargo.push({
              ball: { x: pos[0], y: pos[1], z: pos[2] },
              lane: i,
            });
          pieces.push({
            type: "fuel",
            pos,
            held,
            ...(held && !i ? { grab: "fuel" } : {}),
            rotation: [
              0,
              span(t, start, depart + push) * 13 + max(0, fly) * 35,
              0,
            ],
          });
        }
        b.load = b.cargo.length;
        return pieces;
      },
    };
  }
  const runs =
    bean && b.hopperReplay?.cycles
      ? [contactCycle(b, "fuel"), contactCycle(b, "ferry"), test]
      : [cycle(false), cycle(true), test];
  if (bean && b.hopperReplay) runs.push(fullHopper(b));
  if (b.m.climb) runs.push(climb(b));
  return { summary, sources, runs };
}
