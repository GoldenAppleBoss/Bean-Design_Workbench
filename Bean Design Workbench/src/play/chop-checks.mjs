import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
import { robot } from "./models.mjs";
import { bore, worldPoint, cargoPos } from "./mechanisms.mjs";
import { advanceHang } from "./climbing.mjs";
const game = "heist";
const match = new Match(
  game,
  lineup(game).map((q, i) => ({
    ...q,
    id: i % 3 === 0 ? "chopshop" : q.id,
    level: 3,
  })),
  932,
);
const b = match.bots[0],
  cad = await robot(b),
  named = (name) => cad.getObjectByName(name);
assert(b.chop && b.panelReserve && b.load === 3);
for (const c of b.cargo) assert(cargoPos(b, c).every(Number.isFinite));
for (const k of [
  "Adjustable hood",
  "Panel carriage",
  "720° turret",
  "85.7:1 wrist",
  "Elevator stage",
  "Chain slapdown",
])
  assert(named(k), k);
assert.equal(new Set(b.cargo.map((c) => cargoPos(b, c).join())).size, 3);
let fired = 0,
  panels = 0,
  maxYaw = 0;
for (let i = 0; i < 60 * 48; i++) {
  match.step();
  if (b.feeding) fired++;
  if (b.placing) panels++;
  cad.tick(b);
  cad.updateMatrixWorld(true);
  const t = bore(b);
  assert(
    t.exit.every(Number.isFinite) &&
      Math.abs(b.turretYaw) <= 2 * Math.PI + 0.001,
  );
  maxYaw = Math.max(maxYaw, Math.abs(b.turretYaw));
  if (i % 45 === 0)
    cad.traverse((node) =>
      assert(node.matrixWorld.elements.every(Number.isFinite)),
    );
  if (i % 600 === 0)
    console.log(i, b.action, b.type, b.load, b.tries, b.hits, b.x, b.y);
}
console.log("Tally", fired, panels, maxYaw, b.hits);
assert(fired && panels && maxYaw > 0.5 && b.hits && !b.panelReserve);
const d = b.dock;
Object.assign(b, {
  x: d.x,
  y: d.y,
  a: d.a,
  vx: 0,
  vy: 0,
  omega: 0,
  feeding: null,
  placing: null,
  pickup: null,
  load: 0,
  engaged: 0,
  end: 0,
});
let height;
for (let i = 0; i < 260; i++) {
  advanceHang(match, b);
  cad.tick(b);
  if (b.hang.clamped) {
    const h = named("Panel carriage").position.z + b.hang.up;
    height ??= h;
    assert(Math.abs(h - height) < 1e-6);
  }
}
assert(Math.abs(height + 0.09 + 0.017 - 1.676) < 1e-5);
assert.equal(b.end, 35);
match.dispose();
