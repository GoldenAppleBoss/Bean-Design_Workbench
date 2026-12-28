// Hold the analog trigger through acquisition, feed and recovery.
// Starts from rest, match motor/traction limits enabled. No driver handicap.
import { Match, lineup, library } from "./engine.mjs";
import assert from "node:assert/strict";
const v = (x = 0, y = 0, z = 0) => ({ x, y, z });
function fixture(model, seat = 0) {
  const key = model.game,
    slots = lineup(key);
  slots[seat] = { id: model.id, level: 3, role: "Cycle" };
  const m = new Match(key, slots, 1833),
    b = m.bots[seat];
  for (const q of m.pieces) m.physics.remove(q);
  for (const w of m.bots.filter((w) => w !== b)) w.body.setEnabled(false);
  m.bots = [b];
  m.pieces = [];
  m.ticks = 2400;
  m.t = 37;
  if (!seat) m.physics.normal = () => 0;
  b.live = true;
  const move = (x, y, a = 0) => {
    Object.assign(b, {
      x,
      y,
      a,
      vx: 0,
      vy: 0,
      ax: 0,
      ay: 0,
      omega: 0,
      brake: null,
      pods: null,
    });
    b.body.setTranslation(v(x, y, 0.134), true);
    b.body.setRotation(
      { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) },
      true,
    );
    b.body.setLinvel(v(), true);
    b.body.setAngvel(v(), true);
  };
  const step = () => {
    m.ticks++;
    m.t += 1 / 60;
    m.physics.tick(false);
  };
  return { b, m, move, step };
}
import { inputs } from "./input.mjs";
for (const id of [
  "ripcurrent",
  "op26",
  "cyclone",
  "shooter",
  "poofs26",
  "darwin",
  "dumper",
  "reblitz",
  "downpour",
  "bear26",
  "omega26",
  "windup26",
  "citrus26",
  "remy",
  "kit26",
  "note",
  "runner",
  "tower",
]) {
  assert(library[id]);
  for (const seat of id === "ripcurrent" ? [0, 3] : [0])
    for (const ferry of [true, false]) {
      const { b, m, move, step } = fixture(library[id], seat);
      const x = b.s * (ferry ? 0.25 : 6),
        y = seat ? (ferry ? -1.6 : 1.68) : ferry ? 0.8 : -1.68;
      move(x, y);
      const pad = {
        axes: [0, -0.24, -0.63, 0],
        buttons: Array.from({ length: 8 }, (_, i) => ({
          value: i === 7 ? 1 : 0,
        })),
      };
      let yaw = 0,
        shots = 0,
        passed = new Set(),
        spinning = 0,
        frames = 0;
      for (let i = 0; i < 370; i++) {
        if (i === 50) pad.axes[1] = 0;
        if (i === 95) pad.axes[2] = 0;
        const u = inputs("rebuilt", new Set(), pad);
        m.drive(b, u);
        if (u.turn) assert(b.stickRate > 0.4, id + " lost steering");
        if (i < 50) assert(b.requestY > 0.5, id + " lost translation");
        if (b.feeding && u.turn) frames++;
        const n = b.load;
        step();
        if (i < 95) yaw += b.omega / 60;
        for (const f of m.flights)
          if (f.feed && f.x * b.s > 4.28) passed.add(f);
        if (n > b.load) {
          shots += n - b.load;
          if (b.omega > 0.8) spinning++;
        }
      }
      console.log(
        id,
        seat ? "spread" : "ideal",
        ferry ? "pass" : "hub",
        "yaw",
        yaw.toFixed(2),
        "moved",
        (b.y - y).toFixed(2),
        "shots",
        shots,
        "while turning",
        spinning,
        "crossed",
        passed.size,
        "hits",
        b.hits,
        "load",
        b.load,
      );
      assert(
        shots > 0 && (ferry ? passed.size : b.hits) > 0,
        id + " failed to deliver",
      );
      if (b.turret) assert(spinning > 0 && frames > 0, id + " stalled");
      assert(yaw > 1.5 && b.y - y > 0.18, id);
      m.dispose();
    }
}
// Hold full turn for multiple revolutions. Cross both sides of the zone
// boundary with RT down and keep steering through every trigger phase.
for (const direction of [-1, 1]) {
  const { b, m, move, step } = fixture(library.ripcurrent);
  move(0, 1.6);
  const u = inputs(
    "rebuilt",
    new Set(["Space", direction < 0 ? "KeyL" : "KeyJ"]),
  );
  let travel = 0,
    releases = 0;
  for (let i = 0; i < 175; i++) {
    m.drive(b, u);
    const count = b.load;
    step();
    travel += (direction * b.omega) / 60;
    if (b.load < count && Math.abs(b.omega) > 2) releases++;
  }
  console.log(
    "HighTide turn",
    direction,
    travel.toFixed(2),
    "rad",
    releases,
    "moving releases",
  );
  assert(travel > 2 * Math.PI && releases >= 4);
  m.dispose();
  const match = fixture(library.ripcurrent);
  for (const position of [1, 5, 2, -0.5, 6]) {
    match.move(match.b.s * position, 1.7);
    match.m.drive(match.b, u);
    assert.equal(!!match.b.goal.ferry, position < 4);
  }
  match.m.dispose();
}
