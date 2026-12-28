import fs from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";
import { gunzipSync } from "node:zlib";
const read = (f) => fs.readFileSync("src/" + f, "utf8");
const {
  designExample: { master: m },
} = JSON.parse(
  gunzipSync(
    fs.readFileSync("dist/" + JSON.parse(read("assets.json")).database),
  ),
);
const lib = read("design-review.js");
const { flowPlan, defaults, crowdPose, slideFace } = vm.runInNewContext(
  read("stream.js") +
    "\n" +
    lib.slice(
      lib.indexOf("function feedMotor"),
      lib.indexOf("function flowPanel"),
    ) +
    read("studio.js").match(/^const defaults=.*$/m)[0] +
    "\n;({flowPlan,defaults,crowdPose,slideFace})",
);
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-5);
const panel = m.parts.find((b) => b.id === "hopper_panel");
close(panel.size[0], 25.4 / 16);
assert.equal(panel.material, "Polycarbonate");
for (const [i, s] of m.stroke.entries()) {
  const face = slideFace(m, i * 2);
  close((s.hopper_panel.center[0] - panel.size[0] / 2) / 25.4, face - 0.09);
  if (i <= 12) close(face, 25.34);
  if (i === 54) close(face, 13.34);
  for (const b of m.parts.filter((b) => b.slide != null)) {
    const p = s[b.id];
    close(p.center[0], b.work_center[0] + 25.4 * b.slide * (face - 25.34));
    close(p.center[2], b.work_center[2]);
    close(p.angles[1], 0);
  }
}
const speeds = [[], []];
for (let i = 0; i < 51; i++)
  for (const assist of [0, 1]) {
    const f = flowPlan(m, { ...defaults, assist, seed: 2401 + i });
    speeds[assist].push(f.rate);
    let prev = 25.34;
    for (const a of f.schedule.frames) {
      assert.ok(
        a.front >= slideFace(m, a.angle) - 1e-6 && a.front <= 25.340001,
      );
      assert.ok(
        a.front - prev <= 22 / 120 + 1e-5 && prev - a.front <= 16 / 120 + 1e-5,
      );
      if (a.angle <= 24 || !assist) close(a.front, 25.34);
      const pane = crowdPose(
        m,
        Math.round(a.angle / 2),
        a.free,
        "hopper_panel",
        a.front,
        panel,
      );
      close((pane.center[0] - panel.size[0] / 2) / 25.4, a.front - 0.09);
      close(pane.center[2], panel.work_center[2]);
      for (const id of ["front_rail", "net_8", "front_hem"])
        close(
          crowdPose(m, Math.round(a.angle / 2), a.free, id, a.front).center[0] /
            25.4,
          a.front,
        );
      prev = a.front;
    }
    assert.equal(
      new Set(f.schedule.events.map((e) => e.id)).size,
      f.shots.length,
    );
    assert.equal(f.shots.length, 56);
    if (!i && assist) {
      const t = (k) => f.schedule.frames.findIndex((a) => a[k]) / 120;
      assert.ok(t("following") > t("pushing"));
      console.log(
        "First lift and slide in seconds",
        t("pushing"),
        t("following"),
      );
    }
  }
console.log(
  "51 paired seeds, lift wins",
  speeds[1].filter((v, i) => v > speeds[0][i]).length,
  "median BPS down / lift",
  speeds.map((v) => v.sort((a, b) => a - b)[25]),
);
// Compression presets must change the same frames used by CAD, charts and the trace.
// Stowing is measured separately and must never change the admission schedule.
for (const compression of [1, 2, 3, 4, 0]) {
  const q = { ...defaults, compression, assist: +!!compression };
  const run = flowPlan(m, q),
    home = flowPlan(m, { ...q, returnHome: 1 });
  const frames = run.schedule.frames,
    arm = frames.findIndex((a) => a.pushing),
    wall = frames.findIndex((a) => a.following);
  assert.deepEqual(run.schedule.when, home.schedule.when);
  if (compression) {
    assert.ok(frames[0].contacts > 0 && frames[0].pressing > 0);
    assert.equal(frames[0].pos.length, 56);
    assert.ok(run.schedule.events[0].time > run.schedule.dt);
    for (const {
      from: [x, y, z],
    } of run.schedule.events)
      assert.ok(Math.hypot(x + 6.66, z - 9.61) <= 4.12001);
    assert.ok(
      run.schedule.frames.every((a) => a.cap <= run.limits[0][1] + 1e-5),
    );
  }
  if (compression === 4) {
    assert.ok(run.shots.length < 56 && arm === 0 && wall === -1);
    assert.equal(home.schedule.stowTime, null);
    console.log("Intake only held with", 56 - run.shots.length, "stranded.");
    continue;
  }
  assert.equal(run.shots.length, 56);
  assert.ok(
    home.schedule.stowTime > home.period && home.end >= home.schedule.stowTime,
  );
  const last = home.schedule.frames.at(-1);
  close(last.angle, 108);
  close(last.front, 13.34);
  if (compression === 1) assert.ok(arm === 0 && wall > arm);
  if (compression === 2) {
    assert.equal(arm, -1);
    assert.ok(wall === 0);
    close(frames.at(-1).front, 13.34);
    const open = home.schedule.frames.findIndex((a) => a.opening);
    const fold = home.schedule.frames.findIndex((a) => a.pushing);
    assert.ok(open > wall && fold > open);
    close(home.schedule.frames[fold - 1].front, 25.34);
  }
  if (compression === 3) assert.ok(arm === 0 && arm === wall);
  if (compression === 4) assert.ok(arm >= 0 && wall === -1);
  if (!compression) assert.ok(arm === -1 && wall === -1);
  for (const f of [home, run]) {
    let prev = 25.34;
    for (const a of f.schedule.frames) {
      assert.ok(a.front >= 13.33999 && a.front <= 25.34001);
      assert.ok(
        a.front - prev <= 22 / 120 + 1e-5 &&
          prev - a.front <= q.wallSpeed / 120 + 1e-5,
      );
      if (a.angle > 0)
        assert.ok(
          a.front >=
            Math.min(
              slideFace(m, a.angle),
              25.34 - 0.79 * Math.min(1, a.angle / 36),
            ) -
              1e-5,
        );
      prev = a.front;
    }
  }
  console.log(
    "Mode",
    compression,
    "lift / wall frames",
    arm,
    wall,
    "BPS",
    run.rate.toFixed(2),
    "stow",
    home.schedule.stowTime.toFixed(2),
  );
}
const stall = flowPlan(m, {
  ...defaults,
  compression: 2,
  returnHome: 1,
  auto: false,
  rpm: 2750,
  other: 190,
});
assert.ok(stall.shots.length < 56);
assert.equal(stall.schedule.stowTime, null);

const slow = flowPlan(m, { ...defaults, compression: 2, prime: 300 });
assert.ok(
  slow.schedule.frames[0].following && slow.schedule.frames[0].contacts > 0,
);
assert.ok(slow.schedule.frames.some((a) => a.jam && a.ready));
assert.ok(slow.rate < flowPlan(m, { ...defaults, compression: 2 }).rate);
assert.equal(stall.shots.length, 0);
assert.ok(stall.schedule.frames[0].following);
assert.ok(
  flowPlan(m, { ...defaults, compression: 1, drained: 95, delay: 300 }).schedule
    .frames[0].pushing,
);

// Check the closed-loop stroke, including completion under load, independently
// of the front-bank anti-bridge toggle and the optional empty return.
const adaptive = flowPlan(m, defaults).schedule;
assert.ok(adaptive.retries.length >= 2);
assert.ok(adaptive.reached > 0 && adaptive.reached < adaptive.period);
for (const r of adaptive.retries) {
  const start = Math.round(r.time / adaptive.dt);
  const low = adaptive.frames.findIndex((a, i) => i >= start && a.holding);
  const retry = adaptive.frames.findIndex((a, i) => i >= start && a.retrying);
  assert.ok(r.load >= defaults.trip / 100 && low > start && retry > low);
  close(adaptive.frames[low].angle, r.low);
  close(r.angle - r.low, defaults.drop);
  assert.equal(adaptive.frames[retry].commanded, 108);
  assert.ok(adaptive.frames[retry].velocity > 0);
}
assert.ok(
  adaptive.frames.filter((a) => a.angle === 108).every((a) => !a.dropping),
);
for (const opts of [
  { control: 0 },
  { control: 2 },
  { trip: 95 },
  { compression: 2 },
  { assist: 0 },
]) {
  assert.equal(
    flowPlan(m, { ...defaults, ...opts }).schedule.retries.length,
    0,
  );
}
assert.ok(flowPlan(m, { ...defaults, clear: 0 }).schedule.retries.length > 0);
const starved = flowPlan(m, { ...defaults, prime: 300 }).schedule;
assert.ok(starved.retries.length > adaptive.retries.length);
assert.ok(starved.frames.every((a) => a.front >= slideFace(m, a.angle) - 1e-6));
const limited = flowPlan(m, { ...defaults, lift: 72 }).schedule;
assert.ok(limited.frames.every((a) => a.angle <= 72));
const blocked = flowPlan(m, {
  ...defaults,
  auto: false,
  rpm: 2750,
  other: 190,
  returnHome: 1,
}).schedule;
assert.equal(blocked.events.length, 0);
assert.equal(blocked.stowTime, null);
assert.equal(blocked.reached, null);
console.log(
  "Adaptive lift",
  adaptive.retries.length,
  "retries, reached target at",
  adaptive.reached,
  "s. Slow primer",
  starved.retries.length,
  "retries.",
);
