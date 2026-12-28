// Offline contract and handoff tests. No network requests or live document access.
import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";
import { createRequire } from "node:module";
const read = (n) => fs.readFileSync("src/" + n, "utf8"),
  assets = JSON.parse(read("assets.json"));
const fflate = createRequire(import.meta.url)("./dist/" + assets.fflate);
const DB = JSON.parse(gunzipSync(fs.readFileSync("dist/" + assets.database)));
const text = (x) => new TextDecoder().decode(x),
  clone = (x) => JSON.parse(JSON.stringify(x));
const engine = read("design-review.js"),
  source = read("studio.js"),
  reader = read("reader-core.js");
const objects = new Map(),
  elements = {},
  el = (id) =>
    (elements[id] ??= {
      isConnected: true,
      showModal() {
        this.open = true;
      },
      close() {
        this.open = false;
      },
    });
const storage = {
  getItem: (k) => objects.get(k) ?? null,
  setItem: (k, v) => objects.set(k, v),
  removeItem: (k) => objects.delete(k),
};
let id = 0,
  save,
  fields;
const ctx = {
  DB,
  BEAN_GUIDE: read("FRC_BEST_PRACTICES.md"),
  beanFiles: assets,
  IMAGE_ASSETS: DB.hostImages,
  IMAGE_BY_ID: Object.fromEntries(
    DB.robots.flatMap((r) => r.images.map((x) => [x.id, x])),
  ),
  Uint8Array,
  TextEncoder,
  TextDecoder,
  URL,
  fflate,
  console,
  document: { querySelector: el, addEventListener() {} },
  localStorage: storage,
  reviewId: () => "concept-" + ++id,
  Desk: { decision: (c) => c.risk },
  downloadBlob: (b, n) => {
    save = { b, n };
  },
  toast: () => {},
  FormData: class {
    *[Symbol.iterator]() {
      yield* Object.entries(fields);
    }
  },
  hostRead: async (url) => new Uint8Array(fs.readFileSync("dist/" + url)),
};
const src = [
  reader.match(/^const \$=.+$/m)[0],
  read("stream.js"),
  engine.slice(
    engine.indexOf("function feedMotor"),
    engine.indexOf("function flowPanel"),
  ),
  source.split("WB.brief.studio_mode=")[0],
  read("host.js").slice(read("host.js").indexOf("async function packetPhotos")),
  "const BEAN_MAP=" +
    JSON.stringify(read("AGENT_MAP.md")) +
    ";" +
    read("matrix.js") +
    read("library.js") +
    read("precedents.js") +
    read("evidence.js"),
  read("plan.js"),
  read("heist.js"),
  read("native.js"),
].join("\n");
const { N, S, H, E } = vm.runInNewContext(
  src + "\n;({N:Native,S:Studio,H:Heist,E:Evidence})",
  ctx,
);
const board = S.board(),
  c = board.list[board.i],
  p = N.plan(c),
  anchor = p.rows[0];
const example =
  "https://cad.onshape.com/documents/" +
  "a".repeat(24) +
  "/v/" +
  "b".repeat(24) +
  "/e/" +
  "c".repeat(24);
const workspace = example.replace("/v/", "/w/");
assert.equal(p.rows.length, DB.designExample.master.parts.length);
assert.equal(p.revision, N.revision(clone(c)));
assert.equal(
  N.address(example + "?configuration=x%3By&secret=test#abc").url,
  example + "?configuration=x%3By",
);
assert.equal(N.address(workspace).versioned, false);
assert.equal(N.address(example).versioned, true);
for (const u of [
  "",
  "javascript:alert(1)",
  example.replace("https:", "http:"),
  example.replace("cad.", "www.test."),
  example.replace("onshape.com", "onshape.com.example"),
  example.replace("cad.", "user@cad."),
  example.slice(0, -1),
  example.replace("/e/", "/t/"),
  example.replace("/v/", "/m/"),
  example + "/extra",
]) {
  assert.throws(() => N.address(u));
}
assert.equal(
  p.rows.find((x) => x.id === "hopper_panel").pose_hint.stroke_in,
  12,
);
assert.equal(p.rows.find((x) => x.id === "pickup").pose_hint.kind, "revolute");
assert.equal(p.rows.find((x) => x.id === "battery").pose_hint.kind, "fixed");
const panelGroup = p.motion_groups.find((g) =>
  g.envelopes.includes("hopper_panel"),
);
assert.ok(panelGroup.envelopes.includes("front_rail"));
assert.equal(panelGroup.travel, "12 in");
assert.equal(panelGroup.kind, "slider");
assert.ok(!panelGroup.envelopes.includes("pickup"));
assert.equal(
  new Set(p.motion_groups.flatMap((g) => g.envelopes)).size,
  p.rows.filter((r) => r.motion_group).length,
);
const layouts = [...board.list, S.preset(5), { ...clone(c), revision: "E" }];
let total = 0;
for (const concept of layouts) {
  const model = N.plan(concept),
    parts = S.output(concept);
  assert.equal(model.rows.length, parts.length);
  assert.equal(model.revision, N.revision(concept));
  assert.match(N.panel(concept), /Assembly return/);
  const data = N.csv(model);
  assert.equal(data.split("\r\n").length, parts.length + 1);
  for (const [i, r] of model.rows.entries()) {
    assert.equal(r.id, parts[i].id);
    assert.equal(r.poses.length, r.pose_hint.kind === "fixed" ? 1 : 9);
    for (const [pose, center] of [
      [r.poses[0], parts[i].start],
      [r.poses.at(-1), parts[i].end],
    ]) {
      assert.ok(pose.xyz.every((v, k) => Math.abs(v - center[k]) < 0.001));
    }
  }
  total += parts.length;
}
console.log(
  "Native CAD plans",
  layouts.length,
  "layouts,",
  total,
  "envelopes, 9 poses each.",
);
const report = {
  ...N.template(p),
  reviewer: "Fixture only",
  assembly_url: example,
  changes: "Fixture",
  single_native_assembly: true,
  ground: "A",
  instances: [
    {
      id: "A",
      block: "Reference fixture",
      configuration: "A",
      envelopes: [anchor.id],
    },
    {
      id: "B",
      block: "Mechanism fixture",
      configuration: "B",
      envelopes: p.rows.slice(1).map((r) => r.id),
    },
  ],
  mates: [
    {
      name: "Joint 1",
      from: "A",
      to: "B",
      type: "Revolute",
      connector_a: "Frame",
      connector_b: "Pivot",
    },
  ],
};
const status = (r, concept = c) => N.inspect(r, p, concept);
assert.equal(status(report).state, "hold");
for (const item of report.checks)
  Object.assign(item, { status: "pass", evidence: "Fixture evidence only" });
assert.equal(status(report).state, "recorded");
const rejected = [
  (r) => (r.format = "other"),
  (r) => (r.concept_id += "b"),
  (r) => (r.revision += "b"),
  (r) => (r.single_native_assembly = false),
  (r) => (r.assembly_url = "bad"),
  (r) => (r.reviewer = " "),
  (r) => (r.ground = "no"),
  (r) => (r.instances = []),
  (r) => r.instances.push(r.instances[0]),
  (r) => (r.instances[1].configuration = ""),
  (r) => r.instances[1].envelopes.push("unknown"),
  (r) => r.instances[1].envelopes.push(anchor.id),
  (r) => (r.mates = []),
  (r) => r.mates.push(r.mates[0]),
  (r) => (r.mates[0].from = "other"),
  (r) => (r.mates[0].to = "A"),
  (r) => (r.mates[0].connector_a = ""),
  (r) => r.checks.pop(),
  (r) => (r.checks[0] = r.checks[1]),
  (r) => (r.checks[1].status = "ok"),
  (r) => (r.checks[1].evidence = ""),
  (r) => (r.open_items = null),
];
for (const op of rejected) {
  const r = clone(report);
  op(r);
  assert.throws(() => status(r));
}
const holds = [
  (r) => (r.assembly_url = workspace),
  (r) => r.instances[1].envelopes.pop(),
  (r) =>
    r.instances.push({
      id: "C",
      block: "Fixture",
      configuration: "C",
      envelopes: [],
    }),
  (r) => (r.checks[0].status = "fail"),
  (r) => (r.checks[2].status = "n/a"),
  (r) => (r.checks[9].status = "n/a"),
  (r) => r.open_items.push("Inspect"),
];
for (const op of holds) {
  const r = clone(report);
  op(r);
  assert.equal(status(r).state, "hold");
}
assert.equal(
  status(report, {
    ...c,
    reviewItems: [{ priority: "Blocker", status: "Open" }],
  }).state,
  "hold",
);
const testFile = (r) => {
  const raw = JSON.stringify(r);
  return { files: [{ size: raw.length, text: async () => raw }] };
};
N.panel(c);
assert.equal(N.status(c).state, "pending");
const inputLink = { value: example, defaultValue: "" },
  message = {};
const linkForm = {
  elements: { assembly: inputLink },
  querySelector: () => message,
};
const requestForm = el("#nc-brief");
requestForm.elements = {
  request: { value: "Test" },
  job: { selectedIndex: 0 },
  target: { value: "", closest: () => ({}) },
};
el("#nc-workspace").querySelector = () => message;
N.linkWorkspace(linkForm);
assert.equal(N.workspace(c), "");
assert.match(message.textContent, /editable/);
inputLink.value = workspace;
N.linkWorkspace(linkForm);
assert.equal(N.workspace(c), workspace);
assert.equal(requestForm.elements.target.value, workspace);
assert.equal(N.status(c).state, "pending");
N.linkWorkspace(linkForm, true);
assert.equal(N.workspace(c), workspace);
assert.match(message.textContent, /changed elsewhere/);
inputLink.defaultValue = workspace;
N.linkWorkspace(linkForm, true);
assert.equal(N.workspace(c), "");
N.update(requestForm);
assert.equal(requestForm.elements.target.disabled, true);
requestForm.elements.job.selectedIndex = 1;
N.update(requestForm);
assert.equal(requestForm.elements.target.required, true);
await N.read(testFile(report));
assert.equal(el("#nc-preview").open, true);
assert.equal(N.status(c).state, "pending");
N.accept();
assert.equal(N.status(c).state, "recorded");
assert.equal(N.status({ ...c, frame: [21, 21, 4] }).state, "stale");
assert.equal(N.status({ ...c, id: "another" }).state, "pending");
assert.equal(N.status({ ...c, q: { ...c.q, hood: 3 } }).state, "stale");
assert.equal(N.status({ ...c, delta: { pickup: [1, 0, 0] } }).state, "stale");
assert.equal(N.status({ ...c, omit: ["pickup"] }).state, "stale");
assert.equal(
  N.status({ ...c, reviewItems: [{ priority: "Blocker", status: "Open" }] })
    .state,
  "hold",
);
assert.equal(N.status({ ...c, name: "New title" }).state, "recorded");
await N.read(testFile(report));
const storageKey = "bean.onshape.1." + c.id,
  old = objects.get(storageKey);
objects.set(
  storageKey,
  JSON.stringify({ ...report, changes: "Newer version" }),
);
N.accept();
assert.match(el("#nc-errors").textContent, /another tab/);
assert.equal(N.status(c).report.changes, "Newer version");
objects.set(storageKey, old);
N.panel(c);
await N.read(testFile({ ...report, concept_id: "different" }));
assert.match(el("#nc-errors").textContent, /another concept/);
await N.read({ files: [{ size: 5, text: async () => "{" }] });
assert.match(el("#nc-errors").textContent, /readable JSON/);
await N.read({ files: [{ size: 3 * 1024 * 1024 }] });
assert.match(el("#nc-errors").textContent, /2 MiB/);
const unsafe = "<img src=x onerror=alert(1)>";
await N.read(
  testFile({
    ...report,
    reviewer: unsafe,
    changes: unsafe,
    open_items: [unsafe],
  }),
);
assert.ok(!el("#nc-summary").innerHTML.includes(unsafe));
assert.match(el("#nc-summary").innerHTML, /&lt;img/);
assert.equal(N.status(c).state, "recorded");
const draft = S.preset(1);
draft.parts[0].name = "  =FORMULA()";
assert.match(N.csv(N.plan(draft)), /"'  =FORMULA/);
const before = el("#nc-errors").textContent;
let resolve;
const deferred = new Promise((r) => (resolve = r));
const running = N.read({ files: [{ size: 5, text: () => deferred }] });
N.panel(draft);
elements["#nc-errors"] = { isConnected: true, textContent: before };
resolve("{}");
await running;
assert.equal(el("#nc-errors").textContent, before);
console.log(
  rejected.length,
  "return rejections,",
  holds.length,
  "holds, stale revision, user preview, oversized, malformed and interrupted imports verified.",
);
const box = {};
const form = { querySelector: () => box };
fields = {
  job: "Revise an existing assembly",
  target: example,
  request: "Check the intake with current rules.",
};
await E.cad(form);
assert.equal(save, undefined);
assert.match(box.textContent, /editable/);
fields.target = workspace;
await E.cad(form);
assert.ok(save, box.textContent);
const zip = fflate.unzipSync(save.b);
for (const path of [
  "START-HERE.txt",
  "request.txt",
  "concept.json",
  "research/START.json",
  "review.txt",
  "onshape/README.txt",
  "onshape/assembly-plan.json",
  "onshape/envelopes.csv",
  "onshape/return-template.json",
])
  assert.ok(zip[path], path);
assert.equal(text(zip["request.txt"]), fields.request);
assert.match(text(zip["START-HERE.txt"]), /onshape\/README/);
const actual = JSON.parse(text(zip["onshape/assembly-plan.json"]));
assert.equal(actual.revision, p.revision);
assert.equal(actual.target_workspace, workspace);
assert.equal(
  JSON.parse(text(zip["onshape/return-template.json"])).revision,
  p.revision,
);
assert.equal(text(zip["onshape/envelopes.csv"]), N.csv(p));
console.log(
  "Verified the full handoff ZIP, revision target and return template against the active board.",
);
