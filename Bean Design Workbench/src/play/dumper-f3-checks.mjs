// Run with node dumper-f3-checks.mjs. This is the 60 Hz match fixture, with
// the standard Rapier field and range solver, not the 960 Hz contact bench.
import assert from "node:assert/strict";
import { Match, library } from "./engine.mjs";
import { f3, afterRow } from "./dumper-f3.mjs";
import { pieceKg, syncPayload } from "./drive.mjs";
import { loadCargo, bore, drum } from "./mechanisms.mjs";
import { moveSystems, desiredWall } from "./flow.mjs";
import { hasSpace } from "./pickup.mjs";
import { cadPaths } from "./paths.mjs";
const close = (a, b, tol = 1e-7) =>
  assert(Math.abs(a - b) < tol, a + " vs " + b);
assert.equal(library.dumper.cap, f3.capacity);
assert.equal(cadPaths.fuel.length, f3.reviewLoad);
close(library.dumper.speed, 4.572);
close(desiredWall(0), f3.deploy);
close(desiredWall((24 * Math.PI) / 180), f3.deploy);
close(desiredWall(f3.fold), f3.stow);
close((f3.rpm * f3.metresPerRpm) / 0.3048, 24.28, 0.01);
const first = afterRow(f3.rpm, 4, pieceKg.fuel);
const second = afterRow(
  f3.rpm + (first - f3.rpm) * Math.exp(-0.113 / f3.recovery),
  4,
  pieceKg.fuel,
);
close(second, 1341, 3);
{
  const m = new Match("rebuilt"),
    b = m.bots[0];
  Object.assign(b, { cargo: [], load: 0, intaking: true });
  assert(!hasSpace(b, 0.57, 0, 0.075, 0));
  for (let i = 0; i < 40; i++) moveSystems(b, m);
  close(b.deploy, 1);
  assert(hasSpace(b, 0.57, 0.3048, 0.075, 0));
  assert(!hasSpace(b, 0.57, 0.3302, 0.075, 0));
  loadCargo(b, false, cadPaths.dumper[0][0]);
  b.load++;
  for (let i = 0; i < Math.ceil(f3.transfer * 60) - 1; i++) moveSystems(b, m);
  assert(b.cargo[0].pick);
  moveSystems(b, m);
  assert(!b.cargo[0].pick);
  assert(b.cargo[0].ball.x < 14 * 0.0254);
  close(b.rearBelt / b.belt, 2250 / 2050);
  close(b.primer / b.belt, 1100 / 2050);
  // Projected direction from the last two DEM samples includes gravity.
  close(bore(b).pitch, Math.PI / 3, (0.5 * Math.PI) / 180);
  b.intaking = false;
  b.goal = { x: 5.92, y: -2.26, z: 0.16, ferry: true };
  for (let i = 0; i < 12; i++) moveSystems(b, m);
  close(b.hoodAngle, f3.pass);
  for (let i = 0; i < 4; i++) close(drum(i, b).pitch, (50 * Math.PI) / 180);
  m.dispose();
}
// Recreate the contact study's three rows in a fixed shooting fixture.
// Holding intake open strands the third row forward of the powered bank.
for (const held of [true, false]) {
  const m = new Match("rebuilt"),
    b = m.bots[0],
    p = m.goals[0];
  for (const q of m.pieces) m.physics.remove(q);
  for (const a of m.bots.slice(1)) a.body.setEnabled(false);
  m.bots = [b];
  m.pieces = [];
  m.physics.normal = () => 0;
  Object.assign(b, {
    deploy: 1,
    load: 0,
    cargo: [],
    goal: p,
    spin: 1,
    rpm: f3.rpm,
    goalRpm: f3.rpm,
    intaking: held,
  });
  Object.assign(b.hopper, { angle: 0, front: f3.deploy });
  for (const x of [3.2, 9.5, 15.8])
    for (const y of [-9.2, -3.07, 3.07, 9.2]) {
      loadCargo(b, true);
      b.load++;
      Object.assign(b.cargo.at(-1).ball, {
        x: x * 0.0254,
        y: y * 0.0254,
        z: (12.75 + x * 0.18) * 0.0254,
      });
    }
  syncPayload(b);
  const rows = [];
  for (let i = 0; i < 160; i++) {
    Object.assign(b, {
      x: p.x - 118 * 0.0254,
      y: p.y,
      a: Math.PI,
      vx: 0,
      vy: 0,
      omega: 0,
    });
    b.body.setTranslation({ x: b.x, y: b.y, z: 0.134 }, true);
    b.body.setRotation({ x: 0, y: 0, z: 1, w: 0 }, true);
    b.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    b.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    m.ticks++;
    m.t += 1 / 60;
    b.cool -= 1 / 60;
    const count = b.load,
      front = b.hopper.front;
    m.fire(b, p, true);
    m.physics.tick(false);
    if (count !== b.load) rows.push(count - b.load);
    // The wall trails the arm at no more than 27 in/s and never backs away.
    const gap = desiredWall(b.hopper.angle) - front,
      moved = b.hopper.front - front;
    assert(
      Math.abs(moved) < (27 * 0.0254) / 60 + 1e-7 &&
        Math.abs(gap - moved) < 1e-7 + Math.max(0, Math.abs(gap) - 0.001),
      "wall moved " + moved + " of " + gap,
    );
  }
  close(b.hopper.front, desiredWall(b.hopper.angle));
  assert.deepEqual(rows, held ? [4, 4] : [4, 4, 4]);
  assert.equal(b.load, held ? 4 : 0);
  // Stop feeding at the end of the fixture. A ball in the funnel still
  // needs to cross a lane's exit sensor before the field credits the shot.
  for (let i = 0; i < 180 && (m.flights.length || m.hubQueue.length); i++) {
    m.ticks++;
    m.t += 1 / 60;
    m.physics.tick(false);
  }
  assert.equal(m.flights.length, 0);
  assert.equal(m.hubQueue.length, 0);
  assert.equal(b.hits, 12 - b.load);
  assert.equal(p.scored, b.hits);
  console.log(
    "F3",
    held ? "open" : "coupled",
    b.hits,
    "of 12 scored,",
    b.load,
    "remaining",
  );
  m.dispose();
}
