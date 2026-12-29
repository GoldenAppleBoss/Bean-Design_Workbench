import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";
import { createRequire } from "node:module";
const read = (n) => fs.readFileSync("src/" + n, "utf8"),
  assets = JSON.parse(read("assets.json"));
const fflate = createRequire(import.meta.url)("./dist/" + assets.fflate);
const DB = JSON.parse(gunzipSync(fs.readFileSync("dist/" + assets.database)));
const hostRead = async (url) => new Uint8Array(fs.readFileSync("dist/" + url));
const text = (x) => new TextDecoder().decode(x),
  imageById = Object.fromEntries(
    DB.robots.flatMap((r) => r.images.map((x) => [x.id, x])),
  );
let save,
  all = false;
const ctx = {
  DB,
  beanFiles: assets,
  BEAN_GUIDE: read("FRC_BEST_PRACTICES.md"),
  PHASES: DB.designWorkflow.stages.map((s) => s.title),
  IMAGE_ASSETS: DB.hostImages,
  IMAGE_BY_ID: imageById,
  fflate,
  TextEncoder,
  TextDecoder,
  Uint8Array,
  hostRead,
  toast: (m) => {
    if (!/Preparing|Collecting/.test(m)) throw Error(m);
  },
  $: () => ({ checked: all }),
  downloadBlob: (b) => {
    save = b;
  },
  esc: String,
};
const src =
  "const BEAN_MAP=" +
  JSON.stringify(read("AGENT_MAP.md")) +
  ";" +
  read("matrix.js") +
  read("library.js") +
  read("precedents.js") +
  read("evidence.js") +
  read("plan.js").replace(
    "return {prepareTree,",
    "return {set:r=>{record=r},prepareTree,",
  ) +
  read("host.js").slice(read("host.js").indexOf("async function packetPhotos"));
const { E, P } = vm.runInNewContext(src + ";({E:Evidence,P:Plan})", ctx);
const example =
  "Sustain high fuel throughput through the primer under uneven hopper loads";
const j = {
  stage: 1,
  ticket: "fixture",
  results: [
    {
      game_actions: [
        { id: "x", outcome: example, priority: "omit", target: "16 fuel/s" },
        { id: "y", outcome: "Climb", priority: "must" },
      ],
    },
  ],
  decisions: {
    priorities: {
      values: { x: "must", y: "omit", "owner-1": "should" },
      additions: [
        {
          id: "owner-1",
          outcome:
            "Acquire cones and cubes from the ground and place either piece",
        },
      ],
    },
  },
  history: [],
  answers: [],
};
const routes = E.map(j),
  chosen = routes[0].picks.find((p) => p.robot === "2026-2910"),
  rival = routes[0].picks.find((p) => p.robot === "2026-125");
assert.equal(routes.length, 2);
assert.equal(routes[0].priority, "must");
assert.ok(chosen && rival);
assert.ok(
  routes[1].picks.some((p) => p.robot === "2023-1746") &&
    routes[1].picks.some((p) => p.robot === "2023-6328"),
);
assert.ok(
  routes[1].picks.find((p) => p.robot === "2023-1746").title.includes("shared"),
);
assert.ok(
  E.rank({ outcome: "Deploy a cage climb" }).functions.includes("Endgame"),
);
assert.equal(E.rank({ outcome: "thrazl raxx" }).picks.length, 0);
const tree = await P.prepareTree(),
  units = new Map(
    text(tree["agent/retrieval_units.jsonl"])
      .trim()
      .split("\n")
      .map((l) => {
        const x = JSON.parse(l);
        return [x.id, x.robot];
      }),
  );
for (const r of E.records) assert.equal(units.get(r.id), r.robot, r.id);
for (const r of E.rules)
  assert.equal(
    ctx.BEAN_GUIDE.split(/\r?\n/)
      [+r.id.slice(3) - 1].replace(/^(- |\d+\. )/, "")
      .replaceAll("**", ""),
    r.text,
  );
const task = {
  result: j,
  archive: fflate.zipSync({}),
  raw: fflate.strToU8("rules"),
  ext: "md",
  brief: {
    owner_concept: "canary-1833",
    evidence_contract: 1,
    checkpoint_contract: 1,
    captain_contract: 1,
    build_profile: "2027",
  },
};
const filesFor = async (stage) => {
  save = null;
  P.set({ ...task, result: { ...j, stage } });
  await P.packet();
  assert.ok(save);
  const files = fflate.unzipSync(save);
  console.log(
    "Pass",
    stage + 1,
    "KB",
    Math.round(save.length / 1024),
    "figures",
    Object.keys(files).filter((k) => k.startsWith("images/")).length,
  );
  return files;
};
let bundle = await filesFor(0);
assert.equal(Object.keys(bundle).length, 3);
assert.ok(!Object.values(bundle).map(text).join("").includes("canary-1833"));
assert.ok(!text(bundle["START-HERE.txt"]).includes("BP-"));
assert.doesNotMatch(
  text(bundle["START-HERE.txt"]),
  /Gadgeteer|Hero Heist|BBBP|12\.5 s/i,
);
assert.match(text(bundle["START-HERE.txt"]), /checkpoint\.alliance/);
assert.match(text(bundle["START-HERE.txt"]), /2027 BEAN/);
bundle = await filesFor(1);
assert.ok(text(bundle["START-HERE.txt"]).includes("evidence_checks"));
const next = JSON.parse(text(bundle["map/NEXT.json"]));
assert.equal(JSON.parse(text(bundle["map/matrix.json"])).pass, 2);
assert.equal(
  JSON.parse(text(bundle["map/current.json"])).tasks[0].rules[0],
  "bulk",
);
assert.equal(next.counts.packets, DB.robots.length);
assert.equal(next.counts.tasks, 2);
for (const f of next.read) assert.ok(bundle[f], f);
for (const row of text(bundle["map/queue.jsonl"])
  .split("\n")
  .map((x) => JSON.parse(x))) {
  assert.equal(row.bytes, bundle[row.file].length);
  assert.ok(row.bytes <= 4608);
  assert.ok(bundle[row.full]);
  assert.ok(!JSON.parse(text(bundle[row.file])).overflow);
}
for (const row of text(bundle["map/links.jsonl"])
  .split("\n")
  .map((x) => JSON.parse(x))) {
  assert.ok(bundle[row.packet]);
  assert.ok(bundle[row.context]);
}
const researchTask = JSON.parse(text(bundle["research/task-1.json"]));
assert.ok(researchTask.interpretation.includes("storage and metering"));
assert.ok(researchTask.picks.some((x) => x.signals.length));
assert.ok(researchTask.picks.every((x) => Array.isArray(x.unconfirmed)));
assert.ok(text(bundle["research/guide.md"]) === ctx.BEAN_GUIDE);
assert.equal(JSON.parse(text(bundle["research/START.json"])).tasks.length, 2);
for (const r of DB.robots) {
  const packet = JSON.parse(
    text(bundle["agent/robot_packets/" + r.id + ".json"]),
  );
  for (const path of packet.required_reading) assert.ok(bundle[path], path);
}
for (const { id, path, robot } of JSON.parse(
  text(bundle["research/images.json"]),
)) {
  assert.ok(bundle[path]);
  assert.equal(imageById[id].robot_id, robot);
}
const reply = {
  result: {
    notebook: "checked",
    mechanism_choices: [
      { task_id: "x", source_id: chosen.id, robot_id: chosen.robot },
    ],
  },
  evidence_checks: [
    {
      task_id: "x",
      source_id: chosen.id,
      rival_id: rival.id,
      practice_id: "BP-311",
      application: "Retain width",
      tradeoff: "Independent aim versus feed capacity",
      flip_test: "Measured delivered rate below target",
    },
  ],
};
for (const patch of [
  { practice_id: "BP-7" },
  { rival_id: chosen.id },
  { rival_id: "fake" },
  { source_id: "wrong" },
  { flip_test: "" },
  { task_id: "y" },
])
  assert.throws(() =>
    E.check(
      j,
      {
        ...reply,
        evidence_checks: [{ ...reply.evidence_checks[0], ...patch }],
      },
      true,
    ),
  );
assert.throws(() => E.check(j, { result: {} }, true));
E.check(j, { result: { questions: [{}] } }, true);
E.check(j, { result: {} }, false);
E.check(j, reply, true);
assert.ok(reply.result.notebook.includes(rival.id) && !reply.evidence_checks);
j.results.push({ ...reply.result, selected_robots: ["2024-1690"] });
assert.ok(E.retained(j).includes(rival.id));
const versionFiles = {};
E.packet(versionFiles, tree, [], 5, [], ["2026-4414-rotor-v4:construction"]);
assert.deepEqual(
  JSON.parse(text(versionFiles["research/START.json"])).adjacent_versions.map(
    (x) => x.id,
  ),
  ["2026-4414-rotor-v3:construction", "2026-4414-rotor-v5:construction"],
);
for (const k of [2, 3, 4]) {
  const f = await filesFor(k);
  const scoped = JSON.parse(text(f["map/matrix.json"]));
  assert.equal(scoped.pass, k + 1);
  const nodes = new Map(
    text(f["map/nodes.jsonl"])
      .split("\n")
      .map((line) => {
        const x = JSON.parse(line);
        return [x.id, x];
      }),
  );
  for (const row of scoped.rules)
    for (const id of row.records) assert.ok(nodes.has(id), id);
  for (const node of nodes.values())
    if (node.file) assert.ok(f[node.file], node.file);
  for (const line of text(f["map/edges.jsonl"]).split("\n")) {
    const [a, , b] = JSON.parse(line);
    assert.ok(nodes.has(a) && nodes.has(b));
  }
  assert.ok(f["agent/robot_packets/2024-1690.json"]);
  assert.ok(f["docs/game_2024.md"]);
  assert.ok(f["research/START.json"]);
  assert.ok(
    !text(f["START-HERE.txt"]).includes("execute the local engineering.py"),
  );
}
all = true;
const full = await filesFor(1);
assert.equal(
  Object.keys(full).filter((n) => n.startsWith("images/")).length,
  Object.keys(DB.hostImages).length,
);
console.log(
  "Verified",
  E.records.length,
  "record IDs and",
  E.rules.length,
  "practices.",
);
assert.ok(
  E.rank({
    outcome: "Pick up notes from the floor with a compact under-bumper intake",
  }).picks.some((p) => p.robot === "2024-1690"),
);
const cadConcept = {
  name: "test",
  pins: ["2026-4414-rotor-v4", "2023-1746#1"],
  frame: [28, 27, 4],
  path: [
    [1, 2, 3],
    [3, 2, 1],
  ],
  reviewItems: [{ issue: "handoff blocked" }],
};
const request = "Review the fuel primer under load.\nKeep my line break.";
ctx.Studio = {
  board: () => ({ i: 0, list: [cadConcept] }),
  output: () => [{ start: [0, 1, 2], end: [2, 3, 4] }],
};
ctx.Desk = { decision: () => cadConcept.reviewItems[0].issue };
ctx.FormData = class {
  *[Symbol.iterator]() {
    yield ["job", "Review this concept"];
    yield ["request", request];
  }
};
const status = {};
save = null;
await E.cad({ querySelector: () => status });
assert.ok(save, status.textContent);
const cad = fflate.unzipSync(save);
assert.equal(text(cad["request.txt"]), request);
const cadWork = JSON.parse(text(cad["map/work-1.json"]));
assert.equal(cadWork.outcome, request);
assert.equal(cadWork.review.evidence.task_id, "request");
assert.ok(cadWork.leads.length && cadWork.leads.every((r) => cad[r.packet]));
assert.equal(text(cad["review.txt"]), "handoff blocked");
assert.equal(
  JSON.parse(text(cad["research/START.json"])).pinned_or_retained.length,
  2,
);
assert.ok(cad["agent/robot_packets/2023-1746.json"]);
assert.ok(cad["agent/robot_packets/2026-4414.json"]);
console.log("Verified Crayonana request, pins, concept and review.");
