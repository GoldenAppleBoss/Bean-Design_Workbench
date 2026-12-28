import { frameCamera, home, preset, displayBot } from "./cameras.mjs";
import { cad, heist } from "./models.mjs";
import { readFileSync } from "node:fs";
import { Match } from "./engine.mjs";
import { fieldVolume, follow, clearance } from "./chase.mjs";
import { Vector3 as V, PerspectiveCamera } from "three";
import assert from "node:assert/strict";
const root = new URL(
  import.meta.url.includes("/Arena/")
    ? "../WB/.sites-checkout/dist/play/"
    : "../../dist/play/",
  import.meta.url,
);
globalThis.fetch = async (url) =>
  new Response(readFileSync(new URL(url, root)));
const pose = {
  tickX: 0,
  midX: 2,
  x: 3,
  tickY: -1,
  midY: -2,
  y: -3,
  tickAngle: 3.1,
  midA: -3.1,
  a: -3,
};
assert(Math.abs(displayBot(pose, 0.25).a - Math.PI) < 1e-8);
assert.equal(displayBot(pose, 0.5).x, 2);
assert.equal(displayBot(pose, 0.75).y, -2.5);
assert.equal(pose.x, 3);
for (const key of ["heist", "reef", "rebuilt"]) {
  const m = new Match(key),
    obj = key === "heist" ? heist(m) : await cad(key);
  const t = performance.now(),
    mask = fieldVolume(obj),
    elapsed = performance.now() - t;
  const b = m.bots[0],
    eye = new PerspectiveCamera(),
    v = new V();
  for (const aspect of [1.1, 1.91, 2.8])
    for (const mode of Object.keys(preset))
      for (const [seat, bot] of m.bots.entries()) {
        const camera = new PerspectiveCamera(37, aspect, 0.033, 360);
        const state = {
          camera,
          el: { clientHeight: 440 },
          sim: m,
          seat,
          focus: new V(),
          mode,
          volume: mask,
        };
        camera.up.set(0, 0, 1);
        home(state);
        frameCamera(state, seat, false, 1 / 60);
        const report = key + " " + mode + " " + seat + " " + aspect;
        assert(
          [
            ...camera.position.toArray(),
            state.heading,
            ...camera.projectionMatrix.elements,
          ].every(Number.isFinite),
          report,
        );
        if (mode === "Top" || mode === "Broadcast") {
          for (const x of [-m.g.x, m.g.x])
            for (const y of [-m.g.y, m.g.y])
              for (const z of [0, 1.06]) {
                const p = new V(x, y, z).project(camera);
                assert(
                  Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) < 1,
                  report + " " + p.toArray(),
                );
              }
        } else if (mode === "Follow" || mode === "Chase") {
          const p = state.focus.clone().project(camera);
          assert(
            Math.abs(p.x) < 0.43 && p.y < 0 && p.y > -0.48,
            report + " " + p.toArray(),
          );
          const frame = state.rigHeading;
          state.shown = [];
          state.shown[seat] = { ...bot, intaking: true, shooting: false };
          frameCamera(state, seat, false, 1 / 60);
          assert.equal(state.rigHeading, frame);
          if (mode === "Follow") {
            assert(
              Math.abs(p.x) < 0.005 && Math.abs(p.y + 0.092) < 0.005,
              "follow centred " + report,
            );
            state.volume = null;
            for (let j = 0; j < 20; j++) {
              state.shown[seat].y = bot.y + Math.min(j, 20 - j) * 0.067;
              state.shown[seat].a += 0.082;
              frameCamera(state, seat, false, 1 / 60);
              const onScreen = state.focus.clone().project(camera);
              assert(
                Math.abs(onScreen.x) < 0.02 &&
                  Math.abs(onScreen.y + 0.092) < 0.02,
                "strafe framing " + report,
              );
              const dir = camera.getWorldDirection(new V());
              assert(
                Math.abs(dir.y) < 1e-5 && dir.x * bot.s < 0,
                "strafe changed field heading " + report,
              );
            }
          }
          state.flip = 1;
          state.snap = true;
          frameCamera(state, seat, false, 1 / 60);
          assert(Math.cos(state.rigHeading - frame) < -0.999, report);
        } else if (mode === "Driver") {
          const p = new V(bot.x, bot.y, 0.45).project(camera);
          assert(
            Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) < 1,
            report + " " + p.toArray(),
          );
          const pos = camera.position.clone();
          state.shown = [];
          state.shown[seat] = { ...bot, y: bot.y + 0.5 };
          frameCamera(state, seat, false, 1 / 60);
          assert(camera.position.equals(pos), report);
        }
      }
  let stuck = 0,
    worst = 0;
  if (key === "rebuilt") {
    const hub = clearance(mask, new V(5.5, 0, 0.8), new V(-1, 0, 0), 4);
    const beam = clearance(mask, new V(5.5, 3.44, 0.61), new V(-1, 0, 0), 4);
    assert(hub < 1.36 && beam < 1.96 && hub > 0.63 && beam > 1.06);
    console.log("Hub", hub, "m. Trench beam", beam, "m.");
  }
  const tests =
    key === "rebuilt"
      ? [
          [5.44, 0, 0],
          [4.9, 3.39, 3.3],
          [4.4, -3.39, 2.1],
          [5.9, -2.4, 3.4],
          [7.45, 1.98, 0],
        ]
      : key === "heist"
        ? [
            [4.14, 0, 0],
            [3.4, 2.8, 1],
          ]
        : [
            [2.41, 0, 0],
            [1.4, 2.75, 1],
          ];
  for (const [x, y, travel] of tests) {
    let close = 0;
    for (let i = 0; i < 360; i++) {
      const old = eye.position.clone(),
        focus = new V(x - (i * travel) / 360, y, 0.58);
      follow(
        eye,
        focus,
        mask,
        [],
        b,
        (Math.PI * 2 * i) / 170,
        0.38,
        3.94,
        i === 0,
      );
      const q = eye.position;
      assert(q.toArray().every(Number.isFinite));
      const d = old.distanceTo(q);
      if (i && d > 0.0001)
        assert(
          clearance(mask, old, v.subVectors(q, old).normalize(), d) + 0.00001 >=
            d,
          "swept camera intersects " + key + " " + i,
        );
      if (q.distanceTo(focus) < 0.7) close++;
      worst = Math.max(worst, q.distanceTo(focus));
      if (i && d < 0.0001) stuck++;
    }
    assert(close < 4, "camera inside robot " + key + " " + [x, y, close]);
  }
  console.log(
    key,
    Math.round(elapsed),
    "ms to index. Longest boom",
    worst.toFixed(2),
    "m, stationary frames",
    stuck,
  );
  m.dispose();
}
