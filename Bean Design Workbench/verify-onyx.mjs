import fs from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";
import { solidAssembly27 } from "./dist/step/reconstruct27.mjs";
import { restore } from "./dist/step/decode.mjs";
const bytes = (f) => fs.readFileSync(new URL("./dist/" + f, import.meta.url));
const m = JSON.parse(bytes("step/Onyx-27.json")),
  cad = bytes("assets/robots/onyx-r9.bin");
assert.equal(m.sha, createHash("sha256").update(cad).digest("hex"));
assert.equal(m.parts, JSON.parse(gunzipSync(cad)).items.length);
assert.equal(
  m.parts,
  bytes("step/Onyx-27.csv").toString().trim().split("\n").length - 1,
);
assert.equal(m.subsystems, 10);
assert.equal(m.mesh, 0);
assert.equal(m.triangles, 0);
let n = 0;
const hash = createHash("sha256");
for await (const v of solidAssembly27(
  async (name) => new Uint8Array(bytes("step/" + name)),
  restore,
)) {
  hash.update(v);
  n += v.length;
}
assert.equal(n, m.length);
assert.equal(hash.digest("hex"), m.stepHash);
console.log(
  "Verified",
  m.parts,
  "parts in",
  m.subsystems,
  "subsystems,",
  n,
  "STEP bytes",
);
