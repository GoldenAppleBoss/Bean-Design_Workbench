// Run from the kit output directory, passing the Workbench root and pristine v27 commit.
const fs = require("fs"),
  z = require("zlib"),
  crypto = require("crypto"),
  cp = require("child_process"),
  p = process.argv[2],
  base = process.argv[3] || "cbb5573";
const read = (k) =>
  cp.execFileSync("git", ["show", base + ":Bean Design Workbench/" + k], {
    cwd: p,
    maxBuffer: 120000000,
  });
const put = (k, s) => fs.writeFileSync(p + "/" + k, s),
  zip = (o) => z.gzipSync(JSON.stringify(o)),
  sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const [meshes, parts] = JSON.parse(fs.readFileSync("kit.json")),
  keys = Object.keys(meshes);
const file = "src/crystal/onyx-r9.bin",
  match = "src/play/onyx-match.bin",
  step = "dist/step/Onyx-27",
  csv = "src/crystal/r9-parts.csv";
const d = JSON.parse(z.gunzipSync(read(file))),
  lite = JSON.parse(z.gunzipSync(read(match)));
const meta = JSON.parse(read(step + ".json")),
  start = d.mesh.length;
if (
  parts.length !== 24 ||
  parts.some((p) => !["#30343A", "#BCC5CE", "#303948"].includes(p[3]))
)
  throw Error("Check hardware and natural finishes");
if (d.items.length !== 3821 || meta.highestEntity !== 23859885)
  throw Error("Unexpected base CAD");
let last = meta.highestEntity,
  defs = {},
  body = "",
  axes = [];
function emit(s) {
  body += "#" + ++last + " = " + s + ";\n";
  return last;
}
function screw(v) {
  const r = [0, 1, 2].map((j) => v.filter((_, i) => i % 3 === j)),
    lo = Math.min(...r[0]),
    hi = Math.max(...r[0]),
    out = [],
    f = [];
  for (let [x, radius] of [
    [lo, 95],
    [0, 95],
    [0, 180],
    [53, 180],
    [hi, 93],
  ]) {
    const n = out.length / 3;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        m = n + ((i + 1) % 12);
      out.push(
        x,
        Math.round(radius * Math.cos(a)),
        Math.round(radius * Math.sin(a)),
      );
      if (n) f.push(n + i - 12, m - 12, m, n + i - 12, m, n + i);
    }
  }
  for (let i = 1; i < 11; i++) f.push(0, i + 1, i, 48, 48 + i, 49 + i);
  return [out, f];
}
for (const [i, k] of keys.entries()) {
  const local = fs
    .readFileSync("solid" + i + ".step", "utf8")
    .split("DATA;")[1]
    .split("ENDSEC;")[0]
    .replaceAll("\r", "")
    .replace(/Open CASCADE STEP translator [^']+/g, k);
  if (
    !local.includes("#10 = ADVANCED_BREP_SHAPE_REPRESENTATION") ||
    !local.includes("#5 = PRODUCT_DEFINITION(")
  )
    throw Error(k);
  const offset = last;
  defs[k] = offset;
  body += local.replace(/#(\d+)/g, (_, id) => {
    let n = offset + Number(id);
    last = Math.max(last, n);
    return "#" + n;
  });
  const [v, t] = meshes[k],
    box = [];
  for (let h = 0; h < 3; h++) {
    const a = v.filter((_, j) => j % 3 === h),
      l = Math.min(...a),
      u = Math.max(...a);
    box[h] = (l + u) / 2;
    box[h + 3] = (u - l) / 2;
  }
  d.mesh.push([v, t]);
  d.contact21.push(box);
  d.lod22.push(null);
  lite.mesh.push(k.startsWith("WCP") ? screw(v) : [v, t]);
}
let rows = "",
  catalog = "";
const quote = (x) => '"' + x + '"';
for (const [id, k, pos, color, roll] of parts) {
  const i = start + keys.indexOf(k),
    a = [roll ? Math.PI : 0, 0, 0],
    item = [id, k, "Frame", i, color, pos, a, k, "A05"];
  d.items.push(item);
  lite.items.push(item);
  const url = k.startsWith("WCP")
    ? "https://wcproducts.info/files/frc/cad/" + k + ".step"
    : k === "Limelight 4"
      ? "https://downloads.limelightvision.io/cad/LIMELIGHT4CAD_STEP.stp"
      : "";
  d.partReview[id] = [
    url
      ? "Supplier STEP · " + k
      : "BEAN · bare 6061-T6 · " +
        (k.startsWith("Carrier")
          ? "tap #10-32"
          : k.startsWith("Indexed")
            ? "locate over hoist screw head"
            : "vented lens guard"),
    url,
    "",
    "Frame",
  ];
  rows +=
    [id, k, "A05", "Frame", k, i, ...pos, ...a, color].map(quote).join(",") +
    "\n";
  catalog +=
    [id, k, "A05", i, url || "BEAN vision mount"].map(quote).join(",") + "\n";
  // CAD robot coordinates are inches. STEP uses (-Y, X - 2.55, Z) in mm.
  const point = [-pos[1], pos[0] - 2.55, pos[2]];
  const pt = emit(
      "CARTESIAN_POINT('',(" +
        point.map((x) => (25.4 * x).toFixed(8)).join(",") +
        "))",
    ),
    axis = emit("DIRECTION('',(0.,0.," + (roll ? "-" : "") + "1.))");
  const xdir = emit("DIRECTION('',(0.,1.,0.))");
  const ref = emit(
    "AXIS2_PLACEMENT_3D('',#" + pt + ",#" + axis + ",#" + xdir + ")",
  );
  axes.push("#" + ref);
  const off = defs[k],
    usage = emit(
      "NEXT_ASSEMBLY_USAGE_OCCURRENCE('" +
        id +
        "','" +
        id +
        " " +
        k +
        "','',#23843202,#" +
        (off + 5) +
        ",$)",
    );
  const ps = emit("PRODUCT_DEFINITION_SHAPE('','',#" + usage + ")"),
    tr = emit(
      "ITEM_DEFINED_TRANSFORMATION('','',#" + (off + 11) + ",#" + ref + ")",
    );
  const rr = emit(
    "(REPRESENTATION_RELATIONSHIP('','',#" +
      (off + 10) +
      ",#23843199)REPRESENTATION_RELATIONSHIP_WITH_TRANSFORMATION(#" +
      tr +
      ")SHAPE_REPRESENTATION_RELATIONSHIP())",
  );
  emit("CONTEXT_DEPENDENT_SHAPE_REPRESENTATION(#" + rr + ",#" + ps + ")");
}
const cad = zip(d);
put(file, cad);
put("dist/assets/robots/onyx-r9.bin", cad);
const proxy = zip(lite);
put(match, proxy);
put("dist/play/onyx-match.bin", proxy);
const html = "src/crystal/Onyx-27.html",
  s = read(html).toString(),
  ix = s.indexOf('id="asset-onyx-r9">') + 'id="asset-onyx-r9">'.length;
if (s.slice(ix, ix + 4) !== "H4sI") throw Error("embedded asset");
let page =
  s.slice(0, ix) + cad.toString("base64") + s.slice(s.indexOf("<", ix));
page = page.replace(meta.sha, sha(cad));
put(html, page);
put("dist/play/Onyx-27.html", page);
const list = read(csv).toString().trimEnd() + "\n" + rows;
put(csv, list);
put("dist/assets/robots/r9-parts.csv", list);
put(
  step + ".csv",
  read(step + ".csv")
    .toString()
    .trimEnd() +
    "\n" +
    catalog,
);
const raw = z.gunzipSync(read(step + ".delta.bin")),
  key = "#23843199 = SHAPE_REPRESENTATION('',(#11,",
  ix2 = raw.lastIndexOf(key) + key.length,
  end = raw.lastIndexOf("ENDSEC;");
if (ix2 < key.length || end < ix2) throw Error("STEP parent");
const updated = Buffer.concat([
  raw.subarray(0, ix2),
  Buffer.from(axes.join(",") + ",\n"),
  raw.subarray(ix2, end),
  Buffer.from(body),
  raw.subarray(end),
]);
const delta = z.gzipSync(updated);
meta.length += updated.length - raw.length;
meta.highestEntity = last;
meta.sha = sha(cad);
meta.compressed = delta.length;
meta.solids += keys.length;
meta.definitions += keys.length;
for (let key of ["parts", "analytic", "custom"]) meta[key] += parts.length;
put(step + ".delta.bin", delta);
put(step + ".json", JSON.stringify(meta));
cp.execFileSync(process.execPath, ["src/onyx-vision/verify.mjs", "--seal"], {
  cwd: p,
  stdio: "inherit",
});
