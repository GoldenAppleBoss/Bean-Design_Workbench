import { readAsset } from "./read-step-asset.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";
import { createHash } from "node:crypto";
const data = JSON.parse(fs.readFileSync("src/lowline.json"));
for (const { url, size } of Object.values(data.files)) {
  const buf = await readAsset(url);
  assert.equal(buf.length, size);
  assert.ok(
    url.includes(createHash("sha256").update(buf).digest("hex").slice(0, 12)),
  );
}
assert.equal(data.drives.length, 20);
for (const { id } of data.options)
  assert.equal(data.cases.filter((c) => c.option_id === id).length, 4);
const src = fs.readFileSync("dist/" + data.files.shot.url, "utf8");
const ctx = vm.createContext({
  console: { warn() {}, log() {} },
  devicePixelRatio: 1,
  ResizeObserver: class {
    observe() {}
  },
  Option: class {},
  document: {
    getElementById: (id) =>
      (nodes[id] ??= {
        clientWidth: 840,
        clientHeight: 440,
        options: [{}],
        append() {},
        add() {},
        value: id === "camera" ? "auto" : "0",
      }),
    querySelectorAll: () => [],
  },
});
const nodes = {};
const scripts = Array.from(
  src.matchAll(/<script(?: data-bean-finish)?>([\s\S]*?)<\/script>/g),
  (m) => m[1],
);
for (const s of scripts.slice(0, -1)) vm.runInContext(s, ctx);
vm.runInContext(
  "THREE.WebGLRenderer=class {capabilities={isWebGL2:true}; shadowMap={}; setClearColor(){} setPixelRatio(){} setSize(){} render(){} };" +
    scripts.at(-1),
  ctx,
);
const evaluate = (src) => vm.runInContext(src, ctx);
assert.equal(evaluate("items.length"), 363);
assert.equal(evaluate("slots.length"), 6);
assert.ok(evaluate("Math.abs(error)<1e-6"));
assert.ok(
  evaluate(
    "t=4.5;draw();slots.every(({b,j,p})=>b.position.distanceTo(p[13-j])<1e-6)",
  ),
);
for (let i = 0; i < 6; i++) {
  assert.ok(
    evaluate(
      "t=releases[" +
        i +
        "]-.000001;draw();Math.abs(slots[" +
        i +
        "].b.position.y)<1e-6",
    ),
  );
  assert.ok(
    evaluate(
      "t=releases[" +
        i +
        "]+travel;draw();Math.abs(slots[" +
        i +
        "].b.position.z-Z)<1e-6",
    ),
  );
}
evaluate("t=end;draw()");
assert.equal(nodes.result.textContent, "6 / 6 clear");
nodes.speed.value = "7.10";
evaluate("solve();draw()");
assert.equal(nodes.result.textContent, "0 / 6 clear · 6 short");
console.log(
  "Lowline verified. All published files, six releases and crossings, nominal and slip cases, layouts and studies.",
);

for (const state of ["stopped", "recover"]) {
  nodes.feed.value = state;
  evaluate("t=end;draw()");
  assert.equal(nodes.phase.textContent, "Feed held");
  assert.equal(nodes.result.textContent, "0 / 6 clear");
}
for (const [feed, upper, lower, pose, expected] of JSON.parse(
  fs.readFileSync("dist/" + data.files.feed.url),
).cases) {
  assert.equal(ctx.feedAllowed(feed, upper, lower, pose), expected);
}
assert.ok(
  data.envelopes[0].heights.length === 121 &&
    data.envelopes[0].heights[0] < 24.01,
);
assert.ok(Math.max(...data.envelopes[0].heights) < 24.1);
for (const k of ["contacts", "folded"])
  assert.doesNotMatch(
    fs.readFileSync("dist/" + data.files[k].url, "utf8"),
    /Fixed UHMW lead-in|Aim camera|Camera shoe/,
  );
