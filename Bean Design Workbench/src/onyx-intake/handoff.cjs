// Run in the Workbench root. Reuse the released inspector's headless physics harness.
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const dir = path.resolve("verification/onyx27");
const scenarios = require("./starts.json");
if (process.argv.length === 2) process.argv.push(...scenarios);
let count = 0,
  captures = 0,
  errors = [];
const log = console.log;
console.log = (tag, ...args) => {
  if (tag === "capture") {
    const [name, text] = args,
      report = JSON.parse(text);
    captures++;
    if (!Number.isFinite(report.rise) || Math.round(report.rise * 60) >= 15)
      errors.push(name + " stalled at entry");
    if (
      report.escaped ||
      !(report.peakZ > 0) ||
      !Number.isFinite(report.peakTilt)
    )
      errors.push(name + " lost containment");
  }
  if (tag === "RESULT") {
    const [name, text] = args,
      [time, ground, touch, handoff, phase, done] = JSON.parse(text);
    count++;
    // The default inspector starts in contact at t=0. Airborne drops must land later.
    const resting = name === "floor" || (process.env.FLOOR && name === "mine");
    const groundOK = resting
      ? ground === 0
      : Number.isFinite(ground) && ground > 0;
    if (
      !done ||
      !phase.includes("ring held") ||
      !(
        groundOK &&
        Number.isFinite(touch) &&
        touch >= ground &&
        handoff > touch - ground &&
        Math.round(handoff * 60) < 78 &&
        handoff <= time - ground
      )
    )
      errors.push(name);
  }
  if (tag === "sweep") {
    const [samples, blocked, peak, hit] = args;
    if (!samples || blocked || hit || JSON.parse(peak).skips)
      errors.push("mechanism");
  }
  log(tag, ...args);
};
process.once("beforeExit", () => {
  assert.equal(captures, count);
  assert.equal(count, process.argv.length - 2);
  assert.deepEqual(errors, []);
});
const cad = JSON.parse(
  require("node:zlib").gunzipSync(fs.readFileSync("src/crystal/onyx-r9.bin")),
);
assert.equal(cad.items.filter((a) => a[0].startsWith("DR-SKIN-")).length, 1);
assert.equal(cad.items.filter((a) => a[0].startsWith("DR-KICK-")).length, 1);
assert(!cad.items.some((a) => /^V20-(SKID|TOE|LAND|W[01]-)/.test(a[0])));
const parts = (key) =>
  cad.items.filter((a) => a[0].startsWith("DR-" + key + "-"));
assert.equal(parts("MID").length, 1);
assert.equal(parts("ROOT").length, 8);
assert.equal(new Set(parts("ROOT").map((a) => a[2])).size, 1);
assert.equal(parts("UPPER").length, 1);
assert(
  !cad.items.some((a) =>
    /^DR-(CARRY|RUN|DECK|GUIDE|TIE-|BEAM|STAY|BAR)/.test(a[0]),
  ),
);
assert(
  cad.links.Bridge2.center.every(
    (x, i) => Math.abs(x - cad.links.Return.center[i]) < 1e-9,
  ),
);
for (const key of ["SKIN", "UPPER", "MID", "KICK"]) {
  assert.equal(parts(key)[0][7], "Polycarbonate");
}
const distance = (a, b) =>
  Math.hypot(...cad.links[a].center.map((x, i) => x - cad.links[b].center[i]));
for (const [a, b, inches] of [
  ["Roll0", "Relay", 3.6073],
  ["Roll0", "Bridge1", 5.54823],
  ["Bridge1", "Roll1", 4.05629],
]) {
  assert(Math.abs(distance(a, b) - inches) < 0.00001);
  assert.equal(cad.links[a].parent, "Tray");
  assert.equal(cad.links[b].parent, "Tray");
}
const belts = cad.items.filter(
  (a) => a[0].startsWith("DR-E") && /HTD Belt/.test(a[1]),
);
assert.equal(belts.length, 4);
assert(belts.every((a) => Math.abs(a[5][1]) > 12));
require(path.join(dir, "mechanisms.cjs"));
