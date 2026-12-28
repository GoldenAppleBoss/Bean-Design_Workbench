import { assembly } from "../../dist/step/biobean.mjs";
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
globalThis.fetch = async (url) => new Response(await readFile(url));
for (const revision of process.argv.length > 2
  ? process.argv.slice(2).map(Number)
  : [
      3, 4, 5, 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 6, 6.1, 6.2, 6.3,
      6.4, 6.5, 6.6, 6.7,
    ]) {
  const file = new URL(
    "../../dist/play/BioBean-v" + revision + ".step.json",
    import.meta.url,
  );
  const index = JSON.parse(await readFile(file));
  assert(
    index.files.length > 0 &&
      index.files.every(
        ([path, size]) =>
          path.startsWith("biobean" + revision + "-step/") && size > 0,
      ),
  );
  const result = await assembly(file);
  assert.equal(result.size, index.length);
  const hash = createHash("sha256");
  for await (const chunk of result.stream()) hash.update(chunk);
  assert.equal(hash.digest("hex"), index.sha256);
  if (revision >= 6.5) {
    // Compare occurrence names, independent of display meshes. Do not
    // count shared PRODUCT definitions as installed pulleys or belts.
    const bom = await readFile(
      new URL("biobean" + revision + ".csv", file),
      "utf8",
    );
    const expected = [...bom.matchAll(/^1833-26o-(\d+),/gm)]
      .map((m) => m[1])
      .sort();
    const ids = [];
    let carry = "";
    for await (const chunk of result.stream()) {
      const text = carry + Buffer.from(chunk).toString("latin1");
      const end = text.lastIndexOf(";") + 1;
      for (const match of text
        .slice(0, end)
        .matchAll(/NEXT_ASSEMBLY_USAGE_OCCURRENCE\(([^;]+)\);/g)) {
        const id = match[1].match(/1833-26o-(\d{4})/);
        if (id && +id[1] >= 1000) ids.push(id[1]);
      }
      carry = text.slice(end);
    }
    assert.equal(
      expected.length,
      revision === 6.7 ? 1831 : revision === 6.6 ? 1819 : 1817,
    );
    assert.equal(ids.length, expected.length);
    assert.deepEqual(ids.sort(), expected);
  }
  console.log(
    "BioBean v" + revision,
    result.size,
    "bytes, assembly digest verified",
  );
}
