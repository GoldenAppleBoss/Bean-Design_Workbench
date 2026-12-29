import { readAsset } from "./read-step-asset.mjs";
import fs from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import vm from "node:vm";
const { files, design } = JSON.parse(fs.readFileSync("src/secure.json"));
const assets = new Map();
for (const { url } of Object.values(files))
  assets.set(url, await readAsset(url));
const asset = (url) => assets.get(url);
const read = (k) => asset(files[k].url).toString("utf8");
for (let { url, size } of Object.values(files)) {
  const v = asset(url);
  assert.equal(v.length, size);
  assert(
    url.includes(createHash("sha256").update(v).digest("hex").slice(0, 12)),
  );
}
const model = fs
    .readFileSync("src/capture-model.js", "utf8")
    .trim()
    .replaceAll("\r", ""),
  c = {};
assert(
  fs
    .readFileSync("src/capture.js", "utf8")
    .replaceAll("\r", "")
    .includes(model),
);
vm.runInNewContext(model, c);
const report = JSON.parse(read("Tests.json")),
  master = JSON.parse(read("master.json"));
assert.equal(master.parts.length, 548);
assert.equal(design.parts.length, 58);
assert.equal(report.cases.length, 72);
assert(
  report.geometry.minBlock > 0.06 &&
    report.geometry.minRoute > 0.06 &&
    report.geometry.min > 0.1 &&
    !report.geometry.bad.length,
);
for (let n of ["Stowed", "Hang", "Feed", "Intake", "Park"])
  assert.equal(
    read(n + ".step").match(/MANIFOLD_SOLID_BREP\(/g).length,
    n === "Park" ? 477 : 548,
  );
for (let n of ["Climb", "Shot"]) {
  let h = read(n + ".html");
  assert(
    h.includes(read("master.json")) && h.replaceAll("\r", "").includes(model),
  );
  for (let s of h.matchAll(/<script>([\s\S]*?)<\/script>/g))
    new vm.Script(s[1]);
}
assert(
  c.captureDemand(3.5).usable &&
    !c.captureDemand(3.5, 32, 0.3).usable &&
    !c.captureDemand(4.5).usable,
);
for (let r of report.cases) {
  const s = c.carryCase(
    r.speed,
    r.brake,
    r.count,
    r.direction,
    r.closed,
    r.hold,
  );
  assert.equal(s.maxLoad, r.maxLoad);
  if (r.closed) assert(!s.escaped);
}
assert(c.carryCase(3.5, 8, 3, 1, false, 0).escaped);
assert.equal(c.liftProfile(4.45).lift, 36);
assert.equal(c.liftProfile(4.45, false).lift, 0);
assert(
  c.hoistDemand(report.kg).available && !c.hoistDemand(report.kg, 8).available,
);
for (let i = 0; i <= 445; i++) {
  let a = c.liftProfile(i / 100);
  assert(a.reach + 29 <= 69.501 && a.lift <= 36 && a.lift >= 0);
  if (a.lift) assert(a.close === 1 && a.reach === 40.5);
}
console.log(
  "Verified capture assemblies, gates, acceleration tests, grip inhibit and lift profile",
);

assert(report.bounce.length === 48 && report.bounce.some((b) => b.escaped));
for (let r of report.bounce) {
  let b = c.bounceCase(r.speed, r.kick, r.radius, r.roof, r.diameter);
  assert.equal(r.escaped, b.escaped);
  if (b.roof) assert(!b.escaped);
}
console.log("48 turn and rebound sensitivity cases verified");
