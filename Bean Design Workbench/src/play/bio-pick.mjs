import { stepPassive as step2910 } from "./mounted.mjs";
// BioBean. SI. Shared capture curve with the CAD viewer.
import {
  approach,
  contact,
  diameter,
  height,
  leadRoller,
  liner,
  section,
  railContact,
  stationAt,
  rearSpan,
  beltOverlap,
} from "./bio-channel.mjs";
import { passiveLimits, stepPassive } from "./passive.mjs";
export { approach, passiveLimits };
const { hypot, cos, sin, min, max, abs, atan2 } = Math;
export const mouth = {
  // Stroke time and the three pickup milestones in seconds.
  time: 0.8,
  over: 0.272,
  rear: 0.581,
  front: 0.381,
  // The carpet approach and the older curved feed have separate bounds.
  face: 0.68,
  back: 0.574,
  ceiling: 0.084,
  roll: (5 * Math.PI) / 180,
  // Lead roller center and radius.
  x: leadRoller[0] / 1000,
  z: leadRoller[1] / 1000,
  radius: 0.024199,
  // Sweep clearance, approach setpoint, lateral guard, stroke, approach and tread speeds.
  clear: 0.925,
  wait: 0.98,
  span: 0.427,
  guard: 0.72,
  speed: 1,
  tread: 2.25,
  transport: 1.5,
};
// Field acquisition window. At the rigid head the free tip opening is
// 358 mm. The beveled tip is above the widest section of a flat Seed.
// The mounted solver evaluates guide loads separately from this window.
export const opening = (yaw) =>
  0.202 - Math.hypot(0.127 * Math.cos(yaw), 0.07366 * Math.sin(yaw));
// Compute the first roller contact in the sagittal plane by maximizing
// the horizontal extent of the ellipsoid and tread at a common height.
// The outermost point on the tread alone overstates reach on the floor.
export function rollerReach(yaw, z = 0.07366, r = 0.07366, mounted = false) {
  const nose = mounted
    ? { x: 0.62215647, z: 0.16133537, radius: 0.0262 }
    : mouth;
  const dz = nose.z - z,
    R = nose.radius;
  let lo = max(0, dz - R),
    hi = min(dz, r);
  if (lo > hi) return 0;
  const w = hypot(0.127 * sin(yaw), r * cos(yaw));
  const half = (h) => Math.sqrt(max(0, 1 - (h / r) ** 2));
  const round = (h) => Math.sqrt(max(0, R * R - (dz - h) ** 2));
  for (let i = 0; i < 18; i++) {
    const h = (lo + hi) / 2;
    if ((dz - h) * r * r * half(h) > w * h * round(h)) lo = h;
    else hi = h;
  }
  return nose.x + w * half(hi) + round(hi);
}
export const feedRPM = Math.round(
  (mouth.tread * 30) / (Math.PI * mouth.radius),
);
// Coordinates along the 4° feed path. Rear hardware and its Seed rotate
// about the last upper idler. The front pocket and Door remain fixed.
export const pivot = [-0.02374200471, 0, 0.37384179139],
  stroke = (33 * Math.PI) / 180;
export const rail = {
  rear: -0.105,
  front: 0.16,
  door: 0.304,
  silo: -0.275,
  pitchTime: 0.34,
  transferTime: 0.2,
  feedTime: 0.16,
};
// Broadside Seed coasts from the last contact on the meter to the first
// flywheel. Estimate the velocity needed to cover the complete feed in
// the nominal time, then integrate gravity during the unsupported interval.
// The nip uses a constant acceleration estimate, not a force rating.
export const rearExitSpeed = 8.02678;
export function rearFeed(size = diameter, speed) {
  const { leave, enter, gap } = rearSpan(size),
    last = leave * 0.001,
    first = enter * 0.001;
  const span = gap * 0.001,
    g = 9.81 * sin((37 * Math.PI) / 180);
  const meter = rail.rear - last,
    nip = first - rail.silo,
    minSpeed = Math.sqrt(2 * g * span);
  const arrive = (v) => Math.sqrt(max(0, v * v - minSpeed * minSpeed));
  const time = (v) =>
    meter / v +
    (2 * span) / (v + arrive(v)) +
    (2 * nip) / (arrive(v) + rearExitSpeed);
  if (speed === undefined) {
    let lo = minSpeed,
      hi = rearExitSpeed;
    for (let i = 0; i < 32; i++) {
      const v = (lo + hi) / 2;
      if (time(v) > rail.feedTime) lo = v;
      else hi = v;
    }
    speed = hi;
  }
  if (!(speed > minSpeed) || !Number.isFinite(speed)) return null;
  const v = arrive(speed),
    coast = (2 * span) / (speed + v);
  const start = meter / speed,
    end = start + coast,
    finish = time(speed);
  const acceleration = (rearExitSpeed - v) / (finish - end);
  const sag = 0.5 * 9.81 * cos((37 * Math.PI) / 180) * coast * coast;
  function station(t) {
    if (t >= finish - 1e-9) return rail.silo;
    if (t <= start) return rail.rear - speed * t;
    if (t < end) return last - speed * (t - start) + (g * (t - start) ** 2) / 2;
    return first - v * (t - end) - (acceleration * (t - end) ** 2) / 2;
  }
  function timeAt(s) {
    if (s >= last) return (rail.rear - s) / speed;
    if (s > first)
      return (
        start +
        (2 * (last - s)) /
          (speed + Math.sqrt(max(0, speed ** 2 - 2 * g * (last - s))))
      );
    return (
      end +
      (2 * (first - s)) /
        (v + Math.sqrt(v * v + 2 * acceleration * (first - s)))
    );
  }
  return {
    last,
    first,
    speed,
    minSpeed,
    coast,
    sag,
    acceleration,
    finish,
    station,
    timeAt,
  };
}
export const rearMotion = rearFeed();
// At the Door the fixed indexer feeds slowly before the final burst.
// Ramp to the nominal launch-study velocity at the exit, rather than
// stepping instantly from a uniform transport velocity to 4.2 m/s.
export const doorExitSpeed = 4.2;
const cruise = 0.5,
  burst =
    (2 * (rail.door - rail.front - cruise * rail.feedTime)) /
    (doorExitSpeed - cruise);
const accelerateAt = rail.feedTime - burst,
  frontAccel = (doorExitSpeed - cruise) / burst;
export function doorStation(t) {
  if (t >= rail.feedTime - 1e-9) return rail.door;
  return (
    rail.front +
    cruise * max(0, t) +
    (frontAccel * max(0, t - accelerateAt) ** 2) / 2
  );
}
function doorTime(s) {
  const d = s - rail.front - cruise * accelerateAt;
  if (d <= 0) return (s - rail.front) / cruise;
  return (
    accelerateAt +
    (2 * d) / (cruise + Math.sqrt(cruise * cruise + 2 * frontAccel * d))
  );
}
export const slot = (j) => (j ? rail.front : rail.rear);
// Pocket occupancy includes orientation and lateral clearance. Equivalent
// tips are interchangeable, so check yaw modulo half a turn.
export const alignedSeed = (b, j) =>
  Number.isFinite(b.seedCenters[j]) &&
  Math.abs(b.seedSides[j]) <= passiveLimits.feedY &&
  Math.abs(Math.atan(Math.tan(b.seedYaws[j]))) <= passiveLimits.feedYaw;
export const seated = (b) =>
  !b.acquiring &&
  b.load <= 2 &&
  b.seedCenters.length === b.load &&
  b.seedSides.length === b.load &&
  b.seedYaws.length === b.load &&
  b.seedCenters.every((s, j) => s === slot(j) && alignedSeed(b, j));
export const pickTime = (j) => (j === 0 ? mouth.rear : mouth.front);
const bound = (v, l, h) => min(h, max(l, v)),
  mix = (a, b, t) => a + t * (b - a);
export const travel = (v, to, step) =>
  abs(v - to) <= step + 1e-9 ? to : v + Math.sign(to - v) * step;
// Use the same triangular velocity profile as the CAD motion study.
// Keep b.mouth in physical travel units so the mesh and inertia stay aligned.
const strokeTime = (f) =>
  f < 0.5 ? Math.sqrt(f / 2) : 1 - Math.sqrt((1 - f) / 2);
export function strokeAt(elapsed, duration) {
  const t = bound(elapsed / duration, 0, 1);
  return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2;
}
function moveAxis(f, to, dt, duration) {
  return strokeAt(travel(strokeTime(f), to, dt / duration), 1);
}
export const moveMouth = (f, to, dt) => moveAxis(f, to, dt, mouth.time);
export const movePitch = (f, to, dt) => moveAxis(f, to, dt, rail.pitchTime);
export function seedPose(s, deploy, side = 0, mounted = false) {
  const a = (4 * Math.PI) / 180,
    x = -0.001 + s * cos(a),
    z = 0.269 - s * sin(a);
  if (!deploy && abs(s) < 0.006) {
    const { rise } = railContact(s * 1000, diameter, side * 1000, mounted);
    return [x, side, z + (rise * 0.001) / cos(a)];
  }
  if (s >= 0 || !deploy) return [x, side, z];
  const [px, , pz] = pivot,
    t = stroke * deploy,
    dx = x - px,
    dz = z - pz;
  let drop = 0;
  // Resolve gravity normal to the rail while neither roller touches.
  // Once the lower launch wheel catches it, approximate recentering
  // over the nip travel. The calibrated release point remains unchanged.
  if (deploy === 1 && s < rearMotion.last) {
    const { last, first, timeAt, coast, sag } = rearMotion;
    drop =
      sag *
      (s >= first
        ? ((timeAt(s) - timeAt(last)) / coast) ** 2
        : bound((s - rail.silo) / (first - rail.silo), 0, 1));
  }
  return [
    px + dx * cos(t) + dz * sin(t) - drop * sin(a + t),
    side,
    pz + dz * cos(t) - dx * sin(t) - drop * cos(a + t),
  ];
}
// Stop at each pocket, including when a shot is cancelled or reversed.
export function advanceSeed(b, j, dt) {
  const { rear, front, door, silo, transferTime, feedTime } = rail;
  const s = b.seedCenters[j],
    feed = b.indexing?.j === j ? b.indexing : null;
  if (b.engaged || b.leg || b.tilting || b.acquiring || !alignedSeed(b, j))
    return s;
  if (feed && (feed.door ? j !== b.load - 1 : j !== 0 || s > rear)) return s;
  if (
    b.load === 2 &&
    (j === 1 ? b.seedCenters[0] !== rear : b.seedCenters[1] !== front)
  )
    return s;
  const exit = feed ? (feed.door ? door : silo) : slot(j);
  if (exit === silo || s < rear) {
    if (b.deploy !== 1) return s;
    if (exit === silo) return rearMotion.station(rearMotion.timeAt(s) + dt);
    return travel(s, rear, rearMotion.speed * dt);
  }
  if (b.deploy !== 0) return s;
  if (s > front || (s === front && exit === door))
    return exit === door
      ? doorStation(doorTime(s) + dt)
      : travel(s, front, ((door - front) * dt) / feedTime);
  const next = travel(
    s,
    exit === door ? front : exit,
    ((front - rear) * dt) / transferTime,
  );
  // Check the split again between shots and on a cancelled transfer.
  if (s !== next && Math.max(s, next) > -0.03 && Math.min(s, next) < 0.042) {
    let at = s;
    while (at !== next) {
      at = travel(at, next, 0.001);
      const { above, below, pinch } = railContact(
        at * 1000,
        diameter,
        b.seedSides[j] * 1000,
        b.m?.id === "biobean",
      );
      if (above <= 0 || below <= 0 || pinch > 20) return s;
    }
  }
  return next;
}
// Use distance along the actual roller path so the steep lift does not
// create a speed jump during transfer, reversal or a late pickup.
const feed = approach
  .filter(([x]) => x <= mouth.face * 1000)
  .map(([x, , z]) => [x, 0, z]);
for (let i = 1; i < feed.length; i++) {
  const [x, s, z] = feed[i - 1];
  feed[i][1] = s + hypot(feed[i][0] - x, feed[i][2] - z);
}
const length = feed.at(-1)[1];
for (const point of feed) point[1] *= mouth.over / length;
function feedAge(forward) {
  let i = 1;
  while (i < feed.length - 1 && feed[i][0] > forward) i++;
  const [x, t] = feed[i - 1],
    [y, s] = feed[i];
  return mix(t, s, (forward - x) / (y - x));
}
function feedX(forward, u) {
  let i = 1;
  const age = mix(feedAge(forward), mouth.over, u);
  while (i < feed.length - 1 && feed[i][1] < age) i++;
  const a = feed[i - 1],
    b = feed[i];
  return mix(a[0], b[0], (age - a[1]) / (b[1] - a[1]));
}
// Include the variable gap between the fixed belts, through the pitch
// split and into the 138.504 mm rear stage. The launch wheel gap is 130 mm.
export function seedShape(x, deploy, z, mounted = false) {
  if (x > 0.30226) return section(x * 1000, z == null ? undefined : z * 1000);
  const theta = ((4 + 33 * deploy) * Math.PI) / 180;
  // Invert the rear pivot before measuring station along the channel.
  let s = stationAt(1000 * x);
  if (x < -0.03 && deploy) {
    const [u, , v] = seedPose(rail.rear, deploy);
    const along =
      z == null
        ? (x - u) / cos(theta)
        : (x - u) * cos(theta) - (z - v) * sin(theta);
    s = -105 + 1000 * along;
  }
  return [
    s >= -30 ? (4 * Math.PI) / 180 : theta,
    1 - max(0, railContact(s, diameter, undefined, mounted).pinch) / diameter,
  ];
}
export function feedStation({ j, age }) {
  const t = bound((age - mouth.over) / (pickTime(j) - mouth.over), 0, 1);
  return t === 1 ? slot(j) : mix(rail.door, slot(j), t);
}
export const inThroat = (f) =>
  !!f?.backingOut || (!!f?.passive && !f.transferred);
export const pickupRoll = (f) =>
  (f.roll || 0) * max(0, 1 - ((f.passive?.age || 0) + f.age) / 0.05);
export function pickPose(f) {
  if (inThroat(f)) return [f.forward, f.side, f.z];
  const { side, forward, z, age } = f,
    v = bound(age / mouth.over, 0, 1);
  if (v >= 1) {
    const pose = seedPose(feedStation(f), 0, side, f.passive?.mounted2910);
    if (!f.crossing) return pose;
    const t = bound((age - mouth.over) / 0.02, 0, 1);
    return pose.map((value, i) => mix(f.crossing[i], value, t));
  }
  const x = feedX(forward * 1000, v);
  return [x * 0.001, side, mix(z, height(x) * 0.001, bound(age / 0.015, 0, 1))];
}
// The optical pairs cross the center plane at +300, +160 and -105 mm
// along the rail. Read the moving Seed only, so an occupied rear pocket
// cannot acknowledge a front transfer.
export function beamState([x, , z], j, size = diameter) {
  const crossed = (s) => {
    const [u, , v] = seedPose(s, 0);
    return hypot(u - x, v - z) <= size * 0.0005;
  };
  return { entry: crossed(0.3), seat: crossed(slot(j)) };
}
// Simulation envelope, not a material rating. Accept 0.5 mm of carpet
// contact tolerance on the loose capsule before it takes the load.
// A driven tread or index belt must stay in contact. The floor
// and fixed wear pad never count as propulsion.
export function poweredOverlap(
  { above, below, roof, bed },
  side = 0,
  size = diameter,
) {
  const upper = beltOverlap(roof, above, side, size);
  return min(upper, below);
}
// Bound admissible
// diameters once, at 0.1 mm intervals, from the actual channel geometry.
// A smaller section may lose contact, a larger one can exceed 20 mm
// squeeze. Neither should be captured and moved along a nominal path.
const envelopes = new Map();
export function sectionEnvelope(mounted = false) {
  if (!envelopes.has(mounted)) {
    let minimum = 0,
      maximum = Infinity;
    function include({ above, below, pinch }) {
      minimum = max(minimum, diameter - 2 * min(above, below));
      maximum = min(maximum, diameter + 20 - pinch);
    }
    for (let i = 6800; i >= 3023; i--) {
      const c = contact(i / 10, height(i / 10));
      // At the entry the floor is the initial opposing surface.
      include(c);
    }
    for (let i = 3040; i >= -1050; i--)
      include(railContact(i / 10, diameter, undefined, mounted));
    // Resolve the staggered lanes around the transfer gap at 0.1 mm
    // station increments and 0.2 mm lateral increments.
    for (let i = -60; i <= 60; i++)
      for (let y = -142; y <= 142; y++)
        include(railContact(i / 10, diameter, y / 5, mounted));
    envelopes.set(mounted, Object.freeze({ minimum, maximum }));
  }
  return envelopes.get(mounted);
}
export function sectionFits(size, mounted = false) {
  const { minimum, maximum } = sectionEnvelope(mounted);
  return Number.isFinite(size) && size > minimum && size <= maximum;
}
export function channelFault(
  x,
  z,
  size = diameter,
  roll = 0,
  side = 0,
  mounted = false,
) {
  if (
    !Number.isFinite(size) ||
    size <= 0 ||
    ![x, z, roll, side].every(Number.isFinite)
  )
    return "Invalid Seed";
  const { above, below, pinch, bed, roof } =
    x > 0.30226
      ? contact(x * 1000, z * 1000, size)
      : railContact(stationAt(x * 1000), size, side * 1000, mounted);
  // On arrival one of the capsule end centers can sit lower than its
  // midpoint. The 53.34 mm straight half-length is the Rapier dimension.
  const floorReach = bed === 0 ? 53.34 * abs(sin(roll)) : 0;
  if (
    x > 0.30226
      ? beltOverlap(roof, above, side * 1000, size) <= 0 ||
        below + floorReach <= (bed === 0 ? -0.5 : 0)
      : above <= 0 || below <= 0
  )
    return "Lost contact";
  if (pinch > 20) return "Excess compression";
  return "";
}
// A constrained feed follows the measured path only while driven
// and interlocked. Sample inside each 60 Hz tick so that a
// discontinuity narrower than a full tick cannot be skipped.
function allowed(b, f) {
  return (
    f &&
    b.load <= 2 &&
    f.j >= 0 &&
    b.seedCenters.length === b.load &&
    b.mouth === 1 &&
    b.deploy === 0 &&
    !b.engaged &&
    !b.leg &&
    !b.tilting &&
    !b.indexing &&
    f.j === b.load - 1 &&
    (f.j === 0 || (b.seedCenters[0] === rail.rear && alignedSeed(b, 0)))
  );
}
// One tread command throughout intake. The passive model advances the
// piece under contact. It has no connection to chassis or motor commands.
export function advancePickup(b, dt, read = beamState) {
  const f = b.acquiring;
  if (!allowed(b, f)) return "hold";
  if (!inThroat(f)) return advanceTransfer(b, dt, read);
  const p = f.passive;
  if (f.reverse) {
    // The reversed tread carries the exposed piece outward. Preserve
    // its measured lateral position and angle all the way to release.
    const rate = bound(-b.rpm / feedRPM, 0, 1);
    if (!rate) return "hold";
    if (f.forward >= passiveLimits.x) return "release";
    f.forward = travel(f.forward, passiveLimits.x, dt * mouth.transport * rate);
    const top = height(f.forward * 1000) * 0.001;
    f.z = travel(f.z, top, dt * 2 * rate);
    return f.forward === passiveLimits.x ? "release" : "reverse";
  }
  if (b.rpm <= 0) return "hold";
  const state = (p.mounted2910 ? step2910 : stepPassive)(
    p,
    max(0, dt - (f.delay || 0)) * min(1, b.rpm / feedRPM),
  );
  f.delay = 0;
  f.yaw = b.seedYaws[f.j] = p.yaw;
  f.side = b.seedSides[f.j] = p.side;
  f.forward = p.forward;
  f.z = p.z;
  // Sample the entry beam during free motion, including the clear
  // interval before first entry. A stuck-high sensor must not authorize feed.
  const beams = read([p.forward, p.side, p.z], f.j, f.size);
  if (!beams.entry) f.armed = true;
  if ((beams.entry && !f.armed) || (beams.seat && !f.entered))
    f.sensorFault = "Path occupied";
  if (beams.entry && f.armed) f.entered = true;
  if (state === "ready" && !f.entered) f.sensorFault ||= "No entry signal";
  if (state === "fault" || f.sensorFault) {
    // A failed clearance check represents a physical blockage. Use the
    // same stalled-transport timer as the rest of the feed, with no pose
    // measurement in the controls.
    f.fault = f.sensorFault || "Intake blocked";
    f.stall = (f.stall || 0) + dt;
    if (f.stall + 1e-9 < 0.2) return "jam";
    f.reverse = true;
    return "timeout";
  }
  if (state !== "ready") return "contact";
  // Join the existing path at its actual station, without resetting the
  // pose or replaying the part of the motion already completed.
  // The entry beam has already been crossed during the free motion.
  f.transferred = true;
  f.spin = p.omega;
  f.age = mouth.over;
  f.crossing = [p.forward, p.side, p.z];
  f.forward = mouth.face;
  f.z = diameter * 0.0005;
  return "advance";
}
export function advanceTransfer(b, dt, read = beamState) {
  const f = b.acquiring;
  if (!allowed(b, f)) return "hold";
  const dir = f.reverse ? -1 : 1,
    rate = bound((dir * b.rpm) / feedRPM, 0, 1),
    end = f.reverse ? 0 : pickTime(f.j);
  const target = travel(f.age, end, dt * rate);
  let fault = !rate
    ? "Drive stalled"
    : !f.reverse && !f.transferred && !alignedSeed(b, f.j)
      ? "Feed skew"
      : "";
  while (!fault && f.age !== target) {
    const age = travel(f.age, target, 0.001);
    const pose = pickPose({ ...f, age });
    fault = channelFault(
      pose[0],
      pose[2],
      f.size,
      pickupRoll({ ...f, age }),
      f.side,
      f.passive?.mounted2910,
    );
    if (fault) break;
    if (!f.reverse && f.transferred) {
      // Linearized two-strip nip. A skew loads one side first. Estimate
      // restoring stiffness using the 42 mm lane spacing and critical damping.
      if (pose[0] < 0.358 && pose[0] > 0.159) {
        const h = age - f.age,
          w = Math.sqrt((2 * f.passive.stiffness * 0.021 ** 2) / f.passive.I);
        f.spin -= h * w * (w * Math.atan(Math.tan(f.yaw)) + 2 * f.spin);
        b.seedYaws[f.j] = f.yaw += h * f.spin;
      }
      if (age === end && !alignedSeed(b, f.j)) {
        fault = "Feed skew";
        break;
      }
    }
    if (!f.reverse) {
      const { entry, seat } = read(pose, f.j, f.size);
      if (!entry) f.armed = true;
      if ((entry && !f.armed) || (seat && !f.entered)) {
        fault = "Path occupied";
        break;
      }
      f.entered ||= entry;
      if (age >= mouth.over && !f.entered) {
        fault = "No entry signal";
        break;
      }
      if (age === end && (!seat || entry)) {
        fault = "Check seat signal";
        break;
      }
    }
    f.age = age;
  }
  b.seedCenters[f.j] = feedStation(f);
  f.fault = fault;
  f.stall = fault ? (f.stall || 0) + dt : 0;
  if (fault) {
    if (f.stall + 1e-9 >= 0.2 && !f.reverse) {
      f.reverse = true;
      return "timeout";
    }
    return "jam";
  }
  if (f.reverse && f.age === 0) {
    // Continue through the projecting mouth before returning to Rapier.
    f.backingOut = true;
    return "reverse";
  }
  if (f.age === end) return "seated";
  return f.reverse ? "reverse" : "advance";
}
// The long axis is local +Y and has equivalent ends. Choose its sign
// once at capture. Positive yaw means the +Y tip is displaced toward +X.
export function facing(p, heading) {
  const q = p.q,
    c = cos(heading),
    s = sin(heading);
  const x = q ? 2 * (q.x * q.y - q.z * q.w) : 0,
    y = q ? 1 - 2 * (q.x * q.x + q.z * q.z) : 1;
  const across = c * y - s * x,
    along = c * x + s * y,
    sign = across < 0 ? -1 : 1;
  const roll = q
    ? Math.asin(bound(2 * (q.y * q.z + q.x * q.w) * sign, -1, 1))
    : 0;
  const yaw = atan2(sign * along, abs(across));
  return { skew: (abs(yaw) * 180) / Math.PI, yaw, roll };
}
