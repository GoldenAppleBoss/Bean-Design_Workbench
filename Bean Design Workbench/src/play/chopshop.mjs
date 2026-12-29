// Team 254 CHOPSHOP. Frame, transmission, roller speed and turret sweep
// come from the team's CADathon packet. Other dimensions are fits to its render.
import * as T from "three";
import { hardware } from "./hardware.mjs";
import { marking } from "./team-rigs.mjs";
import { panelPose, returnPose } from "./mechanisms.mjs";
const blue = 0x2732d4,
  navy = 0x192937,
  black = 0x181b21,
  silver = 0xced5dc,
  teal = 0x637bb2;
const sides = [-1, 1],
  pi = Math.PI;
export function chopshop(b, updates, kit) {
  const root = new T.Group(),
    { group, attach, hub, motor, truss, belt, stars, electronics } = hardware(
      root,
      updates,
      kit,
    );
  const { shapes, shaft, colors } = kit;
  const rod = (parent, ...args) => shaft(parent, updates, ...args);
  // Exposed keyed faces move with the real shafts, including in solid view.
  function pulley(parent, name, x, y, z, r, angle) {
    const face = attach(parent, (put) => {
      put(0, 0, 0, 2 * r, 0.008, 2 * r, black, 0, shapes.roller);
      put(0, 0, 0, r * 1.83, 0.011, r * 1.83, silver, 0, shapes.roller);
      for (let j = 0; j < 6; j++) {
        const a = (j * pi) / 3;
        put(
          0.59 * r * Math.cos(a),
          0,
          0.59 * r * Math.sin(a),
          r * 0.38,
          0.013,
          r * 0.38,
          j ? navy : teal,
          0,
          shapes.roller,
        );
      }
      put(0.33 * r, 0, 0, r, 0.014, r * 0.2, 0xffb325);
      put(0, 0, 0, r * 0.41, 0.016, r * 0.41, navy, 0, shapes.roller);
    });
    face.position.set(x, y, z);
    face.name = name;
    updates.push((q) => (face.rotation.y = angle(q)));
  }
  function ring(put, z, r, w, h, c) {
    for (let i = 0; i < 36; i++) {
      const a = (i * pi) / 18;
      put(
        -0.116 + r * Math.cos(a),
        r * Math.sin(a),
        z,
        w,
        2 * Math.tan(pi / 36) * r,
        h,
        c,
        a,
      );
    }
  }
  const frame = attach(root, (put, bar) => {
    for (const s of sides) {
      put(s * 0.352, 0, 0.12, 0.032, 0.648, 0.052, black);
      put(0, s * 0.309, 0.12, 0.672, 0.03, 0.05, black);
      put(s * 0.409, 0, 0.113, 0.081, 0.646, 0.127, colors[b.team]);
      put(0, s * 0.364, 0.113, 0.899, 0.081, 0.127, colors[b.team]);
      marking(put, 254, s, b.hx, true);
      marking(put, 254, s, b.hy, false);
      for (const j of sides) {
        const x = s * b.axleX,
          y = j * b.axleY;
        put(x, y, 0.097, 0.122, 0.122, 0.025, silver, 0, shapes.post);
        for (const d of [-0.036, 0.036]) {
          put(
            x * 0.87 + d,
            y * 0.92,
            0.157,
            0.059,
            0.059,
            0.091,
            navy,
            0,
            shapes.post,
          );
          put(
            x * 0.87 + d,
            y * 0.92,
            0.204,
            0.051,
            0.051,
            0.006,
            blue,
            0,
            shapes.post,
          );
        }
      }
      // The reveal shows an open blue chair under the turret, separated
      // from the upright guide blocks. Keep the panel's 24-inch bore open.
      const y = s * 0.211;
      for (const x of [-0.277, 0.046]) {
        put(x, y, 0.341, 0.036, 0.028, 0.409, blue);
        for (const z of [0.167, 0.511])
          for (const t of sides)
            put(
              x + t * 0.009,
              y + s * 0.016,
              z,
              0.005,
              0.006,
              0.005,
              black,
              0,
              shapes.roller,
            );
      }
      put(-0.116, y, 0.539, 0.367, 0.028, 0.045, blue);
      bar(-0.29, y, 0.197, 0.036, y, 0.49, 0.014, navy);
      truss(put, -0.282, y, 0.159, 0.07, 0.159, 0.043, 0.008, blue, 5);
      put(0.23, s * 0.355, 0.638, 0.045, 0.034, 1.047, blue);
      put(0.228, s * 0.336, 0.635, 0.019, 0.005, 1.04, black);
      bar(-0.293, s * 0.315, 0.144, 0.22, s * 0.34, 0.537, 0.019, blue);
      for (const z of [0.187, 0.252, 0.542, 0.572, 1.075, 1.122]) {
        for (const x of [0.22, 0.24])
          put(x, s * 0.373, z, 0.006, 0.005, 0.006, navy, 0, shapes.roller);
      }
      for (const z of [0.218, 0.557, 1.089]) {
        put(0.229, s * 0.334, z, 0.055, 0.028, 0.079, silver);
        for (const t of sides)
          for (const r of sides)
            put(
              0.229 + 0.017 * t,
              s * 0.351,
              z + 0.027 * r,
              0.008,
              0.01,
              0.008,
              black,
              0,
              shapes.roller,
            );
      }
      motor(put, 0.227, s * 0.292, 0.221, s);
      hub(put, 0.227, s * 0.374, 0.207, 0.034, s, silver);
      hub(put, 0.227, s * 0.374, 1.113, 0.026, s, silver);
      belt(bar, 0.227, s * 0.38, 0.207, 0.227, 1.113, 0.025);
      for (let j = 0; j < 2; j++)
        put(-0.123, (j ? 0.188 : 0.119) * s, 0.553, 0.026, 0.031, 0.028, black);
    }
    put(0, 0, 0.069, 0.589, 0.564, 0.013, black);
    put(0.23, 0, 0.106, 0.027, 0.686, 0.017, navy);
    ring(put, 0.568, 0.162, 0.118, 0.028, black);
    for (let j = 0; j < 36; j++) {
      const a = (j * pi) / 18;
      put(
        -0.116 + 0.209 * Math.cos(a),
        0.209 * Math.sin(a),
        0.586,
        0.019,
        0.029,
        0.012,
        silver,
        a,
      );
    }
  });
  frame.userData.frame = true;
  electronics(b);
  for (const s of sides)
    for (const j of sides)
      rod(root, s * b.axleX, j * b.axleY, 0.049, 0.049, 0.045, "wheel", black);
  // Chain pitch radii and witness links share a single closed loop. Two
  // straight runs join semicircles at the actual sprocket axes, including
  // under reverse playback. A marker makes one turn per shaft circumference.
  function chainLoop(parent, name, x, z, u, v, y, r, angle) {
    const L = Math.hypot(u - x, v - z),
      width = L + pi * r,
      ax = (u - x) / L,
      az = (v - z) / L;
    const marks = Array.from({ length: 6 }, (_, i) => {
      const link = attach(parent, (put) => {
        for (const side of sides) {
          put(0, side * y, 0, 0.013, 0.009, 0.006, i ? 0x9da7af : 0xf4b550);
          put(0, side * y, 0, 0.004, 0.012, 0.004, black, 0, shapes.roller);
        }
      });
      link.name = name;
      return link;
    });
    updates.push((q) => {
      const t = angle(q) * r;
      marks.forEach((m, i) => {
        const d =
          (((t + (2 * width * i) / marks.length) % (2 * width)) + 2 * width) %
          (2 * width);
        const a = d % width,
          s = d >= width ? -1 : 1,
          arc = Math.max(0, a - L) / r;
        const p = (s < 0 ? L : 0) + s * (Math.min(a, L) + r * Math.sin(arc)),
          h = s * r * Math.cos(arc);
        m.position.set(x + ax * p - az * h, 0, z + az * p + ax * h);
        m.rotation.y = -Math.atan2(az, ax) + arc;
      });
    });
  }
  const arm = group(root, 0.29, 0, 0.237);
  arm.name = "Chain slapdown";
  // Roller centers follow the upper tangent of the bore, with 3–4 mm
  // compression. The previous first roller passed through the bubble center.
  const pickup = [
    [0.396, 0.003, 0.044],
    [0.319, 0.035, 0.033],
    [0.212, 0.121, 0.03],
  ];
  attach(arm, (put, bar) => {
    for (const s of sides) {
      const y = 0.292 * s;
      truss(put, 0, y, 0, 0.396, 0.003, 0.05, 0.008, blue, 7);
      truss(put, 0, y, 0, 0.212, 0.121, 0.034, 0.008, blue, 4);
      truss(put, 0.212, y, 0.121, 0.396, 0.003, 0.041, 0.008, black, 4);
      hub(put, 0, y, 0, 0.032, s, blue);
      for (const [x, z] of pickup) hub(put, x, y, z, 0.023, s, silver);
      belt(bar, 0, s * 0.314, 0, 0.396, 0.003, 0.028);
      motor(put, 0.005, s * 0.24, 0.002, s);
    }
    put(0, 0, 0, 0.013, 0.602, 0.013, silver, 0, shapes.roller);
  }).name = "Intake links";
  for (const s of sides) {
    pulley(
      arm,
      "Intake sprocket",
      0.396,
      s * 0.314,
      0.003,
      0.028,
      (q) => q.roller,
    );
    pulley(arm, "Chain driver", 0, s * 0.314, 0, 0.028, (q) => q.roller);
  }
  chainLoop(
    arm,
    "Chain links",
    0,
    0,
    0.396,
    0.003,
    0.314,
    0.028,
    (q) => q.roller,
  );
  for (const [x, z, r] of pickup)
    rod(arm, x, 0, z, r, 0.564, (q) => (q.roller * 0.044) / r, black).name =
      "Pickup roller";
  // Redirect the two six-inch serializers around the parked bubbles.
  // Keep the inlet open on the +X side of the vertical feed.
  const feed = [
    [0.01, 0.15],
    [-0.234, 0.246],
    [0.002, 0.428],
    [-0.234, 0.344],
    [0.002, 0.499],
    [-0.234, 0.442],
    [0.002, 0.57],
  ];
  for (const s of sides) {
    stars(root, 0.083, 0.267 * s, 0.298, 0.0762, 0.093, 3, black, "z");
    attach(root, (put, bar) => {
      const y = s * 0.139;
      truss(put, -0.234, y, 0.194, -0.234, 0.55, 0.063, 0.008, blue, 6);
      truss(put, 0.002, y, 0.399, 0.002, 0.578, 0.054, 0.008, navy, 3);
      truss(put, -0.234, y, 0.19, 0.01, 0.149, 0.045, 0.008, blue, 4);
      for (const [x, z] of feed) hub(put, x, y, z, 0.016, s, silver);
      for (const [x, z, a] of [
        [-0.234, 0.246, 0.442],
        [0.002, 0.428, 0.57],
      ])
        belt(bar, x, 0.166 * s, z, x, a, 0.017);
      put(0.083, 0.267 * s, 0.201, 0.053, 0.053, 0.085, black, 0, shapes.post);
      put(0.083, 0.267 * s, 0.248, 0.065, 0.065, 0.008, silver, 0, shapes.post);
      truss(put, 0.083, 0.267 * s, 0.232, 0.202, 0.148, 0.031, 0.006, blue, 4);
      bar(0.083, 0.267 * s, 0.227, 0.046, 0.211 * s, 0.227, 0.025, blue);
    }).name = "Upfeed guides";
  }
  for (const [i, [x, z]] of feed.entries()) {
    const spin = (q) => q.upfeed * (i % 2 ? -1 : 1);
    rod(root, x, 0, z, 0.031, 0.25, spin, black).name = "Upfeed " + (i + 1);
    for (const s of sides)
      pulley(root, "Feed sprocket", x, s * 0.166, z, 0.017, spin);
  }
  chainLoop(
    root,
    "Upfeed return",
    -0.234,
    0.246,
    -0.234,
    0.442,
    0.166,
    0.017,
    (q) => -q.upfeed,
  );
  chainLoop(
    root,
    "Upfeed drive",
    0.002,
    0.428,
    0.002,
    0.57,
    0.166,
    0.017,
    (q) => q.upfeed,
  );
  const head = group(root, -0.116, 0, 0.612),
    hood = group(head);
  head.name = "720° turret";
  hood.name = "Adjustable hood";
  attach(head, (put, bar) => {
    for (let i = 0; i < 36; i++) {
      const a = (i * pi) / 18;
      put(
        0.152 * Math.cos(a),
        0.152 * Math.sin(a),
        0,
        0.1,
        0.027,
        0.034,
        i % 9 ? black : silver,
        a,
      );
    }
    for (const s of sides) {
      const y = 0.138 * s;
      truss(put, 0.14, y, 0.012, 0.122, 0.178, 0.085, 0.012, blue, 4);
      hub(put, 0.122, y, 0.156, 0.053, s, silver);
      motor(put, 0.121, s * 0.187, 0.156, s);
      truss(put, -0.15, y, 0.018, 0.122, 0.156, 0.049, 0.007, blue, 6);
      for (const x of [-0.117, 0.096]) hub(put, x, y, 0.028, 0.023, s, silver);
      belt(bar, -0.117, s * 0.151, 0.028, 0.122, 0.156, 0.021);
    }
  });
  chainLoop(
    head,
    "Shooter drive",
    -0.117,
    0.028,
    0.122,
    0.156,
    0.151,
    0.021,
    (q) => q.rotor,
  );
  for (const s of sides)
    pulley(
      head,
      "Shooter idler",
      -0.117,
      s * 0.151,
      0.028,
      0.021,
      (q) => q.rotor,
    );
  rod(head, 0.122, 0, 0.156, 0.0381, 0.266, "upper", black).name =
    "Shooter flywheel";
  for (const s of sides) {
    pulley(
      head,
      "Shooter output",
      0.122,
      s * 0.238,
      0.156,
      0.032,
      (q) => q.rotor,
    );
    pulley(
      head,
      "Hood drive",
      0,
      s * 0.159,
      0.156,
      0.033,
      (q) => -q.hoodAngle * 9,
    );
  }
  hood.position.z = 0.156;
  attach(hood, (put, bar) => {
    for (const s of sides) {
      const y = 0.147 * s;
      for (let i = 0; i < 9; i++) {
        const a = i * 0.13;
        put(
          -0.128 * Math.cos(a),
          y,
          0.128 * Math.sin(a),
          0.031,
          0.013,
          0.024,
          blue,
          [0, a, 0],
        );
      }
      truss(put, -0.128, y, 0, -0.128, 0.153, 0.04, 0.008, blue, 4);
    }
    put(-0.129, 0, 0.144, 0.023, 0.31, 0.026, silver);
  });
  for (const z of [0.04, 0.113])
    rod(hood, -0.116, 0, z, 0.022, 0.266, "lower", teal);
  const lift = group(root),
    car = group(root),
    wrist = group(car),
    guide = group(root);
  lift.name = "Elevator stage";
  car.name = "Panel carriage";
  wrist.name = "85.7:1 wrist";
  attach(lift, (put, bar) => {
    for (let s of sides) {
      put(0.23, s * 0.322, 0.626, 0.034, 0.019, 0.97, blue);
      for (let z of [0.196, 0.245, 1.035, 1.084])
        hub(put, 0.23, s * 0.33, z, 0.013, s, silver);
    }
    put(0.23, 0, 0.484, 0.031, 0.652, 0.024, blue);
  });
  attach(guide, (put, bar) => {
    for (const s of sides) {
      for (let z of [-0.041, 0.041]) hub(put, 0, s * 0.338, z, 0.022, s, black);
      put(0, s * 0.328, 0, 0.06, 0.019, 0.122, silver);
    }
  }).name = "Elevator bearings";
  const span = group(guide);
  attach(span, (put, bar) => {
    for (let s of sides)
      truss(put, 0, s * 0.318, 0, 1, 0.002, 0.047, 0.011, blue, 8);
  }).name = "Carriage rails";
  attach(car, (put, bar) => {
    for (let s of sides) hub(put, 0, s * 0.326, 0, 0.047, s, silver);
    motor(put, -0.039, -0.204, 0.012, -1);
    put(0, 0, 0.028, 0.022, 0.649, 0.022, navy, 0, shapes.roller);
  });
  // 24-inch panel. End plates sit outside the disc and both rollers
  // touch its surfaces. The backing bar and vacuum shoe are above it.
  attach(wrist, (put, bar) => {
    for (let s of sides) {
      const y = s * 0.315;
      truss(put, 0, y, 0, 0.292, -0.037, 0.05, 0.007, silver, 6);
      truss(put, 0, y, 0, 0.292, 0.037, 0.041, 0.007, silver, 6);
      bar(0.292, y, -0.037, 0.292, y, 0.037, 0.014, navy);
      for (let z of [-0.037, 0.037]) hub(put, 0.292, y, z, 0.019, s, silver);
      belt(bar, 0, 0.337 * s, 0, 0.292, -0.037, 0.014);
      bar(0, 0.311 * s, 0.023, 0.129, 0.295 * s, 0.027, 0.013, blue);
    }
    put(0.129, 0, 0.027, 0.041, 0.63, 0.026, blue);
    put(0.226, 0, 0.028, 0.011, 0.626, 0.011, silver, 0, shapes.roller);
    put(0.053, 0, 0.031, 0.055, 0.121, 0.037, blue);
    for (const s of sides)
      bar(0.031, 0.052 * s, 0.024, 0.125, 0.041 * s, 0.042, 0.011, black);
  });
  const cup = group(wrist, 0.155, 0, 0.044);
  cup.name = "Vacuum bellows";
  attach(cup, (put) => {
    put(0, 0, 0.005, 0.193, 0.096, 0.01, blue);
    for (const s of sides)
      for (const t of sides)
        put(
          s * 0.077,
          t * 0.036,
          0.005,
          0.008,
          0.008,
          0.016,
          black,
          0,
          shapes.post,
        );
    for (let i = 0; i < 5; i++) {
      const inset = (i % 2) * 0.012;
      put(
        0,
        0,
        0.012 + i * 0.008,
        0.18 - inset,
        0.086 - inset,
        0.008,
        i % 2 ? navy : black,
      );
    }
    // Lip location matches the contact surface in advanceHang.
    put(0, 0, 0.049, 0.176, 0.082, 0.006, 0x606569);
    for (let s of sides) {
      put(s * 0.089, 0, 0.05, 0.005, 0.088, 0.008, black);
      put(0, s * 0.042, 0.05, 0.18, 0.005, 0.008, black);
    }
  });
  for (let s of sides) {
    pulley(
      root,
      "Lift winch",
      0.227,
      s * 0.38,
      0.207,
      0.025,
      () => (guide.position.z - 1.06) / 0.025,
    );
    pulley(
      root,
      "Lift idler",
      0.227,
      s * 0.38,
      1.113,
      0.025,
      () => (guide.position.z - 1.06) / 0.025,
    );
    pulley(
      car,
      "Wrist gear",
      -0.059,
      s * 0.352,
      0,
      0.012,
      () => -wrist.rotation.y * 4,
    );
    pulley(car, "Wrist output", 0, s * 0.352, 0, 0.047, () => wrist.rotation.y);
    pulley(
      wrist,
      "Panel pinion",
      0.292,
      s * 0.337,
      -0.037,
      0.014,
      (q) => -q.panelRoll,
    );
  }
  chainLoop(
    root,
    "Lift belt",
    0.227,
    0.207,
    0.227,
    1.113,
    0.38,
    0.025,
    () => (guide.position.z - 1.06) / 0.025,
  );
  chainLoop(
    wrist,
    "Panel drive",
    0,
    0,
    0.292,
    -0.037,
    0.337,
    0.014,
    (q) => -q.panelRoll,
  );
  for (let z of [-0.037, 0.037]) {
    const direction = z > 0 ? 1 : -1;
    rod(
      wrist,
      0.292,
      0,
      z,
      0.031,
      0.612,
      (q) => direction * q.panelRoll,
      black,
    ).name = "Panel roller";
  }
  updates.unshift((q) => {
    const grip = q.hang?.reach || 0;
    // Fold inside the two panel edges before the carriage crosses the intake.
    arm.rotation.y = -(1.91 + 0.018 * grip) * (1 - q.deploy);
    head.rotation.z = q.turretYaw;
    hood.rotation.y = -q.hoodAngle;
    const h = q.hang;
    // Hold the lip on the underside of the plate while the bellows compress.
    const close = h?.close || 0;
    const grab = q.panelExtension || 0;
    const receiving = [0.15 + 0.61 * grab, 0, 1.06 - 0.57 * grab, 0];
    const padPitch = -0.34 * Math.sin(pi * grip);
    const [x, , z, pitch] = h
      ? [
          0.15 + (q.dock.padX - 0.013) * grip,
          0,
          1.06 + 0.501 * grip + 0.008 * close - h.up,
          padPitch,
        ]
      : q.returning
        ? returnPose(q)
        : q.type === "panel" && q.load
          ? panelPose(q, 0)
          : receiving;
    // Field contact is on the underside of the 12.7 mm cross plate.
    cup.scale.z =
      0.23 + grip * (0.04165 / 0.054 - 0.23) - (0.008 * close) / 0.054;
    car.position.set(
      x - 0.292 * Math.cos(pitch),
      0,
      z + 0.292 * Math.sin(pitch),
    );
    lift.position.z = Math.max(0, (car.position.z - 0.997) * 0.94);
    guide.position.set(0.23, 0, car.position.z);
    span.visible = Math.abs(car.position.x - 0.23) > 0.006;
    span.scale.x = span.visible ? car.position.x - 0.23 : 1;
    wrist.rotation.y = pitch;
  });
  return root;
}
