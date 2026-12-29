// Structural and adversarial checks against the shipped data and navigation model.
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { gunzipSync } from "node:zlib";
const read = (n) => fs.readFileSync("src/" + n, "utf8");
const data = JSON.parse(read("assets.json"));
const DB = JSON.parse(gunzipSync(fs.readFileSync("dist/" + data.database)));
const { P, M, L, E } = vm.runInNewContext(
  ["matrix", "library", "precedents", "evidence"]
    .map((n) => read(n + ".js"))
    .join("\n") + ";({P:ArchPlan,M:Matrix,L:Library,E:Evidence})",
  { DB, BEAN_GUIDE: read("FRC_BEST_PRACTICES.md"), TextEncoder },
);
const g = L.graph(),
  done = new Set(),
  covered = new Set(),
  types = (t) => [...g.nodes.values()].filter((n) => n.type === t);
assert.equal(types("decision").length, P.decisions.length);
assert.equal(types("archetype").length, P.families.length);
for (const d of P.decisions) {
  assert.ok(!done.has(d.id));
  for (const previous of d.after) assert.ok(done.has(previous), previous);
  assert.ok(done.has(d.reopen) || d.id === "manual");
  assert.ok(g.nodes.has("practice/" + d.practice));
  if (d.compare) assert.ok(g.nodes.has("compare/" + d.compare));
  for (const rule of d.rules) {
    assert.ok(g.nodes.has("rule/" + rule), rule);
    if (d.pass > 1) covered.add(rule);
  }
  const edges = g.neighbors.get("decision/" + d.id);
  if (d.pass > 1) assert.ok(edges.some((e) => e.rel === "ask"));
  else
    assert.ok(
      edges.every(
        (e) =>
          !["route", "archetype", "record", "practice"].includes(
            g.nodes.get(e.id).type,
          ),
      ),
    );
  done.add(d.id);
}
assert.equal(covered.size, M.rules.length);
const reached = new Set(["release"]);
for (const id of reached)
  for (const dep of P.decisions.find((d) => d.id === id).after)
    reached.add(dep);
assert.equal(done.size, reached.size);
for (const f of P.families) {
  assert.equal(f.basis.length, f.records.length);
  assert.ok(
    new Set(f.records.map((id) => E.summary(id).robot.split("-")[1])).size >= 2,
  );
  assert.ok(f.basis.every((x) => x.trim()));
  const seen = new Set([f.id]);
  for (const id of seen)
    for (const rival of P.byId.get(id).rivals) {
      assert.notEqual(rival, id);
      seen.add(rival);
    }
  assert.equal(seen.size, P.families.length, f.id);
}
for (const r of E.records) {
  const trace = P.trace(r.id);
  assert.equal(trace.history[0].from, "season/" + r.robot.slice(0, 4));
  assert.equal(trace.history.at(-1).to, "lesson/" + r.robot);
  for (const edge of [
    ...trace.history,
    ...trace.related,
    ...trace.robot_context,
  ]) {
    assert.ok(
      g.neighbors
        .get(edge.from)
        .some(
          (n) =>
            n.id === edge.to &&
            n.rel === edge.relation &&
            !!n.back === (edge.direction === "reverse"),
        ),
    );
  }
  for (const pass of [2, 3, 4, 5]) {
    const lesson = g.nodes.get("lesson/" + r.robot);
    const text = [null, null, lesson.detail, lesson.limit, r.test, r.limit][
      pass
    ];
    const decision = P.walk(pass)[0].id;
    P.verifyTree(
      {
        decision,
        source_id: r.id,
        lesson: lesson.id,
        observation: text.trim().split(/\s+/).slice(0, 7).join(" "),
        effect: "Investigate grip after a sharp reversal",
      },
      pass,
      [r.id],
    );
  }
}
const ids = (outcome) => P.match([E.rank({ outcome })]).map((x) => x.id);
for (const q of [
  "Shoot fuel one at a time",
  "Shoot a small lightweight ball with a single game piece limit",
  "Shoot fuel without bulk storage or a hopper",
]) {
  assert.ok(ids(q).includes("indexed-shot"));
  assert.ok(!ids(q).some((id) => id.startsWith("bulk-")), q);
}
assert.ok(!ids("Score coral without an elevator").includes("elevator-wrist"));
assert.deepEqual(
  Array.from(
    ids(
      "Sustain high fuel throughput through the primer under uneven hopper loads",
    ).slice(0, 2),
  ),
  ["bulk-drum", "bulk-lanes"],
);
assert.deepEqual(
  Array.from(
    ids(
      "Score coral at four levels and remove algae with a shared wrist",
    ).slice(0, 2),
  ),
  ["shared-tool", "split-path"],
);
assert.equal(ids("traverse the cage")[0], "climb-cycle");
const scoped = M.manifest(4, new Set(["2026-2910"]));
for (const f of scoped.archetypes) {
  assert.equal(f.records.length, f.basis.length);
  assert.equal(f.records.length + f.missing, P.byId.get(f.id).records.length);
  for (const [i, id] of f.records.entries()) {
    assert.equal(E.summary(id).robot, "2026-2910");
    const original = P.byId.get(f.id);
    assert.equal(f.basis[i], original.basis[original.records.indexOf(id)]);
  }
}
const from = "physical-2026-2910-rebuild-floor:construction",
  to = "physical-2026-2910-rebuild-launch:construction";
for (const [start, end, inverted] of [
  [from, to, false],
  [to, from, true],
]) {
  const path = L.trace(start, end);
  assert.equal(path.steps[1].relation, "check handoff to");
  assert.equal(path.steps[1].reverse, inverted);
}
assert.equal(L.trace("home", "2026-2910").steps.length, 0);
assert.equal(
  L.trace("decision/energy", "practice/BP-61").basis,
  "Design comparison",
);
assert.equal(
  L.trace("archetype/bulk-drum", "2026-2910").steps[0].relation,
  "partial analogy",
);
assert.throws(() => L.trace("fake", from), /exact tree/);
assert.equal(
  E.rank({ outcome: "jam recovery" }, "", { legacy: true }).decision_rules
    .length,
  0,
);
const cards = ["A", "B", "C", "D", "E"].map((option_id, i) => ({
  option_id,
  legal: i === 2 ? "blocked" : "pass",
  coverage: "pass",
  capacity: i === 3 ? "unknown" : "pass",
  playoff_margin: [[2, 0], [3, 0], [30, 30], [15, 15], null][i],
}));
const cases = cards.flatMap(({ option_id }, i) =>
  ["normal", "weak", "offline", "counter"].map((name) => ({
    option_id,
    case: name,
    rp: [2, 3, 4, 4, 2][i],
    score: [10, 7],
    without: { rp: 1, score: [4, 7] },
  })),
);
const judge = () => P.judge(cards, { cases }).options;
assert.equal(judge()[0].dominated_by.join(), "B");
assert.equal(judge()[2].status, "blocked");
assert.equal(judge()[3].status, "open");
assert.equal(judge()[4].dominated_by.length, 0);
cards[1].playoff_margin = [1, 1];
assert.equal(judge()[0].dominated_by.length, 0);
assert.equal(judge()[0].qualification_dominated_by.join(), "B");
cases[0].without.rp = 2;
assert.ok(
  judge().every(
    (x) => !x.dominated_by.length && !x.qualification_dominated_by.length,
  ),
);
console.log(
  "Verified",
  done.size,
  "decisions,",
  P.families.length,
  "archetypes,",
  covered.size,
  "rule paths and all",
  E.records.length,
  "four-pass evidence trails. Blockers, unknowns and mismatched comparisons stay outside dominance.",
);
