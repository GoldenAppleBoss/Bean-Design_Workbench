import assert from "node:assert/strict";
import { Match } from "./engine.mjs";
import { officiate, judgeRelease } from "./referee.mjs";
import { judgeTroughs } from "./reef-play.mjs";
import { ranking } from "./season.mjs";
import { reefWaypoint } from "./defense.mjs";

const at = (b, x, y) =>
  Object.assign(b, { x, y, a: 0, vx: 0, vy: 0, barriers: [] });
function scenario(key, fn, start = 37) {
  const m = new Match(key);
  try {
    for (const b of m.bots) at(b, b.s * 6.25, 1.2 * b.lane);
    m.t = start;
    m.ticks = (start + (start > 15 ? 3 : 0)) * 60;
    fn(m, ...m.bots);
    for (const team of [0, 1])
      assert.equal(
        m.foulPoints[team],
        m.penalties
          .filter((p) => p.credit === team)
          .reduce((s, p) => s + p.points, 0),
      );
  } finally {
    m.dispose();
  }
}
function frames(m, n = 1, contacts = []) {
  for (let i = 0; i < n; i++) {
    m.ticks++;
    m.t += 1 / 60;
    officiate(m, contacts);
  }
}
const count = (m, rule) => m.penalties.filter((p) => p.rule === rule).length;

scenario("reef", (m, a, b, c) => {
  at(b, 2, 0);
  frames(m);
  // Bumpers must be completely over the far edge of the Barge Zone.
  at(a, 0.5842 + a.hx - 0.002, 2.4);
  frames(m, 4);
  assert.equal(m.penalties.length, 0);
  a.x += 0.004;
  frames(m, 180);
  assert.equal(m.foulPoints[1], 2);
  assert.equal(m.penalties[0].i, a.i);
  frames(m);
  assert.equal(m.foulPoints[1], 8);
  b.x = -4;
  frames(m, 181);
  assert.equal(count(m, "G421"), 2);
  assert.equal(reefWaypoint(m, c, { x: 2, y: -3 }).x < 0, true);
});
scenario(
  "reef",
  (m, b, c, d, v) => {
    // An autonomous opposing cage contact never grants the teleop RP.
    at(b, 0, v.dock.cy);
    frames(m, 20);
    assert.equal(count(m, "G405"), 1);
    assert.equal(count(m, "G418"), 0);
    at(b, 2, 0);
    at(v, 2.9, 0);
    frames(m, 10, [{ b, v, nx: 1, ny: 0 }]);
    assert.equal(count(m, "G403"), 1);
  },
  1,
);
scenario(
  "reef",
  (m, b, c, d, v) => {
    // A contact in the Barge Zone is independent of the last-20-second
    // contact protection on the cage. A stationary pair counts once each.
    at(v, 0.55, v.dock.cy);
    at(b, 1.45, v.y);
    v.hang = { contact: true };
    const pair = [{ b, v, nx: -1, ny: 0 }];
    frames(m, 10, pair);
    assert.deepEqual(
      m.penalties.map((p) => p.rule),
      ["G427"],
    );
    frames(m, 30, pair);
    assert.deepEqual(
      m.penalties.map((p) => p.rule),
      ["G427", "G428"],
    );
    frames(m, 5);
    at(b, 0.03, v.dock.cy);
    frames(m, 20);
    assert.equal(count(m, "G418"), 1);
    assert.equal(m.foulPoints[1], 18);
  },
  129.6,
);
scenario("reef", (m, b, c, d, v) => {
  // In the 2056 pull the outer end of the cage rises above the eye.
  // Only a tall robot on the side it swings toward should touch it.
  v.dock.seat = 2;
  const yaw = (24 * Math.PI) / 180;
  v.hang = { contact: true, tilt: (124 * Math.PI) / 180, yaw };
  at(b, -v.s * 0.82, v.dock.cy - v.s * 0.45);
  b.elevator = 0.49;
  b.top = 0.83;
  frames(m, 3);
  assert.equal(count(m, "G418"), 0, "beneath the raised plate");
  b.top = 1.25;
  v.hang.yaw = -yaw;
  frames(m, 3);
  assert.equal(count(m, "G418"), 0, "twisted away from the mast");
  v.hang.yaw = yaw;
  frames(m, 12);
  assert.equal(count(m, "G418"), 1, "turned plate touches the mast once");
});
scenario("reef", (m, b, c, d, v) => {
  at(b, -2.2, 3.4);
  frames(m, 60);
  assert.equal(count(m, "G426"), 0);
  at(c, -3.2, 3.4);
  frames(m, 44);
  assert.equal(count(m, "G426"), 0);
  frames(m, 181);
  assert.equal(count(m, "G426"), 2);
  assert.deepEqual(m.penalties[0].members, [b.i, c.i]);
  c.x = -5;
  frames(m, 200);
  assert.equal(count(m, "G426"), 2);
  // A loose piece can transmit contact for G427, but G403 requires control.
  at(v, 5.42, 0);
  frames(m, 2, [{ b, v, nx: 0, ny: 0, indirect: true }]);
  assert.equal(count(m, "G427"), 1);
});
scenario("reef", (m, b, c, d, v) => {
  const f = { b: v, value: 2 };
  const p = {
    type: "coral",
    pending: f,
    body: { numColliders: () => 0 },
    team: v.team,
    z: 0.42,
    counted: true,
    opponentTouch: { bot: b, tick: m.ticks },
    dislodged: 8,
  };
  m.pieces = [p];
  m.placed = [f];
  v.hits = 1;
  m.points[1] = 2;
  judgeTroughs(m.physics);
  assert.equal(count(m, "G410"), 1);
  assert.equal(m.points[1], 0);
  assert.equal(m.total(1), 6);
  judgeRelease(m, { type: "coral", b });
  assert.equal(count(m, "G412"), 1);
  at(b, -5.62, 0);
  judgeRelease(m, { type: "coral", b });
  assert.equal(count(m, "G412"), 1);
});
scenario("reef", (m, b, c, d, v) => {
  // One of each type is allowed. A passing deflection is not possession.
  const stuck = {
    x: b.x,
    y: b.y,
    z: 0.15,
    vx: 0,
    vy: 0,
    vz: 0,
    body: {},
    type: "algae",
  };
  m.pieces = [stuck];
  frames(m, 42);
  assert.equal(count(m, "G409"), 0);
  m.pieces.push({ ...stuck, type: "coral" });
  frames(m, 29);
  assert.equal(count(m, "G409"), 0);
  frames(m, 20);
  assert.equal(count(m, "G409"), 1);
  // One wide footprint at a seam may overlap two cage projections.
  at(b, 0.02, -1.59775);
  b.hy = 0.57;
  frames(m, 7);
  assert.equal(count(m, "G418"), 1);
});
scenario(
  "reef",
  (m, b, c, d, v) => {
    // Both protected robots can draw a zone call on the same hit. There
    // is no hardware contact at the seam when both clear the cage row.
    at(b, -0.16, 0.43);
    at(v, -0.16, -0.43);
    frames(m, 5, [{ b, v, nx: 0, ny: -1 }]);
    assert.deepEqual(m.foulPoints, [6, 6]);
    assert.equal(count(m, "G427"), 2);
    assert.equal(count(m, "G418"), 0);
  },
  132,
);
scenario(
  "heist",
  (m, b, c, d, v) => {
    at(b, 0, 0);
    judgeRelease(m, { type: "bubble", b });
    at(b, 6, -1.6);
    judgeRelease(m, { type: "bubble", b });
    assert.equal(m.penalties.length, 0);
    at(b, 6, 2);
    judgeRelease(m, { type: "bubble", b });
    assert.equal(count(m, "G21"), 1);
    c.load = 5;
    frames(m, 10);
    assert.equal(count(m, "G15"), 2);
    at(v, -4.14, 0);
    at(b, -3.26, 0);
    frames(m, 40, [{ b, v, nx: -1, ny: 0 }]);
    assert.equal(count(m, "G14"), 1);
    assert.equal(m.protectedPoints[1], 50);
    v.end = 35;
    frames(m);
    assert.equal(m.protectedPoints[1], 15);
  },
  114.6,
);
scenario(
  "heist",
  (m, b, c, d, v) => {
    // An off-centre bump is judged on the contact side of the tape.
    at(b, 0.4, 0);
    at(v, -0.4, 0);
    frames(m, 2, [{ b, v, nx: -1, ny: 0, x: -0.03, y: 0 }]);
    assert.equal(m.foulPoints[1], 50);
    assert.equal(m.foulPoints[0], 0);
  },
  2,
);
scenario(
  "beforecore",
  (m, b, c, d, v) => {
    at(b, 6.5, 0);
    at(v, 7.255, 0);
    frames(m, 3, [{ b, v, nx: 1, ny: 0 }]);
    assert.equal(count(m, "G424"), 1);
    at(b, 7.255, 0);
    frames(m, 10);
    assert.equal(count(m, "G416"), 1);
    assert.equal(m.foulPoints[1], 22);
  },
  131,
);
scenario(
  "beforecore",
  (m, b, c, d, v) => {
    at(b, 4.4, 0);
    frames(m, 2, [{ b, v, nx: 1, ny: 0 }]);
    assert.equal(m.penalties.length, 0);
    at(b, 4.4, -3.2);
    frames(m, 2, [{ b, v, nx: 1, ny: 0 }]);
    assert.equal(count(m, "G403"), 1);
    at(b, 7.28, 0);
    frames(m, 5);
    assert.equal(count(m, "G404"), 1);
  },
  3,
);
scenario("crystal", (m, b, c, d, v) => {
  const pair = { b, v, nx: -1, ny: 0, x: -5.28, y: 1.16 };
  frames(m, 10, [pair]);
  assert.equal(m.penalties.length, 0);
  pair.x = -4.13;
  frames(m, 10, [pair]);
  assert.equal(count(m, "R4"), 1);
  frames(m, 5);
  // Contact on the protected part, even if this robot's centre is outside.
  pair.x = 7.16;
  pair.y = -3.55;
  frames(m, 10, [pair]);
  assert.equal(count(m, "R4"), 2);
  assert.equal(m.penalties[1].reason, "Mine protection");
  at(b, 3.5, 0);
  b.vx = 1.5;
  const ring = {
    x: b.x + b.hx + 0.14,
    y: 0,
    z: 0.026,
    vx: b.vx,
    vy: 0,
    type: "crystal",
  };
  m.pieces = [ring];
  for (let i = 0; i < 26; i++) {
    b.x += 0.025;
    ring.x += 0.025;
    frames(m);
  }
  assert.equal(count(m, "R3"), 0);
  frames(m, 50);
  assert.equal(count(m, "R3"), 1);
});
scenario(
  "crystal",
  (m, b) => {
    at(b, b.hx + 0.001, 0);
    frames(m);
    b.x -= 0.002;
    frames(m, 30);
    assert.equal(count(m, "Auto"), 1);
    assert.equal(m.foulPoints[1], 15);
  },
  3,
);
// Verify the actual Rapier contact stream, including a near-rest touch
// too gentle to qualify as a high-force impact.
scenario("crystal", (m, b, c, d, v) => {
  for (const w of m.bots) if (w !== b && w !== v) w.body.setEnabled(false);
  const center = 4.85;
  for (const [w, x] of [
    [b, center - b.hx - 0.002],
    [v, center + v.hx + 0.002],
  ]) {
    at(w, x, 3.33);
    w.body.setTranslation({ x, y: w.y, z: 0.134 }, true);
    w.body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
  }
  m.physics.tick(false);
  assert.equal(count(m, "R4"), 1);
  assert.equal(m.penalties[0].i, v.i);
  assert.equal(m.penalties[0].reason, "Cave Exit protection");
});
const side = { score: 0, auto: 0, levels: [0, 0, 0, 0], end: 0, processor: 0 };
assert.deepEqual(
  ranking("reef", 1, { ...side, bargeAward: true, coralAward: true }, side)
    .tasks,
  [false, true, true],
);
assert.deepEqual(
  ranking("beforecore", 1, { ...side, barnAward: true }, side).tasks,
  [false, false, true],
);
assert.deepEqual(
  ranking(
    "beforecore",
    1,
    { ...side, auto: 24, score: 111, returned: 4, end: 13 },
    side,
  ).tasks,
  [false, false, false],
);
assert.deepEqual(
  ranking(
    "beforecore",
    1,
    { ...side, auto: 25, score: 111, returned: 5, end: 14 },
    side,
  ).tasks,
  [true, true, true],
);
console.log(
  "Season-specific contact, timing, possession, blockades, launches and ranking credits passed",
);
