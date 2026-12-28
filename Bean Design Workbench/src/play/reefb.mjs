// REEFSCAPE studies, measured in metres. Locations approximate the published
// figures, constrained by the simulator's contact point and loaded-piece frame.
import * as T from "three";
import { grip } from "./teams.mjs";
const silver = 0xc7cbcb,
  graphite = 0x33373a,
  rubber = 0x161719,
  steel = 0x79838b,
  blue = 0x1458be,
  gold = 0xe5b533,
  ice = 0x7da1b6,
  lime = 0x8bb73b,
  black = 0x090b0e,
  both = [-1, 1],
  pi = Math.PI;
const clamp = (t) => Math.min(1, Math.max(0, t));
const panel = (points) => {
  const f = new T.Shape();
  points.forEach(([x, z], i) => (i ? f.lineTo(x, z) : f.moveTo(x, z)));
  f.closePath();
  return new T.ExtrudeGeometry(f, { depth: 1, bevelEnabled: false })
    .translate(0, 0, -0.5)
    .rotateX(pi / 2);
};
export function reefB(b, root, updates, kit, tools) {
  const { group, attach: draw, motor, hub, truss, belt, stars } = tools;
  const { roller, post, wheel } = kit.shapes;
  const t = b.m.teamModel,
    {
      id,
      width,
      assembly: { nose, radius },
    } = t;
  const bread = id === "bread25",
    poof = id === "undertow",
    daisy = id === "daisy25",
    dog = id === "vortex25";
  const half = width / 2;
  // Profiled wheel drums use keyways, bearings, annular flanges and visible
  // tread seams. Keep a whole shaft in a single moving batch.
  function drive(
    parent,
    x,
    y,
    z,
    w,
    r,
    n,
    c,
    rate = (q) => q.roller,
    fill = 0.72,
    axis = "y",
  ) {
    const shaft = draw(parent, (p, bar) => {
      p(0, 0, 0, 0.015, w + 0.016, 0.015, steel, 0, roller);
      for (let i = 0; i < n; i++) {
        const v = w * ((i + 0.5) / n - 0.5),
          d = (fill * w) / n;
        p(0, v, 0, r * 2, d, r * 2, c, 0, roller);
        p(0, v, r * 0.984, 0.005, d, 0.002, c === black ? steel : graphite);
        if (n < 6 || i === 0 || i === n - 1)
          for (const s of both) {
            p(
              0,
              v + (s * d) / 2,
              0,
              1.41 * r,
              0.002,
              1.41 * r,
              graphite,
              0,
              roller,
            );
            p(
              0,
              v + s * (d / 2 + 0.001),
              0,
              0.6 * r,
              0.004,
              0.6 * r,
              silver,
              0,
              roller,
            );
          }
      }
    });
    shaft.position.set(x, y, z);
    if (axis === "z") shaft.rotation.x = pi / 2;
    updates.push((q) => (shaft.rotation.y = rate(q) || 0));
    return shaft;
  }
  function ring(p, x, y, z, r, s, c, n = 14) {
    p(x, y, z, 2 * r, 0.006, 2 * r, c, 0, roller);
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * pi) / n;
      p(
        x + r * 0.77 * Math.cos(a),
        y + s * 0.004,
        z + r * 0.77 * Math.sin(a),
        r * 0.21,
        0.004,
        r * 0.21,
        black,
        0,
        roller,
      );
      p(x + r * Math.cos(a), y, z + r * Math.sin(a), 0.007, 0.008, 0.007, c, [
        0,
        -a,
        0,
      ]);
    }
    hub(p, x, y + s * 0.006, z, r * 0.48, s, steel);
  }
  // Nested travelling rails with elevator carriage running relative to the
  // inner pair. Taiyaki's carriage faces across the chassis.
  const mx = bread ? -0.035 : poof ? 0.086 : daisy ? -0.067 : -0.186,
    my = bread ? 0.235 : 0;
  const slope = dog ? 0.095 : 0,
    mast = group(root, mx, my, 0.145);
  if (bread) mast.rotation.z = -pi / 2;
  const H = bread ? 1.012 : poof ? 1.075 : daisy ? 1.03 : 1.047;
  const rail = bread ? 0.161 : poof ? 0.19 : daisy ? 0.124 : 0.178;
  const metal = poof ? blue : dog ? ice : silver,
    cap = poof ? graphite : daisy ? gold : dog ? 0x283f70 : steel;
  const moving = group(mast),
    truck = group(mast);
  mast.name = "Fixed elevator";
  moving.name = "Moving elevator";
  for (const j of [0, 1]) {
    const R = rail - 0.038 * j,
      L = H - 0.032 * j,
      dx = 0.009 * j;
    draw(j ? moving : mast, (p, bar) => {
      for (const s of both) {
        const y = R * s;
        p(dx + (slope * L) / 2, y, L / 2, 0.05, 0.026, L, metal, [
          0,
          Math.atan(slope),
          0,
        ]);
        if (bread && j === 0) {
          p(dx - 0.026, y, L / 2, 0.004, 0.021, L - 0.071, 0x1e4178);
          p(dx, y + s * 0.014, L / 2, 0.037, 0.003, L - 0.089, 0x1e4178);
        }
        for (const k of both) {
          bar(
            dx + 0.024 * k,
            y + s * 0.013,
            0,
            dx + 0.024 * k + slope * L,
            y + s * 0.013,
            L,
            0.003,
            poof ? 0x81bafa : steel,
          );
          bar(
            dx + 0.011 * k,
            y - s * 0.015,
            0.017,
            dx + 0.011 * k + slope * L,
            y - s * 0.015,
            L - 0.02,
            daisy ? 0.003 : 0.005,
            daisy ? gold : black,
          );
        }
        for (const h of [0.042, L - 0.026]) {
          const x = dx + slope * h;
          p(x, y + s * 0.014, h, 0.053, 0.006, 0.065, cap);
          hub(p, x, y + s * 0.019, h, 0.017, s, poof ? blue : steel);
        }
        for (let i = 0; i < 16; i++)
          p(
            dx + 0.026 + slope * (0.091 + i * 0.052),
            y,
            0.091 + i * 0.052,
            0.002,
            0.006,
            0.006,
            graphite,
            0,
            wheel,
          );
        if (!j) {
          const back = bread ? 0.47 : poof ? -0.194 : daisy ? -0.26 : -0.126;
          if (bread || dog)
            truss(
              p,
              back,
              y,
              0.005,
              slope * 0.69,
              0.69,
              0.031,
              0.008,
              metal,
              12,
            );
          else
            bar(
              back,
              y,
              0.006,
              slope * 0.68,
              y,
              0.68,
              poof ? 0.02 : 0.015,
              metal,
            );
          p(back, y, 0.021, 0.064, 0.036, 0.042, cap);
        }
      }
      for (const h of [L - 0.011, 0.035]) {
        p(dx + slope * h, 0, h, 0.033, 2 * R, 0.021, metal);
        for (let i = -5; i <= 5; i++)
          p(
            dx + slope * h + 0.017,
            i * R * 0.16,
            h,
            0.002,
            0.011,
            0.011,
            poof ? 0x0c347c : graphite,
            0,
            wheel,
          );
      }
    });
  }
  draw(mast, (p, bar) => {
    p(0, 0, 0.08, 0.043, rail * 2, 0.043, silver, 0, roller);
    for (const s of both) {
      motor(p, -0.044, s * 0.058, 0.058, s);
      for (let i = 0; i < 6; i++)
        p(
          0,
          s * (0.026 + 0.005 * i),
          0.08,
          0.047,
          0.003,
          0.047,
          daisy ? gold : graphite,
          0,
          roller,
        );
      if (bread) {
        p(
          0,
          s * (rail - 0.034),
          H - 0.067,
          0.078,
          0.034,
          0.078,
          steel,
          0,
          roller,
        );
        hub(p, 0, s * rail, H - 0.067, 0.034, s, graphite);
      }
    }
  });
  draw(truck, (p, bar) => {
    p(0, 0, 0, 0.046, 2 * rail - 0.036, 0.055, metal);
    for (const s of both) {
      const y = (rail - 0.042) * s;
      p(0.021, y, 0, 0.067, 0.013, 0.151, graphite);
      for (const h of [-0.057, 0.057])
        hub(p, 0.021, y + s * 0.012, h, 0.019, s, cap);
      if (bread) truss(p, -0.022, y, 0, 0.105, 0, 0.064, 0.009, silver, 3);
    }
  });
  const carrier = group(root),
    wrist = group(root);
  // Side-mounted shoulder on Daisy. Link lengths close at the wrist spindle
  // even when the gripper pitches or the carriage reaches its upper stop.
  const arm = group(root);
  const reach = daisy ? 0.173 : poof ? 0.142 : bread ? 0.086 : 0.162;
  const armLength = daisy ? 0.259 : poof ? 0.153 : bread ? 0.324 : 0.378;
  // These are local roller contact centers. Leave space for the .2064 m
  // radius of the algae outside the roller face, instead of putting the ball
  // at the center of the narrow coral pocket. Distances are reconstructions.
  const ballX = daisy ? 0.39 : poof ? 0.42 : bread ? 0.387 : 0.396;
  const ballZ = poof ? -0.097 : bread ? 0.014 : dog ? 0.051 : 0;
  wrist.name = t.title + " wrist";
  arm.name = t.title + " link";
  truck.name = t.title + " carriage";
  updates.push((q) => {
    // An empty tool can still remember the last algae cycle. Park both
    // the shoulder and wrist at the unloaded coral pose for the climb.
    const stow =
      (dog || daisy) &&
      !q.load &&
      q.type === "algae" &&
      (q.hang || q.action === "Climb" || q.action?.startsWith("Align "));
    const [x, , z] = grip(
        stow ? { m: q.m, elevator: q.elevator, type: "coral" } : q,
      ),
      algae = q.type === "algae" && !stow,
      u = clamp(q.bargeLift || 0);
    // Load the wrist slightly during the upstroke and unwind to the requested
    // release angle. The piece stays at grip(q) throughout the rotation.
    const cock = algae
      ? Math.sin(pi * u) * (daisy ? 0.17 : poof ? 0.055 : bread ? 0.081 : 0.129)
      : 0;
    const angle = (q.wristAngle ?? -0.15) + cock;
    const along = algae ? ballX : reach,
      normal = algae ? ballZ : 0;
    const cx = x - along * Math.cos(angle) - normal * Math.sin(angle);
    const cz = z + along * Math.sin(angle) - normal * Math.cos(angle);
    let h = cz - 0.145,
      ax = mx + slope * h + 0.049;
    for (let i = 0; i < 4; i++) {
      ax = bread ? mx : mx + slope * h + 0.049;
      h =
        cz -
        0.145 +
        (daisy ? -1 : 1) *
          Math.sqrt(Math.max(0, armLength ** 2 - (cx - ax) ** 2));
    }
    const lift = clamp((h - 0.34) / 1.48) * (dog ? 0.902 : 0.853);
    moving.position.set(slope * lift, 0, lift);
    truck.position.set(slope * h, 0, h);
    carrier.position.set(bread ? mx : ax, 0, h + 0.145);
    arm.position.copy(carrier.position);
    arm.rotation.y = -Math.atan2(
      cz - carrier.position.z,
      cx - carrier.position.x,
    );
    wrist.position.set(cx, 0, cz);
    // The slip-ring manipulator presents the opposite cup for algae.
    wrist.rotation.y = angle + (dog && algae ? pi : 0);
  });
  // Feeders and station throat. No star banks on Daisy, where the sprung
  // pickup places the tube straight into the wrist.
  // Lower deck tie members, camera mounts and service harness.
  draw(root, (p, bar) => {
    for (const s of both) {
      const y = s * (b.hy - 0.114);
      p(0, y, 0.156, 0.55, 0.024, 0.023, poof ? blue : metal);
      p(
        s * 0.197,
        0,
        0.155,
        0.026,
        0.54,
        0.021,
        dog && s < 0 ? 0xea8e20 : metal,
      );
      p(0.245, s * 0.239, 0.173, 0.064, 0.066, 0.021, daisy ? gold : graphite);
      if (dog) {
        p(-0.018, s * 0.201, 0.162, 0.446, 0.024, 0.022, 0x26345d);
        for (let k = 0; k < 8; k++)
          p(
            -0.196 + k * 0.052,
            s * 0.201,
            0.174,
            0.013,
            0.013,
            0.004,
            steel,
            0,
            post,
          );
      }
      bar(0.269, s * 0.257, 0.169, 0.291, s * 0.255, 0.223, 0.008, silver);
      if (dog) {
        p(0.246, s * 0.236, 0.204, 0.06, 0.045, 0.061, 0xb46b23);
        p(0.28, s * 0.236, 0.208, 0.024, 0.034, 0.034, black, 0, wheel);
      }
      for (let i = 0; i < 4; i++) {
        const y0 = s * (0.074 + 0.009 * i);
        const col = [black, 0xc94c32, graphite, gold][i];
        bar(-0.145, y0, 0.167, -0.201, y0 * 1.9, 0.18, 0.005, col);
        bar(-0.201, y0 * 1.9, 0.18, -0.057, y0 * 2.2, 0.199, 0.005, col);
        bar(-0.057, y0 * 2.2, 0.199, 0.11, s * 0.278, 0.18, 0.005, col);
        bar(0.11, s * 0.278, 0.18, 0.237, s * 0.235, 0.18, 0.005, col);
      }
      if (daisy) {
        p(0.215, s * 0.145, 0.188, 0.203, 0.15, 0.011, silver);
        bar(0.309, s * 0.181, 0.188, 0.262, s * 0.115, 0.222, 0.012, steel);
        bar(0.31, s * 0.17, 0.183, 0.164, s * 0.17, 0.183, 0.012, graphite);
        p(-0.201, 0.149 * s, 0.212, 0.084, 0.052, 0.039, graphite);
        for (let j = 0; j < 3; j++)
          p(-0.197 + 0.021 * j, s * 0.149, 0.235, 0.016, 0.037, 0.006, gold);
      }
    }
    if (daisy) {
      p(0.213, 0, 0.188, 0.211, 0.186, 0.012, steel);
      for (const s of both)
        for (let j = 0; j < 8; j++) {
          p(
            0.13 + 0.022 * j,
            0.181 * s,
            0.194,
            0.009,
            0.009,
            0.003,
            graphite,
            0,
            post,
          );
          p(
            0.129 + 0.022 * j,
            0.15 * s,
            0.194,
            0.009,
            0.009,
            0.003,
            graphite,
            0,
            post,
          );
        }
      for (let j = 0; j < 5; j++)
        p(0.136 + j * 0.04, 0, 0.208, 0.018, 0.213, 0.018, graphite, 0, roller);
      for (const s of both)
        bar(0.095, s * 0.092, 0.205, 0.309, s * 0.192, 0.23, 0.016, silver);
    }
  });
  // Undertow collects and loads at the rear. Its wrist shoots through the
  // opposite side of the elevator. Keep the station funnel fixed to the frame.
  const intake = poof ? group(root) : root;
  if (poof) intake.rotation.z = pi;
  if (!daisy) {
    draw(intake, (p, bar) => {
      const start = dog ? -0.055 : poof ? -0.125 : 0.025;
      p((start + 0.344) / 2, 0, 0.223, 0.344 - start, 0.278, 0.008, steel);
      for (const s of both) {
        const y = s * 0.14;
        truss(
          p,
          start,
          y,
          0.205,
          0.335,
          0.205,
          0.054,
          0.009,
          dog ? ice : graphite,
          6,
        );
        for (const x of [start + 0.02, 0.298])
          bar(x, y, 0.139, x, y, 0.225, 0.018, silver);
        p(0.138, y, 0.332, 0.33, 0.019, 0.008, graphite);
        if (dog) {
          bar(0.056, y, 0.206, 0.056, y, 0.357, 0.013, ice);
          bar(0.25, y, 0.206, 0.25, y, 0.357, 0.013, ice);
        } else {
          bar(0.31, y, 0.224, 0.31, y, 0.333, 0.012, steel);
          bar(0.303, y, 0.324, 0.03, y, 0.327, 0.013, black);
          p(0.29, s * 0.19, 0.246, 0.154, 0.041, 0.012, steel, -s * 0.53);
          p(-0.022, y, 0.244, 0.135, 0.007, 0.113, steel);
        }
      }
    });
    for (const s of both) {
      const count = dog ? 4 : bread && s < 0 ? 3 : 2;
      for (let i = 0; i < count; i++)
        stars(
          intake,
          0.283 -
            i * (dog ? 0.09 : bread && s < 0 ? 0.112 : poof ? 0.28 : 0.208),
          s * (i ? 0.117 : 0.134),
          0.286,
          dog ? 0.055 : 0.062,
          0.109,
          dog ? 4 : 2,
          dog ? steel : rubber,
          "z",
        );
    }
  }
  if (poof) {
    // Folded, translucent polycarbonate funnel tapers to the rear indexer.
    // Folding lines converge on the tunnel instead of extending the full
    // width of the funnel into the intake supports. See reef-detail.mjs.
    draw(root, (p, bar) => {
      for (const s of both) {
        const y = s * 0.315;
        bar(-0.282, y, 0.713, -0.282, y, 0.181, 0.013, blue);
        p(-0.13, y, 0.389, 0.271, 0.012, 0.136, graphite);
        for (let j = 0; j < 5; j++) {
          p(
            -0.172,
            y + s * 0.008,
            0.436 - 0.022 * j,
            0.105 - 0.012 * (j % 2),
            0.004,
            0.005,
            steel,
          );
          p(
            -0.045,
            y + s * 0.008,
            0.436 - 0.022 * j,
            0.086 - 0.009 * (j % 3),
            0.004,
            0.005,
            silver,
          );
        }
        bar(-0.282, y, 0.53, -0.084, y, 0.172, 0.015, blue);
        bar(-0.304, y, 0.172, -0.04, y, 0.172, 0.021, blue);
        bar(-0.377, s * 0.215, 1.085, -0.301, s * 0.215, 0.682, 0.009, black);
        p(-0.291, y + s * 0.005, 0.851, 0.114, 0.009, 0.114, blue, 0, roller);
        p(
          -0.291,
          y + s * 0.011,
          0.851,
          0.111,
          0.004,
          0.009,
          silver,
          [0, -0.36, 0],
        );
        p(
          -0.291,
          y + s * 0.013,
          0.851,
          0.128,
          0.003,
          0.005,
          0xca4131,
          [0, -0.43, 0],
        );
      }
      p(-0.387, 0, 1.157, 0.008, 0.643, 0.008, graphite);
      p(-0.134, 0, 1.167, 0.009, 0.643, 0.009, graphite);
    });
  }
  // The pickup follows a parallel linkage for 254, a swinging frame with
  // independently sprung lips on 341 and 5940, and curved cheeks on 4946.
  const px = poof ? 0.404 : daisy ? 0.304 : bread ? 0.259 : 0.239,
    pz = poof ? 0.226 : 0.274;
  const dz = (poof ? 0.111 : 0.089) - pz,
    dx = nose - px,
    L = Math.hypot(dx, dz);
  const pickup = group(intake, px, 0, pz),
    lip = group(pickup, L, 0, 0);
  pickup.name = "Floor linkage";
  lip.name = "Intake nose";
  const lipZ = poof ? 0.095 : daisy ? 0.061 : bread ? 0.07 : 0.043;
  const four = poof ? group(intake, px, 0, pz - 0.068) : null;
  updates.push((q) => {
    // Lower the front mouth before an algae carry crosses its sweep. Leave
    // rear pickup independent of the front-mounted hand on Undertow.
    const clear =
      !poof &&
      q.type === "algae" &&
      (q.load || q.intaking || q.feeding) &&
      !q.hang
        ? clamp((0.974 - (q.elevator ?? 0.49)) / 0.206)
        : 0;
    const u = Math.max(clamp(q.deploy || 0), clear * clear * (3 - 2 * clear));
    const a =
      (1 - u) * (poof ? -1.574 : bread ? -1.249 : dog ? -1.143 : -1.361) +
      u * Math.atan2(-dz, dx);
    pickup.rotation.y = a;
    if (four) four.rotation.y = a;
    const deflect =
      Math.sin(pi * clamp(q.acquire?.age / (t.assembly.handoff || 0.34) || 0)) *
      (daisy ? 0.09 : bread ? 0.072 : dog ? 0.065 : 0);
    lip.rotation.y = poof
      ? -a
      : (1 - u) * (-1.63 - a) - 0.559 * u + 0.085 * Math.sin(pi * u) + deflect;
  });
  draw(intake, (p, bar) => {
    for (const s of both) {
      const y = s * half;
      truss(
        p,
        px - 0.115,
        y,
        0.17,
        px,
        pz,
        0.056,
        0.006,
        poof ? graphite : metal,
        4,
      );
      bar(
        px + (poof ? -0.167 : 0.061),
        y,
        0.173,
        px,
        y,
        pz,
        0.017,
        poof ? graphite : silver,
      );
      motor(p, px, y - s * 0.05, pz, s);
      hub(p, px, y + s * 0.012, pz, 0.029, s, daisy ? gold : steel);
      if (poof) hub(p, px, y + s * 0.012, pz - 0.068, 0.022, s, steel);
    }
  });
  draw(pickup, (p, bar) => {
    if (bread) {
      for (const s of both) {
        p(L - 0.204, s * 0.229, -0.041, 0.193, 0.123, 0.009, steel, -s * 0.21);
        p(
          L - 0.215,
          s * 0.18,
          -0.021,
          0.216,
          0.009,
          0.044,
          graphite,
          -s * 0.21,
        );
        bar(L - 0.203, s * 0.201, -0.021, L - 0.249, s * half, 0, 0.012, steel);
      }
    }
    if (poof) {
      p(L - 0.096, 0, 0.028, 0.027, width, 0.027, graphite, 0, roller);
      for (const s of both)
        p(
          L - 0.133,
          s * 0.209,
          0.004,
          0.126,
          0.163,
          0.007,
          graphite,
          -s * 0.26,
        );
    }
    for (const s of both) {
      const y = s * half;
      if (poof) {
        bar(0, y, 0, L, y, 0, 0.021, graphite);
        bar(0.03, y, 0.015, L - 0.04, y, 0.015, 0.006, steel);
      } else if (dog) {
        truss(p, 0, y, 0, 0.24, 0.018, 0.046, 0.01, gold, 6);
        truss(p, 0.191, y, 0.018, L, 0, 0.055, 0.011, ice, 5);
        bar(0.209, y, 0.036, L - 0.026, y, 0.021, 0.014, ice);
      } else {
        truss(
          p,
          0,
          y,
          0,
          L,
          0,
          bread ? 0.054 : 0.034,
          0.009,
          bread ? steel : graphite,
          8,
        );
        if (bread)
          truss(
            p,
            0.012,
            y - 0.017 * s,
            -0.054,
            L - 0.03,
            -0.02,
            0.032,
            0.007,
            silver,
            7,
          );
      }
      belt(bar, 0, y + s * 0.012, 0, L, 0, 0.016);
      hub(p, L, y + s * 0.012, 0, 0.026, s, daisy ? gold : steel);
    }
  });
  if (four)
    draw(four, (p, bar) => {
      for (const s of both)
        bar(0, s * half, 0, L, s * half, 0, 0.016, graphite);
    });
  const cheek = panel(
    poof
      ? [
          [-0.216, 0.095],
          [-0.161, 0.157],
          [-0.064, 0.134],
          [0.023, 0.018],
          [0.023, -0.074],
          [-0.039, -0.095],
        ]
      : dog
        ? [
            [-0.141, 0.071],
            [-0.061, 0.092],
            [0.014, 0.032],
            [0.032, -0.011],
            [-0.011, -0.028],
            [-0.079, 0.047],
            [-0.144, 0.031],
          ]
        : [
            [-0.177, 0.079],
            [-0.139, 0.128],
            [0.018, 0.043],
            [0.031, -0.019],
            [-0.023, -0.043],
            [-0.171, 0.004],
          ],
  );
  draw(lip, (p, bar) => {
    for (const s of both) {
      const y = s * half;
      if (!dog) p(0, y, 0, 1, 0.008, 1, poof ? graphite : silver, 0, cheek);
      if (!dog) belt(bar, 0, y + 0.008 * s, 0, -0.129, lipZ, 0.019);
      hub(
        p,
        dog ? -0.112 : -0.129,
        y + 0.006 * s,
        dog ? 0.051 : lipZ,
        0.023,
        s,
        daisy ? gold : steel,
      );
      if (poof) hub(p, 0, y + 0.012 * s, -0.068, 0.018, s, steel);
      if (bread)
        truss(p, -0.216, y, 0.121, -0.019, 0.021, 0.029, 0.013, graphite, 5);
    }
    if (daisy) {
      p(-0.137, 0, 0.003, 0.121, 0.512, 0.014, silver);
      for (const s of both) {
        truss(
          p,
          -0.19,
          s * 0.218,
          0.03,
          -0.067,
          0.043,
          0.067,
          0.012,
          silver,
          5,
        );
        bar(-0.19, s * 0.225, 0.023, -0.038, s * 0.082, -0.016, 0.013, steel);
        bar(
          -0.133,
          s * 0.136,
          0.047,
          -0.033,
          s * 0.109,
          -0.018,
          0.012,
          graphite,
        );
      }
    }
    if (!dog) {
      const count = poof ? 7 : daisy ? 3 : 5;
      for (let i = 0; i < count; i++) {
        const y = ((i - (count - 1) / 2) * width) / (count + 1);
        bar(-0.182, y, 0.119, -0.033, y, 0.036, 0.009, graphite);
        bar(-0.033, y, 0.036, -0.023, y, -0.028, 0.009, graphite);
      }
      p(
        -0.16,
        0,
        0.108,
        0.019,
        width,
        0.019,
        daisy ? silver : graphite,
        0,
        roller,
      );
    }
  });
  if (dog) {
    stars(lip, 0, 0, 0, radius, width, 7, steel, "y", "pickup");
    stars(lip, -0.112, 0, 0.051, radius, width, 6, steel, "y", "pickup");
  } else {
    drive(
      lip,
      0,
      0,
      0,
      width - 0.019,
      radius,
      bread ? 1 : daisy ? 13 : 5,
      daisy ? 0x66ae32 : rubber,
      (q) => q.roller,
      daisy ? 0.68 : 0.966,
    );
    drive(
      lip,
      -0.129,
      0,
      lipZ,
      width - 0.019,
      0.033,
      daisy ? 8 : poof ? 5 : 12,
      graphite,
      (q) => q.roller,
      daisy ? 0.36 : 0.85,
    );
    if (bread) {
      stars(
        pickup,
        L - 0.103,
        0,
        -0.008,
        0.046,
        0.54,
        8,
        rubber,
        "y",
        "pickup",
      );
      for (const x of [L - 0.206, L - 0.29])
        drive(pickup, x, 0, 0.01, 0.212, 0.045, 3, rubber);
      draw(pickup, (p) => {
        for (const x of [L - 0.206, L - 0.29])
          p(x, 0, 0.01, 0.014, width, 0.014, steel, 0, roller);
      });
    }
  }
  // Four distinct end effectors. The wrist local origin is its shoulder pin.
  const feed = (q) => q.belt + (q.rotor || 0);
  if (bread) {
    draw(carrier, (p, bar) => {
      for (const s of both) {
        truss(p, -0.106, s * 0.104, 0, 0.114, 0, 0.058, 0.009, silver, 6);
        bar(s * 0.108, 0, 0, s * 0.108, 0.224, 0, 0.021, silver);
        bar(s * 0.108, 0, 0, s * 0.108, 0.214, 0.045, 0.012, steel);
        hub(p, s * 0.102, s * 0.105, 0, 0.017, s, steel);
      }
      motor(p, 0.04, 0.123, 0, 1);
      ring(p, 0.04, 0.15, 0, 0.061, 1, silver);
    });
    draw(arm, (p, bar) => {
      for (const s of both) {
        truss(p, 0, s * 0.071, 0, armLength, 0, 0.043, 0.008, silver, 7);
        belt(bar, 0, s * 0.078, 0, armLength, 0, 0.014);
      }
      p(0.012, 0, 0, 0.027, 0.181, 0.027, graphite, 0, roller);
    });
    draw(wrist, (p, bar) => {
      p(0, 0, 0, 0.032, 0.343, 0.032, silver, 0, roller);
      for (const s of both) {
        truss(
          p,
          -0.085,
          s * 0.115,
          0.027,
          0.111,
          0.027,
          0.035,
          0.007,
          silver,
          6,
        );
        p(0.107, s * 0.112, 0.028, 0.031, 0.071, 0.033, graphite);
        bar(0.107, s * 0.121, 0.02, 0.13, s * 0.159, 0.055, 0.012, silver);
        p(s * 0.08, 0, 0.026, 0.021, 0.232, 0.018, silver);
        for (let j = 0; j < 7; j++)
          p(
            -0.068 + j * 0.026,
            s * 0.115,
            0.047,
            0.008,
            0.008,
            0.004,
            graphite,
            0,
            post,
          );
      }
      for (const s of both) {
        const y = s * 0.157;
        truss(p, 0, y, 0, 0.103, 0.097, 0.043, 0.009, graphite, 3);
        truss(p, 0.103, y, 0.097, 0.184, 0.014, 0.034, 0.008, graphite, 2);
        belt(bar, 0, y + s * 0.009, 0, 0.103, 0.097, 0.015);
        belt(bar, 0.103, y + s * 0.009, 0.097, 0.184, 0.014, 0.015);
        hub(p, 0.103, y + s * 0.009, 0.097, 0.021, s, steel);
        hub(p, 0.184, y + s * 0.009, 0.014, 0.023, s, graphite);
        truss(p, 0.106, y, 0.072, 0.15, 0.017, 0.027, 0.008, graphite, 2);
        belt(bar, 0.103, y + s * 0.009, 0.097, 0.15, 0.017, 0.012);
        hub(p, 0.15, y + s * 0.009, 0.017, 0.014, s, steel);
        truss(
          p,
          -0.003,
          s * 0.076,
          0,
          -0.089,
          -0.155,
          0.042,
          0.009,
          graphite,
          4,
        );
        bar(-0.089, 0.074 * s, -0.155, -0.044, 0.074 * s, -0.171, 0.024, steel);
      }
      motor(p, -0.018, 0.051, 0.033, 1);
    });
    for (const s of both) {
      drive(wrist, 0.184, 0.124 * s, 0.014, 0.056, 0.034, 2, rubber, feed);
      drive(wrist, 0.15, 0.124 * s, 0.017, 0.053, 0.019, 2, graphite, feed);
      drive(wrist, -0.078, 0.062 * s, -0.158, 0.044, 0.024, 2, rubber, feed);
    }
  } else if (poof) {
    draw(carrier, (p) => p(0, 0, 0, 0.042, 0.238, 0.042, steel, 0, roller));
    draw(arm, (p, bar) => {
      for (const s of both)
        truss(p, 0, 0.082 * s, 0, armLength, 0, 0.081, 0.007, graphite, 4);
      motor(p, 0.029, 0.016, 0, 1);
    });
    draw(wrist, (p, bar) => {
      p(0, 0, 0, 0.021, 0.302, 0.021, steel, 0, roller);
      p(0.024, 0, 0.025, 0.031, 0.237, 0.031, graphite, 0, roller);
      for (const s of both) {
        const y = 0.112 * s;
        ring(p, 0, y, 0, 0.069, s, steel);
        truss(p, 0, y, 0, 0.153, -0.134, 0.046, 0.007, silver, 4);
        bar(0.151, y, -0.134, 0.235, y, -0.111, 0.014, silver);
        for (let j = 0; j < 4; j++)
          p(
            0.161 + 0.021 * j,
            y,
            -0.124 + 0.006 * j,
            0.006,
            0.021,
            0.006,
            graphite,
            0,
            roller,
          );
        p(0.221, y, -0.103, 0.057, 0.036, 0.008, silver, [0, -0.23, 0]);
        bar(-0.021, y, 0.086, 0.251, y, 0.069, 0.013, graphite);
        bar(-0.021, y, 0.086, 0, y, 0, 0.015, graphite);

        bar(0.067, y, 0.029, 0.197, 0.061 * s, -0.072, 0.011, steel);
        bar(0.197, 0.061 * s, -0.072, 0.241, y, -0.094, 0.012, silver);
        hub(p, 0.251, y + s * 0.006, 0.069, 0.022, s, steel);
        bar(-0.023, y, 0.088, 0.215, y, 0.081, 0.006, steel);
      }

      p(0.16, 0, -0.129, 0.023, 0.255, 0.015, steel);
      for (const s of both) {
        bar(
          -0.016,
          s * 0.05,
          -0.014,
          0.148,
          s * 0.071,
          -0.114,
          0.028,
          graphite,
        );
        bar(0.246, s * 0.102, 0.068, 0.152, s * 0.117, -0.121, 0.006, steel);
        bar(-0.022, s * 0.084, 0.09, 0.064, s * 0.107, -0.068, 0.012, silver);
      }
      motor(p, -0.028, -0.041, -0.058, -1);
    });
    // Cam-operated rear hoop swings clear of a pass-through.
    const hoop = group(wrist, 0.015, 0, 0.034);
    hoop.name = "Wrist hoop";
    draw(hoop, (p, bar) => {
      for (const s of both) {
        bar(0, s * 0.096, 0, 0.084, s * 0.073, 0.024, 0.007, steel);
        bar(0.084, s * 0.073, 0.024, 0.116, s * 0.044, 0.022, 0.007, steel);
      }
      p(0.116, 0, 0.022, 0.007, 0.089, 0.007, steel);
    });
    updates.push(
      (q) =>
        (hoop.rotation.y =
          q.type === "algae"
            ? -0.77 - 0.51 * clamp(q.bargeLift || 0)
            : q.set === 1 && q.placing
              ? -1.37
              : 0),
    );
    drive(
      wrist,
      0.251,
      0,
      0.069,
      0.232,
      0.034,
      3,
      graphite,
      (q) => -feed(q),
      0.925,
    );
    drive(wrist, 0.057, 0, -0.063, 0.109, 0.028, 2, rubber, feed);
  } else if (daisy) {
    draw(carrier, (p, bar) => {
      ring(p, 0.005, -0.081, 0, 0.079, -1, gold, 20);
      motor(p, 0.016, 0.03, -0.053, 1);
      belt(bar, 0.005, -0.088, 0, 0.004, -0.076, 0.055, gold);
    });
    draw(arm, (p, bar) => {
      for (const s of both) {
        truss(p, 0, s * 0.047, 0, armLength, 0, 0.068, 0.008, silver, 6);
        belt(bar, 0.012, s * 0.055, 0, armLength, 0, 0.022);
      }
      motor(p, 0.151, 0, 0.009, -1);
      bar(0, -0.059, 0.039, 0.129, -0.062, 0.046, 0.006, black);
      bar(0.129, -0.062, 0.046, armLength, -0.062, 0.036, 0.006, black);
      p(armLength, 0, 0, 0.02, 0.138, 0.02, steel, 0, roller);
    });
    draw(wrist, (p, bar) => {
      ring(p, 0, -0.053, 0, 0.048, -1, silver, 16);
      p(0.065, 0, 0, 0.146, 0.052, 0.038, silver);
      p(0.092, 0, 0.034, 0.055, 0.055, 0.079, graphite, 0, post);
      p(0.104, -0.032, 0, 0.061, 0.012, 0.043, gold);
      p(0.034, 0, 0.052, 0.045, 0.053, 0.041, graphite, 0, roller);
      for (const s of both) {
        p(0.125, s * 0.057, 0.013, 0.071, 0.006, 0.093, steel, s * 0.68);
        p(0.145, s * 0.083, 0.015, 0.027, 0.009, 0.102, graphite, s * 0.68);
        p(0.162, s * 0.084, 0.064, 0.019, 0.019, 0.018, gold, 0, post);
      }
      for (const s of both) {
        for (const k of both) {
          bar(
            0.089,
            s * 0.023,
            k * 0.039,
            0.173,
            s * 0.091,
            k * 0.059,
            0.014,
            silver,
          );
          bar(
            0.089,
            s * 0.023,
            k * 0.046,
            0.171,
            s * 0.094,
            k * 0.066,
            0.006,
            black,
          );
        }
      }
    });
    for (const s of both)
      drive(
        wrist,
        0.173,
        s * 0.091,
        0,
        0.159,
        0.032,
        2,
        0x5ea22d,
        (q) => s * feed(q),
        0.56,
        "z",
      );
    // Exposed black cable return on the outside of the tower.
    const snake = draw(mast, (p) => {
      for (let j = 0; j < 29; j++)
        for (const s of both) {
          p(s * 0.029, -rail - 0.027, j / 29, 0.02, 0.03, 0.032, graphite);
          p(
            s * 0.029,
            -rail - 0.043,
            j / 29,
            0.009,
            0.004,
            0.009,
            steel,
            0,
            roller,
          );
        }
      p(0, -rail - 0.027, 0, 0.078, 0.029, 0.023, graphite);
    });
    updates.push((q) => {
      const h = truck.position.z;
      const top = Math.max(0.765, h + 0.017),
        bottom = 0.074 + Math.max(0, h - 0.55) * 0.51;
      snake.position.set(0, 0, bottom);
      snake.scale.z = top - bottom;
    });
  } else {
    draw(arm, (p, bar) => {
      p(0, 0, 0, 0.056, 0.255, 0.056, steel, 0, roller);
      for (const s of both) {
        truss(p, 0, s * 0.09, 0, armLength, 0, 0.051, 0.008, ice, 7);
        bar(0.043, s * 0.09, 0.029, armLength, s * 0.09, 0.029, 0.007, steel);
      }
      motor(p, 0.09, 0.009, 0.009, 1);
    });
    // The continuous spindle has a cup on one face and the opposed algae jaw.
    const jaw = panel([
      [-0.029, 0.025],
      [0.007, 0.085],
      [0.044, 0.111],
      [0.087, 0.124],
      [0.128, 0.119],
      [0.154, 0.105],
      [0.195, 0.069],
      [0.191, 0.033],
      [0.17, 0.022],
      [0.148, 0.059],
      [0.124, 0.078],
      [0.088, 0.087],
      [0.056, 0.078],
      [0.033, 0.062],
      [0.023, 0.021],
      [-0.008, -0.023],
    ]);
    const cup = panel([
      [-0.029, 0.043],
      [0.013, 0.022],
      [0.04, -0.014],
      [0.071, -0.045],
      [0.105, -0.061],
      [0.162, -0.066],
      [0.185, -0.061],
      [0.193, -0.078],
      [0.179, -0.096],
      [0.121, -0.102],
      [0.082, -0.094],
      [0.036, -0.071],
      [-0.009, -0.029],
    ]);
    draw(wrist, (p, bar) => {
      p(0, 0, 0, 0.074, 0.273, 0.074, ice, 0, roller);
      p(0, 0, 0, 0.049, 0.31, 0.049, 0x263e75, 0, roller);
      for (const k of both) {
        bar(
          0.049 * k,
          -0.103,
          0.086 * k,
          0.049 * k,
          0.103,
          0.086 * k,
          0.013,
          silver,
        );
        p(0.14 * k, 0, -0.078 * k, 0.076, 0.183, 0.007, ice);
        p(0.114 * k, 0, 0.082 * k, 0.018, 0.203, 0.018, graphite, 0, roller);
      }
      for (const s of both) {
        const y = s * 0.097;
        for (const k of both) {
          p(0, y, 0, 1, 0.011, 1, ice, [0, k === 1 ? 0 : pi, 0], jaw);
          p(0, y, 0, 1, 0.009, 1, ice, [0, k === 1 ? 0 : pi, 0], cup);
          p(
            0.114 * k,
            y + s * 0.012,
            0.082 * k,
            0.035,
            0.012,
            0.035,
            graphite,
            0,
            roller,
          );
          for (const [x, z] of [
            [0.04, 0.094],
            [0.079, 0.111],
            [0.158, 0.085],
            [0.076, -0.078],
            [0.127, -0.085],
            [0.173, -0.079],
          ]) {
            p(
              x * k,
              y + s * 0.006,
              z * k,
              0.008,
              0.004,
              0.008,
              graphite,
              0,
              roller,
            );
          }
          belt(bar, 0, y + s * 0.011, 0, 0.171 * k, 0.046 * k, 0.012);
          hub(p, 0.171 * k, y + s * 0.011, 0.046 * k, 0.022, s, graphite);
        }
        ring(p, 0, s * 0.119, 0, 0.05, s, steel);
      }
      p(0, -0.153, 0, 0.036, 0.045, 0.036, black, 0, roller);
      for (const s of both)
        bar(
          0,
          -0.178,
          0,
          -0.093,
          -0.142,
          s * 0.049,
          0.005,
          s < 0 ? gold : 0xd93f23,
        );
    });
    for (const k of both)
      drive(
        wrist,
        k * 0.171,
        0,
        k * 0.046,
        0.187,
        0.034,
        2,
        lime,
        (q) => k * feed(q),
        0.42,
      );
  }
  // The pivoting capture group is attached in models.mjs, in approach coordinates.
}
