// Robot-local metres. Based on MECO 8324's published AdvantageScope assemblies.
// Each coordinate on the path is a ball centre, including roller compression.
const { sin, cos, min, max, hypot, PI } = Math,
  rad = PI / 180;
export const rackTilt = 7.5 * rad;
export const remySafety = 0.13;
export const notePivot = [0.09651731, 0, 0.3551707];
export function remyHood(b, p) {
  // Encoder zero deflects the exit 16 degrees from vertical. Table in inches and turns.
  const d = p ? hypot(p.x - b.x, p.y - b.y) / 0.0254 : 0;
  const map = [
    [46.003, 0],
    [123.24, 0.019],
    [144.6, 0.02],
    [210.47, 0.02],
    [236, 0.049],
  ];
  for (let i = 1; i < map.length; i++) {
    let [x, a] = map[i - 1],
      [y, v] = map[i];
    if (d <= y) return (a + (v - a) * max(0, (d - x) / (y - x))) * 2 * PI;
  }
  return 0.049 * 2 * PI;
}
export function remyPath(q, y) {
  const p = (x, z) => [x, y, z];
  // Contact the rack, pass its kicker and travel rearwards across the live floor.
  // Follow the wrapped shooter from underneath to the hood at the rear of the drum.
  const path = [
    p(0.68, 0.075),
    p(0.608, 0.083),
    p(0.567, 0.134),
    p(0.523, 0.205),
    p(0.489, 0.267),
    p(0.452, 0.326),
    p(0.405, 0.353),
    p(0.345, 0.321),
    p(0.261, 0.309),
    p(0.149, 0.287),
    p(0.048, 0.266),
    p(-0.037, 0.255),
    p(-0.106, 0.25),
    p(-0.162, 0.26),
    p(-0.197, 0.29),
    p(-0.22, 0.346),
    p(-0.226, 0.393),
  ];
  for (let i = 0; i < 6; i++) {
    let a = ((16 * rad + q) * i) / 5;
    path.push(p(-0.104 - 0.121 * cos(a), 0.425 + 0.121 * sin(a)));
  }
  const last = path.at(-1),
    a = 16 * rad + q;
  path.push(p(last[0] + 0.087 * sin(a), last[2] + 0.087 * cos(a)));
  return path;
}
// Narrow single-ball teaching robot. ±Y clearance follows the 222 mm indexer.
// The jackshaft is the swing pivot. The roller feeds beneath it into the backer.
export const notePath = [
  [0.46, 0, 0.075],
  [0.388, 0, 0.076],
  [0.329, 0, 0.113],
  [0.255, 0, 0.164],
  [0.175, 0, 0.222],
  [0.1, 0, 0.258],
  [0.044, 0, 0.282],
  [0.014, 0, 0.324],
  [0.01, 0, 0.396],
  [0.016, 0, 0.465],
  [0.002, 0, 0.511],
  [-0.039, 0, 0.574],
];
export function rackAngle(b, p) {
  const target = (b.hoodTarget = remyHood(b, p));
  if (!b.feeding) b.hoodAngle += max(-0.029, min(0.029, target - b.hoodAngle));
}
