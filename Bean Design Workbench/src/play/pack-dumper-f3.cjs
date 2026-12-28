// Run from any directory. The optional arguments are the model and output paths.
const {
  existsSync,
  readFileSync,
  mkdirSync,
  writeFileSync,
} = require("node:fs");
const { dirname, resolve } = require("node:path");
const { execFileSync } = require("node:child_process");
const { gzipSync, gunzipSync } = require("node:zlib");
const bundled = resolve(__dirname, "../dumper-f3/model.json.gz");
const source = existsSync(bundled)
  ? bundled
  : resolve(__dirname, "../../../../model.json");
const dest = resolve(__dirname, "../../dist/play/dumper-f3.bin");

function readModel(input = source) {
  const bytes = readFileSync(input);
  const model = JSON.parse(
    bytes[0] === 31 && bytes[1] === 139 ? gunzipSync(bytes) : bytes,
  );
  const fixtures = resolve(__dirname, "../dumper-f3/loaded-states.json");
  if (existsSync(fixtures)) model.fixtures = JSON.parse(readFileSync(fixtures));
  return model;
}
function packDumper(input = source) {
  const model = readModel(input);
  const { name, parts, mesh, profile } = model;
  if (!Array.isArray(parts) || !parts.length || !Array.isArray(mesh))
    throw Error("Missing F3 assembly in " + input);
  const ids = new Set();
  for (const p of parts) {
    if (!p.id || ids.has(p.id) || !mesh[p.mesh])
      throw Error("Invalid F3 body " + p.id);
    ids.add(p.id);
  }
  for (const [i, [v, t]] of mesh.entries()) {
    if (
      v.length % 3 ||
      !v.every(Number.isFinite) ||
      t.length % 3 ||
      !t.every((j) => Number.isInteger(j) && j >= 0 && j < v.length / 3)
    )
      throw Error("Invalid F3 mesh " + i);
  }
  const replay = JSON.parse(
    execFileSync(
      process.execPath,
      [resolve(__dirname, "dumper-replay.mjs"), input],
      { windowsHide: true, maxBuffer: 16 * 1024 * 1024 },
    ),
  );
  replay.cycles = require("./f3-cycles.cjs")(model);
  return gzipSync(
    JSON.stringify({
      name,
      parts,
      mesh,
      profile,
      replay,
      fixtures: { 36: model.fixtures[36] },
    }),
    { level: 9 },
  );
}
if (require.main === module) {
  const data = packDumper(process.argv[2]),
    output = process.argv[3] || dest;
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, data);
  console.log(output, data.length, "bytes");
}
module.exports = { packDumper, readModel, source };
