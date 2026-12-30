// Compute deployment samples directly from the installed R4B BTR2 meshes.
// Millimetres, grams in BTR2. Metres, kilograms and kg*m² on the chassis.
// Per-component bounding box approximation for local polar inertia.
const fs = require("node:fs"),
  path = require("node:path"),
  z = require("node:zlib");
const root =
  process.argv[2] || path.join(__dirname, "../../dist/play/bioturret-r4");
let moving = [],
  J,
  stroke,
  highest = 0;
for (const name of ["host", "r4", "panels"]) {
  const f = z.gunzipSync(fs.readFileSync(path.join(root, name + ".bin")));
  const n = f.readUInt32LE(4),
    start = 12 + ((n + 3) & ~3);
  const { items, bank, motion } = JSON.parse(f.subarray(12, 12 + n));
  if (name === "host") {
    J = motion.J;
    stroke = motion.stroke;
  }
  for (const a of items) {
    const [offset, count, , , q] = bank[a.at(-2)],
      o = a.at(-1),
      lo = [Infinity, Infinity, Infinity],
      hi = lo.map((v) => -v);
    for (let i = 0; i < count * 3; ++i) {
      const j = i % 3,
        u = o[j] + f.readInt16LE(start + offset + 2 * i) / q;
      lo[j] = Math.min(lo[j], u);
      hi[j] = Math.max(hi[j], u);
    }
    if (a[3] !== "input") highest = Math.max(highest, hi[2]);
    moving.push([
      a[3],
      a[7] * 0.001,
      lo.map((u, j) => (u + hi[j]) / 2000),
      lo.map((u, j) => (hi[j] - u) * 0.001),
    ]);
  }
}
// 1,300 g existing distributed allowance + two 44 g Servo Hubs.
moving.push(["Base", 1.388, [0, 0, 0.176], [0.6, 0.6, 0.12]]);
const empty = moving.reduce((s, p) => s + p[1], 0),
  samples = [],
  rise = [],
  arm = { yaw: [0, 0], feed: [0, 0] };
for (let i = 0; i <= 20; i++) {
  let I = 0,
    tot = 0;
  for (const [group, m, [x, y, z], [w, d, h]] of moving) {
    const t = group === "input" ? (-(1 - i / 20) * stroke * Math.PI) / 180 : 0;
    const c = Math.cos(t),
      s = Math.sin(t),
      a = J[0] / 1000,
      b = J[1] / 1000;
    const X = a + c * (x - a) + s * (z - b),
      Z = b - s * (x - a) + c * (z - b);
    I += m * (X * X + y * y + (w * w * c * c + h * h * s * s + d * d) / 12);
    tot += m * Z;
    if (i === 0 && ["head", "grip"].includes(group)) {
      const v = arm[group === "head" ? "yaw" : "feed"],
        k = group === "head" ? (-94.8 * Math.PI) / 180 : 0;
      v[0] += m * ((x + 0.194) * Math.cos(k) - y * Math.sin(k));
      v[1] += m * ((x + 0.194) * Math.sin(k) + y * Math.cos(k));
    }
  }
  rise.push(tot / empty);
  samples.push(I);
}
// Express the baseline about the zero-angle shooter, not its parked angle.
const k = (94.8 * Math.PI) / 180,
  [x, y] = arm.yaw;
for (let i = 0; i < samples.length; i++)
  samples[i] += 0.388 * (x * (Math.cos(k) - 1) - y * Math.sin(k));
if (Math.abs(empty - 63.5935638) > 0.001) throw Error("Reconcile R4B mass");
fs.writeFileSync(
  path.join(__dirname, "r4drive.json"),
  JSON.stringify(
    { empty, samples, rise, arm, height: Math.ceil(highest + 3) / 1000 },
    (k, v) => (typeof v === "number" ? +v.toFixed(7) : v),
    2,
  ) + "\n",
);
