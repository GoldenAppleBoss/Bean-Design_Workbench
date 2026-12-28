import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm, stat } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { gunzipSync } from "node:zlib";
import { importRelease } from "./import-release.mjs";
import { ingest } from "./geometry-ingest.mjs";

const dir = await mkdtemp(join(tmpdir(), "BEAN release test "));
const root = join(dir, "library");
const source =
  "https://cad.onshape.com/documents/0123456789abcdef01234567/w/123456789abcdef012345678/e/23456789abcdef0123456789";
const run = (file, url = source, robot = "2024-1833") =>
  importRelease(file, url, robot, "Assembly test", { root });
const index = async () =>
  JSON.parse(await readFile(join(root, "manifest.json"), "utf8")).assets;
try {
  const raw = await readFile(
    new URL("dist/play/BioBean-wide-liners.step", import.meta.url),
    "latin1",
  );
  const file = join(dir, "Test assembly.step");
  // Test only the metadata graph. Synthetic parent/child links around one real
  // solid are deliberately not a CAD-kernel fixture or a released assembly.
  const extra = `#91000=PRODUCT('Test','Test','',());
#91001=PRODUCT_DEFINITION_FORMATION('','',#91000);
#91002=PRODUCT_DEFINITION('','',#91001,#9);
#91003=PRODUCT('Child','Child','',());
#91004=PRODUCT_DEFINITION_FORMATION('','',#91003);
#91005=PRODUCT_DEFINITION('','',#91004,#9);
#91006=NEXT_ASSEMBLY_USAGE_OCCURRENCE('1','Infeed <1>','',#91002,#91005,$);
#91007=NEXT_ASSEMBLY_USAGE_OCCURRENCE('2','Liner <1>','',#91005,#5,$);
`;
  const fixture = Buffer.from(
    raw.replace(
      /ENDSEC;\s*END-ISO-10303-21;/,
      extra + "ENDSEC;\nEND-ISO-10303-21;",
    ),
    "latin1",
  );
  await writeFile(file, fixture);
  await assert.rejects(run(file, "https://example.org/import"), /Onshape/);
  await assert.rejects(run(file, source, "2024-1746"), /excluded/);
  const result = await run(
    file,
    source + "?secret=discard&configuration=sample#state",
  );
  assert.equal(result.status, "complete", result.issue);
  assert.equal(result.assemblies, 1);
  assert.equal(result.roundTrips, 2);
  const [original, child] = await index();
  assert.equal(original.url, source + "?configuration=sample");
  assert.equal(original.document, "0123456789abcdef01234567");
  assert.equal(child.name, "Infeed");
  assert.equal(child.assembly.source_sha256, original.sha256);
  assert.deepEqual(await readFile(file), fixture);
  assert.deepEqual(
    gunzipSync(await readFile(join(root, original.path))),
    fixture,
  );
  const packedRoot = join(dir, "packed-library");
  const packed = await importRelease(
    file,
    source + "?configuration=sample",
    "2024-1833",
    "Assembly test",
    { root: packedRoot, gzipStage: true },
  );
  assert.deepEqual(packed, result);
  const packedRows = JSON.parse(
    await readFile(join(packedRoot, "manifest.json"), "utf8"),
  ).assets;
  assert.deepEqual(packedRows, [original, child]);
  for (const asset of packedRows) {
    assert.deepEqual(
      await readFile(join(packedRoot, asset.path)),
      await readFile(join(root, asset.path)),
    );
  }
  assert.deepEqual(await readFile(file), fixture);
  const plain = join(dir, "Unstructured.stp");
  await writeFile(plain, raw, "latin1");
  const partial = await run(plain);
  assert.equal(partial.status, "partial");
  assert.equal(partial.roundTrips, 1);
  assert.equal(partial.assemblies, 0);
  const rows = await index();
  assert.equal(rows.length, 3);
  assert.equal(rows[2].assembly, undefined);
  assert.deepEqual(
    gunzipSync(await readFile(join(root, rows[2].path))),
    await readFile(plain),
  );
  assert.ok(!JSON.stringify(rows).includes("BEAN release test"));
  // Recreate an earlier partial import of a single root with two placements
  // of one part. The richer row must keep its ID and original gzip.
  const directFile = join(dir, "Standalone.step");
  const direct = Buffer.from(
    fixture
      .toString("latin1")
      .replace("#91002,#91005,$", "#91002,#5,$")
      .replace("#91005,#5,$", "#91002,#5,$"),
    "latin1",
  );
  await writeFile(directFile, direct);
  const [prior] = await ingest(root, directFile, rows[2]);
  const stored = join(root, prior.path);
  const timestamp = (await stat(stored, { bigint: true })).mtimeNs;
  const complete = await run(directFile);
  assert.equal(complete.status, "complete", complete.issue);
  assert.equal(complete.assemblies, 0);
  assert.equal(complete.directPlacements, 2);
  assert.equal(complete.original, prior.id);
  assert.equal((await run(directFile)).original, prior.id);
  const enriched = await index();
  assert.equal(enriched.length, 4);
  const top = enriched.find((a) => a.id === prior.id).assembly;
  assert.equal(top.id, 91002);
  assert.deepEqual(top.children, []);
  assert.deepEqual(
    top.direct_placements.map((p) => p.id),
    [91006, 91007],
  );
  assert.deepEqual(
    top.direct_placements.map((p) => p.child),
    [5, 5],
  );
  assert.equal(top.leaf_occurrences, 2);
  assert.equal((await stat(stored, { bigint: true })).mtimeNs, timestamp);
  assert.deepEqual(gunzipSync(await readFile(stored)), direct);
  assert.deepEqual(await readFile(directFile), direct);
  console.log(
    "Verified release split, direct assembly upgrade, rootless fallback, provenance and exact STEP recovery.",
  );
} finally {
  await rm(dir, { recursive: true, force: true });
}
