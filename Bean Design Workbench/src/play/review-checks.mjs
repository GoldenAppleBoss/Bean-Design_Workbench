import { robot, chassis } from "./models.mjs";
import { Match, lineup, library } from "./engine.mjs";
import {
  prepare,
  profile,
  applyPose,
  manualPose,
  playerPieces,
} from "./review.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import * as T from "three";
globalThis.fetch = async (url) =>
  new Response(
    readFileSync(new URL("../../dist/play/" + url, import.meta.url)),
  );
let n = 0,
  motions = 0,
  holds = 0;
for (const [id, m] of Object.entries(library)) {
  if (
    (!["reef", "rebuilt"].includes(m.game) && id !== "chopshop") ||
    id === "op25"
  )
    continue;
  const slots = lineup(m.game);
  slots[0].id = id;
  const sim = new Match(m.game, slots),
    b = sim.bots[0],
    scene = new T.Scene(),
    items = playerPieces(scene);
  chassis.inspect = true;
  const root = await robot(b),
    program = profile(b);
  scene.add(root);
  n++;
  function test(pieces) {
    items(pieces);
    applyPose(root, b);
    scene.updateMatrixWorld(true);
    scene.traverseVisible((o) =>
      assert(o.matrixWorld.elements.every(Number.isFinite), id + " " + o.name),
    );
    for (const p of pieces)
      assert(p.pos.every(Number.isFinite) && p.pos.length === 3, id);
  }
  assert(program.runs.some((r) => r.id === "check"));
  if (m.climb) assert(program.runs.some((r) => r.id === "climb"));
  const controls = {
    intake: 45,
    drive: 30,
    elevator: 22,
    arm: 4,
    hood: 55,
    turret: 1,
    extension: 30,
  };
  test(manualPose(b, controls));
  for (const run of program.runs) {
    const opt = { count: 3, level: 4, entry: 0.7 };
    const a = prepare(run, opt);
    assert(
      Number.isFinite(a.length) &&
        a.length > 0 &&
        a.phases.every((s) => s.title && s.duration > 0 && s.note),
      id,
    );
    if (!["check", "climb"].includes(run.id)) {
      assert(
        a.capture != null && a.release != null,
        id + " " + run.id + " no release",
      );
      assert(run.sample(a.capture, opt).some((p) => p.held));
      holds++;
    }
    const scrub = (t) => {
      const pcs = run.sample(t, opt);
      test(pcs);
      return JSON.stringify(pcs);
    };
    const x = scrub(a.length * 0.38);
    for (const s of a.phases)
      for (const f of [0, 0.45, 0.99]) scrub(s.start + f * s.duration);
    scrub(a.length);
    assert.equal(scrub(a.length * 0.38), x, id + " " + run.id + " scrub");
    motions++;
  }
  b.hang = null;
  test(manualPose(b, controls, { roller: 3, rotor: -2, belt: 1 }));
  console.log(id, program.runs.map((r) => r.id).join(" "));
  sim.dispose();
}
console.log({ n, motions, holds });
