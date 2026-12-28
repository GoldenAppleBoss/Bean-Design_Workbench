import assert from "node:assert/strict";
import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { createHash } from "node:crypto";
const read = (f) => fs.readFileSync(f);
const view = read("dist/assets/robots/cad-biobean.html").toString();
const d = JSON.parse(view.split("const DATA=")[1].split(";</script>")[0]);
const pack = JSON.parse(gunzipSync(read("dist/play/biobean.bin")));
const stepHash = createHash("sha256")
  .update(gunzipSync(read("dist/play/BioBean-v1.step.gz")))
  .digest("hex");
const joints = JSON.parse(read("src/bio/joints.json"));
assert.equal(stepHash, pack.source);
assert.equal(stepHash, joints.sha256);
assert.equal(pack.parts.length, d.master.parts.length);
assert.equal(d.env.interferences.length, 0);
assert.equal(d.env.poses, 361);
assert.equal(d.pickup.folded_to_deployed_deg, 155);
assert.deepEqual(d.art.Mouth, pack.transforms.Mouth);
const intake = d.master.parts.filter((p) => p.joint === "Mouth");
assert(!intake.some((p) => /motor/i.test(p.label)));
assert(intake.reduce((m, b) => m + b.kg, 0) < 1.7);
for (const i of ["DLMotor", "DRMotor"])
  assert.equal(d.master.parts.find((p) => p.id === i).joint, undefined);
const axis = d.master.joint.origin_mm;
let edge = Infinity,
  height = -Infinity,
  fore = -Infinity;
// Packed coordinates are in tenths of a millimeter. Both meshes use the folded pose.
for (const [joint, , vertices] of pack.parts) {
  if (!["Pitch", "Mouth"].includes(joint)) continue;
  for (let i = 0; i < vertices.length; i += 3) {
    const x = vertices[i] / 10,
      z = vertices[i + 2] / 10;
    if (joint === "Mouth") {
      edge = Math.min(x, edge);
      height = Math.max(z, height);
      continue;
    }
    const dx = x - axis[0],
      dz = z - axis[2],
      last = (33 * Math.PI) / 180;
    const t = Math.atan2(dz, dx);
    // Endpoints and the only possible interior maximum on this arc.
    fore = Math.max(
      fore,
      x,
      axis[0] + dx * Math.cos(last) + dz * Math.sin(last),
      t > 0 && t < last ? axis[0] + Math.hypot(dx, dz) : -Infinity,
    );
  }
}
assert(height < 732 && height > 730);
assert(edge > 0 && Number.isFinite(edge) && Number.isFinite(fore));
assert(
  edge - fore > 89,
  "Parked intake must stay ahead of every shooter pitch pose",
);
const ids = new Set([...view.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
for (const k of [
  "watch",
  "watchStow",
  "watchPickup",
  "watchPurge",
  "watchTop",
  "watchBank",
  "watchShot",
  "watchService",
  "watchPivot",
  "slowWatch",
  "stressWatch",
  "watchHold",
  "turnView",
  "muNote",
])
  assert(ids.has(k), k);
console.log(
  "Verified parked intake to rotating launcher gap",
  (edge - fore).toFixed(2),
  "mm in the STEP mesh, with both motors fixed and total moving mass under 1.70 kg.",
);
const channel = JSON.parse(read("src/play/bio-channel.json"));
// The viewer is the archived v1. The live track was retuned for v5.
assert.equal(pack.parts.length, 1183);
for (const [prefix, count] of [
  ["EPick", 13],
  ["EHandoff", 6],
  ["CrownBelt", 5],
])
  assert.equal(
    d.master.parts.filter((p) => p.id.startsWith(prefix)).length,
    count,
  );
for (const part of [
  "EDeck",
  "EBridge",
  "DLiftTube",
  "CrownTipAxle",
  "EFenceL",
  "EFenceR",
  "GFlareL",
  "GFlareR",
  "DLeadTube",
  "DTurnTube",
  "DLReverseSpur",
  "DLLiftSpur",
])
  assert(
    d.master.parts.find((p) => p.id === part),
    part,
  );
for (const tag of [
  "transferView",
  "transferStation",
  "trialD",
  "rearSpot",
  "turnSpot",
  "transferState",
])
  assert(ids.has(tag), tag);
assert(d.measurements.stations >= 7360);
assert(d.measurements.min_each_over_101_offsets_mm > 1);
assert(d.measurements.max_combined_mm < 20);
assert(
  d.section.every(
    ([x, z, a, b], i, rows) => a > 0 && b > 0 && (!i || rows[i - 1][0] > x),
  ),
);
assert(
  d.measurements.centerline_overlaps_X_mm.every(([, , length]) => length > 7),
);
console.log("Verified contact samples through both transfers.");

assert.equal(intake.length, 99);
assert.deepEqual(
  d.master.parts
    .filter((b) => b.role === "intake" && b.id.endsWith("Motor"))
    .map((b) => b.id)
    .sort(),
  ["CrownMotor", "DLMotor", "DRMotor", "LipMotor"],
);
assert(
  !d.master.parts.some((b) => /^(FSight|FNegBelt|FTurn|FFold)/.test(b.id)),
);
assert.equal(
  d.master.parts.filter((b) => b.id.startsWith("DLiftGrip") && b.size[0] === 48)
    .length,
  5,
);
assert.deepEqual(channel.ramp_mm, d.pickup.ramp_mm);
assert(!read("src/play/bio-pick.mjs").toString().includes("startTurn("));
console.log(
  "Single full-width drive, five angled sleeves, one fold motor and matching deck certified in both assemblies.",
);
