// Browser-independent stress and deterministic recovery tests for both simulators.
import fs from "node:fs";
import assert from "node:assert/strict";
const read = (f) => fs.readFileSync("src/" + f, "utf8");
const nodes = {};
const $ = (key) => (nodes[key] ??= { isConnected: true, innerHTML: "" });
const frames = new Map();
let frame = 0,
  report;
const { H, S } = Function(
  "$",
  "downloadBlob",
  "requestAnimationFrame",
  "cancelAnimationFrame",
  "const SQUAD_STUDY=" +
    read("squad-study.json") +
    ";" +
    read("heist.js") +
    read("squad.js") +
    ";return {H:Heist,S:Squad}",
)(
  $,
  (s) => (report = JSON.parse(s)),
  (callback) => {
    frames.set(++frame, callback);
    return frame;
  },
  (i) => frames.delete(i),
);
const q = S.defaults;
// All of these used to accept invalid inputs, a negative cycle could even
// push earlier events forever. Do not rely on min/max HTML attributes.
for (const bad of [
  { g: 0 },
  { m: -1 },
  { opponent: 3 },
  { delay: NaN },
  { bubble: 102 },
  { order: 7 },
  { climb: Infinity },
]) {
  assert.throws(() => H.run({ ...H.base, ...bad }, 5), RangeError);
}
for (const bad of [
  { cycle: [0, 1, 2] },
  { cycle: [10, 10] },
  { partners: [-1, 0] },
  { end: 5 },
  { accuracy: 105 },
  { delay: -1 },
  { traffic: null },
  { field: 1 },
  { enemy: [1, 2, 3] },
]) {
  assert.throws(() => S.trial({ ...q, ...bad }, 0, 4), RangeError);
}
for (const invalid of [0, -1, 0.5, NaN, Infinity]) {
  assert.throws(() => H.sample(H.base, invalid), RangeError);
  assert.throws(() => S.batch(q, 0, invalid), RangeError);
}
let rng = 1833;
const int = (k) => {
  rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
  return Math.floor((k * rng) / 4294967296);
};
const tri = (n) => Array.from({ length: n }, () => int(3));
const n = 2500;
let checked = 0,
  missed = 0,
  withheld = 0,
  auto = 0;
for (let i = 0; i < n; i++) {
  const v = {
    partners: tri(2),
    enemy: tri(3),
    ally: int(4),
    partner2: int(5) - 1,
    foe: int(4),
    auto: int(3),
    cycle: tri(3).map(() => 9 + int(211) / 10),
    accuracy: i % 7 === 0 ? 0 : i % 7 === 1 ? 100 : int(101),
    delay: i % 2 ? int(81) / 2 : 0,
    traffic: int(33) / 4,
    end: int(5),
    opEnd: int(5),
    allyEnd: int(5),
    end2: int(6) - 1,
    park: int(101),
    climb: int(101),
    penalty: int(51) / 10,
    policy: int(4),
    panels: int(2) ? 6 : 12,
    access: [6, 12, 20][int(3)],
    order: int(4),
    field: !!int(2),
    queue: !!int(2),
  };
  const mode = ["normal", "solo", "weak", "absent"][i % 4],
    role = int(3);
  const r = S.trial(v, role, i, mode, true),
    ledger = H.fresh(20),
    tries = Array(6).fill(0);
  let time = 0;
  for (const e of r.log) {
    const robot = r.bots[e.id],
      side = +(e.id >= 3);
    assert.ok(e.t >= time && e.t <= robot.deadline + 1e-6);
    time = e.t;
    assert.equal(e.auto, e.t <= 15);
    assert.ok(
      robot.active && e.d >= 0 && e.d < (e.p === "P" ? v.panels : v.access),
    );
    assert.ok(!e.skip || (!e.hit && e.p === "P"));
    if (e.hit) H.play(ledger, side, e.d, e.p, e.auto);
    assert.equal(e.level, ledger.level[e.d]);
    assert.equal(e.score[0], H.total(ledger, 0));
    assert.equal(e.score[1], H.total(ledger, 1));
    tries[e.id]++;
    checked++;
    missed += +(!e.hit && !e.skip);
    withheld += +e.skip;
    auto += +e.auto;
  }
  assert.deepEqual(ledger, r.m);
  assert.deepEqual(
    tries,
    r.bots.map((b) => b.attempts),
  );
  for (const side of [0, 1]) {
    const a = r.stock[side],
      team = r.teams[side];
    assert.equal(team.points, H.total(ledger, side) + team.tower);
    assert.ok(
      team.total >= 0 && team.total <= 6 && a.floor >= 0 && a.floor <= 15,
    );
    for (const [p, initial] of [
      ["P", 7],
      ["B", 15],
    ]) {
      assert.equal(a[p], initial - a.used[p] + a.returned[p]);
      assert.equal(
        a.returned[p],
        r.log.filter(
          (e) =>
            e.hit &&
            e.p === p &&
            +(e.id >= 3) === side &&
            e.t + v.delay <= 135.000001,
        ).length,
      );
    }
  }
  assert.ok(r.bots.every((b) => b.wait >= 0 && b.wait <= b.deadline + 1e-6));
  const end = S.scene(r, r.log.length + 1);
  assert.deepEqual(end.board, r.m.level);
  assert.deepEqual(
    end.score,
    r.teams.map((t) => t.points),
  );
  const duel = {
    ...H.base,
    g: v.cycle[0],
    m: v.cycle[1],
    c: v.cycle[2],
    bubble: v.accuracy,
    panel: int(101),
    counter: int(2),
    delay: v.traffic,
    wait: v.delay,
    opponent: 1 + int(2),
    order: v.order,
  };
  const rr = H.run(duel, i);
  assert.ok(rr.stalled.every((t) => t >= 0 && t <= 100.25));
  assert.ok(
    rr.log.every((e, k) => e.t <= 100.000001 && (!k || e.t >= rr.log[k - 1].t)),
  );
  assert.deepEqual(H.sample(duel, 1).one, H.run(duel, 0));
}
console.log(
  "Verified",
  n,
  "random 3v3 and",
  n,
  "random 1v1 schedules.",
  checked,
  "attempts,",
  missed,
  "misses,",
  withheld,
  "withheld,",
  auto,
  "auto.",
);
const a = S.scenario(q, 24);
for (const [i, r] of a.rows.entries()) {
  const paired = r.paired[i];
  assert.equal(paired.lo, 0);
  assert.equal(paired.hi, 0);
  assert.equal(paired.equal, 1);
  assert.equal(r.paired[3].delta, r.added);
  assert.equal(
    r.selected.spread.histogram.reduce((a, b) => a + b),
    24,
  );
  for (const p of r.paired) assert.ok(p.lo <= p.delta && p.delta <= p.hi);
  assert.ok(r.selected.spread.p90 >= r.selected.spread.p10);
}
assert.throws(() => S.contrast(a.rows[0].selected, { runs: [] }));
const v = S.challenges(q);
assert.equal(v.length, 8);
for (const test of v)
  assert.deepEqual(S.pressure(test, a, 1), S.pressure(test, a, 1));
const first = S.refresh(),
  second = S.refresh();
await Promise.all([first, second]);
assert.equal(S.snapshot().seeds, 128);
S.jump(127);
S.scrub(0);
assert.match($("#sq-score").textContent, /BEAN 0/);
S.scrub(1);
assert.match($("#sq-current").textContent, /Auto/);
S.scrub(10000);
assert.match($("#sq-current").textContent, /Final/);
await S.stress();
assert.match($("#sq-pressure").innerHTML, /Combined delays/);
S.report();
assert.equal(report.sensitivity.length, 8);
const restored = S.decode(report);
assert.equal(restored.seed, 127);
assert.deepEqual(restored.parameters, q);
assert.deepEqual(
  S.trial(restored.parameters, restored.focus, restored.seed, "normal", true)
    .log,
  report.replay.events,
);
assert.throws(() => S.decode({ ...report, version: 0 }));
assert.throws(() => S.decode({ ...report, tracked: "Other" }));
assert.throws(() => S.decode({ ...report, replay: { seed: 128 } }));
assert.throws(() => S.decode({ ...report, parameters: { ...q, order: -1 } }));
assert.equal(
  S.decode({ ...report, version: 1, parameters: { ...q, other: "untrusted" } })
    .parameters.other,
  undefined,
);
assert.ok(JSON.stringify(report, null, 2).length < 2 * 1024 * 1024);
H.change("g", 12.5, " s");
H.change("g", 13.1, " s");
for (let i = 0; i < 30 && frames.size; i++) {
  const [n, cb] = frames.entries().next().value;
  frames.delete(n);
  cb();
}
assert.equal(frames.size, 0);
assert.match($("#hh-orders").innerHTML, /PBBB/);
assert.match($("#hh-sweep").innerHTML, /13\.1 s/);
console.log(
  "Verified intervals, stress matrix, superseded analyses, scrubber, report recovery, and async 1v1 sweeps.",
);
