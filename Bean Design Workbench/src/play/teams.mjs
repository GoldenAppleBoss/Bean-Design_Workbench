import { assembly, intakeGuide } from "./machine.mjs";
import { refs } from "./team-sources.mjs";
// Source-based configurations for the simulator. Unless marked on the team
// sheet, speeds, forces, capacities and mechanism response are tuning inputs.
// Reef: lift style, stages, lift rate, roller width, unloaded carriage X.
// Rebuilt: feed style, roller count, surface speed, roller width, shooter X.
const reef = [
  [
    "citrus25",
    1678,
    "SubLime · Beta",
    0xf5cc26,
    "lift",
    2,
    2.42,
    0.618,
    0.195,
    5.91,
    2,
    [0.392, 0.392],
    [60.2, 633, 1.16, 6.15, 0.2667, 0.2667, 8.64, 0.933],
    "Wide four-bar pickup and a two-stage elevator. The mesh is the team’s Beta asset.",
  ],
  [
    "baja25",
    3467,
    "Baja",
    0xe45d34,
    "lift",
    2,
    2.11,
    0.395,
    0.253,
    4.49,
    2,
    [0.447, 0.449],
    [64.728, 547, 1.13, 5.86, 0.288925, 0.288925, 6.41, 0.852],
    "Nested lift and pivoting carrier. The team’s Baja planner supplies mass, inertia and track dimensions.",
  ],
  [
    "op25",
    2056,
    "Lightning",
    0xe8433e,
    "fork",
    2,
    2.73,
    0.508,
    0.283,
    4.572,
    2,
    [0.4904, 0.4396],
    [60.8, 622, 1.148, 6.32, 0.278, 0.29, 6.56, 0.935],
    "20-inch floating pickup, split powered transfer and separate gripper on a fast lift. One piece is simulated at a time.",
  ],
  [
    "spectre",
    2910,
    "Spectre",
    0x56c9eb,
    "boom",
    3,
    2.46,
    0.48,
    0.268,
    4.8,
    2,
    [0.443, 0.42],
    [64.41, 610, 1, 8.72, 0.288925, 0.264, 6.28, 0.873],
    "Low pivot with telescoping stages, a common gripper and ballast. Mass and wheel positions use the team planner. Inertia varies with reach.",
  ],
  [
    "aurelia",
    1323,
    "Aurelia",
    0xe6ae37,
    "tilt",
    4,
    2.56,
    0.585,
    0.306,
    4.907,
    2,
    [0.437, 0.437],
    [59.5, 591, 1.12, 6.19, 0.278, 0.278, 6.79, 0.934],
    "Four stages on a tilting elevator, separate coral and algae rollers and an L1 shelf on a 28-inch frame.",
  ],
  [
    "firefly",
    118,
    "Firefly",
    0xff9946,
    "arm",
    2,
    2.27,
    0.552,
    0.273,
    4.68,
    2,
    [0.445, 0.445],
    [61.5, 571, 1.09, 7.29, 0.291, 0.291, 5.87, 0.892],
    "29-inch frame, floor orienter and a counterbalanced lift with different coral and algae faces.",
  ],
  [
    "bread25",
    5940,
    "Taiyaki",
    0xf0bd76,
    "lift",
    3,
    2.65,
    0.641,
    0.294,
    4.88,
    2,
    [0.436, 0.423],
    [58.2, 578, 1.113, 6.27, 0.284, 0.269, 6.47, 0.901],
    "Dropped drive, wide ground roller and spring-assisted elevator. Lightweight deep-cage configuration.",
  ],
  [
    "undertow",
    254,
    "Undertow",
    0x39a9e9,
    "funnel",
    2,
    4.4,
    0.621,
    0.275,
    4.023,
    2,
    [0.456, 0.456],
    [63.7, 668, 1.19, 7.56, 0.31115, 0.31115, 6.17, 0.96],
    "Floor roller, station funnel and belt-driven elevator. Drive module spacing and free speed follow the published competition configuration.",
  ],
  [
    "daisy25",
    341,
    "Miss Daisy XXIII",
    0xffcf32,
    "shoulder",
    3,
    2.34,
    0.549,
    0.249,
    4.77,
    2,
    [0.424, 0.445],
    [61.4, 588, 1.09, 6.98, 0.271, 0.286, 6.09, 0.898],
    "Continuous 52-inch lift, lantern-gear shoulder and wrist with a deep-cage winch.",
  ],
  [
    "vortex25",
    4946,
    "Vortex",
    0xcd75ea,
    "tilt",
    2,
    2.18,
    0.558,
    0.285,
    4.69,
    2,
    [0.459, 0.411],
    [60.6, 565, 1.091, 6.78, 0.301, 0.254, 5.94, 0.896],
    "Rectangular 26 by 30-inch frame, angled lift and ground collection.",
  ],
];
const rebuilt = [
  [
    "citrus26",
    1678,
    "Limestone · Comp",
    0xffce1f,
    "drum",
    8,
    1.81,
    0.618,
    -0.286,
    4.39,
    1,
    [0.406, 0.41],
    [61.8, 624, 1.164, 6.54, 0.27623, 0.27623, 6.41, 0.924],
    78,
    20,
    "Competition CAD with a three-roller hood.",
  ],
  [
    "windup26",
    3467,
    "Perry the Platypus",
    0x16aaa8,
    "drum",
    5,
    1.67,
    0.618,
    -0.215,
    5.334,
    0,
    [0.448, 0.448],
    [63.5, 590, 1.2, 8.57, 0.273, 0.273, 6.03, 0.9],
    60,
    18,
    "Rebuilt single drum. Earlier Alpha drive values are estimates for this revision.",
  ],
  [
    "ripcurrent",
    4414,
    "Ripcurrent",
    0x459bff,
    "turret",
    5,
    1.86,
    0.634,
    -0.185,
    4.76,
    0,
    [0.466, 0.396],
    [62.1, 635, 1.16, 7.26, 0.316, 0.237, 6.13, 0.92],
    100,
    14,
    "Compact single turret, 3-inch flywheel and rotating singulator. Bumper structure carries the hopper.",
  ],
  [
    "poofs26",
    254,
    "Overload",
    0x44a7ef,
    "drum",
    6,
    1.82,
    0.667,
    -0.254,
    3.81,
    0,
    [0.433, 0.457],
    [63.1, 656, 1.195, 7.25, 0.274, 0.305, 6.52, 0.947],
    70,
    26.5,
    "Four-wide drum with a rubber-backed belt floor. Intake deployment extends the front wall.",
  ],
  [
    "op26",
    2056,
    "Desperate Measures",
    0xee5546,
    "turret",
    7,
    1.74,
    0.652,
    -0.13335,
    4.572,
    0,
    [0.40785, 0.45865],
    [63.3, 627, 1.142, 6.95, 0.24765, 0.301625, 6.21, 0.902],
    62,
    13,
    "Corner turret, telescoping collector and silicone roller floor. Model uses the rebuild and its 34-degree hood travel.",
  ],
  [
    "reblitz",
    2910,
    "RE-BLITZ",
    0x5dd1ff,
    "drum",
    10,
    2.3,
    0.628,
    -0.243,
    4.8,
    0,
    [0.432, 0.424],
    [63.5, 640, 1.17, 3.926, 0.283, 0.276, 7.19, 0.84],
    55,
    32,
    "Single-pivot slapdown, ten-roller inclined floor and four-wide drum. Mass, inertia and track use team planner inputs.",
  ],
  [
    "omega26",
    9470,
    "Alpha Omega",
    0xae71fb,
    "drum",
    8,
    1.61,
    0.603,
    -0.236,
    4.65,
    0,
    [0.433, 0.427],
    [58.5, 565, 1.098, 6.42, 0.274, 0.27, 6.14, 0.91],
    49,
    17,
    "Eight-roller carbon floor, three feeders and a silicone drum in the rebuilt machine.",
  ],
  [
    "downpour",
    6800,
    "Downpour · DCMP",
    0xd7364e,
    "drum",
    8,
    1.82,
    0.648,
    -0.221,
    4.71,
    1,
    [0.42, 0.433],
    [59.4, 588, 1.106, 6.13, 0.267, 0.279, 6.56, 0.923],
    75,
    19,
    "DCMP drum configuration with a 25.5-inch mouth and a progressively faster removable floor.",
  ],
  [
    "bear26",
    2046,
    "Bearricade Mk.II",
    0xf09637,
    "drum",
    10,
    1.95,
    0.632,
    -0.246,
    4.52,
    0,
    [0.425, 0.425],
    [62.8, 641, 1.146, 6.69, 0.269, 0.269, 6.28, 0.919],
    78,
    24,
    "27-inch frame and a passive hood surface without powered rollers. No climber.",
  ],
  [
    "cyclone",
    1987,
    "Cyclone",
    0xd15483,
    "turret",
    5,
    1.96,
    0.71,
    -0.037,
    4.8,
    0,
    [0.427, 0.446],
    [60.6, 609, 1.13, 6.46, 0.274, 0.287, 6.53, 0.912],
    55,
    11,
    "22-inch coaxial dye rotor, independent feed wheels and a centerline turret on a corner support.",
  ],
];
export const reefHeight = (b) => [0, 0.49, 0.81, 1.21, 1.81][b.set] || 0.49;
// Same wheel centerline, pitch and pinch offset as the uploaded design study.
export function lightningPose(b) {
  const angle = -(b.wristAngle ?? (82 * Math.PI) / 180);
  const ball = b.type === "algae";
  const radius =
    18.2565 + (ball ? Math.sqrt(9.625 ** 2 - 3.4523 ** 2) + 0.4 : 0);
  const z = 24.766 + radius * Math.sin(angle);
  const target = ((b.elevator ?? 0.49) + 0.11) / 0.0254;
  const pocket =
    !ball && (b.acquire || (!b.goal && !b.manualHeight && !b.placing));
  const minLift = angle < -0.57 && angle > -1.41 ? 3 : 0;
  const lift = Math.max(minLift, Math.min(49, pocket ? 0 : target - z));
  return {
    angle,
    lift,
    point: [(6.56 + radius * Math.cos(angle)) * 0.0254, 0, (z + lift) * 0.0254],
  };
}
export function grip(b) {
  const t = b.m.teamModel;
  const z = b.elevator ?? 0.49;
  if (!t) return [0.225, 0, z + 0.11];
  const x =
    t.x +
    ({ tilt: 0.12, boom: 0.13, arm: 0.1, shoulder: 0.09 }[t.style] || 0.045) *
      Math.min(1, (z - 0.38) / 1.3);
  if (t.id === "op25") {
    return lightningPose(b).point;
  }
  if (b.type === "algae") {
    const w = b.wristAngle ?? -0.15;
    if (["firefly", "spectre", "aurelia"].includes(t.id))
      return [x + 0.19 * Math.cos(w), 0, z + 0.11 - 0.19 * Math.sin(w)];
    return [
      x +
        ({ undertow: 0.17, daisy25: 0.125, bread25: 0.1, vortex25: 0.08 }[
          t.id
        ] || 0.08),
      0,
      z + 0.11,
    ];
  }
  return [x, 0, z + 0.11];
}
export function carried(b) {
  const p = grip(b),
    q = b.acquire;
  if (!q) return p;
  const t = b.m.teamModel,
    layout = t?.assembly;
  const u = Math.min(1, q.age / (layout?.handoff || 0.34));
  if (t?.id === "op25" && b.type === "coral") {
    const path = [
      q.point,
      [-0.56, q.point[1] * 0.72, 0.19],
      [-0.267, q.point[1] * 0.38, 0.258],
      [-0.025, 0, 0.222],
      [0.14, 0, 0.192],
      [0.212, 0, 0.175],
      p,
    ];
    const n = Math.min(5, Math.floor(6 * u));
    return path[n].map((v, i) => v + (6 * u - n) * (path[n + 1][i] - v));
  }
  if (
    t?.id === "undertow" &&
    b.type === "coral" &&
    (q.source || q.point[2] <= 0.22)
  ) {
    // Both entries are behind the mast. Converge in the same roller channel
    // and pass the tube through the elevator to the scoring wrist.
    const y = Math.min(0.216, Math.max(-0.216, q.point[1]));
    const entry = q.source
      ? [
          [-0.269, y, 1.147],
          [-0.251, y * 0.63, 0.827],
          [-0.173, y * 0.18, 0.577],
        ]
      : [q.point, [-0.524, y * 0.78, 0.216], [-0.342, y * 0.45, 0.292]];
    const path = [
      ...entry,
      [-0.105, 0, 0.334],
      [0.057, 0, 0.346],
      [0.158, 0, 0.412],
      p,
    ];
    const n = Math.min(5, Math.floor(6 * u));
    return path[n].map((v, i) => v + (6 * u - n) * (path[n + 1][i] - v));
  }
  if (q.source && t?.id === "baja25") {
    const path = [
      [-0.322, q.point[1] * 0.46, 0.947],
      [-0.23, 0, 0.764],
      [-0.11, 0, 0.558],
      [0.038, 0, 0.391],
      p,
    ];
    const n = Math.min(3, Math.floor(4 * u));
    return path[n].map((v, i) => v + (4 * u - n) * (path[n + 1][i] - v));
  }
  if (q.point[2] > 0.22)
    return p.map(
      (v, i) =>
        q.point[i] +
        u * (v - q.point[i]) +
        (i === 2 ? 0.12 * Math.sin(u * Math.PI) : 0),
    );
  // Lead the tube over the bumper, center it in the powered tunnel, then lift it.
  const align =
    t?.style === "fork" || t?.style === "funnel" || t?.id === "bread25";
  const path = [
    q.point,
    [(layout?.nose || 0.614) - 0.113, q.point[1] * 0.6, 0.241],
    [align ? 0.157 : 0.318, 0, align ? 0.343 : 0.32],
    p,
  ];
  const j = Math.min(2, Math.floor(3 * u)),
    a = 3 * u - j;
  return path[j].map((v, i) => v + a * (path[j + 1][i] - v));
}
export function addTeams(library) {
  for (const [game, list] of [
    ["reef", reef],
    ["rebuilt", rebuilt],
  ])
    for (const row of list) {
      const [
        id,
        team,
        title,
        tint,
        style,
        stages,
        rate,
        width,
        x,
        speed,
        climb,
        size,
        drive,
      ] = row;
      const rf = game === "reef",
        year = rf ? 2025 : 2026,
        source = refs[year + "-" + team],
        cad = !!source.cad && id !== "windup26";
      const plannerInertia = ["baja25", "windup26", "reblitz"].includes(id);
      const teamModel = {
        id,
        year,
        team,
        plannerInertia,
        title,
        tint,
        style,
        stages,
        rate,
        width,
        x,
        size,
        drive,
        source,
        cad,
        note: row.at(-1),
      };
      teamModel.assembly = assembly(id);
      if (!rf) {
        teamModel.guide = intakeGuide(teamModel);
        teamModel.trench = { bear26: 60, ripcurrent: 85 }[id] || 20;
      }
      library[id] = {
        id,
        name: team + " · " + title,
        teamModel,
        game,
        group: cad ? "Team CAD · articulated" : "BEAN · team design studies",
        cap: rf ? 1 : row[13],
        climb,
        speed,
        rate: rf ? 1.5 : row[14],
        type: rf ? "coral" : "fuel",
        extra: "",
      };
    }
}
