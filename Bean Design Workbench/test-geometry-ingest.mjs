import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  mkdtemp,
  readFile,
  readdir,
  writeFile,
  rm,
  stat,
} from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { gzipSync, gunzipSync } from "node:zlib";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { ingest, backfill } from "./geometry-ingest.mjs";
import { importAssembly, mergeAssemblyChecks } from "./import-assembly.mjs";
import { extract } from "./geometry-files.mjs";

const assets = JSON.parse(
  await readFile(new URL("src/assets.json", import.meta.url), "utf8"),
);
const { zipSync } = createRequire(import.meta.url)("./dist/" + assets.fflate);
const dir = await mkdtemp(join(tmpdir(), "bean-ingest-test-"));
const meta = {
  robot: "2024-1678",
  name: "Feed",
  subsystem: "Pickup",
  revision: "test only",
};
async function run(name, b, m = meta) {
  const file = join(dir, name);
  await writeFile(file, b);
  return ingest(dir, file, m);
}
// Syntax fixture for the declaration scanner, deliberately not a CAD kernel test.
const fixture = Buffer.from(
  "ISO-10303-21;\nHEADER;\nFILE_SCHEMA(('AUTOMOTIVE_DESIGN'));ENDSEC;\nDATA;\n" +
    " ".repeat(130976) +
    "#1=PRODUCT('A','Team''s roller', '',());\n#2=MANIFOLD_SOLID_BREP('',#5);#5=CLOSED_SHELL('',(#6));#6=ADVANCED_FACE('',(),#7,.F.);\nENDSEC;END-ISO-10303-21;\n",
);
try {
  const [a] = await run("test.STP", fixture);
  assert.equal(a.solids, 1);
  assert.deepEqual(a.products, ["Team's roller"]);
  assert.deepEqual(gunzipSync(await readFile(join(dir, a.path))), fixture);
  const [duplicate] = await run("test.step.gz", gzipSync(fixture));
  assert.equal(duplicate.id, a.id);
  const files = await run(
    "test.zip",
    zipSync({
      "one.step": fixture,
      "n/two.stp": fixture,
      "skip.txt": Buffer.from("not STEP"),
    }),
    { robot: meta.robot },
  );
  assert.deepEqual(
    files.map((a) => a.subsystem),
    ["one", "two"],
  );
  assert.equal((await readdir(join(dir, "objects"))).length, 1);
  const corrupt = Buffer.from(
    zipSync({ "wrong.step": [fixture, { level: 0 }] }),
  );
  corrupt[2000]++;
  await assert.rejects(run("corrupt.zip", corrupt), /CRC/);
  await assert.rejects(
    run("bad.step", Buffer.from("<html>error</html>")),
    /incomplete/,
  );
  await assert.rejects(
    run("truncated.step", fixture.subarray(0, -32)),
    /incomplete/,
  );
  await assert.rejects(run("empty.stp", Buffer.alloc(0)), /Empty/);
  await assert.rejects(run("bad.zip", Buffer.from("bad")), /ZIP/);
  await assert.rejects(run("bad.stp", fixture, { robot: "missing" }), /team/);
  await assert.rejects(
    run("bad.stp", fixture, { ...meta, url: "javascript:void(0)" }),
    /URL/,
  );
  const m = JSON.parse(await readFile(join(dir, "manifest.json"), "utf8"));
  assert.equal(m.assets.length, 3);
  assert.equal((await readdir(join(dir, "objects"))).length, 1);
  // HOOPS/AP242 vendor files include open shells, sometimes with no solid
  // children at all. Preserve their geometry while retaining a zero count.
  const surface = Buffer.from(
    fixture
      .toString()
      .replace(
        "MANIFOLD_SOLID_BREP('',#5)",
        "SHELL_BASED_SURFACE_MODEL('Kraken X60',(#5))",
      )
      .replace("CLOSED_SHELL", "OPEN_SHELL"),
  );
  const mixed = Buffer.from(
    fixture
      .toString()
      .replace(
        "#2=MANIFOLD_SOLID_BREP",
        "#8=OPEN_SHELL('',(#6));#9=SHELL_BASED_SURFACE_MODEL('',(#8));#2=BREP_WITH_VOIDS",
      ),
  );
  const [skin] = await run("surface.step.gz", gzipSync(surface));
  assert.deepEqual(
    [
      skin.geometryKind,
      skin.solids,
      skin.surfaceModels,
      skin.openShells,
      skin.shells,
      skin.faces,
    ],
    ["surface", 0, 1, 1, 0, 1],
  );
  assert.deepEqual(gunzipSync(await readFile(join(dir, skin.path))), surface);
  const [hybrid] = await run("combined.step", mixed);
  assert.deepEqual(
    [hybrid.geometryKind, hybrid.solids, hybrid.voidBreps, hybrid.openShells],
    ["mixed", 1, 1, 1],
  );
  const legacy = JSON.parse(await readFile(join(dir, "manifest.json"), "utf8"));
  const old = legacy.assets.find((row) => row.id === hybrid.id);
  for (const key of [
    "geometryKind",
    "surfaceModels",
    "openShells",
    "voidBreps",
  ])
    delete old[key];
  await writeFile(join(dir, "manifest.json"), JSON.stringify(legacy));
  await run("combined.step", mixed);
  const upgraded = JSON.parse(
    await readFile(join(dir, "manifest.json"), "utf8"),
  );
  assert.equal(upgraded.assets.length, legacy.assets.length);
  assert.deepEqual(
    upgraded.assets.find((row) => row.id === hybrid.id),
    JSON.parse(JSON.stringify(hybrid)),
  );
  for (const missing of [
    "ADVANCED_FACE",
    "OPEN_SHELL",
    "SHELL_BASED_SURFACE_MODEL",
  ])
    await assert.rejects(
      run(
        "empty-surfaces.step",
        Buffer.from(surface.toString().replace(missing, "REMOVED")),
      ),
      /No STEP/,
    );
  const members = await run(
    "multiple.zip",
    zipSync({ "vendor.step": surface, "drive.step": fixture }),
    { robot: meta.robot },
  );
  assert.deepEqual(
    members.map((x) => x.geometryKind),
    ["surface", "solid"],
  );
  const file = fileURLToPath(
    new URL("dist/play/BioBean-wide-liners.step", import.meta.url),
  );
  const [stock] = await ingest(dir, file, {
    robot: "2026-1833",
    provenance: "Temporary repository round-trip fixture",
  });
  assert.deepEqual(
    gunzipSync(await readFile(join(dir, stock.path))),
    await readFile(file),
  );
  const output = join(dir, "extract", "robot.step");
  const info = await extract(dir, stock, output);
  assert.equal(info.bytes, stock.bytes);
  assert.equal(info.sha256, stock.sha256);
  assert.deepEqual(await readFile(output), await readFile(file));
  await assert.rejects(extract(dir, stock, output), /already exists/);
  const target = join(dir, "extract", "bad.step");
  await assert.rejects(
    extract(dir, { ...stock, path: "../asset.step.gz" }, target),
    /path/,
  );
  await assert.rejects(
    extract(dir, { ...stock, bytes: stock.bytes - 1 }, target),
    /exceeds/,
  );
  await assert.rejects(
    extract(
      dir,
      { ...stock, compressedBytes: stock.compressedBytes + 1 },
      target,
    ),
    /gzip size/,
  );
  const wrong = "f".repeat(64),
    wrongPath = "objects/" + wrong + ".step.gz";
  await writeFile(join(dir, wrongPath), await readFile(join(dir, stock.path)));
  await assert.rejects(
    extract(dir, { ...stock, sha256: wrong, path: wrongPath }, target),
    /SHA-256/,
  );
  assert.deepEqual(await readdir(join(dir, "extract")), ["robot.step"]);
  // Exercise the staging contract using two references to the same fixture.
  const stage = await mkdtemp(join(dir, "stage-"));
  await writeFile(join(stage, "child.step"), await readFile(file));
  const source = { sha256: stock.sha256, bytes: stock.bytes };
  const child = {
    ...source,
    id: 5,
    name: "1678-2024-E-0800 Intake",
    file: "child.step",
    paths: [[2, 5]],
    parent_ids: [2],
    children: [],
    occurrences: [{ id: 7, parent: 2, child: 5, name: "Intake <1>" }],
  };
  const save = () =>
    writeFile(
      join(stage, "manifest.json"),
      JSON.stringify({ source, roots: [2], assemblies: [child] }),
    );
  const load = () => importAssembly(file, stage, meta, dir);
  await save();
  const [parent, part] = await load();
  assert.equal(parent.path, part.path);
  assert.notEqual(parent.id, part.id);
  assert.deepEqual(parent.assembly.children, [5]);
  assert.deepEqual(part.assembly.occurrences, child.occurrences);
  assert.equal(part.subsystem, "Intake");
  child.validation = { ok: true, solids: 2, bounds_mm: [0, 0, 0, 1, 1, 1] };
  await save();
  const merge = () =>
    mergeAssemblyChecks(join(stage, "manifest.json"), meta.robot, dir);
  assert.equal(await merge(), 1);
  const catalog = JSON.parse(
    await readFile(join(dir, "manifest.json"), "utf8"),
  );
  assert.deepEqual(
    catalog.assets.find((a) => a.id === part.id).kernel,
    child.validation,
  );
  child.bytes++;
  await save();
  await assert.rejects(merge(), /does not match/);
  await assert.rejects(load(), /digest/);
  child.file = "../child.step";
  await save();
  await assert.rejects(load(), /filename/);
  child.file = "child.step.gz";
  await writeFile(join(stage, child.file), gzipSync(surface));
  Object.assign(child, {
    sha256: skin.sha256,
    bytes: skin.bytes,
    validation: {
      ok: true,
      geometryKind: "surface",
      faces: 1,
      solids: 0,
      bounds_mm: [0, 0, 0, 1, 1, 1],
    },
  });
  await save();
  const [, surfaceChild] = await load();
  assert.equal(surfaceChild.geometryKind, "surface");
  assert.deepEqual(surfaceChild.kernel, child.validation);
  child.validation.faces = 0;
  await save();
  await assert.rejects(load(), /kernel checks/);
  // Concurrent ingestion can add records or change attribution while scans
  // are running. Merge only verified observations into the current manifest.
  const vault = await mkdtemp(join(dir, "vault-")),
    index = join(vault, "manifest.json");
  const [drive] = await ingest(vault, join(dir, "test.STP"), meta);
  const [other] = await ingest(vault, join(dir, "test.STP"), {
    ...meta,
    name: "Duplicate",
  });
  const [vendor] = await ingest(vault, join(dir, "surface.step.gz"), meta);
  const [assembly] = await ingest(vault, join(dir, "combined.step"), meta);
  const readIndex = async () => JSON.parse(await readFile(index, "utf8"));
  const history = await readIndex();
  for (const row of history.assets)
    for (const key of [
      "geometryKind",
      "surfaceModels",
      "openShells",
      "voidBreps",
    ])
      delete row[key];
  const saveIndex = (rows) => writeFile(index, JSON.stringify(rows));
  await saveIndex(history);
  const stored = join(vault, assembly.path);
  const before = await stat(stored, { bigint: true });
  const done = await backfill(vault, {
    onProgress: async (n, total) => {
      if (n !== total) return;
      await ingest(vault, file, { ...meta, name: "Concurrent addition" });
      const current = await readIndex();
      current.assets.find((a) => a.id === drive.id).bytes++;
      current.assets.find((a) => a.id === assembly.id).provenance =
        "Concurrent edit";
      await saveIndex(current);
    },
  });
  assert.equal(done.verifiedObjects, 3);
  assert.equal(done.updated, 3);
  assert.deepEqual(done.conflicts, [drive.id]);
  const current = await readIndex();
  assert.equal(current.assets.length, 5);
  assert.equal(
    current.assets.find((a) => a.id === other.id).geometryKind,
    "solid",
  );
  assert.equal(
    current.assets.find((a) => a.id === vendor.id).geometryKind,
    "surface",
  );
  assert.equal(
    current.assets.find((a) => a.id === assembly.id).geometryKind,
    "mixed",
  );
  assert.equal(
    current.assets.find((a) => a.id === assembly.id).provenance,
    "Concurrent edit",
  );
  assert.equal(
    current.assets.find((a) => a.id === drive.id).geometryKind,
    undefined,
  );
  assert.equal((await stat(stored, { bigint: true })).mtimeNs, before.mtimeNs);
  const invalid = structuredClone(history);
  invalid.assets[0].compressedBytes++;
  invalid.assets[1].bytes++;
  invalid.assets[2].sha256 = wrong;
  invalid.assets[2].path = wrongPath;
  await writeFile(
    join(vault, wrongPath),
    await readFile(join(vault, vendor.path)),
  );
  await saveIndex(invalid);
  const repaired = await backfill(vault);
  assert.equal(repaired.errors.length, 3);
  assert.equal(repaired.updated, 1);
  assert.deepEqual(
    (await readIndex()).assets.slice(0, 3),
    invalid.assets.slice(0, 3),
  );
  await saveIndex(history);
  const cli = spawnSync(
    process.execPath,
    [
      fileURLToPath(new URL("geometry-ingest.mjs", import.meta.url)),
      "--backfill",
      vault,
    ],
    { encoding: "utf8" },
  );
  assert.equal(cli.status, 0, cli.stderr);
  assert.equal(JSON.parse(cli.stdout).updated, 4);
  assert.equal((await backfill(vault)).skipped, 4);
  assert.equal((await backfill(vault, { all: true })).unchanged, 4);
  console.log(
    "Verified STEP solids, surfaces, mixed assemblies, gzip, ZIP paths, deduplication, title extraction, CRC and rejected files. Real STEP round trip:",
    stock.solids,
    "solid declarations.",
  );
} finally {
  await rm(dir, { recursive: true, force: true });
}
