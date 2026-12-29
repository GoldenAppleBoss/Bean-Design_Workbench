import fs from "node:fs";
import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";
const read = (s) => fs.readFileSync("src/" + s + ".js", "utf8");
const ev = read("evidence"),
  C = Function(
    "BEAN_GUIDE",
    "DB",
    read("matrix") + ";" + ev + ";return Captain",
  )(
    fs.readFileSync("src/FRC_BEST_PRACTICES.md", "utf8"),
    JSON.parse(
      gunzipSync(
        fs.readFileSync(
          "dist/" +
            JSON.parse(fs.readFileSync("src/assets.json", "utf8")).database,
        ),
      ),
    ),
  );
let mock = {};
const S = Function(
  "$",
  "const SQUAD_STUDY=" +
    fs.readFileSync("src/squad-study.json", "utf8") +
    ";" +
    read("heist") +
    read("squad") +
    ";return Squad",
)((key) => (mock[key] ??= { isConnected: true, innerHTML: "" }));
const q = S.defaults;
for (let role = 0; role < 3; role++) {
  const inputs = {
    ...q,
    cycle: q.cycle.map((x, i) => (i === role ? 13.7 : x)),
  };
  const pace = S.sprint(q, 5, [13.7], role)[0];
  assert.deepEqual(pace.selected, S.batch(inputs, role, 5));
  assert.deepEqual(pace.weak, S.batch(inputs, role, 5, "weak"));
  assert.deepEqual(pace.solo, S.batch(inputs, role, 5, "solo"));
}
assert.equal(S.score(S.rp(3, 8, 5, 60, 2)), 6);
assert.equal(S.score(S.rp(2, 7, 4, 59, 0)), 1);
assert.equal(S.score(S.rp(1, 0, 5, 50, -1)), 1);
assert.equal(S.score(S.rp(1, 8, 0, 50, -1)), 1);
assert.deepEqual(S.trial(q, 0, 13), S.trial(q, 0, 13));
for (let i = 0; i < 300; i++) {
  const v = {
    ...q,
    order: i % 4,
    policy: Math.floor(i / 4) % 4,
    access: [6, 12, 20][i % 3],
    panels: i % 2 ? 12 : 6,
    ally: i % 4,
    enemy: S.classes(S.presets[i % 10]),
    partners: S.classes(S.presets[(i + 1) % 10].slice(0, 2)),
    end: i % 5,
    opEnd: (i + 3) % 5,
    allyEnd: (i + 2) % 5,
    delay: i % 24,
    accuracy: i % 2 ? 54 : 96,
  };
  const mode = ["normal", "solo", "weak", "absent"][Math.floor(i / 3) % 4],
    r = S.trial(v, i % 3, i, mode, true);
  for (const [side, a] of r.stock.entries()) {
    for (const p of ["P", "B"]) {
      assert.equal(a[p], (p === "P" ? 7 : 15) - a.used[p] + a.returned[p]);
      assert.ok(a[p] >= 0 && a["min" + p] >= 0);
    }
    assert.ok(a.floor >= 0 && a.floor <= 15);
    assert.equal(
      r.bots.filter((b) => b.side === side).reduce((s, b) => s + b.bank, 0),
      r.teams[side].bank,
    );
    assert.ok(r.teams[side].total >= 0 && r.teams[side].total <= 6);
  }
  assert.equal(r.bots.length, 6);
  assert.ok(r.m.level.every((n) => Number.isInteger(n) && Math.abs(n) <= 4));
  let last = -1;
  for (const e of r.log) {
    const b = r.bots[e.id];
    assert.ok(b.active && e.t <= b.deadline + 0.0001 && e.t >= last - 1e-7);
    assert.ok(e.d < (e.p === "P" ? v.panels : v.access));
    assert.ok(e.p === "P" ? b.c !== 1 : b.c !== 2);
    if (e.t < 15) assert.ok(b.exit);
    last = e.t;
  }
  if (mode === "solo") {
    assert.equal(r.teams[0].rp.exit, 0);
    assert.equal(r.teams[0].rp.tower, 0);
  }
  if (mode === "absent") assert.equal(r.bots[0].attempts, 0);
}
for (const [partner2, park, tower] of [
  [2, 100, 60],
  [0, 100, 55],
  [2, 0, 50],
]) {
  const a = S.trial({ ...q, climb: 100, end: 4, partner2, park }, 0, 5)
    .teams[0];
  assert.equal(a.tower, tower);
  assert.equal(a.rp.tower, +(tower === 60));
}
const table = S.sweep(q, 6);
assert.equal(table.matrix.length, 10);
assert.equal(
  new Set(table.matrix.map((x) => Array.from(x.comp).sort().join(""))).size,
  10,
);
assert.match(S.panel(), /Opponent 3/);
await S.refresh();
assert.match(mock["#sq-out"].innerHTML, /Ownership RP/);
assert.match(mock["#sq-replay"].innerHTML, /Rival 3/);
assert.match(mock["#sq-grid"].innerHTML, /Worst RP/);
assert.match(mock["#sq-end"].innerHTML, /High climb/);
const rows = JSON.parse(fs.readFileSync("src/squad-study.json", "utf8"));
assert.deepEqual(
  rows.map((r) => r.seconds),
  [12, 12, 12],
);
for (const [share, mode] of [
  [100, "weak"],
  [0, "normal"],
]) {
  S.blend(share);
  const winner = rows.reduce((best, r) =>
    best[mode].rp >= r[mode].rp ? best : r,
  );
  const name = ["Gadgeteer", "Mystic", "Commander"][winner.role];
  assert.ok(
    mock["#sq-blend"].innerHTML.includes(
      name + " · " + winner.seconds + " s</b> leads",
    ),
  );
}
await S.cross();
assert.match(mock["#sq-cross"].innerHTML, /All pairs/);
const ids = ["mixed", "single"];
const alliance = {
  rule: "T01 p23",
  win: 3,
  loss: 0,
  tie: 1,
  size: 3,
  capacity: "two paths",
  decision: "select if under 11s",
  endgame: "5s park",
  bonuses: [{ id: "tower", points: 1, solo: false, requires: "60" }],
  cases: [],
};
for (const id of ids)
  for (const t of ["normal", "weak", "offline", "counter"]) {
    alliance.cases.push({
      option_id: id,
      case: t,
      partners:
        t === "offline"
          ? ["M offline", "C offline"]
          : t === "weak"
            ? ["M weak", "C weak"]
            : ["M", "C"],
      rivals: t === "counter" ? ["C", "M", "M"] : ["G", "M", "C"],
      score: [80, 70],
      awards: [],
      rp: 3,
      without: { score: [0, 75], rp: 0, awards: [] },
      basis: "8 visits under 12 s",
    });
  }
const reply = {
  result: { architecture_options: ids.map((id) => ({ id })) },
  checkpoint: { alliance },
};
for (const stage of [0, 1]) C.validate({ stage }, reply);
assert.match(C.audit(reply.checkpoint, String), /8 matched/);
assert.match(C.profile({ build_profile: "2025" }), /2025/);
assert.doesNotMatch(
  C.prompt(0, { owner_concept: "canary" }),
  /canary|Gadgeteer|BBBP|Hero Heist/,
);
for (const change of [
  (a) => a.cases.pop(),
  (a) => (a.cases[0].rp = 4),
  (a) => a.cases[4].rivals.pop(),
  (a) => (a.cases[1].partners = ["M", "C"]),
  (a) => (a.cases[5].without.score = [4, 60]),
  (a) => (a.cases[2].awards = ["tower"]),
  (a) => (a.cases[1].rivals = ["a", "b", "c"]),
  (a) => (a.cases[7].case = "normal"),
]) {
  const invalid = structuredClone(reply);
  change(invalid.checkpoint.alliance);
  assert.throws(() => C.validate({ stage: 0 }, invalid), /Captaincy/);
}
for (let stage = 2; stage < 5; stage++) {
  assert.throws(() => C.validate({ stage }, reply));
  C.validate(
    { stage },
    {
      checkpoint: {
        qualification: {
          constraint: "supply",
          impact: "costs 3 s",
          fallback: "direct feed",
        },
      },
    },
  );
  C.validate({ stage }, { result: { questions: [{}] } });
}
console.log(
  "Passed six-robot ledger, field access, seed replay, inventory, all 60 lineups, bonus dependencies, and captaincy gates 1–5.",
);
