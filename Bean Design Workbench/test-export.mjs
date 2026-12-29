import fs from "node:fs";
import vm from "node:vm";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { restore } from "./dist/step/decode.mjs";
import { gunzipSync } from "node:zlib";
import DF from "./src/dumper-f3/motion.js";
import stepF3 from "./src/dumper-f3/step.js";
const read = (p) => fs.readFileSync(p, "utf8"),
  json = (f) => JSON.parse(read("src/" + f + ".json"));
globalThis.fetch = async (url) =>
  new Response(fs.readFileSync(url), {
    headers: { "Content-Type": "application/wasm" },
  });
const parts = JSON.parse(read("dist/step/catalog.json"));
for (const p of Object.values(parts))
  await restore(fs.readFileSync("dist/step/" + p.name), p);
const hash = createHash("sha256");
for (const p of JSON.parse(read("dist/step/onyx14.json")))
  hash.update(await restore(fs.readFileSync("dist/step/" + p.name), p));
assert.equal(
  hash.digest("hex"),
  "92775b4936997b4b56e954c85a822ac9d164e7cd3babeb57cc713a5d31ce45e6",
);
console.log(
  "Exact STEP for R14 and",
  Object.keys(parts).length,
  "verified assets",
);
const {
  projects,
  cadFiles: cad,
  stepOf,
} = createRequire(import.meta.url)("./src/cad-projects.cjs");
const assets = json("assets");
for (const [id, name] of projects) {
  if (id === "strata") continue;
  let bytes;
  if (id === "biobean") {
    const { bioName, bioStep } = await import("./src/play/bio-version.mjs");
    assert.equal(cad[id].url, "play/" + bioStep);
    assert.deepEqual(JSON.parse(read("dist/step/projects.json"))[id], [
      bioName,
      cad[id].url,
    ]);
    const { assembly } = await import("./dist/step/biobean.mjs");
    const file = new URL("dist/" + cad[id].url, import.meta.url);
    const result = await assembly(file);
    const digest = createHash("sha256");
    for await (const block of result.stream()) digest.update(block);
    assert.equal(digest.digest("hex"), JSON.parse(read(file)).sha256);
    console.log(name, result.size);
    continue;
  }
  if (id === "bioturret") {
    const { assembly } = await import("./dist/step/biobean.mjs");
    const exports = JSON.parse(read("dist/step/projects.json"));
    assert.equal(cad[id].url, exports[id][1]);
    for (const key of [id, id + "-fixed"]) {
      const file = new URL("dist/" + exports[key][1], import.meta.url);
      const digest = createHash("sha256");
      const result = await assembly(file);
      for await (const block of result.stream()) digest.update(block);
      assert.equal(digest.digest("hex"), JSON.parse(read(file)).sha256);
      console.log(exports[key][0], result.size);
    }
    continue;
  }
  if (id === "reference") {
    const context = {
      Uint8Array,
      Uint16Array,
      Uint32Array,
      TextDecoder,
      TextEncoder,
      DataView,
    };
    context.data = fs.readFileSync("dist/" + assets.assembly);
    vm.runInNewContext(
      read("dist/" + assets.fflate) + "\n" + read("src/step/unpack-dumper.js"),
      context,
    );
    bytes = vm.runInContext("unpackDumper(data, true)", context);
    assert.match(
      Buffer.from(bytes.subarray(0, 64)).toString(),
      /ISO-10303-21;/,
    );
    assert.match(
      Buffer.from(bytes.subarray(-128)).toString(),
      /END-ISO-10303-21;/,
    );
    console.log("Dumper F archive", bytes.length);
    const assembly = JSON.parse(
      gunzipSync(fs.readFileSync("src/dumper-f3/model.json.gz")),
    );
    const poses = DF.pose(assembly, { fold: 108 });
    const text = stepF3(DF.forStep(assembly, poses), poses);
    assert.equal(
      text.match(/NEXT_ASSEMBLY_USAGE_OCCURRENCE\(/g).length,
      assembly.parts.length,
    );
    bytes = Buffer.from(text);
  } else {
    const path = stepOf(id);
    const p = parts[path];
    bytes = p
      ? await restore(fs.readFileSync("dist/step/" + p.name), p)
      : fs.readFileSync("dist/" + path);
    if (!p && path.endsWith(".gz")) bytes = gunzipSync(bytes);
  }
  assert.match(Buffer.from(bytes.subarray(0, 64)).toString(), /ISO-10303-21;/);
  assert.match(
    Buffer.from(bytes.subarray(-128)).toString(),
    /END-ISO-10303-21;/,
  );
  console.log(name, bytes.length);
}
