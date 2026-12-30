import assert from "node:assert/strict";
import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { Script, runInNewContext } from "node:vm";
import * as T from "three";
import { STLExporter } from "three/addons/exporters/STLExporter.js";
import { stlSolids } from "./solids.mjs";
import { importModel } from "./cad-manager.mjs";
import { assemble, signals, preview, cycle } from "./articulate.mjs";
import { allowed, populate } from "./registry.mjs";
import { coverRevisions } from "../cover-index.mjs";
import { families, listingVersion } from "./garage.mjs";
import { games, lineup, Match, library } from "./engine.mjs";
const read = (path) => fs.readFileSync(new URL(path, import.meta.url));
const ctx = {
  COVER_REVISIONS: coverRevisions,
  SECURE: JSON.parse(read("../secure.json")),
  LOW: JSON.parse(read("../lowline.json")),
  CLIMB: JSON.parse(read("../climb.json")),
  RELAY_DATA: JSON.parse(read("../relay-assets.json")),
};
runInNewContext(
  read("../cad-projects.js").toString() +
    read("../organize.js") +
    ";this.Hub=Hub",
  ctx,
);
const fixtures = { board: () => ({ list: [] }), preset: () => ({}) };
const data = families(ctx.Hub, fixtures, library, { families: {}, studio: {} });
assert.equal(data.lowline.all.length, 7);
const summit = data.lowline.current;
assert.equal(summit.id, "summit");
assert.equal(summit.label, "Lowline Summit H");
assert.equal(summit.count, 1237);
assert.equal(data.biobean.current.count, 2171);
assert.deepEqual(Array.from(summit.clips, (c) => c[5].url).sort(), [
  "assets/lowline/summit-h.html?run=feed",
  "assets/lowline/summit-h.html?run=high",
]);
const pinned = families(ctx.Hub, fixtures, library, {
  families: { lowline: { active: "h2" } },
  studio: {},
}).lowline;
assert.equal(listingVersion(pinned, "mine", "", library).id, "h2");
assert.equal(listingVersion(pinned, "models", "", library), undefined);
for (const scope of ["mine", "models"]) {
  for (const term of ["summit h", "Lowline Summit H", "  SUMMIT  "])
    assert.equal(listingVersion(pinned, scope, term, library).id, "summit");
  assert.equal(listingVersion(pinned, scope, "Lowline H2", library).id, "h2");
  assert.equal(
    listingVersion(pinned, scope, "nonexistent", library),
    undefined,
  );
}
assert.equal(pinned.current.id, "h2");
assert.equal(data.biobean.all.length, 28);
assert.equal(data.biobean.current.id, "biobean");
assert.equal(data.biobean.current.label, "BioBean v6.7");
assert.equal(library.biobean.name, data.biobean.current.label);
assert.deepEqual(
  data.biobean.all.slice(1, 21).map((v) => [v.id, v.label, v.count]),
  [
    ["biobean6.6", "BioBean v6.6", 2170],
    ["biobean6.5", "BioBean v6.5", 2168],
    ["biobean6.4", "BioBean v6.4", 2228],
    ["biobean6.3", "BioBean v6.3", 2213],
    ["biobean6.2", "BioBean v6.2", 2231],
    ["biobean6.1", "BioBean v6.1", 2220],
    ["biobean6", "BioBean v6", 2294],
    ["biobean5.9", "BioBean v5.9", 2331],
    ["biobean5.8", "BioBean v5.8", 2330],
    ["biobean5.7", "BioBean v5.7", 2327],
    ["biobean5.6", "BioBean v5.6", 2316],
    ["biobean5.5", "BioBean v5.5", 2338],
    ["biobean5.4", "BioBean v5.4", 2316],
    ["biobean5.3", "BioBean v5.3", 2472],
    ["biobean5.2", "BioBean v5.2", 2120],
    ["biobean5.1", "BioBean v5.1", 1973],
    ["biobean5", "BioBean v5", 1941],
    ["biobean4", "BioBean v4", 1730],
    ["biobean3", "BioBean v3.1", 1683],
    ["biobean2", "BioBean v2", 2862],
  ],
);
assert.equal(data.biobean.all[21].id, "bio-G");
const versions = Object.values(data).flatMap((f) => f.all);
for (const id of Object.keys(library)) {
  const row = versions.find((v) => v.id === id);
  assert(
    row?.src?.match(/\?v=[0-9a-f]+$/),
    "Missing or stale roster cover for " + id,
  );
}
const projectCovers = versions.filter((v) =>
  v.src?.startsWith("assets/robots/covers/"),
);
assert.equal(projectCovers.length, 48);
const r4 = listingVersion(data.bioturret, "mine", "R4F", library);
assert.equal(r4.id, "bioturret-r4");
assert.equal(r4.count, 2479);
assert.equal(data.bioturret.current.id, "bioturret-r4");
assert.ok(r4.src.includes("/bioturret-r4.png?"));
assert.equal(
  new Set(projectCovers.map((v) => v.src)).size,
  projectCovers.length,
);
const pngHashes = new Set();
for (const v of projectCovers) {
  const png = read("../covers/" + v.src.split("/").at(-1));
  assert.equal(png.toString("ascii", 1, 4), "PNG", v.id);
  const digest = createHash("sha256").update(png).digest("hex").slice(0, 12);
  assert.ok(v.src.endsWith("?v=" + digest), v.id);
  assert(!pngHashes.has(digest), "Duplicate CAD cover for " + v.id);
  pngHashes.add(digest);
  if (/^biobean\d/.test(v.id))
    assert.ok(v.src.includes("/biobean-v" + v.id.slice(7) + ".png?"), v.id);
  assert(png.readUInt32BE(16) >= 1024, v.id);
}
console.log(
  Object.keys(library).length,
  "roster entries and",
  projectCovers.length,
  "distinct project and archive covers checked.",
);
const clips = versions.flatMap((v) => v.clips || []);
for (const [key, , , cover, project] of clips) {
  // BioTurret's clips share its two project pictures.
  if (project === "bioturret") {
    assert(/^bioturret(-aim)?$/.test(cover), key);
    assert(coverRevisions[cover], key);
    continue;
  }
  const name = key + ".png";
  const png = read("../covers/" + name);
  const digest = createHash("sha256").update(png).digest("hex").slice(0, 12);
  assert.equal(
    ctx.Hub.projectCover(key),
    "assets/robots/covers/" + name + "?v=" + digest,
  );
  assert(!pngHashes.has(digest), "Duplicate motion preview " + key);
  assert.equal(png.readUInt32BE(16), 1024);
  assert.equal(png.readUInt32BE(20), 768);
  pngHashes.add(digest);
}
assert.deepEqual(
  clips.map((c) => c[0]).sort(),
  Array.from(ctx.Hub.clips, (c) => c[0]).sort(),
);
assert.equal(new Set(clips.map((c) => c[0])).size, clips.length);
assert.equal(data.dumper.current.id, "dumper");
assert.equal(data.dumper.current.label, "Dumper F3");
assert.equal(data.dumper.current.studio, undefined);
assert.equal(data.dumper.builtin.filter((v) => v.legacyF).length, 1);
const modes = [
  "pickup&count=24&lanes=3",
  "burst",
  "full",
  "pass",
  "close",
  "drop",
  "deploy",
  "return",
  "load",
];
assert.deepEqual(
  Array.from(data.dumper.current.clips, (c) => c[5].url),
  modes.map((mode) => "play/Dumper-F3.html?run=" + mode),
);
const old = { id: "saved-f", name: "Dumper F", detail: true, revision: "F" };
const withOld = families(
  ctx.Hub,
  { ...fixtures, board: () => ({ list: [old] }) },
  library,
  { families: {}, studio: {} },
).dumper;
assert.equal(withOld.current.id, "dumper");
assert.equal(withOld.current.studio, undefined);
assert.equal(withOld.builtin.filter((v) => v.legacyF).length, 1);
assert.equal(withOld.builtin.find((v) => v.legacyF).studio, 0);
assert.equal(withOld.builtin.find((v) => v.legacyF).concept, old);
assert.equal(versions.filter((v) => v.project).length, 12);
for (const v of versions.filter((v) => v.history)) {
  const html = gunzipSync(read("../../dist/assets/robots/" + v.id + ".gz"));
  assert.equal(createHash("sha256").update(html).digest("hex"), v.sha256);
  const text = html.toString();
  assert.equal(
    JSON.parse(text.split("const DATA=")[1].split(";</script>")[0]).master.parts
      .length,
    v.count,
  );
  for (const match of text.matchAll(/<script>([\s\S]*?)<\/script>/g))
    new Script(match[1]);
  for (const clip of ["intake", "score", "climb", "door"])
    assert(text.includes(clip + ":'"));
}
console.log(
  "All 12 project CAD entries,",
  clips.length,
  "current animations, archived Dumper F and BioBean history through v6.7 checked.",
);
const group = new T.Group();
for (const x of [0, 40, 80]) {
  const mesh = new T.Mesh(new T.BoxGeometry(24, 12, 32));
  mesh.position.x = x;
  group.add(mesh);
}
group.updateMatrixWorld(true);
for (const binary of [false, true]) {
  const source = new STLExporter().parse(group, { binary });
  const file = new File([source], "three.stl");
  const model = await importModel(
    [file],
    () => {},
    async (f) => stlSolids(await f.arrayBuffer()),
  );
  assert.equal(model.parts.length, 3);
  model.parts[1].joint = 1;
  model.parts[2].joint = 2;
  model.joints = [
    {
      type: "slide",
      channel: "elevator",
      parent: 0,
      axis: "Z",
      amount: 900,
      pivot: [0, 0, 0],
    },
    {
      type: "hinge",
      channel: "intake",
      parent: 1,
      axis: "Y",
      amount: 90,
      pivot: [0, 0, 0],
    },
  ];
  const edit = assemble(model, true),
    play = assemble(model);
  const c = (n) =>
    new T.Box3().setFromObject(n, true).getCenter(new T.Vector3());
  const p = c(play.parts[2]);
  play.tick({ elevator: 1.7, deploy: 1 });
  play.updateMatrixWorld(true);
  edit.pose(preview(1));
  edit.updateMatrixWorld(true);
  assert(c(play.parts[2]).distanceTo(c(edit.parts[2])) < 0.000001);
  assert(Math.abs(c(play.parts[2]).z - (0.9 - p.x)) < 0.00001);
  assert.equal(edit.pick({ object: edit.parts[1], faceIndex: 0 }), 1);
  edit.highlight(new Set([1]), 1);
  assert.equal(
    signals({ type: "seed", mouth: 0.53, deploy: 0.12 }).intake,
    0.53,
  );
  assert.equal(
    signals({ type: "seed", mouth: 0.53, deploy: 0.12 }).shooter,
    0.12,
  );
  assert.equal(signals({ rotor: 20 }).wheel, 20);
}
console.log(
  "ASCII + binary STL shells, independent selection and nested elevator / intake pivots checked.",
);
for (const game of Object.keys(games)) {
  const profiles = Object.values(library).filter(
    (m) => m.game === game && !m.upload,
  );
  const versions = profiles.map((m, i) => ({
    id: "user-" + i + "-" + Object.keys(games).indexOf(game),
    base: m.id,
    label: m.name,
  }));
  populate(library, {
    families: { test: { versions, name: "Imported", game } },
    hidden: profiles.map((m) => m.id),
  });
  assert(
    allowed(lineup(game), game, library).every((s) => library[s.id].upload),
  );
  for (let start = 0; start < versions.length; start += 6) {
    const slots = lineup(game).map((s, i) => ({
      ...s,
      id: versions[(start + i) % versions.length].id,
    }));
    const m = new Match(game, slots);
    for (let k = 0; k < 30; k++) m.step();
    m.bots.forEach((b, i) => {
      assert.equal(b.m.id, library[slots[i].id].mechanism);
      assert.equal(b.m.skinId, slots[i].id);
      assert(Object.values(signals(b)).every(Number.isFinite));
    });
    m.dispose();
  }
}
console.log(
  "Built-in profiles drive imports in every game, with hidden models replaced.",
);

const used = new Set(["intake", "elevator", "shooter", "climb"]);
for (let i = 0; i <= 100; i++) {
  const { state } = cycle(i / 100, used);
  assert(
    !(
      state.intake * state.shooter ||
      state.intake * state.climb ||
      state.elevator * state.climb
    ),
  );
}
assert.equal(cycle(0.166, used).state.intake, 1);
assert.equal(cycle(0.5, used).state.shooter, 1);
assert.equal(cycle(0.83, used).state.climb, 1);
