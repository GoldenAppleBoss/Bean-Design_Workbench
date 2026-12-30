import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { fileURLToPath } from "node:url";
import clips from "./recordings/field.json" with { type: "json" };
import { recordingFor, poseAt } from "./animation.mjs";

// The recording utility needs a Match. The animation entry must never import
// it, the WASM runtime or a live field indirectly.
const result = buildSync({
  absWorkingDir: fileURLToPath(new URL(".", import.meta.url)),
  entryPoints: ["animation.mjs"], bundle: true, write: false, metafile: true,
  target: "es2022", format: "esm", minify: true,
});
assert.deepEqual(Object.keys(result.metafile.inputs).sort(),
  ["animation.mjs", "preferences.mjs", "recordings/field.json"]);
assert.equal(recordingFor("").clip.game, "heist");
assert.equal(recordingFor("", true).clip.game, "rebuilt");
assert.equal(recordingFor("?game=beforecore&robot=bioturret-r4").clip.robots[0][0], "bioturret-r4");
assert.equal(recordingFor("?game=rebuilt&robot=unknown").fallback, true);
assert.equal(recordingFor("?fixture=1").fallback, true);
assert.equal(new Set(clips.map(c => c.game)).size, 5);

for (const clip of clips) {
  assert.equal(clip.frames.length, 12 * clip.hz + 1);
  assert.equal(clip.robots.length, 6);
  for (const [id] of clip.robots) {
    const { clip: selected, seat } = recordingFor("?game="+clip.game+"&robot="+id);
    assert.equal(selected.robots[seat][0], id);
  }
  for (const [n, row] of clip.frames.entries()) {
    assert.equal(row.length, 32);
    assert(row.every(Number.isFinite));
    assert(clip.floor[Math.floor(n/clip.floorEvery)].every(Number.isFinite));
    for (let seat = 0; seat < 6; seat++) {
      const offset = 2 + seat * 5;
      const [x,y,a,l,p] = poseAt(clip, n, seat);
      assert.deepEqual([x,y,a,l,p], row.slice(offset,offset+5));
      if (n < clip.frames.length-1) {
        const [,,mid,load,points] = poseAt(clip, n+.5, seat);
        assert(Math.abs(mid-a) <= 90);
        assert.equal(load,l);
        assert.equal(points,p);
      }
    }
  }
  for (const shot of clip.shots) {
    assert(shot.every(Number.isFinite));
    assert.equal((shot.length-2)%3,0);
    assert(shot[0] + (shot.length-2)/3 <= clip.frames.length);
  }
}
const drill = recordingFor("?game=rebuilt&robot=dumper&practice=1").clip;
assert(drill.shots.some(s => s[1] === 0));
assert.equal(drill.frames[0][5], 0);
assert(Math.max(...drill.frames.map(f => f[5])) >= 5);
assert.equal(drill.frames.at(-1)[6], drill.exercise.scored);
assert(drill.exercise.scored >= 5 && drill.exercise.first < 12);
console.log(clips.length,"field recordings. All sample positions, timing, game routes and physics isolation verified.");
