// Meter-scale reconstructions of the 2025 machines. The binder photographs
// determine the architecture. Link lengths and hidden rigging are estimates.
import {
  lightningFork,
  lightningDress,
  lightningAux,
  spars,
  crossPlate,
} from "./op-hardware.mjs";
import { webPlate } from "./hardware.mjs";
import { lettering } from "./drums.mjs";
import { grip, carried } from "./teams.mjs";
import { mounts } from "./reef-cage.mjs";

const metal = 0xcdd1d7,
  steel = 0x79838e,
  ink = 0x151820,
  tire = 0x0c0d10,
  white = 0xfffdf0,
  gold = 0xe49310,
  sand = 0xdac787,
  blue = 0x0749b4,
  sky = 0x3585cf,
  green = 0x4cfe92,
  sides = [-1, 1],
  PI = Math.PI;

export function reefFlora(b, root, updates, kit, tools) {
  const { shapes, shaft } = kit;
  const { group, attach, truss, hub, belt, motor, stars } = tools;
  const rod = (p, ...a) => shaft(p, updates, ...a);
  const tag = (p, name) => {
    p.name = name;
    return p;
  };
  const lift = (q) => Math.min(1, Math.max(0, q.bargeLift ?? 0));
  // Negative rotation about local Y aims the +X release axis upward.
  const pitch = (q) => q.wristAngle ?? -0.15 - 0.76 * lift(q);
  const toolBack = (q, d) => (q.type === "algae" ? d : 0);
  const barY = (put, x, y, z, w, r, c) =>
    put(x, y, z, r * 2, w, r * 2, c, 0, shapes.roller);
  const barZ = (put, x, y, z, w, r, c) =>
    put(x, y, z, r * 2, r * 2, w, c, 0, shapes.post);
  // Stacked segmented roller, including free axle between the treads.
  function drum(
    p,
    x,
    y,
    z,
    w,
    r,
    cols,
    kind,
    axis = "y",
    sign = 1,
    fill = 0.56,
  ) {
    const wheel = attach(p, (put) => {
      const tube = axis === "y" ? barY : barZ;
      tube(put, 0, 0, 0, w, 0.008, metal);
      const step = w / cols.length;
      cols.forEach((c, i) => {
        if (!c) return;
        const d = step * (i + 0.5) - w / 2,
          Y = axis === "y" ? d : 0,
          Z = d - Y;
        tube(put, 0, Y, Z, step * fill, r, c);
        put(
          r - 0.0006,
          Y,
          Z,
          0.002,
          axis === "y" ? step * fill : 0.006,
          axis === "y" ? 0.006 : step * fill,
          c === tire ? 0x40434a : steel,
        );
        tube(put, 0, Y, Z, step * fill + 0.005, r * 0.65, ink);
      });
    });
    wheel.name = kind;
    wheel.position.set(x, y, z);
    updates.push(
      (q) =>
        (wheel.rotation[axis] =
          sign *
          (kind === "capture"
            ? 15 * (q.hang?.close || 0)
            : kind === "pickup"
              ? q.roller
              : kind === "feed"
                ? q.belt
                : kind === "common"
                  ? q.roller + q.rotor + q.belt
                  : q.rotor + q.belt)),
    );
  }
  function cog(put, x, y, z, r, c) {
    barY(put, x, y, z, 0.009, r, c);
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6;
      put(
        x + r * Math.cos(a),
        y,
        z + r * Math.sin(a),
        r * 0.19,
        0.008,
        r * 0.25,
        c,
        [0, -a, 0],
      );
      if (i % 2 === 0)
        barY(
          put,
          x + 0.68 * r * Math.cos(a),
          y,
          z + 0.68 * r * Math.sin(a),
          0.011,
          0.13 * r,
          ink,
        );
    }
    barY(put, x, y, z, 0.014, 0.32 * r, steel);
  }
  function panel(put, x, y, z, w, c) {
    put(x, y, z, w, 0.004, 0.103, c);
    for (let i = 0; i < 4; i++) {
      const a = x + ((i - 1.5) * w) / 4;
      put(
        a,
        y + Math.sign(y) * 0.003,
        z + 0.012,
        w * 0.165,
        0.003,
        0.014,
        i === 1 ? sky : steel,
      );
      put(
        a,
        y + Math.sign(y) * 0.003,
        z - 0.01,
        w * 0.125,
        0.003,
        0.006,
        0x899198,
      );
    }
  }
  // Segmented energy chain with a rolling return bend.
  function chain(parent, x, y, h, c = ink) {
    attach(parent, (put, bar) => {
      for (const s of sides) {
        put(x + s * 0.055, y, h / 2, 0.022, 0.033, h, c);
        for (let i = 0.014; i < h; i += 0.027)
          put(x + s * 0.055, y, i, 0.023, 0.035, 0.004, 0x393f47);
      }
      for (let i = 0; i < 10; i++) {
        const a = (PI * i) / 10,
          d = (PI * (i + 1)) / 10;
        bar(
          x + 0.055 * Math.cos(a),
          y,
          -0.055 * Math.sin(a),
          x + 0.055 * Math.cos(d),
          y,
          -0.055 * Math.sin(d),
          0.023,
          c,
        );
      }
    });
  }
  function pivots(put, x, y, z, s, r = 0.035, c = metal) {
    hub(put, x, y, z, r, s, c);
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      barY(
        put,
        x + 0.69 * r * Math.cos(a),
        y + s * 0.011,
        z + 0.69 * r * Math.sin(a),
        0.006,
        0.0025,
        i % 2 ? metal : tire,
      );
    }
  }
  // A raised waiting pose clears the folded intake. At a low scoring
  // position the loaded wrist keeps the collector out of its sweep.
  function transfer(q, height, clearance) {
    const [cx, , cz] = grip(q),
      d = toolBack(q, clearance),
      a = pitch(q);
    const x = cx - d * Math.cos(a),
      target = cz + d * Math.sin(a);
    const wait = !q.load && !q.placing && !q.acquire;
    // The side climber has its own linkage. Leave the empty wrist above
    // the folded front rollers while the robot pulls up to the cage.
    const folded = 1 - (q.deploy ?? 0) * (1 - lift(q));
    const z = wait ? Math.max(target, 0.49 + (height - 0.49) * folded) : target;
    const available = Math.max(0, Math.min(1, (z - height + 0.12) / 0.12));
    return { x, z, fold: folded * (wait ? 1 : 0.35 + 0.65 * available) };
  }
  const t = b.m.teamModel;
  // Interior power distribution, wire trays, strain relief and motor harnesses.
  attach(root, (put, bar) => {
    for (const s of sides) {
      const x = t.id === "spectre" ? 0.14 : -0.198,
        y = 0.269 * s;
      put(x, y, 0.194, 0.133, 0.061, 0.019, ink);
      put(x, y, 0.205, 0.122, 0.051, 0.005, steel);
      for (let i = 0; i < 5; i++) {
        const X = x + 0.021 * (i - 2),
          Y = y - 0.018 * s;
        put(X, Y, 0.214, 0.015, 0.019, 0.016, ink);
        put(X, Y, 0.223, 0.01, 0.009, 0.004, i === 2 ? 0x34e56b : 0xb59755);
        bar(
          X,
          Y,
          0.209,
          X - 0.014,
          Y - 0.032 * s,
          0.219,
          0.006,
          i % 2 ? ink : 0xa52126,
        );
        bar(
          X - 0.014,
          Y - 0.032 * s,
          0.219,
          x - 0.072,
          Y - 0.057 * s,
          0.19,
          0.006,
          ink,
        );
      }
      for (let j = 0; j < 3; j++) {
        const Y = y - 0.011 * j * s,
          C = [0x21212a, 0xb2322e, 0x282937][j];
        bar(x - 0.062, Y, 0.207, x - 0.097, Y, 0.213, 0.007, C);
        bar(x - 0.097, Y, 0.213, x - 0.103, Y - 0.096 * s, 0.228, 0.007, C);
        bar(
          x - 0.103,
          Y - 0.096 * s,
          0.228,
          x - 0.054,
          Y - 0.108 * s,
          0.183,
          0.007,
          C,
        );
      }
    }
  });
  // Lightning. Narrow trussed tower, floating clear pickup, three distinct
  // transfer roller axes, and one slotted side of the cage guide per rail.
  if (t.id === "op25") {
    // Forward is the scoring face. The straightener takes coral through the back.
    root.rotation.z = PI;
    lightningDress(root, kit, tools);
    const take = tag(group(root, 0.362, 0, 0.207), "Lightning pickup");
    const top = group(take, 0.027, 0, 0.044);
    const inner = group(root, -0.058, 0),
      carriage = group(root);
    inner.name = "Elevator stage";
    carriage.name = "Carriage";
    top.name = "Floating roller";
    const link = tag(group(carriage), "Lightning pivot arm");
    const hand = tag(group(root), "Lightning gripper");
    link.rotation.order = hand.rotation.order = "ZYX";
    link.rotation.z = hand.rotation.z = PI;
    const loop = group(root, -0.061, 0.109);
    loop.name = "Cable carrier";
    chain(loop, 0.06, 0, 0.484);
    attach(loop, (put, bar) => {
      bar(-0.01, 0, 0.484, 0.131, 0, 0.484, 0.017, ink);
      bar(0.117, 0, 0.484, 0.117, -0.06, 0.408, 0.018, ink);
    });
    attach(root, (put, bar) => {
      for (const s of sides) {
        const y = 0.174 * s;
        spars(put, -0.092, y, 0.633, false);
        put(-0.053, y, 0.575, 0.017, 0.026, 0.883, steel);
        put(-0.084, y + 0.019 * s, 0.72, 0.01, 0.006, 0.51, 0xc6b0ff);

        truss(put, -0.096, y, 0.168, 0.128, 0.164, 0.062, 0.014, metal);
        bar(
          -0.147,
          y + 0.023 * s,
          0.183,
          -0.147,
          y + 0.023 * s,
          1.01,
          0.009,
          tire,
        );
        for (const z of [0.194, 0.973])
          pivots(put, -0.084, y + s * 0.014, z, s, 0.03);
        motor(put, -0.19, 0.109 * s, 0.229, s);
        for (const a of [-0.312, -0.092])
          bar(a, y, 0.261, a, 0.338 * s, 0.264, 0.013, metal);
        bar(-0.147, y + 0.023 * s, 1.01, -0.092, y, 1.01, 0.016, metal);
        bar(-0.147, y + 0.023 * s, 0.183, -0.092, y, 0.183, 0.016, metal);
        bar(-0.092, y, 0.354, -0.023, y, 0.477, 0.02, metal);

        truss(
          put,
          0.056,
          0.272 * s,
          0.157,
          0.362,
          0.207,
          0.053,
          0.009,
          metal,
          9,
        );
        truss(
          put,
          0.09,
          0.272 * s,
          0.161,
          0.247,
          0.338,
          0.049,
          0.009,
          metal,
          6,
        );
        truss(
          put,
          0.247,
          0.272 * s,
          0.338,
          0.362,
          0.207,
          0.051,
          0.009,
          metal,
          5,
        );
        belt(bar, 0.247, 0.284 * s, 0.338, 0.362, 0.207, 0.031);
        motor(put, 0.247, 0.224 * s, 0.338, s);
        for (const [x, z] of [
          [0.247, 0.338],
          [0.362, 0.207],
        ])
          pivots(put, x, 0.28 * s, z, s);
        bar(0.362, 0.24 * s, 0.207, 0.362, 0.296 * s, 0.207, 0.015, steel);
        bar(0.05, 0.269 * s, 0.168, 0.05, 0.174 * s, 0.168, 0.024, metal);
        for (let i = 0; i < 3; i++) {
          const x = 0.291 - 0.075 * i,
            Y = (0.138 - 0.022 * i) * s;
          put(x, Y, 0.284, 0.0127, 0.0127, 0.17, metal, 0, shapes.post, "P204");
          put(x, Y, 0.364, 0.047, 0.044, 0.008, steel);
          bar(x, Y, 0.365, x - 0.058, Y * 0.92, 0.365, 0.008, metal);
        }
      }
      crossPlate(put);
      put(-0.094, 0, 0.206, 0.044, 0.36, 0.032, metal);
      bar(-0.112, 0.147, 0.952, 0.061, 0.147, 0.952, 0.016, ink);
      for (const s of sides) {
        bar(0.249, 0.148 * s, 0.34, 0.177, 0.126 * s, 0.379, 0.011, metal);
        bar(0.177, 0.126 * s, 0.379, 0.105, 0.173 * s, 0.342, 0.012, metal);
        put(0.113, 0.163 * s, 0.386, 0.037, 0.032, 0.052, ink);
        put(0.113, 0.163 * s, 0.413, 0.032, 0.026, 0.008, 0xd04727);
        bar(0.113, 0.163 * s, 0.411, 0.063, 0.138 * s, 0.403, 0.007, ink);
        bar(0.063, 0.138 * s, 0.403, -0.031, 0.146 * s, 0.242, 0.008, ink);
      }
      for (let i = -8; i <= 8; i++) {
        const a = i * 0.17;
        put(
          -0.239,
          0.071 * Math.sin(a),
          0.25 - 0.071 * Math.cos(a),
          0.275,
          0.0125,
          0.004,
          0x373e49,
          [a, 0, 0],
        );
      }
      for (const s of sides)
        for (const x of [-0.356, -0.22, -0.126]) {
          put(x, 0.071 * s, 0.225, 0.041, 0.005, 0.071, 0x353940);
          barY(put, x, 0.076 * s, 0.219, 0.012, 0.0045, ink);
        }
    }).name = "Fixed elevator and supports";
    for (const s of sides) {
      for (let i = 0; i < 3; i++)
        drum(
          root,
          0.291 - 0.075 * i,
          s * (0.138 - 0.022 * i),
          0.286,
          0.114,
          0.0381,
          [blue, blue, blue, blue],
          "feed",
          "z",
          s,
          0.89,
        );
      rod(root, 0.249, s * 0.057, 0.217, 0.034, 0.108, "feed", sky);
      rod(root, 0.117, s * 0.052, 0.246, 0.029, 0.096, "feed", ink);
    }
    const cover = attach(take, (put, bar) => {
      for (const s of sides) {
        put(
          0.135,
          s * 0.255,
          -0.085,
          0.327,
          0.00635,
          0.063,
          0xb6d7e9,
          [0, 0.567, 0],
          undefined,
          "P136-R5",
        );
        put(
          0.089,
          s * 0.122,
          0.024,
          0.178,
          0.226,
          0.004,
          0xbbdeef,
          [0, 0.13, 0],
        );
      }
    });
    cover.material = cover.material.clone();
    cover.material.opacity = 0.34;
    cover.material.transparent = true;
    cover.material.depthWrite = false;
    attach(take, (put, bar) => {
      for (const s of sides) {
        const y = 0.264 * s;
        truss(put, 0, y, 0, 0.272, -0.172, 0.055, 0.008, metal, 8);
        truss(put, 0, y, 0, 0.187, -0.037, 0.035, 0.007, metal, 6);
        belt(bar, 0, y + 0.012 * s, 0, 0.272, -0.172, 0.021);
        belt(bar, 0.187, y + 0.012 * s, -0.037, 0.272, -0.172, 0.021);
        for (const [x, z] of [
          [0, 0],
          [0.187, -0.037],
          [0.272, -0.172],
        ])
          hub(put, x, y, z, 0.022, s);
        for (let j = 0; j < 11; j++) {
          const x = 0.022 + 0.021 * j;
          put(
            x,
            y + 0.005 * s,
            -0.632 * x,
            0.006,
            0.006,
            0.006,
            steel,
            0,
            shapes.roller,
          );
        }
      }
    });
    // The 20-inch shaft folds just above the bumper. Both driven rows
    // move on the cheek plates, the floating row pivots relative to them.
    stars(take, 0.272, 0, -0.172, 0.031, 0.508, 16, ink, "y", "pickup");
    stars(take, 0.187, 0, -0.037, 0.044, 0.504, 12, 0x0d30a5, "y", "pickup");
    attach(top, (put, bar) => {
      for (const s of sides) {
        truss(put, 0, 0.246 * s, 0, 0.116, -0.012, 0.039, 0.008, metal);
        belt(bar, 0, 0.253 * s, 0, 0.116, -0.012, 0.017);
        hub(put, 0.116, 0.252 * s, -0.012, 0.023, s);
      }
      barY(put, 0.116, 0, -0.012, 0.497, 0.013, metal);
      for (let j = -3; j <= 3; j++)
        barY(put, 0.116, 0.07 * j, -0.012, 0.042, 0.016, 0xe4e6e9);
    });
    for (let i = -3; i <= 3; i++)
      for (const s of sides)
        stars(
          top,
          0.116,
          0.07 * i + 0.013 * s,
          -0.012,
          0.061,
          0.014,
          1,
          0x1338b6,
          "y",
          "pickup",
        );
    attach(inner, (put, bar) => {
      for (const s of sides) {
        spars(put, 0.04, 0.129 * s, 0.623, true);
        put(0.009, 0.137 * s, 0.553, 0.012, 0.014, 0.79, ink);
        belt(bar, 0.064, 0.113 * s, 0.17, 0.064, 0.92, 0.012);
        for (const z of [0.173, 0.923]) hub(put, 0.038, 0.15 * s, z, 0.021, s);
      }
      for (const z of [0.162, 1.091])
        put(
          0.035,
          0,
          z,
          0.27,
          0.022,
          0.048,
          metal,
          [PI / 2, 0, PI / 2],
          webPlate(9),
          z > 0.5 ? "P313" : "P314",
        );
    });
    carriage.position.x = -0.195;
    const forkPivot = group(carriage, 0.195, 0, 0);
    attach(forkPivot, (put, bar) => {
      for (const s of sides) {
        truss(put, -0.027, 0.11 * s, -0.129, -0.195, 0, 0.064, 0.007, metal);
        truss(put, -0.032, 0.109 * s, 0.053, -0.195, 0, 0.049, 0.007, metal);
        motor(put, -0.05, 0.044 * s, -0.053, s);
        truss(
          put,
          -0.036,
          0.116 * s,
          -0.129,
          -0.036,
          0.053,
          0.042,
          0.009,
          metal,
          5,
        );
        truss(
          put,
          -0.169,
          0.11 * s,
          -0.027,
          -0.169,
          0.053,
          0.033,
          0.008,
          metal,
          2,
        );
        belt(bar, -0.05, 0.103 * s, -0.053, -0.195, 0, 0.021);
        for (const x of [-0.13, -0.111, -0.092, -0.073])
          barY(put, x, 0.115 * s, (x + 0.195) * 0.32, 0.009, 0.0035, ink);
        cog(put, -0.195, 0.092 * s, 0, 0.061, metal);
        for (const z of [-0.091, 0.054])
          hub(put, -0.036, 0.119 * s, z, 0.022, s);
      }
      put(-0.082, 0, -0.083, 0.175, 0.213, 0.034, metal, 0, undefined, "P336");
      put(
        -0.195,
        0,
        0,
        0.01905,
        0.226,
        0.01905,
        steel,
        0,
        shapes.roller,
        "P338",
      );
    });
    attach(link, (put, bar) => {
      for (const s of sides) {
        const y = 0.066 * s;
        put(
          0.1285,
          y,
          0,
          0.257,
          0.0032,
          0.052,
          metal,
          0,
          webPlate(8),
          s > 0 ? "P517" : "P518",
        );
        put(
          0.127,
          0,
          s * 0.026,
          0.254,
          0.0032,
          0.132,
          metal,
          [PI / 2, 0, 0],
          webPlate(7),
          "P515",
        );
        bar(0.009, y, 0.03, 0.052, y, -0.031, 0.012, metal);
        for (let i = 0; i < 8; i++)
          barZ(put, 0.021 + 0.03 * i, y * 0.93, 0.027, 0.004, 0.0028, steel);
        belt(bar, 0.004, y + 0.012 * s, 0.003, 0.263, 0.001, 0.024);
        pivots(put, 0.003, y, 0, s, 0.045, metal);
        hub(put, 0.264, y + 0.014 * s, 0, 0.034, s);
      }
      for (const x of [0.057, 0.194, 0.269])
        barY(put, x, 0, 0, 0.152, 0.009, steel);
    });
    lightningFork(hand, updates, kit, tools);
    updates.push((q) => {
      const { z, fold } = transfer(q, 0.897, 0.268);
      take.rotation.y = q.inspector
        ? (-q.inspector.intake * PI) / 180
        : -2.182 * fold;
      top.rotation.y = q.inspector
        ? (-q.inspector.float * PI) / 180
        : q.acquire
          ? -0.24 * Math.sin(PI * Math.min(1, q.acquire.age / 0.27))
          : 0;
      // OPR25-A50. The hand and chain-driven wrist share one rigid pitch.
      const a = pitch(q);
      const height =
        q.inspector?.height ?? Math.max(0.255, z + 0.362 * Math.sin(a));
      carriage.position.set(-0.195, 0, height);
      link.rotation.y = a;
      inner.position.z = Math.min(0.84, Math.max(0, height - 0.897));
      loop.position.z = 0.472 + 0.43 * (height - 0.49);
      hand.position.set(
        -0.195 - 0.362 * Math.cos(a),
        0,
        height - 0.362 * Math.sin(a),
      );
      hand.rotation.y = a;
    });
    lightningAux(root, updates, kit, tools);
  }
  // Spectre, binder pp. 6–9. Both moving tubes nest *inside* the
  // single fixed tube under the dead axle. The cage slider runs outside it.
  if (t.id === "spectre") {
    const axle = -0.223,
      h = 0.289,
      offset = 0.095;
    const boom = tag(group(root, axle, 0, h), "Spectre shoulder");
    const stages = [boom, group(boom), group(boom)];
    const wrist = tag(group(stages[2], 0.537, 0, -offset), "Spectre wrist");
    const hand = tag(group(wrist, 0.099, 0, -0.038), "Dual-axis gripper");
    const slider = tag(group(boom), "Cage shoulder");
    const pawl = tag(group(slider), "Cage hook");
    attach(root, (put, bar) => {
      put(0.34, 0, 0.151, 0.033, 0.465, 0.031, sand);
      put(0.195, 0, 0.141, 0.168, 0.194, 0.073, ink);
      put(0.195, 0, 0.18, 0.141, 0.178, 0.012, steel);
      put(0.195, 0, 0.187, 0.12, 0.144, 0.006, ink);
      for (const s of sides) {
        const y = 0.139 * s;
        put(
          0.208,
          0.067 * s,
          0.194,
          0.018,
          0.017,
          0.013,
          s > 0 ? 0xb73030 : tire,
        );
        bar(
          0.21,
          0.067 * s,
          0.196,
          0.118,
          0.086 * s,
          0.205,
          0.009,
          s > 0 ? 0xb73030 : tire,
        );
        for (const side of [0.128, 0.145]) {
          const Y = side * s;
          truss(put, -0.322, Y, 0.133, axle, h, 0.051, 0.008, metal, 5);
          truss(put, -0.028, Y, 0.135, axle, h, 0.049, 0.008, metal, 7);
          truss(put, -0.3, Y, 0.16, -0.012, 0.155, 0.042, 0.008, steel, 9);
          bar(-0.224, Y, 0.289, -0.17, Y, 0.158, 0.009, metal);
        }
        for (let i = 0; i < 3; i++) {
          motor(put, -0.197 + 0.064 * i, 0.181 * s, 0.159, -s);
          cog(put, -0.197 + 0.064 * i, s * 0.105, 0.16, 0.029, steel);
        }
        pivots(put, axle, 0.152 * s, h, s, 0.033, metal);
        belt(bar, axle, 0.118 * s, h, -0.171, 0.164, 0.038);
        put(-0.232, 0.172 * s, 0.237, 0.013, 0.009, 0.159, green);
        for (let j = 0; j < 10; j++)
          put(
            -0.232,
            0.18 * s,
            0.17 + j * 0.015,
            0.015,
            0.005,
            0.006,
            0xadffb6,
          );
        bar(-0.23, 0.16 * s, 0.286, -0.06, 0.16 * s, 0.164, 0.008, green);
        put(-0.108, 0.181 * s, 0.214, 0.044, 0.024, 0.035, ink);
        put(
          -0.106,
          0.196 * s,
          0.219,
          0.032,
          0.013,
          0.031,
          0xff9d2d,
          0,
          shapes.roller,
        );
        // Fore and aft machine-vision pairs attached to the A frames.
        for (const k of sides) {
          const x = axle + k * 0.064,
            Y = s * 0.184;
          bar(axle, y, 0.29, x, Y, 0.252, 0.013, metal);
          put(x, Y, 0.251, 0.044, 0.055, 0.042, ink, [0, -k * 0.28, 0]);
          put(
            x + 0.025 * k,
            Y,
            0.26,
            0.012,
            0.037,
            0.037,
            steel,
            [0, -k * 0.28, 0],
            shapes.wheel,
          );
          put(
            x + 0.032 * k,
            Y,
            0.262,
            0.011,
            0.027,
            0.027,
            tire,
            [0, -k * 0.28, 0],
            shapes.wheel,
          );
          put(
            x + 0.039 * k,
            Y,
            0.264,
            0.006,
            0.015,
            0.015,
            0x294257,
            [0, -k * 0.28, 0],
            shapes.wheel,
          );
        }
        put(0.009, 0.258 * s, 0.221, 0.571, 0.146, 0.007, ink);
        put(0.004, 0.328 * s, 0.223, 0.549, 0.009, 0.007, metal);
        put(0.008, 0.24 * s, 0.226, 0.527, 0.004, 0.003, steel);
        for (let i = 0; i < 6; i++) {
          const X = -0.198 + i * 0.083;
          put(X, 0.277 * s, 0.226, 0.071, 0.043, 0.004, steel);
          put(X, 0.277 * s, 0.229, 0.064, 0.035, 0.003, tire);
          put(X, 0.257 * s, 0.23, 0.018, 0.004, 0.003, white);
          put(
            X,
            0.306 * s,
            0.226,
            0.047,
            0.007,
            0.005,
            i === 3 ? 0xdb425d : white,
          );
          put(X, 0.213 * s, 0.226, 0.033, 0.007, 0.004, white);
          put(X + 0.019, 0.2 * s, 0.226, 0.046, 0.005, 0.003, steel);
        }
      }
      barY(put, axle, 0, h, 0.326, 0.031, steel);
    });
    attach(boom, (put, bar) => {
      barY(put, 0, 0, 0, 0.194, 0.039, ink);
      cog(put, 0, -0.083, 0, 0.072, metal);
      for (const s of sides) {
        const y = 0.057 * s;
        truss(put, -0.03, y, 0.018, 0.025, -offset, 0.065, 0.01, metal, 4);
        bar(0.028, y, 0.017, 0.077, y, -offset, 0.012, metal);
        barY(put, 0, y, 0, 0.015, 0.044, steel);
        barY(put, 0, 0.073 * s, 0, 0.017, 0.029, tire);
        if (s > 0) cog(put, 0, 0.083, 0, 0.046, sand);
        for (const [x, z] of [
          [-0.016, -0.055],
          [0.042, -0.11],
        ]) {
          cog(put, x, y, z, 0.031, steel);
          barY(put, x, y + s * 0.006, z, 0.012, 0.017, metal);
        }
      }
      belt(bar, 0, 0.006, 0, 0.023, -0.123, 0.024, ink);
      put(0.27, 0, -0.043, 0.427, 0.033, 0.021, ink);
      put(0.27, 0.024, -0.043, 0.419, 0.004, 0.008, sand);
    });
    for (let i = 0; i < 3; i++) {
      const w = [0.078, 0.0603, 0.0476][i],
        y = w / 2,
        L = 0.537 - i * 0.008;
      attach(stages[i], (put, bar) => {
        for (const s of sides) {
          for (const j of sides)
            truss(
              put,
              0.005,
              s * y,
              -offset + j * 0.23 * w,
              L,
              -offset + j * 0.23 * w,
              0.47 * w,
              0.0045,
              i ? steel : metal,
              23,
            );
          put(L / 2, s * y, -offset, L, 0.006, 0.007, metal);
          put(L / 2, 0, -offset + s * y, L, w, 0.005, i ? metal : steel);
          if (!i)
            belt(
              bar,
              0.019,
              s * (y + 0.006),
              -offset,
              L - 0.012,
              -offset,
              y + 0.008,
              sand,
            );
          put(
            L - 0.007,
            s * (y + 0.003),
            -offset,
            0.034,
            0.011,
            w + 0.007,
            metal,
          );
          for (const j of sides)
            hub(
              put,
              L - 0.007,
              s * (y + 0.006),
              -offset + j * w * 0.36,
              0.012,
              s,
            );
        }
        if (i === 2) {
          put(0.524, 0, -offset, 0.04, 0.056, 0.051, metal);
          for (const s of sides) hub(put, 0.537, s * 0.032, -offset, 0.027, s);
        }
      });
    }
    // Wrist roller spacing and shaft layout from the final intake CAD.
    attach(hand, (put, bar) => {
      for (const s of sides) {
        const y = 0.165 * s;
        truss(put, -0.099, y, 0.038, 0.047, 0.088, 0.037, 0.008, metal);
        truss(put, -0.099, y, 0.038, 0.051, -0.068, 0.041, 0.009, metal);
        truss(put, -0.099, y, 0.038, -0.088, -0.067, 0.027, 0.008, steel);
        bar(-0.088, y, -0.067, 0.051, y, -0.068, 0.011, metal);
        bar(-0.063, y, 0.013, 0.047, y, 0.088, 0.012, metal);
        bar(-0.099, 0.032 * s, 0.038, -0.099, y, 0.038, 0.018, steel);

        belt(bar, 0.047, y - 0.035 * s, 0.088, -0.062, 0.008, 0.016);
        for (const [x, z] of [
          [-0.099, 0.038],
          [0.047, 0.088],
          [0.051, -0.068],
          [-0.061, 0.007],
        ])
          hub(put, x, y + 0.012 * s, z, 0.019, s);
        barZ(put, -0.056, 0.102 * s, 0.065, 0.071, 0.024, ink);
        barZ(put, -0.056, 0.102 * s, 0.097, 0.007, 0.025, steel);
        barZ(put, -0.056, 0.102 * s, 0.105, 0.01, 0.019, ink);
        for (const z of [0.001, -0.015]) {
          barZ(put, -0.045, 0.105 * s, z, 0.012, 0.033, sand);
          barZ(put, -0.045, 0.105 * s, z + 0.006, 0.011, 0.02, ink);
        }
        barZ(put, -0.045, 0.105 * s, -0.048, 0.103, 0.008, metal);
        put(-0.029, 0.107 * s, -0.059, 0.122, 0.113, 0.006, steel);
        put(-0.006, 0.052 * s, -0.052, 0.042, 0.023, 0.009, ink);
        put(0.016, 0.052 * s, -0.05, 0.003, 0.014, 0.005, green);
        cog(put, -0.052, s * 0.074, 0.008, 0.025, sand);
        belt(bar, -0.109, s * 0.033, 0.043, -0.04, 0.022, 0.023, sand);
      }
      motor(put, -0.062, 0, 0.05, 1);
      barY(put, -0.049, 0, 0.006, 0.333, 0.009, steel);
    });
    drum(
      hand,
      0.051,
      0,
      -0.068,
      0.321,
      0.029,
      Array(8).fill(tire),
      "common",
      "y",
      1,
      0.4,
    );
    drum(
      hand,
      0.047,
      0,
      0.088,
      0.321,
      0.031,
      [tire, tire, tire, tire, 0, 0, 0, tire, tire, tire, tire],
      "common",
      "y",
      -1,
      0.5,
    );
    for (const s of sides)
      drum(
        hand,
        -0.045,
        0.105 * s,
        -0.088,
        0.039,
        0.052,
        [0x143788],
        "feed",
        "z",
        s,
        0.84,
      );
    // Paired one-way latches and compliant wheels ride the fixed section.
    attach(slider, (put, bar) => {
      for (const s of sides) {
        const y = 0.068 * s;
        truss(put, -0.064, y, -0.253, 0.054, -0.095, 0.031, 0.009, metal, 5);
        bar(0.061, y, -0.253, -0.067, y, -0.095, 0.015, metal);
        bar(0.061, y, -0.253, -0.064, y, -0.253, 0.021, ink);
        truss(put, -0.063, y, -0.142, -0.067, -0.011, 0.05, 0.008, metal, 4);
        truss(put, 0.064, y, -0.14, 0.013, -0.02, 0.054, 0.009, metal, 4);
        truss(put, 0.061, y, -0.135, -0.07, -0.135, 0.038, 0.009, metal, 4);
        bar(0.057, y, -0.108, -0.078, y, -0.037, 0.012, metal);
        for (const x of [-0.052, 0.052]) hub(put, x, y, -0.113, 0.017, s);
        bar(0.032, y, -0.053, -0.028, y, -0.006, 0.015, metal);
        barZ(put, -0.015, 0.066 * s, -0.004, 0.01, 0.041, metal);
        barZ(put, -0.014, 0.066 * s, 0.003, 0.007, 0.015, ink);
        barZ(put, 0.039, 0.068 * s, -0.051, 0.067, 0.023, tire);
      }
      barY(put, -0.056, 0, -0.047, 0.159, 0.009, ink);
      put(-0.017, 0, -0.032, 0.118, 0.135, 0.011, metal);
    });
    for (const s of sides)
      drum(
        slider,
        -0.015,
        0.066 * s,
        -0.016,
        0.031,
        0.046,
        [tire],
        "capture",
        "z",
        s,
        0.84,
      );
    attach(pawl, (put, bar) => {
      for (const s of sides) {
        bar(-0.058, 0.066 * s, 0.012, -0.012, 0.021 * s, 0.012, 0.013, metal);
        bar(-0.012, 0.021 * s, 0.012, 0.023, 0.042 * s, 0.012, 0.013, metal);
      }
    });
    updates.push((q) => {
      const [x, , z] = grip(q),
        d = (q.deploy ?? 0) * (1 - lift(q));
      const a = pitch(q) * (1 - d) + 0.085 * d;
      const [X, , Z] = q.acquire
        ? carried(q)
        : [x + (0.536 - x) * d, 0, z + (0.121 - z) * d];
      const rear = toolBack(q, 0.236) * (1 - d);
      const dx = X - (0.099 + rear) * Math.cos(a) + 0.038 * Math.sin(a) - axle;
      const dz = Z + (0.099 + rear) * Math.sin(a) + 0.038 * Math.cos(a) - h;
      const len = Math.sqrt(
        Math.max(0.01, dx * dx + dz * dz - offset * offset),
      );
      const normal = Math.atan2(dz, dx) + Math.atan2(offset, len);
      const r = q.hang?.reach || 0;
      // Rear pickup while raised, then the carriage returns to the pivot.
      const track = q.hang?.slide ?? 0.161,
        angle = normal + ((q.hang?.shoulder ?? normal) - normal) * r;
      boom.rotation.y = -angle;
      slider.position.set(0.161 + (track - 0.161) * r, 0, 0.252);
      pawl.rotation.y = -(q.hang?.close || 0) * 0.61;
      // Nest both tubes at the shoulder before the pull. Fold the tool
      // back above the front bumper as the boom swings down.
      const travel = (len - 0.537) * (1 - r);
      stages[1].position.x = travel * 0.5;
      stages[2].position.x = travel;
      wrist.rotation.y =
        (a + angle) * (1 - r) + (0.06 - 2.18 * (q.hang?.lift || 0)) * r;
    });
  }
  // Aurelia. Coaxial independent collect arms, four blue frames nested in
  // depth, an exposed bevel pair and a twin vertical-axis differential tool.
  if (t.id === "aurelia") {
    const base = tag(group(root, -0.053, 0, 0.198), "Tilting elevator");
    const frames = [base, group(base), group(base), group(base)],
      carriage = group(base);
    const hand = tag(group(root), "Differential wrist");
    const coral = tag(group(root, 0.251, 0, 0.265), "Coral intake"),
      algae = tag(group(root, 0.251, 0, 0.265), "Algae intake");
    attach(root, (put, bar) => {
      for (const s of sides) {
        const y = s * 0.306;
        truss(put, -0.266, y, 0.165, 0.273, 0.171, 0.045, 0.027, blue, 16);
        truss(put, 0.112, y, 0.154, 0.251, 0.265, 0.074, 0.012, ink);
        hub(put, 0.251, y, 0.265, 0.04, s, blue);
        cog(put, -0.053, s * 0.192, 0.198, 0.081, ink);
        motor(put, -0.193, s * 0.115, 0.218, s);
        belt(bar, -0.193, 0.192 * s, 0.218, -0.055, 0.201, 0.037);
        bar(-0.203, s * 0.189, 0.177, -0.053, s * 0.166, 0.198, 0.021, metal);
      }
      barY(put, -0.053, 0, 0.198, 0.371, 0.028, ink);
      for (const s of sides) {
        truss(put, -0.054, 0.178 * s, 0.147, 0.014, 0.232, 0.045, 0.023, blue);
        put(0.174, 0.28 * s, 0.217, 0.122, 0.044, 0.015, blue);
        put(0.172, 0.28 * s, 0.226, 0.084, 0.029, 0.005, 0x5787de);
        belt(bar, 0.034, 0.198 * s, 0.198, -0.196, 0.228, 0.024);
        cog(put, -0.139, 0.192 * s, 0.205, 0.035, steel);
      }
      put(0.151, 0, 0.221, 0.095, 0.328, 0.009, ink);
      put(0.181, 0, 0.245, 0.009, 0.32, 0.054, ink, [0, 0.59, 0]);
      lettering(
        (x, y, z, X, Y, Z, w, c) =>
          bar(
            0.188 + (z - 0.245) * 0.55,
            y,
            z,
            0.188 + (Z - 0.245) * 0.55,
            Y,
            Z,
            w,
            c,
          ),
        "WEBELIEVE",
        0,
        0.245,
        0.228,
        0.028,
        white,
        0,
        0,
        0.005,
      );
    });
    attach(coral, (put, bar) => {
      for (const s of sides) {
        const y = 0.272 * s;
        bar(0.29, y, -0.144, 0.357, y, -0.22, 0.031, ink);
        hub(put, 0.364, y + 0.009 * s, -0.189, 0.028, s);
      }
      put(0.299, 0, -0.216, 0.033, 0.537, 0.018, ink);
      barY(put, 0.231, 0, -0.12, 0.543, 0.008, steel);
    });
    drum(
      coral,
      0.364,
      0,
      -0.189,
      0.52,
      0.044,
      Array(13).fill(0xabb0b6),
      "pickup",
      "y",
      1,
      0.42,
    );
    attach(algae, (put, bar) => {
      for (const s of sides) {
        const y = 0.243 * s;
        put(0.141, y, 0, 0.295, 0.026, 0.041, ink);
        hub(put, 0.295, y, 0, 0.025, s, ink);
        belt(bar, 0, y + 0.016 * s, 0, 0.295, 0, 0.017);
      }
    });
    rod(algae, 0.295, 0, 0, 0.031, 0.46, "pickup", ink);
    frames.forEach((p, i) =>
      attach(p, (put, bar) => {
        const c = i === 3 ? ink : blue;
        for (const s of sides) {
          const y = s * 0.155;
          truss(put, 0, y, 0, 0, 0.476, 0.046, 0.021, c, 16);
          for (let k = 0; k < 12; k++)
            barY(
              put,
              -0.013,
              y + 0.012 * s,
              0.062 + 0.032 * k,
              0.005,
              0.0035,
              ink,
            );
          bar(0.029, y, 0.121, 0.029, y, 0.356, 0.006, steel);
          put(0.023, y, 0.24, 0.008, 0.027, 0.448, c);
          put(-0.026, y, 0.235, 0.006, 0.024, 0.464, tire);
          for (const z of [0.019, 0.455]) {
            put(0.019, y, z, 0.079, 0.031, 0.032, ink);
            hub(put, 0.021, y + 0.017 * s, z, 0.016, s, steel);
          }
          belt(bar, 0.019, 0.129 * s, 0.013, 0.019, 0.464, 0.009, ink);
        }
        for (const z of [0.007, 0.466]) {
          put(0, 0, z, 0.041, 0.31, 0.021, c);
          for (let j = -4; j <= 4; j++)
            put(0.021, 0.032 * j, z, 0.002, 0.008, 0.008, ink);
        }
        if (i === 3)
          for (let j = 0; j < 3; j++)
            motor(
              put,
              0,
              0.051 * (j % 2 ? 1 : -1),
              0.064 + 0.092 * j,
              j % 2 ? -1 : 1,
            );
      }),
    );
    for (const i of [1, 3]) {
      const y = i === 1 ? 0.188 : -0.184;
      chain(frames[i], -0.066, y, 0.285);
      attach(frames[i], (put, bar) => {
        bar(-0.121, y, 0.285, -0.011, y, 0.285, 0.017, ink);
        bar(-0.011, y, 0.285, 0.005, y * 0.81, 0.285, 0.016, ink);
      });
    }
    attach(carriage, (put, bar) => {
      for (const s of sides) {
        truss(put, 0, s * 0.118, -0.084, 0.157, 0.011, 0.079, 0.018, ink);
        truss(put, 0.001, s * 0.118, 0.044, 0.157, 0.011, 0.047, 0.013, ink);
        bar(0.15, s * 0.119, 0.01, 0.15, 0.038 * s, 0.01, 0.037, ink);
        cog(put, 0.144, 0.097 * s, 0.011, 0.047, steel);
        cog(put, 0.116, 0.067 * s, -0.021, 0.03, sand);
        motor(put, 0.055, 0.056 * s, -0.052, s);
      }
      barY(put, 0.136, 0, 0, 0.166, 0.021, steel);
    });
    attach(hand, (put, bar) => {
      put(-0.096, 0, 0, 0.111, 0.183, 0.064, ink);
      barZ(put, -0.114, 0, 0.042, 0.031, 0.065, ink);
      barZ(put, -0.114, 0, 0.061, 0.013, 0.061, steel);
      barZ(put, -0.114, 0, 0.071, 0.012, 0.033, ink);
      barY(put, -0.088, 0, 0.061, 0.183, 0.009, metal);
      for (const s of sides) {
        cog(put, -0.077, s * 0.024, 0.054, 0.024, ink);
        barY(put, -0.058, s * 0.045, 0.057, 0.014, 0.022, ink);
        barY(put, -0.058, s * 0.054, 0.057, 0.007, 0.014, metal);
      }
      for (const s of sides) {
        for (const z of [-0.039, 0.039]) {
          put(-0.021, s * 0.079, z, 0.197, 0.056, 0.015, ink);
          barZ(put, 0.049, s * 0.079, z, 0.019, 0.045, ink);
        }
        barZ(put, 0.049, s * 0.079, 0, 0.171, 0.009, metal);
        barZ(put, -0.077, s * 0.067, 0.053, 0.017, 0.036, steel);
        barZ(put, -0.077, s * 0.067, 0.064, 0.009, 0.028, ink);
        barZ(put, -0.077, s * 0.067, 0.07, 0.009, 0.01, metal);
        barZ(put, 0.049, s * 0.079, 0.049, 0.01, 0.021, steel);
        for (let i = 0; i < 6; i++) {
          const a = (i * PI) / 3;
          barZ(
            put,
            0.049 + 0.033 * Math.cos(a),
            s * 0.079 + 0.033 * Math.sin(a),
            0.053,
            0.009,
            0.005,
            tire,
          );
        }
        barY(put, -0.133, s * 0.107, 0, 0.011, 0.051, ink);
      }
    });
    for (const s of sides)
      drum(
        hand,
        0.049,
        s * 0.079,
        0,
        0.151,
        0.044,
        [tire, 0, tire],
        "grip",
        "z",
        s,
        0.75,
      );
    updates.push((q) => {
      const { x, z, fold } = transfer(q, 0.842, 0.255);
      coral.rotation.y = -1.87 * fold;
      const brace = q.hang?.reach || 0;
      // The bracing stroke starts at the folded stop. Only the algae
      // collector moves, leaving the coral roller inside the bumper.
      const collecting =
        -1.32 * fold + (q.type === "algae" ? 0.22 : -0.21) * (1 - fold);
      algae.rotation.y = collecting * (1 - brace) + (-1.32 + 0.3) * brace;
      // Solve tilt and slide together so the tool follows the carried piece.
      const dx = x + 0.053 - 0.133 * Math.cos(pitch(q)),
        h = z + 0.133 * Math.sin(pitch(q)) - 0.198;
      const L = Math.sqrt(Math.max(0.014, dx * dx + h * h - 0.307 ** 2));
      base.rotation.y = Math.atan2(dx, h) - Math.atan2(0.307, L);
      for (let i = 1; i <= 3; i++)
        frames[i].position.set(i * 0.052, 0, (i * Math.max(0, L - 0.358)) / 3);
      carriage.position.set(0.156, 0, L);
      hand.position.set(x, 0, z);
      hand.rotation.y = pitch(q);
    });
    capture("hoop");
  }
  // Firefly. The gold single moving frame carries a separate double-faced
  // pivot. A narrow sideways belt redirects the piece behind the wide axle.
  if (t.id === "firefly") {
    const intake = tag(group(root, 0.249, 0, 0.294), "Firefly collector");
    const frame = tag(group(root), "Counterbalanced carriage");
    const yoke = group(root),
      hand = tag(group(root), "Two-sided wrist");
    attach(root, (put, bar) => {
      for (const s of sides) {
        const y = 0.208 * s;
        truss(put, -0.34, 0.313 * s, 0.149, 0.331, 0.15, 0.04, 0.025, gold, 18);
        put(-0.099, y, 0.635, 0.048, 0.041, 0.986, gold);
        put(-0.081, y + s * 0.022, 0.637, 0.009, 0.006, 0.975, white);
        put(-0.067, y, 0.633, 0.018, 0.042, 0.973, ink);
        for (let i = 0; i < 26; i++)
          barY(
            put,
            -0.107,
            y + 0.022 * s,
            0.181 + 0.036 * i,
            0.005,
            0.003,
            ink,
          );
        truss(put, -0.313, y, 0.148, -0.109, 0.319, 0.052, 0.019, white);
        truss(put, -0.103, y, 0.156, 0.137, 0.152, 0.047, 0.018, gold);
        belt(bar, -0.099, y + 0.032 * s, 0.182, -0.099, 1.098, 0.031);
        for (const z of [0.198, 1.099])
          pivots(put, -0.099, y + 0.025 * s, z, s, 0.042, gold);
        bar(-0.111, 0.181 * s, 0.188, -0.108, 0.039 * s, 1.082, 0.004, white);
        motor(put, -0.196, 0.116 * s, 0.207, s);
        truss(put, 0.133, 0.296 * s, 0.156, 0.249, 0.294, 0.068, 0.011, white);
        cog(put, 0.249, 0.287 * s, 0.294, 0.039, gold);
        motor(put, 0.209, 0.218 * s, 0.237, s);
      }
      barY(put, -0.099, 0, 1.099, 0.419, 0.027, ink);
      for (let j = -3; j < 4; j++)
        barY(put, -0.099, j * 0.053, 1.099, 0.027, 0.03, gold);
      barY(put, -0.099, 0, 0.198, 0.425, 0.03, metal);
      put(-0.085, 0, 1.136, 0.048, 0.463, 0.031, gold);
      for (const s of sides) {
        bar(-0.118, 0.201 * s, 0.192, -0.118, 0.201 * s, 1.093, 0.012, white);
        for (let j = 0; j < 18; j++)
          put(
            -0.057,
            0.213 * s,
            0.227 + 0.046 * j,
            0.005,
            0.024,
            0.012,
            j % 2 ? gold : 0xffedaf,
          );
        put(-0.094, 0.172 * s, 1.103, 0.088, 0.045, 0.029, ink, [0, -0.48, 0]);
        put(-0.14, 0.172 * s, 1.081, 0.018, 0.032, 0.024, steel, [0, -0.48, 0]);
        bar(-0.108, 0.214 * s, 0.298, -0.221, 0.166 * s, 0.193, 0.023, gold);
      }
      put(-0.057, 0, 1.136, 0.012, 0.249, 0.027, white);
      lettering(
        bar,
        "ROBONAUTS",
        0,
        1.136,
        0.221,
        0.021,
        gold,
        -0.049,
        0,
        0.0037,
      );
      // Transverse belt and guide fences.
      for (const s of sides) {
        const y = 0.164 * s;
        put(0.237, y, 0.263, 0.123, 0.239, 0.011, tire);
        put(0.237, y, 0.203, 0.13, 0.239, 0.011, ink);
        put(0.171, y, 0.233, 0.009, 0.249, 0.051, gold);
        for (const d of [-1, 1])
          put(
            0.237,
            y + 0.119 * d,
            0.235,
            0.151,
            0.042,
            0.042,
            steel,
            0,
            shapes.wheel,
          );

        bar(0.31, y * 1.5, 0.284, 0.148, y * 0.6, 0.361, 0.026, white);
      }
    });
    // Wrap each rotating axle in its own axis transform.
    for (const s of sides) {
      const pulley = group(root, 0.236, 0.044 * s, 0.235);
      pulley.rotation.z = -PI / 2;
      drum(
        pulley,
        0,
        0,
        0,
        0.137,
        0.024,
        [gold, ink, ink, gold],
        "feed",
        "y",
        s,
        0.87,
      );
    }
    attach(frame, (put, bar) => {
      for (const s of sides) {
        const y = 0.169 * s;
        put(-0.041, y, 0.64, 0.039, 0.033, 0.894, gold);
        put(-0.017, y, 0.64, 0.012, 0.027, 0.879, ink);
        for (const z of [0.208, 1.069]) {
          truss(put, -0.098, y, z, -0.018, z, 0.054, 0.011, white, 3);
          hub(put, -0.067, y + 0.012 * s, z, 0.021, s, steel);
        }
        belt(bar, -0.017, 0.147 * s, 0.218, -0.017, 1.058, 0.014);
        bar(-0.034, y, 0.278, -0.034, 0.071 * s, 0.208, 0.019, white);
      }
      put(-0.041, 0, 0.199, 0.039, 0.353, 0.033, gold);
      put(-0.041, 0, 1.086, 0.039, 0.353, 0.028, gold);
    });
    attach(intake, (put, bar) => {
      for (const s of sides) {
        const y = 0.265 * s;
        truss(put, 0, y, 0, 0.243, -0.066, 0.067, 0.012, gold);
        truss(put, 0.206, y, -0.056, 0.348, -0.206, 0.073, 0.015, white);
        truss(put, 0.224, y, -0.054, 0.353, -0.085, 0.053, 0.012, white, 4);
        bar(0.353, y, -0.085, 0.348, y, -0.206, 0.024, white);
        bar(0.295, y, -0.075, 0.348, y, -0.011, 0.024, white);
        for (let i = 0; i < 6; i++)
          bar(
            0.352 + 0.065 * Math.sin(i * 0.32),
            y,
            -0.076 + 0.064 * Math.cos(i * 0.32),
            0.352 + 0.065 * Math.sin((i + 1) * 0.32),
            y,
            -0.076 + 0.064 * Math.cos((i + 1) * 0.32),
            0.019,
            white,
          );
        belt(bar, 0, y + 0.011 * s, 0, 0.226, -0.061, 0.024, ink);
        for (const [x, z] of [
          [0.226, -0.061],
          [0.352, -0.085],
          [0.348, -0.206],
          [0.348, -0.145],
        ])
          hub(put, x, y + 0.009 * s, z, 0.022, s, white);
        put(0.138, 0.164 * s, -0.013, 0.245, 0.124, 0.011, ink, [0, 0.19, 0]);
        for (const k of sides)
          bar(
            0.018,
            0.164 * s + 0.061 * k,
            0.016,
            0.263,
            0.164 * s + 0.061 * k,
            -0.034,
            0.011,
            white,
          );
      }
      put(0.104, 0, 0.013, 0.164, 0.16, 0.025, gold, [0, 0.19, 0]);
    });
    for (const z of [-0.206, -0.145])
      rod(intake, 0.348, 0, z, 0.031, 0.512, "pickup", white);
    rod(intake, 0.352, 0, -0.085, 0.015, 0.506, "feed", white);
    drum(intake, 0.352, 0, -0.085, 0.146, 0.026, [metal, 0, metal], "feed");
    attach(yoke, (put, bar) => {
      for (const s of sides) {
        truss(
          put,
          -0.041,
          0.136 * s,
          -0.131,
          -0.041,
          0.072,
          0.092,
          0.019,
          white,
        );
        truss(put, -0.041, 0.136 * s, -0.122, 0.182, 0.009, 0.051, 0.014, gold);
        truss(put, -0.041, 0.136 * s, 0.037, 0.182, 0.009, 0.045, 0.017, gold);
        cog(put, 0.174, 0.147 * s, 0.009, 0.049, gold);
        motor(put, 0.044, 0.069 * s, -0.013, s);
      }
      put(-0.042, 0, 0.019, 0.054, 0.278, 0.041, white);
    });
    attach(hand, (put, bar) => {
      for (const s of sides) {
        const y = s * 0.126;
        truss(put, -0.146, y, 0.023, -0.017, -0.096, 0.061, 0.016, gold);

        hub(put, -0.097, y + 0.015 * s, 0, 0.035, s, gold);
        hub(put, 0.059, y + 0.014 * s, -0.118, 0.034, s, white);

        bar(0.059, y, -0.117, 0.067, y, -0.181, 0.022, white);
        bar(0.048, y, 0.185, 0.096, y, 0.172, 0.024, white);
        bar(-0.054, y, 0.094, 0.044, y, 0.073, 0.017, white);
        bar(-0.049, y, 0.103, 0.036, y, 0.147, 0.019, white);
        hub(put, 0.044, y + 0.009 * s, 0.073, 0.022, s, white);
        hub(put, 0.067, y + 0.01 * s, -0.177, 0.019, s, white);
      }
      barY(put, 0.051, 0, 0.184, 0.255, 0.013, ink);
      for (const y of [-0.099, 0.099])
        bar(0.046, y, 0.185, -0.041, y, 0.113, 0.013, white);
      for (let j = 0; j < 13; j++) {
        const a = -0.99 + j * 0.178;
        put(
          0.078 - 0.132 * Math.cos(a),
          0,
          0.039 + 0.148 * Math.sin(a),
          0.009,
          0.128,
          0.03,
          0x9e1a1c,
          [0, a, 0],
        );
      }
    });
    const sheaves = group(hand, 0.059, 0, -0.118);
    attach(sheaves, (put, bar) => {
      for (const y of [-0.096, 0, 0.096]) {
        for (const s of sides) {
          barY(put, 0, y + 0.01 * s, 0, 0.007, 0.043, white);
          barY(put, 0, y + 0.015 * s, 0, 0.006, 0.03, steel);
          for (let j = 0; j < 5; j++) {
            const a = (j * 2 * PI) / 5;
            bar(
              0,
              y + 0.019 * s,
              0,
              0.039 * Math.cos(a),
              y + 0.019 * s,
              0.039 * Math.sin(a),
              0.006,
              white,
            );
          }
          barY(put, 0, y + 0.021 * s, 0, 0.011, 0.009, gold);
        }
      }
    });
    drum(
      hand,
      0.059,
      0,
      -0.118,
      0.24,
      0.046,
      [white, 0, white, 0, white],
      "grip",
      "y",
      1,
      0.36,
    );
    rod(hand, 0.067, 0, -0.177, 0.023, 0.207, "gripTop", ink);
    rod(hand, 0.044, 0, 0.073, 0.024, 0.187, "gripBottom", ink);
    updates.push((q) => {
      const { x, z, fold } = transfer(q, 0.951, 0.232);
      sheaves.rotation.y = q.rotor + q.belt;
      frame.position.z = Math.max(0, z - 0.913);
      intake.rotation.y = -1.76 * fold;
      const wristX = x - 0.097 * Math.cos(pitch(q)),
        wristZ = z + 0.097 * Math.sin(pitch(q));
      yoke.scale.x = (wristX + 0.041) / 0.215;
      yoke.position.set(-0.041 + 0.041 * yoke.scale.x, 0, wristZ - 0.009);
      hand.position.set(x, 0, z);
      hand.rotation.y = pitch(q);
    });
    capture("magnet");
  }
  // Separate cage interfaces. Each tracks the common simulation's contact
  // target through approach, close and lift. Their linkage paths are inferred.
  function capture(kind) {
    const p = mounts[t.id],
      x = -p.offset,
      y = p.pivot,
      z = p.height;
    const head = tag(group(root), "Cage hook"),
      latch = group(head);
    const prongs = kind === "prongs",
      hoop = kind === "hoop";
    const finish = hoop ? ink : prongs ? metal : white;
    const support = tag(group(root, x, y, z), "Cage shoulder");
    const w = prongs ? 0.066 : hoop ? 0.045 : 0.088;
    attach(support, (put, bar) => {
      for (const s of sides)
        truss(put, 0, w * s, 0, 1, 0, 0.034, 0.009, finish, 11);
      if (!prongs) put(0.5, 0, 0, 1, 0.038, 0.022, hoop ? blue : gold);
    });
    attach(head, (put, bar) => {
      if (prongs) {
        for (const i of sides) {
          const h = i * 0.07;
          bar(-0.063, 0, h, 0.106, 0, h, 0.027, ink);
          bar(0.106, 0, h, 0.162, 0, h - 0.026 * i, 0.019, ink);
          truss(put, -0.072, 0, 0, -0.008, h, 0.031, 0.018, metal, 3);
        }
        truss(put, -0.062, 0, -0.11, -0.062, 0.11, 0.039, 0.022, metal);
        hub(put, -0.063, -0.026, 0, 0.036, -1);
      } else if (hoop) {
        for (let i = 0; i < 20; i++) {
          const a = (i * PI) / 10,
            d = a + PI / 10;
          bar(
            0.009 + 0.121 * Math.cos(a),
            0,
            0.041 + 0.156 * Math.sin(a),
            0.009 + 0.121 * Math.cos(d),
            0,
            0.041 + 0.156 * Math.sin(d),
            0.014,
            steel,
          );
        }
        for (const s of sides) {
          bar(-0.013, 0, -0.095, 0.053 * s, 0, 0.037, 0.014, steel);
          bar(0.053 * s, 0, 0.037, 0.101 * s, 0, -0.037, 0.013, steel);
        }
        cog(put, -0.039, 0.016, -0.094, 0.049, sand);
        motor(put, -0.033, -0.044, -0.092, 1);
      } else {
        for (const s of sides) {
          truss(
            put,
            -0.104,
            w * s,
            -0.066,
            -0.075,
            0.055,
            0.054,
            0.014,
            finish,
          );
          truss(put, -0.075, w * s, 0.055, 0.041, -0.011, 0.039, 0.014, finish);
          bar(-0.098, w * s, -0.066, 0.059, w * s, -0.036, 0.014, finish);
          barZ(put, 0.047, w * s, 0.018, 0.021, 0.047, gold);
          barZ(put, 0.047, w * s, 0.031, 0.012, 0.02, steel);
          barZ(put, 0.047, w * s, 0.039, 0.006, 0.012, ink);
          bar(-0.035, w * s, 0.017, 0.047, w * s, 0.018, 0.014, gold);
          barZ(put, 0.047, w * s, -0.031, 0.095, 0.011, metal);
          barZ(put, -0.023, w * s, -0.005, 0.093, 0.028, ink);
        }
        barY(put, -0.096, 0, -0.056, 2 * w, 0.011, steel);
        barY(put, -0.097, 0, 0.027, 2 * w, 0.013, metal);
        put(-0.066, 0, 0.071, 0.067, 2 * w, 0.022, gold);
      }
    });
    if (!prongs && !hoop)
      for (const s of sides)
        drum(
          head,
          0.047,
          w * s,
          -0.036,
          0.043,
          0.056,
          [white],
          "capture",
          "z",
          s,
          0.88,
        );
    attach(latch, (put, bar) => {
      for (const s of sides)
        bar(
          -0.023,
          w * s,
          0.029,
          0.054,
          w * 0.57 * s,
          0.044,
          0.012,
          prongs ? ink : finish,
        );
    });
    const a = Math.atan2(p.z - z, p.reach - y);
    support.scale.x = p.length;
    updates.push((q) => {
      const r = q.hang?.reach || 0;
      const angle = 1.51 * (1 - r) + a * r + (q.hang?.swing || 0);
      head.position.set(
        x,
        y + p.length * Math.cos(angle),
        z + p.length * Math.sin(angle),
      );
      head.rotation.set(
        0,
        (hoop ? 1.54 : 0) * (1 - r) + (q.hang?.gripPitch || 0),
        p.a,
        "ZYX",
      );
      latch.rotation.y = -(q.hang?.close || 0) * 1.1;
      support.rotation.set(0, -angle, p.a, "ZYX");
    });
  }
}
