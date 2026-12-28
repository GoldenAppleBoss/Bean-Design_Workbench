// Deterministic model, renderer, editor and persistence regression suite.
// No network, app storage, or browser is needed.
import fs from "node:fs";
import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";
import { createHash } from "node:crypto";
const read = (f) => fs.readFileSync("src/" + f, "utf8");
const DB = JSON.parse(
  gunzipSync(
    fs.readFileSync("dist/" + JSON.parse(read("assets.json")).database),
  ),
);
const key = "bean.studio.1",
  copy = structuredClone;
const code = [
  read("stream.js"),
  read("design-review.js"),
  read("studio.js").split("WB.brief.studio_mode=")[0],
  "return Studio",
].join("\n");
const launch = Function(
  "DB",
  "localStorage",
  "toast",
  "$",
  "reviewId",
  "document",
  "window",
  "state",
  "downloadBlob",
  "requestAnimationFrame",
  "cancelAnimationFrame",
  "esc",
  code,
);
let sequence = 0;
function boot(initial = null) {
  const data =
      initial instanceof Map
        ? initial
        : new Map(initial === null ? [] : [[key, initial]]),
    notices = [],
    files = [],
    frames = new Map(),
    events = {};
  const input = {},
    state = { tab: "test" },
    right = { innerHTML: "", scrollTop: 0, querySelectorAll: () => [] };
  const dialog = {
    showModal() {
      this.open = true;
    },
    close() {
      this.open = false;
    },
  };
  const elm = { "#st-right": right, "#st-pop": dialog, "#view": {} };
  const $ = (k) => elm[k] || null;
  const document = {
    addEventListener() {},
    createElement() {
      return Object.assign(input, { click() {} });
    },
  };
  const window = {
    addEventListener(k, h) {
      events[k] = h;
    },
    devicePixelRatio: 1,
  };
  const localStorage = {
    getItem: (k) => data.get(k) ?? null,
    setItem(k, v) {
      data.set(k, v);
    },
    removeItem: (k) => data.delete(k),
  };
  const S = launch(
    DB,
    localStorage,
    (m) => notices.push(m),
    $,
    () => "test-" + ++sequence,
    document,
    window,
    state,
    (...f) => files.push(f),
    (fn) => {
      frames.set(++sequence, fn);
      return sequence;
    },
    (id) => frames.delete(id),
    (v) => String(v ?? "").replaceAll("<", "&lt;"),
  );
  function flush() {
    for (const [id, f] of frames) {
      frames.delete(id);
      f(0);
    }
  }
  async function load(obj, size) {
    state.tab = "home";
    S.act("import");
    const s = typeof obj === "string" ? obj : JSON.stringify(obj);
    input.files = [
      { size: size ?? s.length, name: "board.json", text: async () => s },
    ];
    await input.onchange();
    state.tab = "test";
  }
  return {
    S,
    load,
    notices,
    files,
    data,
    state,
    dialog,
    right,
    events,
    localStorage,
    flush,
    document,
    elm,
  };
}
const close = (x, y, e = 1e-5) =>
  assert.ok(Math.abs(x - y) < e, `${x} differs from ${y}`);
const { S } = boot();
const board = () => copy(S.board());
// Old samples must not reappear via recovery, even if renamed or copied.
{
  const draft = S.preset(5),
    gone = { ...S.preset(5), heist: true, name: draft.name },
    retained = S.preset(3);
  const old = {
    ...board(),
    list: [gone, draft, { ...gone, id: "old-copy" }, retained],
    i: 3,
    j: 1,
  };
  const prior = { ...old, i: 0, j: 3 };
  const state = new Map([
    [key, JSON.stringify(old)],
    [key + ".previous", JSON.stringify(prior)],
    ["other", "preserve"],
  ]);
  for (const c of old.list)
    for (const p of ["bean.onshape.1.", "bean.onshape-workspace.1."])
      state.set(p + c.id, "link");
  const migrated = boot(state);
  for (const k of [key, key + ".previous"]) {
    const b = JSON.parse(state.get(k));
    assert.deepEqual(b.list, [draft, retained]);
    assert.ok(b.list[b.i] && b.list[b.j] && b.i !== b.j);
  }
  assert.equal(migrated.S.board().i, 1);
  assert.equal(migrated.S.board().j, 0);
  for (const p of ["bean.onshape.1.", "bean.onshape-workspace.1."]) {
    assert.equal(state.has(p + gone.id), false);
    assert.equal(state.has(p + "old-copy"), false);
    assert.equal(state.get(p + draft.id), "link");
  }
  assert.equal(state.get("other"), "preserve");
  const after = structuredClone(state);
  boot(state);
  assert.deepEqual(state, after);
  assert.throws(() => migrated.S.validate(gone), /no longer available/);
  await migrated.load([gone]);
  assert.match(migrated.notices.at(-1), /no longer available/);
  const alone = boot(JSON.stringify({ ...old, list: [gone], i: 0, j: 0 }));
  assert.deepEqual(
    alone.S.board().list.map((c) => c.id),
    board().list.map((c) => c.id),
  );
  const broken = new Map([
    [key, "{invalid"],
    [key + ".previous", JSON.stringify(prior)],
  ]);
  boot(broken);
  assert.equal(broken.get(key), "{invalid");
  assert.equal(JSON.parse(broken.get(key + ".previous")).list.length, 2);
  console.log(
    "Saved boards, backups, imports, same-name drafts and link isolation verified.",
  );
}
assert.deepEqual(
  board().list.map((c) => c.id),
  boot()
    .S.board()
    .list.map((c) => c.id),
);
for (const c of [...board().list, S.preset(5)]) {
  S.validate(c);
  const sweep = S.sweep(c),
    r = S.stats(c);
  assert.equal(sweep.stations.length, 55);
  assert.equal(S.sweep(c), sweep);
  for (const [i, st] of sweep.stations.entries()) {
    close(st.pct, (100 * i) / 54);
    for (const k of ["height", "floor", "front", "rear", "left", "right"]) {
      assert.ok(Number.isFinite(st[k]));
      if (i === 54)
        close(
          sweep.peak[k][k],
          Math[k === "floor" ? "min" : "max"](
            ...sweep.stations.map((x) => x[k]),
          ),
        );
    }
    if (i % 27 === 0) close(st.height, r.tops[i / 27]);
  }
  close(sweep.stations.at(-1).front, r.extension);
  assert.equal(
    sweep.stations
      .filter((_, i) => i % 27 === 0)
      .reduce((sum, st) => sum + st.collisions, 0),
    r.over.length,
  );
  assert.equal(
    sweep.stations.reduce((sum, st) => sum + st.collisions, 0),
    sweep.pairs.reduce((sum, p) => sum + p.count, 0),
  );
  assert.doesNotMatch(S.scad(c), /NaN|undefined|Infinity/);
  assert.doesNotMatch(S.thumb(c), /NaN|undefined|Infinity/);
  for (const [i, p] of S.output(c).slice(-c.parts.length).entries()) {
    if (!c.parts.length) break;
    const raw = c.parts[i];
    p.start.forEach((e, n) => close(e, raw.start[n], 0.00006));
    p.end.forEach((e, n) => close(e, raw.end[n], 0.00006));
  }
}
const arm = S.preset(3),
  armSweep = S.sweep(arm);
assert.ok(
  armSweep.peak.front.front > 8.29 && armSweep.stations.at(-1).front < 5.05,
);
assert.ok(armSweep.pairs.some((v) => !v.overview));
arm.parts[0].size[0] += 1;
assert.notEqual(S.sweep(arm), armSweep);
const reference = S.preset(0),
  m = DB.designExample.master;
assert.ok(S.stats(reference).f);
assert.equal(S.sweep(reference).pairs.length, 0);
reference.q.burst = 0;
reference.q.nip = 0;
for (const b of S.fixed(reference, 1, true).parts)
  if (m.poses[5].moves[b.id])
    assert.deepEqual(b.center, m.poses[5].moves[b.id].center);
reference.delta.pickup = [-1, 0, 0];
assert.equal(S.stats(reference).f, null);
assert.equal(S.fixed(reference, 1, true).payload, null);
assert.ok(
  S.sweep(reference).pairs.every((p) => p.a === "pickup" || p.b === "pickup"),
);
console.log(
  "55 stations per preset, transient pivot contacts, CAD payload poses, model/view exports",
);

// A moving 1-inch block passes a fixed block only around 25% deployment.
const probe = S.preset(5);
const box = (name, x, y, z, to = x) => ({
  name,
  shape: "box",
  role: "structure",
  size: [1, 1, 1],
  start: [x, y, z],
  end: [to, y, z],
  a: 0,
  b: 0,
});
probe.parts = [box("moving", -10, 0, 40, 10), box("fixed", -5, 0, 40)];
assert.equal(S.stats(probe).over.length, 0);
assert.equal(S.sweep(probe).pairs.length, 1);
assert.equal(S.sweep(probe).pairs[0].overview, false);
const pair = S.fixed(probe, 0).parts.slice(-2),
  g = S.measure(...pair);
close(g.distance, 5);
close(g.lowerBound, 4);
assert.deepEqual(g.delta, [5, 0, 0]);
const cyl = (x) => ({
  ...box("wheel", x, 0, 40 + x),
  shape: "roller",
  size: [2, 1, 2],
});
probe.parts = [cyl(0), cyl(1.5)];
assert.equal(S.sweep(probe).pairs.length, 0);
probe.parts[1] = cyl(1.4);
assert.equal(S.sweep(probe).pairs.length, 1);
probe.parts = [box("thin sheet", 0, 0, 40), box("test", 0, 0, 40)];
probe.parts[0].size[0] = 0.01;
assert.equal(S.sweep(probe).pairs.length, 1);
probe.parts = [box("large box", -200, 200, -200)];
probe.parts[0].size = [200, 200, 200];
assert.ok(S.sweep(probe).peak.floor.floor < -299);
assert.ok(S.sweep(probe).peak.left.left > 280);
// Compare analytical world extents to independently rotated surface samples.
for (const shape of ["roller", "post", "wheel", "box"])
  for (let angle = -360; angle <= 360; angle += 5) {
    const axis = { roller: 1, post: 2, wheel: 0 }[shape],
      size = [2, 2, 2];
    if (axis != null) size[axis] = 6;
    const C = Math.cos((angle * Math.PI) / 180),
      T = Math.sin((angle * Math.PI) / 180);
    const { lo, hi } = S.envelope({
      center: [0, 0, 0],
      size: size.map((x) => x * 25.4),
      angles: [0, angle, 0],
      shape,
    });
    const ext = [0, 0, 0];
    for (let i = 0; i < 360; i += 5)
      for (const side of [-1, 1]) {
        const p = (i * Math.PI) / 180,
          v =
            shape === "box"
              ? [side, 1, i < 180 ? 1 : -1]
              : [Math.cos(p), Math.sin(p)];
        if (shape !== "box") v.splice(axis, 0, side * 3);
        const [x, y, z] = v;
        [C * x + T * z, y, C * z - T * x].forEach(
          (r, j) => (ext[j] = Math.max(ext[j], Math.abs(r))),
        );
      }
    for (let j = 0; j < 3; j++) {
      close(-lo[j], ext[j]);
      close(hi[j], ext[j]);
    }
  }
console.log(
  "580 oriented shapes, thin panels, cylinder separation, center distances and 3-pose blind spot",
);

// A shared Y pivot preserves the interface and the stowed geometry.
const link = S.preset(5);
link.parts = [
  box("arm L", 10, 4, 10),
  box("arm R", 10, -4, 10),
  { ...box("roller support", 0, 0, 5), role: "intake" },
];
const before = copy(link);
const pivot = S.transform(link, 0, "pivot", [0, 10, -90], true);
assert.deepEqual(link, before);
assert.deepEqual(pivot[2], link.parts[2]);
for (const b of pivot.slice(0, 2)) {
  close(b.end[0], 0);
  close(b.end[2], 20);
  assert.equal(b.b, -90);
}
link.parts = pivot;
const arc = S.fixed(link, 0.5).parts.at(-3);
close(arc.center[0] / 25.4, Math.sqrt(50));
close(arc.center[2] / 25.4, 10 + Math.sqrt(50));
assert.throws(() => S.transform(link, 0, "translate", [0, 0, 200], true));
assert.throws(() => S.transform(link, 0, "pivot", [0, 0, 361], true));
const moved = S.transform(link, 0, "translate", [-4, 2, 8], false);
assert.deepEqual(moved[0].hinge, [-4, 18, -90]);
assert.deepEqual(moved[1], pivot[1]);
assert.throws(() => S.fixed(link, 1.05));
assert.throws(() => S.fixed(link, NaN));
console.log("Pivot arcs, grouped motion, offsets and bounds");

// Recovery, bounded undo, stale-tab protection and schema validation.
const legacy = board();
legacy.list = [legacy.list[0]];
legacy.i = legacy.j = 0;
delete legacy.referenceRevision;
delete legacy.list[0].revision;
legacy.list[0].name = "Dumper E";
delete legacy.list[0].q.accel;
const restored = boot(JSON.stringify(legacy)).S.board();
assert.equal(restored.list.length, 2);
assert.equal(restored.list[1].revision, "E");
assert.equal(restored.i, 0);
assert.equal(new Set(restored.list.map((c) => c.id)).size, 2);
const lace = board();
lace.list[0].omit = ["r_lace0"];
lace.list[0].delta = { l_lace1: [0, 1, 0] };
lace.list[0].q.delay = 120;
const migrated = boot(JSON.stringify(lace)).S.board().list[0];
assert.deepEqual(migrated.omit, ["r_track_0_base"]);
assert.deepEqual(migrated.delta.l_track_1_base, [0, 1, 0]);
for (const broken of ["", "[", "{}", "null", "[]"]) {
  const f = boot(broken);
  f.S.edit("name", "Recovery");
  assert.equal(f.data.get(key), broken);
  assert.match(f.notices.at(-1), /unreadable/);
}
const fixture = boot();
fixture.S.choose(1);
fixture.S.act("fork");
const active = () => fixture.S.board().list[fixture.S.board().i];
const orig = copy(active());
fixture.S.edit("name", "Revised");
fixture.S.act("undo");
assert.deepEqual(active(), orig);
fixture.S.act("redo");
assert.equal(active().name, "Revised");
assert.equal(
  JSON.parse(fixture.data.get(key + ".previous")).list.at(-1).name,
  orig.name,
);
fixture.S.edit("frame0", NaN);
assert.equal(active().frame[0], orig.frame[0]);
fixture.S.edit("limit0", 22);
fixture.S.edit("limit1", 0);
assert.deepEqual(active().checkLimits, [22, 0]);
fixture.S.edit("limit0", null);
assert.deepEqual(active().checkLimits, [null, 0]);
fixture.S.edit("limit0", -1);
assert.deepEqual(active().checkLimits, [null, 0]);
fixture.S.act("undo");
fixture.S.edit("name", "Other");
fixture.S.act("redo");
assert.equal(active().name, "Other");
fixture.data.set(key, "newer write");
fixture.S.edit("name", "Session edit");
assert.equal(fixture.data.get(key), "newer write");
assert.match(fixture.notices.at(-1), /another tab/);
const full = boot();
full.localStorage.setItem = () => {
  throw Error("Quota reached");
};
full.S.edit("name", "Retained");
assert.equal(full.S.board().list[0].name, "Retained");
assert.match(full.notices.at(-1), /Session only/);
const F = boot();
for (let i = 0; i < 44; i++) F.S.edit("name", "Revision " + i);
for (let i = 0; i < 44; i++) F.S.act("undo");
assert.equal(F.S.board().list[0].name, "Revision 7");
for (const mutation of [
  (c) => (c.parts[0].size[0] = 0),
  (c) => (c.path = [[1, 2, 3]]),
  (c) =>
    (c.path = [
      [0, 0, 0],
      [201, 0, 0],
    ]),
  (c) => (c.parts[0].role = ["intake"]),
  (c) => (c.parts[0].shape = "post"),
  (c) => (c.dof = -1),
  (c) => (c.frame = [-1, 0, 3]),
  (c) => (c.name = " "),
  (c) => (c.parts[0].hinge = [1, 2]),
  (c) => (c.checkLimits = ["bad", null]),
  (c) => (c.pins = [{}]),
  (c) => (c.reviewItems = [null]),
]) {
  const c = S.preset(1);
  mutation(c);
  assert.throws(() => S.validate(c));
}
const saved = board();
saved.list[0].name = "Incoming";
const imp = boot();
await imp.load(saved);
assert.ok(imp.dialog.open);
assert.equal(imp.S.board().list.length, 5);
imp.S.act("merge");
assert.equal(imp.S.board().list.length, 10);
assert.equal(new Set(imp.S.board().list.map((c) => c.id)).size, 10);
imp.S.act("undo");
assert.equal(imp.S.board().list.length, 5);
await imp.load(saved);
imp.S.act("replace");
assert.equal(imp.S.board().list[0].name, "Incoming");
imp.S.act("undo");
assert.equal(imp.S.board().list[0].name, "Dumper F");
await imp.load(saved, 5000001);
assert.match(imp.notices.at(-1), /5 MB/);
await imp.load([S.preset(1)]);
assert.equal(imp.S.board().list.length, 6);
const heavy = Array.from({ length: 43 }, () => S.preset(5));
for (const c of heavy)
  c.parts = Array.from({ length: 100 }, (_, i) => box("test " + i, i, 0, 20));
await imp.load(heavy);
assert.equal(imp.S.board().list.length, 49);
const snap = JSON.stringify(imp.S.board());
await imp.load([S.preset(2)]);
assert.equal(JSON.stringify(imp.S.board()), snap);
imp.S.act("fork");
assert.equal(JSON.stringify(imp.S.board()), snap);
imp.S.act("save");
assert.deepEqual(JSON.parse(imp.files.at(-1)[0]), imp.S.board());
imp.S.act("motion");
assert.equal(imp.files.at(-1)[0].split("\r\n").length, 56);
imp.S.edit("name", "   =-5");
imp.S.act("metrics");
assert.ok(imp.files.at(-1)[0].includes("'=-5"));
assert.doesNotMatch(imp.files.at(-1)[0], /undefined|NaN/);
console.log(
  "Legacy boards, 36 undo levels, stale tabs, quota, merge/replace, 49-concept and 100-part limits",
);

// Exercise the real software depth rasterizer on an in-memory RGBA buffer.
// The spy consumes frames and events, without DOM or browser automation.
const r = boot(),
  handlers = new Map(),
  hashes = [];
const canvas = {
  clientWidth: 240,
  clientHeight: 160,
  addEventListener: (k, h) => handlers.set(k, h),
  removeEventListener: (k) => handlers.delete(k),
  getBoundingClientRect() {
    return { width: 240, height: 160, left: 0, top: 0 };
  },
  focus() {},
  setPointerCapture() {},
  getContext() {
    return {
      scale() {},
      createImageData: (w, h) => ({ data: new Uint8Array(4 * w * h) }),
      putImageData: ({ data }) => {
        assert.ok(data.some(Boolean));
        hashes.push(createHash("sha256").update(data).digest("hex"));
      },
    };
  },
};
const preview = r.S.preview(canvas);
r.flush();
preview.pose(0);
r.flush();
preview.pose(100);
r.flush();
assert.notEqual(hashes[0], hashes[1]);
assert.equal(hashes[0], hashes[2]);
const event = {
  clientX: 120,
  clientY: 90,
  preventDefault() {},
  deltaY: -80,
  button: 0,
  pointerId: 4,
};
handlers.get("wheel")(event);
r.flush();
assert.notEqual(hashes[0], hashes.at(-1));
handlers.get("pointerdown")(event);
handlers.get("pointermove")({ ...event, clientX: 200 });
handlers.get("pointerup")(event);
r.flush();
assert.notEqual(hashes[3], hashes.at(-1));
preview.fit();
r.flush();
assert.equal(hashes[0], hashes.at(-1));
handlers.get("keydown")({ ...event, key: "ArrowLeft" });
r.flush();
assert.notEqual(hashes[0], hashes.at(-1));
preview.refresh();
preview.dispose();
r.flush();
assert.equal(handlers.size, 0);
assert.equal(hashes.length, 7);
console.log(
  "Reference depth renderer, deterministic orbit/zoom, keyboard, disposal",
);

// Exercise active inspector handlers against a minimal DOM contract. The
// model renderer above covers the actual projection, this checks editor state.
const h = boot();
h.S.choose(3);
h.state.tab = "home";
const noOp = () => {},
  ctx = new Proxy(
    { measureText: (t) => ({ width: t.length * 7 }) },
    { get: (o, k) => o[k] || noOp },
  );
const surface = {
  ...canvas,
  getContext() {
    return {
      ...ctx,
      scale() {},
      createImageData: (w, h) => ({ data: new Uint8Array(w * h * 4) }),
      putImageData() {},
      save: noOp,
      restore: noOp,
      beginPath: noOp,
      moveTo: noOp,
      lineTo: noOp,
      stroke: noOp,
      fill: noOp,
      arc: noOp,
      setLineDash: noOp,
      fillRect: noOp,
      fillText: noOp,
    };
  },
};
Object.assign(h.elm, {
  ".st-tray": { querySelector: () => null },
  "#stage0": surface,
  "#stage1": surface,
  "#st-play": {},
  "#st-position": {},
  "#st-slide": {},
  "#st-route": {},
  "#st-route-error": {},
  "#st-shift-group": { value: "one" },
  "#st-shift-error": {},
});
h.document.body = { classList: { add() {}, remove() {} } };
h.S.start();
h.flush();
assert.match(h.elm["#view"].innerHTML, /study-jump/);
h.S.act("check");
assert.match(h.right.innerHTML, /Motion envelope/);
assert.match(h.right.innerHTML, /transient/);
h.S.act("pair-0");
h.flush();
assert.match(h.right.innerHTML, /Center distance/);
h.S.act("pick", "p0");
h.S.act("measure", "p1");
h.flush();
assert.match(h.right.innerHTML, /Box gap/);
h.S.act("pose", "50");
h.flush();
assert.equal(h.elm["#st-position"].textContent, "50%");
h.S.act("pose", "350");
assert.equal(h.elm["#st-position"].textContent, "Working");
h.S.act("mirror");
const c = h.S.board().list[3];
assert.equal(c.parts.at(-1).start[1], -c.parts[0].start[1]);
h.S.act("undo");
h.S.act("compare");
h.flush();
assert.match(h.elm["#view"].innerHTML, /Peak extension/);
assert.match(h.elm["#view"].innerHTML, /id="stage1"/);
h.S.act("compare");
h.S.act("units");
h.S.act("pick", "p0");
h.S.act("translate");
for (const i of [0, 1, 2]) h.elm["#st-shift" + i] = { valueAsNumber: i * 25.4 };
const p0 = copy(h.S.board().list[3].parts[0]);
h.S.act("apply-translate");
assert.deepEqual(
  h.S.board().list[3].parts[0].start,
  p0.start.map((x, i) => x + i),
);
h.S.act("route");
h.elm["#st-route"].value = "0,0,0\n0,0,";
h.S.act("apply");
assert.ok(h.dialog.open);
assert.match(h.elm["#st-route-error"].textContent, /point 2/);
h.elm["#st-route"].value = "0 0 0\n25.4, 25.4, 25.4";
h.S.act("apply");
assert.deepEqual(h.S.board().list[3].path, [
  [0, 0, 0],
  [1, 1, 1],
]);
assert.equal(h.dialog.open, false);
h.S.act("export");
assert.match(h.dialog.innerHTML, /Onshape handoff/);
h.S.leave();
h.flush();
assert.equal(handlers.size, 0);
assert.deepEqual(h.notices, []);
console.log(
  "Editor checks, pair inspection, mirrored parts, linked views, units and manual path edits",
);

// Seeded angular travel and branch churn. These checks exercise mid-stroke
// geometry, not just endpoints, and never depend on host random numbers.
let seed = 1833;
function random() {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 2 ** 32;
}
for (let n = 0; n < 128; n++) {
  const c = S.preset(5),
    travel = 2 * random() * 340 - 340;
  c.parts = Array.from({ length: 5 }, (_, i) =>
    box(
      "sample " + i,
      20 * random() - 10,
      20 * random() - 10,
      10 + 20 * random(),
    ),
  );
  const X = 10 * random() - 5,
    Z = 25 * random();
  c.parts = S.transform(c, 0, "pivot", [X, Z, travel], true);
  const centers = (t) =>
    S.fixed(c, t)
      .parts.slice(-5)
      .map((b) => b.center.map((v) => v / 25.4));
  const initial = centers(0);
  for (let j = 0; j <= 12; j++) {
    const later = centers(j / 12);
    for (let i = 0; i < 5; i++) {
      const radius = ([x, , z]) => Math.hypot(x - X, z - Z);
      close(radius(later[i]), radius(initial[i]));
      close(later[i][1], initial[i][1]);
      const gap = (a, b) => Math.hypot(...a.map((u, i) => u - b[i]));
      close(gap(later[i], later[0]), gap(initial[i], initial[0]));
    }
  }
}
const churn = boot();
for (let i = 0; i < 500; i++) {
  const B = churn.S.board(),
    j = Math.floor(random() * B.list.length);
  switch (i % 8) {
    case 0:
      churn.S.choose(j);
      break;
    case 1:
      churn.S.edit("name", "Cycle " + i);
      break;
    case 2:
      churn.S.edit("motors", i % 61);
      break;
    case 3:
      if (B.list.length < 20) churn.S.act("fork");
      break;
    case 4:
      churn.S.act("undo");
      break;
    case 5:
      churn.S.act("redo");
      break;
    case 6:
      churn.S.edit("dof", i % 60);
      break;
    case 7:
      churn.S.choose(j);
      break;
  }
  const next = churn.S.board();
  assert.equal(new Set(next.list.map((c) => c.id)).size, next.list.length);
  if (churn.data.has(key))
    assert.equal(JSON.stringify(next), churn.data.get(key));
  assert.ok(next.list[next.i] && next.list[next.j]);
  assert.notEqual(next.i, next.j);
}
assert.equal(churn.notices.length, 0);
assert.equal(S.sweep(restored.list[1]).stations.length, 55);
assert.ok(S.stats(restored.list[1]).tops.every(Number.isFinite));
console.log(
  "128 rigid swing groups, 8,320 part positions and 500 mixed board operations",
);
