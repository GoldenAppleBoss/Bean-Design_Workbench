import { Match, lineup, library } from "./engine.mjs";
import { inputs } from "./input.mjs";
import { syncPayload } from "./drive.mjs";
import assert from "node:assert/strict";
const v = (x = 0, y = 0, z = 0) => ({ x, y, z });
const empty = new Set(),
  pad = { buttons: [], axes: [0, 0, 0, 0] };
const phase = (key, x = 0, y = 0, turn = 0) => {
  pad.axes[0] = x;
  pad.axes[1] = -y;
  pad.axes[2] = -turn;
  return inputs(key, empty, pad);
};
function sample(model, load = 0) {
  const key = model.game,
    slots = lineup(key);
  slots[0].id = model.id;
  const m = new Match(key, slots),
    b = m.bots[0];
  for (const q of m.pieces) m.physics.remove(q);
  for (const w of m.bots.slice(1)) w.body.setEnabled(false);
  m.bots = [b];
  m.pieces = [];
  // BioTurret keeps its preload in its own list, and drives gently with it.
  if (b.r2) b.r2.seeds = [];
  m.ticks = 2400;
  m.t = 37;
  const step = (...a) => {
    m.drive(b, phase(key, ...a));
    m.physics.tick(false);
    m.ticks++;
    m.t += 1 / 60;
  };
  function rest() {
    Object.assign(b, {
      x: 0,
      y: 1.84,
      a: 0,
      vx: 0,
      vy: 0,
      ax: 0,
      ay: 0,
      omega: 0,
      brake: null,
      live: true,
      stuck: 0,
      deploy: 0,
      load,
      cargo: [],
      pods: null,
    });
    b.body.setTranslation(v(0, b.y, 0.134), true);
    b.body.setRotation({ ...v(), w: 1 }, true);
    b.body.setLinvel(v(), true);
    b.body.setAngvel(v(), true);
    syncPayload(b);
    step();
  }
  const launch = (side = false) => {
    rest();
    if (side) {
      step(1);
      for (let i = 0; i < 20; i++) step();
    }
    let first, six, rise, alpha;
    for (let i = 1; i <= 30; i++) {
      step(+!side, +side);
      const speed = side ? b.vy : b.vx;
      if (i === 1) first = speed;
      if (i === 6) six = speed;
      if (i === 15) alpha = speed * 4;
      if (!rise && speed >= 2) rise = i;
      if (i >= 15 && rise) break;
    }
    return { first, six, rise, alpha };
  };
  const forward = launch(),
    strafe = launch(true);
  rest();
  let omega,
    rates = [];
  for (let i = 1; i <= 26; i++) {
    step(0, 0, 1);
    if (i === 6) omega = b.omega;
    rates.push(b.omega);
  }
  const ramp = 1 + rates.findIndex((n) => n >= b.omega * 0.9);
  let released = b.a,
    stop,
    coast = 0;
  for (let i = 1; i <= 27; i++) {
    step();
    if (!stop && Math.abs(b.omega) < 0.08) stop = i;
    coast = Math.max(coast, ((b.a - released) * 180) / Math.PI);
  }
  // A driver can release the right stick and keep the left stick held.
  // Guard against turn coast and sideways kicks while still translating.
  rest();
  for (let j = 0; j < 10; j++) step(0.6);
  for (let j = 0; j < 10; j++) step(0.6, 0, 1);
  const theta = b.a,
    turning = b.omega;
  for (let j = 0; j < 10; j++) step(0.6);
  assert(
    turning > 2.7 &&
      b.vx > 1.45 &&
      Math.abs(b.omega) < 0.16 &&
      b.a - theta < 0.26,
    model.id + " rolling turn " + [turning, b.vx, b.omega, b.a - theta],
  );
  m.dispose();
  return {
    id: model.id,
    load,
    fwd: forward.first,
    v100: forward.six,
    accel: forward.alpha,
    t2: forward.rise,
    side100: strafe.six,
    side2: strafe.rise,
    omega100: omega,
    t90: ramp,
    release: stop,
    deg: coast,
  };
}
const results = Object.values(library).map((m) => sample(m));
results.push(sample(library.dumper, 36));
console.table(
  results
    .filter((e) =>
      ["summit", "captain", "dumper", "kit26", "manta", "darwin"].includes(
        e.id,
      ),
    )
    .map((r) =>
      Object.fromEntries(
        Object.entries(r).map(([k, n]) => [
          k,
          typeof n === "number" ? +n.toFixed(3) : n,
        ]),
      ),
    ),
);
for (const r of results) {
  assert(
    r.fwd > 0.115 && r.v100 > 0.8 && r.side100 > 0.72,
    r.id + " immediate response",
  );
  assert(r.t2 <= 15 && r.side2 <= 16 && r.accel > 8.5, r.id + " acceleration");
  assert(
    r.omega100 > 2.9 &&
      r.t90 > 0 &&
      r.t90 <= 8 &&
      r.release <= 8 &&
      r.deg < 12.5,
    r.id + " turn response " + JSON.stringify(r),
  );
}
for (const game of ["heist", "reef", "rebuilt"]) {
  const drift = phase(game, 0.05, 0.04, 0.075);
  assert(drift.x === 0 && drift.y === 0 && drift.turn === 0);
  const light = phase(game, 0.12, 0, 0.12);
  assert(light.x > 0.035 && light.y === 0 && light.turn > 0.025);
  const diag = phase(game, 0.32, -0.08);
  assert(Math.abs(diag.y / diag.x + 0.25) < 1e-7);
}
for (const k of ["accel", "t2", "side2", "t90", "release", "deg"])
  console.log(
    k,
    Math.min(...results.map((r) => r[k])),
    Math.max(...results.map((r) => r[k])),
  );
