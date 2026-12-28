import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { robot, chassis } from "./models.mjs";
import { profile, prepare, manualPose, applyPose } from "./review.mjs";
import { library, lineup, Match } from "./engine.mjs";
import { gunzipSync } from "node:zlib";
import { f3 } from "./dumper-f3.mjs";
import * as T from "three";
const file = (url) =>
  readFileSync(
    new URL(
      "../../dist/" + (url.startsWith("/") ? url.slice(1) : "play/" + url),
      import.meta.url,
    ),
  );
globalThis.fetch = async (url) => new Response(file(url));
const master = JSON.parse(gunzipSync(file("studies.bin")));
let count = 0,
  poses = 0;
for (const [id, m] of Object.entries(library)) {
  if (
    (["reef", "rebuilt"].includes(m.game) && id !== "dumper") ||
    id === "chopshop"
  )
    continue;
  const slots = lineup(m.game);
  slots[0].id = id;
  const sim = new Match(m.game, slots),
    b = sim.bots[0];
  chassis.inspect = true;
  const root = await robot(b),
    program = profile(b);
  let n = 0;
  root.traverse((o) => {
    if (
      o.isMesh &&
      !o.userData.decal &&
      !o.userData.accessory &&
      o.geometry.attributes.position.count
    )
      n += o.userData.records?.length || 1;
  });
  if (id !== "dumper" && master[id])
    assert.equal(n, master[id].length, id + " body count");
  const home = {
    intake: 100,
    compression: 0,
    drive: 0,
    pitch: 0,
    leg: 0,
    sequence: 0,
    traverse: 0,
  };
  manualPose(b, home);
  applyPose(root, b);
  if (id === "dumper") {
    const { parts } = JSON.parse(gunzipSync(file("dumper-f3.bin")));
    globalThis.BeanPanels.blacken(parts);
    const by = new Map(parts.map((p) => [p.id, p]));
    assert.equal(n, parts.length, "Dumper F3 body count");
    root.traverse((o) => {
      for (const r of o.userData.records || []) {
        if (!r.studyId) continue;
        const row = by.get(r.studyId);
        const world = new T.Vector3(...r.center).applyMatrix4(o.matrixWorld);
        assert(
          world.distanceTo(new T.Vector3(...row.pos).multiplyScalar(0.0254)) <
            0.00001,
          r.studyId + " origin",
        );
        assert.equal(
          o.material.opacity,
          row.alpha ?? 1,
          r.studyId + " opacity",
        );
        by.delete(r.studyId);
      }
    });
    assert.equal(by.size, 0);
    manualPose(b, { ...home, intake: 0 });
    applyPose(root, b);
    assert(
      Math.abs(b.hopper.front - f3.stow) < 1e-6 && b.hopper.angle === f3.fold,
    );
  }
  for (const run of program.runs) {
    const p = prepare(run, { count: 2 }),
      length = p.length;
    assert(length > 0 && length < 25);
    for (let j = 0; j <= 24; j++) {
      const pieces = run.sample((length * j) / 24, { count: 2 });
      applyPose(root, b);
      for (const item of pieces)
        assert(
          [...item.pos, ...(item.rotation || []), ...(item.scale || [])].every(
            Number.isFinite,
          ),
          id + " " + run.id + " piece",
        );
      root.traverse((o) =>
        assert(
          o.matrixWorld.elements.every(Number.isFinite),
          id + " " + run.id + " " + o.name,
        ),
      );
      poses++;
    }
    count++;
  }
  console.log(id, n, program.runs.map((a) => a.id).join(","));
  sim.dispose();
}
console.log({ count, poses });
