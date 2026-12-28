// Stream the same file served by the Workbench and check the full reference graph.
import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { solidAssembly27 } from "../../dist/step/reconstruct27.mjs";
import { restore } from "../../dist/step/decode.mjs";
const get = (f) => fs.readFileSync("dist/step/" + f);
const meta = JSON.parse(get("Onyx-27.json"));
const state = new Uint8Array(meta.highestEntity + 1);
let defs = 0,
  refs = 0,
  products = 0,
  mounts = 0,
  cylinders = 0,
  vision = 0,
  bytes = 0,
  tail = "";
const hash = createHash("sha256");
for await (const chunk of solidAssembly27(get, restore)) {
  bytes += chunk.length;
  hash.update(chunk);
  const text = tail + Buffer.from(chunk).toString("latin1"),
    end = text.lastIndexOf(";") + 1,
    s = text
      .slice(0, end)
      .replace(/'(?:[^']|'')*'/g, (q) => (q.startsWith("'VIS-") ? q : ""));
  tail = text.slice(end);
  const re = /#(\d+)(\s*=)?/g;
  let m;
  while ((m = re.exec(s))) {
    const n = +m[1];
    if (n >= state.length) throw Error("out of range " + n);
    if (m[2]) {
      if (state[n] & 1) throw Error("duplicate " + n);
      state[n] |= 1;
      defs++;
    } else {
      state[n] |= 2;
      refs++;
    }
  }
  products += (s.match(/=\s*PRODUCT\(/g) || []).length;
  cylinders += (s.match(/CYLINDRICAL_SURFACE\(/g) || []).length;
  mounts += (s.match(/NEXT_ASSEMBLY_USAGE_OCCURRENCE\(/g) || []).length;
  vision += (s.match(/NEXT_ASSEMBLY_USAGE_OCCURRENCE\('VIS-/g) || []).length;
}
assert.equal(state.indexOf(2), -1);
assert.equal(bytes, meta.length);
assert.equal(vision, 24);
assert.equal(mounts, meta.parts + meta.subsystems);
assert.equal(products, meta.definitions + meta.subsystems + 1);
const stepHash = hash.digest("hex");
if (process.argv.includes("--seal")) {
  meta.stepHash = stepHash;
  fs.writeFileSync("dist/step/Onyx-27.json", JSON.stringify(meta));
} else assert.equal(stepHash, meta.stepHash);
console.log(
  JSON.stringify(
    {
      version: 27,
      bytes,
      defs,
      refs,
      bodies: meta.solids,
      products,
      mounts,
      cylinders,
      occurrences: meta.parts,
      subsystems: meta.subsystems,
      stepHash,
    },
    null,
    2,
  ),
);
