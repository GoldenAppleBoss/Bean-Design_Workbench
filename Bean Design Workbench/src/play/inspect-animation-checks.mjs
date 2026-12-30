// Exercise the shipped geometry, not a test stub or a second Match.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { displayRobot, motions } from "./inspect-animation.mjs";
import { library } from "./engine.mjs";
import { chassis, robot } from "./models.mjs";
import { applyPose, manualPose, prepare } from "./review.mjs";

globalThis.fetch = async url => {
  assert.equal(url, "dumper-f3.bin");
  return new Response(readFileSync(new URL("../../dist/play/" + url, import.meta.url)));
};
const b = displayRobot(library.dumper);
chassis.inspect = true;
const rig = await robot(b);
const baseline = { intake: 100, drive: 0, hood: 60, steer: 0, wheel: 0 };
let renders = 0;
const move = pose => {
  renders++;
  manualPose(b, pose);
  applyPose(rig, b);
};
const runs = motions(b, baseline, move, () => applyPose(rig, b));
assert.equal(runs.length, 9);
function snapshot() {
  const values = [];
  rig.traverse(node => {
    assert(node.matrixWorld.elements.every(Number.isFinite));
    if (node.isMesh) values.push(...node.matrixWorld.elements);
  });
  assert(values.length > 0);
  return values;
}
for (const run of runs) {
  const count = renders;
  const { length, capture, release } = prepare(run);
  assert.equal(count, renders, "No contact search during animation");
  assert.equal(capture, null);
  assert.equal(release, null);
  run.sample(0);
  const initial = snapshot();
  if (!["deploy", "return"].includes(run.id)) {
    const positions = Array.from({ length: 11 }, (_, i) =>
      run.sample(length * i / 10).map(p => p.pos));
    assert(positions.flat().every(p => p.every(Number.isFinite)));
    assert(new Set(positions.flat().map(p => p.join(","))).size > 1,
      run.id + " must move recorded fuel");
  }
  const pieces = run.sample(length * 0.43);
  const mid = snapshot();
  assert.notDeepEqual(initial, mid, run.id + " must move the CAD");
  run.sample(length);
  assert.deepEqual(run.sample(length * 0.43), pieces);
  assert.deepEqual(snapshot(), mid, "Seeking must reproduce " + run.id);
}
const cases = {
  strata: "intake low high slot gem climb summit",
  biobean: "pair seed door climb",
  bioturret: "pair hood motion series single hold",
  "bioturret-fixed": "pair",
  "bioturret-r4": "pair fold climb",
  summit: "feed high medium",
  h2: "lift shot",
};
let sampled = 0;
for (const [id, keys] of Object.entries(cases)) {
  const bot = displayRobot(library[id]);
  const defaults = { intake: 0, drive: 0, turret: 0, hood: 55, shuttle: 0 };
  const clips = motions(bot, defaults, v => {
    for (const n of Object.values(v).flatMap(x => typeof x === "object" ? Object.values(x) : [x]))
      assert(Number.isFinite(n), id + " requires finite pose channels");
    manualPose(bot, v);
  }, () => {});
  for (const key of keys.split(" ")) {
    const clip = clips.find(c => c.id === key);
    assert(clip?.animation, id + " " + key);
    const span = prepare(clip).length;
    for (const t of [0, span / 2, span, span / 4]) clip.sample(t);
    sampled++;
  }
}
console.log("Verified", runs.length, "Dumper CAD animations and", sampled, "more clip routes.");
