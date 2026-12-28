import assert from "node:assert/strict";
import { Vector3 } from "three";
import { Match, lineup } from "./engine.mjs";
import { robot } from "./models.mjs";
import { bore, cargoPos, worldPoint, panelPose } from "./mechanisms.mjs";
import { displayBot } from "./cameras.mjs";

for (const seat of [0, 1, 2, 3, 4, 5]) {
  const slots = lineup("heist");
  slots[seat].id = "chopshop";
  const sim = new Match("heist", slots, 932 + seat);
  const bot = sim.bots[seat],
    rig = await robot(bot);
  const part = (name) => {
    const node = rig.getObjectByName(name);
    assert(node, name);
    return node;
  };
  const change = new Map();
  const observe = (name, value) => {
    assert(Number.isFinite(value), name);
    const [lo, hi] = change.get(name) || [Infinity, -Infinity];
    change.set(name, [Math.min(lo, value), Math.max(hi, value)]);
  };
  sim.previewMechanisms(seat);
  let shot = false,
    inserted = false,
    contact;
  assert(!bot.panelReserve);
  while (!sim.done && sim.ticks < 900) {
    sim.step();
    rig.tick(displayBot(bot, 0.72));
    rig.updateMatrixWorld(true);
    for (const name of [
      "Chain slapdown",
      "Pickup roller",
      "Intake sprocket",
      "Upfeed 1",
      "Upfeed 2",
      "Shooter flywheel",
      "Shooter output",
      "Adjustable hood",
      "Panel roller",
      "85.7:1 wrist",
      "Wrist gear",
      "Lift winch",
    ])
      observe(name, part(name).rotation.y);
    observe("turret", part("720° turret").rotation.z);
    observe("lift", part("Elevator stage").position.z);
    observe("carriage", part("Panel carriage").position.x);
    observe("bellows", part("Vacuum bellows").scale.z);
    if (bot.type === "bubble") {
      assert(part("Panel roller").rotation.y === 0);
      for (const c of bot.cargo)
        assert(cargoPos(bot, c).every(Number.isFinite));
    }
    if (bot.feeding) {
      assert(bot.rpm > 0);
      const exit = part("Adjustable hood").localToWorld(
        new Vector3(0, 0, 0.18),
      );
      assert(exit.distanceTo(new Vector3(...bore(bot).exit)) < 1e-6);
    }
    if (!shot && sim.flights.some((f) => f.type === "bubble")) {
      const f = sim.flights.find((f) => f.type === "bubble");
      assert(
        new Vector3(...f.origin).distanceTo(
          new Vector3(...worldPoint(bot, bore(bot).exit)),
        ) < 1e-5,
      );
      shot = true;
    }
    if (bot.placing) {
      inserted = true;
      const tip = part("85.7:1 wrist").localToWorld(new Vector3(0.292, 0, 0));
      assert(tip.distanceTo(new Vector3(...panelPose(bot, 0))) < 1e-6);
    }
    if (bot.hang?.reach === 1) {
      const lip = part("Vacuum bellows").localToWorld(new Vector3(0, 0, 0.054));
      const z = 0.017 + bot.hang.up + lip.z;
      assert(Math.abs(z - (1.67 - 0.0127 / 2)) < 1e-6);
      const targetX = bot.dock.x + lip.x * Math.cos(bot.dock.a);
      assert(Math.abs(targetX - bot.s * 4.14) < 1e-6);
      assert(lip.x - 0.23 > 0.165 + 0.033, "lift upright conflicts with plate");
      assert(part("Panel carriage").position.x > 0.28, "wrist hits turret");
      observe("compression", part("Vacuum bellows").scale.z);
      if (bot.hang.clamped) {
        contact ??= z;
        assert(Math.abs(contact - z) < 1e-6);
      }
    }
  }
  for (const [name, [min, max]] of change)
    assert(max - min > 0.01, name + " stationary");
  assert(change.has("compression") && shot && inserted && contact);
  assert.equal(bot.end, 35);
  assert.equal(bot.tries, 2);
  console.log(
    "Station",
    seat + 1,
    change.size,
    "moving channels, shot, insertion and 35-point lift",
    sim.t.toFixed(2) + "s",
  );
  sim.dispose();
}
