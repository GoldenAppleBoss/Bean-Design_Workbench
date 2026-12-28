import { inventory } from "./onshape-inventory.mjs";
import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";

const read = (name) =>
  fs.readFileSync(new URL("src/" + name, import.meta.url), "utf8");
const assets = JSON.parse(read("assets.json"));
const DB = JSON.parse(
  gunzipSync(
    fs.readFileSync(new URL("dist/" + assets.database, import.meta.url)),
  ),
);
const code = ["matrix", "library", "precedents", "evidence"]
  .map((n) => read(n + ".js"))
  .join("\n");
const { Library, Evidence } = vm.runInNewContext(
  code + ";({Library,Evidence})",
  {
    DB,
    ONSHAPE_LINKS: inventory(DB),
    BEAN_GUIDE: read("FRC_BEST_PRACTICES.md"),
    TextEncoder,
  },
);
const g = Library.graph();
function checkGraph(graph) {
  const seen = new Set(["home"]),
    edges = new Set(graph.edges.map((e) => JSON.stringify(e)));
  assert.equal(edges.size, graph.edges.length);
  for (const id of seen) {
    const node = graph.nodes.get(id);
    assert.ok(node?.title && Library.label[node.type], id);
    for (const { label, text } of node.facets || []) {
      assert.ok(label && typeof text === "string" && text.trim(), id);
      assert.ok(!text.includes("[object Object]"), id);
    }
    for (const e of graph.neighbors.get(id)) {
      assert.notEqual(e.id, id);
      assert.ok(
        edges.has(
          JSON.stringify(e.back ? [e.id, e.rel, id] : [id, e.rel, e.id]),
        ),
        id,
      );
      seen.add(e.id);
    }
  }
  assert.equal(seen.size, graph.nodes.size);
}
checkGraph(g);
const has = (from, rel, to) =>
  assert.ok(
    g.neighbors.get(from).some((e) => !e.back && e.id === to && e.rel === rel),
    [from, rel, to].join(" → "),
  );
const facet = (id, label) =>
  g.nodes.get(id).facets?.find((f) => f.label === label)?.text;
for (const d of DB.dossierReviews) {
  const key = "lesson/" + d.robot_id;
  has(d.robot_id, "transfer conditions", key);
  for (const s of d.transferable_principles)
    assert.ok(facet(key, "Transferable principles").includes(s));
  for (const s of d.disconfirming_conditions)
    assert.ok(g.nodes.get(key).limit.includes(s));
  d.source_reviews.forEach((s, i) => {
    const review = "review/" + d.robot_id + "/" + (i + 1);
    has(key, "reviewed source", review);
    assert.equal(g.nodes.get(review).detail, s.facts);
    assert.equal(g.nodes.get(review).limit, s.limitations);
  });
  d.subsystems.forEach((s, i) => {
    const id = "review:" + d.robot_id + ":mechanism:" + (i + 1);
    has(key, "reviewed mechanism", id);
    assert.equal(
      facet(id, "Engineering interpretation"),
      s.engineering_analysis.trim(),
    );
    assert.equal(g.nodes.get(id).test, s.service_and_failure_modes);
    for (const e of g.neighbors
      .get(id)
      .filter((e) => e.rel === "shares reviewed URL")) {
      const ref = g.nodes.get(e.id);
      assert.equal(ref.robot, d.robot_id);
      assert.ok(s.source_urls.includes(ref.source));
    }
  });
}
for (const x of DB.evidenceCoverage) {
  const id = "coverage/" + (x.mechanism_id || x.robot_id + "/" + x.subsystem);
  has(x.robot_id, "coverage", id);
  for (const [key, item] of Object.entries(x.evidence)) {
    const f = g.nodes
      .get(id)
      .facets.find((f) =>
        f.label.split(", ").includes(key.replaceAll("_", " ")),
      );
    assert.ok(f?.text.includes("state · " + item.state), id);
  }
}
for (const x of DB.physicalStudies)
  for (const m of x.mechanisms) {
    const id = m.id + ":construction";
    has("study/" + x.id, "reconstructed mechanism", id);
    for (const ref of m.note_ids)
      has(id, "based on note", ref + ":construction");
  }
const byPort = new Map(DB.mechanismInterfaces.map((x) => ["port/" + x.id, x]));
for (const [id, p] of byPort) {
  has(p.mechanism_id + ":construction", p.role + " port", id);
  const joins = g.neighbors.get(id).filter((e) => e.rel === "check handoff to");
  assert.equal(joins.length, 1, id);
  assert.equal(!!joins[0].back, p.role === "input");
  assert.equal(byPort.get(joins[0].id).study_id, p.study_id);
  assert.ok(facet(id, "Compression").includes(p.compression.state));
}
for (const p of Evidence.rules)
  assert.equal(g.nodes.get("practice/" + p.id).detail, p.text);
for (const n of DB.technicalNotes)
  if (n.architecture_case_id)
    has(
      "case/" + n.architecture_case_id,
      "documented mechanism",
      n.id + ":construction",
    );
has(
  "case/architecture-2023-1746-owner",
  "owner testimony",
  "account/owner-2026-11-07-architecture",
);
has(
  "case/architecture-2026-2910-rebuild",
  "cites physical study",
  "study/physical-2026-2910-original",
);
has("topic/contact", "consult practice", "practice/BP-124");
const unassigned = g.edges.filter(([, rel]) => rel === "unassigned source");
for (const [, , id] of unassigned)
  assert.ok(
    g.neighbors
      .get(id)
      .every((e) => ["unassigned source", "reference"].includes(e.rel)),
  );
for (const scope of [
  new Set(["2026-2910"]),
  new Set(["2023-1746", "2018-148"]),
]) {
  const graph = Library.write({}, scope);
  checkGraph(graph);
  assert.ok(!graph.nodes.has("sources") && !graph.nodes.has("catalog-only"));
  for (const n of graph.nodes.values()) {
    if (n.robot) assert.ok(scope.has(n.robot), n.id);
    assert.ok(
      ![
        "source",
        "context",
        "image",
        "benchmark",
        "match",
        "cad",
        "passage",
        "video",
        "account",
      ].includes(n.type),
      n.id,
    );
  }
  for (const r of Evidence.records)
    assert.equal(graph.nodes.has(r.id), scope.has(r.robot));
}
console.log(
  "Verified",
  g.nodes.size,
  "nodes,",
  g.edges.length,
  "typed links,",
  DB.evidenceCoverage.length,
  "coverage sheets,",
  byPort.size,
  "ports and",
  unassigned.length,
  "unassigned leads. Scoped research isolates packet content.",
);
