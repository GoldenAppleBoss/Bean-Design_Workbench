import fs from "node:fs";
import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";
const src = (n) => fs.readFileSync("src/" + n, "utf8");
const DB = JSON.parse(
  gunzipSync(
    fs.readFileSync("dist/" + JSON.parse(src("assets.json")).database),
  ),
);
const { H, E, A } = Function(
  "DB",
  "BEAN_GUIDE",
  "esc",
  "const BEAN_MAP=" +
    JSON.stringify(src("AGENT_MAP.md")) +
    ";" +
    src("matrix.js") +
    src("library.js") +
    src("precedents.js") +
    src("evidence.js") +
    src("heist.js") +
    ";return {H:Heist,E:Evidence,A:Atlas}",
)(DB, src("FRC_BEST_PRACTICES.md"), String);
const doSet = (m, i, d, s, a = false) => {
  for (const piece of s) H.play(m, i, d, piece, a);
};
const score = (m) => [0, 1].map((i) => H.total(m, i));
for (const [s, a, t] of [
  ["BBBP", 45, 30],
  ["BBPB", 45, 30],
  ["BPBB", 24, 17],
  ["PBBB", 28, 19],
  ["PPP", 35, 25],
  ["BBBBBB", 38, 24],
]) {
  assert.equal(H.ordered(s).score, a);
  assert.equal(H.ordered(s, false).score, t);
}
// Manual pp. 4, 16–17. A single opposing light is neutral. Score
// the fourth Bubble before removing that light, then bank two more.
for (const [role, load, swing] of [
  [0, "PBBB", 40],
  [1, "BBBBBB", 38],
  [2, "PPP", 50],
]) {
  const district = H.fresh(1);
  doSet(district, 1, 0, "PP");
  const diff = () => H.total(district, 0) - H.total(district, 1);
  const before = diff();
  assert.equal(before, -25);
  assert(H.legal(role, load));
  const bank = [...load].map((p) => H.play(district, 0, 0, p).bank);
  if (role === 1) assert.deepEqual(bank, [0, 0, 0, 1, 1, 1]);
  assert.equal(diff() - before, swing);
}
let m = H.fresh();
doSet(m, 0, 0, "PBBB");
doSet(m, 1, 0, "BBBB");
assert.deepEqual(score(m), [9, 13]);
m = H.fresh();
doSet(m, 1, 0, "BP");
doSet(m, 0, 0, "PPP");
assert.deepEqual(score(m), [25, 1]);
m = H.fresh();
doSet(m, 0, 0, "PP", true);
doSet(m, 1, 0, "B", true);
doSet(m, 0, 0, "P", true);
doSet(m, 1, 0, "P");
assert.deepEqual(score(m), [10, 0]);
m = H.fresh(12);
for (let d = 0; d < 6; d++) {
  doSet(m, 0, d, "PBBB", !d);
  doSet(m, 1, d, "B");
  doSet(m, 1, d + 6, "BB");
}
assert.deepEqual(score(m), [63, 72]);
m = H.fresh();
doSet(m, 0, 0, "BBB", true);
doSet(m, 1, 0, "B", true);
assert.throws(() => H.play(m, 1, 0, "P"));
doSet(m, 0, 0, "P", true);
assert.deepEqual(score(m), [20, 0]);
assert.ok(
  H.legal(0, "PP") &&
    !H.legal(0, "PPB") &&
    !H.legal(0, "BBBB", true) &&
    H.legal(1, "BBBBBB") &&
    !H.legal(2, "B"),
);
for (const g of [10, 12, 12.5, 13, 14, 15])
  for (const opponent of [1, 2])
    for (const order of [0, 1, 2, 3])
      for (const counter of [0, 1]) {
        const q = { ...H.base, g, opponent, order, counter },
          r = H.run(q, 7);
        assert.deepEqual(r, H.run(q, 7));
        assert.ok(r.m.level.every((x) => Math.abs(x) <= 4));
        assert.ok(r.log.every((x) => x.t <= 100.000001));
        assert.ok(
          r.log
            .filter((x) => x.t >= 0)
            .every((x) => H.legal(x.side ? opponent : 0, x.s)),
        );
      }
assert.ok(
  H.run({ ...H.base, g: 13, panel: 100, bubble: 100 }, 1).log.some(
    (l) => !l.side && l.s.length < 4,
  ),
);
for (const q of [{}, { counter: 1 }, { g: 13 }, { opponent: 2 }]) {
  const r = H.sample({ ...H.base, ...q }, 2048);
  console.log("2048 scenarios", q, r.delta, r.lo, r.hi);
}
for (const r of E.records) {
  const x = A.origin(r.id);
  assert.ok(
    x.robot === r.robot &&
      x.related.every((id) => A.origin(id).robot === x.robot),
  );
  assert.ok(x.adjacent.every((id) => A.nearby(id).includes(r.id)));
}
const checkpoint = {
  choice: "X",
  counter: "one contested dock",
  flip: "13 seconds",
};
const reply = {
  checkpoint: {
    ...checkpoint,
    cases: ["X", "Y"].flatMap((option_id) =>
      ["first", "second"].map((sequence) => ({
        option_id,
        sequence,
        value: 5,
        unit: "FAME",
        seconds: 11,
        basis: "test",
      })),
    ),
  },
  result: {
    notebook: "limited delivery",
    selected_architecture: "X",
    architecture_options: [{ id: "X" }, { id: "Y" }],
  },
};
const invalid = structuredClone(reply);
invalid.checkpoint.cases.pop();
assert.throws(() => A.validate({ stage: 0 }, invalid));
A.ingest({ stage: 0 }, reply);
assert.equal(A.read(reply.result).cases.length, 4);
const target = "Feed a piece",
  id = "history-2019-1678-note-1:construction",
  rival = "history-2019-254-note-3:construction",
  bp = "BP-253",
  j = {
    stage: 1,
    decisions: {
      priorities: { values: { t: "must" } },
      archetype: { option: { id: "X" } },
    },
    results: [
      {
        ...reply.result,
        game_actions: [
          {
            id: "t",
            outcome: "Deliver a story panel to a mailbox",
            manual_page: 12,
            target,
            rule_reference: "G21",
          },
        ],
      },
    ],
  };
const concept = {
  checkpoint,
  result: {
    notebook: "Review",
    selected_architecture: "X",
    mechanism_choices: [{ task_id: "t", source_id: id, robot_id: "2019-1678" }],
  },
  evidence_checks: [
    {
      task_id: "t",
      source_id: id,
      rival_id: rival,
      practice_id: bp,
      application: "Center the rim",
      tradeoff: "Knob blocks center pin",
      flip_test: "Reject below 95 of 100 captures",
    },
  ],
};
const wrong = structuredClone(concept);
wrong.result.mechanism_choices[0].robot_id = "2019-254";
assert.throws(() => A.ingest(j, wrong));
A.ingest(j, concept);
j.results.push(concept.result);
j.stage = 2;
const master = {
  parts: [{ id: "deck", tasks: ["t"] }],
  poses: [{ name: "Dock", base: "working", tasks: ["t"] }],
  interfaces: [{ function: "contact", bodies: ["deck", "roller"] }],
  drives: [{ function: "insert", bodies: ["deck", "roller"] }],
};
const gate2 = {
  result: { notebook: "Sketch" },
  checkpoint: { ...checkpoint, bodies: ["deck"] },
  master,
};
assert.throws(() =>
  A.validate(j, { ...gate2, master: { ...master, poses: [] } }),
);
assert.throws(
  () =>
    A.validate(j, {
      ...gate2,
      master: { ...master, drives: [], interfaces: [] },
    }),
  /interface body/,
);
const swapped = structuredClone(gate2);
swapped.result.mechanism_choices = [
  { task_id: "t", source_id: id, robot_id: "2019-254" },
];
assert.throws(() => A.validate(j, swapped), /changed source/);
A.ingest(j, gate2);
j.results.push(gate2.result);
j.master = master;
j.stage = 3;
const studies = [
  {
    body: "roller",
    kind: "flywheel",
    pickup_pps: 2,
    supply_pps: 2,
    inflow_pps: 0,
  },
];
const gate3 = {
  result: { notebook: "Bound" },
  checkpoint: {
    ...checkpoint,
    bounds: [{ body: "roller", value: 2.5, unit: "Hz", basis: "3/1.2" }],
  },
  studies,
};
assert.throws(() =>
  A.validate(j, { ...gate3, studies: [{ ...studies[0], inflow_pps: 3 }] }),
);
assert.throws(
  () =>
    A.validate(j, { ...gate3, studies: [{ ...studies[0], body: "floating" }] }),
  /link to a drive/,
);
A.ingest(j, gate3);
j.results.push(gate3.result);
j.stage = 4;
j.analysis = [
  { body: "roller", kind: "flywheel", pick: { motors: 1, reduction: 1.4 } },
];
const gate4 = {
  result: { notebook: "Hold" },
  checkpoint: {
    ...checkpoint,
    checks: [
      {
        study: 1,
        body: "roller",
        motors: 1,
        reduction: 1.4,
        consequence: "Measure slip before freeze",
      },
    ],
  },
};
const fake = structuredClone(gate4);
fake.checkpoint.checks[0].motors = 2;
assert.throws(() => A.validate(j, fake));
A.ingest(j, gate4);
j.results.push(gate4.result);
const chain = A.chain(j)[0];
assert.equal(chain.studies[0].body, "roller");
assert.equal(chain.evidence.rival_id, rival);
assert.ok(A.audit(j).includes("5 of 5"));
assert.ok(A.audit(j).includes("Dock"));
assert.ok(
  E.rank({ outcome: "Insert a story panel in a mailbox" }).picks.some(
    (p) => p.robot === "2019-254",
  ),
);
const pack = {};
for (const r of DB.robots)
  pack["agent/robot_packets/" + r.id + ".json"] = new Uint8Array();
const map = A.pack(pack, j, 4);
assert.ok(map.largest_card_bytes <= 4608);
assert.equal(
  JSON.parse(new TextDecoder().decode(pack["map/focus-1.json"])).leads[0].id,
  id,
);
console.log(
  "Verified manual actions, ownership, class caps, alternatives, checkpoints 1–5 and cross-linked evidence. Card bytes",
  map.largest_card_bytes,
);

// The migration removes only the old generated benchmark in an unsent brief.
{
  const text = src("reader-core.js"),
    read = Function(
      "localStorage",
      text.slice(
        text.indexOf("function savedWorkbenchBrief()"),
        text.indexOf("function bootWorkbench()"),
      ) + ";return savedWorkbenchBrief()",
    );
  const block = (line) =>
    "[Hero Heist squad benchmark]\nResearch pass only. " +
    line +
    "\nBody\n[/Hero Heist squad benchmark]\n";
  const recent = block("Compare all three classes against the same schedule.");
  const saved = {
    owner_concept:
      "Start\n" +
      block("Evaluate the fast Example as the captaincy target.") +
      "Keep\n" +
      recent,
    title: "Preserved",
  };
  let value = JSON.stringify(saved);
  const next = read({ getItem: () => value, setItem: (k, v) => (value = v) });
  assert.equal(next.owner_concept, "Start\nKeep\n" + recent);
  assert.equal(next.title, "Preserved");
  assert.deepEqual(JSON.parse(value), next);
}
