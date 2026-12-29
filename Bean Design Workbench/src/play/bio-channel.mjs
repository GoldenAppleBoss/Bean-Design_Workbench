// v6.5 keeps the v6.4 roller centers and tangent runs in millimeters.
import profile from "./bio-channel.json" with { type: "json" };
const {
  track,
  rollers_mm: [lead, lift, elbow, pivot],
  bridge_mm,
  crown_mm,
  lip_mm,
} = profile;
export const diameter = 147.32;
export const leadRoller = lead;
// Working faces of the bolt-on liners, in robot coordinates (SI).
// The leading edge sits behind the roller, entirely within the truss.
import guide from "./pinch-liner.json" with { type: "json" };
export const liner = Object.freeze({
  half: guide.half / 1000,
  open: guide.open / 1000,
  knee: guide.knee / 1000,
  tip: guide.tip / 1000,
  end: guide.end / 1000,
  web: guide.web / 1000,
  webHalf: guide.webHalf / 1000,
});
function heightAt(points, x) {
  const mm = x * 1000;
  for (let i = 1; i < points.length; i++) {
    const [b, v] = points[i];
    if (mm <= b) {
      const [a, u] = points[i - 1];
      return (u + ((mm - a) * (v - u)) / (b - a)) / 1000;
    }
  }
  return points.at(-1)[1] / 1000;
}
export const linerLow = (x) => heightAt(guide.floor, x);
export const linerHigh = (x) => heightAt(guide.roof, x);
// Archived lanes in millimetres, +Y robot left. The +15 mm Rise lane breaks
// symmetry on an end-on pickup. The matching Bend lane is at −4 mm.
export const riseLanes = Object.freeze([
  -175, -137, -99, -61, -23, 15, 57, 95, 133, 171,
]);
// Archived v6 lead-driven upper drum, metres in the deployed intake frame.
export const drum = Object.freeze({
  x: 0.680522625,
  z: 0.1594,
  radius: 0.0225,
  half: 0.202,
});
export const drumSpeed = (tread = 2.25) =>
  (((tread * 24) / 15) * drum.radius) / 0.024199;
// Archived v5.7 shared Lead axle. Allow 0.6 mm running clearance beside each 15 mm
// belt and keep both outer ends inside the original truss.
export const rollerSections = Object.freeze(
  Array.from({ length: riseLanes.length + 1 }, (_, i) =>
    Object.freeze([
      i ? riseLanes[i - 1] + 8.1 : -202,
      i < riseLanes.length ? riseLanes[i] - 8.1 : 202,
    ]),
  ),
);
export const bendLanes = Object.freeze([-118, -42, -4, 38, 114]);
// Half widths and centers of the installed strips in mm. The static
// channel check and the moving contact solver read this same layout.
function band(half, centers) {
  return Object.freeze({ half, centers: Object.freeze(centers) });
}
const pickup = band(31, [-115, 0, 115]),
  turn = band(23, [-57, 57]),
  index = band(7.5, [-23, 19]);
export const roofBands = Object.freeze([pickup, turn, index, index]);
export const indexLanes = index.centers;
export const returnBand = band(7.5, [-92, 0, 92]);
export const meterLanes = Object.freeze([-23, 23]);
export const meterFloor = band(7.5, [-95, -23, 23, 95]);
const launchTires = band(12.77, [-59, 0, 59]);
export function beltOverlap(roof, above, side = 0, size = diameter) {
  const { centers, half } = roofBands[roof];
  return acrossStrip(centers, half, above, side, size);
}
function acrossStrip(lanes, r, above, side, size) {
  let offset = Infinity;
  for (const y of lanes) offset = Math.min(offset, Math.abs(y - side));
  const dy = Math.max(0, offset - r) / 126.8;
  return above - size * 0.5 * (1 - Math.sqrt(Math.max(0, 1 - dy * dy)));
}
const { hypot, min, max, atan2 } = Math;
export const leadSlope = 0.2 / 404;
export const rollers = [
  [lead, 24.199],
  [[513.942225, 328.876842], 22.5],
];
const bend = rollers[1][0];
export const upper = [
  [lead, bend, 24.199],
  [bend, pivot, 24.199],
  [pivot, pivot, 24.199],
  [...crown_mm.slice().reverse(), 0],
];
export const transferRoller = [[454, 110.887574], 17.5];
const [second, r2] = transferRoller;
const idler = (x, z) => [[x, z], [x, z], 12];
export const lower = [
  [lift, lift, 15.875],
  [second, second, r2],
  idler(426, 162),
  idler(395, 164),
  [...bridge_mm.slice().reverse(), 0],
  [lip_mm, lip_mm, 17.037],
  [...profile.floor_mm, 0],
];
function nearest(x, z, surfaces, ground) {
  let gap = ground ? z : Infinity,
    face = ground ? 0 : -1;
  for (let i = 0; i < surfaces.length; i++) {
    const [[a, b], [c, d], r] = surfaces[i],
      dx = c - a,
      dz = d - b;
    const u = min(
      1,
      max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)),
    );
    const distance = hypot(x - a - u * dx, z - b - u * dz) - r;
    if (distance < gap) {
      gap = distance;
      face = i + (ground ? 1 : 0);
    }
  }
  return [gap, face];
}
// Signed overlap of a round undeformed section. A positive sum alone
// cannot prove restraint. Both surfaces must touch the same section.
export function contact(x, z, size = diameter) {
  const [top, roof] = nearest(x, z, upper, false),
    [bottom, bed] = nearest(x, z, lower, true);
  const above = size / 2 - top,
    below = size / 2 - bottom,
    pinch = above + below;
  return { above, below, pinch, roof, bed };
}
// Static inspection and purge only. Solve equal deflection at each X.
// Free-motion intake dynamics never read this curve.
function balanceHeight(x) {
  let lo = 40,
    hi = 265;
  for (let i = 0; i < 24; i++) {
    const z = (lo + hi) / 2,
      { above, below } = contact(x, z);
    if (above > below) hi = z;
    else lo = z;
  }
  return (lo + hi) / 2;
}
export const approach = Array.from({ length: 379 }, (_, i) =>
  i === 378 ? 302.259471 : 680 - i,
).map((x) => [x, 1, balanceHeight(x)]);
export function height(x) {
  if (x > 680) return Math.min(73.66, approach[0][2] + (x - 680) * 0.25);
  const i = min(approach.length - 2, Math.floor(680 - x)),
    a = approach[i],
    b = approach[i + 1];
  return a[2] + ((b[2] - a[2]) * (x - a[0])) / (b[0] - a[0]);
}
export function section(x, z = height(x)) {
  const { pinch, bed } = contact(x, z);
  // At the carpet the lower surface stays on the floor. Above the carpet
  // orient the local compression axis normal to the center path.
  if (!bed) return [0, min(1, (2 * z) / diameter)];
  const angle = atan2(height(x - 5) - height(x + 5), 10);
  return [angle, 1 - max(0, pinch) / diameter];
}
// Station increases toward the Door along the 4° rail. At the split, use
// the closer of each fixed magazine surface and the rear pair of idlers.
// 36T pulleys with rubber backing. The rear axes are 103 mm from the path.
const { base_mm: base, rear_mm: rear, floor_mm } = profile;
const railRoof = [
  [...crown_mm, 0],
  [rear, rear, 33.748],
  [pivot, pivot, 24.199],
];
// The new receiver has a different idler and backing thickness. Keep the
// original tangent for archived robots and their dimensional checks.
const mountedIdler = [284, 336];
const dx = mountedIdler[0] - rear[0],
  dz = mountedIdler[1] - rear[1],
  dist = Math.hypot(dx, dz);
const phi = Math.atan2(dz, dx) - Math.acos((33.7 - 24.2) / dist);
const point = ([x, z], r) => [x + r * Math.cos(phi), z + r * Math.sin(phi)];
const mountedRoof = [
  [point(rear, 33.7), point(mountedIdler, 24.2), 0],
  [rear, rear, 33.7],
  [mountedIdler, mountedIdler, 24.2],
];
const railBed = [
  [...floor_mm, 0],
  [base, base, 33.748],
  [lip_mm, lip_mm, 17.037],
  [second, second, r2],
];
const slope = (4 * Math.PI) / 180;
export const stationAt = (x) => (x + 1) / Math.cos(slope);
// Finite rear pulleys and the two 4 in launch wheels, millimetres.
// Extending the straight belt past its last pulley hid a short free span.
export const meterEnd = -190,
  wheelCenter = -275;
export function rearSpan(size = diameter) {
  const reach = (r, h) => Math.sqrt(max(0, (size / 2 + r) ** 2 - h * h));
  const leave = meterEnd - reach(33.748, 103),
    enter = wheelCenter + reach(50.8, 115.8);
  return { leave, enter, gap: max(0, leave - enter) };
}
export function railContact(s, size = diameter, side, mounted = false) {
  const x = -1 + s * Math.cos(slope),
    z = 269 - s * Math.sin(slope);
  const stage = min(
    hypot(max(0, s + 30, meterEnd - s), 103) - 33.748,
    hypot(s - wheelCenter, 115.8) - 50.8,
  );
  const top = nearest(x, z, mounted ? mountedRoof : railRoof, false)[0],
    bed = nearest(x, z, railBed, false)[0];
  if (side != null) {
    // Keep the two faces separate. An outboard lower lane supports a
    // misplaced Seed under gravity without implying an upper drive contact.
    const tire = acrossStrip(
      launchTires.centers,
      launchTires.half,
      size / 2 + 50.8 - hypot(s - wheelCenter, 115.8),
      side,
      size,
    );
    const meter = size / 2 + 33.748 - hypot(max(0, s + 30, meterEnd - s), 103);
    const upper = max(
      tire,
      acrossStrip(meterLanes, 7.5, meter, side, size),
      acrossStrip(indexLanes, index.half, size / 2 - top, side, size),
    );
    const lower = max(
      tire,
      acrossStrip(meterFloor.centers, meterFloor.half, meter, side, size),
      acrossStrip(
        returnBand.centers,
        returnBand.half,
        size / 2 - bed,
        side,
        size,
      ),
    );
    // Equalize only when there is enough compression for two opposed
    // reactions. Never lift a misplaced Seed clear of its sole support.
    const rise =
      upper + lower > 0
        ? (lower - upper) * 0.5 * min(1, max(0, (6 - Math.abs(s)) / 2))
        : 0;
    return {
      above: upper + rise,
      below: lower - rise,
      pinch: upper + lower,
      rise,
    };
  }
  const above = size / 2 - min(stage, top),
    below = size / 2 - min(stage, bed);
  return { above, below, pinch: above + below, rise: 0 };
}
