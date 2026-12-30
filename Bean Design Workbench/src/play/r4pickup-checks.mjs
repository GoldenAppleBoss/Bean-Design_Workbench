// R4F lower transport regressions and an independent live 1 m/s Rapier lane.
// Run from Playground with node r4pickup-checks.mjs. This simulator does not
// certify loaded clearances or a physical climb. All quantities SI.
import { Match, lineup } from "./engine.mjs";
import { syncPayload } from "./drive.mjs";
import assert from "node:assert/strict";
const dt = 1 / 60;
export function pairedLane({
  x0 = -2.3,
  y = 0.63,
  v = 1,
  spacing = 1.44,
  offset = 0,
  yaw = 0,
} = {}) {
  const l = lineup("beforecore");
  l[0].id = "bioturret-r4";
  const m = new Match("beforecore", l, 1833, [], 1),
    b = m.bots[0],
    r = b.r4;
  try {
    m.ticks = 1080;
    m.t = 15;
    m.human = () => {};
    const drive = m.drive.bind(m);
    m.drive = (bot, u) => {
      if (bot === b) drive(bot, u);
    };
    for (const bot of m.bots) if (bot !== b) bot.body.setEnabled(false);
    m.supply[b.team] += b.load;
    r.seeds.length = r.pickup.seeds.length = b.load = 0;
    syncPayload(b);
    b.body.setTranslation({ x: x0, y, z: 0.134 }, true);
    b.x = x0;
    b.y = y;
    r.side = 1;
    const ids = [0, spacing].map((gap, j) => {
      m.supply[b.team]--;
      const p = m.drop(
        x0 + 1.75 + gap,
        y + (j ? -offset : offset),
        0.07366,
        0,
        0,
        0,
        b.team,
      );
      const a = (j ? -yaw : yaw) * 0.5;
      p.body.setRotation({ x: 0, y: 0, z: Math.sin(a), w: Math.cos(a) }, true);
      return p.id;
    });
    let reloadMinAbsYaw = Infinity,
      minGap = Infinity,
      peakLoad = 0,
      maxYaw = 0,
      maxSpeed = 0,
      queue = 0,
      maxHeadDelta = 0,
      prior = b.turretYaw,
      peakOmega = 0;
    for (let i = 0; i < 530; i++) {
      m.step(0, {
        intake: true,
        x: i > 58 ? v / b.speed : 0,
        hood: i === 40,
        score: b.load > 0,
      });
      assert.equal(m.inventory(), 60);
      assert.equal(b.load, r.seeds.length);
      assert(b.load >= 0 && b.load <= 2);
      if (r.shots.length === 1)
        reloadMinAbsYaw = Math.min(reloadMinAbsYaw, Math.abs(b.turretYaw));
      maxHeadDelta = Math.max(maxHeadDelta, Math.abs(prior - b.turretYaw));
      prior = b.turretYaw;
      peakLoad = Math.max(peakLoad, b.load);
      peakOmega = Math.max(peakOmega, Math.abs(b.omega));
      maxSpeed = Math.max(maxSpeed, Math.hypot(b.vx, b.vy));
      maxYaw = Math.max(maxYaw, Math.abs(b.a));
      if (b.load === 2) {
        const [q, p] = r.seeds;
        minGap = Math.min(
          minGap,
          Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) - 0.254,
        );
      }
      if (r.pickup.phase === "Queued") queue += dt;
      if (b.tries >= 2 && !m.flights.length) break;
    }
    return {
      ids,
      reloadMinAbsYaw,
      minGap,
      peakLoad,
      maxYaw,
      maxSpeed,
      queue,
      maxHeadDelta,
      peakOmega,
      hits: b.hits,
      shots: r.shots,
      events: r.events,
      pickups: r.pickup.events.filter(
        (e) => e.what === "receiver" || e.what === "roller",
      ),
    };
  } finally {
    m.dispose();
  }
}
import { createPickup, addPickup, stepPickup } from "./r4pickup.mjs";
export function one({
  m = 0.17,
  layer = 1,
  offset = 0,
  yaw = 0,
  v = 1,
  hold = 0,
  start = 0,
  ax = 0,
  ay = 0,
} = {}) {
  const s = createPickup({ mass: m, layer });
  let p, got, ejected;
  for (let i = 0; i < 550; i++) {
    const t = (i - 45) / 120;
    if (i === 45)
      p = addPickup(
        s,
        start
          ? { x: 0.159, z: 0.258, vx: 0, y: offset, stage: "index" }
          : { x: 0.717, z: 0.07366, vx: -v, y: offset, yaw },
      );
    const q = stepPickup(s, 1 / 120, {
      intake: true,
      canLoad: t >= hold,
      approach: v,
      ax,
      ay,
    });
    if (q.ejected.length) {
      ejected = q.ejected[0];
      break;
    }
    if (q.received) {
      got = q.received;
      break;
    }
  }
  return { got, ejected, p, s };
}
function queueChecks() {
  let passes = 0,
    failures = 0,
    mingap = 1,
    maxQueue = 0;
  for (const m of [0.17, 0.2])
    for (const layer of [1, 5])
      for (const v of [0.97, 1.15])
        for (const delay of [0, 15, 90]) {
          const s = createPickup({ mass: m, layer });
          let received = 0,
            gap = 1,
            qdist = 0,
            late = 0,
            queue = 0,
            wait = delay;
          for (let i = 0; i < 700; i++) {
            if (
              i === 45 ||
              (late === 0 &&
                s.seeds.length === 1 &&
                s.seeds[0].x < 0.299 &&
                wait-- < 1)
            ) {
              if (i !== 45) late = i;
              addPickup(s, { x: 0.717, z: 0.07366, vx: -v, y: 0, fieldId: i });
            }
            if (i > 125 && !late && !s.seeds.length) {
              late = i;
              addPickup(s, { x: 0.717, z: 0.07366, vx: -v, y: 0, fieldId: i });
            }
            const q = stepPickup(s, 1 / 120, {
              intake: true,
              canLoad: received === 0 || i >= 432,
              approach: v,
            });
            if (q.received) received++;
            if (s.seeds.length === 2) {
              const [a, b] = s.seeds;
              gap = Math.min(gap, Math.hypot(a.x - b.x, a.z - b.z) - 0.14732);
            }
            if (i >= 370 && i < 431 && s.seeds.length === 1)
              qdist = Math.max(qdist, Math.abs(s.seeds[0].x - 0.159));
            if (received === 2 || q.ejected.length) break;
          }
          if (received === 2 && gap > 0) passes++;
          else {
            console.log(
              "FAIL",
              m,
              layer,
              v,
              delay,
              s.seeds.map((p) => [p.x, p.z, p.peak]),
              s.phase,
            );
            failures++;
          }
          mingap = Math.min(mingap, gap);
          maxQueue = Math.max(maxQueue, qdist);
        }
  assert.equal(passes, 24);
  assert.equal(failures, 0);
  assert(mingap > 0.18);
  assert(maxQueue < 0.004);
  return { passes, minBroadsideSeparation: mingap, maxQueueError: maxQueue };
}

function intakeChecks() {
  const results = [];
  for (const m of [0.17, 0.2])
    for (const v of [0.65, 1, 1.2, 1.8, 2.175, 3, 4.35])
      for (const yaw of [0, 0.3, -0.3, Math.PI / 2, -Math.PI / 2, Math.PI])
        for (const offset of [0, -0.018, 0.018]) {
          const { s, p, got } = one({ m, v, yaw, offset });
          assert(got && p === got && s.seeds.length === 0);
          assert.equal(p.mask & 24, 24);
          const low = Math.abs(p.y) > 0.003;
          assert(
            Math.abs(p.x + 0.194) < 0.004 &&
              p.z >= (low ? 0.394 : 0.4) &&
              p.z <= (low ? 0.401 : 0.412) &&
              Math.abs(p.vz) < 0.025,
          );
          assert(
            Math.abs(p.y) +
              Math.hypot(0.127 * Math.cos(p.yaw), 0.07366 * Math.sin(p.yaw)) <=
              0.14601,
          );
          assert(Math.max(...s.peakTorque.slice(1, 3)) <= 0.850000001);
          assert(
            Math.max(...s.peakTorque.slice(3)) <= (0.549 * 0.9) / 2 + 1e-8,
          );
          results.push({
            v,
            yaw,
            offset,
            handoff: s.time - 0.375,
            x: p.x,
            y: p.y,
            z: p.z,
            exitYaw: p.yaw,
            compression: s.peak,
          });
        }
  const disabled = createPickup();
  const p = addPickup(disabled, {
    x: 0.159,
    z: 0.258,
    vx: 0,
    stage: "index",
    fieldId: 42,
  });
  for (let i = 0; i < 240; i++) {
    const result = stepPickup(disabled, 1 / 120, {
      intake: true,
      canLoad: true,
      disabled: true,
    });
    assert.equal(result.received, null);
  }
  assert.equal(Math.max(...disabled.peakTorque), 0);
  assert(!disabled.events.some((e) => e.what === "receiver"));
  return {
    passes: results.length,
    maxCompression: Math.max(...results.map((x) => x.compression)),
    slowest: Math.max(...results.map((x) => x.handoff)),
    disabledReceived: false,
  };
}
if (process.argv[1]?.endsWith("r4pickup-checks.mjs")) {
  const intake = intakeChecks(),
    queue = queueChecks();
  const pair = pairedLane();
  assert.equal(pair.hits, 2);
  assert.equal(pair.peakLoad, 2);
  assert(pair.minGap > 0.05 && pair.queue > 0);
  assert.equal(pair.shots.length, 2);
  for (const [i, id] of pair.ids.entries()) {
    const shot = pair.shots[i];
    assert.equal(shot.id, id);
    assert.equal(shot.result, "hit");
    assert.equal(shot.bits, 7);
    assert(
      Math.abs(shot.speed - 1) < 0.02 && Math.abs(shot.exitSpeed - 1) < 0.02,
    );
    assert(
      pair.events.some(
        (e) =>
          e.id === id && e.what === "mouth" && Math.abs(e.speed - 1) < 0.02,
      ),
    );
    assert.deepEqual(
      pair.pickups.filter((e) => e.id === id).map((e) => e.what),
      ["roller", "receiver"],
    );
  }
  assert(pair.maxHeadDelta <= 3.5 * dt + 1e-6);
  assert(pair.reloadMinAbsYaw > 0.1);
  assert(pair.maxYaw < 0.01);
  console.log(JSON.stringify({ intake, queue, pair }, null, 2));
}
