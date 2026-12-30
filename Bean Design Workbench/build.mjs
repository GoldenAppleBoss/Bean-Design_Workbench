import { coverRevisions, bioSolids } from "./src/cover-index.mjs";
import { record } from "./src/crystal/build.mjs";
import { vault } from "./vault.mjs";
import { themed } from "./theme.mjs";
import { inventory } from "./onshape-inventory.mjs";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";
import { Script } from "node:vm";
import { createRequire } from "node:module";
const { transformSync } = createRequire(import.meta.url)(
  "./src/play/node_modules/esbuild",
);
const read = (n) =>
  fs.readFileSync("src/" + n, "utf8").replaceAll("\r\n", "\n");
const files = JSON.parse(read("assets.json"));
const db = JSON.parse(gunzipSync(fs.readFileSync("dist/" + files.database)));
const model = db.designExample;
for (const u of [
  ...Object.values(files),
  ...Object.values(model.sheets),
  ...Object.values(model.poseFiles),
  ...Object.values(db.hostImages).map((a) => a.url),
]) {
  const v = fs.readFileSync("dist/" + u);
  if (!u.includes(createHash("sha256").update(v).digest("hex").slice(0, 12)))
    throw Error("Check asset " + u);
}

const generated = new Set();
function emit(stem, ext, source) {
  const token = createHash("sha256").update(source).digest("hex").slice(0, 12);
  const name = stem + "-" + token + "." + ext;
  if (ext === "js") new Script(source, { filename: name });
  fs.writeFileSync("dist/" + name, source);
  generated.add(name);
  return name;
}
const archive = vault(db, files, read);
files.vault = emit("vault", "zip", archive.data);
files.agentMap = emit("agent-map", "md", archive.guide);
const examples = emit(
  "studies",
  "gz",
  gzipSync(read("study-examples.json"), { level: 9 }),
);
const logo = emit("team", "png", fs.readFileSync("src/team.png"));
const font = emit("inter", "woff2", fs.readFileSync("src/inter.woff2"));
const bundle = (names) => names.map((name) => read(name + ".js")).join("\n;\n");
const study = emit(
  "experiments",
  "js",
  bundle(["design-review", "stream", "study-model", "study-worker"]),
);
const bioBeanSolids = bioSolids();
const annotations = JSON.parse(fs.readFileSync("CAD-annotations.json", "utf8"));
const js =
  "const COVER_REVISIONS=" +
  JSON.stringify(coverRevisions) +
  ";const CAD_ANNOTATIONS=" +
  JSON.stringify(annotations) +
  ";const ONSHAPE_LINKS=" +
  JSON.stringify(inventory(db)) +
  ";const BIOBEAN_SOLIDS=" +
  bioBeanSolids +
  ";const STRATA_RECORD=" +
  JSON.stringify(record) +
  ";const BEAN_MAP=" +
  JSON.stringify(read("AGENT_MAP.md")) +
  ";const SECURE=" +
  read("secure.json") +
  ";const CLIMB=" +
  read("climb.json") +
  ";const LOW=" +
  read("lowline.json") +
  ";const RELAY_DATA=" +
  read("relay-assets.json") +
  ";const SQUAD_STUDY=" +
  read("squad-study.json") +
  ";const BEAN_GUIDE=" +
  JSON.stringify(read("FRC_BEST_PRACTICES.md")) +
  ";\n" +
  transformSync(read("play/preferences.mjs"), {
    format: "iife", globalName: "PreferenceStore", target: "esnext"
  }).code +
  bundle([
    "host",
    "reader-core",
    "human-research",
    "design-desk",
    "design-review",
    "stream",
    "studio",
    "matrix",
    "library",
    "precedents",
    "evidence",
    "library-ui",
    "step/unpack-dumper",
    "plan",
    "director",
    "heist",
    "squad",
    "native",
    "study-model",
    "study-store",
    "studies",
    "relay",
    "climb",
    "capture",
    "architecture",
    "cad-projects",
    "organize",
    "settings",
    "workbench",
  ]) +
  "\n;bootWorkbench();Workbench.start();handleImageHash();";
const packed = transformSync(js, {
  minifyWhitespace: true,
  charset: "utf8",
  target: "esnext",
}).code;
const app = emit(
  "studio",
  "js",
  packed.replace(
    "ROBOT_MANAGER_HASH",
    createHash("sha256")
      .update(fs.readFileSync("dist/play/garage.js"))
      .digest("hex")
      .slice(0, 12),
  ),
);
const css =
  '@font-face{font-family:Inter;src:url("' +
  font +
  '") format("woff2");font-weight:100 900;font-display:swap}\n' +
  ["base", "heist", "sim", "pipeline", "native", "studio-extra"]
    .map((k) => themed(read(k + ".css")))
    .join("\n") +
  "\n" +
  read("theme.css") +
  "\n" +
  read("studies.css") +
  "\n" +
  read("relay.css") +
  "\n" +
  read("organize.css") +
  "\n" +
  read("garage.css") +
  "\n" +
  read("navigation.css") +
  "\n" +
  read("library.css");
const style = emit("workbench", "css", css);
const shell =
  read("shell.html")
    .replaceAll("TEAM_MARK", logo)
    .replaceAll("INTER_FILE", font)
    .replaceAll("STYLE_FILE", style) +
  `
<script src="${files.fflate}"></script>
<script>
const beanFiles=${JSON.stringify({ ...files, study, examples })};
window.__beanAppReady=(async()=>{
 try{
  // The public bundle carries only source links. Load optional local CAD metadata in parallel.
  const localCAD=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
    ?fetch('geometry/manifest.json',{cache:'no-store',signal:AbortSignal.timeout(3500)})
      .then(r=>r.ok?r.json():null).then(m=>m?.version===1&&Array.isArray(m.assets)?m.assets:[]).catch(()=>[])
    :[];
  const res=await fetch(beanFiles.database);
  if(!res.ok)throw Error('Could not load the library.');
  window.beanData=JSON.parse(new TextDecoder().decode(fflate.gunzipSync(new Uint8Array(await res.arrayBuffer()))));
  window.GEOMETRY_ASSETS=await localCAD;
  await new Promise((resolve,reject)=>{
   const s=document.createElement('script');
   s.src="${app}";s.onload=()=>document.body.dataset.page?resolve():reject(Error("Workbench startup failed."));s.onerror=()=>reject(Error('Could not load Studio.'));
   document.body.append(s)
  });
 }catch(e){
  const view=document.getElementById('view');
  view.textContent='Studio could not open. '+e.message+' ';
  const button=document.createElement('button');button.textContent='Retry';button.onclick=()=>location.reload();view.append(button)
 }
})();
</script></body></html>`;
const guide =
  "<style>" +
  read("guide.css") +
  read("settings.css") +
  read("brand.css") +
  "</style><script>" +
  read("guide.js") +
  "</script>";
fs.writeFileSync(
  "dist/index.html",
  shell.replace("</body>", () => guide + "</body>"),
);
console.log(
  "Validated",
  db.robots.length,
  "dossiers,",
  Object.keys(db.hostImages).length,
  "images,",
  model.master.parts.length,
  "parts.",
  app,
);

for (const n of fs.readdirSync("dist"))
  if (
    /^(?:studio|experiments|inter|team|workbench|studies|vault|agent-map)-[a-f0-9]{12}\.(js|css|png|woff2|gz|zip|md)$/.test(
      n,
    ) &&
    !generated.has(n)
  )
    fs.unlinkSync("dist/" + n);

// Lightning's binary assets are the supplied lossless gzip streams.
for (const f of ["index.html", "app.js", "review.js", "review.css"]) {
  const data = read("lightning/" + f);
  fs.writeFileSync(
    "dist/play/lightning/" + f,
    f === "app.js"
      ? transformSync(data, {
          minify: true,
          legalComments: "eof",
          target: "es2020",
        }).code
      : data,
  );
}

fs.cpSync("src/covers", "dist/assets/robots/covers", { recursive: true });
await import("./src/lowline/build.cjs");
const { projects, stepOf } = createRequire(import.meta.url)(
  "./src/cad-projects.cjs",
);
const exportsById = {};
for (const [key, name] of projects) {
  if (key === "strata") continue;
  if (key === "bioturret") {
    exportsById[key] = [name, stepOf(key)];
    exportsById["bioturret-fixed"] = [
      "BioTurret R2 fixed",
      "play/BioTurret-R2-fixed.step.json",
    ];
    continue;
  }
  exportsById[key] = [
    key === "reference" ? "Dumper F (archive)" : name,
    key === "reference" ? files.assembly : stepOf(key),
  ];
  const page = "dist/assets/robots/cad-" + key + ".html";
  const html = fs.readFileSync(page, "utf8");
  if (!html.includes("step/direct.js"))
    fs.writeFileSync(
      page,
      html +
        '<script src="../../step/save.js"></script><script src="../../step/direct.js"></script>',
    );
}
fs.writeFileSync("dist/step/projects.json", JSON.stringify(exportsById));
fs.writeFileSync(
  "dist/step/dumper.js",
  'importScripts("../' +
    files.fflate +
    '");\n' +
    read("step/unpack-dumper.js") +
    "onmessage=({data})=>{const result=unpackDumper(data,true);postMessage(result,[result.buffer])}\n",
);
// Download code shared by the Workbench, the inspector and archived pages.
for (const f of fs.readdirSync("src/step"))
  if (f !== "unpack-dumper.js")
    fs.copyFileSync("src/step/" + f, "dist/step/" + f);
