// Same indexed field records and millimetre coordinates as beforeCore.
// node src/play/pack-crystal.cjs [path to Crystal Caverns Field.step]
const fs = require("fs"),
  { gzipSync, gunzipSync } = require("zlib"),
  path = require("path"),
  { createHash } = require("crypto");
const file = process.argv[2] && path.resolve(process.argv[2]);
process.chdir(__dirname);
const dst = "../../dist/play/",
  source = "Crystal Caverns Field.step.gz",
  gzip = (b) => gzipSync(b, { level: 9 });
function hull(v) {
  const map = new Map();
  for (let j = 0; j < v.length; j += 3)
    if (v[j + 2] < 255) {
      const p = [v[j], v[j + 1]];
      map.set(p.join(), p);
    }
  const xy = [...map.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  function side(points) {
    const r = [];
    for (const p of points) {
      while (r.length > 1) {
        const a = r.at(-2),
          b = r.at(-1);
        if ((b[0] - a[0]) * (p[1] - a[1]) > (b[1] - a[1]) * (p[0] - a[0]))
          break;
        r.pop();
      }
      r.push(p);
    }
    return r.slice(0, -1);
  }
  return side(xy).concat(side(xy.reverse()));
}
async function pack() {
  const step = file
      ? fs.readFileSync(file)
      : gunzipSync(fs.readFileSync(source)),
    sha256 = createHash("sha256").update(step).digest("hex");
  const oc = await require("occt-import-js")();
  const result = oc.ReadStepFile(step, {
    linearUnit: "millimeter",
    linearDeflectionType: "bounding_box_ratio",
    linearDeflection: 0.003,
    angularDeflection: 0.5,
  });
  if (!result.success || result.meshes.length !== 1036)
    throw Error("Check Crystal Caverns STEP revision");
  const carpet = result.meshes[6].attributes.position.array.reduce(
    (v, h, i) => (i % 3 === 2 ? Math.max(v, h) : v),
    0,
  );
  const walls = [],
    bounds = [];
  const parts = result.meshes.map((m, id) => {
    const a = m.attributes.position.array,
      positions = [],
      indices = [],
      seen = new Map(),
      b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (const n of m.index.array) {
      const xyz = [0, 1, 2].map((k) =>
          Math.round(a[n * 3 + k] - (k === 2 ? carpet : 0)),
        ),
        key = xyz.join();
      if (!seen.has(key)) {
        seen.set(key, positions.length / 3);
        positions.push(...xyz);
        for (let k = 0; k < 3; k++) {
          b[k] = Math.min(b[k], xyz[k]);
          b[k + 3] = Math.max(b[k + 3], xyz[k]);
        }
      }
      indices.push(seen.get(key));
    }
    if (!positions.length || !b.every(Number.isFinite))
      throw Error("Empty STEP part " + id);
    bounds.push(b);
    const [x, y, z, X, Y, Z] = b,
      white = m.color?.every((c) => c > 0.98);
    // Clear guard and station panels retain their frames. All parts remain in the display.
    const glass = white && Z - z > 390 && Math.min(X - x, Y - y) < 30;
    const color =
      "#" +
      (m.color || [0.47, 0.51, 0.56])
        .map((c) =>
          Math.round(255 * c)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
    if (z < 230 && Z > 90 && x < 8260 && X > -8260 && y < 4120 && Y > -4120) {
      const polygon = hull(positions);
      if (polygon.length >= 3) walls.push({ id, polygon });
    }
    return {
      name: "step-" + id,
      color,
      positions,
      indices,
      ...(glass ? { opacity: 0.27 } : {}),
    };
  });
  const bin = gzip(JSON.stringify({ source: sha256, parts }));
  const layout = {
    source: "Crystal Caverns Field.step",
    sha256,
    units: "mm",
    carpet,
    bodies: parts.length,
    halfExtents: [bounds[147][0], bounds[452][1]],
    line: Math.round((bounds[1017][0] + bounds[1017][3]) / 2),
    walls,
  };
  if (file) fs.writeFileSync(source, gzip(step));
  fs.writeFileSync(dst + "crystal.bin", bin);
  fs.writeFileSync("crystal-layout.json", JSON.stringify(layout) + "\n");
  console.log(
    layout.bodies,
    layout.halfExtents,
    layout.line,
    layout.carpet,
    walls.length,
    bin.length,
  );
}
pack().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
