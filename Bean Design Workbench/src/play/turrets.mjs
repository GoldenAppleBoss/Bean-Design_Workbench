import { opRace, feed26, slideWeb } from "./op-hardware.mjs";
import { dye } from "./dye-rotor.mjs";
import { cover } from "./tension-net.mjs";
// The three rotor machines share stock, shafts and bearings, but use
// different frames, conveyors, hopper panels and turret structures.
import * as T from "three";
import { webPlate } from "./hardware.mjs";
const { sin, cos, PI, atan2, hypot } = Math;
const black = 0x13171b,
  graphite = 0x292c32,
  slate = 0x454a52,
  alu = 0xbfc5c9,
  white = 0xf3f2ec,
  teal = 0x09878e,
  gold = 0xd1ae61,
  red = 0xcb2736,
  blue = 0x2659af;
const sides = [-1, 1];
function arc(put, x, y, z, r, w, h, c, start = 0, stop = 2 * PI, n = 36) {
  const d = (stop - start) / n;
  for (let i = 0; i < n; i++) {
    const a = start + (i + 0.5) * d;
    put(
      x + r * cos(a),
      y + r * sin(a),
      z,
      w,
      (r + w * 0.28) * Math.abs(d) * 1.022,
      h,
      c,
      a,
    );
  }
}
function clear(mesh, opacity = 0.47) {
  mesh.material = mesh.material.clone();
  Object.assign(mesh.material, {
    transparent: true,
    opacity,
    depthWrite: false,
    roughness: 0.49,
  });
}
export function turrets(b, root, updates, kit, tools) {
  const { group, attach, hub, truss, stars, belt, motor } = tools,
    { shapes, shaft } = kit;
  const { id, x, assembly: a } = b.teamFuel,
    { height: z, flywheel: r, nose } = a;
  const high = id === "ripcurrent",
    op = id === "op26",
    bronco = id === "cyclone";
  const cy = a.pivotY;
  const W = b.hy - (op ? 0.084 : 0.047),
    rear = -b.hx + 0.043,
    chamfer = high ? 0.122 : 0;
  const colour = high ? teal : op ? white : alu,
    H = high ? 0.538 : op ? 0.506 : 0.526;
  const wall = (put, x1, y1, x2, y2, z, h, w, c, web = 0) => {
    const d = hypot(x2 - x1, y2 - y1);
    put(
      (x1 + x2) / 2,
      (y1 + y2) / 2,
      z,
      d,
      w,
      h,
      c,
      atan2(y2 - y1, x2 - x1),
      web ? webPlate(web) : undefined,
    );
  };
  const fixed = op
    ? [
        [0.29, W],
        [rear, W],
        [rear, 0.015],
        [x, 0.015],
        ...Array.from({ length: 13 }, (_, i) => [
          x + 0.199 * sin((i * PI) / 12),
          cy + 0.199 * cos((i * PI) / 12),
        ]),
        [0.29, -W],
      ]
    : [
        [0.29, W],
        [rear + chamfer, W],
        ...(high
          ? [
              [rear, W - chamfer],
              [rear, -W + chamfer],
            ]
          : [[rear, -W]]),
        ...(high ? [[rear + chamfer, -W]] : []),
        [0.29, -W],
      ];
  function walls(put, glass) {
    for (let i = 1; i < fixed.length; i++) {
      const [u, v] = fixed[i - 1],
        [j, k] = fixed[i];
      if (op && i >= 4 && i < fixed.length - 1) {
        if (!glass) wall(put, u, v, j, k, H, 0.008, 0.008, black);
        continue;
      }
      if (glass)
        wall(
          put,
          u,
          v,
          j,
          k,
          (H + 0.175) / 2,
          H - 0.175,
          0.003,
          high ? 0x30353a : 0xb4c4cc,
        );
      else {
        wall(put, u, v, j, k, H, 0.011, 0.012, high ? teal : black);
        wall(put, u, v, j, k, 0.19, 0.045, 0.013, high ? teal : graphite, 6);
        if (high && Math.abs(v) !== Math.abs(k)) {
          // Paired diagonal webs visible through the chamfered polycarbonate.
          const a = atan2(k - v, j - u),
            mid = (u + j) / 2,
            side = (v + k) / 2;
          for (let level = 0; level < 4; level++) {
            const z = 0.267 + 0.074 * level;
            for (const sign of sides)
              put(mid, side, z, 0.177, 0.009, 0.009, teal, [
                0,
                sign * 0.414,
                a,
              ]);
            put(mid, side, z - 0.035, 0.166, 0.011, 0.008, teal, a);
          }
        }
        for (const [f, g] of [
          [u, v],
          [j, k],
        ])
          put(
            f,
            g,
            (H + 0.17) / 2,
            0.013,
            0.014,
            H - 0.17,
            high ? teal : black,
          );
        for (let n = 0; n < 9; n++)
          put(
            u + ((j - u) * n) / 9,
            v + ((k - v) * n) / 9,
            H - 0.006,
            0.008,
            0.008,
            0.01,
            slate,
            0,
            shapes.post,
          );
      }
    }
  }
  clear(
    attach(root, (put) => walls(put, true)),
    high ? 0.68 : op ? 0.21 : 0.17,
  );
  attach(root, (put, bar) => {
    walls(put, false);
    for (const s of sides) {
      const y = s * W;
      put(0.147, y, 0.21, 0.436, 0.027, 0.033, black);
      put(0.235, y, 0.222, 0.253, 0.03, 0.012, alu);
      for (let n = 0; n < Math.floor((H - 0.198) / 0.018); n++)
        put(0.288, y, 0.199 + 0.018 * n, 0.019, 0.02, 0.006, slate);
      if (bronco) {
        put(-0.043, y, 0.235, 0.566, 0.009, 0.079, black);
        for (const u of [-0.285, -0.26, 0.14, 0.165])
          bar(
            u,
            y + s * 0.006,
            0.259,
            u + 0.031,
            y + s * 0.006,
            0.211,
            0.009,
            white,
          );
        for (let j = 0; j < 10; j++)
          put(
            -0.296 + 0.053 * j,
            y + s * 0.007,
            0.202,
            0.008,
            0.006,
            0.008,
            alu,
            0,
            shapes.roller,
          );
      }
      if (high) {
        truss(put, rear + 0.101, y, 0.226, 0.275, 0.226, 0.092, 0.006, teal, 9);
        for (let n = 0; n < 13; n++)
          put(
            rear + 0.122 + 0.04 * n,
            y + s * 0.006,
            0.193,
            0.008,
            0.008,
            0.008,
            alu,
            0,
            shapes.roller,
          );
      }
      if (op) {
        truss(put, -0.324, y, 0.202, 0.221, 0.208, 0.069, 0.009, alu, 10);
        bar(-0.291, y, 0.211, -0.108, y, 0.437, 0.018, alu);
        bar(-0.108, y, 0.437, 0.095, y, 0.22, 0.016, alu);
        truss(
          put,
          -0.318,
          s * 0.21,
          0.211,
          -0.255,
          0.407,
          0.09,
          0.008,
          graphite,
          4,
        );
        put(-0.279, s * 0.209, 0.31, 0.029, 0.032, 0.21, alu);
        bar(-0.3, y, 0.245, -0.26, s * 0.185, 0.416, 0.018, black);
      }
    }
    if (high) {
      put(rear + 0.022, 0, H + 0.003, 0.036, 2 * (W - chamfer), 0.011, black);
      for (let i = -16; i <= 16; i++)
        put(rear + 0.023, 0.013 * i, H + 0.011, 0.014, 0.01, 0.006, 0xffeb9e);
      // Horizontal triangulated bridge carries the bearing at its rear edge.
      for (const s of sides) {
        for (const dx of [-0.19, -0.12])
          bar(x + dx, 0, 0.513, x + dx, s * W, 0.513, 0.012, graphite);
        for (let j = 0; j < 6; j++)
          bar(
            x - (j % 2 ? 0.12 : 0.19),
            (s * W * j) / 6,
            0.513,
            x - (j % 2 ? 0.19 : 0.12),
            (s * W * (j + 1)) / 6,
            0.513,
            0.008,
            graphite,
          );
        bar(
          x - 0.175,
          s * 0.313,
          0.513,
          x - 0.025,
          s * 0.173,
          0.513,
          0.012,
          graphite,
        );
        bar(
          x - 0.121,
          s * 0.279,
          0.513,
          x + 0.067,
          s * 0.157,
          0.513,
          0.009,
          black,
        );
      }
    }
  });
  const slide = group(root),
    offset = op ? 0.297 : high ? 0.295 : 0.289;
  slide.name = "Linear pickup and extending hopper";
  const rail = high ? graphite : op ? white : alu,
    fw = W - 0.019;
  const arm = group(slide);
  arm.name = "Rack follower";
  const pickup = (x, h, d, w, c) =>
    shaft(arm, updates, x, 0, h, d, w, "pickup", c);
  pickup(nose, 0.086, a.radius, 2 * fw - 0.032, high ? 0x1a1c1f : black);
  pickup(
    nose - 0.042,
    op ? 0.174 : 0.194,
    op ? 0.0254 : high ? 0.032 : 0.038,
    2 * fw - 0.041,
    high ? 0xf2f0eb : op ? 0x34383b : black,
  );
  if (!high && !op)
    pickup(
      nose - 0.116,
      0.276,
      0.027,
      2 * fw - 0.038,
      bronco ? 0x535861 : graphite,
    );
  else if (high) {
    shaft(root, updates, 0.421, 0, 0.202, 0.02, 0.625, "pickup", black);
    attach(root, (put, bar) => {
      for (const sign of sides) {
        const y = sign * 0.315;
        truss(put, 0.291, y, 0.254, 0.421, 0.202, 0.048, 0.008, graphite, 3);
        hub(put, 0.421, y, 0.202, 0.019, sign, graphite);
      }
    });
  }
  attach(arm, (put, bar) => {
    for (const s of sides) {
      const y = s * fw;
      if (!op) {
        truss(put, nose, y, 0.087, nose - 0.118, 0.274, 0.079, 0.011, rail, 4);
        truss(
          put,
          nose - 0.103,
          y,
          0.264,
          nose - 0.288,
          0.226,
          0.063,
          0.01,
          rail,
          4,
        );
        put(nose - 0.043, y, 0.312, 0.107, 0.009, 0.126, rail, [0, -0.29, 0]);
      } else
        truss(put, nose, y, 0.086, nose - 0.059, 0.264, 0.039, 0.006, alu, 4);
      for (const [u, v] of op
        ? [
            [nose, 0.086],
            [nose - 0.042, 0.174],
          ]
        : [
            [nose, 0.086],
            [nose - 0.042, 0.194],
            [nose - 0.116, 0.276],
          ]) {
        hub(
          put,
          u,
          y + s * 0.011,
          v,
          0.023,
          s,
          high ? graphite : bronco ? red : alu,
        );
      }
      belt(
        bar,
        nose,
        y + s * 0.02,
        0.086,
        nose - 0.042,
        op ? 0.174 : 0.194,
        0.022,
      );
      if (!op)
        belt(
          bar,
          nose - 0.042,
          y + s * 0.02,
          0.194,
          nose - 0.116,
          0.276,
          0.022,
        );
      if (!op || s === 1) motor(put, nose - 0.188, y - s * 0.062, 0.269, s);
      if (bronco)
        for (let n = 0; n < 9; n++)
          put(
            nose - 0.18 + 0.018 * n,
            y + s * 0.009,
            0.251,
            0.009,
            0.004,
            0.009,
            black,
            0,
            shapes.roller,
          );
    }
  });
  if (op)
    clear(
      attach(slide, (put) => {
        for (const s of sides) {
          slideWeb(put, s * fw, true);
          slideWeb(put, s * (fw - 0.012), false);
        }
      }),
      0.52,
    );
  attach(slide, (put, bar) => {
    for (const s of sides) {
      const y = s * fw;
      put(nose - 0.268, y, 0.232, 0.436, 0.018, 0.023, graphite);
      put(nose - 0.247, y, 0.207, 0.346, 0.022, 0.012, alu);
      if (high) {
        for (let j = 0; j < 35; j++)
          put(nose - 0.012 - 0.009 * j, y, 0.219, 0.005, 0.022, 0.018, black);
        put(nose - 0.038, y, 0.34, 0.082, 0.012, 0.36, graphite);
        for (let j = 0; j < 10; j++)
          for (const dx of [0.012, 0.068])
            put(
              nose - dx,
              y + s * 0.008,
              0.192 + j * 0.034,
              0.006,
              0.006,
              0.006,
              alu,
              0,
              shapes.roller,
            );
        for (let j = 0; j < 5; j++)
          put(nose - 0.048, y, 0.179 + 0.036 * j, 0.015, 0.024, 0.061, slate);
      }
      if (op) {
        put(
          nose - 0.17,
          y,
          0.355,
          0.332,
          0.003,
          0.136,
          white,
          0,
          undefined,
          "P583",
        );
        for (let n = 0; n < 5; n++)
          put(
            nose - 0.27 + 0.049 * n,
            y + s * 0.006,
            0.355,
            0.026,
            0.004,
            0.028,
            [blue, slate, black, blue, red][n],
            0.09,
          );
      }
    }
    put(nose - 0.004, 0, high ? 0.24 : 0.32, 0.013, 2 * fw, 0.024, rail);
    put(nose - 0.012, 0, H - 0.02, 0.014, 2 * fw, 0.014, rail);
    for (const s of sides)
      put(nose - 0.012, s * fw, (H + 0.28) / 2, 0.015, 0.017, H - 0.29, rail);
    if (op) {
      put(
        nose - 0.012,
        0,
        0.383,
        0.0016,
        2 * fw,
        0.116,
        white,
        0,
        undefined,
        "P581",
      );
      put(
        nose - 0.032,
        0,
        0.287,
        0.0254,
        0.705,
        0.0508,
        alu,
        0,
        undefined,
        "P550",
      );
      for (const s of sides)
        for (let i = 0; i < 5; i++)
          bar(
            nose - 0.046 - 0.056 * i,
            s * fw,
            0.218,
            nose - 0.102 - 0.056 * i,
            s * fw,
            0.293,
            0.016,
            alu,
          );
    }
    if (bronco) {
      for (const h of [0.249, 0.31])
        put(nose - 0.007, 0, h, 0.013, 2 * fw, 0.012, alu);
      for (const s of sides)
        bar(
          nose - 0.027,
          s * fw,
          0.291,
          nose - 0.278,
          s * fw,
          0.22,
          0.018,
          black,
        );
    }
  });
  clear(
    attach(slide, (put) => {
      for (const s of sides)
        put(
          nose - 0.18,
          fw * s,
          (H + (high ? 0.192 : 0.25)) / 2,
          0.34,
          0.004,
          H - (high ? 0.192 : 0.26),
          high ? 0x394049 : alu,
        );
      put(
        nose - 0.009,
        0,
        (H + (high ? 0.222 : 0.32)) / 2,
        0.004,
        fw * 2,
        H - (high ? 0.24 : 0.34),
        high ? 0x363941 : alu,
      );
    }),
    high ? 0.89 : 0.32,
  );
  updates.push((q) => {
    slide.position.x = (q.deploy - 1) * offset;
    // A sliding follower keeps the lowest tire above the top seam until
    // the intake has passed the bumper, then cams it down to the carpet.
    const exposed = Math.min(
      1,
      Math.max(0, (nose + slide.position.x - b.hx - a.radius - 0.018) / 0.089),
    );
    arm.position.z =
      (q.skid || 0) +
      (0.184 + a.radius - 0.086) * (1 - exposed * exposed * (3 - 2 * exposed));
  });
  if (op) {
    feed26(root, updates, kit, tools, x, cy);
  } else if (bronco) {
    cycloneTower(root, x, z, r, rear, H, fw, updates, kit, tools);
    return;
  } else {
    const cx = -0.014,
      R = 0.302;
    const rotor = group(root, cx, 0, 0.215);
    rotor.name = "Dye rotor with curved vanes";
    attach(root, (put, bar) => {
      arc(
        put,
        cx,
        0,
        0.224,
        R,
        0.009,
        0.076,
        graphite,
        -0.36,
        2 * PI - 0.81,
        41,
      );
      arc(put, cx, 0, 0.268, R, 0.012, 0.009, black);
      arc(put, cx, 0, 0.184, R - 0.015, 0.04, 0.012, slate);
      for (let i = 0; i < 20; i++) {
        let u = cx + R * cos((i * PI) / 10),
          v = R * sin((i * PI) / 10);
        put(u, v, 0.23, 0.009, 0.009, 0.095, black, 0, shapes.post);
      }
      for (const s of sides) {
        put(
          0.208,
          s * 0.236,
          0.246,
          0.059,
          0.059,
          0.092,
          black,
          0,
          shapes.post,
        );
        put(0.208, s * 0.236, 0.293, 0.053, 0.053, 0.01, slate, 0, shapes.post);
        bar(0.263, s * 0.295, 0.249, 0.091, s * 0.147, 0.242, 0.012, graphite);
      }
    });
    attach(rotor, (put, bar) => {
      put(0, 0, 0, 2 * R - 0.022, 2 * R - 0.022, 0.009, slate, 0, shapes.post);
      arc(put, 0, 0, 0.012, 0.142, 0.037, 0.019, black);
      for (let i = 0; i < 8; i++) {
        const f = (i * PI) / 4,
          d = 0.33;
        bar(
          0.078 * cos(f),
          0.078 * sin(f),
          0.022,
          0.172 * cos(f + d),
          0.172 * sin(f + d),
          0.022,
          0.022,
          black,
        );
        bar(
          0.172 * cos(f + d),
          0.172 * sin(f + d),
          0.022,
          0.248 * cos(f + d * 0.78),
          0.248 * sin(f + d * 0.78),
          0.022,
          0.019,
          graphite,
        );
        put(
          0.265 * cos(f),
          0.265 * sin(f),
          0.008,
          0.012,
          0.012,
          0.012,
          alu,
          0,
          shapes.post,
        );
      }
    });
    updates.push((q) => (rotor.rotation.z = q.belt * 0.139));
    const gate = group(root, x + 0.092, cy, 0.302);
    attach(gate, (put) => {
      put(0, 0, 0, 0.089, 0.089, 0.098, black, 0, shapes.post);
      for (let n = -1; n < 2; n++)
        arc(
          put,
          0,
          0,
          n * 0.038,
          0.05,
          0.023,
          0.022,
          graphite,
          0,
          PI * 1.4,
          13,
        );
    });
    updates.push((q) => (gate.rotation.z = -q.belt * 0.54));
  }
  const head = group(root, x, cy, z),
    hood = group(head);
  head.name = "Turret";
  hood.name = "Hood sector";
  const race = high ? 0.174 : op ? 0.11 : 0.155,
    level = high ? 0.514 : op ? 0.405 : 0.422;
  if (op) opRace(root, head, hood, slide, updates, kit, tools, x, cy, z, level);
  attach(root, (put, bar) => {
    if (cy) {
      for (const s of sides) {
        const u = x + s * 0.135;
        bar(u, cy - 0.142, level, u, cy + 0.142, level, 0.012, alu);
        for (const j of sides)
          bar(
            u,
            cy + 0.109 * j,
            level,
            u + 0.025 * s,
            cy + 0.113 * j,
            0.208,
            0.013,
            graphite,
          );
        bar(u, cy + 0.113, level, u + 0.025 * s, cy - 0.113, 0.209, 0.009, alu);
      }
      arc(put, x, cy, level - 0.052, 0.094, 0.011, 0.063, graphite);
      arc(put, x, cy, level - 0.012, 0.128, 0.013, 0.01, alu);
    }
    arc(put, x, cy, level, race, 0.025, 0.017, black);
    arc(put, x, cy, level + 0.009, race + 0.009, 0.005, 0.007, slate);
    for (let n = 0; n < 24; n++) {
      const f = (n * PI) / 12;
      put(
        x + race * cos(f),
        cy + race * sin(f),
        level + 0.011,
        0.006,
        0.006,
        0.005,
        alu,
        0,
        shapes.post,
      );
    }
    for (const s of sides) {
      const u = x - 0.046,
        v = cy + s * (race + 0.018);
      put(u, v, level - 0.041, 0.057, 0.057, 0.084, black, 0, shapes.post);
      put(u, v, level, 0.047, 0.047, 0.013, slate, 0, shapes.post);
      if (high) {
        arc(
          put,
          x,
          0,
          H + 0.004,
          0.165,
          0.018,
          0.009,
          black,
          s < 0 ? -PI : 0,
          s < 0 ? 0 : PI,
          24,
        );
        for (let i = 0; i < 9; i++)
          arc(
            put,
            x,
            0,
            H + 0.006,
            0.137,
            0.009,
            0.008,
            black,
            (PI * i) / 9 + (s < 0 ? PI : 0),
            (PI * (i + 0.73)) / 9 + (s < 0 ? PI : 0),
            3,
          );
        bar(
          u,
          v,
          level - 0.012,
          rear + 0.089,
          s * (W - 0.028),
          H - 0.01,
          0.014,
          black,
        );
        for (let j = 0; j < 2; j++)
          bar(
            rear + 0.017,
            s * 0.16,
            0.316,
            rear + 0.024,
            s * (0.09 + j * 0.13),
            0.506,
            0.014,
            graphite,
          );
      }
    }
  });
  attach(head, (put, bar) => {
    const dz = level - z;
    arc(put, 0, 0, dz, race - 0.021, 0.024, 0.013, graphite);
    arc(put, 0, 0, -0.097, 0.094, 0.014, 0.009, black);
    for (const s of sides) {
      for (const d of [-1, 1]) {
        bar(
          0.061 * d,
          0.077 * s,
          -0.096,
          0.114 * d,
          0.084 * s,
          dz,
          0.009,
          graphite,
        );
        bar(
          0.061 * d,
          0.077 * s,
          -0.096,
          -0.048 * d,
          0.105 * s,
          dz,
          0.008,
          op ? alu : black,
        );
      }
      truss(put, -0.115, s * 0.1, dz, 0.108, dz, 0.048, 0.007, graphite, 5);
      truss(
        put,
        -0.079,
        s * 0.095,
        -0.076,
        0.064,
        0.012,
        0.051,
        0.009,
        graphite,
        3,
      );
      hub(put, 0, s * 0.108, 0, 0.034, s, slate);
      if (high) {
        motor(put, -0.065, s * 0.047, -0.032, s);
        motor(put, -0.065, s * 0.047, -0.094, s);
      } else {
        motor(put, -0.066, s * 0.05, -0.048, s);
        if (s < 0) motor(put, 0.004, s * 0.05, -0.081, s);
      }
      belt(bar, -0.066, s * 0.114, -0.048, 0, 0, 0.022, black);
    }
    if (cy) {
      // Side cheeks and timing drive rotate about the actual corner.
      for (const s of sides) {
        const y = 0.094 * s;
        bar(-0.087, y, 0.018, 0.054, y, 0.055, 0.017, alu);
        bar(-0.087, y, -0.064, -0.087, y, 0.018, 0.011, alu);
        for (const u of [-0.066, 0, 0.051])
          hub(put, u, y, 0.004, 0.018, s, op ? blue : slate);
        put(-0.048, y, 0.049, 0.08, 0.009, 0.021, op ? alu : graphite);
      }
    }
    // Camera above the far cheek follows the barrel.
    put(-0.096, 0.081, 0.031, 0.038, 0.056, 0.022, black);
    put(-0.114, 0.081, 0.036, 0.009, 0.035, 0.018, high ? 0x92cf53 : blue);
    put(-0.123, 0.081, 0.037, 0.013, 0.014, 0.014, black, 0, shapes.wheel);
  });
  const mainWheel = shaft(
    head,
    updates,
    0,
    0,
    0,
    r,
    0.166,
    "upper",
    high ? 0xd2b767 : op ? 0x383a3e : 0xe6c76c,
    true,
  );
  // Visible tread and rotating wire loom in the 6:18–7:01 turret closeups.
  if (op) {
    attach(mainWheel, (put) => {
      for (const s of sides)
        put(
          0,
          0.029 * s,
          0,
          2 * r + 0.001,
          0.054,
          2 * r + 0.001,
          s > 0 ? 0x56b659 : blue,
          0,
          shapes.roller,
        );
    });
    attach(head, (put, bar) => {
      for (const s of sides) {
        const y = 0.122 * s;
        put(-0.071, y, -0.026, 0.055, 0.027, 0.06, black);
        for (let n = 0; n < 7; n++)
          put(
            -0.093 + 0.007 * n,
            y + s * 0.014,
            -0.025,
            0.003,
            0.004,
            0.038,
            slate,
          );
        bar(-0.085, y, -0.046, -0.112, y, -0.022, 0.005, red);
        bar(-0.112, y, -0.022, -0.1, y, 0.058, 0.005, red);
        bar(-0.1, y, 0.058, -0.025, y, 0.072, 0.005, red);
        bar(-0.025, y, 0.072, 0, y, 0.023, 0.005, red);
      }
    });
  }
  attach(hood, (put, bar) => {
    const rad = r + 0.13;
    for (let n = 0; n < 9; n++) {
      const f = -0.68 + n * 0.084;
      put(
        rad * cos(f),
        0,
        rad * sin(f),
        0.007,
        0.165,
        0.016,
        high ? graphite : alu,
        [0, -f, 0],
      );
    }
    for (const s of sides) {
      const y = 0.09 * s;
      truss(put, 0, y, 0, rad, -0.012, 0.044, 0.006, high ? graphite : alu, 4);
      bar(0.037, y, -0.015, rad * 0.805, y, -0.099, 0.012, high ? black : alu);
      hub(put, rad, y, 0, 0.018, s, slate);
    }
  });
  if (op)
    for (const s of sides)
      shaft(
        hood,
        updates,
        r + 0.142,
        s * 0.052,
        0,
        0.0254,
        0.027,
        "lower",
        blue,
      );
  else
    shaft(
      hood,
      updates,
      r + 0.132,
      0,
      0,
      0.018,
      0.17,
      "lower",
      high ? black : slate,
    );
  updates.push((q) => {
    head.rotation.z = q.turretYaw;
    hood.rotation.y = -q.hoodAngle;
  });
  // Leave the bearing and rotating hood clear throughout extension.
  cover(root, updates, H, fw, x, cy);
}

// Cyclone. The tower in the corner is the fixed end of the cantilever.
// The four-inch flywheel is offset from the vertical inlet by the nip radius.
function cycloneTower(root, x, z, r, rear, H, fw, updates, kit, tools) {
  const { attach, group, truss, hub, motor, belt } = tools,
    { shapes, shaft } = kit;
  const R = dye.radius,
    level = 0.429,
    nip = r + 0.066;
  const tub = group(root, x, 0, 0);
  tub.name = "22-inch dye rotor";
  attach(tub, (put, bar) => {
    arc(put, 0, 0, 0.163, 0.186, 0.187, 0.009, slate);
    for (let i = 0; i < 5; i++)
      arc(put, 0, 0, 0.181 + 0.022 * i, R + 0.002 * i, 0.009, 0.024, graphite);
    arc(put, 0, 0, 0.29, R + 0.012, 0.021, 0.009, black);
    arc(put, 0, 0, 0.215, 0.087, 0.012, 0.094, black);
    for (let i = 0; i < 32; i++) {
      const f = (PI * i) / 16;
      put(
        0.287 * cos(f),
        0.287 * sin(f),
        0.296,
        0.007,
        0.007,
        0.006,
        alu,
        0,
        shapes.post,
      );
      put(
        0.265 * cos(f),
        0.265 * sin(f),
        0.169,
        0.007,
        0.007,
        0.006,
        black,
        0,
        shapes.post,
      );
    }
    for (const s of sides) {
      bar(0.17, s * 0.262, 0.292, 0.31, s * 0.343, 0.319, 0.024, graphite);
      put(-0.23, s * 0.265, 0.23, 0.12, 0.14, 0.022, black, -s * 0.71);
    }
    // A single square corner post, two cameras and the sheet-metal bridge.
    const u = -0.269,
      v = 0.292;
    put(u, v, 0.303, 0.0381, 0.0381, 0.27, alu);
    put(u - 0.024, v, 0.309, 0.016, 0.016, 0.239, black, 0, shapes.post);
    for (let i = 0; i < 14; i++)
      put(
        u,
        v - 0.02,
        0.196 + 0.015 * i,
        0.005,
        0.004,
        0.005,
        black,
        0,
        shapes.roller,
      );
    put(u + 0.018, v, 0.381, 0.055, 0.055, 0.081, graphite, 0, shapes.post);
    for (const s of sides) {
      put(u, v * s, 0.46, 0.061, 0.086, 0.041, black);
      put(u - 0.034, v * s, 0.46, 0.021, 0.035, 0.034, slate, 0, shapes.wheel);
      put(u - 0.045, v * s, 0.46, 0.006, 0.021, 0.021, black, 0, shapes.wheel);
      if (s < 0) put(u, v * s, 0.312, 0.018, 0.018, 0.26, graphite);
      bar(
        u + s * 0.025,
        v + s * 0.024,
        level,
        -0.09 + s * 0.067,
        0.083 + s * 0.068,
        level,
        0.017,
        alu,
      );
    }
    put(-0.17, 0.184, level, 0.278, 0.083, 0.009, alu, -0.823);
    for (const h of [0.403, 0.422, 0.438])
      arc(put, 0, 0, h, 0.113, 0.035, 0.011, h === 0.422 ? black : alu);
    for (let n = 0; n < 42; n++)
      put(
        0.131 * cos((n * PI) / 21),
        0.131 * sin((n * PI) / 21),
        0.433,
        0.008,
        0.008,
        0.01,
        slate,
        0,
        shapes.post,
      );
  });
  const hook = group(tub, 0, 0, 0.224);
  hook.name = "Coaxial wedge hook";
  attach(hook, (put, bar) => {
    arc(put, 0, 0, 0.048, 0.096, 0.023, 0.127, graphite);
    for (const s of sides) {
      arc(
        put,
        0.134,
        0.113,
        0.052 + s * 0.033,
        0.119,
        0.018,
        0.02,
        black,
        -PI * 0.63,
        -PI * 0.16,
        15,
      );
      bar(
        0.097,
        -0.002,
        0.052 + s * 0.033,
        0.161,
        -0.003,
        0.052 + s * 0.033,
        0.013,
        graphite,
      );
    }
    for (let j = 0; j < 6; j++)
      put(
        0.119 + 0.023 * j,
        0.005 * j * j,
        0.032,
        0.027,
        0.021,
        0.113 - 0.015 * j,
        slate,
        j * 0.21,
      );
  });
  for (const s of sides)
    shaft(
      hook,
      updates,
      0.005,
      0.091 * s,
      0.095,
      0.025,
      0.044,
      (q) => -s * q.hopper.dye.wheels,
      black,
    );
  const head = group(tub, 0, 0, z),
    hood = group(head, -nip, 0, 0);
  head.name = "Turret";
  hood.name = "Floating hood";
  attach(head, (put, bar) => {
    arc(put, 0, 0, level - z + 0.016, 0.115, 0.025, 0.008, slate);
    for (const s of sides) {
      const y = s * 0.106;
      truss(put, -0.165, y, -0.018, 0.103, -0.018, 0.04, 0.009, alu, 12);
      motor(put, -nip, 0.043 * s, 0, s);
      hub(put, -nip, y, 0, 0.031, s, graphite);
      hub(put, 0.089, y, -0.018, 0.019, s, slate);
      belt(bar, -nip, y + 0.015 * s, 0, 0.089, -0.018, 0.022, black);
      for (let i = 0; i < 9; i++)
        put(
          -0.091 + i * 0.02,
          y + s * 0.006,
          -0.03,
          0.006,
          0.006,
          0.006,
          slate,
          0,
          shapes.roller,
        );
    }
    put(-0.177, 0, 0.008, 0.039, 0.067, 0.034, black);
    put(-0.2, 0, 0.008, 0.013, 0.029, 0.029, slate, 0, shapes.wheel);
  });
  shaft(head, updates, -nip, 0, 0, r, 0.116, "upper", graphite);
  attach(hood, (put, bar) => {
    for (const s of sides) {
      const y = s * 0.084;
      truss(put, 0, y, 0.004, 0.192, 0.02, 0.033, 0.006, alu, 6);
      bar(0.022, y, -0.025, 0.184, y, -0.028, 0.009, alu);
      bar(0.109, y, -0.028, 0.19, y, 0.025, 0.008, alu);
      for (const h of [-0.029, 0, 0.029])
        hub(put, 0.185, y, h, 0.011, s, slate);
      hub(put, 0.02, y, -0.016, 0.019, s, black);
    }
  });
  for (const h of [-0.029, 0, 0.029])
    shaft(hood, updates, 0.185, 0, h, 0.0127, 0.153, "lower", h ? black : gold);
  updates.push((q) => {
    hook.rotation.z = q.hopper.dye.angle;
    head.rotation.z = q.turretYaw;
    hood.rotation.y = -q.hoodAngle;
  });
  cover(root, updates, H, fw, x);
  cover(root, updates, H, fw, x, 0, rear);
}
