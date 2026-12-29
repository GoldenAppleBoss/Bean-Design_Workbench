import { reefB } from "./reefb.mjs";
import { reefFlora } from "./reeflora.mjs";
import { drums } from "./drums.mjs";
import { turrets } from "./turrets.mjs";
import { reefDetails } from "./identity.mjs";
// Original simplified assemblies for the documented team configurations.
// Mesh coordinates and live mechanism paths share a metre-based working frame.
import * as T from "three";
import { hardware } from "./hardware.mjs";
import { collector } from "./collector.mjs";
import { fuelRig } from "./fuel-rig.mjs";
import { grip } from "./teams.mjs";
// Paint block digits directly on the outer face of the bumper. The number
// stays part of the same batch as the rails at all camera distances.
const jersey = [
  "10 40 50 5A 4B 1B 0A 01|23 29 39 33",
  "20 40 4B 1B 19 29 23 03 02",
  "00 40 51 55 46 27 28 29 59 5B 0B 07 16 35 32 22 23 03",
  "00 40 51 54 45 56 5A 4B 0B 09 39 36 16 14 34 32 02",
  "30 50 57 67 69 59 5B 3B 39 09 06|37 33 17",
  "00 50 52 22 24 44 55 5A 4B 0B 09 39 36 06",
  "10 50 52 22 24 44 55 5A 4B 1B 0A 01|26 29 39 36",
  "00 50 53 2B 0B 32 03",
  "10 40 51 54 45 56 5A 4B 1B 0A 06 15 04 01|22 24 34 32|26 29 39 36",
  "10 40 51 5A 4B 0B 09 39 37 17 06 01|22 25 35 32",
].map((path, i) => {
  const loop = (s) =>
    s
      .split(" ")
      .map(
        ([x, y]) =>
          new T.Vector2(
            (parseInt(x, 16) - (i === 4 ? 3 : 2.5)) * 0.0105,
            (5.5 - parseInt(y, 16)) * 0.0083,
          ),
      );
  const [outer, ...cuts] = path.split("|");
  const shape = new T.Shape(loop(outer));
  shape.holes = cuts.map((s) => new T.Path(loop(s)));
  return new T.ShapeGeometry(shape);
});
export function marking(put, n, side, radius, front, z = 0.111, scale = 1) {
  const digits = String(n);
  for (let i = 0; i < digits.length; i++) {
    const p = side * (i - (digits.length - 1) * 0.5) * 0.069 * scale,
      d = side * (radius + 0.0018);
    put(
      front ? d : -p,
      front ? p : d,
      z,
      scale,
      1,
      1,
      0xfffaf5,
      [Math.PI / 2, 0, front ? (side * Math.PI) / 2 : side > 0 ? Math.PI : 0],
      jersey[+digits[i]],
    );
  }
}
const pad = new T.Shape();
pad.moveTo(-0.46, -0.5);
pad.lineTo(0.46, -0.5);
pad.quadraticCurveTo(0.5, -0.5, 0.5, -0.12);
pad.lineTo(0.5, 0.12);
pad.quadraticCurveTo(0.5, 0.5, 0.46, 0.5);
pad.lineTo(-0.46, 0.5);
pad.quadraticCurveTo(-0.5, 0.5, -0.5, 0.12);
pad.lineTo(-0.5, -0.12);
pad.quadraticCurveTo(-0.5, -0.5, -0.46, -0.5);
const cushion = new T.ExtrudeGeometry(pad, {
  depth: 0.91,
  bevelThickness: 0.045,
  bevelSize: 0.003,
  bevelSegments: 2,
  curveSegments: 4,
}).translate(0, 0, -0.455);
export function studyRig(b, updates, kit) {
  const { chassis, shapes, shaft, weave, colors, steel, dark } = kit;
  const root = new T.Group(),
    t = b.m.teamModel,
    ink = t.tint,
    paint = t.id === "op25" && b.team === 1 ? 0x175bb1 : colors[b.team],
    metal = 0x415161;
  const { style, id, stages, width } = t,
    reef = t.year === 2025,
    half = width / 2;
  const two = [-1, 1],
    pi = Math.PI;
  const group = (p, x = 0, y = 0, z = 0) => {
    const q = new T.Group();
    p.add(q);
    q.position.set(x, y, z);
    return q;
  };
  const draw = (p, build) => {
    let mesh = chassis(build);
    p.add(mesh);
    return mesh;
  };
  const rod = (p, ...args) => shaft(p, updates, ...args);
  const base = draw(root, (put, bar) => {
    // Box tube, module mounts, service panel, battery and removable bumpers.
    const x = b.hx - 0.084,
      y = b.hy - 0.084,
      tide = id === "ripcurrent",
      op = t.team === 2056,
      wall = op ? 0.0254 : 0.03,
      ht = op ? (reef ? 0.0762 : 0.0508) : 0.055;
    put(
      0,
      0,
      0.083,
      x * 2 - 0.04,
      y * 2 - 0.04,
      op ? 0.0016002 : 0.013,
      dark,
      0,
      undefined,
      op ? (reef ? "P005" : "P001") : null,
    );
    for (const k of two) {
      put(
        k * (x - wall / 2),
        0,
        0.117,
        wall,
        2 * y,
        ht,
        steel,
        0,
        undefined,
        op ? (reef ? "P004" : k > 0 ? "P003" : "P004") : null,
      );
      put(
        0,
        k * (y - wall / 2),
        0.117,
        x * 2 - 2 * wall,
        wall,
        ht,
        metal,
        0,
        undefined,
        op ? (reef ? "P003" : "P002") : null,
      );
      if (tide) {
        const c = 0.123;
        put(
          k * (x + 0.041),
          0,
          0.112,
          0.082,
          k > 0 ? 2 * y : 2 * (b.hy - c) + 0.022,
          0.125,
          paint,
        );
        put(
          c / 2,
          k * (y + 0.041),
          0.112,
          2 * b.hx - c,
          0.082,
          0.125,
          paint,
          0,
          cushion,
        );
        put(
          -b.hx + c / 2 + 0.028,
          k * (b.hy - c / 2 - 0.028),
          0.112,
          c * 1.415,
          0.081,
          0.125,
          paint,
          (k * pi) / 4,
        );
        put(
          -b.hx + 0.035,
          k * (b.hy - c),
          0.112,
          0.072,
          0.072,
          0.125,
          paint,
          0,
          shapes.post,
        );
        put(
          -b.hx + c,
          k * (b.hy - 0.035),
          0.112,
          0.072,
          0.072,
          0.125,
          paint,
          0,
          shapes.post,
        );
      } else {
        put(
          k * (x + 0.041),
          0,
          0.112,
          2 * y + 0.045,
          0.082,
          0.125,
          paint,
          pi / 2,
          cushion,
        );
        put(
          0,
          k * (y + 0.041),
          0.112,
          b.hx * 2,
          0.082,
          0.125,
          paint,
          0,
          cushion,
        );
      }
      if (t.team) {
        marking(put, t.team, k, b.hx, true, 0.111, id === "op25" ? 1.68 : 1);
        marking(put, t.team, k, b.hy, false, 0.111, id === "op25" ? 1.68 : 1);
      }
      for (let j of two)
        if (!tide || j === 1) {
          put(
            j * (b.hx - 0.071),
            k * (y + 0.084),
            0.112,
            0.004,
            0.003,
            0.114,
            0x191f27,
          );
          put(
            j * (b.hx - 0.039),
            k * (y + 0.042),
            0.112,
            0.076,
            0.082,
            0.122,
            paint,
            0,
            shapes.post,
          );
        }
      for (const s of two) {
        const a = k * b.axleX,
          d = s * b.axleY;
        put(a, d, 0.101, 0.115, 0.105, 0.027, steel);
        put(a, d, 0.124, 0.079, 0.079, 0.028, metal, 0, shapes.post);
        put(a * 0.83, d, 0.161, 0.052, 0.052, 0.093, dark, 0, shapes.post);
        put(a * 0.83, d, 0.199, 0.053, 0.053, 0.009, ink, 0, shapes.post);
        for (let j = -1; j <= 1; j += 2)
          put(a + 0.045 * j, d, 0.118, 0.008, 0.008, 0.01, ink, 0, shapes.post);
      }
    }
    put(-0.11, 0, 0.126, 0.18, 0.164, 0.078, 0x27333e);
    put(-0.11, 0, 0.169, 0.13, 0.109, 0.01, ink);
    for (let i = 0; i < 7; i++)
      put(
        0.1,
        0.054 - i * 0.018,
        0.14,
        0.121,
        0.013,
        0.041,
        i === 1 ? ink : steel,
      );
  });
  base.userData.frame = true;
  base.name = "Chassis";
  for (const k of two)
    for (const s of two)
      rod(
        root,
        k * b.axleX,
        s * b.axleY,
        0.049,
        0.049,
        0.043,
        "wheel",
        0x2b3440,
      );
  const tools = hardware(root, updates, kit);
  const { stars, truss, hub, belt, motor } = tools;
  const sh = t.assembly?.shell || metal,
    trim = t.assembly?.accent || ink;
  tools.electronics(b);
  const build = {
    op25: reefFlora,
    spectre: reefFlora,
    aurelia: reefFlora,
    firefly: reefFlora,
    bread25: reefB,
    undertow: reefB,
    daisy25: reefB,
    vortex25: reefB,
    windup26: drums,
    poofs26: drums,
    reblitz: drums,
    omega26: drums,
    downpour: drums,
    bear26: drums,
    ripcurrent: turrets,
    cyclone: turrets,
    op26: turrets,
  }[id];
  if (build) {
    build(b, root, updates, kit, tools);
    return root;
  }
  collector(b, root, updates, kit, tools);
  // Independent intake wheels turn the tube before it reaches the wrist.
  if (reef) {
    const align = style === "fork" || style === "funnel" || id === "bread25";
    if (align || style === "arm" || style === "boom") {
      const n = align ? 4 : 2;
      for (const k of two)
        for (let j = 0; j < n; j++) {
          const x = 0.338 - j * 0.087,
            y = k * (0.144 - 0.018 * j);
          stars(
            root,
            x,
            y,
            0.296 + 0.019 * j,
            0.051,
            0.082,
            2,
            style === "fork" ? 0x277bcc : trim,
            "z",
          );
        }
    }
    for (const k of two) {
      rod(root, 0.298, k * 0.087, 0.203, 0.035, 0.162, "feed", sh);
      rod(root, 0.198, k * 0.076, 0.266, 0.026, 0.143, "feed", trim);
    }
    draw(root, (put, bar) => {
      for (const k of two) {
        const v = k * (half + 0.012);
        truss(put, 0.11, v, 0.181, 0.333, 0.274, 0.074, 0.008, sh);
        truss(put, 0.328, v, 0.277, 0.363, 0.364, 0.046, 0.008, trim);
        bar(0.374, v, 0.357, 0.041, k * 0.113, 0.408, 0.012, steel);
        bar(0.336, v, 0.281, 0.15, 0.126 * k, 0.324, 0.012, sh);
        for (let j = 0; j < 4; j++) {
          const x = 0.338 - j * 0.087,
            y = k * (0.144 - 0.018 * j);
          if (align)
            put(
              x,
              y,
              0.348 + j * 0.019,
              0.032,
              0.032,
              0.011,
              steel,
              0,
              shapes.post,
            );
          else put(x, v, 0.273, 0.028, 0.016, 0.028, trim, 0, shapes.roller);
        }
        if (style === "arm") {
          bar(
            0.298,
            0.136 * k,
            0.227,
            0.061,
            0.102 * k,
            0.361,
            0.023,
            0x292929,
          );
          bar(
            0.286,
            0.136 * k,
            0.347,
            0.056,
            0.102 * k,
            0.226,
            0.017,
            0x242329,
          );
        }
      }
      if (id === "aurelia")
        put(0.19, 0, 0.253, 0.272, 0.418, 0.01, trim, [0, 0.2, 0]);
      if (id === "bread25")
        for (let s of two)
          put(0.037, s * 0.136, 0.237, 0.13, 0.034, 0.086, 0x141a1f);
    });
  }
  if (reef) {
    const boom = style === "boom",
      ax = t.assembly?.base ?? (boom ? -0.263 : -0.157);
    const stand = style === "arm" ? 0.349 : 0.181,
      spacing = boom
        ? 0.108
        : style === "shoulder"
          ? 0.135
          : style === "fork"
            ? 0.164
            : 0.219,
      rail = group(root, ax, 0, stand);
    rail.name = boom ? "Shoulder pivot" : "Lift tower";
    draw(root, (put, bar) => {
      for (let k of two) {
        const y = spacing * k;
        truss(
          put,
          ax - 0.113,
          y,
          0.156,
          ax,
          stand + 0.083,
          0.061,
          0.012,
          sh,
          4,
        );
        truss(put, ax + 0.092, y, 0.165, ax, stand + 0.105, 0.06, 0.012, sh, 4);
        hub(put, ax, y + 0.023 * k, stand, 0.047, k, trim);
        motor(put, ax + 0.021, y - 0.052 * k, 0.214, k);
        if (style === "funnel") {
          for (let i = 0; i < 6; i++) {
            const x = -0.318 + i * 0.045,
              u = k * (0.298 - i * 0.038),
              z = 0.96 - i * 0.088;
            bar(x, u, z, x + 0.028, u * 0.32, z - 0.113, 0.014, sh);
            bar(x, u, z, x + 0.045, u - k * 0.038, z - 0.088, 0.011, trim);
          }
          truss(
            put,
            -0.324,
            0.298 * k,
            0.229,
            -0.314,
            0.941,
            0.044,
            0.01,
            sh,
            11,
          );
          truss(
            put,
            -0.316,
            0.288 * k,
            0.94,
            -0.093,
            0.497,
            0.047,
            0.009,
            trim,
          );
        }
        if (boom) {
          belt(bar, ax, y + 0.026 * k, stand, ax + 0.105, 0.225, 0.028);
          put(-0.24, k * 0.206, 0.17, 0.241, 0.108, 0.04, 0x9d7943);
        }
        if (style === "shoulder")
          bar(-0.324, k * 0.253, 0.189, ax, y, 0.785, 0.018, steel);
        if (id === "bread25") {
          put(-0.162, k * 0.302, 0.209, 0.31, 0.066, 0.071, sh);
          for (const u of [-0.251, -0.085])
            put(
              u,
              k * 0.337,
              0.212,
              0.043,
              0.024,
              0.043,
              0x1e2730,
              0,
              shapes.roller,
            );
        }
      }
      if (style === "tilt")
        put(0.208, 0, 0.285, 0.21, 0.46, 0.019, ink, [0, 0.22, 0]);
      if (boom) put(-0.21, 0, 0.23, 0.112, 0.271, 0.087, metal);
    });
    const length =
      id === "firefly"
        ? 0.882
        : boom
          ? 0.682
          : stages === 2
            ? 0.873
            : stages === 3
              ? 0.698
              : 0.596;
    for (let i = 0; i < stages; i++) {
      const spread = spacing - i * (boom ? 0.02 : 0.028);
      const stage = draw(rail, (put, bar) => {
        for (const k of two) {
          const y = k * spread;
          if (style === "fork" || id === "vortex25" || boom) {
            truss(
              put,
              0,
              y,
              0.008,
              0,
              length - 0.008,
              0.058,
              0.023,
              i % 2 ? steel : sh,
              13,
            );
          } else
            put(0, y, length / 2, 0.043, 0.024, length, i % 2 ? steel : sh);
          for (let v of [0.025, length - 0.027])
            hub(put, 0, y + k * 0.018, v, 0.021, k, trim);
          put(0.023, y, length / 2, 0.005, 0.021, length - 0.023, trim);
          put(-0.024, y, length / 2, 0.005, 0.009, length - 0.013, dark);
          for (const z of [0.023, length - 0.022])
            put(0, y, z, 0.049, 0.036, 0.049, ink, 0, shapes.roller);
          for (let j = 0; j < 8; j++)
            put(
              0.008,
              y + 0.0125 * k,
              0.071 + (j * (length - 0.129)) / 8,
              0.008,
              0.002,
              0.008,
              0x253642,
            );
        }
        if (!boom) {
          for (const k of two) {
            const y = k * (spread - 0.014);
            for (const x of [-0.018, 0.018])
              bar(x, y, 0.02, x, y, length - 0.021, 0.006, dark);
            for (const z of [0.022, 0.058, length - 0.024])
              put(0.025, y, z, 0.025, 0.018, 0.025, steel, 0, shapes.roller);
          }
        }
        put(0, 0, length - 0.023, 0.032, spread * 2, 0.033, trim);
        bar(-0.01, spread, 0.032, -0.01, -spread, 0.156, 0.014, steel);
      });
      stage.name = "Lift stage " + i;
      updates.push((q) => {
        const [x, , z] = grip(q);
        const run = boom
          ? x - 0.099 - ax
          : style === "tilt"
            ? 0.053 + 0.163 * (z - 0.49)
            : 0;
        const lengthToGrip = Math.hypot(z - stand, run);
        rail.rotation.y = Math.atan2(run, z - stand);
        stage.position.z =
          (Math.max(0, lengthToGrip - length + 0.04) * i) / (stages - 1);
      });
    }
    if (style === "funnel") {
      for (const z of [0.54, 0.65, 0.76])
        rod(root, -0.16 - 0.38 * (z - 0.54), 0, z, 0.03, 0.314, "feed", ink);
    }
    const carriage = group(root),
      wrist = group(carriage);
    carriage.name = "Elevator carriage";
    wrist.name = "Scoring wrist";
    reefDetails(t, root, rail, carriage, wrist, updates, kit, tools);
    const bridge = group(carriage);
    draw(bridge, (put, bar) => {
      for (const k of two) {
        const y = k * 0.102;
        truss(put, -0.06, y, 0, -0.45, 0.018, 0.068, 0.012, sh, 8);
        bar(-0.423, y, -0.012, -0.105, y, 0.069, 0.015, trim);
      }
    });
    draw(carriage, (put, bar) => {
      for (const k of two) {
        const y = k * 0.105;
        motor(put, -0.075, y - 0.044 * k, 0, k);
        hub(
          put,
          -0.073,
          y + 0.013 * k,
          0,
          style === "shoulder" ? 0.076 : 0.041,
          k,
          trim,
        );
        if (boom) truss(put, -0.106, y, 0, 0, 0, 0.066, 0.014, sh);
        put(
          -0.073,
          y,
          0,
          style === "shoulder" ? 0.149 : 0.078,
          0.018,
          style === "shoulder" ? 0.149 : 0.078,
          ink,
          0,
          shapes.roller,
        );
      }
    });
    draw(wrist, (put, bar) => {
      for (const k of two) {
        const y = k * 0.124;
        truss(put, -0.088, y, 0, 0.056, 0.105, 0.039, 0.008, sh);
        truss(put, -0.088, y, 0, 0.056, -0.105, 0.039, 0.008, sh);
        belt(bar, 0.045, y + 0.014 * k, -0.109, 0.045, 0.109, 0.028);
        for (const h of [-0.109, 0.109])
          hub(put, 0.045, y + 0.018 * k, h, 0.029, k, trim);
        if (id === "undertow") {
          bar(0.14, k * 0.183, -0.062, -0.03, y, -0.086, 0.019, steel);
          bar(0.14, k * 0.183, -0.062, 0.083, k * 0.06, -0.101, 0.019, steel);
        }
        if (id === "op25")
          for (const h of [-0.095, 0.095]) {
            put(0.144, y, h, 0.177, 0.036, 0.036, 0x23282d, 0, shapes.wheel);
            put(0.231, y, h, 0.075, 0.022, 0.022, dark, 0, shapes.wheel);
          }
        if (id === "spectre")
          truss(put, -0.119, y, 0.013, 0.111, 0.068, 0.079, 0.012, trim);

        put(0.056, y, 0, 0.015, 0.013, 0.21, steel);
        if (style === "fork" || style === "arm")
          bar(-0.014, y, -0.125, 0.165, y, -0.123, 0.014, dark);
      }
    });
    if (id === "daisy25")
      draw(carriage, (put, bar) => {
        for (let i = 0; i < 18; i++)
          put(
            -0.073 + 0.079 * Math.cos((i * pi) / 9),
            0.118,
            0.079 * Math.sin((i * pi) / 9),
            0.011,
            0.033,
            0.011,
            steel,
            0,
            shapes.roller,
          );
      });
    if (id === "aurelia" || id === "firefly") {
      for (const side of two)
        rod(wrist, 0.099, side * 0.14, -0.121, 0.057, 0.041, "feed", 0x36b399);
    }
    for (const k of two)
      rod(
        wrist,
        0.045,
        0,
        k * 0.109,
        0.042,
        0.23,
        k > 0 ? "gripTop" : "gripBottom",
        k > 0 ? 0x35c1ab : trim,
        true,
      );
    rod(wrist, -0.075, 0, 0.06, 0.031, 0.201, "feed", metal);
    updates.push((q) => {
      const [x, , z] = grip(q);
      carriage.position.set(x, 0, z);
      bridge.visible = !boom;
      bridge.scale.x =
        (x - ax - (style === "tilt" ? 0.053 + 0.163 * (z - 0.49) : 0)) / 0.447;
      wrist.rotation.y = q.wristAngle ?? -0.15;
    });
  } else {
    fuelRig(b, root, updates, kit, tools);
  }
  return root;
}
