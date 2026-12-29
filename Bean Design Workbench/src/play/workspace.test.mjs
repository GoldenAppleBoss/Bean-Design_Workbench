import assert from "node:assert/strict";
import { test } from "node:test";
import { settings, remember, prefs } from "./workspace.mjs";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

test("scrubbing the physics timeline dispatches the requested frame without fitting the view", () => {
  const host = readFileSync(
    new URL("./physics-host.mjs", import.meta.url),
    "utf8",
  );
  const seek = host.match(/function seek\(n\) \{[\s\S]+?\n    \}/)[0];
  const range = new EventTarget(),
    frames = [];
  range.addEventListener("input", () => frames.push(range.value));
  const context = {
    slider: () => range,
    doc: { defaultView: { Event } },
    frameOnyx: () => assert.fail("unexpected camera reset"),
  };
  runInNewContext(seek, context);
  for (const frame of [0, 12, 13, 12, 42, 0]) context.seek(frame);
  assert.deepEqual(frames, [0, 12, 13, 12, 42, 0]);
});

test("only common controls persist across model changes", () => {
  const saved = {
    edges: false,
    ortho: false,
    colour: 3,
    speed: 0.25,
    sensitivity: 0.55,
    loop: true,
    auto: false,
    fit: false,
    tree: false,
    readouts: false,
  };
  assert.deepEqual(
    settings({
      ...saved,
      selected: 22,
      pose: { arm: 60 },
      run: "burst",
      hidden: ["battery"],
      model: "dumper",
    }),
    saved,
  );
  remember(saved);
  remember({ loop: false });
  assert.deepEqual(prefs, { ...saved, loop: false });
});
test("malformed stored values revert to supported defaults", () => {
  assert.deepEqual(
    settings({
      speed: 0,
      auto: 1,
      tree: "false",
      sensitivity: -1,
      colour: 20,
      loop: null,
    }),
    settings(null),
  );
});
test("the standard and detailed modes have one transport definition", () => {
  const text = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
  for (const name of ["./physics-host.mjs", "./review.mjs"]) {
    assert.match(text(name), /timeline\(/);
    assert.match(text(name), /frameButtons\(/);
    assert.doesNotMatch(text(name), /innerHTML=.*Sequence frame/);
  }
  assert.doesNotMatch(
    text("./inspect.mjs"),
    /location\.replace\(['"](?:Onyx|lightning)/,
  );
  assert.doesNotMatch(text("./summit-c.mjs"), /showModal\(/);
});
