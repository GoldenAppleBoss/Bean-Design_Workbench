import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { gunzipSync } from "node:zlib";
import { inventory } from "./onshape-inventory.mjs";
const read = (file) => fs.readFileSync(new URL(file, import.meta.url), "utf8");
const DB = JSON.parse(
  gunzipSync(
    fs.readFileSync(
      new URL(
        "dist/" + JSON.parse(read("src/assets.json")).database,
        import.meta.url,
      ),
    ),
  ),
);
const annotations = JSON.parse(read("CAD-annotations.json"));
const installed = fs.existsSync("dist/geometry/manifest.json")
  ? JSON.parse(read("dist/geometry/manifest.json")).assets
  : [];
const sources = inventory(DB);
const load = (assets) =>
  vm.runInNewContext(
    ["matrix", "library", "precedents", "evidence"]
      .map((n) => read("src/" + n + ".js"))
      .join("\n") + ";Library",
    {
      DB,
      TextEncoder,
      BEAN_GUIDE: read("src/FRC_BEST_PRACTICES.md"),
      ONSHAPE_LINKS: sources,
      CAD_ANNOTATIONS: annotations,
      GEOMETRY_ASSETS: assets,
    },
  );
const pub = load([]).graph();
assert.ok(!Array.from(pub.nodes.values()).some((n) => n.download));
const sourceNode = (r) =>
  [...pub.nodes.values()].find(
    (n) => n.type === "onshape" && n.source === r.url,
  );
const aliases = sources.filter((r) => r.exportedElement);
assert.ok(
  ["2023-1727", "2025-111"].every((robot) =>
    aliases.some((r) => r.robot === robot),
  ),
);
const probes = [];
for (const r of aliases) {
  const n = sourceNode(r);
  assert.equal(n.robot, r.robot);
  assert.ok(
    n.facets.some(
      (f) => f.label === "Exported element" && f.text === r.exportedElement,
    ),
  );
  assert.ok(
    pub.neighbors
      .get(n.id)
      .some(
        (e) => e.id === "geometry/" + r.robot && e.rel === "Reviewed source",
      ),
  );
  const target = {
    robot: r.robot,
    url: r.exportedUrl,
    document: r.document,
    workspace: r.workspace,
    element: r.exportedElement,
    configuration: r.configuration,
  };
  const different = "e".repeat(24);
  for (const patch of [
    null,
    { robot: r.robot === "2024-604" ? "2025-604" : "2024-604" },
    { element: different },
    { workspace: different },
    { document: different },
    {
      url: r.exportedUrl.replace(r.workspace, different),
      workspace: different,
    },
    {
      url: r.exportedUrl.replace(r.exportedElement, different),
      element: different,
    },
    { url: r.exportedUrl + "?configuration=other", configuration: "other" },
    { configuration: "other" },
    {
      url: r.exportedUrl.replace(
        /^https:\/\/[^/]+/,
        "https://mirror.onshape.com",
      ),
    },
  ]) {
    const sha = (probes.length + 1).toString(16).padStart(64, "0");
    const asset = {
      ...target,
      ...patch,
      id: "step-" + sha,
      name: "Fixture",
      subsystem: "Probe",
      sha256: sha,
      path: "objects/" + sha + ".step.gz",
      bytes: 10,
      compressedBytes: 6,
      solids: 1,
    };
    probes.push({
      asset,
      reference: n.id,
      valid: patch === null,
      relation: r.element ? "verified redirect" : "verified default tab",
    });
  }
}
const l = load([...installed, ...probes.map((p) => p.asset)]),
  g = l.graph();
for (const { asset, reference, valid, relation } of probes) {
  const adjacent = g.neighbors.get(asset.id);
  assert.ok(adjacent?.length);
  assert.equal(
    adjacent.some((e) => e.id === reference),
    valid,
    asset.id,
  );
  if (valid)
    assert.ok(adjacent.some((e) => e.id === reference && e.rel === relation));
}
for (const r of aliases)
  for (const a of installed.filter(
    (a) => a.robot === r.robot && a.url === r.exportedUrl,
  )) {
    assert.ok(
      g.neighbors
        .get(a.id)
        .some(
          (e) =>
            e.id === sourceNode(r).id &&
            e.rel ===
              (r.element ? "verified redirect" : "verified default tab"),
        ),
    );
  }
const lemon = sources.find((r) => r.robot === "2018-1678");
assert.ok(sourceNode(lemon).title.includes("LEMON ZEST"));
assert.ok(
  l.geometry(new Set(["2018-1678"])).sources.some((r) => r.url === lemon.url),
);
assert.ok(
  !l.geometry(new Set(["2023-1678"])).sources.some((r) => r.url === lemon.url),
);
const counts = { snapshots: 0, definitions: 0, mapped: 0, edges: 0 };
for (const [sha, rows] of Object.entries(annotations)) {
  assert.match(sha, /^[a-f0-9]{64}$/);
  const { robot, ...ids } = rows;
  assert.equal(pub.nodes.get(robot)?.type, "robot");
  counts.snapshots++;
  const subset = installed.filter(
    (a) => a.assembly?.source_sha256 === sha && a.robot === robot,
  );
  for (const [id, { terms, inspect, records }] of Object.entries(ids)) {
    assert.ok(terms.length && inspect.length && Array.isArray(records));
    counts.definitions++;
    for (const ref of records) {
      assert.equal(pub.nodes.get(ref)?.robot, robot, ref);
      counts.edges++;
    }
    if (!subset.length) continue;
    const asset = subset.find((a) => String(a.assembly.id) === id);
    assert.ok(asset, robot + " " + id);
    const n = g.nodes.get(asset.id);
    assert.equal(n.robot, robot);
    assert.equal(n.download, "geometry/" + asset.path);
    assert.ok(
      n.facets.some((f) => f.label === "Inspect" && f.text === inspect),
    );
    for (const ref of records)
      assert.ok(
        g.neighbors
          .get(ref)
          .some(
            (e) => e.id === asset.id && e.rel === "inspect mechanism geometry",
          ),
        ref,
      );
    counts.mapped++;
  }
}
const snapshot = (a, id) =>
  [a.robot, a.url, a.revision, a.assembly.source_sha256, id].join("|");
const defs = new Map(
  installed
    .filter((a) => a.assembly)
    .map((a) => [snapshot(a, a.assembly.id), a.id]),
);
for (const a of installed) {
  const adj = g.neighbors.get(a.id);
  assert.ok(
    adj?.some((e) => e.id === "geometry/" + a.robot),
    a.id,
  );
  for (const id of a.assembly?.children || []) {
    const child = defs.get(snapshot(a, id));
    assert.ok(
      child &&
        adj.some(
          (e) => e.id === child && e.rel === "contains assembly" && !e.back,
        ),
      a.robot + " " + a.name + " missing child " + id,
    );
  }
  for (const id of a.assembly?.parent_ids || []) {
    const parent = defs.get(snapshot(a, id));
    assert.ok(
      parent &&
        adj.some(
          (e) => e.id === parent && e.rel === "contains assembly" && e.back,
        ),
      a.name,
    );
  }
}
const scoped = l.write({}, new Set(["2024-1678"]));
assert.ok(
  [...scoped.nodes.values()]
    .filter((n) => n.type === "step" || n.type === "onshape")
    .every((n) => n.robot === "2024-1678"),
);
const bogus = {
  id: "step-" + "1".repeat(64),
  name: "bad",
  subsystem: "test",
  robot: "2024-1678",
  bytes: 8,
  compressedBytes: 5,
  solids: 1,
  sha256: "1".repeat(64),
};
assert.equal(
  load([
    { ...bogus, path: "../other.step.gz" },
    {
      ...bogus,
      path: "objects/" + bogus.sha256 + ".step.gz",
      robot: "2024-1746",
    },
  ]).geometry().assets.length,
  0,
);
const shell = {
  ...bogus,
  path: "objects/" + bogus.sha256 + ".step.gz",
  geometryKind: "surface",
  solids: 0,
  faces: 4,
  openShells: 2,
  shells: 0,
  surfaceModels: 2,
};
assert.equal(load([shell]).geometry().assets.length, 1);
assert.equal(load([{ ...shell, faces: 0 }]).geometry().assets.length, 0);
assert.equal(
  load([{ ...shell, surfaceModels: 0 }]).geometry().assets.length,
  0,
);
console.log("Geometry checks", counts, "Local files", installed.length);
