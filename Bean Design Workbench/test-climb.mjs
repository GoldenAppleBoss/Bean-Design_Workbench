import { readAsset } from "./read-step-asset.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import vm from "node:vm";
const { files, design } = JSON.parse(fs.readFileSync("src/climb.json"));
const assets = new Map();
for (const { url } of Object.values(files))
  assets.set(url, await readAsset(url));
const asset = (url) => assets.get(url);
const read = (k) => asset(files[k].url).toString("utf8");
for (const { url, size } of Object.values(files)) {
  const a = asset(url);
  assert(
    a.length === size &&
      size > 0 &&
      url.includes(createHash("sha256").update(a).digest("hex").slice(0, 12)),
  );
}
const m = JSON.parse(read("master")),
  r = JSON.parse(read("Engineering"));
assert(
  m.parts.length === 434 &&
    design.parts.length === 58 &&
    r.minBall > 1.49 &&
    r.sweepGap > 1.2,
);
assert(r.shots.filter((b) => b.rpm === 2310).every((b) => b.margin > 4.28));
for (let k of ["Stowed", "Grip", "Hang"])
  assert.equal(read(k).match(/MANIFOLD_SOLID_BREP\(/g).length, 434);
for (let k of ["Climb", "Shot"]) {
  let h = read(k);
  for (let s of h.matchAll(/<script>([\s\S]*?)<\/script>/g))
    new vm.Script(s[1]);
  assert(h.includes(read("master")));
}
const s = read("Shot"),
  c = { el: () => ({ value: "2310" }) };
vm.runInNewContext(
  s.slice(s.indexOf("const rpm=()=>"), s.indexOf("const rig=new T.Group()")),
  c,
);
assert.equal(c.feedAllowed(0, 2310, 2310), false);
assert.equal(c.feedAllowed(1.4, 2180, 2310), false);
assert.equal(c.feedAllowed(1.2, 2310, 2310), true);
assert(Math.abs(c.prediction() - 8.23942) < 0.0001);
c.el = (id) => ({ value: id === "feed" ? "worn" : "2310" });
assert(Math.abs(c.prediction() - 7.91068) < 0.0001);
console.log(
  "Lowline C · master, three STEP assemblies, study, shot modes and interlock verified",
);

// G18 through G20 screening against the stated fixture. The simulated truss
// fills the space inside the U. Reject even glancing contact with that space.
const ramp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
let height = 0;
for (let j = 0; j <= 240; j++) {
  const t = j / 20,
    reach = 40.5 * ramp((t - 0.6) / 4),
    close = ramp((t - 4.9) / 2),
    lift = 36 * ramp((t - 7.4) / 4);
  const contacts = [];
  for (let b of m.parts) {
    let [x, y, z] = b.center.map((v) => v / 25.4),
      [u, v, w] = b.size.map((v) => v / 50.8),
      a = (b.angles[1] * Math.PI) / 180;
    if (b.shape === "box")
      [u, w] = [
        u * Math.abs(Math.cos(a)) + w * Math.abs(Math.sin(a)),
        w * Math.abs(Math.cos(a)) + u * Math.abs(Math.sin(a)),
      ];
    z += lift + ((reach - lift) * (b.stage || 0)) / 3;
    y -= close * (b.jaw || 0);
    if (b.line) {
      z += (reach - lift) / 2;
      w += (reach - lift) / 2;
    }
    height = Math.max(height, z + w);
    if (
      z + w < 65.5 - 1e-6 ||
      Math.abs(x - 0.25) > 12 + u ||
      Math.abs(y) > 6.5 + v + 1e-6
    )
      continue;
    assert(
      b.label.endsWith("friction face"),
      b.label + " touched the fixture at " + t,
    );
    assert(Math.abs(Math.abs(y) - v - 6.5) < 1e-6 && z - w > 66 && z + w < 72);
    contacts.push(b.id);
  }
  if (lift > 0) assert.equal(contacts.length, 2);
}
assert(Math.abs(height - 69.5) < 1e-5);
console.log(
  "241 lift samples · clamp faces only on assumed U-section · peak 69.5 in",
);
