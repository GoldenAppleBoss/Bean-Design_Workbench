import { coverRevisions, bioSolids } from "./src/cover-index.mjs";
import { readAsset } from "./read-step-asset.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import vm from "node:vm";
const read = (n) => fs.readFileSync("src/" + n, "utf8"),
  asset = (n) => JSON.parse(read(n + ".json"));
const main = {},
  nodes = { "#view": main },
  ctx = {
    COVER_REVISIONS: coverRevisions,
    BIOBEAN_SOLIDS: bioSolids(),
    LOW: asset("lowline"),
    CLIMB: asset("climb"),
    SECURE: asset("secure"),
    RELAY_DATA: asset("relay-assets"),
    $: (k) => (nodes[k] ??= k.includes("filter") ? { value: "" } : {}),
    Workbench: { glyph: () => "" },
    esc: (s) => s,
    Studio: { board: () => ({ list: [] }) },
    Plan: { local: () => true, saved: () => {} },
  };
vm.runInNewContext(
  read("cad-projects.js") + read("organize.js") + ";this.hub=Hub",
  ctx,
);
const hub = ctx.hub;
assert.equal(hub.clips.length, 42);
assert.deepEqual(
  Array.from(
    hub.clips.filter((c) => c[4] === "strata"),
    (c) => c[0].split("-")[1],
  ),
  ["intake", "low", "high", "slot", "gem", "climb", "summit"],
);
assert.deepEqual(
  Array.from(
    hub.clips.filter((c) => c[4] === "biobean"),
    (c) => c[0],
  ),
  ["bio-intake", "bio-score", "bio-door", "bio-climb"],
);
assert.deepEqual(
  Array.from(
    hub.clips.filter((c) => c[4] === "bioturret"),
    (c) => c[0],
  ),
  [
    "hood",
    "motion",
    "series",
    "pair",
    "single",
    "hold",
    "stall",
    "fold",
    "climb",
    "fixed",
  ].map((k) => "bt-" + k),
);
assert.equal(hub.projects.length, 12);
for (const cover of fs
  .readdirSync("src/covers")
  .filter((path) => path.endsWith(".png"))) {
  assert(
    fs
      .readFileSync("src/covers/" + cover)
      .equals(fs.readFileSync("dist/assets/robots/covers/" + cover)),
    cover,
  );
}
for (const [route, name] of hub.projects) {
  hub.screens["cad-" + route]();
  const src =
    route === "summit"
      ? "assets/lowline/summit-h.html"
      : route === "reference"
        ? "play/Dumper-F3.html"
        : route === "strata"
          ? "play/Onyx-27.html"
          : route === "biobean" || route === "bioturret"
            ? "play/inspect.html?inspect=" + route
            : "assets/robots/cad-" + route + ".html";
  const target =
    { capture: "secure", reference: "dumper", lowline: "low" }[route] || route;
  assert(
    main.innerHTML.includes('src="play/inspect.html?inspect=' + target + '"'),
  );
  const data = fs.readFileSync("dist/" + src.split("?")[0], "utf8");
  if (route === "reference") {
    assert.equal(name, "Dumper F3");
    assert(main.innerHTML.includes("play/Dumper-F3.html?export=step"));
    assert(!main.innerHTML.includes("cad-reference.html"));
    assert.equal(
      JSON.parse(gunzipSync(fs.readFileSync("src/dumper-f3/model.json.gz")))
        .parts.length,
      hub.projects.find((p) => p[0] === route)[5],
    );
  } else if (route === "summit") {
    assert.match(main.innerHTML, /play\/inspect\.html\?inspect=summit"/);
    assert.equal(
      JSON.parse(fs.readFileSync("dist/play/catalog.json")).summit.name,
      "Lowline Summit H",
    );
    assert.deepEqual(
      JSON.parse(fs.readFileSync("dist/step/projects.json")).summit,
      ["Lowline Summit H", "assets/lowline/Lowline-Summit-H.step.gz"],
    );
    assert.match(data, /LowFeed/);
  } else if (route === "strata") {
    assert.equal(
      JSON.parse(gunzipSync(fs.readFileSync("dist/assets/robots/onyx-r9.bin")))
        .items.length,
      3697,
    );
    assert.match(data, /<title>Onyx v27/);
  } else if (route === "bioturret") {
    const exports = JSON.parse(fs.readFileSync("dist/step/projects.json"));
    for (const [id, file] of [
      [route, "yaw"],
      [route + "-fixed", "fixed"],
    ]) {
      assert.equal(exports[id][1], "play/BioTurret-R2-" + file + ".step.json");
      assert(fs.existsSync("dist/" + exports[id][1]));
    }
  } else if (route !== "biobean")
    // mounted-preview-checks.mjs counts the parts of the installed BioBean and Summit.
    assert.equal(
      JSON.parse(data.split("const master=")[1].split(",hinges=")[0]).parts
        .length,
      hub.projects.find((p) => p[0] === route)[5],
    );
  for (let s of data.matchAll(/<script>([\s\S]*?)<\/script>/g))
    new vm.Script(s[1]);
  assert.equal(
    hub.projectCover(route),
    "assets/robots/covers/" + route + ".png?v=" + coverRevisions[route],
  );
  assert(
    typeof hub.screens[route] === "function" ||
      read("workbench.js").includes(route + ":"),
  );
}
for (const [key, , , , target, file] of hub.clips) {
  assert.equal(
    hub.projectCover(target),
    "assets/robots/covers/" + target + ".png?v=" + coverRevisions[target],
  );
  assert(hub.projects.find((p) => p[0] === target));
  if (!file) continue;
  hub.screens[key]();
  const inspectId =
    { capture: "secure", reference: "dumper", lowline: "low" }[target] ||
    (key === "bt-fixed" ? "bioturret-fixed" : target);
  assert(
    main.innerHTML.includes(
      'src="play/inspect.html?inspect=' + inspectId + "&",
    ),
    key,
  );
  const mode =
    new URL(file.url, "https://local.invalid").searchParams.get("run") ||
    (key.endsWith("-climb") ? "lift" : "shot");
  assert(main.innerHTML.includes("&run=" + mode), key);
  if (["biobean", "bioturret", "strata", "reference", "summit"].includes(target))
    assert(fs.existsSync("dist/" + file.url.split(/[?#]/)[0]));
  else assert.equal(fs.statSync("dist/" + file.url).size, file.size);
}
const scenes = hub.clips.filter((c) => c[4] === "reference");
assert.deepEqual(
  Array.from(scenes, (c) => c[5].url),
  [
    "pickup&count=24&lanes=3",
    "burst",
    "full",
    "pass",
    "close",
    "drop",
    "deploy",
    "return",
    "load",
  ].map((k) => "play/Dumper-F3.html?run=" + k),
);
hub.screens.biobean();
const [bioTitle, bioStep] = JSON.parse(
  fs.readFileSync("dist/step/projects.json"),
).biobean;
const bioRev = bioTitle.match(/^BioBean v(\d+(?:\.\d+)?)(?: · .+)?$/)[1];
assert.equal(bioTitle, hub.projects.find((p) => p[0] === "biobean")[1]);
assert.equal(bioStep, "play/BioBean-v" + bioRev + ".step.json");
assert(fs.existsSync("dist/" + bioStep));
assert(
  main.innerHTML.includes(
    "inspect=biobean&amp;rev=" + bioRev + "&amp;run=battery&amp;auto=1",
  ),
);
for (const rev of [2, 3, 4, 5, 5.1, 5.2, 5.3, 5.4])
  assert(main.innerHTML.includes("rev=" + rev + '"'));
for (const suffix of [".csv", "-custom.csv"]) {
  const file = "play/biobean" + bioRev + suffix;
  assert(main.innerHTML.includes(file) && fs.existsSync("dist/" + file), file);
}
assert(
  hub.clips
    .filter((c) => c[4] === "biobean")
    .every((c) => c[5].url.includes("&rev=" + bioRev + "&")),
);
hub.screens.reference();
for (const clip of scenes)
  assert(main.innerHTML.includes("tab('" + clip[0] + "')"));
assert(main.innerHTML.includes('href="#playground/rebuilt/dumper"'));
assert(main.innerHTML.includes("tab('reference-f')"));
assert(main.innerHTML.includes("play/Dumper-F3.html?export=step"));
let exportUrl;
ctx.window = {
  open: (url) => {
    exportUrl = url;
  },
};
await hub.exportStep({}, "reference");
assert.equal(exportUrl, "play/Dumper-F3.html?export=step");
nodes["#st-partners"] = { value: 1 };
nodes["#st-cycle"] = { value: 6.3 };
nodes["#st-coop"] = { checked: true };
nodes["#st-hang"] = { checked: true };
for (const [key, value] of Object.entries({
  value: 4,
  cycle: 5.3,
  time: 6.5,
  rate: 90,
}))
  nodes["#exit-" + key] = { value };
nodes["#exit-loaded"] = { checked: false };
hub.screens.strata();
assert.match(nodes["#exit-pick"].textContent, /Climb · \+14.0/);
assert.match(
  nodes["#exit-cost"].textContent,
  /2 rings if you cycle, 1 before the climb.*20%/,
);
nodes["#exit-time"].value = 12;
nodes["#exit-time"].oninput();
assert.match(nodes["#exit-cost"].textContent, /40%/);
nodes["#exit-rate"].value = 35;
nodes["#exit-rate"].oninput();
assert.match(nodes["#exit-pick"].textContent, /Keep cycling/);
nodes["#exit-loaded"].checked = true;
nodes["#exit-loaded"].oninput();
assert.match(
  nodes["#exit-cost"].textContent,
  /3 rings if you cycle, 1 before the climb/,
);
nodes["#exit-cycle"].value = 29;
nodes["#exit-cycle"].oninput();
assert.match(nodes["#exit-cost"].textContent, /give up 0 points/);
assert.match(nodes["#st-score"].textContent, /79–75  ·  3 RP/);
nodes["#st-partners"].value = 0;
nodes["#st-partners"].oninput();
assert.match(nodes["#st-score"].textContent, /71–75  ·  2 RP/);
nodes["#st-cycle"].value = 6.5;
nodes["#st-cycle"].oninput();
assert.match(nodes["#st-score"].textContent, /1 RP  ·  Coopertition/);
hub.screens.projects();
assert(main.innerHTML.includes(hub.projects.find((p) => p[0] === "strata")[1]));
assert(nodes["#hub-projects"].innerHTML.includes(bioTitle));
assert(nodes["#hub-projects"].innerHTML.includes("Lowline Summit"));
assert(nodes["#hub-projects"].innerHTML.includes("Lowline C2"));
const game = nodes["#game-filter"];
game.value = "REBUILT";
game.onchange();
assert(!nodes["#hub-projects"].innerHTML.includes("Lowline"));
assert(nodes["#hub-projects"].innerHTML.includes("Dumper F3"));
hub.screens.animations();
const filter = nodes["#motion-filter"];
filter.value = "Dumper F3";
filter.onchange();
assert.equal(
  nodes["#motion-grid"].innerHTML.match(/class="hub-reel"/g).length,
  9,
);
filter.value = "Lowline C2";
filter.onchange();
assert.equal(
  nodes["#motion-grid"].innerHTML.match(/class="hub-reel"/g).length,
  3,
);
hub.screens.runs();
assert(
  main.innerHTML.includes("node agent.mjs next") &&
    main.innerHTML.includes('href="#matrix"'),
);
assert(
  main.innerHTML.includes("Plan.restore") &&
    main.innerHTML.includes("plan-runs"),
);
hub.screens.park();
const h = fs.readFileSync("dist/assets/robots/park.html", "utf8");
for (let s of h.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(s[1]);
assert(
  h.includes(
    fs.readFileSync("dist/" + ctx.SECURE.files["Park.json"].url, "utf8"),
  ),
);
console.log(
  "Verified project catalog, assembly viewer, animation targets, filters and run import controls.",
);
nodes["#h2-p"] = { value: 80 };
nodes["#h2-loss"] = { value: 16.2 };
nodes["#h2-partners"] = { value: 25 };
hub.screens.h2();
assert.match(nodes["#h2-call"].innerHTML, /Climb leads · 6.8/);
assert.match(nodes["#h2-call"].innerHTML, /60.6%/);
assert.match(nodes["#h2-call"].innerHTML, /climb 80% · park 0%/);
nodes["#h2-p"].value = 55;
nodes["#h2-partners"].value = 55;
nodes["#h2-p"].oninput();
assert.match(nodes["#h2-call"].innerHTML, /Park leads/);
assert.match(nodes["#h2-call"].innerHTML, /climb 55% · park 100%/);
const model = JSON.parse(
  fs.readFileSync("dist/assets/robots/h2-master.json", "utf8"),
);
for (let k of ["h2-climb", "h2-shot", "cad-h2"]) {
  const s = fs.readFileSync("dist/assets/robots/" + k + ".html", "utf8");
  assert(s.includes(JSON.stringify(model)));
  if (k === "h2-climb") {
    const prof = vm.runInNewContext(
      s.slice(
        s.indexOf("function trapezoid"),
        s.indexOf("function hoistDemand"),
      ) + ";liftProfile",
    );
    assert.equal(prof(4.45, true).lift, 38);
    assert.equal(prof(4.45, false).lift, 0);
  }
}
console.log("Verified H2 scenarios, assembly identity and grip interlock.");
const summit = fs.readFileSync("dist/assets/robots/summit-climb.html", "utf8");
const motion = vm.runInNewContext(
  summit.slice(
    summit.indexOf("function trapezoid("),
    summit.indexOf("const master="),
  ) +
    summit.slice(
      summit.indexOf("function towerMotion("),
      summit.indexOf("function move(){"),
    ) +
    ";towerMotion",
);
assert.equal(motion(5.56, true, true).up, 47);
assert.equal(motion(5.24, false, true).up, 38);
for (let i = 0; i <= 556; i++) {
  const t = i / 100,
    q = motion(t, true, true);
  assert.equal(motion(t, true, false).up, 0);
  if (t < 3.24) assert.equal(q.up, 0);
  if (t < 0.65) assert.equal(q.rise, 0);
  assert(q.up <= q.rise + 0.00001);
  if (t < 0.78) assert.equal(q.unfold, 0);
  if (t > 1.36) assert.equal(q.unfold, 1);
  if (t > 3.01) assert.equal(q.jaw, 0);
}
nodes["#sum-roll"] = { value: 0 };
nodes["#sum-x"] = { value: 0 };
hub.screens.summit();
assert.match(nodes["#sum-viz"].innerHTML, /High fits/);
nodes["#sum-x"].value = 0.4;
nodes["#sum-x"].oninput();
assert.match(nodes["#sum-viz"].innerHTML, /Realign/);
for (const pose of ["Stowed", "Intake", "Feed", "Medium", "High"]) {
  const step = await readAsset("assets/robots/summit-" + pose + ".step.gz");
  assert(step.subarray(0, 13).toString() === "ISO-10303-21;");
}
console.log(
  "Summit motion, stops, grip inhibits, fit study and five STEP files verified.",
);
