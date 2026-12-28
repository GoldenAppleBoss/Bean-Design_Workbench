import assert from "node:assert/strict";
import { season, physical, norms, spec } from "./season.mjs";
import { library, Match } from "./engine.mjs";
import { fuelRun } from "./design-season.mjs";
const cfg = {
  game: "rebuilt",
  first: 2,
  second: 5,
  seed: 1833,
  skill: 0.75,
  rounds: 12,
  design: "dumper",
};
const rosters = {
  "2026gagwi": [
    8100, 1833, 8815, 6340, 5074, 1261, 6705, 4189, 10482, 2415, 6910, 7538,
    9522, 3318, 1648, 1795, 4701, 9561, 9057, 5293, 5109, 8865, 1771, 4509,
    3091, 1683, 5651, 11174, 4468, 8577,
  ],
  "2026gagai": [
    8761, 5293, 6340, 6705, 5651, 3815, 2415, 1683, 9522, 4189, 9086, 11174,
    1746, 6712, 10482, 9582, 3318, 1414, 5219, 8815, 8865, 1795, 3344, 9561,
    8080, 4509, 8577, 8849, 4459, 1833,
  ],
};
const s = season(cfg),
  alt = season({ ...cfg, design: "kit26" });
const teams = new Map(s.teams.map((t) => [t.num, t]));
for (const [i, e] of s.events.slice(0, 5).entries()) {
  const ref = norms("rebuilt")[i];
  assert.deepEqual(
    new Set(e.entrants),
    new Set(rosters[ref.event] || ref.numbers),
  );
  for (const n of e.entrants) {
    const t = teams.get(n);
    if (n !== 1833) {
      assert.equal(library[t.id].group, "Filler robots");
      assert.equal(
        t.profile[i].epa,
        Math.max(0, ref.sample[ref.numbers.indexOf(n)][0]),
      );
    }
  }
  for (const m of e.matches) {
    const seat = m.nums.indexOf(1833);
    if (seat < 0) continue;
    assert.equal(m.slots[seat].id, "dumper");
    assert.equal(m.slots[seat].driver.telePoints, undefined);
    const a = m.sides[Math.floor(seat / 3)];
    assert.equal(a.pts[seat % 3], a.design.points);
    assert.equal(
      a.design.fuel,
      a.design.bursts.reduce((v, b) => v + b.made, 0),
    );
    assert(
      a.design.bursts.every(
        (b) => b.count <= library.dumper.cap && b.count >= b.made,
      ),
    );
    assert.equal(a.design.end, 0);
  }
}
const m = library.dumper;
assert.equal(m.cap, 52);
assert.equal(m.rate, 13.73);
for (const x of [
  { ...m, rate: 4 },
  { ...m, cap: 18 },
]) {
  assert(
    fuelRun(m, 0.75, 2, () => 0.5).fuel > fuelRun(x, 0.75, 2, () => 0.5).fuel,
  );
}
assert(s.teams[0].played[0].epa > alt.teams[0].played[0].epa);
for (const w of [2, 5]) {
  const e = s.events[w - 1],
    ranked = e.entrants
      .filter((n) => n !== 1833)
      .sort(
        (a, b) =>
          teams.get(b).profile[w - 1].epa - teams.get(a).profile[w - 1].epa,
      );
  const nums = [1833, ...ranked.slice(-2), ...ranked.slice(0, 3)];
  console.log(
    "Week",
    w,
    nums,
    e.ranks.find((t) => t.n === 1833).won,
    "qualification wins",
  );
  if (process.argv.includes("--solo")) {
    const f = spec(cfg, teams, w, "Solo", nums);
    const m = new Match(f.game, f.slots, f.seed, [], f.selection);
    try {
      // Two stationary partners, usual collision geometry and no inputs.
      const drive = m.drive.bind(m);
      m.drive = (b, u) => {
        if (b.i !== 1 && b.i !== 2) return drive(b, u);
        b.requestX = b.requestY = b.requestYaw = 0;
        b.action = "Stationary";
      };
      while (!m.done && m.ticks < 11000) m.step();
      assert(m.done);
      assert.equal(m.bots[1].earned + m.bots[2].earned, 0);
      console.log(
        "Solo",
        w,
        "1833",
        m.bots[0].earned,
        "opponents",
        m.total(1),
        "fouls",
        m.foulPoints,
      );
    } finally {
      m.dispose();
    }
  }
  if (process.argv.includes("--physics")) {
    const hard = spec(cfg, teams, w, "Stress", nums);
    const sample = e.matches.find((m) => !m.pair && m.nums.includes(1833));
    for (const f of [hard, sample]) {
      const a = physical(f),
        j = f.nums.indexOf(1833);
      console.log(
        w,
        f.label,
        f.nums,
        "1833",
        a[Math.floor(j / 3)].pts[j % 3],
        "red/blue",
        a.map((t) => t.score),
      );
      assert(a.every((t) => t.pts.every(Number.isFinite)));
    }
  }
}
