import { clamp, wrap } from "./math.mjs";
import intakePaths from "./summit-entry.json" with { type: "json" };
import { isSummit, chooseRow, useDrum } from "./summit-fire.mjs";
// Coordinates are in the robot's working frame. +X is the intake, +Z is up.
// Guided pieces move by distance along a track. The final tangent defines the bore.
import { feedY, outlet } from "./machine.mjs";
import { grip, carried } from "./teams.mjs";
import { remyPath, notePath } from "./meco.mjs";
import { darwinPoints, mantaPiece, mantaThrow } from "./advantage.mjs";
import { newFuel, fuelPos, laneY } from "./flow.mjs";
import { cadPaths } from "./paths.mjs";
const { cos, sin, hypot, PI, abs, atan2 } = Math;
const smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
export const floorOffset = 0.017;
export function attitude(b) {
  if (b.type === "seed")
    return { roll: 0, pitch: b.grade || 0, lift: b.gradeZ || 0 };
  return b.ride || { roll: 0, pitch: 0, lift: 0 };
}
export function robotVector(b, [x, y, z]) {
  let { roll, pitch } = attitude(b);
  const yy = y * cos(roll) - z * sin(roll),
    h = z * cos(roll) + y * sin(roll);
  const xx = x * cos(pitch) + h * sin(pitch);
  return [
    xx * cos(b.a) - yy * sin(b.a),
    xx * sin(b.a) + yy * cos(b.a),
    h * cos(pitch) - x * sin(pitch),
  ];
}
export function worldPoint(b, point) {
  let [x, y, z] = robotVector(b, point);
  return [
    b.x + x,
    b.y + y,
    z +
      (b.m.game === "rebuilt" ? 0.004 : b.m.id === "summit" ? 0 : floorOffset) +
      attitude(b).lift,
  ];
}
function track(points, stage, exit = points.length - 1) {
  let s = [0];
  for (let i = 1; i <= exit; i++)
    s.push(s.at(-1) + hypot(...points[i].map((n, j) => n - points[i - 1][j])));
  const [x, y, z] = points.at(-1).map((n, j) => n - points.at(-2)[j]);
  return {
    points,
    s,
    exit: points[exit],
    stage: s[stage],
    length: s[exit],
    offset: atan2(y, x),
    pitch: atan2(z, hypot(x, y)),
  };
}
function sample(t, s) {
  let i = 1;
  while (i < t.s.length - 1 && t.s[i] < s) i++;
  return mix(
    t.points[i - 1],
    t.points[i],
    clamp((s - t.s[i - 1]) / (t.s[i] - t.s[i - 1])),
  );
}
const tracks = {};
for (const [id, paths] of Object.entries(cadPaths)) {
  if (id === "fuel") continue;
  tracks[id] = paths.map((p) =>
    id === "dumper" ? track(p, 10) : track(p, 13, 15),
  );
}
// Measured hood region in the packed online meshes. These models lack study paths.
tracks.kit26 = [
  track(
    [
      [0.51, 0, 0.075],
      [0.33, 0, 0.102],
      [0.19, 0, 0.104],
      [0.133, 0, 0.248],
      [0.232, 0, 0.339],
      [0.246, 0, 0.433],
      [0.227, 0, 0.519],
      [0.159, 0, 0.657],
    ],
    3,
  ),
];
tracks.note = [track(notePath, 7)];
const genericHH = [-0.108, 0.108].map((y) =>
  track(
    [
      [0.61, y, 0.089],
      [0.498, y, 0.14],
      [0.389, y, 0.283],
      [0.216, y, 0.345],
      [0.036, y, 0.345],
      [-0.144, y, 0.345],
      [-0.225, y, 0.425],
      [-0.368, y, 0.568],
    ],
    5,
  ),
);
const genericFuel = [
  track(
    [
      [0.55, 0, 0.075],
      [0.46, 0, 0.159],
      [0.248, 0, 0.311],
      [0.049, 0, 0.319],
      [-0.108, 0, 0.323],
      [-0.21, 0, 0.412],
      [-0.313, 0, 0.591],
    ],
    4,
  ),
];
const algae = [
  track(
    [
      [0.675, 0, 0.203],
      [0.5, 0, 0.42],
      [0.24, 0, 0.58],
      [0.25, 0, 0.82],
      [0.381, 0, 1.08],
      [0.489, 0, 1.3],
    ],
    2,
  ),
];
function teamBore(b, y) {
  const t = b.teamFuel,
    a = b.hoodAngle,
    axis = b.turretYaw;
  const { x, y: cy, z, clearance: r } = outlet(t);
  const path = t.guide.map(([x, _, z]) => [x, y, z]);
  const lat = feedY(t, y);
  // Rotate the wheel, contact arc and exit together about the turret bearing.
  const center = b.hopper?.dye ? r : 0;
  const p = (u, h) => [
    x + (u - center) * cos(axis) - lat * sin(axis),
    cy + (u - center) * sin(axis) + lat * cos(axis),
    h,
  ];
  const entry = p(r, z - 0.064);
  if (b.hopper?.dye) {
    path[12] = [x, 0, 0.318];
    path.push([x, 0, 0.346], p(r, 0.374), entry, p(r, z));
  } else if (cy)
    path.push(
      [-0.132, y * 0.6 + cy * 0.4, 0.303],
      [x + 0.046, cy, 0.353],
      [x, cy, z - 0.078],
      p(r, z),
    );
  else
    path.push(
      [-0.135, y * 0.75 + lat * 0.25, 0.301],
      [(entry[0] - 0.135) * 0.5, (entry[1] + y) * 0.5, 0.36],
      entry,
      p(r, z),
    );
  for (let j = 1; j <= 5; j++)
    path.push(p(r * cos((a * j) / 5), z + r * sin((a * j) / 5)));
  path.push(p(r * cos(a) - 0.116 * sin(a), z + r * sin(a) + 0.116 * cos(a)));
  return track(path, 12);
}
function teamThrow(b) {
  const [x, y, z] = grip(b);
  return track(
    [
      [x, y, z],
      [x + 0.05, y, z + 0.092],
      [x + 0.112, y, z + 0.216],
    ],
    0,
  );
}
function practiceTurret(b) {
  const a = b.turretYaw;
  const path = genericFuel[0].points.slice();
  path[4] = [-0.21, 0, 0.305];
  path[6] = [-0.21 - 0.103 * cos(a), -0.103 * sin(a), 0.591];
  return track(path, 4);
}
function chopTrack(b) {
  const a = b.turretYaw,
    h = b.hoodAngle,
    p = (d, z) => [-0.116 - d * cos(a), -d * sin(a), z];
  return track(
    [
      [0.681, 0, 0.105],
      [0.574, 0, 0.141],
      [0.483, 0, 0.229],
      [0.362, 0, 0.318],
      [0.224, 0, 0.306],
      [0.011, 0, 0.275],
      [-0.116, 0, 0.37],
      [-0.116, 0, 0.579],
      p(0, 0.768),
      p(0.18 * sin(h), 0.768 + 0.18 * cos(h)),
    ],
    7,
  );
}
// 120 Hz two-ball retention run, meters, nose to first magazine contact.
const path2910 = intakePaths.map((rows, lane) => {
  const guide = track(
    rows.concat(cadPaths.summit[lane].slice(11)),
    rows.length + 2,
    rows.length + 4,
  );
  guide.mountedSamples = rows.length;
  return guide;
});
export const channels = (b) =>
  b.m.id === "summit"
    ? path2910
    : b.f3 && b.hoodAngle
      ? [f3Bore(b, 0)]
      : b.chop
        ? [chopTrack(b)]
        : b.teamFuel
          ? [teamBore(b, 0)]
          : b.turret
            ? [practiceTurret(b)]
            : b.m.game === "reef" && !b.manta && b.type === "algae"
              ? [teamThrow(b)]
              : b.remy
                ? [track(remyPath(b.hoodAngle, 0), 12)]
                : b.darwin
                  ? [darwinBore(b, 0)]
                  : b.manta && b.type === "algae"
                    ? [track(mantaThrow(b), 0)]
                    : tracks[b.m.mechanism || b.m.id] ||
                      (b.type === "bubble"
                        ? genericHH
                        : b.type === "fuel"
                          ? genericFuel
                          : algae);
function f3Bore(b, y) {
  // The first contact stays fixed. Extend the rolling arc around the
  // drum, then follow its tangent through the shell to the field.
  const path = cadPaths.dumper[0].slice(0, 18).map(([x, , z]) => [x, y, z]);
  const r = 4.605 * 0.0254,
    a = PI / 6 + b.hoodAngle;
  for (let j = 1; j <= 5; j++)
    path.push([
      -0.209296 + r * cos((a * j) / 5),
      y,
      0.379984 + r * sin((a * j) / 5),
    ]);
  const [x, , z] = path.at(-1),
    d = (0.6096 - z) / cos(a);
  path.push([x - d * sin(a), y, 0.6096]);
  return track(path, 10);
}
const four = Array.from({ length: 4 }, (_, i) =>
  track(
    cadPaths.dumper[0].map(([x, y, z]) => [x, laneY(i), z]),
    10,
  ),
);
function darwinBore(b, y) {
  return track(darwinPoints(b.hoodAngle, y), 12);
}
export function drum(i, b = null) {
  if (b?.f3 && b.hoodAngle) return f3Bore(b, laneY(i));
  if (!b?.darwin && !b?.remy && !b?.teamFuel) return four[i];
  const y =
    b.feeding?.batch?.find((f) => f.lane === i)?.piece?.origin?.[1] ??
    b.hopper.candidates[i]?.ball.y ??
    laneY(i) * 0.983;
  if (b.teamFuel) return teamBore(b, y);
  return b.remy ? track(remyPath(b.hoodAngle, y), 12) : darwinBore(b, y);
}
const staged = (t, row) => t.s[t.s.indexOf(t.stage) - row];
export function loadCargo(b, preload = false, from = null) {
  if (!b.cargo) b.cargo = [];
  if (b.type === "panel" || b.type === "coral") return;
  if (b.manta) {
    b.cargo.push({ s: 0, lane: 0 });
    return;
  }
  if (b.dumper) {
    let c = { s: 0, lane: 0 };
    newFuel(b, c, preload, from);
    b.cargo.push(c);
    return;
  }
  const arr = channels(b),
    counts = arr.map((_, i) => b.cargo.filter((c) => c.lane === i).length);
  const lane = counts.indexOf(Math.min(...counts)),
    t = arr[lane];
  let s = preload ? (arr.length === 2 ? staged(t, counts[lane]) : t.stage) : 0;
  let c = { lane, s, from, blend: 0 };

  if (b.chop) {
    const pockets = [
      [-0.116, 0, 0.579],
      [-0.116, 0, 0.362],
      [0.091, 0.108, 0.305],
      [0.091, -0.108, 0.305],
    ];
    c.pocket = pockets.findIndex(
      (_, i) => !b.cargo.some((k) => k.pocket === i),
    );
    c.park = pockets[c.pocket];
    c.blend = preload ? 1 : 0;
  }
  if (b.type === "fuel" && !b.note) {
    // A finite hopper behind a single throat. Reserve a distinct pocket per piece.
    let i = 0;
    while (b.cargo.some((c) => c.pocket === i)) i++;
    c.pocket = i;
    c.park =
      (b.m.mechanism || b.m.id) === "dumper"
        ? cadPaths.fuel[i]
        : [
            0.293 - Math.floor((i / 4) % 3) * 0.154,
            ((i % 4) - 1.5) * 0.152,
            0.24 + Math.floor(i / 12) * 0.152,
          ];
    c.blend = preload ? 1 : 0;
  }
  b.cargo.push(c);
}
// Only the AI spectator camera anticipates the scoring end. R3 is
// applied independently in the viewport to avoid changing the driver's frame.
export function chaseHeading(b, player, shoot) {
  return (
    b.a -
    PI / 2 +
    (player < 0 && shoot && b.type !== "panel" && b.type !== "coral"
      ? bore(b).offset
      : 0)
  );
}
export function cargoPos(b, c) {
  if (b.dumper) {
    if (!c.passing) return fuelPos(c);
    const f = b.feeding;
    return mix(c.origin, sample(drum(c.lane, b), c.s), smooth(f.age / 0.039));
  }
  if (b.m.game === "reef" && !b.manta && !b.feeding) return carried(b);
  if (b.manta && !b.feeding) return mantaPiece(b).slice(0, 3);
  const t = channels(b)[c.lane];
  if (b.chop && c.park) {
    // Use the same centerline as the live cutaway. Blend out of the pickup
    // contact and stop at the selected pocket, rather than crossing the queue.
    const depth = [7, 6, 5, 5][c.pocket];
    if (b.feeding?.piece === c) {
      const u = smooth(b.feeding.age / 0.095);
      return mix(
        c.park,
        sample(t, t.s[depth] + (c.s - t.s[depth]) * u),
        Math.min(1, u * 3),
      );
    }
    if (c.blend >= 1) return c.park;
    const trackPoint = sample(t, t.s[depth] * c.blend);
    const start = c.from
      ? mix(c.from, trackPoint, smooth(c.blend / 0.22))
      : trackPoint;
    return mix(start, c.park, smooth((c.blend - 0.78) / 0.22));
  }
  if (c.park) {
    if (b.feeding?.piece === c)
      return mix(c.park, sample(t, c.s), smooth(b.feeding.age / 0.095));
    return c.blend < 1
      ? mix(
          sample(t, t.stage * c.blend),
          c.park,
          smooth((c.blend - 0.38) / 0.62),
        )
      : c.park;
  }
  const pos = sample(t, c.s);
  return c.from ? mix(c.from, pos, smooth(c.s / 0.17)) : pos;
}
export function summitRow(b, p, forecast = false) {
  // A committed stroke must finish even if the driver lets go or changes aim.
  if (b.feeding?.summitRow) return b.feeding.summitRow;
  const lanes = channels(b),
    heads = [];
  for (const c of b.cargo) {
    if (
      c.s >= lanes[c.lane].stage - 1e-6 &&
      !heads.some((h) => h.lane === c.lane)
    )
      heads.push(c);
  }
  if (forecast && !heads.length)
    for (const c of b.cargo)
      if (!heads.some((h) => h.lane === c.lane)) heads.push(c);
  return chooseRow(heads, useDrum(b, p, forecast), b.lastSummitLane);
}
export function ready(b) {
  if (isSummit(b)) return summitRow(b, b.goal).length > 0;
  if (b.dumper) {
    const h = b.hopper;
    return (
      Math.abs(b.hoodAngle - b.hoodTarget) < 0.012 &&
      h.candidates.length > 0 &&
      (!!h.dye ||
        h.rowTime > (b.teamFuel ? 0.032 : b.darwin || b.remy ? 0.047 : 0.087) ||
        h.candidates.length >= Math.min(4, b.load))
    );
  }
  const c = b.cargo[0];
  return (
    !!c && c.s >= channels(b)[c.lane].stage - 1e-6 && (!c.park || c.blend >= 1)
  );
}
export function bore(b, p = b.goal) {
  if (isSummit(b)) {
    const row = summitRow(b, p, true),
      t = channels(b)[row[0]?.lane ?? b.cargo[0]?.lane ?? 0];
    // Virtual centerline is for targeting only. Launch uses each actual exit.
    return row.length === 2 ? { ...t, exit: [t.exit[0], 0, t.exit[2]] } : t;
  }
  return channels(b)[b.dumper ? 0 : b.cargo?.[0]?.lane || 0];
}
export function advanceCargo(b, dt) {
  if (b.dumper) {
    const f = b.feeding;
    if (!f) return;
    f.age += dt;
    const u = clamp(f.age / f.duration);
    for (let shot of f.batch) {
      const c = shot.piece,
        t = drum(c.lane, b);
      c.s = t.s[12] + (t.length - t.s[12]) * (0.19 * u + 0.81 * u * u);
    }
    if (u >= 1) return f;
    return;
  }
  const feed = b.feeding;
  if (feed?.summitRow) {
    feed.age += dt;
    const u = clamp(feed.age / feed.duration);
    for (const piece of feed.summitRow) {
      const t = channels(b)[piece.lane];
      piece.s = t.stage + (t.length - t.stage) * (0.22 * u + 0.78 * u * u);
    }
    if (u >= 1) return feed;
  }
  let rows = [0, 0],
    arr = channels(b);
  for (let c of b.cargo) {
    let t = arr[c.lane],
      row = rows[c.lane]++;
    if (feed?.summitRow?.includes(c)) continue;
    if (b.feeding?.piece === c) {
      const f = b.feeding;
      f.age += dt;
      // Accelerate through the opposed wheels, reaching exit speed at handoff.
      let t0 = c.park ? 0.095 : 0,
        u = clamp((f.age - t0) / f.duration);
      c.s = t.stage + (t.length - t.stage) * (0.22 * u + 0.78 * u * u);
      if (u >= 1) return f;
    } else if (c.park) {
      c.blend = clamp(c.blend + dt / 0.37);
      c.s = t.stage * c.blend;
    } else {
      let stop = arr.length === 2 ? staged(t, row) : t.stage;
      if (t.mountedSamples && c.s < t.s[t.mountedSamples - 1]) {
        // Interpolate the 120 Hz entry trace until the original three-pocket
        // magazine guide takes over. A blocked lane cannot advance past stop.
        const next = t.s.findIndex((v) => v > c.s);
        const frame =
          next -
          1 +
          (c.s - t.s[next - 1]) / (t.s[next] - t.s[next - 1]) +
          120 * dt;
        const j = Math.min(t.mountedSamples - 1, Math.floor(frame));
        const target =
          j === t.mountedSamples - 1
            ? t.s[j] + (1.83 * (frame - j)) / 120
            : t.s[j] + (t.s[j + 1] - t.s[j]) * (frame - j);
        c.s = Math.min(stop, target);
      } else c.s = Math.min(stop, c.s + dt * 1.83);
    }
  }
}
export const panelRadius = 0.3048,
  panelHalf = 0.00635,
  reach = 0.2032,
  stow = (i) => 0.254 + i * 0.092;
// Estimated slot heights and slopes. Angles use Three's local +Y rotation.
export function mailbox(p) {
  let top = abs(p.x) > 5;
  if (top)
    return {
      top,
      face: 0.421,
      z: p.z - 0.216,
      pitch: PI / 2,
      stand: p.upper ? 1.61 : 1.025,
    };
  return {
    top,
    face: 0.357,
    z: p.y > 0 ? 0.787 : 0.464,
    pitch: p.y > 0 ? 0.349 : 0,
    stand: 1.005,
  };
}
export function dockError(b, p) {
  const { stand } = mailbox(p),
    dx = p.x - b.x,
    dy = p.y - b.y;
  const da = wrap(b.a - p.a);
  const lateral = dx * sin(p.a) - dy * cos(p.a);
  return {
    long: dx * cos(p.a) + dy * sin(p.a) - stand,
    lateral,
    yaw: da,
    edge: lateral + sin(da) * (stand - mailbox(p).face),
  };
}
export function aligned(b, p, holding = false) {
  let e = dockError(b, p);
  return (
    abs(e.long) < (holding ? 0.041 : 0.024) &&
    abs(e.lateral) < (holding ? 0.028 : 0.011) &&
    abs(e.edge) < (holding ? 0.024 : 0.012) &&
    abs(e.yaw) < (holding ? 0.031 : 0.019) &&
    hypot(b.vx, b.vy) < (holding ? 0.29 : 0.13) &&
    abs(b.omega) < 0.23
  );
}
export function insertPose(b, f) {
  let { p, age } = f,
    { top, stand, face, z, pitch } = mailbox(p);
  const h = stow(b.load - 1),
    nose = stand - face;
  // Keep the panel clear of the stack until the leading rim is at the mouth.
  let lead = panelRadius + 0.032;
  let start = top
    ? [nose, 0, z + lead - floorOffset, -pitch]
    : [nose - lead * cos(pitch), 0, z + lead * sin(pitch) - floorOffset, pitch];
  let lift = top ? start[2] : Math.max(h + 0.136, start[2]);
  let pre = [b.chop ? 0.15 : 0, 0, lift, 0],
    travel = b.chop ? [0.15, 0, 1.06, 0] : [0, 0, h, 0];
  if (age < 0.36) return mix(travel, pre, smooth(age / 0.36));
  if (age < 0.74) return mix(pre, start, smooth((age - 0.36) / 0.38));
  let stroke = ((reach + 0.032) * (age - 0.74)) / 0.33;
  return [
    start[0] + stroke * cos(pitch),
    0,
    start[2] - stroke * sin(pitch),
    top ? -pitch : pitch,
  ];
}
export function panelPose(b, i) {
  const rest = b.chop ? [0.15, 0, 1.06, 0] : [0, 0, stow(i), 0];
  if (i === b.load - 1) {
    if (b.placing?.type === "panel") return insertPose(b, b.placing);
    if (b.returning?.held) return returnPose(b);
    if (b.pickup) {
      if (b.chop) return mix(b.pickup.start, rest, smooth(b.pickup.age / 0.56));
      const u = b.pickup.age / 0.56,
        v = b.pickup.start;
      const high = [Math.max(v[0], 0.69), 0, stow(i) + 0.056, 0];
      return u < 0.5
        ? mix(v, high, smooth(2 * u))
        : mix(high, [0, 0, stow(i), 0], smooth(2 * u - 1));
    }
  }
  return rest;
}
export function returnPose(b) {
  let { start, age } = b.returning;
  const end = b.chop
    ? [0.15, 0, 1.06, 0]
    : [0, 0, stow(Math.max(0, b.load - 1)), 0];
  return mix(start, end, smooth(age / 0.36));
}
export function capturedPanel(f) {
  let { p } = f,
    { top, face, z, pitch } = mailbox(p);
  let d =
    reach -
    panelRadius +
    (top ? 0.254 : 0.45) * smooth((f.age - f.capturedAt) / 0.34);
  let tilt = top ? 0.55 * smooth((f.age - f.capturedAt - 0.11) / 0.23) : 0;
  let dx = -face + d * cos(pitch) + 0.187 * Math.sin(tilt);
  return [
    p.x + dx * cos(p.a),
    p.y + dx * sin(p.a),
    z - d * sin(pitch),
    p.a,
    (top ? -pitch : pitch) + tilt,
  ];
}
