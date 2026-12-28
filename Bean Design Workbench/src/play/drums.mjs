// REBUILT competition revisions. Measured component diameters use the team
// binders. Frame coordinates, pulley spacing, colors and joint fits are
// visual estimates. Keep the outlet and floor in the live ball-path frame.
import * as T from "three";
import { bedHeight, outlet } from "./machine.mjs";
const black = 0x101115,
  graphite = 0x24252a,
  grey = 0x42444a,
  al = 0xbec1c5,
  light = 0xe3e4e1,
  gold = 0xe9b846,
  blue = 0x1564ba,
  pink = 0x942750,
  mauve = 0x675267,
  yellow = 0xffdc19;
const sides = [-1, 1],
  { cos, sin } = Math;
const glass = (opacity) =>
  new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    transparent: true,
    opacity,
    depthWrite: false,
    roughness: 0.4,
  });
const clear = glass(0.2),
  smoke = glass(0.62),
  veil = glass(0.34),
  net = glass(0.48),
  whiteNet = glass(0.84);
function plate(put, y, points, c, d = 0.006, holes = []) {
  const polygon = new T.Shape(points.map(([x, z]) => new T.Vector2(x, z)));
  for (const hole of holes)
    polygon.holes.push(new T.Path(hole.map(([x, z]) => new T.Vector2(x, z))));
  const g = new T.ExtrudeGeometry(polygon, { depth: d, bevelEnabled: false })
    .translate(0, 0, -d / 2)
    .rotateX(Math.PI / 2);
  put(0, y, 0, 1, 1, 1, c, 0, g);
}
// Single-line cut vinyl applied to a front face or a pair of side panels.
const strokes = {
  V: "001620",
  G: "200006262313",
  X: "0026 2006",
  D: "00061625211000",
  O: "0006262000",
  W: "0006132620",
  N: "06002620",
  P: "0600202303",
  U: "00062620",
  R: "0600202303 1326",
  B: "0006262000 0323",
  E: "20000626 0313",
  A: "06002026 0323",
  M: "0600132026",
  T: "0020 1016",
  L: "000626",
  S: "200003232606",
  C: "20000626",
  I: "0020 1016 0626",
  H: "0006 2026 0323",
  J: "20260603",
  K: "0600 200326",
  F: "060020 0313",
  Y: "001320 1316",
};
export function lettering(
  bar,
  str,
  offset,
  z,
  width,
  height,
  color,
  fixed,
  side = 0,
  thickness = 0.005,
) {
  const step = width / (str.length * 3 - 1);
  for (let j = 0; j < str.length; j++)
    for (const line of (strokes[str[j]] || "").split(" ")) {
      const pt = (i) => {
        const u = offset - width / 2 + (j * 3 + Number(line[i])) * step,
          h = z + (0.5 - Number(line[i + 1]) / 6) * height;
        return side ? [-side * u, side * fixed, h] : [fixed, u, h];
      };
      for (let i = 2; i < line.length; i += 2)
        bar(...pt(i - 2), ...pt(i), thickness, color);
    }
}
export function drums(b, root, updates, kit, tools) {
  const { group, attach, truss, belt, motor } = tools,
    { shapes } = kit;
  const t = b.m.teamModel,
    { id, assembly: a, width } = t,
    { x, z, flywheel: r, clearance } = outlet(t);
  const wind = id === "windup26",
    poof = id === "poofs26",
    jack = id === "reblitz",
    omega = id === "omega26",
    valor = id === "downpour",
    bear = id === "bear26";
  const frame = wind ? 0x747780 : omega ? pink : graphite;
  const h = width / 2;
  const cyl = (p, x, y, z, r, w, c) =>
    p(x, y, z, r * 2, w, r * 2, c, 0, shapes.roller);
  function cap(p, u, y, v, R, k, color = al) {
    cyl(p, u, y, v, R, 0.012, black);
    cyl(p, u, y + 0.007 * k, v, R * 0.76, 0.004, color);
    cyl(p, u, y + 0.011 * k, v, R * 0.4, 0.005, black);
    cyl(p, u, y + 0.014 * k, v, 0.0038, 0.004, al);
  }
  function roll(
    parent,
    u,
    v,
    R,
    w,
    color,
    signal,
    scale = 1,
    n = 1,
    fill = 0.76,
    band = grey,
  ) {
    const rotor = attach(parent, (p) => {
      cyl(p, 0, 0, 0, n === 1 ? R * 0.72 : 0.009, w + 0.021, al);
      for (let i = 0; i < n; i++) {
        const len = (w / n) * (n === 1 ? 0.985 : fill),
          s = w * ((i + 0.5) / n - 0.5);
        cyl(p, 0, s, 0, R, len, color);
        p(0, s, R - 0.0006, R * 0.21, len, 0.002, band);
        if (n < 6)
          for (const k of sides)
            cyl(p, 0, s + (k * len) / 2, 0, R * 0.94, 0.005, black);
      }
    });
    rotor.name =
      signal === "roller"
        ? "Intake roller"
        : signal === "belt"
          ? "Conveyor roller"
          : "Shooter roller";
    rotor.position.set(u, 0, v);
    updates.push((q) => (rotor.rotation.y = q[signal] * scale));
  }
  function canopy(aft, top, frontTop) {
    // Textile follows hopper inflation. The sloped nose of Re•Blitz leaves
    // a lower lip than the four straight rows of roof bindings.
    const roof = group(root, aft, 0, top);
    const roofSkin = attach(roof, (p) =>
      p(
        0.5,
        0,
        0,
        1,
        0.693,
        1,
        poof ? light : wind ? 0x303034 : jack ? 0x292a2c : 0x17191c,
        0,
        new T.PlaneGeometry(1, 1, 20, 20),
      ),
    );
    roofSkin.material = poof ? whiteNet : jack ? clear : wind ? net : veil;
    const bindings = attach(roof, (p) => {
      for (let i = 0; i < 20; i++) {
        const u = (i + 0.5) / 20;
        if (jack) {
          for (const j of sides) {
            p(u, j * 0.218, 0.005, 0.05, 0.008, 0.004, al);
            p(u, j * 0.334, 0.006, 0.05, 0.005, 0.006, 0x898e94);
          }
          p(u, 0, 0.003, 0.002, 0.685, 0.002, black);
        }
        for (const k of sides)
          p(u, k * 0.344, 0.001, 0.05, 0.007, 0.004, black);
      }
    });
    // Sparse woven strands are rendered as line segments during play. This
    // avoids thousands of tiny cylinders in close-up and wide views.
    const lattice = new T.WireframeGeometry(
      new T.PlaneGeometry(1, 0.69, 28, 28).translate(0.5, 0, 0.002),
    );
    const strands = new T.LineSegments(
      lattice,
      new T.LineBasicMaterial({
        color: poof ? 0x9b9b9b : black,
        opacity: 0.23,
        transparent: true,
        depthWrite: false,
      }),
    );
    roof.add(strands);
    const layers = [roofSkin, bindings, strands].map((node) => {
      node.frustumCulled = false;
      const attr = node.geometry.attributes.position;
      return { attr, base: attr.array.slice() };
    });
    let previous = -1,
      previousLength = -1;
    updates.push((q) => {
      roof.scale.x = q.hopper.front - aft;
      const lift = Math.max(0, q.hopper.crown - top);
      if (
        lift === previous &&
        (frontTop === top || roof.scale.x === previousLength)
      )
        return;
      previous = lift;
      previousLength = roof.scale.x;
      for (const { attr, base } of layers) {
        for (let i = 0; i < attr.count; i++) {
          const u = base[i * 3],
            v = base[i * 3 + 1] / 0.35;
          attr.setZ(
            i,
            base[i * 3 + 2] +
              lift * Math.min(1, Math.max(0, 8 * u * (1 - u) * (1 - v * v))) +
              (frontTop - top) *
                Math.max(0, 1 - ((1 - u) * roof.scale.x) / 0.12),
          );
        }
        attr.needsUpdate = true;
      }
    });
  }
  if (jack)
    return reBlitz(b, root, updates, kit, tools, { cyl, cap, roll, canopy });
  // Roller beds have a fixed exit tangent. Overload instead raises the
  // leading edge on retraction. Its four belt tracks drive over two axles.
  const bed = (u) => bedHeight(a, u) - 0.076;
  const floor = group(root, -0.112, 0, bed(-0.112));
  floor.name = poof ? "Tipping belt bed" : "Active roller floor";
  const length = 0.437;
  if (poof) {
    attach(floor, (p, bar) => {
      for (let j = 0; j < 4; j++) {
        const y = (j - 1.5) * 0.152;
        p(length / 2, y, -0.016, length, 0.143, 0.027, black);
        for (const s of sides)
          p(length / 2, y + s * 0.07, -0.017, length, 0.006, 0.027, grey);
      }
      for (const s of sides)
        truss(p, 0, s * 0.31, -0.01, length, -0.01, 0.043, 0.008, al, 12);
    });
    for (const u of [0, length])
      roll(floor, u, -0.018, 0.018, 0.616, grey, "belt", -2);
    const seams = attach(floor, (p) => {
      for (let j = 0; j < 4; j++)
        for (let i = 1; i <= 10; i++)
          p(i * 0.043, (j - 1.5) * 0.152, -0.002, 0.003, 0.133, 0.002, grey);
    });
    seams.name = "Upper belt run";
    const returns = attach(floor, (p) => {
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 10; i++)
          p(
            0.005 + i * 0.043,
            (j - 1.5) * 0.152,
            -0.031,
            0.003,
            0.133,
            0.003,
            grey,
          );
    });
    returns.name = "Lower belt return";
    updates.push((q) => {
      floor.rotation.y = -0.061 - 0.245 * (1 - q.deploy);
      const d = (((q.belt * 0.036) % 0.043) + 0.043) % 0.043;
      seams.position.x = -d;
      returns.position.x = d;
    });
  } else {
    const total = wind ? 14 : t.stages;
    const axles = Array.from({ length: total }, (_, i) => {
      const u = wind
        ? i < 9
          ? i * 0.025
          : 0.246 + (i - 9) * 0.047
        : (i * length) / (total - 1);
      const rubber = (omega && i >= 2 && i <= 4) || (valor && i >= 1 && i <= 3);
      const R = wind && i < 9 ? 0.0118 : bear ? 0.021 : rubber ? 0.026 : 0.022;
      const color = wind
        ? al
        : bear
          ? 0xced4d5
          : omega && !rubber
            ? mauve
            : black;
      const v = u * a.slope - R;
      roll(
        floor,
        u,
        v,
        R,
        0.607,
        color,
        "belt",
        (-0.036 / R) * (valor ? 1.32 - i * 0.052 : 1),
        rubber ? 13 : 1,
        0.78,
        wind ? al : grey,
      );
      return [u, v, R];
    });
    attach(floor, (p, bar) => {
      for (const k of sides) {
        const y = k * 0.315;
        const [u, v] = axles.at(-1);
        truss(p, 0, y, -0.02, u, v, 0.047, 0.008, valor ? gold : frame, total);
        for (const [xj, zj, R] of axles)
          cap(p, xj, y + 0.007 * k, zj, R * 0.73, k, grey);
        belt(bar, 0, y + 0.012 * k, -0.02, u, v, 0.012);
      }
    });
  }
  const drum = group(root, x, 0, z),
    hood = group(drum);
  drum.name = "Drum";
  hood.name = "Hood";
  roll(
    drum,
    0,
    0,
    r,
    0.609,
    wind ? 0x46474a : omega ? 0x393339 : 0x313339,
    "rotor",
    -1,
    1,
    1,
    grey,
  );
  const R = clearance + 0.074;
  updates.push((q) => (hood.rotation.y = -q.hoodAngle));
  // The bearing rows locate the narrow feeder throat beside the four-wide drum.
  const feeders = omega || valor || wind ? 3 : poof ? 2 : 1;
  const feedHeight = (j) => (feeders === 3 ? 0.285 : 0.337) + j * 0.053;
  for (let j = 0; j < feeders; j++) {
    const v = feedHeight(j);
    roll(
      root,
      x + 0.012 - j * 0.006,
      v,
      0.025,
      0.606,
      wind ? grey : graphite,
      "belt",
      -1.55,
      wind && j === 0 ? 11 : 1,
    );
  }
  attach(root, (p, bar) => {
    for (const k of sides) {
      const y = 0.315 * k;
      const rear = x - 0.059,
        motorX = x - 0.025;
      const leg = (u, v, U, V, w, n, c = frame) =>
        truss(p, u, y, v, U, V, w, 0.009, c, n);
      leg(rear, 0.164, rear, z + 0.039, 0.042, 8);
      leg(rear, 0.164, x + 0.135, 0.326, 0.043, 6);
      leg(x + 0.135, 0.326, x, z, 0.034, 5);
      leg(rear, z + 0.039, x, z, 0.038, 3);
      leg(x + 0.127, 0.179, x + 0.135, 0.326, 0.031, 4);
      leg(x, 0.337, x, z, 0.044, 4);
      leg(rear, 0.215, x + 0.073, z - 0.069, 0.032, 5);
      for (let j = 0; j < (omega || poof ? 3 : valor && k < 0 ? 1 : 2); j++) {
        const v = 0.239 + 0.066 * j;
        motor(p, motorX, y - k * 0.052, v, k);
        cap(
          p,
          motorX,
          y + k * 0.008,
          v,
          0.022,
          k,
          omega && j === 2 ? gold : grey,
        );
        belt(bar, motorX, y + k * (0.006 + 0.006 * j), v, x, z, 0.021);
      }
      cap(p, x, y + 0.014 * k, z, 0.032, k, omega ? pink : al);
      for (let j = 0; j < feeders; j++) {
        cap(p, x + 0.012 - j * 0.006, y + 0.014 * k, feedHeight(j), 0.017, k);
        belt(
          bar,
          x + 0.012 - j * 0.006,
          y + 0.01 * k,
          feedHeight(j),
          x + 0.109,
          0.265,
          0.014,
        );
      }
      if (omega) {
        if (k < 0)
          for (const v of [0.32, 0.504]) {
            p(rear, 0, v, 0.019, 0.64, 0.022, 0x705278);
            for (let j = 0; j < 25; j++)
              p(rear, -0.3 + 0.025 * j, v + 0.011, 0.006, 0.006, 0.002, black);
          }
        cap(p, x - 0.013, y + 0.025 * k, 0.37, 0.044, k, gold);
      }
      if (bear || poof) {
        const height = 0.495;
        p(x + 0.06, y + k * 0.014, height, 0.068, 0.035, 0.043, black);
        p(
          x + 0.095,
          y + k * 0.014,
          height,
          0.012,
          0.029,
          0.029,
          grey,
          0,
          shapes.wheel,
        );
        p(
          x + 0.103,
          y + k * 0.014,
          height,
          0.007,
          0.019,
          0.019,
          0x1f2b40,
          0,
          shapes.wheel,
        );
      }
    }
    if (bear) p(x + 0.029, 0, 0.419, 0.02, 0.61, 0.096, black);
    // The back of the shooter is accessible above the belly pan. Motor
    // looms return down the rear tube to the under-floor controller tray.
    const back = x - 0.056;
    p(back, 0, 0.189, 0.024, 0.637, 0.026, frame);
    p(back, 0, 0.296, 0.014, 0.638, 0.015, omega ? pink : black);
    if (!wind) p(back, 0, 0.238, 0.013, 0.343, 0.079, graphite);
    if (poof || wind) {
      for (const k of sides) {
        const py = 0.105 * k;
        truss(
          p,
          back - 0.006,
          py,
          0.175,
          back - 0.006,
          0.42,
          0.026,
          0.034,
          poof ? blue : grey,
          6,
        );
        p(back - 0.011, py, 0.266, 0.021, 0.044, 0.052, black);
        for (let i = 0; i < 3; i++)
          p(back - 0.026, py, 0.245 + 0.021 * i, 0.004, 0.017, 0.006, al);
      }
      p(back, 0, 0.408, 0.023, 0.641, 0.024, black);
      p(back + 0.014, 0, 0.345, 0.011, 0.336, 0.105, graphite);
    }
    if (bear) {
      p(back + 0.04, 0, 0.293, 0.007, 0.616, 0.189, graphite, [0, -0.34, 0]);
      for (let j = -3; j <= 3; j++)
        bar(
          back + 0.009,
          j * 0.091,
          0.383,
          back + 0.073,
          j * 0.091,
          0.205,
          0.007,
          grey,
        );
    }
    for (const k of sides) {
      for (let j = 0; j < 3; j++) {
        const y = k * (0.194 - 0.011 * j),
          c = j === 0 ? 0xa53021 : j === 1 ? black : 0x364150;
        bar(x - 0.025, y, 0.311, back - 0.025, y, 0.269, 0.006, c);
        bar(back - 0.025, y, 0.269, back - 0.019, y * 0.83, 0.202, 0.006, c);
        bar(
          back - 0.019,
          y * 0.83,
          0.202,
          x + 0.062,
          y * 0.71,
          0.143,
          0.006,
          c,
        );
      }
      p(back - 0.025, 0.183 * k, 0.268, 0.009, 0.047, 0.009, grey);
      if (poof) {
        p(back - 0.008, 0.255 * k, 0.356, 0.038, 0.082, 0.046, black);
        p(
          back - 0.029,
          0.255 * k,
          0.356,
          0.007,
          0.033,
          0.033,
          grey,
          0,
          shapes.wheel,
        );
        p(
          back - 0.034,
          0.255 * k,
          0.356,
          0.006,
          0.022,
          0.022,
          0x112336,
          0,
          shapes.wheel,
        );
      }
    }
    for (let j = 0; j <= (omega ? 3 : 4); j++) {
      const y = 0.607 * (j / (omega ? 3 : 4) - 0.5);
      bar(-0.105, y, 0.195, x + 0.036, y, 0.288, 0.008, frame);
      bar(x + 0.036, y, 0.288, x + 0.049, y, 0.378, 0.008, frame);
    }
  });
  // Bearricade's printed concave hood is intentionally rollerless.
  const count = bear ? 0 : poof ? 1 : valor ? 3 : 2;
  for (let i = 0; i < count; i++) {
    const angle = (valor ? 0.128 : 0.046) - 0.285 * i;
    roll(
      hood,
      (R + 0.024) * cos(angle),
      (R + 0.024) * sin(angle),
      0.0254,
      0.603,
      wind ? 0x36373c : grey,
      "rotor",
      r / 0.0254,
    );
  }
  attach(hood, (p, bar) => {
    for (const k of sides) {
      const y = k * 0.308;
      const c = valor ? gold : bear ? black : frame;
      for (const v of [-0.077, 0.053])
        truss(p, 0, y, 0, R + 0.027, v, 0.025, 0.006, c, 5);
      for (let i = 0; i < 7; i++) {
        const angle = -0.47 + i * 0.108,
          rad = R + 0.037;
        bar(
          rad * cos(angle),
          y,
          rad * sin(angle),
          rad * cos(angle + 0.108),
          y,
          rad * sin(angle + 0.108),
          0.012,
          c,
        );
        if (i % 2 === 0)
          bar(0, y, 0, rad * cos(angle), y, rad * sin(angle), 0.007, c);
      }
      for (let j = 0; j < count; j++) {
        const angle = (valor ? 0.128 : 0.046) - 0.285 * j;
        cap(
          p,
          (R + 0.024) * cos(angle),
          y + k * 0.008,
          (R + 0.024) * sin(angle),
          0.019,
          k,
          al,
        );
      }
      if (count) belt(bar, 0, y + k * 0.013, 0, R + 0.024, 0.01, 0.017);
    }
    if (bear) {
      const skin = [];
      for (const sign of [-1, 1])
        for (let j = 0; j <= 28; j++) {
          const theta = -0.615 + ((sign < 0 ? j : 28 - j) * 0.777) / 28,
            r = R + 0.004 * sign;
          skin.push([r * cos(theta), r * sin(theta)]);
        }
      plate(p, 0, skin, 0x474950, 0.607);
    }
    if (bear) {
      p(R + 0.01, 0, 0.037, 0.025, 0.613, 0.022, yellow);
      p(R + 0.037, 0, 0.016, 0.016, 0.62, 0.018, yellow);
      for (const k of sides) {
        p(R + 0.05, k * 0.306, 0.014, 0.09, 0.045, 0.044, black, [
          0,
          0,
          k * 0.16,
        ]);
        p(
          R + 0.096,
          k * 0.312,
          0.014,
          0.012,
          0.031,
          0.031,
          grey,
          0,
          shapes.wheel,
        );
        p(
          R + 0.104,
          k * 0.312,
          0.014,
          0.005,
          0.02,
          0.02,
          0x172338,
          0,
          shapes.wheel,
        );
      }
      for (let j = -15; j <= 15; j++)
        p(R + 0.046, 0.016 * j, 0.016, 0.003, 0.004, 0.004, graphite);
      for (let j = -2; j <= 2; j++)
        bar(
          R + 0.004,
          j * 0.106,
          -0.044,
          R + 0.004,
          j * 0.106,
          0.043,
          0.006,
          yellow,
        );
    }
    if (poof) {
      p(0.019, 0, 0.052, 0.017, 0.622, 0.007, blue);
      for (const k of sides)
        p(0.022, k * 0.166, 0.058, 0.022, 0.18, 0.007, blue);
    }
    if (valor) {
      p(R + 0.035, 0, 0.057, 0.02, 0.603, 0.084, black);
      lettering(
        bar,
        "DOWNPOUR",
        0,
        0.057,
        0.536,
        0.054,
        gold,
        R + 0.047,
        0,
        0.006,
      );
    }
  });
  // The carriage overlaps the fixed side sheets. Side skins slide with
  // their own hardware, leaving logos, holes and fasteners full size.
  const top = poof ? 0.55 : wind ? 0.526 : bear ? 0.541 : omega ? 0.516 : 0.545;
  const frontTop = omega ? 0.468 : top;
  const aft = omega ? -0.018 : -0.042;
  const wall = group(root);
  wall.name = "Hopper carriage";
  updates.push((q) => (wall.position.x = q.hopper.front));
  const panel = poof || valor || omega || wind ? smoke : clear;
  const tint = poof
    ? 0x171a20
    : valor
      ? black
      : omega
        ? 0x191419
        : wind
          ? 0x272932
          : 0xb9c4ca;
  const lower = bear ? 0.273 : 0.253;
  attach(root, (p, bar) => {
    for (const k of sides) {
      const y = 0.343 * k;
      if (!wind) bar(aft, y, 0.216, aft, y, top, 0.013, frame);
      bar(aft, y, top, 0.333, y, top, wind ? 0.007 : 0.014, black);
      bar(aft, y, 0.233, 0.335, y, lower, 0.014, frame);
      if (valor) {
        // Valor shield on the outboard pulley guard.
        plate(
          p,
          y,
          [
            [-0.301, 0.55],
            [-0.075, 0.55],
            [-0.096, 0.432],
            [-0.19, 0.254],
            [-0.301, 0.34],
          ],
          black,
        );
        const poly = [
          [-0.29, 0.514],
          [-0.25, 0.52],
          [-0.198, 0.522],
          [-0.14, 0.515],
          [-0.109, 0.5],
          [-0.115, 0.445],
          [-0.131, 0.405],
          [-0.16, 0.36],
          [-0.197, 0.316],
          [-0.234, 0.36],
          [-0.267, 0.41],
          [-0.282, 0.46],
          [-0.29, 0.514],
        ];
        poly.push(null, [-0.252, 0.46], [-0.197, 0.385], [-0.125, 0.51]);
        for (let i = 1; i < poly.length; i++)
          if (poly[i] && poly[i - 1]) {
            let [x0, z0] = poly[i - 1],
              [x1, z1] = poly[i];
            bar(x0, y + k * 0.008, z0, x1, y + k * 0.008, z1, 0.015, gold);
          }
        for (let i = 0; i < 4; i++) {
          const u = -0.11 + 0.105 * i;
          bar(u, y, 0.245, u + 0.105, y, top, 0.01, graphite);
          bar(u, y, top, u + 0.105, y, 0.245, 0.01, graphite);
        }
        bar(-0.304, y, top, aft, y, top, 0.015, black);
        p(-0.219, k * 0.165, 0.546, 0.049, 0.282, 0.009, gold);
        for (let j = 0; j < 5; j++) {
          bar(
            -0.219 + (j % 2 ? 0.022 : -0.022),
            k * (0.023 + j * 0.056),
            0.551,
            -0.219 + (j % 2 ? -0.022 : 0.022),
            k * (0.079 + j * 0.056),
            0.551,
            0.004,
            black,
          );
        }
        truss(p, -0.309, y, 0.2, -0.304, top, 0.043, 0.009, black, 6);
      }
      if (wind) {
        for (let j = 0; j < 7; j++)
          p(0.01 + j * 0.049, y, top, 0.013, 0.015, 0.014, black);
        for (let j = 0; j < 3; j++)
          p(0.163, y, 0.255 + j * 0.085, 0.035, 0.009, 0.022, al);
        p(0.287, y + k * 0.015, 0.3, 0.009, 0.005, 0.135, 0xfa1c23);
        // Standalone forward camera towers and rack pinions.
        p(0.303, y, 0.348, 0.024, 0.026, 0.27, graphite);
        p(0.315, y, 0.461, 0.048, 0.065, 0.026, black, [0, 0.32, 0]);
        p(0.341, y, 0.454, 0.016, 0.022, 0.022, grey, 0, shapes.wheel);
        p(0.309, y, 0.495, 0.036, 0.036, 0.015, al, 0, shapes.post);
        p(0.316, y + 0.012 * k, 0.436, 0.073, 0.011, 0.031, black, [
          0.26 * k,
          0,
          -0.48 * k,
        ]);
        p(
          0.301,
          y + 0.023 * k,
          0.441,
          0.014,
          0.016,
          0.014,
          grey,
          0,
          shapes.roller,
        );
        p(0.303, y - 0.032 * k, 0.461, 0.044, 0.07, 0.028, graphite, 0.68 * k);
        if (k < 0)
          p(0.299, y, 0.402, 0.027, 0.028, 0.044, 0xf38c16, 0, shapes.post);
        p(0.301, y, 0.241, 0.068, 0.055, 0.052, grey);
        cap(p, 0.305, y + k * 0.032, 0.242, 0.03, k);
      }
      if (omega) {
        p(0.149, y, 0.38, 0.365, 0.009, 0.268, black);
        p(0.15, y + k * 0.005, 0.495, 0.367, 0.003, 0.019, 0xbe2634);
        lettering(
          bar,
          "CTRL ALT DEFEAT",
          -0.15 * k,
          0.466,
          0.325,
          0.019,
          light,
          0.351,
          k,
          0.0036,
        );
        for (let j = 0; j < 4; j++) {
          const u = 0.012 + j * 0.088;
          p(u, y + k * 0.009, 0.332, 0.066, 0.004, 0.005, light);
          p(u, y + k * 0.009, 0.318, 0.043, 0.004, 0.005, light);
        }
        lettering(
          bar,
          "ARGOSY",
          -0.053 * k,
          0.395,
          0.114,
          0.017,
          al,
          0.352,
          k,
          0.003,
        );
        lettering(
          bar,
          "GOOGLE",
          -0.233 * k,
          0.395,
          0.094,
          0.017,
          al,
          0.352,
          k,
          0.003,
        );
        truss(p, -0.014, y, 0.226, 0.158, 0.313, 0.091, 0.01, pink, 4);
        for (let j = 0; j < 3; j++)
          bar(
            0.045 + 0.09 * j,
            y,
            0.251,
            0.13 + 0.09 * j,
            y,
            0.516,
            0.007,
            pink,
          );
      }
      if (poof) {
        for (let j = 0; j < 4; j++)
          p(0.05 * j + 0.102, y, top - 0.01, 0.004, 0.014, 0.008, al);
        truss(p, -0.31, y, 0.18, -0.292, 0.523, 0.071, 0.01, black, 8);
        truss(p, -0.31, y, 0.188, -0.055, 0.501, 0.056, 0.008, black, 6);
        truss(p, -0.298, y, 0.524, -0.045, top, 0.036, 0.006, graphite, 6);
        for (let j = 0; j < 4; j++) {
          cap(p, -0.092, y + k * 0.012, 0.308 + j * 0.057, 0.018, k);
          if (j > 0)
            belt(
              bar,
              -0.092,
              y + k * 0.015,
              0.308 + j * 0.057,
              -0.092,
              0.251 + j * 0.057,
              0.013,
            );
        }
      }
      if (bear) {
        // Mk II black side covers have a yellow head stripe and gray claw marks.
        p(0.042, y, 0.454, 0.58, 0.008, 0.16, graphite);
        p(0.042, y + k * 0.005, 0.53, 0.58, 0.004, 0.024, yellow);
        for (let i = 0; i < 4; i++)
          p(
            -0.203 + i * 0.036,
            y + k * 0.006,
            0.445,
            0.015,
            0.005,
            0.124,
            grey,
            [0, 0.41, 0],
          );
        for (let j = 0; j < 4; j++) {
          const u = -0.062 + 0.042 * j;
          bar(
            u,
            y + k * 0.006,
            0.382,
            u + 0.094,
            y + k * 0.006,
            0.517,
            0.023,
            j === 3 ? yellow : 0x8b8e8c,
          );
        }
        p(0.053, k * 0.358, 0.408, 0.234, 0.011, 0.046, graphite);
        lettering(
          bar,
          "BEAR METAL",
          -0.055 * k,
          0.408,
          0.218,
          0.023,
          light,
          0.366,
          k,
          0.003,
        );
        for (let j = 0; j < 4; j++)
          p(
            0.192 + 0.032 * j,
            y + k * 0.005,
            0.446,
            0.013,
            0.004,
            0.131,
            grey,
            [0, 0.36, 0],
          );
      }
    }
  });
  attach(root, (p) => {
    for (const k of sides) {
      const y = k * 0.338;
      if (!valor)
        plate(
          p,
          y,
          [
            [aft, 0.224],
            [aft, top],
            [0.343, top],
            [0.343, lower],
          ],
          tint,
          0.003,
        );
    }
  }).material = panel;
  attach(wall, (p, bar) => {
    for (const k of sides) {
      const y = k * 0.351;
      const edge = wind ? 0.006 : bear ? 0.008 : 0.016;
      bar(0, y, lower, 0, y, frontTop, edge, wind ? al : black);
      bar(-0.309, y, lower, 0, y, lower, edge, frame);
      if (omega) {
        bar(-0.32, y, top, -0.12, y, top, 0.012, black);
        bar(-0.12, y, top, 0, y, frontTop, 0.012, black);
      } else bar(-0.317, y, top, 0, y, top, edge, black);
      if (valor) {
        p(-0.123, y, 0.396, 0.246, 0.011, 0.286, graphite);
        bar(
          -0.206,
          y + k * 0.01,
          0.279,
          -0.106,
          y + k * 0.01,
          0.414,
          0.008,
          black,
        );
        p(-0.255, y, 0.394, 0.018, 0.015, 0.3, black);
      }
      if (bear) {
        for (let j = 0; j < 2; j++)
          p(0, y, 0.318 + 0.18 * j, 0.014, 0.015, 0.038, yellow);
        for (let j = 0; j < 3; j++) {
          const u = -0.233 + 0.064 * j;
          bar(
            u,
            y + 0.004 * k,
            0.451,
            u + 0.102,
            y + 0.004 * k,
            0.534,
            0.008,
            black,
          );
        }
      }
      if (wind) {
        p(-0.162, y, 0.412, 0.299, 0.008, 0.193, graphite);
        p(-0.162, y + 0.004 * k, 0.504, 0.303, 0.004, 0.008, 0xf5b31a);
        for (let j = 0; j < 4; j++) {
          const u = -0.27 + j * 0.067;
          p(u, y + 0.006 * k, 0.354, 0.052, 0.004, 0.006, al);
          p(u, y + 0.006 * k, 0.342, 0.045, 0.004, 0.004, al);
        }
        lettering(
          bar,
          "BAE SYSTEMS",
          0.167 * k,
          0.47,
          0.21,
          0.021,
          light,
          0.358,
          k,
          0.003,
        );
        lettering(
          bar,
          "ANALOG DEVICES",
          0.167 * k,
          0.427,
          0.186,
          0.015,
          al,
          0.358,
          k,
          0.003,
        );
        lettering(
          bar,
          "PTC",
          0.248 * k,
          0.393,
          0.058,
          0.014,
          light,
          0.358,
          k,
          0.003,
        );
        lettering(
          bar,
          "RTX",
          0.14 * k,
          0.393,
          0.062,
          0.014,
          light,
          0.358,
          k,
          0.003,
        );
      }
      if (poof) {
        // Simplified vinyl rows, based on the stowed Overload CAD render.
        const decals = [
          "GREG AND",
          "GLORIA SHEAN",
          "VIVIDHOSTING",
          "LINKEDIN",
          "BOEING",
          "FAMILY",
          "JOHNSON",
          "NVIDIA",
        ];
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 2; i++) {
            const u = -0.217 + i * 0.138,
              v = top - 0.044 - j * 0.053;
            if (j !== 1)
              cyl(
                p,
                u - 0.056,
                y + 0.004 * k,
                v,
                j === 0 ? 0.009 : 0.007,
                0.006,
                light,
              );
            lettering(
              bar,
              decals[j * 2 + i],
              -u * k,
              v,
              j === 1 ? 0.106 : 0.089,
              0.015,
              light,
              0.358,
              k,
              0.0025,
            );
            if (j === 3)
              p(u, y + 0.005 * k, v - 0.016, 0.072, 0.003, 0.003, al);
          }
        truss(p, -0.305, y, 0.245, 0, 0.245, 0.033, 0.01, black);
      }
    }
    p(0, 0, frontTop, 0.014, 0.713, 0.011, black);
    if (!wind) p(0, 0, lower, 0.014, 0.706, 0.017, graphite);
    if (wind) {
      p(0.003, 0, 0.412, 0.003, 0.313, 0.171, 0x137579);
      for (const k of sides) {
        p(0.008, k * 0.086, 0.441, 0.007, 0.078, 0.078, light, 0, shapes.wheel);
        p(0.014, k * 0.093, 0.434, 0.004, 0.041, 0.043, black, 0, shapes.wheel);
        p(0.017, k * 0.082, 0.445, 0.003, 0.009, 0.009, light, 0, shapes.wheel);
      }
      p(0.009, 0, 0.381, 0.006, 0.227, 0.05, 0xed991f);
      p(0.014, 0, 0.377, 0.004, 0.243, 0.008, 0x75320d);
      p(0.018, 0, 0.514, 0.006, 0.342, 0.015, 0x71452b);
      for (let j = -5; j <= 5; j++)
        p(0.005, 0.059 * j, top, 0.011, 0.014, 0.016, black);
    }
    if (poof) {
      p(0.004, 0, 0.404, 0.005, 0.139, 0.139, 0x1346a1, 0, shapes.wheel);
      bar(0.013, -0.07, 0.352, 0.013, 0.083, 0.464, 0.009, 0xe24538);
      lettering(bar, "NASA", 0, 0.406, 0.123, 0.028, light, 0.018, 0, 0.004);
      p(0.004, 0, 0.285, 0.007, 0.687, 0.045, black);
      lettering(
        bar,
        "BELLARMINE COLLEGE PREP",
        0,
        0.285,
        0.449,
        0.022,
        light,
        0.012,
        0,
        0.0035,
      );
    }
  });
  attach(wall, (p) => {
    p(0, 0, (lower + frontTop) / 2, 0.004, 0.698, frontTop - lower, tint);
    for (const k of sides) {
      const shape = [
        [-0.31, lower],
        [-0.31, top],
        [-0.12, top],
        [0, frontTop],
        [0, lower],
      ];
      if (!valor) plate(p, 0.35 * k, shape, tint, 0.003);
    }
  }).material = panel;
  canopy(aft, top, frontTop);
  const slide = a.kind === "slide";
  const px = slide ? 0 : 0.289,
    pz = slide ? 0 : 0.222;
  const arm = group(root, px, 0, pz),
    pickup = group(arm, -px, 0, -pz);
  arm.name = slide ? "Rack extension" : "Slapdown pivot";
  const n = a.nose;
  const rows = poof
    ? [
        [n - 0.036, 0.165, 0.0397, graphite],
        [n - 0.097, 0.202, 0.0254, black],
      ]
    : wind
      ? [
          [n, 0.128, 0.0254, al],
          [n - 0.021, 0.182, 0.01905, grey],
          [n - 0.159, 0.212, 0.009525, al],
        ]
      : bear
        ? [
            [n, 0.117, 0.024, 0x59a064, 3],
            [n - 0.021, 0.171, 0.024, 0x59a064, 3],
            [n - 0.045, 0.224, 0.019, al, 3],
          ]
        : omega
          ? [
              [n - 0.035, 0.129, 0.039, graphite],
              [n - 0.067, 0.211, 0.009, black],
              [n - 0.13, 0.214, 0.009, black],
            ]
          : [
              [n, 0.099, 0.012, gold],
              [n - 0.019, 0.161, 0.042, black],
              [n - 0.003, 0.218, 0.013, gold],
            ];
  for (const [u, v, R, color, num] of rows)
    roll(
      pickup,
      u,
      v,
      R,
      width,
      color,
      "roller",
      a.radius / R,
      num || 1,
      bear ? 0.952 : 0.68,
      grey,
    );
  attach(root, (p, bar) => {
    for (const k of sides) {
      const y = (h + 0.012) * k;
      if (slide) {
        p(0.157, y, 0.224, 0.369, 0.018, 0.044, poof ? graphite : al);
        p(0.163, y + k * 0.011, 0.231, 0.351, 0.008, 0.009, black);
        for (let i = 0; i < 7; i++)
          cyl(p, 0.01 + i * 0.05, y + 0.015 * k, 0.215, 0.006, 0.005, black);
        motor(p, 0.194, y - k * 0.048, 0.217, k);
      } else {
        truss(p, 0.117, y, 0.171, px, pz, 0.074, 0.011, frame, 4);
        truss(p, 0.167, y, 0.235, px, pz, 0.035, 0.008, frame, 3);
        motor(p, 0.202, y - k * 0.05, 0.207, k);
        cap(p, px, y + 0.009 * k, pz, 0.038, k, valor ? gold : frame);
        belt(bar, px, y + 0.012 * k, pz, 0.202, 0.207, 0.026);
      }
    }
  });
  attach(pickup, (p, bar) => {
    for (const k of sides) {
      const y = (h + 0.007) * k;
      if (slide) {
        p(n - 0.182, y, 0.222, 0.393, 0.022, 0.023, wind ? al : graphite);
        p(n - 0.183, y + k * 0.014, 0.232, 0.371, 0.005, 0.006, al);
        for (let i = 0; i < 16; i++)
          p(n - 0.027 - i * 0.022, y, 0.207, 0.009, 0.017, 0.006, grey);
        if (wind) {
          truss(p, n - 0.051, y, 0.235, n + 0.009, 0.096, 0.049, 0.008, al, 4);
          truss(p, n - 0.157, y, 0.208, n + 0.013, 0.122, 0.036, 0.009, al, 4);
          bar(n - 0.157, y, 0.211, n - 0.033, y, 0.226, 0.009, al);
        } else if (poof) {
          truss(p, n - 0.04, y, 0.263, n + 0.007, 0.119, 0.034, 0.009, blue, 4);
          motor(p, n - 0.152, y - k * 0.049, 0.187, k);
          cap(p, n - 0.152, y + k * 0.013, 0.187, 0.023, k, blue);
          belt(bar, n - 0.152, y + k * 0.014, 0.187, n - 0.036, 0.165, 0.015);
          plate(
            p,
            y,
            [
              [n - 0.189, 0.211],
              [n - 0.109, 0.274],
              [n, 0.269],
              [n + 0.012, 0.188],
              [n - 0.04, 0.21],
            ],
            graphite,
          );
        } else {
          plate(
            p,
            y,
            [
              [n - 0.085, 0.244],
              [n - 0.062, 0.176],
              [n - 0.015, 0.092],
              [n + 0.029, 0.098],
              [n + 0.019, 0.172],
              [n - 0.026, 0.244],
            ],
            al,
          );
          bar(n - 0.163, y, 0.216, n - 0.042, y, 0.23, 0.016, grey);
        }
      } else {
        if (valor) {
          plate(
            p,
            y,
            [
              [n - 0.146, 0.215],
              [n - 0.1, 0.252],
              [n + 0.005, 0.252],
              [n + 0.025, 0.228],
              [n + 0.02, 0.088],
              [n - 0.005, 0.068],
              [n - 0.088, 0.123],
            ],
            graphite,
          );
          bar(px, y, pz, n - 0.096, y, 0.201, 0.038, black);
          bar(px, y, pz, n - 0.134, y, 0.241, 0.013, grey);
        } else {
          truss(p, px, y, pz, n - 0.124, 0.214, 0.075, 0.009, pink, 5);
          truss(p, px, y, pz, n - 0.177, 0.155, 0.043, 0.009, pink, 3);
          truss(p, n - 0.183, y, 0.147, n - 0.126, 0.214, 0.04, 0.01, pink, 3);
          bar(n - 0.144, y, 0.21, n - 0.043, y, 0.214, 0.013, graphite);
          bar(n - 0.145, y, 0.204, n, y, 0.123, 0.013, pink);
        }
        belt(bar, px, y + k * 0.009, pz, n - 0.026, 0.204, 0.019);
      }
      for (let i = 0; i < rows.length; i++) {
        const [u, v] = rows[i];
        cap(
          p,
          u,
          y + k * 0.007,
          v,
          poof ? 0.012 : 0.017,
          k,
          bear ? yellow : poof ? blue : al,
        );
        if (i)
          belt(
            bar,
            u,
            y + k * 0.013,
            v,
            rows[i - 1][0],
            rows[i - 1][1],
            poof ? 0.009 : 0.014,
          );
      }
    }
    if (poof) {
      for (const v of [0.23, 0.268])
        p(n + 0.006, 0, v, 0.013, width + 0.04, 0.009, blue);
      for (let j = 0; j < 12; j++)
        bar(
          n + 0.006,
          (width + 0.04) * (j / 12 - 0.5),
          j % 2 ? 0.23 : 0.268,
          n + 0.006,
          (width + 0.04) * ((j + 1) / 12 - 0.5),
          j % 2 ? 0.268 : 0.23,
          0.009,
          blue,
        );
    }
    if (omega || valor)
      p(
        n - 0.06,
        0,
        0.247,
        0.018,
        width + 0.01,
        0.017,
        omega ? 0x57465b : black,
      );
    if (omega) {
      p(n + 0.01, 0, 0.154, 0.017, width + 0.013, 0.049, 0x604966);
      for (let j = -15; j <= 15; j++)
        for (let i = 0; i < 3; i++)
          p(n + 0.02, j * 0.019, 0.14 + 0.013 * i, 0.003, 0.005, 0.005, black);
      for (const k of sides) {
        motor(p, n - 0.042, (h - 0.055) * k, 0.207, k);
        truss(
          p,
          n - 0.039,
          h * k,
          0.221,
          n + 0.011,
          0.133,
          0.05,
          0.009,
          pink,
          3,
        );
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 3; j++)
            cyl(
              p,
              0.297 + 0.012 * i,
              (h + 0.012) * k,
              0.216 - 0.012 * j,
              0.003,
              0.004,
              black,
            );
      }
    }
  }).name = "Intake transmission";
  if (poof) {
    // Spring-loaded titanium kicker. The bumper lifts its contact edge
    // while the rack retracts. Team 254 2026 technical binder p. 12.
    const kicker = group(pickup, n - 0.133, 0, 0.133);
    attach(kicker, (p, bar) => {
      for (const k of sides) {
        bar(0, h * k, 0, 0.144, h * k, -0.097, 0.012, blue);
        cyl(p, 0, h * k, 0, 0.011, 0.011, blue);
      }
      for (let j = 0; j < 4; j++)
        cyl(
          p,
          0.144 - 0.026 * j,
          0,
          -0.097 + 0.0175 * j,
          0.006,
          width + 0.012,
          al,
        );
    });
    updates.push(
      (q) => (kicker.rotation.y = -0.81 * (1 - Math.min(1, q.deploy * 1.19))),
    );
  }
  if (wind) {
    // Moving and fixed ends of the cable carrier. The bend travels half
    // the rack stroke, preserving the combined length of the straight runs.
    const loop = group(root),
      fixed = group(root),
      moving = group(root);
    const y = -0.365,
      R = 0.07;
    attach(loop, (p, bar) => {
      for (let j = 0; j < 14; j++) {
        const a = Math.PI * (j / 14 + 0.5),
          b = a + Math.PI / 14;
        bar(
          R * cos(a),
          y,
          0.31 + R * sin(a),
          R * cos(b),
          y,
          0.31 + R * sin(b),
          0.014,
          graphite,
        );
        cyl(p, R * cos(a), y, 0.31 + R * sin(a), 0.004, 0.018, grey);
      }
    });
    for (const [part, v] of [
      [fixed, 0.24],
      [moving, 0.38],
    ])
      attach(part, (p) => p(0.5, y, v, 1, 0.014, 0.014, graphite));
    updates.push((q) => {
      const x = 0.035 + 0.135 * q.deploy;
      loop.position.x = fixed.position.x = moving.position.x = x;
      fixed.scale.x = 0.245 - x;
      moving.scale.x = Math.max(0.01, q.hopper.front - 0.216 - x);
    });
  }
  if (omega)
    attach(pickup, (p) => {
      for (const k of sides)
        plate(
          p,
          h * k,
          [
            [n - 0.152, 0.245],
            [n - 0.141, 0.145],
            [n - 0.008, 0.075],
            [n + 0.026, 0.099],
            [n + 0.009, 0.226],
            [n - 0.057, 0.262],
          ],
          mauve,
        );
    }).material = veil;
  updates.push((q) => {
    const stow = 1 - q.deploy;
    if (slide) {
      // Keep the bottom roller above the bumper until the carriage clears
      // its outer face, then allow the collector to settle to pickup height.
      const retract = (0.344 - n) * stow;
      const clear = Math.min(
        1,
        Math.max(0, (n + retract - b.hx - rows[0][2] - 0.006) / 0.095),
      );
      const rise =
        (poof ? 0.058 : wind ? 0.082 : 0.09) *
        (1 - clear * clear * (3 - 2 * clear));
      arm.position.set(retract, 0, rise + (q.skid || 0));
    } else
      arm.rotation.y = -(omega ? 1.72 : 1.73) * stow - (q.skid || 0) / 0.33;
  });
}

// 2910, championship Re•Blitz. The single hinged pickup and sliding five-sided
// hopper are distinct from Blitz's two four-bars. Workbench figures 7–9 and
// 2910's CAD release (posts 7, 11, 13) provide side elevations and belt detail.
function reBlitz(b, root, updates, kit, tools, { cyl, cap, roll, canopy }) {
  const { attach, group, motor, truss, belt } = tools,
    { shapes } = kit;
  const t = b.m.teamModel,
    { x, z, flywheel: r, clearance } = outlet(t);
  const satin = 0x898e94,
    machined = 0xd1d3d2,
    chain = 0x2c3036,
    nylon = 0x19191c;
  const shell = group(root),
    head = group(root, x, 0, z),
    hood = group(head);
  const mid = 0.304,
    pivot = 0.223,
    arm = group(root, mid, 0, pivot),
    intake = group(arm, -mid, 0, -pivot);
  const front = group(root);
  shell.name = "Re•Blitz chain drive";
  head.name = "Drum";
  hood.name = "Hood";
  arm.name = "Slapdown pivot";
  front.name = "Hopper carriage";
  // A 0.6-inch pocketed aluminum cheek follows the bumper top and curves
  // around the lower roller. Black intake sleeves have bare shaft collars.
  const nose = t.assembly.nose;
  const lower = [nose - 0.052, 0.103, 0.0254],
    upper = [nose - 0.001, 0.164, 0.0254];
  for (const [u, v, R] of [lower, upper])
    roll(
      intake,
      u,
      v,
      R,
      0.622,
      0x17171a,
      "roller",
      t.assembly.radius / R,
      1,
      1,
      graphite,
    );
  attach(intake, (p, bar) => {
    p(0.636, 0, 0.207, 0.033, 0.643, 0.039, machined, [0, 0.079, 0]);
    p(0.655, 0, 0.223, 0.002, 0.63, 0.004, al);
    for (const [u, v] of [
      [0.441, 0.214],
      [0.307, 0.224],
    ])
      cyl(p, u, 0, v, 0.008, 0.64, black);
    for (const k of sides) {
      const y = k * 0.319;
      plate(
        p,
        y,
        [
          [0.275, 0.224],
          [0.282, 0.201],
          [0.308, 0.198],
          [0.434, 0.177],
          [0.49, 0.118],
          [0.541, 0.082],
          [0.577, 0.072],
          [0.595, 0.077],
          [0.599, 0.097],
          [0.589, 0.121],
          [0.598, 0.143],
          [0.615, 0.149],
          [0.642, 0.14],
          [0.657, 0.149],
          [0.657, 0.225],
          [0.463, 0.243],
          [0.443, 0.257],
          [0.416, 0.254],
          [0.38, 0.246],
          [0.309, 0.248],
          [0.286, 0.245],
        ],
        al,
        0.01524,
        [
          [
            [0.337, 0.206],
            [0.388, 0.198],
            [0.363, 0.23],
            [0.334, 0.233],
          ],
          [
            [0.372, 0.231],
            [0.399, 0.198],
            [0.425, 0.237],
          ],
          [
            [0.451, 0.184],
            [0.486, 0.141],
            [0.499, 0.197],
          ],
          [
            [0.473, 0.229],
            [0.518, 0.227],
            [0.501, 0.205],
          ],
          [
            [0.505, 0.195],
            [0.527, 0.222],
            [0.54, 0.191],
          ],
          [
            [0.494, 0.132],
            [0.533, 0.104],
            [0.501, 0.183],
          ],
          [
            [0.509, 0.181],
            [0.541, 0.105],
            [0.545, 0.178],
          ],
          [
            [0.554, 0.18],
            [0.555, 0.13],
            [0.583, 0.163],
          ],
          [
            [0.556, 0.19],
            [0.586, 0.167],
            [0.605, 0.211],
          ],
          [
            [0.541, 0.214],
            [0.557, 0.192],
            [0.6, 0.215],
          ],
        ],
      );
      // Bearing lands, captive screws and pressed-in collars.
      for (const [u, v, R] of [lower, upper]) {
        cyl(p, u, k * 0.295, v, R + 0.001, 0.025, machined);
        cyl(p, u, k * 0.305, v, R + 0.002, 0.004, graphite);
        cap(p, u, y + k * 0.011, v, 0.015, k, satin);
      }
      for (let j = 0; j < 3; j++) {
        const v = 0.196 + j * 0.011;
        cyl(p, 0.644, y + k * 0.008, v, 0.0034, 0.005, black);
        p(
          0.636,
          k * (0.295 - 0.013 * j),
          0.229,
          0.007,
          0.007,
          0.003,
          black,
          0,
          shapes.post,
        );
      }
      for (const [u, v] of [
        [0.333, 0.236],
        [0.329, 0.2],
        [0.444, 0.193],
        [0.513, 0.21],
        [0.55, 0.187],
        [0.543, 0.1],
        [0.582, 0.126],
        [0.601, 0.219],
      ])
        cyl(p, u, y + 0.008 * k, v, 0.003, 0.003, black);
      motor(p, 0.442, 0.265 * k, 0.214, k);
      cap(p, 0.442, y + 0.009 * k, 0.214, 0.027, k, grey);
      cap(p, mid, y + 0.012 * k, pivot, 0.03, k, grey);
      // Offset square rails and chain slack guides between the pinions.
      bar(
        0.299,
        y + 0.015 * k,
        0.245,
        0.423,
        y + 0.015 * k,
        0.246,
        0.013,
        machined,
      );
      belt(bar, 0.442, y - 0.018 * k, 0.214, 0.631, 0.164, 0.014, chain);
      belt(bar, 0.631, y - 0.018 * k, 0.164, 0.58, 0.103, 0.012, chain);
      belt(bar, mid, y - 0.017 * k, pivot, 0.442, 0.214, 0.019, chain);
    }
  }).name = "Pocketed slapdown and impact rail";
  // All ten 1.25-in tubes and the tower share a common chain speed. The
  // front sheet is the taped deflector added before the Houston event.
  const tube = 0.015875,
    speed = -0.036 / tube;
  const rows = [];
  for (let j = 0; j < 10; j++) {
    const u = -0.148 + 0.039 * j,
      v = bedHeight(t.assembly, u) - 0.076 - tube;
    rows.push([u, v]);
    roll(shell, u, v, tube, 0.604, 0x292b30, "belt", speed);
  }
  const tower = [
    [-0.197, 0.218],
    [-0.215, 0.26],
    [-0.215, 0.3],
    [-0.215, 0.34],
    [-0.215, 0.38],
    [-0.215, 0.42],
  ];
  for (const [u, v] of tower)
    roll(shell, u, v, tube, 0.603, graphite, "belt", speed);
  roll(shell, -0.044, 0.332, 0.022, 0.601, 0x467331, "belt", -speed, 10, 0.44);
  attach(shell, (p, bar) => {
    p(0.252, 0, 0.277, 0.11, 0.621, 0.007, 0x313337, [0, -0.262, 0]);
    for (const s of sides) {
      const y = s * 0.311;
      // The rear frame is a set of lightened uprights, with an exposed
      // triangular support for the sliding window on each side.
      const outline = [
        [-0.321, 0.134],
        [-0.304, 0.506],
        [-0.275, 0.535],
        [-0.079, 0.53],
        [-0.029, 0.462],
        [-0.018, 0.311],
        [0.182, 0.251],
        [0.218, 0.234],
        [0.219, 0.157],
        [0.201, 0.157],
        [0.198, 0.218],
        [-0.173, 0.151],
        [-0.204, 0.128],
      ];
      plate(p, y, outline, satin, 0.007, [
        [
          [-0.289, 0.446],
          [-0.312, 0.17],
          [-0.25, 0.3],
        ],
        [
          [-0.302, 0.17],
          [-0.24, 0.28],
          [-0.219, 0.148],
        ],
        [
          [-0.222, 0.176],
          [-0.23, 0.339],
          [-0.15, 0.24],
        ],
        [
          [-0.216, 0.34],
          [-0.203, 0.434],
          [-0.152, 0.26],
        ],
        [
          [-0.181, 0.457],
          [-0.137, 0.275],
          [-0.08, 0.463],
        ],
        [
          [-0.132, 0.261],
          [-0.034, 0.327],
          [-0.064, 0.448],
        ],
        [
          [-0.097, 0.489],
          [-0.169, 0.496],
          [-0.14, 0.52],
        ],
        [
          [-0.267, 0.516],
          [-0.198, 0.515],
          [-0.219, 0.484],
        ],
        [
          [-0.114, 0.243],
          [-0.019, 0.297],
          [-0.021, 0.225],
        ],
        [
          [0.012, 0.214],
          [0.165, 0.246],
          [0.023, 0.283],
        ],
      ]);
      for (const [u, v] of rows) cap(p, u, y + s * 0.008, v, 0.0127, s, grey);
      for (const [u, v] of tower) cap(p, u, y + s * 0.01, v, 0.0127, s, al);
      belt(
        bar,
        rows[0][0],
        y + s * 0.008,
        rows[0][1],
        rows[9][0],
        rows[9][1],
        0.013,
        chain,
      );
      belt(bar, -0.148, y + s * 0.01, 0.181, -0.215, 0.26, 0.014, chain);
      belt(bar, -0.215, y + s * 0.01, 0.26, -0.215, 0.42, 0.014, chain);
      for (let j = 0; j < 25; j++)
        cyl(
          p,
          -0.145 + j * 0.014,
          y + s * 0.013,
          0.17 + j * 0.0037,
          0.0028,
          0.004,
          satin,
        );
      for (let j = 0; j < 4; j++) {
        const u = -0.277,
          v = 0.211 + j * 0.068;
        motor(p, u, s * 0.26, v, s);
        cap(p, u, y + 0.016 * s, v, 0.025, s, grey);
        belt(
          bar,
          u,
          y + 0.01 * s,
          v,
          j < 2 ? -0.215 : x,
          j < 2 ? 0.26 : z,
          0.021,
        );
      }
      for (let j = 0; j < 2; j++) {
        const u = -0.015 + j * 0.21;
        bar(u, y, 0.273, u, y, 0.492, 0.011, machined);
        bar(u, y, 0.492, u + 0.114, y, 0.307, 0.01, machined);
        bar(u + 0.114, y, 0.307, u, y, 0.273, 0.009, al);
        for (const v of [0.312, 0.477]) cap(p, u, s * 0.337, v, 0.009, s, grey);
      }
      plate(
        p,
        s * 0.338,
        [
          [0.229, 0.14],
          [0.277, 0.241],
          [0.315, 0.26],
          [0.341, 0.232],
          [0.339, 0.151],
          [0.319, 0.129],
        ],
        al,
        0.005,
        [
          [
            [0.246, 0.148],
            [0.279, 0.213],
            [0.288, 0.149],
          ],
          [
            [0.291, 0.162],
            [0.325, 0.215],
            [0.324, 0.16],
          ],
        ],
      );
      cap(p, mid, s * 0.345, pivot, 0.023, s, al);
    }
    // Three fixed backing tubes carry a smooth plate. These are not
    // driven feeder stages in the team's championship configuration.
    p(-0.047, 0, 0.421, 0.006, 0.607, 0.133, black);
    for (const v of [0.371, 0.412, 0.452])
      cyl(p, -0.059, 0, v, 0.0095, 0.623, al);
    for (let j = -3; j <= 3; j++)
      p(-0.035, j * 0.09, 0.412, 0.026, 0.005, 0.115, black);
    p(-0.297, 0, 0.528, 0.025, 0.634, 0.024, al);
    for (let j = -14; j <= 14; j++)
      p(-0.297, 0.021 * j, 0.541, 0.007, 0.007, 0.003, grey, 0, shapes.post);
    for (const k of sides) {
      for (let j = 0; j < 3; j++) {
        const y = k * (0.19 + j * 0.008);
        bar(
          -0.277,
          y,
          0.406,
          -0.317,
          y,
          0.282,
          0.005,
          j === 1 ? 0xad3926 : black,
        );
        bar(-0.317, y, 0.282, -0.288, y * 0.8, 0.142, 0.005, black);
      }
    }
  });
  // Re•Blitz has a flat belt loop tangent to the outside of the drum
  // pulley and two small idlers behind it. The paired hood rollers spin
  // with ~80 percent of drum surface speed (team's release, post 83).
  roll(head, 0, 0, r, 0.61, 0x29282b, "rotor", -1);
  attach(head, (p) => {
    for (const k of sides) cyl(p, 0, k * 0.281, 0, r + 0.0006, 0.039, satin);
  });
  const hoodR = clearance + 0.067 + tube;
  for (const v of [-0.022, 0.022])
    roll(hood, hoodR, v, tube, 0.613, 0x26272b, "rotor", (0.8 * r) / tube);
  attach(hood, (p, bar) => {
    for (const k of sides) {
      const y = k * 0.31;
      plate(
        p,
        y,
        [
          [-0.052, -0.036],
          [-0.038, -0.047],
          [0.193, -0.047],
          [0.214, -0.032],
          [0.214, 0.031],
          [0.196, 0.044],
          [-0.04, 0.044],
          [-0.052, 0.036],
        ],
        satin,
        0.007,
        [
          [
            [0.038, 0.006],
            [0.094, 0.006],
            [0.094, 0.034],
            [0.038, 0.034],
          ],
          [
            [0.1, 0.006],
            [0.158, 0.006],
            [0.158, 0.034],
            [0.1, 0.034],
          ],
          [
            [0.038, -0.036],
            [0.091, -0.036],
            [0.038, -0.006],
          ],
          [
            [0.051, -0.006],
            [0.095, -0.006],
            [0.095, -0.033],
          ],
          [
            [0.1, -0.036],
            [0.158, -0.036],
            [0.158, -0.006],
            [0.1, -0.006],
          ],
        ],
      );
      cap(p, 0, y + 0.012 * k, 0, 0.032, k, grey);
      for (const d of sides) {
        cap(p, -0.038, y + k * 0.012, d * 0.023, 0.012, k, al);
        cap(p, hoodR, y + k * 0.012, d * 0.022, 0.016, k, al);
        bar(
          -0.038,
          y + k * 0.015,
          d * 0.035,
          hoodR,
          y + k * 0.015,
          d * 0.038,
          0.005,
          black,
          { belt: d, r: r * 0.8 },
        );
        bar(
          -0.042,
          y + k * 0.015,
          d * 0.011,
          -0.032,
          y + k * 0.015,
          0,
          0.004,
          black,
        );
        for (const u of [0.04, 0.102, 0.161])
          cyl(p, u, y + 0.004 * k, d * 0.019, 0.0035, 0.004, graphite);
      }
      bar(
        hoodR + 0.016,
        y + k * 0.015,
        -0.022,
        hoodR + 0.016,
        y + k * 0.015,
        0.022,
        0.005,
        black,
      );
    }
  });
  // Sliding polycarbonate walls with a beveled nose, two long guide slots
  // on either side, short black bindings and a crosswise carbon stiffener.
  const aft = -0.029,
    top = 0.538,
    frontTop = 0.424;
  canopy(aft, top, frontTop);
  attach(shell, (p, bar) => {
    for (const k of sides) {
      const y = 0.334 * k;
      bar(-0.035, y, top, 0.274, y, top, 0.009, black);
      bar(-0.035, y, 0.275, 0.305, y, 0.275, 0.011, black);
      for (const v of [0.307, 0.481]) {
        bar(-0.02, y, v, 0.267, y, v, 0.008, nylon);
        for (let j = 0; j < 5; j++)
          cyl(p, -0.02 + j * 0.067, y + 0.004 * k, v, 0.004, 0.006, al);
      }
      for (let j = 0; j < 6; j++)
        p(0.05 * j, y, top, 0.013, 0.018, 0.015, satin);
      // Shield and camera pods over the drive-side gear train.
      // Open cheek window, radiused drive flange and triangular rails.
      for (const z of [0.211, 0.476])
        p(-0.163, y, z, 0.285, 0.012, 0.027, nylon);
      for (let j = 0; j < 3; j++) {
        const u = -0.294 + j * 0.088;
        bar(u, y, 0.224, u + 0.088, y, 0.468, 0.011, machined);
        bar(u, y, 0.468, u + 0.088, y, 0.225, 0.008, grey);
        cap(p, u + 0.034, y + 0.01 * k, 0.281, 0.023, k, satin);
      }
      bar(-0.29, y + 0.01 * k, 0.491, -0.29, y + 0.01 * k, 0.208, 0.007, grey);
      bar(-0.29, y + 0.01 * k, 0.208, -0.038, y + 0.01 * k, 0.208, 0.007, grey);
      for (let j = 0; j < 7; j++)
        cyl(p, -0.29, y + 0.013 * k, 0.232 + 0.041 * j, 0.003, 0.004, al);
      for (let j = 0; j < 8; j++)
        cyl(p, -0.285 + j * 0.034, y + 0.007 * k, 0.478, 0.003, 0.005, al);
      for (let j = 0; j < 3; j++) {
        p(
          -0.282 + j * 0.096,
          y + 0.013 * k,
          0.453,
          0.045,
          0.018,
          0.035,
          0x34353a,
        );
        p(-0.282 + j * 0.096, y + 0.028 * k, 0.453, 0.033, 0.031, 0.024, black);
        cyl(p, -0.282 + j * 0.096, y + 0.046 * k, 0.453, 0.011, 0.006, grey);
        cyl(
          p,
          -0.282 + j * 0.096,
          y + 0.051 * k,
          0.453,
          0.008,
          0.005,
          0x192330,
        );
      }
      p(-0.177, y + 0.007 * k, 0.331, 0.235, 0.004, 0.074, black);
      lettering(
        bar,
        "JACK",
        0.184 * k,
        0.346,
        0.125,
        0.032,
        light,
        0.345,
        k,
        0.005,
      );
      lettering(
        bar,
        "IN THE BOT",
        0.184 * k,
        0.311,
        0.148,
        0.014,
        al,
        0.345,
        k,
        0.003,
      );
      for (let j = 0; j < 5; j++)
        p(-0.279 + j * 0.05, y + 0.009 * k, 0.24, 0.033, 0.004, 0.007, al);
    }
  });
  attach(shell, (p) => {
    for (const k of sides)
      p(0.125, k * 0.332, 0.399, 0.313, 0.002, 0.277, black);
  }).material = net;
  attach(front, (p, bar) => {
    for (const k of sides) {
      const y = k * 0.344;
      const outline = [
        [-0.424, 0.291],
        [-0.424, top],
        [-0.12, top],
        [0, frontTop],
        [0, 0.264],
        [-0.26, 0.264],
      ];
      for (let i = 0; i < outline.length; i++) {
        const [u, v] = outline[i],
          [U, V] = outline[(i + 1) % outline.length];
        bar(u, y, v, U, y, V, 0.011, black);
      }
      for (const v of [0.307, 0.481]) {
        const end = v > 0.4 ? -0.106 : -0.038;
        bar(-0.407, y, v, end, y, v, 0.008, black);
        bar(-0.407, y + k * 0.003, v, end, y + k * 0.003, v, 0.003, grey);
      }
      for (let j = 0; j < 8; j++) {
        cyl(
          p,
          -0.405 + 0.039 * j,
          y + 0.005 * k,
          top - 0.003,
          0.004,
          0.006,
          al,
        );
        p(-0.394 + j * 0.04, y, top, 0.015, 0.016, 0.017, black);
      }
      for (let j = 0; j < 3; j++)
        cyl(p, -0.008, y + 0.005 * k, 0.293 + 0.046 * j, 0.003, 0.006, al);
      p(-0.253, y, 0.399, 0.299, 0.004, 0.085, black);
      // Abstract small markings where sponsor text cannot be resolved.
      for (const [u, w] of [
        [-0.359, 0.077],
        [-0.25, 0.062],
        [-0.162, 0.049],
      ]) {
        cyl(p, u - 0.006, y + 0.004 * k, 0.417, 0.011, 0.004, light);
        p(u + w / 2 + 0.009, y + 0.004 * k, 0.424, w, 0.003, 0.006, light);
        p(u + w / 2 + 0.003, y + 0.004 * k, 0.413, w - 0.012, 0.003, 0.004, al);
      }
      for (let j = 0; j < 4; j++)
        p(-0.362 + 0.072 * j, y + 0.004 * k, 0.367, 0.047, 0.004, 0.005, al);
    }
    for (const [u, v] of [
      [-0.12, top],
      [0, frontTop],
      [0, 0.263],
    ]) {
      p(u, 0, v, 0.014, 0.697, 0.014, black);
      for (let j = -6; j <= 6; j++) {
        p(u, j * 0.053, v, 0.019, 0.013, 0.018, satin);
        p(u + 0.009, j * 0.053, v, 0.003, 0.006, 0.006, black, 0, shapes.wheel);
      }
    }
    // Applied strip on the lower window, separate from the rear shield.
    p(0.001, 0, 0.307, 0.004, 0.621, 0.062, black);
    for (const k of sides) {
      for (let n = 0; n < 4; n++) {
        const v = 0.256 + 0.021 * n;
        bar(0.002, k * v, 0.349, -0.12, k * v, top, 0.004, al);
      }
      bar(-0.12, 0.342 * k, top, 0, 0.343 * k, frontTop, 0.014, satin);
      bar(-0.412, 0.347 * k, 0.283, -0.248, 0.347 * k, top, 0.008, satin);
      for (let n = 0; n < 4; n++) {
        const u = -0.172 + 0.042 * n;
        bar(u, 0.347 * k, 0.276, u + 0.038, 0.347 * k, 0.349, 0.006, machined);
      }
    }
    lettering(bar, "RE BLITZ", 0, 0.304, 0.142, 0.019, light, 0.007, 0, 0.0035);
    for (const k of sides)
      for (let j = 0; j < 2; j++) {
        p(
          0.006,
          0.216 * k,
          0.297 + j * 0.014,
          0.003,
          0.129 - 0.02 * j,
          0.005,
          light,
        );
        p(0.006, 0.304 * k, 0.306, 0.004, 0.017, 0.018, al);
      }
  });
  attach(front, (p) => {
    p(0, 0, 0.346, 0.003, 0.686, 0.164, black);
    for (const k of sides)
      plate(
        p,
        0.342 * k,
        [
          [-0.424, 0.291],
          [-0.424, top],
          [-0.12, top],
          [0, frontTop],
          [0, 0.264],
          [-0.26, 0.264],
        ],
        black,
        0.003,
      );
  }).material = glass(0.29);
  updates.push((q) => {
    arm.rotation.y = -1.55 * (1 - q.deploy) - (q.skid || 0) / 0.33;
    front.position.x = q.hopper.front;
    hood.rotation.y = -q.hoodAngle;
  });
}
