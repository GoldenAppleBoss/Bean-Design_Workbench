// Simplified joint limits fitted to the linked designs. Distances are in
// metres and times in seconds. Tune estimates here, in one frame shared by
// the intake collision gate, internal guides, shooter and rendering.
const configurations = {
  // pickup, roller X, roller radius, travel time, bed rise per metre, flywheel radius, axle height, shell, accent
  citrus26: [
    "pivot",
    0.609,
    0.0254,
    0.39,
    0.115,
    0.04445,
    0.509,
    0xe4ae12,
    0x17191b,
  ],
  windup26: [
    "slide",
    0.617,
    0.0254,
    0.45,
    0.115,
    0.051,
    0.48,
    0x202629,
    0x19a6a6,
  ],
  ripcurrent: [
    "slide",
    0.641,
    0.049,
    0.35,
    0.09,
    0.0381,
    0.475,
    0x202327,
    0x19949d,
  ],
  poofs26: [
    "slide",
    0.65,
    0.041,
    0.35,
    0.061,
    0.0381,
    0.478,
    0x161c25,
    0x2671eb,
  ],
  op26: [
    "slide",
    0.647,
    0.0254,
    0.38,
    0.082,
    0.0508,
    0.486,
    0xd5d9de,
    0x42484e,
  ],
  reblitz: [
    "pivot",
    0.632,
    0.042,
    0.32,
    0.268,
    0.051,
    0.501,
    0xb7bfc6,
    0x8b5ecd,
  ],
  omega26: [
    "pivot",
    0.61,
    0.043,
    0.4,
    0.142,
    0.0381,
    0.463,
    0x202127,
    0xff4595,
  ],
  downpour: [
    "pivot",
    0.625,
    0.047,
    0.33,
    0.122,
    0.051,
    0.489,
    0x202123,
    0xe3b33d,
  ],
  bear26: [
    "slide",
    0.63,
    0.042,
    0.44,
    0.096,
    0.0508,
    0.502,
    0x343638,
    0xffca31,
  ],
  cyclone: [
    "slide",
    0.651,
    0.045,
    0.38,
    0.073,
    0.0508,
    0.493,
    0x22252e,
    0xc32731,
  ],
  // For REEFSCAPE, lift base X and ground handoff duration replace the last two motion parameters.
  op25: ["float", 0.637, 0.048, 0.32, 0, -0.073, 0.4, 0xc3c9ce, 0x4984bc],
  undertow: ["pivot", 0.64, 0.0381, 0.15, 0, -0.117, 0.28, 0x136bda, 0x1b212a],
  spectre: ["pivot", 0.582, 0.04, 0.33, 0, -0.26, 0.31, 0xbfcbd2, 0x39b886],
  firefly: ["pivot", 0.615, 0.044, 0.39, 0, -0.24, 0.41, 0xd2a84a, 0xf5f2ec],
  bread25: ["pivot", 0.648, 0.043, 0.34, 0, -0.153, 0.39, 0x24282a, 0xd78137],
  aurelia: ["pivot", 0.622, 0.046, 0.38, 0, -0.176, 0.45, 0x25282c, 0x194bb8],
  daisy25: ["pivot", 0.603, 0.038, 0.41, 0, -0.143, 0.43, 0xc3cbd0, 0xeab844],
  vortex25: ["pivot", 0.599, 0.043, 0.4, 0, -0.192, 0.39, 0x364e78, 0xa8dc43],
};
export function assembly(id) {
  const v = configurations[id];
  if (!v) return null;
  const [kind, nose, radius, travel, slope, dimension, last, shell, accent] = v;
  // Bearing centres in the intake-forward frame. Lateral offsets
  // estimated from the competition assembly photos and turret diameters.
  // OPR26-B-A00, sheet 2. Intake points along +X.
  const pivotY = id === "op26" ? -0.18415 : 0;
  return {
    kind,
    nose,
    radius,
    travel,
    slope,
    shell,
    accent,
    pivotY,
    ...(slope
      ? { flywheel: dimension, height: last }
      : { base: dimension, handoff: last }),
  };
}
export const bedHeight = (spec, x) =>
  0.273 + spec.slope * Math.min(0.413, Math.max(0, x + 0.111));
export function intakeGuide(t, y = 0) {
  const { nose, radius, slope } = t.assembly;
  const x = nose - 0.098,
    z = bedHeight(t.assembly, 0.3);
  return [
    [nose + radius + 0.065, y, 0.075],
    [nose, y, 0.077],
    [x + 0.042, y, 0.12],
    [x, y, 0.186],
    [x - 0.042, y, 0.251],
    [0.413, y, z + 0.015],
    [0.37, y, z + 0.038],
    [0.295, y, z + 0.009],
    [0.21, y, bedHeight(t.assembly, 0.21)],
    [0.104, y, 0.273 + 0.215 * slope],
    [0.005, y, 0.273 + 0.116 * slope],
    [-0.063, y, 0.273 + 0.048 * slope],
    [-0.113, y, 0.276],
  ];
}
export const feedLanes = (t) =>
  t.style === "turret"
    ? 1
    : t.style === "twin"
      ? 2
      : t.id === "omega26"
        ? 3
        : 4;
export function feedY(t, y) {
  const n = feedLanes(t);
  return n === 1
    ? 0
    : n === 2
      ? 0.151 * Math.sign(y)
      : n === 3
        ? Math.round(y / 0.19) * 0.19
        : y;
}
export function outlet(t) {
  const { flywheel, height } = t.assembly;
  return {
    x: t.x,
    y: t.assembly.pivotY,
    z: height,
    flywheel,
    clearance: flywheel + 0.066,
  };
}
