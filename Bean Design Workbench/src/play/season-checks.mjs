import assert from "node:assert/strict";
import { season, physical, ranking, norms } from "./season.mjs";
import { library, Match } from "./engine.mjs";
const c = {
  game: "rebuilt",
  design: "dumper",
  first: 2,
  second: 5,
  seed: 1833,
  rounds: 12,
  skill: 0.75,
};
assert.equal(
  ["rebuilt", "reef"].flatMap(norms).flatMap((x) => x.sample).length,
  387,
);
const before = season(c);
const after = season({ ...c, design: "darwin" });
for (const [i, e] of before.events.entries()) {
  assert.equal(e.entrants.length, norms(c.game)[i].sample.length);
  assert.equal(new Set(e.alliances.flat()).size, 24);
  assert(e.matches.at(-1).pair.includes(e.champion));
  const quals = e.matches.filter((x) => !x.pair);
  for (const f of e.matches) assert.equal(new Set(f.nums).size, 6);
  for (const n of e.entrants)
    assert.equal(quals.filter((f) => f.nums.includes(n)).length, 12);
  if (i < 5)
    assert.deepEqual(
      quals.map((f) => f.nums),
      after.events[i].matches.filter((f) => !f.pair).map((f) => f.nums),
    );
  assert(
    e.ranks.every((r) => r.avg <= 6 && r.avg >= 0 && Number.isFinite(r.epa)),
  );
}
assert.deepEqual(before.teams[0].weeks, [2, 5]);
const a = {
  levels: [5, 5, 5, 0],
  processor: 2,
  left: 3,
  autoCoral: 1,
  end: 14,
  score: 100,
  fuel: 360,
};
assert.equal(ranking("reef", 2, a, { processor: 2, score: 0 }).rp, 6);
assert.equal(ranking("reef", 2, a, { processor: 1, score: 0 }).rp, 5);
assert.equal(ranking("rebuilt", 2, { ...a, end: 50 }, a).rp, 4);
for (const [game, design] of [
  ["beforecore", "biobean"],
  ["heist", "summit"],
  ["reef", "manta"],
  ["rebuilt", "dumper"],
]) {
  const cfg = { ...c, game, design };
  const s = season(cfg),
    f = s.events[1].matches.find((f) => f.nums.includes(1833));
  assert(f.slots.some((o) => o.id === design));
  const result = physical(f);
  assert(
    result.every(
      (t) => t.pts.length === 3 && t.score >= 0 && Number.isFinite(t.auto),
    ),
  );
  const again = season(cfg, { [f.key]: result }).events[1].matches.find(
    (m) => m.key === f.key,
  );
  assert(again.physics && again.sides[0].score === result[0].score);
  console.log(
    game,
    f.label,
    f.nums.join("/"),
    again.sides.map((a) => a.score + " pts / " + a.rp + " RP"),
  );
}
