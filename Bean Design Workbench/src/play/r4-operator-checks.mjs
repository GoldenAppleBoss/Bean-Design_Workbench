// Compare real teleop controls with the requests reaching the chassis.
// Run with Node 22+. Optional argument points at another src/play to audit.
// The open-loop firing disturbances test driver authority, not shot accuracy.
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const source = process.argv[2]
  ? pathToFileURL(resolve(process.argv[2]) + "/")
  : import.meta.url;
const { Match, lineup } = await import(new URL("./engine.mjs", source));
const { inputs } = await import(new URL("./input.mjs", source));
const { lane } = await import(new URL("./r4practice.mjs", source));
const game = "beforecore";
const slots = lineup(game);
slots[0].id = "bioturret-r4";
const { abs, hypot, max } = Math;
const round = (n) => +n.toFixed(3);
const invalid = [],
  reports = [];
const keyboard = (codes, heading = 0, speed = 1) => ({
  ...inputs(game, new Set(codes.split(" ")), null, heading),
  speed,
});
function pad(axes, held) {
  const buttons = [];
  for (const i of held) buttons[i] = { value: 1, pressed: true };
  return { ...inputs(game, new Set(), { buttons, axes }), speed: 1 };
}
function test(kind, name, scenario) {
  const m = new Match(game, slots, 1833, [], 1);
  try {
    // The six-robot test runs ordinary auto and disabled. The other tests
    // isolate the public lane. Never edit poses, velocities or Seeds mid-run.
    const field = kind === "six-robot";
    if (field) for (let tick = 0; tick < 1080; tick++) m.step();
    const { b, r, ids } = field ? { b: m.bots[0], r: m.bots[0].r4 } : lane(m);
    const report = {
      kind,
      name,
      ticks: 0,
      sprint: 0,
      loaded: 0,
      yaw: 0,
      shots: 0,
      hits: 0,
      fault: null,
    };
    const { h } = r;
    const priorShots = r.shots.length;
    const seen = new Set();
    const drive = (u) => {
      const scale = (b.m.speed * u.speed) / max(1, hypot(u.x, u.y));
      const loaded = b.load;
      m.step(0, u);
      report.ticks++;
      assert(b.live && !m.disabled);
      assert.equal(m.inventory(), 60);
      assert(b.load >= 0 && b.load <= 2);
      for (const [k, want] of [
        ["requestX", u.x * scale],
        ["requestY", u.y * scale],
        ["stickRate", u.turn],
      ]) {
        const miss = abs(b[k] - want);
        if ((b[k] == null || !(miss < 1e-8)) && !seen.has(k)) {
          invalid.push([name, report.ticks, k, want, b[k]]);
          seen.add(k);
        }
      }
      const speed = hypot(b.vx, b.vy);
      assert(Number.isFinite(speed + b.omega));
      report.sprint = max(report.sprint, round(speed));
      if (loaded) report.loaded = max(report.loaded, round(speed));
      report.yaw = max(report.yaw, round(abs(b.omega)));
      if (h.phase === "Fault") report.fault ??= h.reason;
    };
    const pair = () => {
      // Hold LT. A single RB edge selects the north Silo. Approach with
      // a real partial stick along +X once the assembly finishes deploying.
      for (let i = 0; i < 260 && b.load < 2; i++)
        drive(pad([b.mouth === 1 ? 0.284 : 0, 0, 0], i ? [6] : [6, 5]));
      assert.equal(b.load, 2, "did not collect two Seeds");
      for (const id of ids)
        assert(r.events.some((e) => e.what === "mouth" && e.id === id));
    };
    const feed = () => {
      pair();
      for (let i = 0; i < 300 && !h.fire; i++) drive(pad([0.229, 0, 0], [7]));
      assert(h.fire && h.phase === "Feeding", "no actual feed commitment");
    };
    scenario({ b, r, drive, pair, feed, report });
    report.shots = r.shots.length - priorShots;
    report.hits = r.shots
      .slice(priorShots)
      .filter((s) => s.result === "hit").length;
    reports.push(report);
  } finally {
    m.dispose();
  }
}

test("six-robot", "keyboard teleop", ({ drive }) => {
  // Full-speed collection and feed requests immediately after autonomous,
  // with the other five stations running ordinary traffic and contact.
  for (const [ticks, keys] of [
    [40, "KeyW KeyF"],
    [15, "KeyS KeyA KeyJ Space"],
    [15, "KeyS KeyD KeyL Space"],
    [38, "KeyD"],
    [10, ""],
  ])
    for (let i = 0; i < ticks; i++) drive(keyboard(keys));
});
test("control", "steady moving pair", ({ drive, feed, r }) => {
  feed();
  for (
    let i = 0;
    i < 440 && r.shots.filter((s) => s.result === "hit").length < 2;
    i++
  )
    drive(pad([0.229, 0, 0], [7]));
  assert.equal(
    r.shots.filter((s) => s.result === "hit").length,
    2,
    JSON.stringify(r.h.fault),
  );
  assert.equal(r.shots.length, 2);
});
test("pickup", "full drive", ({ b, r, drive, report }) => {
  for (let i = 0; i < 100 && b.mouth !== 1; i++) drive(keyboard("KeyF"));
  assert.equal(b.mouth, 1);
  for (let i = 0; i < 50; i++) {
    const prior = hypot(b.vx, b.vy);
    drive(keyboard("KeyF KeyD"));
    const gain = (hypot(b.vx, b.vy) - prior) * 60;
    report.maxAccel = max(report.maxAccel ?? 0, round(gain));
    assert(
      gain <= b.mu * 9.81 + 0.05,
      "sprint exceeds tire grip in the open lane",
    );
  }
  report.captures = r.events.filter((e) => e.what === "mouth").length;
  assert.equal(report.captures, 2, "straight sprint pickup");
  assert(
    report.sprint >= 0.95 * b.m.speed,
    "deployed drivetrain fails to reach sprint",
  );
});
test("inputs", "mixed controls", ({ drive }) => {
  for (const code of ["KeyF", "KeyQ", "KeyE", "KeyZ", "Space"]) {
    drive(keyboard("KeyW KeyJ " + code));
    drive(keyboard("KeyS KeyD KeyL " + code, 0.65, 0.42));
    drive(pad([0.6, -0.8, -1], code === "Space" ? [7] : [6]));
  }
});
test("stress", "loaded cut", ({ drive, pair, b, r, report }) => {
  pair();
  for (let i = 0; i < 40; i++) {
    drive(keyboard("KeyW"));
    assert.equal(b.load, 2);
  }
  for (let i = 0; i < 180; i++) drive(keyboard(""));
  assert.equal(b.load, 2);
  assert(r.h.p && r.h.p.mask & 8, "transfer did not resume");

  assert(
    report.loaded >= 0.95 * b.m.speed,
    "loaded drivetrain fails to reach sprint",
  );
});
for (const [label, request] of [
  ["positive yaw", () => keyboard("KeyD KeyJ Space")],
  ["negative yaw", () => pad([1, 0, 1], [7])],
  ["brake and reverse", () => keyboard("KeyA Space")],
]) {
  test("disturb feed", label, ({ feed, drive, report, r }) => {
    feed();
    report.yaw = 0;
    for (let i = 0; i < 24; i++) drive(request());
    if (label.includes("yaw"))
      assert(report.yaw > 1, "no chassis rotation during firing disturbance");
    report.phase = r.h.phase;
    assert.equal(r.seeds.length, 2);
    assert(r.h.p && r.h.p.mask & 8, "lost lower grip");
    assert.equal(r.shots.length, 0, "stale solution fired");
    for (let i = 0; i < 120; i++) drive(keyboard(""));
    assert.equal(r.seeds.length, 2);
  });
}
console.table(reports);
const faults = reports.filter((t) => t.fault);
for (const row of faults)
  console.warn(row.kind, row.name, "mechanism fault:", row.fault);
assert(faults.length === 0, "mechanism fault on driver inputs");
console.log(
  "Full-stick disturbances test command routing only. Faults and misses are not successful shots.",
);
assert.deepEqual(
  invalid,
  [],
  "driver request was capped or altered before shared drivetrain physics",
);
