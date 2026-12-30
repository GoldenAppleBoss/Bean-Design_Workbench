// Exercise the guide preview, Studio handoff and persistence without a browser.
import assert from "node:assert/strict";
import fs from "node:fs";
import { gunzipSync } from "node:zlib";

const read = n => fs.readFileSync("src/" + n, "utf8");
const db = JSON.parse(gunzipSync(fs.readFileSync("dist/" + JSON.parse(read("assets.json")).database)));
const source = ["stream.js", "design-review.js", "studio.js", "study-model.js"]
  .map(n => read(n).split("WB.brief.studio_mode=")[0]).join("\n;\n");
const boot = Function("DB", "localStorage", "toast", "$", "reviewId", "document", "window",
  "state", "tab", "requestAnimationFrame", "cancelAnimationFrame", "esc", source + "\nreturn {Studio,StudyModel}");
const key = "bean.studio.1", data = new Map(), notices = [], view = {}, state = {tab:"projects"};
const storage = {getItem:k => data.get(k) ?? null, setItem:(k,v) => data.set(k,v)};
let next = 0;
const stub = {addEventListener() {}};
const {Studio:S,StudyModel:M} = boot(db, storage, m => notices.push(m), k => k === "#view" ? view : null,
  () => "pivot-" + ++next, stub, stub, state, t => {state.tab=t; S.start()}, () => 1, () => {}, String);

const before = structuredClone(S.board());
for (const [length,peak,end,margin,stressMargin,over] of [
  [27,8.299,5.046,-1.299,-1.799,26],
  [30,6.799,3.546,0.201,-0.299,0],
  [31,6.299,3.046,0.701,0.201,0],
]) {
  const p = S.pivotStudy(length);
  assert.deepEqual([p.peak,p.end,p.margin,p.stressMargin,p.over], [peak,end,margin,stressMargin,over]);
  assert.equal(p.samples.length,55);
  assert.equal(p.peakPose,33/54*100);
  // The drawing, slider and downloaded measurements must agree through travel.
  assert.deepEqual(p.pose(33),p.parts);
  for (const [i,sample] of p.samples.entries()) {
    const hand = p.pose(i).find(x => x.label === "Hand plate");
    assert.equal(Number(Math.max(0,hand.x + hand.w/2 - length/2).toFixed(3)),sample.front);
  }
  const tip = p.parts.find(x => x.label === "Hand plate");
  assert.equal(Number((tip.x + tip.w/2 - length/2).toFixed(3)),peak);
}
assert.deepEqual(S.board(),before);
assert.equal(data.size,0);
assert.equal(S.openPivot(27),true);
assert.equal(state.tab,"home");
assert.match(view.innerHTML,/id="st-position">61\.11%/);
const board = S.board(), first = board.list[board.i];
assert.deepEqual(board.list.slice(0,-1),before.list);
assert.deepEqual(M.settingsFor(first),{...M.defaults(),reach:7});
assert.deepEqual(JSON.parse(data.get(key)),board);
S.edit("frame0",30);
assert.equal(M.motion(first,M.settingsFor(first)).tests.at(-1).margin,-0.299);
assert.equal(S.openPivot(27),true);
assert.notEqual(board.list[board.i].id,first.id);
assert.notEqual(board.list[board.i].name,first.name);
assert.equal(first.frame[0],30);
assert.equal(board.list[board.i].frame[0],27);
assert.deepEqual(notices,[]);
S.act("undo");
assert.equal(S.board().list[S.board().i].id,first.id);
const saved = data.get(key);
assert.equal(S.openPivot(NaN),false);
assert.equal(data.get(key),saved);
data.set(key,saved+" ");
S.openPivot(31);
assert.equal(data.get(key),saved+" ");
assert.match(notices.at(-1),/another tab/);
console.log("Pivot preview matches the Studio sweep. Saved copies, edits, undo and stale-tab protection verified.");
