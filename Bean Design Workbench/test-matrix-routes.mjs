import assert from "node:assert/strict";
import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import vm from "node:vm";
const read = (n) => fs.readFileSync("src/" + n, "utf8");
const DB = JSON.parse(
  gunzipSync(
    fs.readFileSync("dist/" + JSON.parse(read("assets.json")).database),
  ),
);
const code = ["matrix", "library", "precedents", "evidence"]
  .map((n) => read(n + ".js"))
  .join("\n");
const { M, E } = vm.runInNewContext(code + ";({M:Matrix,E:Evidence})", {
  DB,
  BEAN_GUIDE: read("FRC_BEST_PRACTICES.md"),
  TextEncoder,
});
const samples = [
  ["role", "weak partners without a climb"],
  ["prioritize", "simplify secondary task"],
  ["supply", "floor supply contested"],
  ["endgame", "endgame climb or shoot"],
  ["auton", "autonomous path planning"],
  ["schedule", "prototype deadline"],
  ["profile", "short robot with localized height"],
  ["ownership", "direct pickup with one tool"],
  ["split", "dedicated intake or shared gripper"],
  ["reuse", "motor budget through shared drive"],
  ["routing", "pass-through scoring"],
  ["sweep", "swept motion envelope"],
  ["stability", "center of gravity under braking"],
  ["station", "human player station"],
  ["impact", "slapdown intake collision loads"],
  ["compression", "roller compression"],
  ["retention", "retention under braking"],
  ["handoff", "handoff to gripper"],
  ["jam", "unblock hopper dead zone"],
  ["reject", "reject wrong color"],
  ["expansion", "intake linked expansion"],
  ["meter", "rotor and independent feed"],
  ["grip", "internal grip"],
  ["wrist", "coupled wrist"],
  ["rigging", "cascade lift rigging"],
  ["precision", "placement accuracy"],
  ["elevation", "fixed-angle launch"],
  ["moving", "moving shots"],
  ["recovery", "flywheel recovery"],
  ["latch", "verify ratchet and power loss"],
  ["balance", "support polygon on charging station"],
  ["traction", "swerve modules traction"],
  ["clearance", "trench clearance"],
  ["perception", "camera placement"],
  ["interlock", "state machine interlock"],
  ["power", "battery sag"],
  ["wiring", "electronics panel service loops"],
  ["transmission", "shaft and bearing support"],
  ["fabrication", "machining shop and COTS"],
  ["service", "battery service"],
  ["revision", "prototype versus fielded revision"],
  ["orient", "Passive alignment"],
  ["irregular", "Shoot a football"],
  ["light", "Shoot a small ball"],
  ["bulk", "Collect fuel"],
  ["cargo", "Retain cargo"],
  ["panel", "Retain hatch panel"],
  ["cone", "Turn cone"],
  ["cube", "Lift cube"],
  ["reach", "High node"],
  ["climb", "Traverse a cage"],
  ["ground", "Acquire on ground"],
  ["drive", "Swerve drivetrain"],
  ["control", "Odometry"],
];
assert.deepEqual(
  samples.map(([id]) => id).sort(),
  Array.from(M.rules, (r) => r.id).sort(),
);
assert.equal(new Set(M.rules.map((r) => r.id)).size, M.rules.length);
for (const [id, outcome] of samples) {
  const a = E.rank({ outcome }),
    b = E.rank({ outcome: outcome.toUpperCase() });
  assert.ok(a.decision_rules.includes(id), outcome + " -> " + a.decision_rules);
  assert.deepEqual(a.decision_rules, b.decision_rules);
  const rule = M.rules.find((r) => r.id === id);
  const teams = rule.records.map((key) => E.summary(key).robot.split("-")[1]);
  assert.notEqual(teams[0], teams[1], id);
  assert.ok(a.tests.includes(rule.test) && rule.limit && rule.why);
}
for (const [phrase, excluded] of [
  ["low profile with localized rear height", ["control"]],
  ["battery access behind a sponsor panel", ["panel"]],
  ["wire an electrical panel", ["panel"]],
  [
    "ground intake without a handoff and without vision",
    ["handoff", "control"],
  ],
  ["clean the powered roller floor after intake", ["ground"]],
  ["hopper expansion with single possession", ["bulk", "expansion"]],
  ["metering fuel through a rotor with possession cap of 1", ["bulk", "meter"]],
  ["pickup from the ground instead of a hopper", ["bulk"]],
]) {
  const hits = E.rank({ outcome: phrase }).decision_rules;
  for (const id of excluded)
    assert.ok(!hits.includes(id), phrase + " false hit " + id);
}
assert.ok(
  E.rank({ outcome: "electrical panel" }).decision_rules.includes("wiring"),
);
assert.ok(
  E.rank({
    outcome: "only one game piece type with a fuel hopper",
  }).decision_rules.includes("bulk"),
);
assert.ok(
  E.rank({
    outcome: "capture fuel",
    target: "No bridging in the last ten pieces",
  }).decision_rules.includes("jam"),
);
// Coordinated exclusions affect both the deterministic rules and retrieval cues.
for (const phrase of [
  "without a handoff or vision",
  "neither vision nor a handoff",
  "avoid a handoff, a wrist, and vision",
  "without using vision and a hand-off",
]) {
  const a = E.rank({ outcome: "Ground intake " + phrase });
  assert.ok(
    a.exclude.includes("handoff") && a.exclude.includes("sensing and feedback"),
    phrase,
  );
  assert.ok(
    !a.decision_rules.some((r) => ["handoff", "control", "wrist"].includes(r)),
    phrase,
  );
  assert.ok(a.decision_rules.includes("ground"), phrase);
}
for (const outcome of [
  "Vision and a handoff",
  "Vision or a handoff",
  "A handoff, vision and a wrist",
]) {
  const a = E.rank({ outcome });
  assert.ok(
    !a.exclude.length &&
      a.decision_rules.includes("handoff") &&
      a.decision_rules.includes("control"),
    outcome,
  );
}
for (const outcome of [
  "Without a handoff, use vision",
  "No handoff but vision is available",
  "Avoid a handoff and use vision",
  "Without a handoff, vision tracks the piece",
]) {
  const a = E.rank({ outcome });
  assert.ok(
    a.exclude.includes("handoff") && a.decision_rules.includes("control"),
    outcome,
  );
}
assert.equal(E.rank({ outcome: "unknown shape" }).exclude.length, 0);
const combined = E.rank({
  outcome:
    "Vision interlock for a shared drive with camera occlusion and battery sag",
});
for (const id of ["control", "interlock", "reuse", "perception", "power"])
  assert.ok(combined.decision_rules.includes(id), id);
console.log(
  "Matched",
  samples.length,
  "matrix rules across independent teams, compound requests, exclusions and task targets.",
);
