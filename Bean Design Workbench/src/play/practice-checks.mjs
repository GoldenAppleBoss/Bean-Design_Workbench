import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
import { inputs } from "./input.mjs";
import { preparePractice, wantsPractice, practiceOpening } from "./practice.mjs";

const path = "?game=rebuilt&robot=dumper&practice=1";
assert(wantsPractice(path));
for (const q of [
  "", "?practice=1", path.replace("=1", "=0"), path.replace("rebuilt", "reef"),
  path.replace("dumper", "kit26"), path + "&fixture=1",
]) assert.equal(wantsPractice(q), false);

async function attempt() {
  const game = "rebuilt";
  const { seed, selection } = practiceOpening;
  const match = new Match(game, lineup(game), seed, [], selection);
  match.bots[0].hopper.hopperFirst = false;
  const initial = match.bots[0];
  const stock = match.supply[0] + initial.load;
  const start = [initial.x, initial.y, initial.a];
  try {
    let last = 0;
    const run = await preparePractice(match, (percent) => {
      assert(percent > last && percent <= 1);
      last = percent;
    });
    assert.equal(last, 1);
    assert.equal(match.ticks, 1380);
    assert.equal(match.t, 20);
    assert.equal(match.disabled, false);
    const bot = match.bots[0];
    assert.equal(bot.m.id, "dumper");
    assert.equal(bot.team, 0);
    assert.equal(run.scored, 0);
    assert.equal(run.pickups, 0);
    assert.equal(run.first, null);
    assert.equal(run.remaining, 30);
    assert.equal(bot.load, 0);
    assert.equal(bot.cargo.length, 0);
    assert.equal(match.supply[0], stock);
    assert.equal(bot.payload, 0);
    assert.equal(match.first, 0, "The red hub stays lit for the whole drill");
    assert.equal(bot.a, 0, "The intake faces midfield");
    assert(Math.abs(bot.x - start[0]) < 0.001 && Math.abs(bot.y - start[1]) < 0.001);
    let elapsed = 0;
    const drive = (ticks, ...keys) => {
      const u = inputs(game, new Set(keys), null, bot.s * Math.PI / 2);
      for (let i = 0; i < ticks; i++) {
        match.step(0, { ...u, speed: 1 });
        elapsed++;
        assert.equal(run.step(), elapsed === 1800);
      }
    };
    drive(90, "KeyW", "KeyF");
    assert(bot.live);
    assert(bot.load >= 5);
    drive(105, "KeyS", "KeyF");
    assert(match.zone(bot));
    drive(360, "Space");
    assert(run.pickups > 0);
    assert(run.scored >= 5);
    assert(run.first > 0 && run.first < 10);
    drive(1800 - elapsed);
    assert.equal(run.remaining, 0);
    assert(!match.done, "A practice attempt is not a full match or a saved film");
    return [run.pickups, run.scored, run.first];
  } finally {
    match.dispose();
  }
}
const result = await attempt();
assert.deepEqual(await attempt(), result);
console.log("Two identical practice runs. Pickups, hub points, first score (s)", result);
