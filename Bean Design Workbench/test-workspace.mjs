import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const read = (path) => fs.readFileSync(path, "utf8");
const catalog = JSON.parse(read("dist/play/catalog.json"));
const ctx = { document: { documentElement: {}, body: {} } };
for (const [key, file] of Object.entries({
  LOW: "lowline",
  SECURE: "secure",
  CLIMB: "climb",
  RELAY_DATA: "relay-assets",
})) {
  ctx[key] = JSON.parse(read("src/" + file + ".json"));
}
vm.runInNewContext(
  read("src/cad-projects.js") +
    read("src/organize.js") +
    "\n" +
    read("src/workbench.js") +
    "\nthis.hub=Hub;this.ui=Workbench",
  ctx,
);
const { hub, ui } = ctx;
// Numeric skill levels are saved as JSON numbers. Select.value requires an exact string.
const driver = read("dist/play/simulation.html")
  .split('id="skill">')[1]
  .split("</select>")[0];
const values = [...driver.matchAll(/value="([^"]+)"/g)].map((m) => m[1]);
assert.deepEqual(values, [0.2, 0.5, 0.75, 0.95].map(String));
const families = new Set([
  "lowline",
  "relay",
  "biobean",
  "bioturret",
  "dumper",
  "strata",
]);
for (const project of hub.projects) {
  const [id] = project;
  const links = new Map(ui.projectLinks(project, false));
  assert(links.has(id) && links.has("cad-" + id));
  const [versions] = [...links.keys()].filter((k) => k.startsWith("projects/"));
  assert(families.has(versions.slice(9)), versions);
  const [play] = [...links.keys()].filter((k) => k.startsWith("playground/"));
  const [, game, robot] = play.split("/");
  assert.equal(catalog[robot]?.game, game, id);
  for (const clip of hub.clips.filter((c) => c[4] === id)) {
    const related = new Map(ui.projectLinks(project, clip));
    for (const dest of [clip[0], id, "cad-" + id, "animations", versions, play])
      assert(related.has(dest), dest);
  }
}
console.log(
  "Verified direct project, version, CAD, clip and Playground destinations for " +
    hub.projects.length +
    " projects and " +
    hub.clips.length +
    " animations.",
);
