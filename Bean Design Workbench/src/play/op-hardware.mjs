import { webPlate } from "./hardware.mjs";
import * as T from "three";
// OPR25 A20, A60 and OPR26-B A10/A41. Lengths in metres.
// Bore spacing, cable anchors and installed poses are reconstruction estimates.
const alloy = 0xb7c1c9,
  blue = 0x145cb9,
  ink = 0x1d232e,
  steel = 0x646d79,
  signs = [-1, 1],
  pi = Math.PI;
const cache = new Map();
export function sheet(w, h, t, holes = []) {
  const key = JSON.stringify([w, h, t, holes]);
  if (cache.has(key)) return cache.get(key);
  const path = new T.Shape();
  path.moveTo(-w / 2, -h / 2);
  path.lineTo(w / 2, -h / 2);
  path.lineTo(w / 2, h / 2);
  path.lineTo(-w / 2, h / 2);
  path.closePath();
  for (const [x, y, r] of holes) {
    const c = new T.Path();
    c.absarc(x, y, r, 0, pi * 2, true);
    path.holes.push(c);
  }
  const g = new T.ExtrudeGeometry(path, {
    depth: t,
    bevelEnabled: false,
    curveSegments: 14,
  }).translate(0, 0, -t / 2);
  g.userData = { holes };
  cache.set(key, g);
  return g;
}
export function lightningAux(root, updates, kit, tools) {
  const { group, hub, motor, attach, truss } = tools,
    { post, roller } = kit.shapes;
  const cradle = group(root, 0.093, 0, 0.255);
  cradle.name = "Coral cradle";
  for (const s of signs) {
    attach(cradle, (put, bar) => {
      for (let j = 0; j < 9; j++) {
        const a = (s * (j + 0.5) * pi) / 19;
        put(
          0,
          0.068 * Math.sin(a),
          0.018 - 0.068 * Math.cos(a),
          0.107,
          0.012,
          0.006,
          ink,
          [a, 0, 0],
        );
      }
      for (const x of [-0.039, 0.039]) {
        put(x, s * 0.075, 0.014, 0.023, 0.014, 0.023, steel);
        put(x, s * 0.066, 0.014, 0.011, 0.006, 0.011, 0xe52927, 0, roller);
        bar(x, s * 0.077, 0.003, x, s * 0.088, -0.087, 0.008, ink);
      }
    }).name =
      s > 0 ? "P200-R1 · Cradle and sensors" : "P201-R1 · Cradle and sensors";
  }
  // The lightweight inspector uses the drawing frame. Present the A60
  // guides out of -Y, the same +Y side as the rotated match assembly.
  const frame = group(root, 0.094, -0.195, 0.193),
    arm = group(frame),
    spool = group(frame, -0.085, 0, 0.065);
  frame.rotation.z = -pi / 2;
  frame.name = "Climber winch";
  arm.name = "Climber arm";
  spool.name = "Winch drum";
  attach(frame, (put, bar) => {
    for (const s of signs) {
      truss(put, 0, s * 0.041, 0, -0.085, 0.065, 0.064, 0.008, alloy, 5);
      hub(put, 0, s * 0.044, 0, 0.027, s);
      hub(put, -0.085, s * 0.044, 0.065, 0.033, s);
    }
    motor(put, -0.061, 0, 0.011, -1);
    put(-0.085, 0.015, 0.103, 0.055, 0.01, 0.012, ink, [0, 0.29, 0]);
  }).name = "P600-R2 · Winch plates and pawl";
  attach(spool, (put) => {
    put(0, 0, 0, 0.01905, 0.066, 0.01905, steel, 0, roller);
    for (let i = 0; i < 14; i++) {
      let a = (i * pi) / 7;
      put(
        0.031 * Math.cos(a),
        0.031,
        0.031 * Math.sin(a),
        0.008,
        0.008,
        0.01,
        ink,
        [0, -a, 0],
      );
    }
    put(0, 0.031, 0, 0.059, 0.006, 0.059, steel, 0, roller);
    for (let i = 0; i < 13; i++)
      put(0, -0.026 + 0.0033 * i, 0, 0.025, 0.0032, 0.025, 0x4776ab, 0, roller);
  });
  attach(arm, (put, bar) => {
    truss(put, 0, 0, 0, 0.399, 0.01, 0.051, 0.038, alloy, 11);
    truss(put, 0.346, 0, 0.01, 0.482, -0.05, 0.041, 0.023, steel, 5);
    put(0.491, 0, -0.051, 0.08, 0.027, 0.039, ink, [0, 0.26, 0]);
    for (const s of signs) {
      let a = 0.29 + (0.102 * (s + 1)) / 2;
      bar(a, 0, 0, a + 0.021, 0, -0.111, 0.024, alloy);
      bar(a + 0.021, 0, -0.111, a + 0.01, 0, -0.181, 0.024, ink);
      bar(a + 0.01, 0, -0.181, a - 0.016, 0, -0.208, 0.017, ink);
      for (const u of [-0.016, 0.016])
        put(a + u, 0, 0, 0.009, 0.057, 0.009, steel, 0, roller);
    }
    truss(put, 0.108, 0, 0, 0.063, -0.073, 0.024, 0.018, alloy, 2);
    hub(put, 0.063, 0.006, -0.073, 0.015, 1);
  }).name = "P604-R2 · Cage arm and guides";
  const cord = attach(frame, (put) =>
    put(0, 0, 0.5, 0.003175, 0.003175, 1, 0x2d78e5, 0, post),
  );
  cord.name = "Winch line";
  updates.push((q) => {
    const a =
      ((q.inspector?.climber ??
        96 - 64 * (q.hang?.reach || 0) + (48 * (q.hang?.up || 0)) / 0.24) *
        pi) /
      180;
    arm.rotation.y = -a;
    const eye = new T.Vector3(0.063, 0, -0.073).applyAxisAngle(
      new T.Vector3(0, 1, 0),
      -a,
    );
    const vector = eye.clone().sub(spool.position),
      length = vector.length();
    cord.position.copy(spool.position);
    cord.scale.z = length;
    cord.quaternion.setFromUnitVectors(
      new T.Vector3(0, 0, 1),
      vector.clone().normalize(),
    );
    spool.rotation.y = -length / 0.009525;
    root.userData.line = [length, eye.cross(vector.normalize()).length()];
  });
}
export function feed26(root, updates, kit, tools, x, cy) {
  const { group, attach, hub, motor } = tools,
    { shaft, shapes } = kit;
  const bed = group(root);
  bed.name = "Silicone conveyor";
  for (let i = 0; i < 11; i++) {
    const short = i < 5,
      u = 0.302 - 0.042 * i,
      y = short ? (i < 3 ? 0.113 : 0.072) : 0;
    const drum = shaft(
      bed,
      updates,
      u,
      y,
      0.19 + u * 0.067,
      0.01905,
      short ? (i < 3 ? 0.378 : 0.46) : 0.61,
      "feed",
      0x292d32,
    );
    drum.name =
      (short ? (i < 3 ? "P408" : "P409") : "P402") + " · Silicone roller";
  }
  attach(bed, (put, bar) => {
    for (const s of signs) {
      put(0.074, 0.314 * s, 0.193, 0.518, 0.008, 0.063, alloy, [0, -0.061, 0]);
      for (let j = 0; j < 11; j++) {
        let u = 0.302 - 0.042 * j;
        if (s === -1 && j >= 6) continue;
        hub(put, u, 0.318 * s, 0.19 + u * 0.067, 0.017, s);
      }
      for (let j = 0; j < 10; j++) {
        let a = ((j + 0.5) * pi) / 20;
        put(
          x - 0.094 * Math.sin(a),
          cy + s * 0.083,
          0.39 - 0.12 * Math.cos(a),
          0.021,
          0.013,
          0.013,
          steel,
          [0, a, 0],
        );
      }
      put(x, cy + s * 0.086, 0.345, 0.145, 0.005, 0.118, 0x909aa7);
      bar(
        x - 0.09,
        cy + s * 0.083,
        0.362,
        x - 0.196,
        s * 0.277,
        0.21,
        0.016,
        alloy,
      );
    }
    for (let j = 0; j < 2; j++) {
      const y = cy + 0.016 + 0.113 * j;
      put(0.057, y, 0.226, 0.35, 0.032, 0.009, ink);
      for (let k = 0; k < 20; k++)
        put(-0.108 + 0.0174 * k, y, 0.232, 0.003, 0.032, 0.003, steel);
    }
    bar(-0.237, 0.287, 0.246, -0.105, cy + 0.102, 0.278, 0.018, alloy);
    bar(-0.207, 0.312, 0.238, -0.018, cy + 0.155, 0.246, 0.009, steel);
    motor(put, -0.245, 0.11, 0.241, 1);
  });
  const kick = group(bed, -0.122, cy + 0.109, 0.29);
  kick.name = "P159-R1 · Vertical kicker";
  attach(kick, (put) => {
    put(0, 0, 0, 0.0127, 0.0127, 0.19, steel, 0, shapes.post);
    for (const h of [-0.034, 0.034]) {
      put(0, 0, h, 0.064, 0.064, 0.032, blue, 0, shapes.post);
      put(0.03, 0, h, 0.006, 0.005, 0.032, ink);
    }
  });
  updates.push((q) => (kick.rotation.z = -q.belt));
  for (const s of signs)
    shaft(
      bed,
      updates,
      x - 0.072,
      cy + s * 0.047,
      0.353,
      0.0254,
      0.03,
      "feed",
      ink,
    );
}
function gearRing() {
  if (!cache.has("gear")) {
    const s = new T.Shape(),
      h = new T.Path();
    s.absarc(0, 0, 0.125, 0, 2 * pi);
    h.absarc(0, 0, 0.108, 0, 2 * pi, true);
    s.holes.push(h);
    const g = new T.ExtrudeGeometry(s, {
      depth: 0.00635,
      bevelEnabled: false,
      curveSegments: 48,
    }).translate(0, 0, -0.003175);
    g.userData.holes = [[0, 0, 0.108]];
    g.userData.profile = true;
    cache.set("gear", g);
  }
  return cache.get("gear");
}
export function opRace(
  root,
  head,
  hood,
  slide,
  updates,
  kit,
  tools,
  x,
  y,
  z,
  level,
) {
  const { attach, group } = tools,
    { shapes } = kit;
  const ring = group(root, x, y, level);
  ring.name = "Turntable";
  attach(ring, (put) => {
    const h = [[0, 0, 0.1016]];
    for (let n = 0; n < 16; n++)
      h.push([
        0.118 * Math.cos((n * pi) / 8),
        0.118 * Math.sin((n * pi) / 8),
        0.0034,
      ]);
    put(
      0,
      0,
      -0.01,
      1,
      1,
      1,
      alloy,
      0,
      sheet(0.258, 0.258, 0.00635, h),
      "P150",
    );
    for (let n = 0; n < 16; n++)
      put(
        0.118 * Math.cos((n * pi) / 8),
        0.118 * Math.sin((n * pi) / 8),
        -0.005,
        0.009,
        0.005 + 0.004,
        0.005,
        steel,
        0,
        shapes.post,
      );
  });
  attach(head, (put) => {
    put(0, 0, level - z + 0.007, 1, 1, 1, steel, 0, gearRing(), "P106");
    for (let i = 0; i < 100; i++) {
      const a = (i * pi) / 50;
      put(
        0.127 * Math.cos(a),
        0.127 * Math.sin(a),
        level - z + 0.007,
        0.006,
        0.004,
        0.00635,
        alloy,
        a,
      );
    }
    for (const s of signs) {
      const holes = [
        [-0.054, 0, 0.013],
        [0, 0, 0.017],
        [0.045, 0.003, 0.01],
        [-0.03, 0.022, 0.003],
        [0.043, -0.023, 0.003],
      ];
      put(
        -0.016,
        s * 0.104,
        -0.021,
        1,
        1,
        1,
        ink,
        [pi / 2, 0, 0],
        sheet(0.164, 0.076, 0.003175, holes),
        "P105-R1",
      );
    }
  });
  attach(hood, (put) => {
    for (let i = 0; i < 24; i++) {
      const a = -0.84 + (i * 2 * pi) / 155;
      put(
        0.147 * Math.cos(a),
        -0.111,
        0.147 * Math.sin(a),
        0.009,
        0.007,
        0.004,
        ink,
        [0, -a, 0],
        undefined,
        "P110-R1",
      );
    }
  });
  for (const s of signs) {
    const rack = group(slide, 0, s * 0.305, 0.208);
    rack.name = "Intake rack";
    attach(rack, (put) => {
      put(0.414, 0, 0, 0.376, 0.012, 0.009, alloy);
      for (let j = 0; j < 37; j++)
        put(0.233 + 0.00997 * j, 0, -0.007, 0.0048, 0.012, 0.007, steel);
    });
    const pin = group(root, 0.287, s * 0.305, 0.179);
    pin.name = "Extension pinion";
    attach(pin, (put) => {
      put(0, 0, 0, 0.034, 0.016, 0.034, steel, 0, shapes.roller, "P551");
      for (let j = 0; j < 12; j++)
        put(
          0.019 * Math.sin((j * pi) / 6),
          0,
          0.019 * Math.cos((j * pi) / 6),
          0.005,
          0.015,
          0.006,
          alloy,
          [0, (j * pi) / 6, 0],
        );
    });
    updates.push((q) => (pin.rotation.y = slide.position.x / 0.01905));
  }
}

// Profile tracing uses the dimensioned extents of OPR25 sheets 146,
// 157, 195 and OPR26-B sheets 111–112. Small cutouts are approximate.
function profile(coords, holes, windows, depth) {
  const poly = (pts) => pts.map(([x, y]) => new T.Vector2(x, y));
  const s = new T.Shape(poly(coords));
  for (const window of windows) s.holes.push(new T.Path(poly(window)));
  for (const [x, y, r] of holes) {
    const circle = new T.Path();
    circle.absarc(x, y, r, 0, 2 * pi, true);
    s.holes.push(circle);
  }
  const g = new T.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: false,
    curveSegments: 10,
  }).translate(0, 0, -depth / 2);
  g.userData = { holes, profile: true };
  return g;
}
function rect(x, y) {
  return [
    [-x, -y],
    [x, -y],
    [x, y],
    [-x, y],
  ];
}
export function spars(put, x, y, z, moving) {
  const key = moving ? "P312" : "P301";
  if (!cache.has(key)) {
    const L = (moving ? 36.63 : 38) * 0.0254,
      w = 0.0508,
      d = moving ? 0.0254 : 0.0508,
      t = 0.003175,
      parts = [];
    for (let side = 0; side < 2; side++) {
      const H = side ? d : w,
        windows = [],
        holes = [],
        step = (L - 0.21) / 34;
      if (!moving || side === 0)
        for (let j = -17; j <= 17; j++) {
          const mid = j * step,
            f = j % 2 ? 1 : -1,
            a = 0.016 * f;
          if (!moving && Math.abs(j) < 2) {
            if (!j) holes.push([0, 0, 0.0145]);
            continue;
          }
          windows.push([
            [mid - 0.0168, -a],
            [mid + 0.0168, -a],
            [mid, a],
          ]);
        }
      for (const k of signs)
        for (let j = 0; j < 5; j++) {
          const u = k * (L * 0.5 - 0.013 - 0.017 * j);
          holes.push([u, 0.006, 0.0026], [u, -0.006, 0.0026]);
        }
      const g = profile(
        rect(L * 0.5, H * 0.5 - (side ? t : 0)),
        holes,
        windows,
        t,
      );
      for (const k of signs)
        parts.push(
          side
            ? g
                .clone()
                .rotateY(-pi / 2)
                .translate((k * (w - t)) / 2, 0, 0)
            : g
                .clone()
                .rotateZ(pi / 2)
                .rotateX(pi / 2)
                .translate(0, (k * (d - t)) / 2, 0),
        );
    }
    const a = parts.flatMap((g) => [...g.attributes.position.array]);
    const body = new T.BufferGeometry();
    body.setAttribute("position", new T.Float32BufferAttribute(a, 3));
    body.userData.profile = true;
    cache.set(key, body);
  }
  put(x, y, z, 1, 1, 1, alloy, 0, cache.get(key), key);
}
export function crossPlate(put) {
  if (!cache.has("P350-R1")) {
    const pts = [
      [0, -0.2159],
      [0.105, -0.2159],
      [0.15, -0.134],
      [0.15, 0.134],
      [0.105, 0.2159],
      [0, 0.2159],
      [0, 0.19],
      [0.081, 0.19],
      [0.103, 0.132],
      [0.103, -0.132],
      [0.081, -0.19],
      [0, -0.19],
    ];
    const windows = [],
      holes = [];
    for (let j = 0; j < 9; j++) {
      const y = (j - 4) * 0.027,
        x = j % 2 ? 0.109 : 0.144;
      windows.push([
        [x, y - 0.02],
        [x, y + 0.02],
        [0.253 - x, y],
      ]);
    }
    for (const s of signs)
      for (let i = 0; i < 4; i++)
        holes.push([0.013 + 0.017 * i, 0.203 * s, 0.0035]);
    cache.set("P350-R1", profile(pts, holes, windows, 0.009525));
  }
  put(-0.12, 0, 1.121, 1, 1, 1, alloy, 0, cache.get("P350-R1"), "P350-R1");
}
export function slideWeb(put, y, side) {
  const key = side ? "P511" : "P512";
  if (!cache.has(key)) {
    const L = side ? 0.57371 : 0.57386;
    const pts = side
      ? [
          [0, 0],
          [0.53, 0],
          [L, 0.076],
          [0.525, 0.2277],
          [0.495, 0.2277],
          [0.44, 0.185],
          [0.389, 0.178],
          [0.383, 0.147],
          [0.457, 0.078],
          [0.44, 0.047],
          [0.016, 0.047],
        ]
      : [
          [0, 0],
          [0.552, 0],
          [L, 0.071],
          [0.538, 0.1356],
          [0.443, 0.1356],
          [0.465, 0.063],
          [0.013, 0.063],
        ];
    const holes = [
      [0.505, 0.078, 0.01905],
      [0.481, 0.095, 0.003],
      [0.531, 0.07, 0.003],
      [0.518, 0.046, 0.003],
      [0.455, 0.119, 0.0035],
      [0.014, 0.025, 0.003],
    ];
    if (side) holes.push([0.503, 0.204, 0.004], [0.416, 0.159, 0.004]);
    const windows = side
      ? [
          [
            [0.464, 0.13],
            [0.5, 0.193],
            [0.529, 0.129],
          ],
        ]
      : [];
    cache.set(key, profile(pts, holes, windows, 0.005994).rotateX(pi / 2));
  }
  put(0.095, y, 0.205, 1, 1, 1, 0x96b9ca, 0, cache.get(key), key);
}

// Lightning's fork is a pair of waterjet plates around a common belt drive.
// The open U faces the scoring end. Keep all four treads on the two shafts.
export function lightningFork(hand, updates, kit, tools) {
  const { post, roller } = kit.shapes,
    { attach, hub } = tools;
  const cobalt = 0x123fc4;
  const ring = (r) =>
    Array.from({ length: 48 }, (_, i) => [
      r * Math.cos((i * pi) / 24),
      r * Math.sin((i * pi) / 24),
    ]);
  if (!cache.has("op-spoke")) {
    const windows = [];
    for (let i = 0; i < 10; i++) {
      const a = (i * pi) / 5,
        pt = (r, d) => [r * Math.cos(a + d), r * Math.sin(a + d)];
      windows.push([
        pt(0.012, -0.18),
        pt(0.032, -0.258),
        pt(0.032, 0),
        pt(0.032, 0.258),
        pt(0.012, 0.18),
      ]);
    }
    cache.set(
      "op-spoke",
      profile(ring(0.0381), [[0, 0, 0.0064]], windows, 0.0254),
    );
    const outline = [
      [-0.118, -0.068],
      [-0.046, -0.068],
      [0.019, -0.111],
      [0.069, -0.111],
      [0.081, -0.102],
      [0.081, -0.081],
      [0.061, -0.069],
      [0.011, -0.061],
      [-0.023, -0.037],
      [-0.031, 0],
      [-0.023, 0.037],
      [0.011, 0.061],
      [0.061, 0.069],
      [0.081, 0.081],
      [0.081, 0.102],
      [0.069, 0.111],
      [0.019, 0.111],
      [-0.046, 0.068],
      [-0.118, 0.068],
    ];
    const holes = [
        [-0.094, 0, 0.012],
        [-0.052, 0, 0.009],
      ],
      cuts = [];
    for (const k of signs) {
      holes.push(
        [0.058, k * 0.092, 0.007],
        [-0.099, 0.054 * k, 0.004],
        [-0.045, k * 0.054, 0.003],
        [-0.017, k * 0.062, 0.003],
      );
      cuts.push(
        ...[
          [
            [-0.108, 0.021],
            [-0.078, 0.019],
            [-0.081, 0.056],
          ],
          [
            [-0.07, 0.017],
            [-0.051, 0.047],
            [-0.071, 0.056],
          ],
          [
            [-0.061, 0.015],
            [-0.037, 0.011],
            [-0.042, 0.048],
          ],
          [
            [-0.029, 0.051],
            [0.009, 0.074],
            [0.032, 0.101],
          ],
          [
            [0.019, 0.075],
            [0.04, 0.079],
            [0.036, 0.096],
          ],
        ].map((t) => t.map(([x, y]) => [x, y * k])),
      );
    }
    cache.set("op-fork", profile(outline, holes, cuts, 0.0048));
  }
  attach(hand, (put, bar) => {
    for (const s of signs) {
      put(
        0,
        0,
        0.022 * s,
        1,
        1,
        1,
        alloy,
        0,
        cache.get("op-fork"),
        null,
        "Pocketed fork plate",
      );
      const y = 0.092 * s;
      put(0.058, y, 0, 0.0127, 0.0127, 0.13, steel, 0, post, "P341");
      put(0.058, y, 0, 0.043, 0.043, 0.019, ink, 0, post);
      put(-0.053, 0.044 * s, 0, 0.031, 0.031, 0.039, ink, 0, post);
      for (const k of signs) {
        bar(
          -0.053,
          0.044 * s + 0.015 * k,
          0,
          0.058,
          y + 0.016 * k,
          0,
          0.005,
          ink,
        );
        put(0.058, y, 0.029 * k, 0.025, 0.025, 0.008, steel, 0, post);
        put(0.058, y, 0.064 * k, 0.015, 0.015, 0.004, alloy, 0, post);
        put(-0.099, 0.054 * s, 0.024 * k, 0.01, 0.01, 0.005, steel, 0, post);
      }
      hub(put, -0.098, 0.068 * s, 0, 0.023, s);
    }
    put(-0.098, 0, 0, 0.018, 0.161, 0.018, alloy, 0, roller);
    put(-0.054, 0, -0.059, 0.052, 0.052, 0.068, ink, 0, post);
    put(-0.054, 0, -0.027, 0.057, 0.057, 0.01, steel, 0, post);
  });
  for (const s of signs) {
    const spin = attach(hand, (put) => {
      for (const h of signs) {
        put(
          0,
          0,
          0.049 * h,
          1,
          1,
          1,
          cobalt,
          0,
          cache.get("op-spoke"),
          null,
          "AndyMark 50A grip",
        );
        put(0, 0, 0.049 * h, 0.019, 0.019, 0.027, steel, 0, post);
      }
    });
    spin.name = "grip";
    spin.position.set(0.058, 0.092 * s, 0);
    updates.push((q) => (spin.rotation.z = s * (q.rotor + q.belt)));
  }
}

export function lightningDress(root, kit, tools) {
  const { attach } = tools,
    { post, roller } = kit.shapes;
  const blueSkin = 0xb6d5e7;
  attach(root, (put, bar) => {
    for (const k of signs) {
      const y = 0.177 * k;
      // Bent three-sided corner skins with an inboard return.
      const panel = (x1, y1, x2, y2) =>
        put(
          (x1 + x2) / 2,
          ((y1 + y2) * k) / 2,
          0.213,
          Math.hypot(x2 - x1, y2 - y1),
          0.003,
          0.137,
          blueSkin,
          k * Math.atan2(y2 - y1, x2 - x1),
        );
      const face = [
        [-0.399, 0.129],
        [-0.399, 0.262],
        [-0.311, 0.351],
        [-0.085, 0.351],
        [-0.085, 0.247],
        [-0.23, 0.129],
      ];
      const inset = [
        [-0.35, 0.129],
        [-0.35, 0.228],
        [-0.311, 0.351],
        [-0.085, 0.351],
        [-0.085, 0.247],
        [-0.23, 0.129],
      ];
      for (let i = 0; i < 3; i++) {
        const tri = new T.BufferGeometry(),
          xyz = [];
        for (const [row, j, h] of [
          [face, i, 0.145],
          [face, i + 1, 0.145],
          [inset, i, 0.282],
          [inset, i, 0.282],
          [face, i + 1, 0.145],
          [inset, i + 1, 0.282],
        ]) {
          xyz.push(row[j][0], row[j][1] * k, h);
        }
        tri.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
        put(0, 0, 0, 1, 1, 1, blueSkin, 0, tri, null, "Folded corner guard");
      }
      panel(-0.085, 0.351, -0.085, 0.267);
      const top = inset;
      put(
        0,
        0,
        0.282,
        1,
        1,
        1,
        blueSkin,
        0,
        profile(
          top.map(([x, v]) => [x, v * k]),
          [],
          [],
          0.002,
        ),
      );
      bar(-0.327, 0.226 * k, 0.261, -0.092, y, 0.638, 0.024, alloy);
      bar(-0.087, y, 0.632, -0.019, 0.26 * k, 0.204, 0.023, alloy);
      bar(-0.019, 0.26 * k, 0.204, 0.108, 0.26 * k, 0.194, 0.022, alloy);
      put(-0.079, y, 0.623, 0.046, 0.043, 0.046, steel, 0, roller);
      put(-0.079, y, 0.623, 0.029, 0.051, 0.029, alloy, 0, roller);
      bar(-0.346, 0.226 * k, 0.265, -0.11, y, 0.638, 0.008, steel);
      for (let j = 0; j < 18; j++)
        put(
          -0.336 + 0.013 * j,
          (0.225 - 0.0027 * j) * k,
          0.283 + 0.0207 * j,
          0.007,
          0.009,
          0.009,
          0xf5ecba,
          [0, -1, 0],
        );
      for (const z of [0.164, 0.22, 0.968, 1.048, 1.079]) {
        put(-0.092, 0.202 * k, z, 0.01, 0.008, 0.01, steel, 0, roller);
        put(
          -0.118,
          0.177 * k,
          z,
          0.006,
          0.008,
          0.008,
          ink,
          0,
          kit.shapes.wheel,
        );
      }
      for (let i = 0; i < 4; i++)
        put(-0.095, 0.212 * k, 1.057 + 0.012 * i, 0.021, 0.008, 0.007, steel);
    }
    for (const s of signs) {
      put(-0.068, 0.177 * s, 1.101, 0.104, 0.05, 0.026, alloy);
      put(-0.057, 0.179 * s, 1.096, 0.024, 0.058, 0.024, steel, 0, roller);
      put(-0.057, 0.179 * s, 1.096, 0.011, 0.064, 0.011, ink, 0, roller);
      for (let i = 0; i < 4; i++)
        put(
          -0.104 + 0.014 * i,
          s * 0.205,
          1.101,
          0.006,
          0.008,
          0.006,
          ink,
          0,
          roller,
        );
    }
    put(
      -0.094,
      0,
      1.097,
      0.385,
      0.043,
      0.049,
      alloy,
      [pi / 2, 0, pi / 2],
      webPlate(11),
    );
    for (let i = -7; i <= 7; i++)
      put(
        -0.117,
        i * 0.023,
        1.094,
        0.005,
        0.008,
        0.008,
        ink,
        0,
        kit.shapes.wheel,
      );
    // RSL and stepped bezel on the outboard mast tab.
    const x = -0.089,
      y = -0.222;
    put(x, y, 0.74, 0.051, 0.059, 0.018, ink);
    for (const [z, r, h, c] of [
      [0.76, 0.026, 0.038, ink],
      [0.784, 0.027, 0.012, steel],
      [0.799, 0.026, 0.018, 0xff8900],
      [0.813, 0.022, 0.01, 0xffa511],
      [0.822, 0.014, 0.008, 0xff8a00],
    ])
      put(x, y, z, 2 * r, 2 * r, h, c, 0, post);
  }).name = "Lightning shields and status light";
}
