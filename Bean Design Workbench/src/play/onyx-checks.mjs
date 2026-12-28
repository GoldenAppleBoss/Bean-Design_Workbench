import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
import { inputs } from "./input.mjs";
import { strata } from "./cavern-view.mjs";
const chord = (...buttons) =>
  inputs("crystal", new Set(), {
    buttons: Array.from({ length: 16 }, (_, j) => ({
      pressed: buttons.includes(j),
    })),
  });
function run(m, b, u, n = 1) {
  for (let i = 0; i < n; i++) {
    m.ticks++;
    m.t += 1 / 60;
    b.live = true;
    m.drive(b, u);
    m.physics.tick(false);
  }
}
function place(b, x, y, a) {
  Object.assign(b, {
    x,
    y,
    a,
    vx: 0,
    vy: 0,
    omega: 0,
    brake: null,
    job: null,
    called: false,
    live: true,
    load: 0,
  });
  b.body.setTranslation({ x, y, z: 0.134 }, true);
  b.body.setRotation(
    { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) },
    true,
  );
  b.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
  b.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
}
function isolated(seat, kind = "strata") {
  const m = new Match(
      "crystal",
      lineup("crystal").map((v) => ({ ...v, id: kind })),
      1833,
      [],
      0,
    ),
    b = m.bots[seat];
  for (const w of m.bots) if (w !== b) w.body.setEnabled(false);
  m.bots = [b];
  m.ticks = 1200;
  m.t = 17;
  return { m, b };
}
let throws = 0;
for (const seat of [0, 3])
  for (const [X, y] of [
    [7.1, -3],
    [6.5, -2.55],
    [7.46, -2.55],
    [6.37, -3.36],
    [7.55, -2.1],
  ]) {
    const { m, b } = isolated(seat);
    place(b, -X * b.s, y, 0);
    const stock = () => m.mine[b.team].reduce((a, v) => a + v, 0),
      initial = stock();
    const p = m.drop(b.x + 0.15, b.y + 0.82, "crystal", 1, 0, 0, 0.0258);
    p.color = 1;
    run(m, b, chord(6));
    const r = m.pieces.at(-1);
    assert.equal(r.source, b.team, "LT did not feed " + [X, y, seat]);
    assert(r.z > 0.7 && Math.hypot(r.x - b.x, r.y - b.y) > 0.54);
    assert.equal(b.load, 0);
    let landed = false;
    for (let i = 0; i < 100; i++) {
      run(m, b, { intake: true, turn: 0.18 });
      if (r.z < 0.062) landed = true;
      if (b.job) {
        assert(b.job.from >= 0.96 && landed);
        break;
      }
    }
    assert(landed, "Did not reach carpet");
    assert.equal(stock(), initial - 1);
    m.dispose();
    throws++;
  }
console.log("Mine throws on both sides with nearby loose ring", throws);
for (const kind of ["strata", "sounder"])
  for (const seat of [0, 3])
    for (const legal of [false, true]) {
      const { m, b } = isolated(seat, kind),
        angle = (5 * Math.PI) / 8,
        s = b.s;
      const rig = strata(b, undefined, [0xff0000, 0x0000ff]);
      place(
        b,
        s * (4.129 + 1.557 * Math.cos(angle)),
        1.557 * Math.sin(angle),
        Math.atan2(-Math.sin(angle), -s * Math.cos(angle)),
      );
      if (legal) {
        m.t = 135;
        m.ticks = 8280;
        m.access = b.team;
      }
      run(m, b, chord(3));
      for (let i = 0; i < 247; i++) {
        run(m, b, chord(7));
        if (i % 17 === 0) rig.tick(b);
      }
      assert(b.gem, "Top cone " + [kind, seat, b.action]);
      const reach = kind === "strata" ? 0.7366 : 0.9144;
      place(b, s * reach, 0, s > 0 ? Math.PI : 0);
      run(m, b, chord(0));
      for (let i = 0; i < 151; i++) {
        run(m, b, chord(7));
        if (i % 17 === 0) rig.tick(b);
      }
      assert(!b.gem);
      assert.equal(m.gems[b.team], legal ? "jewelry" : "practice");
      assert.equal(m.total(b.team), legal ? 30 : 0);
      m.dispose();
    }
console.log("Y and A on both teams, both chassis, practice and scored");
for (const [key, k] of [
  ["KeyU", 1],
  ["KeyI", 2],
  ["KeyO", 3],
  ["KeyP", 4],
]) {
  const u = inputs("crystal", new Set([key]));
  assert.equal(u.set, k);
  assert(!u.pause);
}
const { m, b } = isolated(1);
place(b, 1, -1.8, 0);
run(m, b, { x: 1, turn: 0.42 }, 12);
assert(Math.abs(b.stickRate - 0.42 / 0.83) < 0.001);
console.log(
  "0.2 s combined input",
  b.vx,
  b.vy,
  b.omega,
  b.requestYaw,
  b.stickRate,
);
assert(b.vx > 1 && b.omega > 0);
run(m, b, {}, 22);
assert(Math.abs(b.omega) < 0.05 && Math.hypot(b.vx, b.vy) < 0.05);
m.dispose();
console.log("Direct translation, rotation and braking passed");
for (const seat of [0, 3])
  for (const [X, y] of [
    [7.1, -3],
    [6.5, -2.55],
    [7.46, -2.55],
    [6.37, -3.36],
    [7.55, -2.1],
    [6.7, -2.1],
    [6.1, -3.16],
  ]) {
    const { m, b } = isolated(seat);
    place(b, -X * b.s, y, b.s < 0 ? Math.PI : 0);
    const initial = m.pieces.length;
    run(m, b, {}, 2);
    assert(!b.load);
    run(m, b, chord(6), 220);
    assert(b.load && !b.job, "Station pickup " + [seat, X, y]);
    assert.equal(m.pieces.length, initial);
    m.dispose();
  }
console.log("14 held LT station recoveries");
