const fs = require("node:fs"),
  esbuild = require("esbuild"),
  { gzipSync } = require("node:zlib"),
  path = require("node:path");
const prep = path.basename(__dirname) === "Arena";
const base = prep ? "../WB/.sites-checkout/" : "../../",
  dst = base + "dist/play/",
  source = base + "src/play/";
process.chdir(__dirname);
for (let p of [dst, source]) fs.mkdirSync(p, { recursive: true });
if (prep) {
  fs.copyFileSync("pch.json", source + "pch.json");
  fs.copyFileSync("PracticeField.step", dst + "PracticeField.step");
  fs.copyFileSync("package.json", source + "package.json");
  for (let f of fs
    .readdirSync(".")
    .filter((f) => /\.(mjs|html|css|cjs)$/.test(f)))
    fs.copyFileSync(f, source + f);
  fs.cpSync("recordings", source + "recordings", { recursive: true });
  const studies = {},
    paths = {},
    rigs = {};
  const metres = (p) => p.map((v) => +(v * 0.001).toFixed(9));
  for (let [id, p] of Object.entries({
    dumper: "dumperModel",
    summit: "Compact/master",
    relay: "Relay/master",
    low: "Low/master",
    climb: "Climb/master",
    secure: "Secure/master",
    park: "Secure/Park",
    hopper: "Hopper/master",
    h2: "Plus/master",
  })) {
    const src = require("../" + p + ".json");
    paths[id] = src.paths.map((track) => track.points.map(metres));
    if (id === "dumper")
      paths.fuel = src.payload.centres_mm
        .map(metres)
        .sort((a, b) => a[2] - b[2]);
    if (id === "dumper") {
      const by = Object.fromEntries(src.parts.map((p) => [p.id, p]));
      rigs.compactor = {
        wall: src.stroke.map((k) => k.net_8.center[0] * 0.001),
        pivot: metres(by.r_root_axle.center),
        parts: Object.fromEntries(
          [
            "pickup",
            "crash_beam",
            "kicker",
            "stripper_upper",
            "stripper",
            "apron",
            "feed_lip",
            "primer",
            "drum",
            "hopper_panel",
          ].map((k) => {
            const p = by[k];
            return [
              k,
              {
                at: metres(p.work_center),
                size: metres(p.size),
                angle: (p.work_angles[1] * Math.PI) / 180,
                cylinder: p.shape === "roller",
              },
            ];
          }),
        ),
      };
    }
    studies[id] = src.parts.map((p) => {
      const pos = p.work_center || p.center,
        a = p.work_angles || p.angles || [0, 0, 0],
        diff = (p.angles?.[1] || 0) - a[1];
      const group =
        p.motion === "net"
          ? "net"
          : p.motion === "slide"
            ? "slide"
            : Math.abs(diff) > 0.001 && p.work_center
              ? "pivot"
              : "";
      const drive =
        p.shape === "roller" &&
        /tread |_(front|aft)_tire/i.test(p.label + " " + p.id) &&
        pos[2] < 85 &&
        p.size[0] > 75;
      // The CrayolaCAD pinion proxies share the drum origin. Mount each on
      // its own motor spindle for the animated gear train.
      if (id === "dumper" && /^[RL][01]36T$/.test(p.id)) {
        const spindle = src.parts.find(
          (q) => q.id === p.id.slice(0, 2) + "spindle",
        ).work_center;
        pos[0] = spindle[0];
        pos[2] = spindle[2];
      }
      const roll =
        (id === "dumper" &&
          /^(drum|primer|flex_.*|floor_.*|riser|throat|feed_idler|Tower_0|hood_[12]|[RL]60T|[RL]0?36T|[RL]136T|r_primer_20T|l_primer_20T|[rl]_primer_input|[rl]_drive_[0-7]|[rl]_(nose|root)_sprocket|[RL][01]spindle|Upper_20T|Lower_20T)$/.test(
            p.id,
          )) ||
        (p.shape === "roller" &&
          (p.id === "drum" ||
            p.id === "pickup" ||
            (/drum core|tire|grip tube|conveyor|roller|primer sleeve|compliant kicker|live roller|rubber|sleeve|hex shaft|floor|roller bank/i.test(
              p.label,
            ) &&
              p.size[0] >= 18 &&
              pos[2] > 100 &&
              p.size[1] > 25)));
      const spin = drive
        ? "wheel"
        : roll
          ? /^[RL][01](36T|spindle)$/.test(p.id)
            ? "pinion"
            : /^(drum|[RL]60T)$/.test(p.id) ||
                /Lower .*?(tire|drum core)/i.test(p.label)
              ? "lower"
              : /^(hood_[12]|Upper_20T|Lower_20T)$/.test(p.id) ||
                  /Upper .*?(tire|drum core)/i.test(p.label)
                ? "upper"
                : group === "pivot" || p.id.endsWith("sprocket")
                  ? "pickup"
                  : "feed"
          : "";
      return [
        p.shape,
        p.size,
        pos,
        a,
        p.color,
        +(p.role === "bumper"),
        group,
        group ? metres(p.center) : null,
        diff,
        spin,
        p.id,
        p.role === "climb"
          ? {
              stage: p.stage || 0,
              face: p.face,
              hinge: p.hinge,
              jaw: p.jaw,
              spool: p.spool,
              tape: p.tape,
              line: p.line,
              screw: p.label.includes("opposed thread screw"),
            }
          : null,
      ];
    });
  }
  const rev = fs.readFileSync("meco-revision.txt", "utf8").trim();
  const info =
    "MECO Robotics · Remy and 16th Note Detailed\nCopyright (c) 2026 MECO Robotics\n\nThe two adapted geometry files remy-rig.bin and note-rig.bin are distributed under GPL-3.0. The original editable models, component definitions and notes are available from MECO Robotics at no charge.\nhttps://github.com/MECO-Robotics/2026-Rebuilt/tree/" +
    rev +
    "/sim/Robot_Remy\nhttps://github.com/MECO-Robotics/2026-Rebuilt/tree/" +
    rev +
    "/sim/Robot_16thNoteDetailed\n\nBEAN modifications, December 2026. Converted component meshes to indexed groups, reduced detail and attached rotating parts to named joints. To reproduce, download the two source directories above, install Three.js 0.160.0 and run node component-pack.mjs Remy Note. Conversion script included below.\n\n" +
    fs.readFileSync("component-pack.mjs", "utf8") +
    "\n" +
    fs.readFileSync("MECO-COPYING.txt", "utf8");
  fs.writeFileSync(dst + "meco.txt", info);
  const output =
    "// Generated from the same working-pose study files as studies.bin, in metres.\nexport const cadPaths=" +
    JSON.stringify(paths) +
    "\nexport const rigData=" +
    JSON.stringify(rigs) +
    "\n";
  fs.writeFileSync("paths.mjs", output);
  fs.writeFileSync(source + "paths.mjs", output);
  fs.writeFileSync(dst + "studies.bin", gzipSync(JSON.stringify(studies)));
  for (let id of [
    "reef",
    "rebuilt",
    "manta-rig",
    "darwin-rig",
    "remy-rig",
    "note-rig",
    "citrus25-rig",
    "baja25-rig",
    "windup26-rig",
    "citrus26-rig",
    "kit25",
    "kit26",
  ])
    fs.copyFileSync(id + ".bin", dst + id + ".bin");
}
if (!prep) {
  require("../dumper-f3/bundle.cjs");
  require("./study-profiles.cjs");
}
esbuild.buildSync({
  absWorkingDir: __dirname,
  entryPoints: { play: "app.mjs", series: "series.mjs" },
  bundle: true,
  splitting: true,
  chunkNames: "physics-core",
  format: "esm",
  platform: "browser",
  target: "es2022",
  minify: true,
  outdir: dst,
  legalComments: "eof",
});
for (let [f, out] of [["step", "step"]])
  esbuild.buildSync({
    absWorkingDir: __dirname,
    entryPoints: [f + ".mjs"],
    bundle: true,
    platform: "browser",
    target: "es2021",
    minify: true,
    outfile: dst + out + ".js",
    legalComments: "eof",
  });
// Select the viewer before loading the match bundle. Playback can run without WebGL.
esbuild.buildSync({
  absWorkingDir: __dirname, entryPoints: ["launch.mjs", "animation.mjs"],
  bundle: true, format: "esm", platform: "browser", target: "es2022",
  minify: true, outdir: dst, legalComments: "eof",
});
fs.copyFileSync("index.html", dst + "index.html");
for (let f of ["style.css", "season.css", "inspect.css"])
  fs.copyFileSync(f, dst + f);
if (!prep)
  for (const page of ["viewer", "aim"]) {
    const cwd = path.join(__dirname, "bioturret-r4/R4B", page);
    require("node:child_process").execFileSync(
      process.execPath,
      ["build.cjs"],
      { cwd, stdio: "inherit" },
    );
  }
// Remove trailing spaces in the generated Three shader source.
fs.writeFileSync(
  dst + "step.js",
  fs.readFileSync(dst + "step.js", "utf8").replace(/[ \t]+$/gm, ""),
);
// A reload inside the workbench can reuse an earlier style or worker.
// Version references from leaves to entry points so the preview, browser
// and batch simulations always use the same set of files.
const id = (f) =>
  require("node:crypto")
    .createHash("sha256")
    .update(fs.readFileSync(dst + f))
    .digest("hex")
    .slice(0, 12);
for (const [output, imports] of [
  ["series.js", ["physics-core.js"]],
  ["play.js", ["physics-core.js", "series.js"]],
  ["index.html", ["style.css", "launch.js", "animation.js", "play.js"]],
]) {
  let data = fs.readFileSync(dst + output, "utf8");
  for (const f of imports)
    data = data.replaceAll(f + '"', f + "?v=" + id(f) + '"');
  fs.writeFileSync(dst + output, data);
}
esbuild.buildSync({
  absWorkingDir: __dirname,
  entryPoints: ["season-ui.mjs"],
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  minify: true,
  outfile: dst + "season.js",
  legalComments: "eof",
});
fs.writeFileSync(
  dst + "simulation.html",
  fs
    .readFileSync("simulation.html", "utf8")
    .replace('launch.js"', "launch.js?v=" + id("launch.js") + '"')
    .replace('animation.js"', "animation.js?v=" + id("animation.js") + '"')
    .replace('season.css"', "season.css?v=" + id("season.css") + '"')
    .replace('series.js"', "series.js?v=" + id("series.js") + '"')
    .replace('season.js"', "season.js?v=" + id("season.js") + '"'),
);
const oc = path.dirname(require.resolve("occt-import-js")) + "/";
fs.copyFileSync(oc + "occt-import-js.js", dst + "occt.js");
fs.writeFileSync(
  dst + "kernel.bin",
  gzipSync(fs.readFileSync(oc + "occt-import-js.wasm"), { level: 8 }),
);
if (prep)
  for (const name of [
    "assets-license.txt",
    "Apache-2.0.txt",
    "team-licenses.txt",
  ])
    fs.copyFileSync(name, source + name);
fs.writeFileSync(
  dst + "licenses.txt",
  "Rapier 3D 0.19.3 · Dimforge contributors · https://github.com/dimforge/rapier.js\n" +
    fs.readFileSync(source + "Apache-2.0.txt", "utf8") +
    "\n\nAdvantageScope Assets · adapted field and robot meshes\nhttps://github.com/Mechanical-Advantage/AdvantageScopeAssets/releases/tag/archive-v1\n" +
    [
      source + "assets-license.txt",
      path.dirname(require.resolve("three")) + "/../LICENSE",
      oc + "license.occt-import-js.txt",
      oc + "license.occt.txt",
    ]
      .map((p) => fs.readFileSync(p, "utf8"))
      .join("\n\n") +
    "\nOpen CASCADE OCCT and occt-import-js sources and build instructions\nhttps://github.com/kovacsv/occt-import-js/tree/0.0.23\nhttps://dev.opencascade.org/\n",
);
fs.appendFileSync(
  dst + "licenses.txt",
  "\n\n" +
    fs.readFileSync(source + "team-licenses.txt", "utf8") +
    "\n\n" +
    fs.readFileSync("component-pack.mjs", "utf8"),
);
console.log(
  "Playground",
  fs.readdirSync(dst).reduce((s, p) => s + fs.statSync(dst + p).size, 0) /
    1048576,
  "MiB",
);
// The project browser shares metadata with the simulator without booting
// Rapier or allocating a field. The editor alone imports Three.
const catalog = require("node:child_process").execFileSync(
  process.execPath,
  [
    "--input-type=module",
    "-e",
    `import {library} from './engine.mjs'; console.log(JSON.stringify(Object.fromEntries(Object.entries(library).map(([id,{name,game,group}])=>[id,{id,name,game,group}]))))`,
  ],
  { encoding: "utf8" },
);
fs.writeFileSync(dst + "catalog.json", JSON.stringify(JSON.parse(catalog)));
esbuild.buildSync({
  absWorkingDir: __dirname,
  entryPoints: ["garage.mjs"],
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  minify: true,
  outfile: dst + "garage.js",
  legalComments: "eof",
});
for (const [output, imports] of [["garage.js", ["step.js", "catalog.json"]]]) {
  let data = fs.readFileSync(dst + output, "utf8");
  for (const f of imports)
    data = data.replaceAll(f + '"', f + "?v=" + id(f) + '"');
  fs.writeFileSync(dst + output, data);
}

for (const code of ["op25", "op26"])
  fs.writeFileSync(
    dst + code + ".bin",
    gzipSync(fs.readFileSync(code + ".json")),
  );
fs.copyFileSync("onyx-match.bin", dst + "onyx-match.bin");
fs.writeFileSync(
  dst + "inspect.html",
  fs
    .readFileSync("inspect.html", "utf8")
    .replace('step/save.js"', "step/save.js?v=" + id("../step/save.js") + '"')
    .replace('play.js"', "play.js?v=" + id("play.js") + '"')
    .replace('inspect.css"', "inspect.css?v=" + id("inspect.css") + '"'),
);

fs.writeFileSync(
  dst + "BeforeCore.step.gz",
  gzipSync(fs.readFileSync("BeforeCore.step"), { level: 9 }),
);
