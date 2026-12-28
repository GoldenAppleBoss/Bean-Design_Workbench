import assert from "node:assert/strict";
import { Match, games } from "./engine.mjs";
import { scoreboard } from "./scoreboard.mjs";
for (const key in games) {
  const m = new Match(key);
  const at = (t, play = true) => {
    m.t = t;
    m.ticks = Math.round(t * 60) + (t >= m.g.auto ? 180 : 0);
    return scoreboard(m, play);
  };
  assert.equal(at(0, false).phase, "Ready");
  assert.equal(at(0).phase, "Auto");
  assert.equal(at(m.g.auto - 3.9).time, "0:04");
  assert.equal(at(m.g.auto - 1, false).phase, "Paused");
  const start = at(m.g.auto);
  m.ticks -= 180;
  for (let i = 0; i < 180; i++, m.ticks++) {
    const display = scoreboard(m, true);
    assert.equal(display.time, start.time);
    assert.equal(display.phase, "Disabled · 0:0" + (3 - Math.floor(i / 60)));
  }
  assert.equal(start.phase, key === "rebuilt" ? "Transition · 0:10" : "Teleop");
  if (key === "rebuilt") {
    m.first = 1;
    for (const [t, time, phase] of [
      [25, "2:15", "Transition · 0:05"],
      [37, "2:03", "Shift 1 · 0:18"],
      [60, "1:40", "Shift 2 · 0:20"],
      [129.95, "0:31", "Shift 4 · 0:01"],
    ]) {
      assert.deepEqual(at(t), { time, phase });
      assert.equal(m.active(0) === m.active(1), t < 30);
    }
  }
  assert.equal(at(m.g.time - m.g.end).phase, "Endgame");
  m.done = true;
  assert.deepEqual(at(m.g.time, false), { time: "0:00", phase: "Final" });
  m.dispose();
}
console.log(
  "All three field clocks, disabled countdown, active hubs and phase labels passed.",
);
