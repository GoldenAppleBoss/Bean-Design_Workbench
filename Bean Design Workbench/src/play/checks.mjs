import assert from "node:assert/strict";
import { Match, lineup, games, library } from "./engine.mjs";
import { inputs } from "./input.mjs";

// Without arguments run every game and seed. To reproduce a fixture, e.g.
// node checks.mjs reef --seed=1833
const args = process.argv.slice(2),
  selected = args.filter((v) => !v.startsWith("--seed="));
const keys = selected.length ? selected : Object.keys(games);
const requested = args.find((v) => v.startsWith("--seed="));
const seeds = requested
  ? [Number(requested.slice(7))]
  : [1833, 1834, 1835, 1836, 1837];
assert(
  seeds.every((n) => Number.isInteger(n) && n >= 1833 && n <= 1837),
  "Expected a fixture seed from 1833 to 1837",
);
const sum = (a, read = (n) => n) => a.reduce((total, v) => total + read(v), 0);

function inventoryCheck(m) {
  const { key, bots } = m;
  const held = (type) => sum(bots, (b) => (b.type === type ? b.load : 0));
  if (key === "beforecore")
    return () => assert.equal(m.inventory(), 60, "Seeds");
  if (key === "crystal")
    return () => {
      assert(m.goals.every((g) => g.stack.length <= 4));
      assert.equal(
        sum(m.mine.flat()) +
          m.pieces.length +
          held("crystal") +
          sum(m.goals, (g) => g.stack.length),
        112,
        "Crystals",
      );
    };
  if (key === "heist")
    return () => {
      for (const team of [0, 1])
        for (const kind of ["bubble", "panel"]) {
          // A CHOPSHOP panel rides separately until the last bubble leaves.
          // An uncaptured panel is still included in the carriage load.
          const count =
            m.stockpile[team][kind] +
            m.pieces.filter((p) => p.team === team && p.type === kind).length +
            sum(
              bots.filter((b) => b.team === team),
              (b) =>
                (b.type === kind ? b.load : 0) +
                (kind === "panel" && b.panelReserve ? 1 : 0),
            ) +
            m.flights.filter(
              (f) =>
                f.b.team === team &&
                f.type === kind &&
                (kind !== "panel" || f.captured),
            ).length;
          assert.equal(
            count,
            kind === "panel" ? 12 : 30,
            kind + " inventory, alliance " + team,
          );
        }
    };
  if (key === "rebuilt") {
    assert.equal(m.pieces.length, 408);
    const initial = 408 + 48 + sum(bots, (b) => Math.min(8, b.m.cap));
    return () =>
      assert.equal(
        sum(m.supply) +
          m.pieces.length +
          held("fuel") +
          m.flights.length +
          m.hubQueue.length,
        initial,
        "Fuel",
      );
  }
  assert.equal(key, "reef");
  // Track only verified out-of-bounds retirements. A shot can clear the
  // rail above the net. A missed shot on the carpet stays in the count.
  const outside = { algae: 0, coral: 0 },
    remove = m.physics.remove.bind(m.physics);
  m.physics.remove = (p) => {
    if (
      p.id != null &&
      p.body &&
      (Math.abs(p.x) > m.g.x || Math.abs(p.y) > m.g.y || p.z < 0)
    )
      outside[p.type]++;
    return remove(p);
  };
  const inPlay = (type) =>
    held(type) +
    m.pieces.filter((p) => p.type === type).length +
    m.flights.filter((f) => f.type === type).length +
    outside[type];
  return () => {
    assert.equal(
      inPlay("algae") + m.netBalls.length + sum(bots, (b) => b.processed || 0),
      18,
      "Algae",
    );
    // A supported L1 tube also remains in the rigid-body piece list.
    assert.equal(
      inPlay("coral") +
        sum(m.supply) +
        m.placed.filter((f) => !f.liveTube).length,
      126,
      "Coral",
    );
  };
}

function scores(m) {
  for (const t of [0, 1]) {
    const team = m.bots.filter((b) => b.team === t);
    // The receiving Classifier gets the point on an opposing delivery.
    // No receiving robot earns it, and the delivering side records Coop.
    const received =
      m.key === "crystal"
        ? m.coop[1 - t]
        : m.key === "rebuilt"
          ? m.goals[t].received || 0
          : 0;
    assert.equal(
      m.points[t],
      sum(team, (b) => b.earned) + received,
      "Alliance " + t + " points",
    );
    const fouls = m.penalties.filter((f) => f.credit === t);
    assert(fouls.every((f) => f.team === 1 - t));
    assert.equal(
      m.foulPoints[t],
      sum(fouls, (f) => f.points),
    );
    const protectedEnd = sum(
      team,
      (b) =>
        Math.max(
          b.end,
          ...fouls.filter((f) => f.victim === b.i).map((f) => f.endFloor || 0),
        ) - b.end,
    );
    assert.equal(m.protectedPoints[t], protectedEnd);
    const control =
      m.key === "heist"
        ? sum(m.goals, (g) => {
            const own = t ? -g.own : g.own;
            return own >= 4 ? 25 : own >= 2 ? 10 : 0;
          })
        : 0;
    assert.equal(
      m.total(t),
      m.points[t] + control + m.foulPoints[t] + protectedEnd,
    );
    if (m.key === "rebuilt")
      assert.equal(
        m.goals[t].scored,
        sum(team, (b) => b.fuelPoints || 0) + received,
      );
    if (m.key === "beforecore")
      assert.equal(m.bank[t], m.deposits[t] - m.returns[t]);
  }
}

function run(key, seed) {
  const j = seed - 1833,
    available = Object.values(library).filter((m) => m.game === key);
  let slots = lineup(key);
  if (j > 0)
    slots = slots.map((b, i) => ({
      id: available[(6 * j + i) % available.length].id,
      level: (j + i) % 4,
    }));
  const m = new Match(key, slots, seed);
  try {
    assert.equal(m.bots.length, 6);
    assert.deepEqual(m.auton.errors, []);
    const inventory = inventoryCheck(m);
    inventory();
    while (!m.done) {
      m.step();
      assert(m.ticks <= (m.g.time + 6) * 60, "Match failed to finish");
      if (!m.done && m.ticks % 60) continue;
      for (const b of m.bots) {
        assert(Number.isFinite(b.a + b.vx + b.vy + b.x + b.y));
        assert(Math.abs(b.x) <= m.g.x && Math.abs(b.y) <= m.g.y);
        assert(b.load >= 0 && b.load <= b.m.cap);
        if (["bubble", "fuel", "algae"].includes(b.type))
          assert.equal(b.load, b.cargo.length);
      }
      inventory();
      assert(m.t < m.g.time + 3);
      assert(m.goals.every((g) => !g.own || Math.abs(g.own) <= 4));
    }
    scores(m);
    assert(m.total(0) > 0 && m.total(1) > 0);
    return {
      points: m.points,
      totals: [m.total(0), m.total(1)],
      auto: m.auto,
      end: m.bots.map((b) => b.end),
      events: m.events,
      penalties: m.penalties,
    };
  } finally {
    m.dispose();
  }
}

function controls(key) {
  const pad = (...buttons) =>
    inputs(key, new Set(), {
      buttons: Array.from({ length: 17 }, (_, i) => ({
        value: buttons.includes(i) ? 1 : 0,
      })),
      axes: [0.85, -1, -0.9, 0],
    });
  assert(pad(6).intake && !pad(6).score);
  assert(pad(7).score && !pad(7).intake);
  assert(pad(key === "reef" || key === "crystal" ? 10 : 3).climb);
  assert(pad(8).pause && pad(9).reset && pad(12).full);
  assert(pad().turn > 0 && pad().x > 0 && pad().y > 0);
  if (key === "reef") {
    assert.equal(pad(3).set, 4);
    assert.equal(pad(5).pole, 1);
  } else if (key === "crystal") {
    assert.deepEqual(
      [1, 2, 3, 0].map((i) => pad(i).set),
      [1, 2, 3, 4],
    );
    assert(
      pad(4).eject &&
        pad(5).special &&
        !pad(1).hood &&
        !pad(3).climb &&
        pad(15).traverse &&
        pad(14).summit,
    );
  } else assert(pad(4).eject && pad(5).special && pad(1).hood);
  for (let i = 0; i < 6; i++) {
    const m = new Match(key),
      b = m.bots[i];
    try {
      m.ticks = m.g.auto * 60;
      const u = { score: true };
      if (key === "crystal") {
        // RT aligns only within 1.55 m. Start each station at a different
        // upper pole on its own Cave with its preload still held.
        const target = m.goals.find(
          (g) => g.team === b.team && g.id === 11 - (i % 3),
        );
        const { x, y, a } = target.dock;
        Object.assign(b, { x, y, a });
        u.set = target.level;
        b.body.setTranslation({ x, y, z: 0.134 }, true);
        b.body.setRotation(
          { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) },
          true,
        );
      }
      if (key === "rebuilt") {
        b.x = b.s * 5.3;
        b.y = 1.66;
        b.body.setTranslation({ x: b.x, y: b.y, z: 0.134 }, true);
      }
      for (let j = 0; j < 360; j++) m.step(i, u);
      assert(
        b.live && b.tries > 0,
        key + " slot " + i + " could not attempt a score",
      );
      if (key === "crystal") assert.equal(b.hits, 1);
      m.step(-1);
      assert(!b.live);
    } finally {
      m.dispose();
    }
  }
}

let count = 0,
  repeats = 0;
for (const key of keys) {
  assert(Object.hasOwn(games, key), "Unknown game " + key);
  for (const seed of seeds) {
    const result = run(key, seed);
    count++;
    if (seed === 1833) {
      assert.deepEqual(run(key, seed), result);
      repeats++;
    }
    console.log(
      key,
      seed,
      result.totals,
      "autos",
      result.auto,
      "end",
      result.end,
    );
  }
  controls(key);
}
console.log(
  "Passed",
  count,
  "AI runs,",
  repeats,
  "deterministic repeats,",
  6 * keys.length,
  "live takeovers and simulated controller presets.",
);
