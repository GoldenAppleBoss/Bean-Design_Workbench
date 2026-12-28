import { inventory } from "./onshape-inventory.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";
import { createRequire } from "node:module";
import vm from "node:vm";
const read = (n) => fs.readFileSync("src/" + n, "utf8");
const files = JSON.parse(read("assets.json"));
const DB = JSON.parse(gunzipSync(fs.readFileSync("dist/" + files.database)));
const zip = createRequire(import.meta.url)("./dist/" + files.fflate);
const source = ["matrix", "library", "precedents", "evidence"]
  .map((n) => read(n + ".js"))
  .join("\n");
const {
  Library: L,
  Matrix: M,
  Evidence: E,
  createPrecedentSearch: make,
} = vm.runInNewContext(
  source + ";({Library,Matrix,Evidence,createPrecedentSearch})",
  {
    DB,
    ONSHAPE_LINKS: inventory(DB),
    BEAN_GUIDE: read("FRC_BEST_PRACTICES.md"),
    TextEncoder,
  },
);
const g = L.graph(),
  visited = new Set(["home"]);
for (const id of visited)
  for (const edge of g.neighbors.get(id)) visited.add(edge.id);
assert.equal(visited.size, g.nodes.size);
for (const [a, rel, b] of g.edges)
  assert.ok(
    g.neighbors.get(b).some((e) => e.id === a && e.rel === rel && e.back),
  );
for (const x of E.records) {
  assert.ok(g.nodes.has(x.id));
  assert.ok(E.classify(x).length, x.id);
}
for (const r of M.rules) {
  assert.ok(
    new Set(r.records.map((id) => E.summary(id).robot.split("-")[1])).size >= 2,
    r.id,
  );
}
for (const [outcome, rule, year] of [
  [
    "One game piece, a small, lightweight ball that requires shooting",
    "light",
    "2026",
  ],
  ["Shoot a football", "irregular", "2024"],
  ["Stage a non-regular foam ball", "irregular", "2024"],
  ["Shoot a small lightweight oblong foam ball", "irregular", "2024"],
  ["autoalign of the gamepiece is required passively", "orient", "2025"],
  ["Passively auto-align the game piece", "orient", "2025"],
  ["Passive alignment", "orient", "2025"],
  ["Center round cargo", "cargo", "2022"],
  ["Retain a hatch panel", "panel", "2019"],
  ["Place a cone", "cone", "2023"],
  ["Lift a cube", "cube", "2018"],
]) {
  const x = E.rank({ outcome });
  assert.equal(x.decision_rules[0], rule, outcome);
  assert.ok(
    x.picks.slice(0, 2).every((p) => p.robot.startsWith(year)),
    outcome,
  );
  assert.equal(x.picks[0].id, M.rules.find((r) => r.id === rule).records[0]);
  assert.equal(JSON.stringify(x), JSON.stringify(E.rank({ outcome })));
}
assert.equal(
  M.route("passively auto-align a gamepiece")
    .map((r) => r.id)
    .join(),
  "orient",
);
assert.equal(
  M.route("align chassis to goal with vision")
    .map((r) => r.id)
    .join(),
  "drive,control",
);
assert.equal(
  M.route("shoot a small ball one at a time in a burst")
    .map((r) => r.id)
    .join(),
  "light",
);
assert.equal(
  M.route("passively align a foam football")
    .map((r) => r.id)
    .join(),
  "orient,irregular",
);
assert.equal(M.route("unknown shape").length, 0);
// No matrix rule or season hint. The task should find independent shape analogies.
const placement = "placing an irregularly shaped piece on a scoring location";
const find = (outcome, options) => E.rank({ outcome }, "", options);
for (const text of [
  placement,
  "set a lopsided object down on a target",
  "move a wonky object to a designated spot",
]) {
  const r = find(text);
  assert.equal(r.decision_rules.length, 0);
  assert.ok(r.interpretation.includes("controlled placement"));
  assert.ok(r.interpretation.includes("orientation-sensitive shape"));
  assert.equal(new Set(r.picks.map((x) => x.robot)).size, 6);
  for (const year of ["2023", "2025"])
    assert.ok(
      r.picks.slice(0, 4).some((x) => x.robot.startsWith(year)),
      text,
    );
  assert.ok(
    r.picks.every(
      (x) =>
        x.signals.includes("controlled placement") &&
        !/shooter|climb/i.test(x.title),
    ),
  );
  assert.equal(JSON.stringify(find(text)), JSON.stringify(r));
}
const first = find(placement).picks[0];
const related = find(placement, { like: first.id, limit: 12 }).picks;
assert.equal(related.length, 12);
assert.ok(related.every((r) => r.robot !== first.robot));
const filtered = find(placement, { year: 2025 }).picks;
assert.ok(
  filtered.length && filtered.every((r) => r.robot.startsWith("2025-")),
);
assert.ok(
  find("slide a hollow cylinder onto a post").picks[0].robot.startsWith(
    "2025-",
  ),
);
assert.ok(
  find("place a tapered object on a high shelf").picks[0].robot.startsWith(
    "2023-",
  ),
);
assert.ok(
  find("lift itself off the floor at the end").picks[0].signals.includes(
    "climb and latch",
  ),
);
assert.ok(
  !find("roller floor and primer").interpretation.includes("floor contact"),
);
const direct = find("place an odd piece without a handoff");
assert.ok(direct.exclude.includes("handoff") && direct.picks.length);
assert.ok(direct.picks.every((x) => !/handoff/i.test(x.title)));
assert.equal(find("thrazl raxx").picks.length, 0);
// Unknown vocabulary. A new robot with no query terms is discovered through the corpus.
const corpus = [
  "quartz woven finned pads",
  "woven finned pads",
  "quartz",
  "unrelated",
].map((feature, i) => ({
  id: String(i),
  robot: "2099-" + i,
  title: "",
  feature,
}));
const fresh = make(corpus, (s) => s.split(/\s+/).filter(Boolean));
const hits = fresh.search(fresh.interpret("quartz"), "");
assert.ok(
  hits.some((x) => x.r.id === "1" && x.why.includes("Related through")),
);
assert.ok(!hits.some((x) => x.r.id === "3"));
const j = {
  results: [{ game_actions: [{ id: "a", outcome: "Shoot a football" }] }],
  decisions: { priorities: { values: { a: "must" } } },
};
assert.equal(E.map(j)[0].priority, "must");
j.decisions.priorities.values.a = "omit";
assert.equal(E.map(j).length, 0);
const cases = ["weak", "normal", "offline", "counter"].flatMap((name) =>
  ["A", "B", "C"].map((id, i) => ({
    case: name,
    option_id: id,
    rp: [2, 1, name === "counter" ? 3 : 0][i],
    score: [10, 7],
    without: { rp: 1, score: [4, 7] },
  })),
);
assert.equal(M.compare({ cases }).review.join(), "A,C");
assert.equal(M.compare({ cases: cases.slice(1) }), null);
assert.equal(M.compare({ cases: [...cases].reverse() }).review.join(), "A,C");
cases[0].without.rp = 2;
assert.equal(M.compare({ cases }), null);
assert.match(M.nextTask({ priority: "must", picks: [] }, 1), /gap/);
assert.match(M.nextTask({ priority: "must", chosen: [] }, 2), /Reopen/);
assert.match(
  M.nextTask(
    {
      priority: "must",
      chosen: [1],
      bodies: ["arm"],
      studies: [{ feasible: false }],
    },
    4,
  ),
  /Hold/,
);
const vault = zip.unzipSync(
  fs.readFileSync(
    "dist/" + fs.readdirSync("dist").find((n) => /^vault-.*zip$/.test(n)),
  ),
);
const text = (k) => Buffer.from(vault[k]).toString();
assert.equal(text("map/nodes.jsonl").split("\n").length, g.nodes.size);
assert.equal(text("map/edges.jsonl").split("\n").length, g.edges.length);
assert.equal(JSON.parse(text("map/matrix.json")).rules.length, M.rules.length);
const packets = new Map(
  DB.robots.map((x) => [x.id, JSON.parse(text(L.path(x.id)))]),
);
for (const n of g.nodes.values()) {
  if (n.file) assert.ok(vault[n.file], n.file);
  if (n.field)
    assert.ok(
      packets.get(n.robot)[n.field].some((row) => row.id === n.key),
      n.id,
    );
  if (n.type === "record") {
    const p = packets.get(n.robot),
      match = n.id.match(/:mechanism:(\d+)$/);
    if (match)
      assert.equal(
        p.source_review.subsystems[+match[1] - 1].construction,
        n.detail,
      );
    else
      assert.ok(
        p.technical_notes.some((r) => r.id + ":construction" === n.id),
        n.id,
      );
  }
}
let links = 0;
for (const key of Object.keys(vault).filter(
  (k) => k.startsWith("notes/") || k === "Start.md",
)) {
  for (const [, dest] of text(key).matchAll(
    /\[\[((?:notes\/|Start|map\/)[^|\]]*)\|/g,
  )) {
    assert.ok(vault[dest + ".md"], dest);
    links++;
  }
}
assert.ok(links >= 2 * g.edges.length);
console.log(
  "Verified",
  g.nodes.size,
  "nodes,",
  links,
  "wiki links, seven seasons, rule priority, eligibility and matched RP comparisons.",
);
