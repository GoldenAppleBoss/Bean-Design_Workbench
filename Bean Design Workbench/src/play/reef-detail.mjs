// Additional REEFSCAPE geometry. Pivot centres are in metres in their owning
// assembly. The photo-derived outlines are not manufacturing drawings.
import * as T from "three";
const yt = (id) => "https://www.youtube.com/watch?v=" + id;
export const reefProof = {
  manta: [
    yt("Lmd2MSAT4Po"),
    "AdvantageScope geometry and published setpoints. Tunnel pulley centres follow the team mesh. Belt routing is inferred.",
  ],
  citrus25: [
    yt("gUJUAoHRq8I"),
    "Beta model with the event photo’s green roller and blue lift spool. Link travel and cable payout are estimated.",
  ],
  baja25: [
    yt("iPKM25n6Mhg"),
    "Team mesh and build log. The wrist tongue is reconstructed. The extra floor roller is a simulator adaptation.",
  ],
  spectre: [
    yt("kfg6I2UIN_Q"),
    "Shoulder plates, reduction belts and gripper follow the 2910 binder. Hidden pulley offsets and lateral wheel compression are estimates.",
  ],
  aurelia: [
    yt("Kdzjr_WtiFU"),
    "Coaxial collectors and four lift sections follow the binder. Differential timing and tire compliance are estimates.",
  ],
  firefly: [
    yt("UQoFvZiMdpA"),
    "The Robonauts binder shows a curved white tool, side belt and counterbalanced lift. Belt travel and contact timing are estimates.",
  ],
  bread25: [
    yt("rIHCKA93Xww"),
    "Silicon Valley match. The team release and binder show a floating nose, centering wings and spring drums. Spring travel and preload are estimates.",
  ],
  undertow: [
    yt("oAOJTfFOP9I"),
    "Team binder and CAD views show a folded funnel, eight-wheel tunnel and guided wrist. Panel bends and hoop motion are approximate.",
  ],
  daisy25: [
    yt("YW43NhN5vIA"),
    "Competition tool and spool follow the binder. Cable lay and pickup deflection are illustrative.",
  ],
  vortex25: [
    yt("Ryr45uLkGVM"),
    "Galileo match. Late-season twin collector, star wheels and rotating cup from binder illustrations. Spring travel and cup clearance are estimated.",
  ],
  kit25: [
    yt("ViJPiD9gEjc"),
    "FIRST overview. Archived KitBot with a reconstructed station chute. The floor pickup is a simulator addition.",
  ],
  coral: [
    null,
    "Practice concept with station guides and a powered tube pocket. No competition counterpart.",
  ],
  algae: [
    null,
    "Practice concept with compliant opposing ball rollers. No competition counterpart.",
  ],
  flex: [
    null,
    "Practice concept with a tilting lift and a mixed-piece cradle. No competition counterpart.",
  ],
};
const S = [-1, 1],
  pi = Math.PI,
  alloy = 0xc1cad2,
  gun = 0x495662,
  rubber = 0x13161c,
  mid = 0x868f99,
  white = 0xf9f8ed,
  brass = 0xc99b47;
const group = (p, name, x = 0, y = 0, z = 0) => {
  const g = new T.Group();
  g.name = name;
  g.position.set(x, y, z);
  p.add(g);
  return g;
};
// Pocketed side plates are real extrusions. Round slots are cut through
// both faces rather than inked onto the cheek.
function outline(pts, cuts = []) {
  const path = (pts) => pts.map(([x, y]) => new T.Vector2(x, y));
  const s = new T.Shape(path(pts));
  for (const cut of cuts) {
    const h = new T.Path();
    if (Array.isArray(cut[0])) h.setFromPoints(path(cut));
    else h.absarc(cut[0], cut[1], cut[2], 0, pi * 2);
    s.holes.push(h);
  }
  const g = new T.ExtrudeGeometry(s, {
    depth: 1,
    curveSegments: 9,
    bevelEnabled: false,
  })
    .translate(0, 0, -0.5)
    .rotateX(pi / 2);
  g.userData.profile = true;
  return g;
}
export function reefDetail(root, b, updates, { chassis, shapes }) {
  const id = b.m.id,
    main = root.children[0],
    { roller, post } = shapes;
  const attach = (parent, name, fn) => {
    const m = chassis(fn);
    m.name = name;
    parent.add(m);
    return m;
  };
  const at = (x, z) =>
    main.children.find(
      (m) =>
        m.isGroup &&
        Math.abs(m.position.x - x) < 0.00001 &&
        Math.abs(m.position.z - z) < 0.00001,
    );
  const joint = (name) => root.getObjectByName(name);
  const tool = (q) => q.rotor + q.belt;
  const lift = (q) => (q.elevator ?? 0.49) - 0.49;
  const plate = (p, y, g, c, w = 0.006) => p(0, y, 0, 1, w, 1, c, 0, g);
  function pulley(parent, x, y, z, r, w, c, angle, name = "Driven pulley") {
    const m = attach(parent, name, (p, bar) => {
      p(0, 0, 0, 1.77 * r, w, 1.77 * r, gun, 0, roller);
      for (const s of S) {
        const k = s * (w / 2 + 0.0009);
        p(0, k, 0, 2 * r, 0.0018, 2 * r, c, 0, roller);
        p(0, k + 0.002 * s, 0, 0.56 * r, 0.005, 0.56 * r, gun, 0, roller);
        p(0, k + 0.004 * s, 0, 0.34 * r, 0.003, 0.34 * r, alloy, 0, roller);
        for (let i = 0; i < 6; i++) {
          const a = (i * pi) / 3;
          p(
            0.655 * r * Math.cos(a),
            k + 0.001 * s,
            0.655 * r * Math.sin(a),
            0.3 * r,
            0.001,
            0.3 * r,
            rubber,
            0,
            roller,
          );
        }
        bar(
          0.37 * r,
          k + 0.0015 * s,
          0,
          0.89 * r,
          k + 0.0015 * s,
          0,
          0.0025,
          white,
        );
      }
    });
    m.position.set(x, y, z);
    updates.push((q) => (m.rotation.y = angle(q) || 0));
  }
  // External tangents of a two-sheave belt. The larger sheave has the
  // longer wrap, and both shaft speeds correspond to the same pitch speed.
  function loop(
    parent,
    name,
    y,
    [x, z, r],
    [u, v, R],
    angle,
    c = rubber,
    hub = mid,
    w = 0.009,
  ) {
    const g = group(parent, name, 0, y);
    const d = Math.hypot(u - x, v - z),
      base = Math.atan2(v - z, u - x),
      sweep = Math.acos((r - R) / d);
    const a = base + sweep,
      l = base - sweep;
    const point = (x, z, r, a) => [x + r * Math.cos(a), z + r * Math.sin(a)];
    const vertices = [];
    for (const [X, Z, rad, A, B] of [
      [x, z, r, a, l + pi * 2],
      [u, v, R, l, a],
    ]) {
      for (let j = 0; j <= 20; j++)
        vertices.push(point(X, Z, rad, A + ((B - A) * j) / 20));
    }
    const outer = [],
      inner = [];
    for (let i = 0; i < vertices.length; i++) {
      const [X, Z] = vertices[i],
        X0 = i < 21 ? x : u,
        Z0 = i < 21 ? z : v,
        rad = i < 21 ? r : R;
      outer.push([
        X + ((X - X0) * 0.0015) / rad,
        Z + ((Z - Z0) * 0.0015) / rad,
      ]);
      inner.push([
        X - ((X - X0) * 0.0015) / rad,
        Z - ((Z - Z0) * 0.0015) / rad,
      ]);
    }
    attach(g, "Continuous belt", (p) =>
      plate(p, 0, outline(outer, [inner]), c, w),
    );
    const length = Math.sqrt(d * d - (r - R) * (r - R)),
      ar = r * (l + pi * 2 - a),
      aR = R * (a - l),
      perimeter = 2 * length + ar + aR;
    const markers = 3;
    for (let i = 0; i < markers; i++) {
      const lug = attach(g, "Timing belt witness", (p) =>
        p(0, 0, 0, 0.004, w + 0.001, 0.008, c === rubber ? mid : gun),
      );
      updates.push((q) => {
        let t = ((angle(q) || 0) * -r + (i * perimeter) / markers) % perimeter;
        if (t < 0) t += perimeter;
        let X, Z, A;
        if (t < ar) {
          A = a + t / r;
          [X, Z] = point(x, z, r + 0.001, A);
        } else if (t < ar + length) {
          A = l;
          [X, Z] = point(x, z, r + 0.001, A);
          X -= (t - ar) * Math.sin(A);
          Z += (t - ar) * Math.cos(A);
        } else if (t < ar + length + aR) {
          A = l + (t - ar - length) / R;
          [X, Z] = point(u, v, R + 0.001, A);
        } else {
          A = a;
          [X, Z] = point(u, v, R + 0.001, A);
          X -= (t - ar - length - aR) * Math.sin(A);
          Z += (t - ar - length - aR) * Math.cos(A);
        }
        lug.position.set(X, 0, Z);
        lug.rotation.y = -A;
      });
    }
    pulley(g, x, 0, z, r, w, hub, angle, "Drive sheave");
    pulley(g, u, 0, v, R, w, hub, (q) => (angle(q) * r) / R, "Driven sheave");
  }
  const model = b.m.teamModel;
  if (id === "manta") {
    const pivot = at(-0.28575, 0.28575),
      wrist = at(0.1148, 0.243);
    // Look up the pivots before the first tick, when the measured mesh
    // coordinates are still in the zero pose.
    const arm = pivot.children[0],
      run = wrist.children[0];
    arm.name = "Rear floor collector";
    run.name = "Through wrist";
    for (const s of S) {
      const turn = group(run, "Tunnel transmission", 0, s * 0.083, 0.259);
      turn.rotation.x = pi / 2;
      loop(
        turn,
        "Paired tunnel drive",
        0,
        [0.087, 0, 0.016],
        [0.305, 0, 0.016],
        (q) => s * (q.ma?.tunnel ?? q.belt),
        rubber,
        alloy,
      );
      loop(
        arm,
        "Rear intake drive",
        s * 0.29,
        [-0.564, 0.022, 0.014],
        [-0.492, 0.083, 0.022],
        (q) => -q.roller,
        rubber,
        mid,
      );
    }
    attach(arm, "Collector bearing webs", (p) => {
      const web = outline(
        [
          [-0.593, 0.011],
          [-0.573, -0.001],
          [-0.549, 0.001],
          [-0.453, 0.091],
          [-0.493, 0.122],
          [-0.522, 0.108],
        ],
        [
          [-0.564, 0.022, 0.008],
          [-0.492, 0.083, 0.009],
          [
            [-0.548, 0.043],
            [-0.523, 0.059],
            [-0.511, 0.083],
          ],
        ],
      );
      for (const s of S) plate(p, 0.303 * s, web, alloy);
    });
  }
  if (id === "citrus25") {
    const carriage = main.children.find(
      (m) => m.isGroup && m.children.some((k) => k.name === "pickup"),
    );
    // The low processor request can dip below the fixed CAD stage stop.
    const [inner, slide] = main.children
      .filter((m) => m.isGroup && m.position.length() === 0)
      .slice(1, 3);
    updates.push(() => {
      inner.position.z = Math.max(0, inner.position.z);
      slide.position.z = Math.max(0, slide.position.z);
    });
    const x = -0.175,
      z = 0.231;
    const spool = group(main, "String elevator drive", x, 0, z);
    const wind = attach(spool, "Blue winding drum", (p, bar) => {
      p(0, 0, 0, 0.049, 0.297, 0.049, alloy, 0, roller);
      for (const s of S) {
        for (let j = 0; j < 8; j++)
          p(
            0,
            (0.039 + 0.009 * j) * s,
            0,
            0.055,
            0.008,
            0.055,
            j === 4 ? white : 0x2456ba,
            0,
            roller,
          );
        for (const y of [0.031, 0.112])
          p(0, s * y, 0, 0.065, 0.005, 0.065, 0x12479e, 0, roller);
        bar(0.028, s * 0.034, 0, 0.028, s * 0.113, 0, 0.003, white);
      }
    });
    updates.push((q) => (wind.rotation.y = lift(q) / 0.055));
    for (const s of S)
      loop(
        spool,
        "Lift reduction",
        0.158 * s,
        [0, 0, 0.025],
        [0.061, -0.043, 0.015],
        (q) => lift(q) / 0.055,
        rubber,
        alloy,
      );
    if (carriage) {
      carriage.name = "Four-bar collector";
      const spindle = carriage.children.find(
        (c) => c.name === "pickup" && Math.abs(c.position.z - 0.382) < 0.001,
      );
      // Parent the segmented contact rings directly to the driven roller.
      if (spindle)
        attach(spindle, "Green compliant tread", (p, bar) => {
          for (let j = -5; j <= 5; j++) {
            const y = j * 0.052;
            p(0, y, 0, 0.077, 0.021, 0.077, 0x74ce38, 0, roller);
            bar(0, y - 0.009, 0.038, 0, y + 0.009, 0.038, 0.002, gun);
            for (const s of S)
              p(0, y + 0.011 * s, 0, 0.053, 0.002, 0.053, gun, 0, roller);
          }
        });
    }
  }
  if (id === "baja25") {
    const rack = main.children
      .filter((m) => m.isGroup && m.position.length() === 0)
      .at(-1);
    // Preserve the field simulator's contact centre while pitching the
    // receiving roller cassette. Keep the elevator crosshead upright.
    const head = group(rack, "Pitching receiver", 0.253, 0, 0.28),
      frame = group(head, "Tool frame", -0.253, 0, -0.28);
    const attached = rack.children.slice();
    for (const drive of attached.filter(
      (child) => child.name === "gripTop" || child.name === "gripBottom",
    )) {
      frame.add(drive);
      // shaft() adds its motor housing after the rotor in carriage coordinates.
      const housing = attached[attached.indexOf(drive) + 1];
      if (housing?.isMesh && !housing.name) frame.add(housing);
    }
    updates.push((q) => (head.rotation.y = q.wristAngle ?? 0));
    attach(frame, "Receiver cheeks", (p, bar) => {
      const sheet = outline(
        [
          [0.119, 0.19],
          [0.239, 0.154],
          [0.28, 0.173],
          [0.277, 0.389],
          [0.239, 0.405],
          [0.119, 0.327],
        ],
        [
          [0.252, 0.181, 0.013],
          [0.252, 0.379, 0.013],
          [
            [0.14, 0.201],
            [0.225, 0.179],
            [0.224, 0.26],
            [0.14, 0.24],
          ],
          [
            [0.141, 0.267],
            [0.232, 0.288],
            [0.224, 0.36],
            [0.143, 0.316],
          ],
        ],
      );
      for (const s of S) {
        plate(p, s * 0.142, sheet, gun, 0.005);
        bar(0.119, s * 0.141, 0.278, 0.253, s * 0.141, 0.28, 0.017, alloy);
      }
    });
    rack.name = "Cascading carriage";
    const locator = group(frame, "Retracting locator", 0.1, 0, 0.214);
    attach(locator, "Coral tongue", (p, bar) => {
      const tip = outline(
        [
          [-0.02, -0.012],
          [0.122, -0.012],
          [0.179, 0.014],
          [0.178, 0.029],
          [0.123, 0.009],
          [0, 0.011],
        ],
        [
          [0.001, 0, 0.007],
          [
            [0.023, -0.005],
            [0.082, -0.005],
            [0.101, 0.005],
            [0.023, 0.005],
          ],
        ],
      );
      for (const s of S) plate(p, 0.04 * s, tip, alloy, 0.004);
      p(0.071, 0, 0.006, 0.121, 0.08, 0.006, gun);
      p(0.157, 0, 0.018, 0.057, 0.08, 0.012, 0xe65428, [0, -0.4, 0]);
      p(0, 0, 0, 0.013, 0.116, 0.013, alloy, 0, roller);
    });
    updates.push(
      (q) =>
        (locator.rotation.y = q.type === "algae" ? 0.53 : q.load ? 0.01 : 0.24),
    );
    for (const s of S) {
      loop(
        frame,
        "Lower roller drive",
        s * 0.149,
        [0.151, 0.219, 0.017],
        [0.252, 0.181, 0.022],
        (q) => (-tool(q) * 0.022) / 0.017,
        rubber,
        0xd9542a,
      );
      loop(
        frame,
        "Upper roller drive",
        s * 0.149,
        [0.151, 0.307, 0.017],
        [0.252, 0.379, 0.022],
        (q) => (tool(q) * 0.022) / 0.017,
        rubber,
        0xd9542a,
      );
    }
  }
  // 2910. The fixed shoulder transmission straddles the moving boom. The
  // large idlers and belt wraps stay on the chassis during extension.
  if (id === "spectre") {
    const head = joint("Dual-axis gripper"),
      boom = joint("Spectre shoulder");
    const side = outline(
      [
        [-0.258, 0.277],
        [-0.245, 0.313],
        [0.014, 0.486],
        [0.057, 0.491],
        [0.086, 0.474],
        [0.093, 0.446],
        [0.093, 0.163],
        [0.044, 0.157],
        [0.032, 0.399],
        [-0.218, 0.259],
      ],
      [
        [-0.223, 0.289, 0.012],
        [0.055, 0.453, 0.014],
        [
          [-0.199, 0.308],
          [-0.174, 0.297],
          [-0.132, 0.326],
          [-0.167, 0.332],
        ],
        [
          [-0.151, 0.342],
          [-0.11, 0.335],
          [-0.064, 0.37],
          [-0.097, 0.38],
        ],
        [
          [-0.083, 0.391],
          [-0.043, 0.384],
          [0.01, 0.414],
          [-0.023, 0.43],
        ],
        [
          [0.05, 0.395],
          [0.079, 0.403],
          [0.078, 0.302],
          [0.049, 0.321],
        ],
        [
          [0.049, 0.303],
          [0.077, 0.282],
          [0.076, 0.199],
          [0.048, 0.22],
        ],
      ],
    );
    const ankle = outline(
      [
        [0.013, 0.145],
        [0.115, 0.145],
        [0.095, 0.349],
        [0.05, 0.366],
        [0.024, 0.25],
      ],
      [
        [
          [0.044, 0.186],
          [0.096, 0.185],
          [0.079, 0.249],
        ],
        [
          [0.043, 0.218],
          [0.076, 0.268],
          [0.052, 0.317],
        ],
      ],
    );
    const link = outline(
      [
        [-0.118, 0.021],
        [-0.101, 0.059],
        [0.052, 0.111],
        [0.076, 0.091],
        [0.079, -0.058],
        [0.06, -0.091],
        [-0.086, -0.085],
      ],
      [
        [-0.099, 0.038, 0.011],
        [0.047, 0.088, 0.01],
        [0.051, -0.068, 0.012],
        [-0.061, 0.007, 0.009],
        [
          [-0.05, 0.056],
          [0.024, 0.08],
          [0.001, 0.023],
        ],
        [
          [0.058, 0.057],
          [0.015, 0.009],
          [0.052, -0.04],
        ],
        [
          [-0.05, -0.062],
          [0.019, -0.064],
          [-0.023, -0.011],
        ],
      ],
    );
    for (const s of S) {
      const g = group(main, "Fixed shoulder reduction", 0, 0, 0);
      attach(g, "Shoulder support plates", (p) => {
        plate(p, s * 0.138, side, alloy);
        plate(p, s * 0.144, ankle, mid);
        for (let i = 0; i < 13; i++)
          p(
            -0.203 + i * 0.017,
            s * 0.142,
            0.311 + i * 0.011,
            0.005,
            0.005,
            0.005,
            gun,
            0,
            roller,
          );
      });
      loop(
        g,
        "Shoulder timing belt",
        s * 0.156,
        [-0.223, 0.289, 0.035],
        [0.055, 0.453, 0.074],
        () => boom.rotation.y,
        0xdac489,
        alloy,
        0.012,
      );
      loop(
        g,
        "Motor reduction",
        s * 0.116,
        [0.055, 0.453, 0.034],
        [-0.067, 0.162, 0.024],
        () => boom.rotation.y * 0.47,
        rubber,
        mid,
      );
      attach(head, "Gripper gusset", (p) =>
        plate(p, s * 0.161, link, alloy, 0.004),
      );
      loop(
        head,
        "Gripper transmission",
        s * 0.183,
        [-0.061, 0.007, 0.018],
        [0.051, -0.068, 0.018],
        (q) => q.roller + tool(q),
        s > 0 ? brass : rubber,
        alloy,
      );
    }
  }
  if (id === "aurelia") {
    const coral = joint("Coral intake"),
      algae = joint("Algae intake"),
      hand = joint("Differential wrist");
    const cheek = outline(
      [
        [-0.02, 0.014],
        [0.009, 0.034],
        [0.331, -0.099],
        [0.341, -0.129],
        [0.394, -0.142],
        [0.399, -0.22],
        [0.329, -0.24],
        [0.287, -0.221],
        [0.273, -0.16],
        [0.012, -0.031],
        [-0.021, -0.02],
      ],
      [
        [0, 0, 0.013],
        [0.364, -0.189, 0.013],
        [0.309, -0.207, 0.006],
        [0.321, -0.164, 0.005],
        [0.378, -0.214, 0.005],
      ],
    );
    for (const s of S) {
      attach(coral, "Formed collector cheek", (p) =>
        plate(p, s * 0.272, cheek, 0x22252b, 0.007),
      );
      loop(
        coral,
        "Coral roller drive",
        s * 0.292,
        [0, 0, 0.023],
        [0.364, -0.189, 0.017],
        (q) => (q.roller * 0.017) / 0.023,
        rubber,
        gun,
      );
      const block = group(hand, "Wrist bevel drive", -0.077, s * 0.066, 0.054);
      const gear = attach(block, "Bevel crown", (p, bar) => {
        p(0, 0, 0, 0.047, 0.017, 0.047, gun, 0, roller);
        for (let n = 0; n < 22; n++) {
          const a = (n * pi) / 11;
          p(
            0.024 * Math.cos(a),
            0,
            0.024 * Math.sin(a),
            0.006,
            0.016,
            0.004,
            mid,
            [0, -a, 0],
          );
        }
      });
      updates.push((q) => (gear.rotation.y = s * tool(q) + hand.rotation.y));
      attach(algae, "Algae drum shaft collar", (p) => {
        p(0.295, 0.216 * s, 0, 0.057, 0.024, 0.057, gun, 0, roller);
        p(0.295, 0.232 * s, 0, 0.048, 0.007, 0.048, alloy, 0, roller);
      });
    }
  }
  if (id === "firefly") {
    const hand = joint("Two-sided wrist"),
      collector = joint("Firefly collector");
    const C = [],
      slots = [];
    for (let i = 0; i <= 34; i++) {
      const a = -1.46 + (i * 2.99) / 34;
      C.push([0.07 - 0.153 * Math.cos(a), 0.031 + 0.174 * Math.sin(a)]);
    }
    for (let i = 34; i >= 0; i--) {
      const a = -1.46 + (i * 2.99) / 34;
      C.push([0.07 - 0.11 * Math.cos(a), 0.031 + 0.13 * Math.sin(a)]);
    }
    for (let i = 0; i < 8; i++) {
      const a = -1.25 + i * 0.354;
      slots.push([
        0.07 - 0.13 * Math.cos(a),
        0.031 + 0.152 * Math.sin(a),
        i % 2 ? 0.007 : 0.009,
      ]);
    }
    const claw = outline(C, slots);
    const panel = outline(
      [
        [0.177, -0.037],
        [0.231, -0.032],
        [0.323, -0.044],
        [0.379, -0.075],
        [0.373, -0.214],
        [0.337, -0.233],
        [0.316, -0.207],
        [0.283, -0.121],
        [0.204, -0.093],
      ],
      [
        [0.226, -0.061, 0.013],
        [0.352, -0.085, 0.012],
        [0.348, -0.145, 0.012],
        [0.348, -0.206, 0.013],
        [
          [0.249, -0.052],
          [0.311, -0.067],
          [0.285, -0.097],
        ],
        [
          [0.31, -0.095],
          [0.341, -0.111],
          [0.323, -0.153],
        ],
      ],
    );
    for (const s of S) {
      attach(hand, "Curved capture plate", (p) =>
        plate(p, s * 0.126, claw, white, 0.009),
      );
      attach(collector, "Pickup end plate", (p) =>
        plate(p, s * 0.256, panel, white, 0.005),
      );
      loop(
        hand,
        "Output belt",
        s * 0.154,
        [-0.101, 0, 0.019],
        [0.059, -0.118, 0.029],
        (q) => (tool(q) * 0.029) / 0.019,
        rubber,
        white,
        0.011,
      );
      loop(
        collector,
        "White roller pair",
        s * 0.286,
        [0.348, -0.206, 0.021],
        [0.348, -0.145, 0.021],
        (q) => q.roller,
        rubber,
        white,
      );
      // Continuous transverse conveyors. Opposed tread velocities bring
      // the tube toward the centreline from either side of the chassis.
      const conveyor = group(
        main,
        "Sideways orienting belt",
        0.237,
        0.164 * s,
        0.234,
      );
      conveyor.rotation.z = -pi / 2;
      loop(
        conveyor,
        "Transverse feed",
        0,
        [-0.119, 0, 0.029],
        [0.119, 0, 0.029],
        (q) => q.belt * s,
        rubber,
        gun,
        0.121,
      );
    }
  }
  if (id === "undertow") {
    const wrist = joint(model.title + " wrist");
    // Station chute uses separate folded side cheeks and sloped return.
    // Dimensions use the existing 254 contact path and throat width.
    const bend = group(main, "Station funnel");
    const far = [
      [-0.387, 0.318, 1.157],
      [-0.297, 0.316, 0.722],
      [-0.119, 0.137, 0.512],
      [-0.041, 0.109, 0.355],
    ];
    const near = [
      [-0.134, 0.318, 1.167],
      [-0.062, 0.312, 0.722],
      [-0.044, 0.158, 0.51],
      [0.018, 0.109, 0.355],
    ];
    const sheet = (pts, name) => {
      const g = new T.BufferGeometry();
      const p = pts.flat();
      g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      g.setAttribute(
        "color",
        new T.Float32BufferAttribute(
          Array(4).fill([0.25, 0.285, 0.303]).flat(),
          3,
        ),
      );
      g.setIndex([0, 1, 2, 2, 3, 0]);
      g.computeVertexNormals();
      const m = new T.Mesh(
        g,
        new T.MeshStandardMaterial({
          vertexColors: true,
          transparent: true,
          opacity: 0.41,
          depthWrite: false,
          side: T.DoubleSide,
          roughness: 0.31,
        }),
      );
      m.name = name;
      bend.add(m);
    };
    const reflect = ([x, y, z], s = -1) => [x, y * s, z];
    for (let i = 0; i < 3; i++) {
      sheet(
        [far[i], far[i + 1], reflect(far[i + 1]), reflect(far[i])],
        "Station slope",
      );
      for (const s of S) {
        const [a, b, c, d] = [far[i], far[i + 1], near[i + 1], near[i]].map(
          (p) => reflect(p, s),
        );
        sheet([a, b, c, d], "Folded funnel cheek");
        attach(bend, "Bent edge rails", (p, bar) => {
          bar(...a, ...b, 0.005, gun);
          bar(...d, ...c, 0.005, gun);
          if (i === 0 || i === 2) bar(...b, ...c, 0.004, gun);
          if (!i) bar(...a, ...d, 0.005, gun);
        });
      }
    }
    for (const s of S) {
      loop(
        wrist,
        "Gripper belt",
        s * 0.132,
        [-0.02, 0.087, 0.016],
        [0.251, 0.069, 0.014],
        (q) => (-tool(q) * 0.014) / 0.016,
        rubber,
        alloy,
      );
      const bank = group(main, "Tunnel drive", 0, s * 0.134, 0.358);
      bank.rotation.x = pi / 2;
      loop(
        bank,
        "Indexer belt",
        0,
        [-0.283, 0, 0.024],
        [-0.003, 0.017 * s, 0.024],
        (q) => -s * q.belt,
        rubber,
        gun,
      );
    }
  }
  if (id === "bread25") {
    const elevator = joint("Fixed elevator"),
      wrist = joint(model.title + " wrist"),
      moving = joint("Moving elevator");
    const flanges = outline(
      [
        [-0.092, 0.052],
        [0.113, 0.052],
        [0.142, 0.026],
        [0.12, 0.002],
        [-0.084, 0.004],
      ],
      [
        [-0.064, 0.027, 0.009],
        [0.109, 0.026, 0.01],
        [
          [-0.043, 0.038],
          [0.013, 0.038],
          [-0.013, 0.013],
        ],
        [
          [0.011, 0.013],
          [0.071, 0.013],
          [0.042, 0.039],
        ],
      ],
    );
    for (const s of S) {
      attach(wrist, "Hollow end effector frame", (p) =>
        plate(p, s * 0.124, flanges, alloy, 0.004),
      );
      pulley(
        elevator,
        0,
        s * 0.176,
        0.945,
        0.041,
        0.022,
        alloy,
        (q) => lift(q) / 0.082,
        "Constant-force spring cassette",
      );
      const spring = attach(elevator, "Spring strip", (p) =>
        p(0.04, s * 0.161, -0.5, 0.002, 0.021, 1, mid),
      );
      spring.position.z = 0.945;
      updates.push(
        () =>
          (spring.scale.z = Math.max(0.009, 0.945 - moving.position.z - 0.048)),
      );
      const wedge = outline(
        [
          [0.009, 0.212],
          [0.041, 0.351],
          [0.31, 0.33],
          [0.332, 0.25],
          [0.298, 0.221],
        ],
        [
          [0.047, 0.328, 0.007],
          [0.307, 0.267, 0.006],
        ],
      );
      const blade = attach(main, "Centering wedge", (p) =>
        plate(p, 0, wedge, mid, 0.004),
      );
      blade.position.y = s * 0.152;
      blade.rotation.z = s * 0.245;
      blade.material = blade.material.clone();
      blade.material.transparent = true;
      blade.material.opacity = 0.43;
      blade.material.depthWrite = false;
    }
  }
  if (id === "daisy25") {
    const arm = joint(model.title + " link"),
      wrist = joint(model.title + " wrist"),
      mast = joint("Fixed elevator");
    const spool = attach(mast, "Continuous elevator spool", (p, bar) => {
      p(0, 0, 0, 0.05, 0.249, 0.05, alloy, 0, roller);
      for (const s of S) {
        p(0, s * 0.109, 0, 0.068, 0.005, 0.068, gun, 0, roller);
        p(0, s * 0.102, 0, 0.058, 0.006, 0.058, brass, 0, roller);
        for (let i = 0; i < 80; i++) {
          const a = (i * pi) / 8,
            c = a + pi / 8;
          bar(
            0.027 * Math.cos(a),
            s * (0.012 + 0.00043 * i),
            0.027 * Math.sin(a),
            0.027 * Math.cos(c),
            s * (0.012 + 0.00043 * (i + 1)),
            0.027 * Math.sin(c),
            0.003,
            0xf1b32f,
          );
        }
      }
    });
    spool.position.set(0, 0, 0.08);
    updates.push((q) => (spool.rotation.y = lift(q) / 0.027));
    loop(
      arm,
      "Wrist timing drive",
      0.068,
      [0.012, 0, 0.022],
      [0.259, 0, 0.024],
      () => wrist.rotation.y - arm.rotation.y,
      rubber,
      gun,
    );
    for (const s of S) {
      const bracket = group(wrist, "Opposed claw drive", 0, 0, s * 0.051);
      bracket.rotation.x = pi / 2;
      loop(
        bracket,
        "Compliant wheel belt",
        0,
        [0.096, 0, 0.018],
        [0.173, 0.091 * s, 0.018],
        (q) => s * tool(q),
        rubber,
        brass,
      );
    }
  }
  if (id === "vortex25") {
    const lip = joint("Intake nose"),
      wrist = joint(model.title + " wrist");
    const side = outline(
      [
        [-0.164, 0.042],
        [-0.154, 0.076],
        [-0.126, 0.092],
        [-0.082, 0.086],
        [-0.028, 0.063],
        [0.015, 0.031],
        [0.032, 0.004],
        [0.023, -0.024],
        [-0.009, -0.029],
        [-0.049, 0.01],
        [-0.112, 0.023],
        [-0.149, 0.018],
      ],
      [
        [-0.112, 0.051, 0.012],
        [0, 0, 0.012],
        [
          [-0.088, 0.064],
          [-0.049, 0.049],
          [-0.025, 0.033],
          [-0.056, 0.033],
          [-0.088, 0.042],
        ],
      ],
    );
    for (const s of S) {
      attach(lip, "Curved side plate", (p) =>
        plate(p, (s * model.width) / 2, side, 0x7196ad, 0.009),
      );
      loop(
        lip,
        "Dual roller belt",
        s * (model.width / 2 + 0.016),
        [0, 0, 0.016],
        [-0.112, 0.051, 0.016],
        (q) => q.roller,
        rubber,
        alloy,
      );
    }
    // Brush carrier stays with the link, contacts rotate with the tool.
    const arm = joint(model.title + " link");
    attach(arm, "Fixed slip ring brushes", (p) => {
      p(0.378, -0.163, 0, 0.059, 0.029, 0.059, gun, 0, roller);
      for (let i = 0; i < 4; i++)
        p(0.378, -0.149 - i * 0.006, 0, 0.061, 0.003, 0.061, brass, 0, roller);
    });
    attach(wrist, "Rotating slip ring terminals", (p, bar) => {
      for (let i = 0; i < 4; i++)
        bar(
          0.015,
          -0.18,
          0.012 - i * 0.008,
          0.049,
          -0.106,
          0.012 - i * 0.008,
          0.004,
          [0xbe453a, rubber, brass, alloy][i],
        );
    });
  }
  if (id === "kit25") {
    const tray = joint("L1 roller tray");
    updates.push(() => (tray.position.z = 0.6));
    attach(root, "Tray uprights", (p, bar) => {
      for (const s of S) {
        bar(-0.071, s * 0.22, 0.158, -0.071, s * 0.22, 0.537, 0.018, alloy);
        bar(0.241, s * 0.22, 0.158, 0.193, s * 0.22, 0.503, 0.019, alloy);
        bar(-0.071, s * 0.22, 0.184, 0.193, s * 0.22, 0.503, 0.012, gun);
      }
    });
    for (const s of S) {
      const g = group(root, "Station guide");
      const wall = outline(
        [
          [-0.359, 0.665],
          [-0.152, 0.864],
          [0.246, 0.716],
          [0.317, 0.665],
          [0.293, 0.63],
          [0.018, 0.551],
          [-0.293, 0.564],
        ],
        [
          [-0.148, 0.836, 0.006],
          [0.208, 0.701, 0.006],
          [-0.315, 0.663, 0.006],
        ],
      );
      const guard = attach(g, "Transparent chute cheek", (p) =>
        plate(p, s * 0.223, wall, mid, 0.003),
      );
      guard.material = guard.material.clone();
      guard.material.transparent = true;
      guard.material.opacity = 0.31;
      guard.material.depthWrite = false;
      loop(
        tray,
        "Trough feeder",
        s * 0.246,
        [0.188, -0.102, 0.023],
        [0.295, 0.094, 0.02],
        tool,
        rubber,
        mid,
      );
    }
  }
  if (["algae", "coral", "flex"].includes(id)) {
    const wrist = joint("Scoring wrist");
    const frame = joint("Lift tower");
    // The scoring point is the ball centre, not the roller centreline.
    // Back the pods away from the sphere while keeping the cradle on-axis.
    updates.push((q) => {
      const offset = q.type === "algae" ? 0.259 : 0;
      wrist.position.set(
        -offset * Math.cos(wrist.rotation.y),
        0,
        offset * Math.sin(wrist.rotation.y),
      );
    });
    const tube = id === "coral",
      ball = id === "algae";
    const tint = ball ? 0x2ab693 : tube ? 0xf5c645 : 0x4e9ab8;
    const jaw = outline(
      [
        [-0.104, 0],
        [-0.068, 0.075],
        [0.046, 0.136],
        [0.089, 0.11],
        [0.06, 0.067],
        [-0.009, 0.052],
        [-0.064, -0.016],
      ],
      [
        [-0.078, 0.014, 0.009],
        [0.046, 0.106, 0.014],
        [
          [-0.056, 0.06],
          [0.002, 0.09],
          [-0.019, 0.057],
        ],
      ],
    );
    for (const s of S) {
      attach(wrist, "Roller pocket", (p) => {
        plate(p, s * 0.116, jaw, tint);
        p(0, s * 0.116, 0, 1, 0.006, 1, tint, [pi, 0, 0], jaw);
      });
      loop(
        wrist,
        "Wrist feed",
        s * 0.153,
        [-0.075, 0.06, 0.021],
        [0.045, 0.109, 0.024],
        tool,
        rubber,
        tint,
      );
      if (tube)
        attach(main, "Flared station rails", (p, bar) => {
          bar(-0.312, 0.29 * s, 0.945, -0.086, 0.12 * s, 0.47, 0.023, tint);
          bar(-0.311, 0.29 * s, 0.946, -0.155, 0.29 * s, 0.946, 0.023, gun);
          bar(-0.155, 0.29 * s, 0.946, -0.029, 0.128 * s, 0.471, 0.014, mid);
        });
      if (!tube) {
        const carrier = group(
          wrist,
          "Ball contact pod",
          0.042,
          s * 0.12,
          -0.067,
        );
        const radius = ball ? 0.052 : 0.039;
        attach(carrier, "Angled pod cheeks", (p, bar) => {
          for (const k of S)
            bar(0, 0, k * 0.036, 0.121, 0.034 * s, k * 0.036, 0.013, tint);
          p(0.121, s * 0.034, 0, 0.016, 0.016, 0.109, alloy, 0, post);
        });
        const tire = attach(carrier, "Opposed ball tire", (p) => {
          p(0, 0, 0, 2 * radius, 2 * radius, 0.06, rubber, 0, post);
          for (let j = 0; j < 7; j++)
            p(
              radius * 0.69 * Math.cos((j * 2 * pi) / 7),
              radius * 0.69 * Math.sin((j * 2 * pi) / 7),
              0.032,
              0.012,
              0.012,
              0.005,
              tint,
              0,
              post,
            );
        });
        tire.position.set(0.121, s * 0.034, 0);
        updates.push((q) => {
          carrier.rotation.z = s * (q.type === "algae" ? 0.135 : -0.08);
          tire.rotation.z = tool(q) * s;
        });
      }
      if (!ball)
        loop(
          frame,
          "Lift drive",
          s * 0.25,
          [0, 0.025, 0.019],
          [0, 0.846, 0.019],
          (q) => lift(q) / 0.019,
          rubber,
          tint,
        );
    }
  }
}
