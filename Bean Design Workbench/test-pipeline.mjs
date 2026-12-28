// End-to-end offline test using the hosted app's actual parser, browser storage
// transactions, shipped Python kernel, geometry generator and motor solver.
// The worker adapter substitutes CPython and temporary files for the WASM runtime.
// All example briefs, mechanisms and scores below are synthetic regression inputs.
import assert from "node:assert/strict";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { gunzipSync } from "node:zlib";
import vm from "node:vm";
const read = (n) => fs.readFileSync("src/" + n, "utf8"),
  assets = JSON.parse(read("assets.json"));
const DB = JSON.parse(gunzipSync(fs.readFileSync("dist/" + assets.database)));
const imageMap = Object.fromEntries(
  DB.robots.flatMap((r) => r.images.map((x) => [x.id, x])),
);
const fflate = createRequire(import.meta.url)("./dist/" + assets.fflate);
const program =
  read("host.js").slice(
    read("host.js").indexOf("async function packetPhotos"),
  ) +
  "\n" +
  "const BEAN_MAP=" +
  JSON.stringify(read("AGENT_MAP.md")) +
  ";" +
  read("matrix.js") +
  read("library.js") +
  read("precedents.js") +
  read("evidence.js") +
  "\n" +
  read("plan.js").replace(
    "return {prepareTree,",
    "return {parseReply,checkState,prepareTree,",
  );
const engine = String.raw`
import sys, os, tempfile, zipfile, json, io, base64
from pathlib import Path
task=json.load(sys.stdin)
with tempfile.TemporaryDirectory() as temp:
    root=Path(temp)
    work=root/'workbench'
    work.mkdir()
    with zipfile.ZipFile(sys.argv[1]) as arch:
        for name in arch.namelist():
            if name.startswith('workbench/'):
                (work/Path(name).name).write_bytes(arch.read(name))
        source=arch.read('kernel.py').decode()
    sys.path.insert(0,str(work))
    env={}
    exec(compile(source,'kernel.py','exec'),env)
    out=root/'run'
    out.mkdir()
    env['P']=out
    env['app'].root=root
    if task.get('archive'):
        with zipfile.ZipFile(io.BytesIO(base64.b64decode(task['archive']))) as prev:
            for path in prev.namelist():
                assert (out/path).resolve().is_relative_to(out)
                prev.extract(path,out)
    init=json.loads(env['invoke']('init',json.dumps(task['ids'])))
    assert 'error' not in init, init
    result=json.loads(env['invoke'](task['op'],json.dumps(task['args'])))
    if 'error' not in result:
        buf=io.BytesIO()
        with zipfile.ZipFile(buf,'w',zipfile.ZIP_DEFLATED) as archive:
            for file in out.rglob('*'):
                if file.is_file():
                    archive.write(file,str(file.relative_to(out)))
        result['archive']=base64.b64encode(buf.getvalue()).decode()
    print(json.dumps(result))
`;
let calls = 0;
class LocalEngine {
  postMessage({ op, args, archive, ids }) {
    this.ids ??= ids;
    const input = JSON.stringify({
      op,
      args,
      archive: archive ? Buffer.from(archive).toString("base64") : null,
      ids: this.ids,
    });
    const r = spawnSync(
      process.env.BEAN_PYTHON || "python3",
      ["-I", "-c", engine, "dist/" + assets["local-python"]],
      { input, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
    );
    if (r.error) throw r.error;
    assert.equal(r.status, 0, r.stderr);
    calls++;
    const data = JSON.parse(r.stdout);
    if (data.archive)
      data.archive = new Uint8Array(Buffer.from(data.archive, "base64"));
    queueMicrotask(() => this.onmessage({ data }));
  }
  terminate() {}
}
// Model the request callbacks and atomic writes needed by Plan. Concurrent
// workers share these stores, like two tabs of the same origin.
const stores = { runs: new Map(), list: new Map() };
let diskFull = false;
const db = {
  transaction(names, mode) {
    const pending = [];
    const tx = {
      abort() {
        this.aborted = true;
        queueMicrotask(() => tx.onabort());
      },
      objectStore(name) {
        const table = stores[name];
        function request(get) {
          const req = {};
          queueMicrotask(() => {
            req.result = structuredClone(get());
            req.onsuccess({ target: req });
            if (mode === "readwrite" && !tx.aborted) {
              if (diskFull) {
                tx.error = Error("Storage quota exceeded");
                tx.abort();
                return;
              }
              for (const fn of pending) fn();
              tx.oncomplete();
            }
          });
          return req;
        }
        return {
          get: (id) => request(() => table.get(id)),
          getAll: () => request(() => [...table.values()]),
          put: (value, id) =>
            pending.push(() => table.set(id, structuredClone(value))),
        };
      },
    };
    return tx;
  },
};
const indexedDB = {
  open() {
    const req = { result: db };
    queueMicrotask(() => req.onsuccess());
    return req;
  },
};
const config = {
  title: "Synthetic cold start",
  goal: "Own a single chain",
  owner_concept: "SECRET-TEST-PIN",
  owner_review: { document: "SECRET-TEST-REVIEW" },
  build_profile: "2027",
};
const makeTab = () => {
  const elements = new Map(),
    saved = new Map(),
    warnings = [];
  const query = (k) => {
    if (!elements.has(k))
      elements.set(k, { isConnected: true, value: "", textContent: "" });
    return elements.get(k);
  };
  const WB = {
    brief: config,
    manual: new File(
      ["Synthetic manual. One point per piece. Limit 500 mm."],
      "tiny.md",
    ),
  };
  const ctx = {
    DB,
    WB,
    beanFiles: assets,
    fflate,
    TextEncoder,
    TextDecoder,
    IMAGE_BY_ID: imageMap,
    IMAGE_ASSETS: DB.hostImages,
    PHASES: DB.designWorkflow.stages.map((x) => x.title),
    reviewNames: ["priorities", "archetype", "sketch", "engineering"],
    BEAN_GUIDE: read("FRC_BEST_PRACTICES.md"),
    hostRead: async (url) => new Uint8Array(fs.readFileSync("dist/" + url)),
    Blob,
    URL,
    File,
    crypto,
    structuredClone,
    Uint8Array,
    Worker: LocalEngine,
    indexedDB,
    setTimeout,
    clearTimeout,
    state: { tab: "run" },
    toast: (m) => warnings.push(m),
    $: query,
    esc: String,
    downloadBlob: (data, name) => saved.set(name, data),
    confirm: () => true,
    captureBrief() {},
    tab() {},
    renderRun() {},
    window: { scrollTo() {} },
  };
  const { P, E } = vm.runInNewContext(program + ";({P:Plan,E:Evidence})", ctx);
  return { P, E, WB, saved, query, warnings, ctx };
};
const { P, E, WB, saved, query, warnings } = makeTab();
const j = () => WB.run,
  stored = () => stores.runs.get(j().id);
const deskContext = {
  Plan: P,
  DB,
  WB: {
    brief: { title: "", constraints: "", owner_concept: "", resources: "" },
  },
  File,
  Uint8Array,
  atob,
  localStorage: { getItem: () => null },
  esc: String,
  Captain: { mission: () => "" },
  renderRun() {},
  createBrief() {},
  captureBrief() {},
  bootWorkbench() {},
};
const desk = vm.runInNewContext(
  read("design-desk.js") +
    ";({readBrief,quoteMatches,taskPrompt,questionForm})",
  deskContext,
);
const draft = (patch) =>
  new File(
    [
      JSON.stringify({
        format: "bean-design-brief-v1",
        brief: { title: "Clean" },
        ...patch,
      }),
    ],
    "draft.json",
  );
const sourceManual = { name: "manual.txt", base64: btoa("Testing") };
deskContext.WB.brief.owner_concept = "secret concept";
deskContext.WB.brief.owner_review = { document: "secret review" };
const clean = await desk.readBrief(draft({ manual: null }));
assert.equal(clean.manual, null);
assert.equal(clean.brief.owner_concept, "");
assert.ok(!clean.brief.owner_review);
assert.equal(
  await (await desk.readBrief(draft({ manual: sourceManual }))).manual.text(),
  "Testing",
);
await assert.rejects(
  desk.readBrief(draft({ manual: { ...sourceManual, name: "bad.exe" } })),
);
assert.equal(deskContext.WB.brief.owner_concept, "secret concept");
assert.doesNotMatch(desk.taskPrompt(), /secret concept|secret review/);
assert.equal(desk.quoteMatches("Fixture", "***"), false);
assert.equal(
  desk.quoteMatches("Two **test** phrases", "Two test phrases"),
  true,
);
assert.match(
  desk.questionForm({
    questions: [
      { id: "elements", question: "start?", decision_affected: "setup" },
    ],
  }),
  /name="answer-0"/,
);
console.log(
  "Verified atomic brief imports, independent text export, quote matching and stable question fields.",
);
const submit = async (reply) => {
  const value = JSON.stringify({
    ...reply,
    ticket: j().ticket,
    pass: j().stage + 1,
  });
  query("#plan-status").textContent = "";
  await P.receive(new File([value], "reply.json"));
  return query("#plan-status").textContent;
};
const decide = async (data) => {
  WB.run = await P.route("runs/" + j().id + "/decide", {
    gate: j().gate,
    ticket: j().ticket,
    ...data,
  });
};
const check = (stage, status) => {
  assert.equal(j().stage, stage, query("#plan-status").textContent);
  assert.equal(j().status, status, query("#plan-status").textContent);
  P.checkState(stored());
  assert.ok(P.panel(j()).includes("Export decision record"));
};
const packet = async () => {
  saved.clear();
  await P.packet();
  assert.ok(saved.size, warnings.at(-1));
  return fflate.unzipSync(saved.values().next().value);
};
const txt = (x) => new TextDecoder().decode(x);
for (const [text, name] of [
  ["", "test.txt"],
  ["  ", "test.md"],
  ["%PDF-1.7", "test.txt"],
  ["bad", "test.exe"],
  ["a\0b", "test.md"],
])
  await assert.rejects(P.manual(new File([text], name), false, () => {}));
await P.start({ preventDefault() {} });
assert.ok(j(), query("#form-error").textContent);
check(0, "handoff");
const originalId = j().id;
const initial = await packet();
query("#pipe-query").value = "point";
P.inspectManual();
assert.match(query("#pipe-pages").innerHTML, /<mark>point/);
query("#pipe-query").value = "nomatch";
P.inspectManual();
assert.match(query("#pipe-page-count").textContent, /0 of 1/);
assert.doesNotMatch(Object.values(initial).map(txt).join(""), /SECRET-TEST/);
const malformed = [
  "null",
  "{",
  "[1]",
  JSON.stringify({ ticket: j().ticket, pass: 1, result: null }),
  JSON.stringify({ ticket: "old", pass: 1, result: {} }),
  "x".repeat(12000001),
];
for (const value of malformed)
  assert.throws(() => P.parseReply(value, stored()));
const queryRow = {
  id: "elements",
  question: "Which start?",
  decision_affected: "opening",
};
assert.match(
  await submit({ result: { questions: [queryRow, queryRow] } }),
  /unique ID/,
);
const peer = makeTab();
peer.WB.run = await peer.P.route("runs/" + j().id);
const oldTicket = j().ticket;
await submit({ result: { questions: [queryRow] } });
check(0, "needs_input");
await peer.P.receive(
  new File(
    [
      JSON.stringify({
        ticket: oldTicket,
        pass: 1,
        result: { questions: [queryRow] },
      }),
    ],
    "reply.json",
  ),
);
assert.match(peer.query("#plan-status").textContent, /another tab/);
await assert.rejects(
  P.route("runs/" + j().id + "/answer", { answers: { elements: "  " } }),
  /answer each/,
);
WB.run = await P.route("runs/" + j().id + "/answer", {
  answers: { elements: "Left station" },
});
assert.notEqual(j().ticket, oldTicket);
assert.match(txt((await packet())["state.json"]), /Left station/);
assert.equal(P.trace(j()).answers[0].answer, "Left station");
console.log(
  "Verified manual typing, packet isolation, stale writes, clarification and ticket renewal.",
);
// Build fully typed examples using the same pass schema sent to the agent.
const item = (field, patch) => ({
  ...Object.fromEntries(
    Object.keys(DB.passFormat.properties[field].items.properties).map((k) => [
      k,
      "Fixture",
    ]),
  ),
  ...patch,
});
const options = ["Roller", "Arm", "Belt", "Lift"].map((family, i) =>
  item("architecture_options", { id: "A" + i, family }),
);
const result = { summary: "Synthetic test", notebook: "Test only" };
const alliance = (opts) => ({
  size: 3,
  rule: "p1",
  win: 3,
  tie: 1,
  loss: 0,
  bonuses: [],
  endgame: "none",
  capacity: "single chain",
  decision: "A0",
  cases: opts.flatMap((o) =>
    ["normal", "weak", "offline", "counter"].map((c) => ({
      option_id: o.id,
      case: c,
      partners: ["P", "Q"].map((x) => x + (c === "counter" ? "normal" : c)),
      rivals: ["A", "B", c === "counter" ? "D" : "C"],
      score: [10, 9],
      rp: 3,
      awards: [],
      without: { score: [0, 9], rp: 0, awards: [] },
      basis: "test only",
    })),
  ),
});
const cp = {
  choice: "A0",
  counter: "opponent wins first pickup",
  flip: "pickup over 3 seconds",
};
const manual = {
  result: {
    ...result,
    manual_pages: [{ page: 1, status: "read", notes: "Fixture" }],
    game_actions: [
      item("game_actions", {
        id: "pickup",
        outcome: "Collect fuel from the ground and feed the hopper",
        manual_page: 1,
        priority: "must",
      }),
    ],
    meta_hypotheses: [true, false].map((selected, i) =>
      item("meta_hypotheses", { id: "s" + i, selected }),
    ),
    premise_challenge: "Consider denial",
    bottleneck_model: Object.fromEntries(
      Object.keys(DB.passFormat.properties.bottleneck_model.properties).map(
        (k) => [k, "Fixture"],
      ),
    ),
    architecture_options: options.slice(0, 2),
    selected_architecture: "A0",
  },
  checkpoint: {
    ...cp,
    alliance: alliance(options.slice(0, 2)),
    cases: options
      .slice(0, 2)
      .flatMap((o) =>
        ["left", "right"].map((sequence) => ({
          option_id: o.id,
          sequence,
          value: 1,
          seconds: 2,
          unit: "pt",
          basis: "fixture",
        })),
      ),
  },
};
// Mutate each declared nested field and repeat across increasing manual sizes.
// Fail fast on the browser side. Neither rejection nor parsing a valid reply
// should touch the saved run, its ticket or the approval ledger.
const before = JSON.stringify(j());
let rejected = 0;
for (const count of [1, 2, 8, 72, 240, 1000]) {
  const sample = structuredClone(manual);
  sample.ticket = j().ticket;
  sample.pass = 1;
  sample.result.manual_pages = Array.from({ length: count }, (_, i) => ({
    page: i + 1,
    status: "read",
    notes: "Synthetic page " + (i + 1),
  }));
  const rec = { ...stored(), result: { ...j(), page_count: count } };
  const valid = JSON.stringify(sample);
  const parsed = P.parseReply(valid, rec);
  assert.equal(parsed.result.manual_pages.length, count);
  const paths = [];
  for (const [key, field] of Object.entries(sample.result)) {
    paths.push([key]);
    if (Array.isArray(field) && field.length)
      for (const prop of Object.keys(field[0])) paths.push([key, 0, prop]);
    if (typeof field === "object" && !Array.isArray(field))
      for (const prop of Object.keys(field)) paths.push([key, prop]);
  }
  for (const path of paths)
    for (const bad of [null, {}, []]) {
      // An empty list is a legitimate schema value for some optional listings.
      const row = path.slice(0, -1).reduce((a, k) => a[k], sample.result),
        key = path.at(-1),
        previous = row[key];
      if (Array.isArray(previous) && Array.isArray(bad)) continue;
      row[key] = bad;
      assert.throws(
        () => P.parseReply(JSON.stringify(sample), rec),
        undefined,
        path.join("."),
      );
      row[key] = previous;
      rejected++;
    }
}
assert.equal(JSON.stringify(j()), before);
console.log(
  "Rejected",
  rejected,
  "malformed fields across six page ledgers up to 1,000 pages without changing the active checkpoint.",
);
for (const [modify, error] of [
  [(x) => (x.result.manual_pages[0].page = 2), /Missing or blank/],
  [(x) => x.result.manual_pages.push(x.result.manual_pages[0]), /duplicate/],
  [(x) => (x.result.game_actions[0].manual_page = "1"), /must be integer/],
  [(x) => delete x.result.game_actions[0].phase, /phase/],
  [(x) => (x.checkpoint.alliance.cases[0].rp = 999), /RP should/],
  [(x) => (x.checkpoint.choice = "A2"), /disagrees/],
  [(x) => (x.checkpoint.cases[0].seconds = 0), /times/],
  [(x) => (x.result.game_actions[0].manual_page = 2), /outside this manual/],
]) {
  const bad = structuredClone(manual);
  modify(bad);
  assert.match(await submit(bad), error);
  check(0, "handoff");
}
await submit(manual);
check(1, "decision");
assert.equal(P.progress(j()).step, 1);
await assert.rejects(
  decide({ values: { pickup: "omit" } }),
  /at least one must/,
);
await decide({ values: { pickup: "must" }, note: "Preserve throughput" });
check(1, "handoff");
const library = await packet();
assert.match(txt(library["START-HERE.txt"]), /SECRET-TEST-PIN/);
assert.match(txt(library["owner-review.json"]), /SECRET-TEST-REVIEW/);
assert.doesNotMatch(txt(library["START-HERE.txt"]), /SECRET-TEST-REVIEW/);
query("#pipe-query").value = "pickup";
P.inspectManual();
assert.match(query("#pipe-pages").innerHTML, /1 linked task/);
const rid = "2026-2910",
  sid = E.records.find((x) => x.robot === rid).id,
  rival = E.records.find((x) => x.robot === "2026-125").id;
const work = JSON.parse(txt(library["map/work-1.json"]));
const [row] = JSON.parse(txt(library["map/evidence-template.json"]));
assert.deepEqual(
  row.matrix.map((r) => r.id),
  ["bulk", "ground"],
);
assert.deepEqual(
  row.matrix.map((r) => r.id),
  work.matrix.map((r) => r.id),
);
assert.equal(work.task, "pickup");
assert.ok(work.leads.every((r) => library[r.packet]));
const observations = txt(library["map/observations.jsonl"])
  .split("\n")
  .map((r) => JSON.parse(r));
const quote = (id) =>
  observations
    .find((r) => r.id === id)
    .feature.split(/\s+/)
    .slice(0, 7)
    .join(" ");
const source = { robot_id: rid, source_id: sid };
const method = item("mechanism_choices", { ...source, task_id: "pickup" });
const analogy = item("analogy_checks", source);
const guide = JSON.parse(txt(library["map/architecture.json"]));
assert.equal(guide.pass, 2);
assert.ok(guide.walk.some((x) => x.id === "buffer"));
assert.ok(guide.candidates.some((x) => x.id === "bulk-drum"));
const catalog = new Map(
  txt(library["map/nodes.jsonl"])
    .split("\n")
    .map((s) => {
      const x = JSON.parse(s);
      return [x.id, x];
    }),
);
const lesson = "lesson/" + rid;
const consult = (decision, s) => ({
  decision,
  source_id: sid,
  lesson,
  observation: s.split(/\s+/).slice(0, 6).join(" "),
  effect: "Recheck the transfer path with a full hopper",
});
const architectures = options.map((o, i) => ({
  option_id: o.id,
  family: ["bulk-drum", "bulk-lanes", "relay-feed", "original"][i],
  rival: i ? "bulk-drum" : "bulk-lanes",
  legal: "pass",
  coverage: "pass",
  capacity: i === 3 ? "blocked" : "pass",
  constraint: o.family + " must fit under the bumper plane",
  tradeoff: "Additional controls may delay the first cycle",
  reopen: "Reopen if clearance fails under load",
  playoff_margin: null,
}));
const research = {
  packaging: options.map((o, i) => ({
    option_id: o.id,
    route: i ? "raised" : "low-direct",
    stowed_in: 12 + i,
    working_in: 16,
    release_in: 12,
    storage_center_in: 10,
    handoffs: 1,
    packaging: "Path over frame with battery below",
    cost: "More moving mass and cycle time",
    flip: "Switch after two dropped pieces",
  })),
  result: {
    ...result,
    selected_robots: [rid],
    source_ids: [sid],
    image_observations: [
      item("image_observations", {
        image_id: DB.robots.find((x) => x.id === rid).images[0].id,
      }),
    ],
    architecture_options: options,
    selected_architecture: "A0",
    mechanism_choices: [method],
    analogy_checks: [analogy],
    premise_challenge: "Recheck the pickup",
    comparison: options.map((o, i) =>
      item("comparison", {
        option_id: o.id,
        nominal: 10 - i,
        adverse: 8 - i,
        direction: "higher",
      }),
    ),
  },
  checkpoint: { ...cp, alliance: alliance(options), architectures },
  evidence_checks: [
    {
      tree: consult("buffer", catalog.get(lesson).detail),
      task_id: "pickup",
      source_id: sid,
      rival_id: rival,
      practice_id: work.practices[0].id,
      source_fact: quote(sid),
      rival_fact: quote(rival),
      matrix: row.matrix.map((r) => ({
        ...r,
        decision: "apply",
        reason:
          r.id === "bulk"
            ? "Avoid a single lane bottleneck at handoff"
            : "Measure ground clearance under bumper deflection",
      })),
      application: "Keep the full width through handoff",
      tradeoff: "Independent drives add wiring and mass",
      flip_test: "Switch if two of ten ground pickups fail",
    },
  ],
  concepts: options.map((o) => ({
    option: o.id,
    name: o.family,
    risk: "Stall",
    reason: "Test",
    frame: [27, 28, 4],
    motors: 9,
    dof: 1,
    path: [
      [0, 0, 0],
      [1, 0, 0],
    ],
    parts: [0, 1, 2].map((i) => ({
      name: "Part" + i,
      role: "intake",
      shape: "box",
      size: [1, 1, 1],
      start: [0, i, 0],
      end: [0, i, 0],
      a: 0,
      b: 0,
    })),
  })),
};
assert.ok(
  library["packaging.json"] && library["agent/robot_packets/2024-1746.json"],
);
for (const bad of [
  undefined,
  [],
  research.packaging.map((r) => ({ ...r, route: "raised" })),
  research.packaging.map((r) => ({ ...r, release_in: 30 })),
  research.packaging.map((r) => ({ ...r, option_id: "A0" })),
]) {
  const copy = { ...research, packaging: bad, ticket: j().ticket, pass: 2 };
  assert.throws(
    () => P.parseReply(JSON.stringify(copy), stored()),
    /Architecture review/,
  );
}
const parse = (change, legacy = false) => {
  const copy = structuredClone(research),
    rec = structuredClone(stored());
  if (legacy) {
    delete rec.brief.route_contract;
    delete rec.brief.tree_contract;
  }
  change(copy.evidence_checks[0]);
  return P.parseReply(
    JSON.stringify({ ...copy, ticket: j().ticket, pass: 2 }),
    rec,
  );
};
assert.doesNotThrow(() =>
  parse((c) => {
    delete c.matrix;
    delete c.source_fact;
  }, true),
);
for (const [change, why] of [
  [(c) => delete c.tree, /Knowledge tree/],
  [(c) => (c.tree.decision = "failure"), /Knowledge tree/],
  [(c) => (c.tree.lesson = "lesson/2026-125"), /Knowledge tree/],
  [
    (c) =>
      (c.tree.observation = "Unsupported feature from a different version"),
    /Knowledge tree/,
  ],
  [(c) => delete c.matrix, /matrix rule/],
  [(c) => c.matrix.reverse().pop(), /matrix rule/],
  [(c) => (c.matrix[0].decision = "checked"), /apply or reject/],
  [(c) => (c.matrix[1].reason = c.matrix[0].reason), /distinct/],
  [
    (c) => (c.source_fact = "a fictional mechanism without a matching source"),
    /source_fact/,
  ],
  [
    (c) =>
      (c.rival_id = E.records.find((x) => x.robot === rid && x.id !== sid).id),
    /another team/,
  ],
  [(c) => (c.practice_id = "BP-99999"), /suggested practice/],
  [(c) => (c.rival_id = null), /screened_id/],
]) {
  assert.throws(() => parse(change), why);
  check(1, "handoff");
}
assert.doesNotThrow(() =>
  parse((c) => {
    c.rival_id = null;
    c.screened_id = rival;
    c.gap = "No comparable piece geometry found, measure slip";
    delete c.rival_fact;
  }),
);
for (const change of [
  (p) => p.architectures.pop(),
  (p) => (p.architectures[0].legal = "blocked"),
  (p) => (p.architectures[0].rival = "fake"),
]) {
  const copy = structuredClone(research);
  change(copy.checkpoint);
  assert.throws(
    () =>
      P.parseReply(
        JSON.stringify({ ...copy, ticket: j().ticket, pass: 2 }),
        stored(),
      ),
    /Archetype selection/,
  );
  check(1, "handoff");
}
await submit(research);
check(2, "decision");
await assert.rejects(decide({ choice: "A3" }), /Blocked architecture/);
await decide({ choice: "A0", layout: j().concepts[0] });
check(2, "handoff");
await submit({ result: { questions: [queryRow] } });
check(2, "needs_input");
await decide({
  ...j().reopen,
  revise: "archetype",
  note: "Different roller test",
});
check(1, "handoff");
assert.equal(j().history.length, 1);
assert.ok(!j().concepts);
await submit(research);
check(2, "decision");
await decide({ choice: "A0" });
check(2, "handoff");
const integrated = await packet(),
  prior = JSON.parse(txt(integrated["map/work-1.json"]));
assert.equal(prior.retained.rival_id, rival);
assert.equal(
  JSON.parse(txt(integrated["map/architecture.json"])).comparison.options[3]
    .status,
  "blocked",
);
assert.equal(prior.retained.source_id, sid);
assert.deepEqual(prior.retained.matrix, research.evidence_checks[0].matrix);
assert.ok(prior.leads.every((r) => integrated[r.packet]));
assert.ok(!integrated["map/observations.jsonl"]);
console.log(
  "Verified checked baseline, priorities, evidence, four layouts, reopened architecture and replay.",
);
const parts = [
  "frame",
  "bumper",
  "drive",
  "power",
  "control",
  "structure",
  "intake",
  "structure",
].map((role, i) => ({
  id: "b" + i,
  label: role,
  role,
  shape: role === "intake" ? "roller" : "box",
  size: [40, 40, 40],
  center: [i * 50, 0, 100],
  angles: [0, 0, 0],
  kg: 1,
  tasks: i === 6 ? ["pickup"] : [],
}));
const master = {
  title: "Test model",
  datum: "fixture",
  dimension_basis: "mm",
  stow_note: "test",
  work_note: "test",
  architecture: "A0",
  parts,
  paths: [
    {
      label: "sample",
      points: [
        [1, 0, 100],
        [200, 0, 100],
      ],
    },
  ],
  interfaces: [
    {
      function: "align",
      ownership: "rail",
      risk: "wear",
      test: "inspect",
      bodies: ["b5", "b6"],
    },
  ],
  drives: [
    {
      function: "pickup",
      motor: "Kraken X60",
      packaging: "fixture",
      count: 1,
      bodies: ["b6"],
    },
    {
      function: "drive",
      motor: "Kraken X60",
      packaging: "fixture",
      count: 8,
      bodies: ["b2"],
    },
  ],
  poses: ["start", "acquire", "score", "recover"].map((kind) => ({
    name: kind,
    kind,
    base: kind === "start" ? "stowed" : "working",
    tasks: ["pickup"],
    purpose: "test",
    load: "1 kg",
    evidence: "fixture",
    unknown: "travel",
    next_test: "bench",
    checks: [{ rule: "target", source: "fixture", metric: "top", max_mm: 500 }],
  })),
};
const diagram = "\x60\x60\x60mermaid\nflowchart TD\n A --> B\n\x60\x60\x60";
const concept = {
  ...result,
  diagram_markdown: diagram,
  recommendation_markdown: "b6 pickup fixture only. ".repeat(26) + diagram,
};
const physical = {
  ...cp,
  qualification: { constraint: "time", impact: "1 point", fallback: "slow" },
};
const layout = {
  result: {
    ...concept,
    integration_checks: [item("integration_checks", {})],
    mechanism_choices: [method],
    analogy_checks: [analogy],
  },
  master,
  checkpoint: {
    ...physical,
    tree: consult("contact", catalog.get(lesson).limit),
    bodies: ["b6"],
  },
};
const impossible = structuredClone(layout);
impossible.master.poses[0].checks[0].max_mm = 5;
await submit(impossible);
check(3, "decision");
assert.equal(j().poses.status, "FAIL");
await assert.rejects(decide({}), /failed dimensions/);
await decide({ revise: "sketch", note: "Correct start height" });
check(2, "handoff");
await submit(layout);
check(3, "decision");
assert.equal(j().poses.status, "PARTIAL");
await decide({});
check(3, "handoff");
// Synthetic roller, same motor and reduction choices under two load conditions.
const studies = [12, 24].map((drag_N, i) => ({
  body: "b6",
  kind: "intake",
  counts: [1],
  motor: "Kraken X60",
  reductions: [2, 3],
  voltage: 12.5,
  resistance_ohm: 0.018,
  other_A: i ? 110 : 55,
  efficiency: 0.8,
  stator_A: 60,
  supply_A: 40,
  min_bus_V: 7.5,
  basis: "Synthetic roller fixture",
  travel_mm: 300,
  drive_m_s: 0.1,
  target_m_s: 0.8,
  drag_N,
}));
assert.equal(studies.length, 2);
const calc = {
  result: { ...result, findings: [] },
  studies,
  checkpoint: {
    ...physical,
    tree: consult("energy", catalog.get(sid).test),
    bounds: [{ body: "b6", value: 1, unit: "m/s", basis: "Fixture" }],
  },
};
const stall = structuredClone(calc);
stall.studies[0].drag_N = 9999;
await submit(stall);
check(4, "decision");
assert.ok(j().analysis.every((s) => !s.pick));
await assert.rejects(decide({ checks: [] }), /No passing variant/);
await decide({ revise: "engineering", note: "Revise load" });
check(3, "handoff");
await submit(calc);
check(4, "decision");
assert.ok(j().analysis.every((s) => s.pick));
await decide({
  checks: j().analysis.map((s) => ({ body: s.body, status: "local" })),
});
check(4, "handoff");
const release = {
  result: { ...concept, findings: [] },
  checkpoint: {
    ...physical,
    tree: consult("trial", catalog.get(sid).limit),
    checks: j().analysis.map((s, i) => ({
      study: i + 1,
      body: s.body,
      reduction: s.pick.reduction,
      motors: s.pick.motors,
      consequence: "Fixture",
    })),
  },
};
const issue = structuredClone(release);
issue.result.findings = [item("findings", { severity: "blocking" })];
assert.match(await submit(issue), /blocking findings/);
check(4, "handoff");
await submit(release);
check(5, "complete");
const files = fflate.unzipSync(stored().archive),
  outputs = fflate.unzipSync(files["design.zip"]);
for (const name of [
  "working.step",
  "stowed.step",
  "master.json",
  "analysis.json",
  "design-review.html",
  "decisions.json",
  "recommendation.md",
])
  assert.ok(outputs[name]?.length, name);
assert.match(txt(outputs["working.step"]), /ISO-10303-21/);
assert.equal(P.trace(j()).revisions.length, 3);
assert.match(P.panel(j()), /Earlier pass 4/);
P.report();
const exported = JSON.parse(
  saved.get("BEAN-" + originalId + "-decisions.json"),
);
assert.deepEqual(
  exported.task_links[0].evidence.matrix,
  research.evidence_checks[0].matrix,
);
assert.equal(exported.passes.length, 5);
assert.equal(exported.task_links[0].chosen[0].source_id, sid);
await P.backup();
const backup = saved.get("BEAN-" + originalId + ".bean");
assert.ok(backup?.length);
const corrupt = fflate.unzipSync(backup);
corrupt["manual.bin"][0] ^= 1;
await P.restore(new File([fflate.zipSync(corrupt)], "bad.bean"));
assert.match(warnings.at(-1), /mismatch/);
assert.equal(j().id, originalId);
const corruptedArchive = fflate.unzipSync(backup);
corruptedArchive["files.zip"][64] ^= 1;
await P.restore(new File([fflate.zipSync(corruptedArchive)], "corrupted.bean"));
assert.match(warnings.at(-1), /checksum mismatch/);
const legacy = fflate.unzipSync(backup);
legacy["run.json"] = new TextEncoder().encode(
  JSON.stringify({ result: j(), ext: "md", brief: stored().brief }),
);
await P.restore(new File([fflate.zipSync(legacy)], "legacy.bean"));
check(5, "complete");
await P.restore(new File([backup], "good.bean"));
check(5, "complete");
assert.equal((await P.list())[0].id, originalId);
console.log(
  "Verified geometry and engineering holds, two revisions, final critique, STEP, decision trace and backup restore.",
);
diskFull = true;
await P.start({ preventDefault() {} });
assert.equal((await P.list())[0].session, true);
diskFull = false;
await submit({ result: { questions: [queryRow] } });
check(0, "needs_input");
assert.equal((await P.list()).length, 2);
console.log(
  "Recovered a session-only run after simulated quota exhaustion.",
  calls,
  "kernel calls.",
);
