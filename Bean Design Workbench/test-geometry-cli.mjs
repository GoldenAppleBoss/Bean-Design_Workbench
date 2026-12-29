import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { pipeline } from "node:stream/promises";

const agent = fileURLToPath(new URL("agent.mjs", import.meta.url));
const cwd = await mkdtemp(join(tmpdir(), "BEAN geometry cli "));
function run(args, error) {
  const r = spawnSync(process.execPath, [agent, ...args], {
    cwd,
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
  });
  if (r.error) throw r.error;
  if (error) {
    assert.equal(r.status, 1);
    assert.equal(r.stdout, "");
    assert.match(r.stderr, error);
  } else {
    assert.equal(r.status, 0, r.stderr);
    return JSON.parse(r.stdout);
  }
}
try {
  const robot = "2024-1678";
  const listing = run(["geometry", robot, "intake"]);
  assert.ok(
    listing.sources.some(
      (s) => s.robot === robot && s.url.includes("cad.onshape.com/"),
    ),
  );
  assert.ok(listing.assets.every((a) => a.robot === robot));
  assert.equal(run(["geometry", "2024-1746"]).assets.length, 0);
  assert.doesNotMatch(
    JSON.stringify(run(["matrix", "1"])),
    /step-[a-f0-9]{64}|onshape\.com|2024-1678/,
  );
  run(["extract", "step-unknown", "bad.step"], /Unknown or unavailable/);
  const intake = listing.assets.find((a) => a.subsystem === "Intake");
  if (intake) {
    assert.equal(listing.assets[0].id, intake.id);
    assert.ok(
      run(["geometry", "2024-1678", "slapdown intake"]).assets.some(
        (a) => a.id === intake.id,
      ),
    );
    assert.equal(
      run(["geometry", "1678-2024", "intake"]).assets[0].id,
      intake.id,
    );
    assert.ok(
      run(["geometry", "intake"]).assets.some((a) => a.id === intake.id),
    );
    assert.ok(
      run(["tree", "geometry/" + robot]).edges.some((e) =>
        e.id.startsWith("step-"),
      ),
    );
    const task = run(["task", "team 1678 2024 slapdown intake"]);
    const lead = task.leads.find((r) => r.robot === robot);
    assert.ok(task.geometry.assets.some((a) => a.id === intake.id));
    assert.ok(
      run(["record", lead.id]).geometry.assets.some((a) => a.id === intake.id),
    );
    const out = "Citrus intake.step";
    const saved = run(["extract", intake.id, out]);
    assert.equal(saved.bytes, intake.bytes);
    assert.equal(saved.sha256, intake.sha256);
    const sha = createHash("sha256");
    await pipeline(createReadStream(join(cwd, out)), sha);
    assert.equal(sha.digest("hex"), intake.sha256);
    run(["extract", intake.id, out], /already exists/);
    assert.deepEqual(await readdir(cwd), [out]);
    console.log(
      "Verified geometry, research, record, blind isolation and exact local STEP extraction.",
    );
  } else
    console.log(
      "Verified source search and blind isolation. Local Epsilon intake absent, skipped extraction checks.",
    );
} finally {
  await rm(cwd, { recursive: true, force: true });
}
