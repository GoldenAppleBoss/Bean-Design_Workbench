// End-to-end checks against the same built worker and compressed reference data used by the site.
import fs from "node:fs";
import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";
import { createRequire } from "node:module";
const read = (n) => fs.readFileSync("src/" + n, "utf8"),
  assets = JSON.parse(read("assets.json"));
const fflate = createRequire(import.meta.url)("./dist/" + assets.fflate);
const DB = JSON.parse(gunzipSync(fs.readFileSync("dist/" + assets.database)));
const code = [
  "design-review.js",
  "stream.js",
  "studio.js",
  "matrix.js",
  "library.js",
  "precedents.js",
  "evidence.js",
  "study-model.js",
  "study-store.js",
]
  .map((n) => read(n).split("WB.brief.studio_mode=")[0])
  .join("\n;\n");
let uid = 1;
const boot = Function(
  "DB",
  "BEAN_GUIDE",
  "IMAGE_BY_ID",
  "reviewId",
  "localStorage",
  "window",
  "document",
  "toast",
  "state",
  "cancelAnimationFrame",
  "$",
  "tab",
  code + "\n;return {Studio,StudyModel,StudyStore,flowPlan}",
);
const noop = () => {};
const {
  Studio: S,
  StudyModel: M,
  StudyStore: T,
  flowPlan,
} = boot(
  DB,
  read("FRC_BEST_PRACTICES.md"),
  Object.fromEntries(DB.robots.flatMap((r) => r.images.map((i) => [i.id, i]))),
  () => String(uid++),
  { getItem: () => null, setItem: noop },
  { addEventListener: noop },
  { addEventListener: noop },
  (msg) => {
    throw Error(msg);
  },
  { tab: "process" },
  noop,
  noop,
  noop,
);
// Exercise the startup transaction beyond the 60-row history limit.
{
  const rows = Array.from({ length: 96 }, (_, id) => ({
    id,
    version: M.version,
    concept: { heist: id === 87 },
    type: id === 1 ? "match" : "fit",
    rows: [{}],
    date: id,
  }));
  const removed = [];
  const db = {
    transaction(store, mode) {
      assert.equal(store, "studies");
      const tx = {
        objectStore: () => ({
          openCursor: () => cursor,
          index: () => ({ openCursor: () => cursor }),
        }),
      };
      const cursor = {};
      let i = 0;
      function step() {
        while (removed.includes(i)) i++;
        const value = rows[i++];
        cursor.result = value
          ? {
              value,
              continue: () => queueMicrotask(step),
              delete() {
                assert.equal(mode, "readwrite");
                removed.push(value.id);
              },
            }
          : null;
        cursor.onsuccess();
        if (!value) tx.oncomplete?.();
      }
      queueMicrotask(step);
      return tx;
    },
  };
  const store = Function(
    "indexedDB",
    "Studio",
    "StudyModel",
    read("study-store.js") + ";return StudyStore",
  )(
    {
      open() {
        const r = { result: db };
        queueMicrotask(() => r.onsuccess());
        return r;
      },
    },
    S,
    M,
  );
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(removed, [1, 87]);
  assert.equal(await store.save(rows[87]), false);
  const page = await store.history();
  assert.equal(page.rows.length, 60);
  assert.equal(page.offline, false);
  assert.ok(page.rows.every((x) => !removed.includes(x.id)));
}
const worker = fs
  .readdirSync("dist")
  .find((f) => f.match(/^experiments-[a-f0-9]+\.js$/));
assert(worker && fs.readFileSync("dist/index.html", "utf8").includes(worker));
const responses = [],
  self = { postMessage: (r) => responses.push(structuredClone(r)) };
Function("self", fs.readFileSync("dist/" + worker, "utf8"))(self);
const defaults = M.defaults(),
  pilot = S.preset(3),
  dumper = S.preset(0);
assert.equal(M.kind(dumper), "burst");
assert.equal(M.kind({ ...dumper, delta: { example: [0, 0, 1] } }), "fit");
assert.equal(M.kind({ ...dumper, q: { ...dumper.q, burst: 0 } }), "fit");
const branch = structuredClone(pilot),
  custom = { ...defaults, reach: 7, depth: 3, tolerance: 0.5 };
M.setInputs(branch, custom);
assert.deepEqual(M.settingsFor(branch), custom);
assert.deepEqual(branch.checkLimits, [48, 7]);
branch.checkLimits = [23.4, null];
assert.deepEqual(M.settingsFor(branch), {
  ...custom,
  height: 23.4,
  reach: defaults.reach,
});
assert.equal(
  M.settingsFor({ ...branch, studySettings: { depth: 77, tolerance: 0 } })
    .depth,
  1,
);
assert.deepEqual(M.settingsFor(pilot), defaults);
const m = M.motion(pilot, defaults);
assert.equal(m.samples.length, 55);
assert(m.checks[1].pct > 61 && m.checks[1].pct < 61.2);
assert(m.checks[1].value > 8.29 && m.samples.at(-1).reach < 5.06);
assert(M.motion(pilot, { ...defaults, reach: 7 }).hold);
assert.equal(
  M.signature(pilot, defaults),
  M.signature(structuredClone(pilot), defaults),
);
assert.notEqual(
  M.signature(pilot, defaults),
  M.signature(pilot, { ...defaults, height: 47 }),
);
for (const k in defaults)
  for (const v of [NaN, Infinity, -1, 9999, null, "8"])
    assert.throws(() => M.validate({ ...defaults, [k]: v }));
for (const [k, v] of [
  ["depth", 1.5],
  ["window", 1.85],
])
  assert.throws(() => M.validate({ ...defaults, [k]: v }));
const send = (data) => {
  responses.length = 0;
  self.onmessage({ data: structuredClone(data) });
  return responses.at(-1);
};
assert(send({ settings: defaults, type: "invalid", cases: [] }).error);
function run(c, v = defaults) {
  const orig = JSON.stringify(c),
    type = M.kind(c),
    cases = M.casesFor(c, v),
    motion = M.motion(c, v),
    goal = M.target(c, v);
  const { done, error } = send({
    type,
    settings: v,
    cases,
    motion,
    assembly: type === "burst" ? DB.designExample.master : null,
    q: c.q,
  });
  assert(!error, error);
  assert(done);
  const p = responses.slice(0, -1).map((r) => r.progress.percent);
  assert.equal(p.at(-1), 100);
  assert(p.length <= 101 && p.every((n, i) => i === 0 || n > p[i - 1]));
  assert.equal(done.rows.length, cases.length);
  assert.equal(
    done.total,
    done.rows.reduce((n, r) => n + r.count, 0),
  );
  assert.equal(orig, JSON.stringify(c));
  const s = {
    date: Date.now(),
    concept: c,
    settings: v,
    motion,
    type,
    goal,
    id: String(uid++),
    version: M.version,
    method: M.method(type, v),
    evidence: M.evidence(c),
    ...done,
    outcome: M.conclude(type, done.rows, motion),
  };
  assert(s.evidence.items.length > 0);
  assert(M.conclude(type, done.rows, motion, 1).hold);
  const files = fflate.unzipSync(fflate.zipSync(T.packet(s))),
    text = (k) => new TextDecoder().decode(files[k]);
  assert.deepEqual(
    JSON.parse(text("study.json")),
    JSON.parse(JSON.stringify(s)),
  );
  assert.equal(
    text("trials.csv").split("\r\n").length,
    s.observations.length + 1,
  );
  assert.equal(text("motion.csv").split("\r\n").length, 56);
  assert.equal(
    text("parts-inches.csv").split("\r\n").length,
    s.motion.parts + 1,
  );
  assert(text("study.md").includes(s.outcome.assessment));
  assert.equal(
    S.validate(JSON.parse(text("concept-board.json")).list[0]).id,
    c.id,
  );
  if (s.sensitivity) {
    const { center, data, low, high } = s.sensitivity;
    assert(low <= center && center <= high);
    assert.equal(data[center].x, v.window);
    assert.equal(text("sensitivity.csv").split("\r\n").length, data.length + 1);
    s.rows.forEach((r, i) => {
      assert(Math.abs(r.score - data[center].scores[i]) < 0.00051);
      if (type === "burst")
        assert(data.slice(1).every((p, j) => p.scores[i] >= data[j].scores[i]));
    });
    if (v.depth === 3)
      console.log(
        type,
        "saved leader stable on",
        data[low].x,
        "to",
        data[high].x,
        s.sensitivity.suffix,
        "last",
        data.at(-1),
      );
  }
  return s;
}
const fit = run(pilot);
assert.equal(fit.total, 165);
assert(!fit.outcome.hold);
const tight = run(pilot, { ...defaults, reach: 8.5 });
assert(!tight.motion.hold && tight.outcome.hold);
assert(
  T.csv([{ n: "=2+1", k: "  @test", v: -3 }]).includes(
    '"\'=2+1","\'  @test","-3"',
  ),
);
assert.equal(await T.save(fit), false);
assert.equal((await T.history()).rows[0].id, fit.id);
for (const compression of [0, 1, 2, 3, 4]) {
  const q = { ...dumper.q, compression, assist: +!!compression };
  const a = flowPlan(DB.designExample.master, q),
    b = flowPlan(DB.designExample.master, q, false);
  assert.deepEqual(a.schedule.when, b.schedule.when);
  assert.equal(b.schedule.frames.length, 0);
  assert.equal(a.rate, b.rate);
  assert.deepEqual(
    a.shots.map((x) => [x.at, x.land, x.hit]),
    b.shots.map((x) => [x.at, x.land, x.hit]),
  );
}
const full = { ...defaults, depth: 3 };
const burst = run(dumper, full);
assert.equal(burst.total, 300);
for (const row of burst.rows) {
  assert(row.score >= 0 && row.score <= 56);
  assert.equal(row.score, Math.min(...row.groups.map((x) => x.entries)));
  for (const g of row.groups) {
    const obs = burst.observations.filter(
      (x) => x.case === row.name && x.condition === g.condition,
    );
    assert.equal(obs.length, 20);
    assert.equal(new Set(obs.map((x) => x.seed)).size, 20);
    assert.equal(
      g.entries,
      obs.reduce((total, x) => total + x.entries, 0) / 20,
    );
  }
}
const quick = run(dumper);
assert.deepEqual(
  quick.observations,
  burst.observations.filter((x) => x.seed < dumper.q.seed + 3),
);
console.log(
  "Studies passed | 55 poses | guardrails, legacy layouts, session fallback and ZIP round trips",
);
for (const r of [fit, burst])
  console.log(
    r.type,
    r.total,
    r.rows.map((x) => [x.name, +x.score.toFixed(3)]),
    r.outcome.assessment,
  );

const examples = [burst, fit].map((s) => ({
  ...s,
  id: "example-" + s.type,
  concept: { ...s.concept, id: "example-" + s.type },
}));
const fn = "src/study-examples.json";
if (process.argv.includes("--save"))
  fs.writeFileSync(fn, JSON.stringify(examples) + "\n");
else {
  const ground = JSON.parse(fs.readFileSync(fn, "utf8"));
  assert.equal(ground.length, examples.length);
  for (const [i, r] of examples.entries()) {
    const expected = ground[i];
    assert.equal(
      JSON.stringify({ ...r, date: expected.date }) ===
        JSON.stringify(expected),
      true,
      "Worked " +
        r.type +
        " study has changed. Inspect the differences before regenerating the study examples.",
    );
  }
  console.log("Worked studies reproduce the live worker results.");
}
