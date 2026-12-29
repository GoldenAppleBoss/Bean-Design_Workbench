// Geometry derived from the joint limits in robots/, in one frame shared by
// the intake collision gate, internal guides, shooter and rendering.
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
