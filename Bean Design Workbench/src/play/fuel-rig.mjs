import { fuelDetails } from "./identity.mjs";
import * as T from "three";
import { outlet, feedLanes, bedHeight } from "./machine.mjs";
const black = 0x12171d,
  carbon = 0x262c33,
  alloy = 0xbcc4cb;
const panels = new T.MeshStandardMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  transparent: true,
  opacity: 0.48,
  depthWrite: false,
  roughness: 0.36,
});
export function fuelRig(b, root, updates, kit, tools) {
  const { group, attach, truss, belt, hub, motor } = tools;
  const { shaft, shapes, weave, steel } = kit,
    t = b.m.teamModel,
    { id, style, stages, assembly } = t;
  const { x, z, flywheel: r, clearance } = outlet(t);
  const { shell, accent } = assembly,
    lanes = feedLanes(t),
    turret = lanes === 1;
  const rod = (p, ...args) => shaft(p, updates, ...args);
  const sides = [-1, 1],
    poofs = id === "poofs26",
    op = id === "op26",
    bear = id === "bear26",
    valor = id === "downpour";
  const half = turret ? 0.111 : 0.302,
    body = group(root),
    front = group(root);
  body.name = "Conveyor and feeder";
  front.name = "Hopper carriage";
  const deck = group(root, x, 0, z),
    hood = group(deck);
  deck.name = turret ? "Turret" : "Drum";
  hood.name = "Hood";
  const bed = (v) => bedHeight(assembly, v) - 0.075;
  const thick = poofs || bear,
    top = poofs ? 0.581 : op ? 0.542 : bear ? 0.565 : 0.55;
  attach(body, (put, bar) => {
    for (const k of sides) {
      const y = k * 0.321;
      truss(
        put,
        -0.13,
        y,
        bed(-0.13) - 0.012,
        0.332,
        bed(0.332) - 0.012,
        0.048,
        0.012,
        shell,
        10,
      );
      truss(put, x - 0.064, y, 0.174, 0.032, top, 0.05, 0.009, accent);
      truss(put, 0.032, y, top, 0.032, 0.195, 0.04, 0.012, shell);
      for (let j = 0; j < stages; j++) {
        const u = -0.105 + (0.423 * j) / (stages - 1);
        hub(
          put,
          u,
          y + k * 0.008,
          bed(u) - 0.022,
          0.016,
          k,
          j % 2 ? alloy : accent,
        );
      }
      belt(
        bar,
        -0.105,
        y + 0.014 * k,
        bed(-0.105) - 0.022,
        0.318,
        bed(0.318) - 0.022,
        0.017,
      );
      put(0.176, y, 0.269, 0.327, 0.026, 0.019, steel);
      for (let j = 0; j < 5; j++)
        put(
          0.064 + j * 0.056,
          y + k * 0.009,
          0.269,
          0.008,
          0.015,
          0.008,
          black,
          0,
          shapes.roller,
        );
      if (!turret) {
        const a = x - 0.059;
        truss(put, a, y, 0.182, x, z, 0.082, 0.012, shell, 7);
        truss(put, a, y, 0.182, x + 0.122, 0.344, 0.076, 0.012, accent, 5);
        truss(put, x + 0.122, y, 0.344, x, z, 0.052, 0.012, shell);
        truss(put, x, y, z, 0.022, top, 0.044, 0.012, shell);
        motor(put, x - 0.023, y - k * 0.055, 0.241, k);
        motor(put, x + 0.094, y - k * 0.055, 0.244, k);
        belt(bar, x, y + 0.022 * k, z, x - 0.023, 0.241, 0.031);
        belt(bar, x + 0.105, y + 0.021 * k, 0.341, x + 0.094, 0.244, 0.019);
        for (const [u, v, size] of [
          [x, z, 0.035],
          [x - 0.023, 0.241, 0.03],
          [x + 0.094, 0.244, 0.021],
          [x + 0.105, 0.341, 0.023],
        ])
          hub(put, u, y + 0.021 * k, v, size, k);
      } else {
        truss(
          put,
          x - 0.107,
          k * 0.143,
          0.177,
          x - 0.088,
          0.347,
          0.064,
          0.01,
          shell,
        );
        truss(
          put,
          x - 0.101,
          k * 0.143,
          0.337,
          0.041,
          0.17,
          0.048,
          0.012,
          accent,
        );
        motor(put, x - 0.064, k * 0.119, 0.207, k);
      }
    }
    if (!turret)
      for (let j = 0; j <= lanes; j++) {
        const y = 0.616 * (j / lanes - 0.5);
        bar(-0.061, y, 0.203, x + 0.04, y, 0.328, 0.009, steel);
        bar(x + 0.04, y, 0.328, x + 0.046, y, 0.42, 0.009, carbon);
      }
    if (poofs) {
      for (let j = -3; j <= 3; j++) {
        const y = j * 0.085;
        bar(-0.112, y, bed(-0.112), 0.332, y, bed(0.332), 0.043, black);
      }
    }
  });
  for (let i = 0; i < stages; i++) {
    const u = -0.105 + (0.423 * i) / (stages - 1);
    rod(
      body,
      u,
      0,
      bed(u) - 0.022,
      0.021,
      0.608,
      "feed",
      poofs
        ? black
        : valor
          ? i % 2
            ? 0xbba451
            : black
          : i % 3
            ? carbon
            : accent,
    );
  }
  if (poofs) {
    const treads = attach(body, (put) => {
      for (let i = 0; i < 8; i++)
        for (let j = -3; j <= 3; j++) {
          const u = -0.108 + i * 0.05;
          put(u, j * 0.085, bed(u) + 0.024, 0.008, 0.044, 0.003, 0x555c64);
        }
    });
    updates.push((q) => {
      treads.position.x = 0.05 - ((q.belt * 0.036) % 0.05);
      treads.position.z = treads.position.x * assembly.slope;
    });
  }
  // Side webs telescope with the actual wall and remain attached at the rear posts.
  const side = group(root, 0.029, 0, 0);
  attach(side, (put, bar) => {
    for (const k of sides) {
      const y = k * 0.326;
      for (const h of [0.256, top]) put(0.5, y, h, 1, 0.014, 0.014, shell);
      if (thick) truss(put, 0, y, 0.283, 1, 0.283, 0.054, 0.013, accent, 12);
      if (!poofs)
        for (let i = 0; i < 4; i++) {
          const u = i / 4;
          bar(u, y, 0.277, u + 0.25, y, top, 0.005, carbon);
          if (!op) bar(u + 0.25, y, 0.277, u, y, top, 0.005, carbon);
        }
      if (op || bear || valor)
        put(0.76, y, top - 0.054, 0.48, 0.016, 0.105, shell);
      if (poofs) put(0.5, y, top - 0.016, 1, 0.024, 0.021, black);
    }
  });
  attach(side, (put) => {
    for (const k of sides)
      put(
        0.5,
        k * 0.323,
        (top + 0.263) / 2,
        1,
        0.004,
        top - 0.263,
        poofs ? 0x1e2530 : 0x8da4b0,
      );
  }).material = panels;
  attach(front, (put, bar) => {
    for (const k of sides) {
      const y = k * 0.324;
      truss(put, 0, y, 0.227, 0, top, 0.03, 0.012, shell, 6);
      hub(put, -0.004, y, 0.256, 0.024, k);
      if (bear || poofs || op)
        truss(put, -0.158, y, 0.22, 0, 0.309, 0.052, 0.011, accent);
    }
    put(0, 0, top, 0.024, 0.668, 0.019, shell);
    put(0, 0, 0.265, 0.018, 0.656, 0.016, shell);
    if (op || valor) put(0.002, 0, top - 0.051, 0.012, 0.644, 0.097, shell);
    if (poofs)
      for (let i = 0; i < 12; i++)
        bar(
          0.012,
          -0.314 + i * 0.052,
          0.271,
          0.012,
          -0.262 + i * 0.052,
          0.309,
          0.009,
          accent,
        );
    if (!poofs)
      for (let j = -4; j <= 4; j++)
        bar(0, j * 0.069, 0.269, 0, (j + 0.4) * 0.069, top, 0.004, carbon);
  });
  attach(front, (put) =>
    put(
      0,
      0,
      (top + 0.265) / 2,
      0.004,
      0.642,
      top - 0.265,
      poofs ? 0x151b24 : 0x8295a4,
    ),
  ).material = panels;
  updates.push((q) => {
    const wall = q.hopper.front;
    front.position.x = wall;
    side.scale.x = wall - 0.029;
    deck.rotation.z = q.turretYaw;
    hood.rotation.y = -q.hoodAngle;
  });
  fuelDetails(t, root, body, front, side, deck, hood, updates, kit, tools);
  weave(root, updates, top, poofs);
  if (turret) {
    if (op) {
      const cleats = attach(body, (put) => {
        for (let i = 0; i < 7; i++)
          for (const k of sides)
            put(
              -0.102 + i * 0.04,
              k * 0.068,
              0.237,
              0.009,
              0.043,
              0.004,
              alloy,
            );
      });
      updates.push(
        (q) => (cleats.position.x = 0.04 - ((q.belt * 0.036) % 0.04)),
      );
      rod(body, -0.098, 0, 0.242, 0.029, 0.155, "feed", carbon);
      rod(body, -0.142, 0, 0.291, 0.034, 0.154, "feed", black);
    } else {
      const radius = id === "cyclone" ? 0.2794 : 0.217;
      const center = 0.068;
      const carousel = group(body, center, 0, 0.209);
      carousel.name = "Singulator";
      attach(carousel, (put, bar) => {
        put(0, 0, 0, radius * 2, radius * 2, 0.012, carbon, 0, shapes.post);
        put(0, 0, 0.011, 0.105, 0.105, 0.025, accent, 0, shapes.post);
        const pockets = id === "cyclone" ? 8 : 6;
        for (let i = 0; i < pockets; i++) {
          const a = (i * 2 * Math.PI) / pockets;
          bar(
            0,
            0,
            0.017,
            radius * Math.cos(a),
            radius * Math.sin(a),
            0.017,
            0.014,
            accent,
          );
          put(
            radius * 0.86 * Math.cos(a),
            radius * 0.86 * Math.sin(a),
            0.036,
            0.022,
            0.022,
            0.056,
            steel,
            0,
            shapes.post,
          );
        }
      });
      updates.push((q) => (carousel.rotation.z = q.belt * 0.123));
    }
    attach(body, (put, bar) => {
      put(x, 0, 0.355, 0.314, 0.314, 0.021, shell, 0, shapes.post);
      for (let i = 0; i < 40; i++) {
        const a = (i * Math.PI) / 20;
        put(
          x + 0.153 * Math.cos(a),
          0.153 * Math.sin(a),
          0.367,
          0.012,
          0.013,
          0.016,
          steel,
          a,
        );
      }
      if (op)
        for (const k of sides) {
          bar(0.199, 0.068 * k, 0.216, -0.094, 0.068 * k, 0.211, 0.042, black);
          bar(-0.102, 0.069 * k, 0.213, x, 0.069 * k, 0.349, 0.021, carbon);
        }
    });
    attach(deck, (put, bar) => {
      put(0, 0, 0.386 - z, 0.289, 0.289, 0.019, carbon, 0, shapes.post);
      for (const k of sides) {
        const y = k * (half + 0.015);
        truss(
          put,
          -0.126,
          y,
          0.389 - z,
          0.095,
          0.389 - z,
          0.046,
          0.012,
          accent,
        );
        truss(put, 0.093, y, 0.389 - z, 0, 0, 0.041, 0.013, shell);
        truss(put, -0.119, y, 0.389 - z, 0, 0, 0.042, 0.013, shell);
        hub(put, 0, y + 0.007 * k, 0, 0.033, k, accent);
        motor(put, -0.095, k * 0.067, -0.042, k);
        belt(bar, 0, y + 0.017 * k, 0, -0.095, -0.042, 0.027);
      }
    });
  }
  // Flywheel surfaces and hood guides are concentric with the release arc.
  rod(
    deck,
    0,
    0,
    0,
    r,
    half * 2,
    "lower",
    id === "omega26" ? 0x698ade : black,
    true,
  );
  for (let j = 0; j < lanes; j++) {
    const y = turret ? 0 : ((j + 0.5 - lanes / 2) * 0.606) / lanes;
    rod(
      body,
      x + 0.096,
      y,
      z - 0.167,
      0.031,
      (half * 1.85) / lanes,
      "feed",
      accent,
    );
    rod(
      body,
      x + 0.035,
      y,
      z - 0.121,
      0.029,
      (half * 1.82) / lanes,
      "feed",
      carbon,
    );
  }
  const R = clearance + 0.076;
  attach(hood, (put, bar) => {
    const n = turret ? 2 : lanes;
    for (let j = 0; j <= n; j++) {
      const y = half * ((2 * j) / n - 1);
      for (let k = -3; k < 1; k++) {
        const a = 0.18 * k;
        bar(
          R * Math.cos(a),
          y,
          R * Math.sin(a),
          R * Math.cos(a + 0.18),
          y,
          R * Math.sin(a + 0.18),
          0.009,
          steel,
        );
      }
      bar(R, y, 0, R, y, 0.101, 0.01, shell);
      if (!j || j === n) {
        truss(put, 0, y, 0, R, 0.094, 0.032, 0.009, accent);
        truss(put, 0, y, 0, R, -0.057, 0.03, 0.009, shell);
        hub(put, 0, y, 0, 0.027, j ? 1 : -1);
      }
    }
    put(R, 0, 0.097, 0.014, half * 2, 0.015, accent);
  });
  if (bear) {
    attach(hood, (put) => {
      for (let i = 0; i < 13; i++) {
        const a = (i - 8) * 0.068;
        put(R * Math.cos(a), 0, R * Math.sin(a), 0.006, 0.608, 0.014, alloy, [
          0,
          -a,
          0,
        ]);
      }
    });
  } else {
    const rollers = poofs || id === "windup26" ? 2 : 1;
    for (let i = 0; i < rollers; i++)
      rod(
        hood,
        R + 0.023,
        0,
        0.02 - 0.062 * i,
        0.0254,
        half * 2,
        "upper",
        op ? alloy : accent,
      );
  }
}
