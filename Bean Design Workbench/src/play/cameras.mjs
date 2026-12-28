// Camera geometry in field coordinates. FOV is vertical in degrees, all
// offsets are in metres. Framing is independent of render and replay rates.
import { Vector3 } from "three";
import { attitude, panelPose } from "./mechanisms.mjs";
import { climbOrigin } from "./climbing.mjs";
import { follow } from "./chase.mjs";
const { sin, cos, tan, atan2, abs, min, max, exp, hypot, PI } = Math;
const clamp = (n, a, b) => min(b, max(a, n));
const wrap = (a) => atan2(sin(a), cos(a));
const target = new Vector3();
export const preset = {
  Broadcast: { angle: 0.8, fov: 32 },
  Top: { angle: PI / 2 - 0.0001, fov: 15 },
  Chase: { angle: 0.535, fov: 52 },
  Follow: { angle: 0.545, fov: 53 },
  Orbit: { angle: 0.677, fov: 41 },
  Driver: { angle: 0.366, fov: 57 },
  Mechanism: { angle: 0.483, fov: 39 },
};
export function home(view) {
  const spec = preset[view.mode];
  Object.assign(view, {
    yaw: 0,
    pitch: spec.angle,
    zoom: 1,
    flip: 0,
    dirty: true,
    snap: true,
  });
}
function lens(c, fov, bias) {
  if (
    c.fov === fov &&
    c.view?.fullWidth === c.aspect &&
    c.view?.offsetY === -bias / 2
  )
    return;
  c.fov = fov;
  // Move the optical centre down to keep space for the field in front of
  // the driver, without tilting the optical axis when close to an obstacle.
  c.setViewOffset(c.aspect, 1, 0, -bias / 2, c.aspect, 1);
}
function boom(c, focus, a, pitch, d) {
  c.position
    .set(sin(a) * cos(pitch), -cos(a) * cos(pitch), sin(pitch))
    .multiplyScalar(d)
    .add(focus);
}
// Project each near and far corner, including the rail. The limiting axis
// changes on narrow screens and when the driver opens the lineup drawer.
function frameField(v, a, pitch, top) {
  const c = v.camera,
    { x, y } = v.sim.g,
    t = tan((c.fov * PI) / 360);
  let d = 0;
  const margin = clamp(43 / v.el.clientHeight, 0.045, 0.19);
  for (const X of [-x - 0.24, x + 0.24])
    for (const Y of [-y - 0.18, y + 0.18])
      for (const Z of [0, 1.06]) {
        const side = X * cos(a) + Y * sin(a),
          forward = Y * cos(a) - X * sin(a),
          z = Z - 0.46;
        const up = forward * sin(pitch) + z * cos(pitch),
          dep = forward * cos(pitch) - z * sin(pitch);
        const bound = top ? 0.935 : up < 0 ? 1 - margin - 0.022 : 0.948;
        d = max(
          d,
          abs(side) / (c.aspect * t * 0.966) - dep,
          abs(up) / (bound * t) - dep,
        );
      }
  return d;
}
// Never write interpolated poses into the simulation. Use both measured
// rigid-body steps, including the one between control samples.
export function displayBot(b, phase) {
  if (phase >= 1 || b.tickX == null || b.locked) return b;
  const second = phase >= 0.5,
    t = phase * 2 - (second ? 1 : 0);
  const p = Object.create(b),
    a = second ? b.midA : b.tickAngle;
  p.x = second ? b.midX + (b.x - b.midX) * t : b.tickX + (b.midX - b.tickX) * t;
  p.y = second ? b.midY + (b.y - b.midY) * t : b.tickY + (b.midY - b.tickY) * t;
  p.a = a + wrap((second ? b.a : b.midA) - a) * t;
  return p;
}
export function frameCamera(v, player, low, dt = 1 / 60) {
  const c = v.camera,
    k = v.mode,
    sim = v.sim,
    i = player >= 0 ? player : v.seat;
  const b = v.shown?.[i] || sim.bots[i],
    spec = preset[k],
    inspect = k === "Mechanism",
    chase = k === "Chase";
  const full = k === "Broadcast" || k === "Top",
    driver = k === "Driver",
    steady = k === "Follow";
  const narrow = max(1, 1.12 / c.aspect),
    station = (b.s * PI) / 2;
  // The inspection cycle moves between stations without simulating the drive.
  // Reset only on a station change so the boom never sweeps across the field.
  const stationView = sim.cycle?.stage;
  const jump =
    stationView !== v.lastStationView &&
    ["receive", "deliver", "climb", "gem", "jewel"].includes(stationView);
  v.lastStationView = stationView;
  const elapsed = clamp(dt || 1 / 60, 1 / 300, 0.093),
    snap = v.snap || jump;
  const smooth = (rate) => (snap ? 1 : 1 - exp(-elapsed * rate));
  let a = v.yaw + v.flip * PI,
    pitch = v.pitch;
  if (low && (driver || chase || steady)) pitch = driver ? 0.103 : 0.245;
  if (full || driver) {
    if (driver) {
      const side = v.flip ? -b.s : b.s;
      a += station;
      // Fix the camera at the inside edge of the station glass. Use the
      // starting pose so swapping autonomous routes also swaps sightlines.
      const y =
        clamp((b.stationY ?? 0) * 0.74, -2.21, 2.21) * (v.flip ? -1 : 1);
      const x = side * (sim.g.x - 0.25);
      const z = low ? 1.34 : 2.23;
      a += side * atan2(y, sim.g.x + 0.25);
      c.position.set(x, y, z);
      v.focus.set(
        x - 8 * sin(a) * cos(pitch),
        y + 8 * cos(a) * cos(pitch),
        z - 8 * sin(pitch),
      );
      lens(c, clamp(spec.fov * v.zoom * min(1.38, narrow), 19, 93), 0);
    } else {
      lens(c, spec.fov, k === "Top" ? 0.018 : 0.056);
      const d = frameField(v, a, pitch, k === "Top") * v.zoom;
      v.focus.set(0, 0, 0.46);
      boom(c, v.focus, a, pitch, d);
    }
    v.rigHeading = a;
  } else {
    const [x, y, up] = climbOrigin(b),
      reef = sim.key === "reef",
      panel = b.type === "panel";
    let reach = 0,
      height = 0.42,
      d = 5.48,
      bias = 0.075;
    const lift = reef ? max(0, b.ma?.travel ?? (b.elevator ?? 0.49) - 0.49) : 0;
    const panelP = panel && b.load ? panelPose(b, b.load - 1) : null;
    const raise = panelP ? clamp((panelP[2] - 0.85) / 1.15, 0, 1) : 0;
    if (chase) {
      // Aim stays on the driver's chosen end for the entire cycle.
      a += b.a - PI / 2;
      d = 4.24 + (reef ? 0.45 : 0) + 0.21 * lift;
      height = (reef ? 0.51 : panel ? 0.47 : 0.32) + 0.24 * lift;
      bias = low ? 0.1 : 0.195;
    } else if (steady) {
      // Field-relative follow keeps a stable alliance-side driving frame.
      a += station;
      d = (reef ? 5.22 : panel ? 5.12 : 4.82) + 0.18 * lift;
      height = (reef ? 0.53 : panel ? 0.49 : 0.3) + 0.22 * lift;
      bias = low ? 0.065 : 0.092;
    } else if (inspect) {
      height = panel
        ? 0.595 + 0.57 * raise
        : reef
          ? 0.555 + lift * 0.41
          : 0.365;
      reach = panel ? 0.125 + 0.44 * (panelP?.[0] || 0) : -0.048;
      d = panel ? 2.89 + raise * 1.54 : reef ? 2.84 + lift * 0.82 : 2.39;
      if (b.chop && !b.hang) {
        height = 0.605 + 0.5 * raise;
        d = 2.96 + raise * 1.43;
        reach = panel
          ? 0.16 + 0.3 * (panelP?.[0] || b.panelExtension || 0)
          : 0.047;
      }
      if (b.hang) {
        d = 3.8;
        height = sim.key === "heist" ? 0.93 : 0.82;
      }
      a +=
        b.a +
        (b.hang
          ? b.manta
            ? 2.43
            : sim.key === "heist"
              ? -0.64
              : 0.59
          : panel
            ? -0.48
            : b.manta
              ? 0.4
              : -0.46);
      if (b.chop && (b.hang || stationView === "climb")) {
        // Sight the vacuum pad from behind the lift, below the truss.
        a = v.yaw + v.flip * PI + b.a - 0.86;
        pitch = clamp(v.pitch - spec.angle + 0.106, 0.04, 1.28);
        height = 0.81;
        reach = 0.195;
        d = 3.54;
      }
      bias = 0.04;
    }
    if (b.hang) height += up * (inspect ? 0.54 : 0.75);
    target.set(
      x + reach * cos(b.a),
      y + reach * sin(b.a),
      height + attitude(b).lift,
    );
    if (inspect && reef && (b.hang || sim.demo)) {
      // Look below the truss from the open side of the assigned cage.
      // At the innermost cage the centre truss would hide the bumper.
      target.set(x * 0.67, b.dock.cy, 0.58 + up * 0.63);
      a =
        v.yaw +
        v.flip * PI +
        (b.s > 0 ? PI : 0) +
        (Math.abs(b.dock.cy) < 1.5 ? PI - 0.88 : 0.85);
      pitch = clamp(v.pitch - spec.angle + 0.15, 0.05, 1.2);
      d = 2.74;
      bias = 0.036;
    } else if (inspect && sim.trial) {
      target.set(b.s * 5.008, 3.49, 0.93);
      a = v.yaw + v.flip * PI + 0.06;
      pitch = clamp(v.pitch - spec.angle + 0.17, 0.04, 1.28);
      d = 4.85;
      bias = 0;
    } else if (
      inspect &&
      sim.key === "crystal" &&
      (b.exitPose || (sim.demo && !sim.cycle))
    ) {
      target.set(x, y, 0.95);
      d = 3.65;
      bias = 0;
      pitch = clamp(v.pitch - spec.angle + 0.16, 0.04, 1.28);
      a = v.yaw + v.flip * PI + 0.23;
    }
    if (snap) v.focus.copy(target);
    // Keep tracking translation tightly. Smooth the elevator, pitch and
    // camera arm separately so a pickup or a bump cannot shake the horizon.
    v.focus.x = target.x;
    v.focus.y = target.y;
    v.focus.z += (target.z - v.focus.z) * smooth(9);
    if (snap) {
      v.rigHeading = a;
      v.boomPitch = pitch;
      v.boomDistance = d;
    }
    v.rigHeading += clamp(
      wrap(a - v.rigHeading) * smooth(inspect ? 27 : 30),
      -elapsed * 11,
      elapsed * 11,
    );
    v.boomDistance += (d - v.boomDistance) * smooth(8);
    v.boomPitch += (pitch - v.boomPitch) * smooth(15);
    d =
      v.boomDistance *
      clamp(v.zoom, inspect ? 0.36 : 0.51, 1.92) *
      min(1.77, narrow);
    lens(c, spec.fov, bias);
    follow(
      c,
      v.focus,
      v.volume,
      sim.demo ? null : sim.bots,
      sim.bots[i],
      v.rigHeading,
      v.boomPitch,
      d,
      snap,
      inspect,
      elapsed,
      steady,
    );
  }
  const rx = c.position.x - v.focus.x,
    ry = c.position.y - v.focus.y;
  // Keep Follow field-relative even during a wall slide.
  v.heading = steady || hypot(rx, ry) < 0.03 ? v.rigHeading : atan2(rx, -ry);
  if (v.scene?.fog)
    v.scene.fog.density = k === "Top" ? 0.0015 : full ? 0.007 : 0.0103;
  v.snap = false;
  // In Follow, let a strafe move the robot slightly across the frame
  // instead of yawing the whole field as the camera catches up. Limit
  // the correction so the robot stays visible during a manual reversal.
  target.copy(v.focus);
  if (steady) {
    const u = cos(v.rigHeading),
      w = sin(v.rigHeading);
    const correction = clamp(rx * u + ry * w, -0.36, 0.36);
    target.x += correction * u;
    target.y += correction * w;
  }
  c.lookAt(target);
  c.updateMatrixWorld();
}
