import assert from "node:assert/strict";
import { season, norms, mean } from "./season.mjs";
const pooled = (a, key) => mean(a.map(key));
const compare = (a, b) => Math.abs(a - b);
const opts = { first: 2, second: 5, rounds: 12, skill: 0.75, seed: 1833 };
const events = ["reef", "rebuilt"].flatMap(norms);
assert.equal(events.flatMap((e) => e.quals).length, 1548);
for (const game of ["reef", "rebuilt"]) {
  const c = { ...opts, game, design: game === "reef" ? "manta" : "dumper" };
  const hist = norms(game);
  // Withhold whole matches, keeping alliances together. Event-level EPA and
  // attendance are retained. This checks sampling, not a future-season forecast.
  const originals = hist.map((e) => e.quals);
  for (const holdout of [false, true]) {
    if (holdout)
      hist.forEach(
        (e, i) =>
          (e.quals = originals[i].filter(
            (q, j) => Math.floor(j / 2) % 5 !== 0,
          )),
      );
    const series = Array.from({ length: 11 }, (_, i) =>
      season({ ...c, seed: c.seed + i }),
    );
    const errors = hist.map((e, i) => {
      // Compare the district baseline without the experimental design.
      const observations = originals[i].filter(
        (q, j) =>
          (game !== "rebuilt" || !q.at(-1)) &&
          (!holdout || Math.floor(j / 2) % 5 === 0),
      );
      const model = series.flatMap((s) =>
        s.events[i].matches
          .filter((m) => !m.pair)
          .flatMap((m) => m.sides.filter((a) => !a.design)),
      );
      for (const a of model) {
        assert.equal(a.pts.reduce((a, b) => a + b, 0) + a.foul, a.score);
        assert(a.auto >= 0 && a.score >= a.auto && a.score >= a.end);
        if (game === "rebuilt") assert.equal(a.score, a.fuel + a.end + a.foul);
        else assert(a.levels.slice(1).every((x) => x >= 0 && x <= 12));
      }
      const actual = pooled(observations, (x) => x[1]),
        projected = pooled(model, (a) => a.score);
      const rp = pooled(
        observations,
        (x) => x[6] + [1, 2, 4].filter((b) => x[5] & b).length,
      );
      const sim = pooled(model, (x) => x.rp);
      if (!holdout)
        console.log(
          e.event,
          actual.toFixed(2),
          projected.toFixed(2),
          rp.toFixed(3),
          sim.toFixed(3),
        );
      return [compare(actual, projected), compare(rp, sim)];
    });
    console.log(
      game,
      holdout ? "20% withheld" : "all",
      "event MAE",
      pooled(errors, (x) => x[0]).toFixed(3),
      pooled(errors, (x) => x[1]).toFixed(3),
    );
    if (!holdout) {
      assert(pooled(errors, (x) => x[0]) < 5);
      assert(pooled(errors, (x) => x[1]) < 0.1);
    }
    hist.forEach((e, i) => (e.quals = originals[i]));
  }
  for (let first = 1; first < 5; first++)
    for (let second = first + 1; second <= 5; second++) {
      const rounds = [6, 8, 10, 12][(first + second) % 4];
      const s = season({ ...c, first, second, rounds });
      assert.deepEqual(s.teams[0].weeks, [first, second]);
      for (const e of s.events) {
        assert.equal(e.entrants.length, hist[e.w - 1].sample.length);
        const matches = e.matches.filter((m) => !m.pair);
        assert.equal(
          matches.length,
          Math.ceil((e.entrants.length * rounds) / 6),
        );
        assert(matches.every((m) => new Set(m.nums).size === 6));
        for (const r of e.ranks) {
          const games = matches.filter((m) => m.nums.includes(r.n));
          assert.equal(r.won + r.lost + r.tied, rounds);
          if (games.length > rounds) assert(games[2].surrogates.includes(r.n));
        }
      }
    }
}
