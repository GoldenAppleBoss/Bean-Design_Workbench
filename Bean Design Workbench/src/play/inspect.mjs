import { mountIntake } from "./intake-rig.mjs";
import "../cad-finish.js";
import { prefs, remember } from "./workspace.mjs";
import { loadSummit } from "./summit-c.mjs";
import { selectBio, bioVersions, currentBio } from "./bio-version.mjs";
import { profile, installReview, manualPose, applyPose } from "./review.mjs";
import { displayRobot, motions } from "./inspect-animation.mjs";
import { readPreferences, graphicsProfile } from "./preferences.mjs";
import { makeRender } from "./review-canvas.mjs";
import { roundRadius } from "./round.mjs";
import * as T from "three";
import { viewer } from "./viewer.mjs";
import { Match, library, lineup } from "./engine.mjs";
import { robot, chassis } from "./models.mjs";
import { f3 } from "./dumper-f3.mjs";
import { assemble, channels } from "./articulate.mjs";
import { read, index, populate } from "./registry.mjs";
import { gunzipSync } from "three/addons/libs/fflate.module.js";
import { interviews } from "./interviews.mjs";
const $ = (s) => document.querySelector(s),
  V = T.Vector3,
  inches = 0.0254,
  D = Math.PI / 180,
  fmt = (v) => (v / inches).toFixed(3) + "″";
const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt() + ";");
const palettes = [
  0x275e89, 0x008872, 0xe2a04e, 0x7359a6, 0x559dce, 0xcf6046, 0x56a597,
  0x626e8c,
];
const link = (href, t) =>
  '<a target="_blank" rel="noopener" href="' +
  esc(href) +
  '">' +
  esc(t) +
  "</a>";
function button(group, name, action, key = "") {
  const el = document.createElement("button");
  el.textContent = name;
  el.title = key || name;
  el.onclick = action;
  $(group).append(el);
  return el;
}
function sections(year, page) {
  const groups =
    year === 25
      ? [
          [6, "Chassis"],
          [8, "Straightenator"],
          [21, "Intake"],
          [22, "Cradle"],
          [41, "Elevator"],
          [45, "Gripper"],
          [53, "Climber"],
          [56, "Bumpers"],
        ]
      : [
          [1, "Master assembly"],
          [4, "Chassis"],
          [12, "Turret and feed"],
          [16, "Roller conveyor"],
          [21, "Intake"],
          [24, "Bumpers"],
        ];
  return groups.find((a) => page <= a[0])?.[1] || "Hardware";
}
function family(year, code) {
  const n = Number(code.match(/P(\d+)/)?.[1]);
  return (
    (year === 25
      ? [
          [99, "Chassis"],
          [199, "Intake"],
          [299, "Straightenator"],
          [399, "Elevator"],
          [599, "Gripper"],
          [699, "Climber"],
          [799, "Lighting"],
        ]
      : [
          [99, "Chassis"],
          [199, "Turret and feed"],
          [499, "Roller conveyor"],
          [579, "Intake"],
          [799, "Hopper"],
        ]
    ).find((a) => n <= a[0])?.[1] || (n >= 800 ? "Bumpers" : "Hardware")
  );
}
export async function inspect() {
  const params = new URLSearchParams(location.search),
    requested =
      params.get("inspect") || (window.BIO_LOCAL ? "biobean" : "op25");
  const legacySummit = requested === "summit-legacy",
    id = legacySummit ? "summit" :
      requested === "bioturret-r2" ? "bioturret" :
      requested === "bioturret" && !params.has("run") ? "bioturret-r4" : requested;
  const summit = id === "summit" && !legacySummit;
  if (id === "biobean" && !window.BIO_LOCAL && params.get("rev") === "1") {
    const run =
      { pair: "intake", seed: "score", door: "door", climb: "climb" }[
        params.get("run")
      ] || "cad";
    location.replace("../assets/robots/cad-biobean.html#" + run);
    return;
  }
  try {
    populate(library, await index());
  } catch {}
  const m = library[id],
    op = id === "op25" || id === "op26",
    light = id === "op25",
    year = light ? 25 : 26;
  const bio = id === "biobean",
    r4 = id === "bioturret-r4",
    r2 = id === "bioturret" || id === "bioturret-fixed";
  // The original self-contained package embeds only the v3 asset.
  const revision =
    window.BIO_LOCAL === true
      ? 3
      : Number(window.BIO_LOCAL || params.get("rev"));
  const bioRevision = selectBio(revision);
  const revisionLabel = (n) => (n === 3 ? "3.1" : String(n));
  const archive = bio && bioRevision !== currentBio,
    bioV2 = bio && bioRevision === 2;
  const catalog = bio && !bioV2;
  const currentTitle = (key, name) =>
    window.BIO_LOCAL
      ? name
      : key === "summit"
        ? name + " · Intake R2"
        : key === "biobean"
          ? name + " · Recessed intake"
          : name;
  const title = legacySummit
    ? "Lowline Summit · 716-body archive"
    : archive
      ? "BioBean v" + revisionLabel(bioRevision) + " · Archive"
      : currentTitle(id, m?.name);
  const pick = $("#robot");
  for (const k of [
    "op25",
    "op26",
    ...Object.keys(library).filter((k) => !["op25", "op26"].includes(k)),
  ]) {
    const t = library[k];
    pick.add(
      new Option(
        (t.teamModel?.year || t.game) +
          " · " +
          (k === requested ? title : currentTitle(k, t.name)),
        k,
        false,
        k === requested,
      ),
    );
    if (k === "summit" && !window.BIO_LOCAL)
      pick.add(
        new Option(
          "heist · Lowline Summit · 716-body archive",
          "summit-legacy",
          false,
          legacySummit,
        ),
      );
  }
  pick.onchange = () =>
    (location.search =
      "?inspect=" +
      encodeURIComponent(pick.value === "bioturret" ? "bioturret-r2" : pick.value) +
      (document.body.classList.contains("simulation") ? "&simulation=1" : ""));
  if (!m) throw Error("Robot unavailable in this browser.");
  document.title = title + " · CAD inspector";
  const { graphics, physics } = readPreferences();
  const quality = graphicsProfile(graphics);
  let b;
  if (physics) {
    const slots = lineup(m.game);
    slots[0].id = id;
    b = new Match(m.game, slots).bots[0];
  } else {
    b = displayRobot(m);
  }
  const dumper = id === "dumper",
    iso =
      m.game === "crystal"
        ? [-1.25, -2, 0.98]
        : dumper
          ? [Math.sin(-0.565), -Math.cos(-0.565), Math.tan(0.525)]
          : light
            ? [2, 2.26, 1.87]
            : [2, -2, 1.45];

  if (bio) b.bioRevision = bioRevision;
  b.team = dumper ? 0 : 1;
  const file = m.upload ? await read(id) : null;
  chassis.inspect = true;
  const root = summit
    ? await loadSummit()
    : file
      ? assemble(file, true)
      : await robot(b);
  chassis.inspect = false;
  const intakeKey =
    !file &&
    !window.BIO_LOCAL &&
    (summit
      ? "lowline"
      : bio && !archive && bioRevision === 6.7
        ? "biobean"
        : null);
  const mounted = intakeKey ? await mountIntake(root, bio) : null;
  if (mounted) root.userData.mounted = mounted;
  const pkg = light
    ? "https://2056.ca/wp-content/uploads/2025/05/OPR25-2056-Drawing-Package-comp.pdf"
    : "https://2056.ca/wp-content/uploads/2026/10/OPR26-B-2056-Drawing-Package.pdf";
  const db = op
    ? JSON.parse(
        new TextDecoder().decode(
          gunzipSync(
            new Uint8Array(await (await fetch(id + ".bin")).arrayBuffer()),
          ),
        ),
      )
    : { sheets: [], bom: [] };
  const sheets = db.sheets.map(([page, code, title, mat, lb]) => ({
    page,
    code,
    title,
    mat,
    lb,
    group: family(year, code),
  }));
  const bom = db.bom.map(([page, code, title, qty]) => ({
    page,
    code,
    title,
    qty,
    group: sections(year, page) + " · p. " + page,
  }));
  const source = interviews[id];
  const shots = light
    ? [
        [141, "Straightener"],
        [232, "Coral in hand"],
        [373, "Hanger"],
      ]
    : [
        [89, "Intake"],
        [233, "Roller bed"],
        [396, "Turret"],
      ];
  const references = op
    ? shots
        .map(([t, label]) =>
          link(
            source.btb + "&t=" + t + "s",
            label +
              " " +
              Math.floor(t / 60) +
              ":" +
              String(t % 60).padStart(2, "0"),
          ),
        )
        .join(" ")
    : "";
  $("#sources").innerHTML = op
    ? link(pkg, "Drawings") +
      link(source.source, "Binder") +
      link(source.btb, "Interview") +
      "<p>BEAN reconstruction · " +
      sheets.length +
      " indexed sheets. BOM text uses OCR. Check the linked page before using a quantity or weight. Rows describe individual assemblies and revisions. Dimensions and timing are estimates. Interview previews show individual poses only.</p>" +
      references
    : "<p>Dimensions describe the displayed mesh. Motion ranges are simulation values.</p>";
  if (bio) {
    const { version, count, occurrences, massKg } = root.userData.bio;
    let kitGrams = 0;
    root.traverse((o) => {
      if (o.userData.accessory) kitGrams += o.userData.records[0].g || 0;
    });
    const note =
      version === currentBio
        ? "Three 62 mm lift bands support the Seed across the intake. Two transfer bands move it over the idlers. The pickup and transfer rollers share a drive. Three lower magazine belts and four lower meter belts support an off-center Seed up to the launcher. The model includes the battery and bumpers."
        : version === 6.6
          ? "Three lift bands span the intake. A single lower magazine belt and two lower meter belts leave the sides open."
          : version === 6.5
            ? "The single center band leaves wide openings at the sides. The two transfer bands also drive the elbow shaft."
            : version === 6.4
              ? "Four powered shafts, five wide traction bands and two free idlers carry the Seed to the index belts. Timing belts run beside the solid side plates. Simulation includes battery and bumpers."
              : version === 5.3
                ? "Guarded Barn drive and padded keepers."
                : version === 5.2
                  ? "The flat 1/16-inch 6061 bellypan stays bolted to the rails. Choose Battery swap in Simulation to review the service path. Timing is illustrative."
                  : version === 5.1
                    ? "Each bent flange has three dedicated pan clamps and four shared bumper bolts. Search for “Permanent deck clamp” to list the 12 fasteners."
                    : version === 5
                      ? "The internal guides start behind the roller. Hide the transmission guard face to inspect the gear mesh. The aluminum camera mount follows launcher pitch. The Barn study ends with the four dogs seated."
                      : bioV2
                        ? "147 mm nominal Seed · 19.3 mm peak compression<br>3.09 mm rigid ramp clearance in the nominal model. Test under load before release."
                        : "Select a part to check its material, mass estimate and available supplier or FRCDesign references.";
    const linerLink =
      version === 5.4
        ? '<a href="BioBean-wide-liners.step" download>Slapdown leaves STEP · 4131 / 4137</a>'
        : "";
    const bom =
      bioV2 || mounted
        ? ""
        : '<a href="biobean' +
          version +
          '.csv" download>Download BOM</a><a href="biobean' +
          version +
          '-custom.csv" download>Custom parts</a>';
    const links = window.BIO_LOCAL
      ? ""
      : linerLink +
        bom +
        [...bioVersions, 1]
          .filter((n) => n !== version)
          .map((n) => {
            const q = new URLSearchParams(params);
            q.set("rev", n);
            return link(
              "?" + q,
              n === currentBio
                ? "Current v" + revisionLabel(n)
                : "v" + revisionLabel(n) + " archive",
            );
          })
          .join(" ");
    if (mounted) $("#sources").innerHTML += links;
    else
      $("#sources").innerHTML +=
        "<p>BEAN 1833 · v" +
        revisionLabel(version) +
        (archive ? " archive" : " design review") +
        "<br>" +
        count.toLocaleString("en-US") +
        " solids · " +
        occurrences.toLocaleString("en-US") +
        " parts · " +
        massKg.toFixed(2) +
        " kg estimated" +
        (kitGrams
          ? " before sponsor kit (adds " +
            (kitGrams / 1000).toFixed(2) +
            " kg plus adhesive and graphics)"
          : "") +
        "<br>" +
        note +
        "</p>" +
        links;
  }
  if (r4) {
    const { occurrences, estimatedDryKg } = root.userData.bioTurret;
    $("#sources").innerHTML =
      "<p>BioTurret R4F · " +
      occurrences.toLocaleString("en-US") +
      " parts · " +
      (estimatedDryKg / 0.45359237).toFixed(2) +
      " lb estimated dry. Run two Seeds through the Playground practice lane from any starting heading.</p>" +
      link("bioturret-r4/index.html", "Assembly and STEP download");
    $("#find").placeholder = "Find a part, SKU or material";
  }
  if (r2) {
    $("#sources").innerHTML =
      "<p>BioTurret R2 · " +
      (id === "bioturret"
        ? "Independent shooter and shuttle. Choose Shoot on the move to compare field-relative lead with direct aim"
        : "Rigid adapters · chassis aim") +
      ". The two-Seed simulation starts on carpet and computes exit velocity. Foam response and sensing need bench tests.</p>" +
      link("bioturret-inspection.csv", "Component provenance");
    $("#find").placeholder = "Find a part or assembly";
  }
  if (light)
    $("#sources").innerHTML += link(
      "lightning/index.html",
      "Lightning drawing viewer",
    );
  if (summit) {
    $("#find").placeholder = "Find a part, SKU or material";
    $("#filter").replaceChildren(
      ...["All model parts", "Supplier CAD", "Custom parts"].map(
        (t) => new Option(t),
      ),
    );
    $("#colour").options[2].disabled = true;
    if (!mounted)
      $("#sources").innerHTML =
        "<p>Summit H · Select a part for its mass and supplier information.</p>" +
        link("../assets/lowline/Lowline-review-h.md", "Engineering review");
  } else if (catalog) {
    $("#colour").options[1].textContent = "Part references";
    $("#colour").options[2].disabled = true;
    $("#find").placeholder = "Find a part, supplier or material";
    $("#filter").replaceChildren(
      ...[
        "All model parts",
        "Supplier references",
        "FRCDesign references",
        "No linked reference",
      ].map((t) => new Option(t)),
    );
  } else if (r4) {
    $("#filter").replaceChildren(
      ...["All model parts", "Catalog and supplier CAD", "Other parts"].map(
        (t) => new Option(t),
      ),
    );
    $("#colour").options[2].disabled = true;
  } else if (!op)
    for (const i of [1, 2, 4, 5, 6]) $("#filter").options[i].disabled = true;
  const projectKey = {
    bioturret: "bioturret-r2",
    "bioturret-fixed": id,
    strata: "strata",
    dumper: "reference",
    biobean: archive ? "biobean" + bioRevision : "biobean",
    low: "lowline",
    secure: "capture",
    climb: "climb",
    summit: "summit",
    relay: "relay",
    park: "park",
    h2: "h2",
    hopper: "hopper",
  }[id];
  if (legacySummit)
    $("#sources").innerHTML =
      "<p>Archived 716-body match model.</p>" +
      link("?inspect=summit", "Open Summit H");
  if (
    !window.BIO_LOCAL &&
    (summit || (bio && root.userData.bio.version === 6.7))
  ) {
    const accessory = "../assets/robots/" + id + "-sponsors.step";
    $("#sources").innerHTML +=
      "<p>Base CAD and BOM exclude the removable sponsor kit. Insert its STEP at the assembly origin.</p>";
    const a = document.createElement("a");
    a.href = accessory;
    a.download = "";
    a.textContent = "Sponsor kit STEP";
    $("#sources").append(a);
    for (const side of ["R", "L"]) {
      const proof = document.createElement("a");
      proof.href = accessory.replace(".step", "-" + side + ".svg");
      proof.download = "";
      proof.textContent = (side === "R" ? "Right" : "Left") + " artwork SVG";
      $("#sources").append(proof);
    }
  }
  if (mounted) {
    const prefix = "2910/" + intakeKey;
    $("#filter").add(
      new Option(
        bio ? "Recessed intake and transfer" : "Intake R2 and transfer",
        "installed-intake",
      ),
    );
    const a = document.createElement("a");
    a.href = prefix + ".step.gz";
    a.download = "";
    a.textContent = "Deployed intake STEP.gz";
    const revision = bio
      ? "BioBean v" + revisionLabel(bioRevision) + " · Recessed guides"
      : "Lowline Summit H · Intake R2 · WCP-0941 and REV-41-3336";
    $("#sources").insertAdjacentHTML(
      "afterbegin",
      "<p>" +
        revision +
        ". STEP and inventory cover the deployed 2910-derived intake and transfer. Faceted STEP exports visible geometry in its current pose.</p>" +
        link(prefix + ".csv", "Intake inventory") +
        link("2910/REVIEW.md", "Integration review"),
    );
    $("#sources").prepend(a);
    button(
      "#tools",
      "Intake STEP",
      () => a.click(),
      "Download the deployed intake subassembly (.step.gz)",
    );
  } else if (r4)
    button(
      "#tools",
      "Native STEP",
      () => window.open("bioturret-r4/index.html", "_blank", "noopener"),
      "Open the assembly viewer to download the native STEP",
    );
  else if (projectKey && !window.BIO_LOCAL)
    button("#tools", "Export STEP", (e) =>
      BeanStep.project(
        legacySummit ? "summit-legacy" : projectKey,
        e.currentTarget,
      ),
    );
  const exportMesh = button(
    "#tools",
    "Faceted STEP",
    (e) => {
      const model = {
        name: title.replace(/[^a-zA-Z0-9 ._-]/g, "-"),
        items: [],
        mesh: [],
      };
      root.updateWorldMatrix(true, true);
      const p = new V(),
        mat = new T.Matrix4();
      root.traverseVisible((o) => {
        const g = o.geometry,
          a = g?.attributes.position;
        if (
          !o.isMesh ||
          o.userData.serviceTool ||
          o.userData.decal ||
          !a ||
          a.count < 3 ||
          o.material?.visible === false
        )
          return;
        for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) {
          if (o.isInstancedMesh) {
            o.getMatrixAt(i, mat);
            mat.premultiply(o.matrixWorld);
          } else mat.copy(o.matrixWorld);
          if (Math.abs(mat.determinant()) < 1e-18) continue;
          const v = new Float64Array(3 * a.count),
            t = g.index
              ? Uint32Array.from(g.index.array)
              : Uint32Array.from({ length: a.count }, (_, j) => j);
          for (let j = 0; j < a.count; j++) {
            p.fromBufferAttribute(a, j)
              .applyMatrix4(mat)
              .multiplyScalar(1000 / 0.0254);
            v[3 * j] = p.y;
            v[3 * j + 1] = -p.x;
            v[3 * j + 2] = p.z;
          }
          if (mat.determinant() < 0)
            for (let j = 0; j < t.length; j += 3)
              [t[j], t[j + 1]] = [t[j + 1], t[j]];
          const k = model.mesh.length;
          model.mesh.push([v, t]);
          model.items.push([
            "P" + k,
            o.name || o.parent?.name || "Component",
            "",
            k,
            "",
            [2.55, 0, 0],
            [0, 0, 0],
          ]);
        }
      });
      if (!model.items.length) return alert("Show a component to export it.");
      BeanStep.mesh(model, e.currentTarget);
    },
    "Export visible geometry in the current pose",
  );
  if (window.BIO_LOCAL) exportMesh.remove();
  else if (params.has("exportStep")) exportMesh.click();
  const halfView = (light ? 14 : 19) * D;
  const stage = $("main"),
    render = makeRender(quality.antialias),
    canvas = render.domElement;
  render.setPixelRatio(quality.cadPixelRatio);
  stage.append(canvas);
  const scene = new T.Scene(),
    sky = new T.HemisphereLight(0xffffff, 0xbdcfe5, light ? 1.23 : 1.88);
  sky.position.set(0, 0, 1);
  scene.add(root, sky);
  for (const v of [
    [3, -4, 6, 2.15],
    [-4, 2, 3, 1.15],
  ]) {
    const key = new T.DirectionalLight(0xffffff, v[3]);
    key.position.set(...v.slice(0, 3));
    scene.add(key);
  }
  const parts = [],
    batch = [],
    groups = new Map(),
    fold = new Set(),
    marks = new T.Group();
  scene.add(marks);
  root.traverse((obj) => {
    if (obj.isMesh && !obj.userData.decal) batch.push(obj);
  });
  for (const obj of batch) {
    let geo = obj.geometry;
    const upload = obj.userData.ranges;
    let records =
      obj.userData.records ||
      upload?.map(([i, start]) => ({ start, upload: file.parts[i] }));
    if (!records?.length) records = [{ start: 0 }];
    if (!geo.attributes.position.count) continue;
    const names = [];
    for (let o = obj; o; o = o.parent) if (o.name) names.unshift(o.name);
    const series = names.join(" "),
      base = names[0] || (obj.userData.frame ? "Chassis" : "Fixed structure");
    let group = base;
    if (/Cage arm|Climber arm/.test(series)) group = "Climber arm";
    if (/Hood sector/.test(series)) group = "Hood sector";
    if (/Floating roller/.test(series)) group = "Floating roller";
    if (/pivot arm/.test(series)) group = "Lightning pivot arm";
    if (group === "feed" && light) group = "Straightenator";
    if (group === "wheel") group = "Drive modules";
    const single = records.length === 1;
    const orig = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    if (!single) obj.visible = true;
    for (let i = 0; i < records.length; i++) {
      const r = records[i],
        start = r.start,
        end = records[i + 1]?.start ?? geo.attributes.position.array.length;
      if (start >= end) continue;
      let geometry = geo,
        body = obj;
      if (!single) {
        geometry = new T.BufferGeometry();
        for (const a of ["position", "color", "normal"]) {
          const v = geo.attributes[a];
          if (v)
            geometry.setAttribute(
              a,
              new T.BufferAttribute(v.array.subarray(start, end), 3),
            );
        }
        body = new T.Mesh(geometry, orig);
        obj.add(body);
      }
      if (!geometry.attributes.normal) geometry.computeVertexNormals();
      geometry.computeBoundingBox();
      const box = geometry.boundingBox,
        center = box.getCenter(new V()),
        size = box.getSize(new V());
      if (!Number.isFinite(size.length())) continue;
      const mat = orig.clone();
      body.material = mat;
      const code =
        r.drawing || (!i ? obj.name.match(/^P\d+(-R\d+)?/)?.[0] : "");
      const sheet = code
        ? sheets.find((s) => s.code.endsWith("-" + code))
        : null;
      const color = geometry.attributes.color
        ? new T.Color().fromBufferAttribute(geometry.attributes.color, 0)
        : mat.color.clone();
      let name =
        sheet?.title ||
        r.upload?.name ||
        r.upload?.label ||
        r.label ||
        obj.name ||
        group;
      if (r.studyId) group = r.assembly || base;
      if (r.upload) group = file.joints[r.upload.joint - 1]?.name || "Chassis";
      const stock = r.profile
        ? "Machined profile"
        : r.axis != null
          ? "Round"
          : r.holes
            ? "Drilled plate"
            : r.box
              ? "Block"
              : "Profile";
      const bought =
        r2 || r4
          ? r.origin?.startsWith("supplier") ||
            (r4 && (r.origin === "catalog" || r.origin === "vendor assembly"))
          : summit
            ? !!r.review?.[2]
            : /^wheel$|^upper$|^lower$|^pickup$|^feed$|Powered star|^grip$|^Powered roller$/.test(
                obj.name,
              ) && !code;
      const dims =
        r.size && !r.holes && !r.profile
          ? r.size.map(Math.abs)
          : size.toArray();
      const p = {
        i: parts.length,
        group,
        name,
        code,
        sheet,
        body,
        center,
        size,
        dims,
        stock,
        color,
        r,
        series,
        bought,
        orig,
        mat,
        home: body.position.clone(),
        single,
      };
      if (summit && bought) p.supplier = r.review[2];
      if (catalog && r.review) {
        const [, , supplier, native] = r.review;
        if (/^https?:\/\//i.test(native)) p.native = native;
        if (supplier !== p.native && /^https?:\/\//i.test(supplier))
          p.supplier = supplier;
      }
      const density = /6061|5052|7075/.test(sheet?.mat)
        ? 0.0975
        : /lexan/i.test(sheet?.mat)
          ? 0.0434
          : null;
      if (sheet?.lb && density && (r.box || r.holes || r.profile)) {
        let volume = size.x * size.y * size.z;
        if (r.holes || r.profile) {
          const a = geometry.attributes.position,
            u = new V(),
            v = new V(),
            w = new V();
          volume = 0;
          for (let j = 0; j < a.count; j += 3)
            volume +=
              u
                .fromBufferAttribute(a, j)
                .dot(
                  v
                    .fromBufferAttribute(a, j + 1)
                    .cross(w.fromBufferAttribute(a, j + 2)),
                ) / 6;
          volume = Math.abs(volume);
        }
        if (r.box && /Tubing/.test(sheet.mat)) {
          const [a, b, c] = dims.slice().sort((a, b) => a - b);
          volume = (a * b - (a - 0.00635) * (b - 0.00635)) * c;
        }
        p.mass = (volume / Math.pow(inches, 3)) * density;
        p.error = (p.mass / sheet.lb - 1) * 100;
      }
      p.label = summit
        ? name
        : (dumper || r2 || r4) && r.studyId
          ? name + " · " + r.studyId
          : (code ? code + " · " : "") +
            name +
            (code || r.upload ? "" : " · " + stock + " " + (i + 1));
      if (code && sheet && p.label.includes(" · " + code + " · "))
        p.label = p.label.slice(code.length + 3);
      if (!groups.has(group)) groups.set(group, groups.size);
      parts.push(p);
      body.userData.partIndex = p.i;
    }
    if (!single) {
      obj.geometry = new T.BufferGeometry();
      obj.geometry.setAttribute(
        "position",
        new T.BufferAttribute(new Float32Array(0), 3),
      );
      obj.raycast = () => {};
    }
  }
  if (!parts.length) throw Error("No visible solids in this revision.");
  if (id === "biobean" || r2 || r4) {
    const ramp = (root.userData.ramp = new T.Group());
    const deck = new T.Mesh(
      new T.BoxGeometry(1.27, 1.35, 0.016),
      new T.MeshStandardMaterial({
        color: 0x8194a3,
        transparent: true,
        opacity: 0.38,
      }),
    );
    deck.rotation.y = Math.atan(0.75);
    deck.position.set(-0.9458, 0, 0.3746);
    ramp.add(deck);
    const ground = new T.Mesh(
      new T.BoxGeometry(1.15, 1.35, 0.016),
      deck.material,
    );
    ground.position.set(0.142, 0, -0.008);
    ramp.add(ground);
    ramp.visible = false;
    scene.add(ramp);
  }
  const defaults = light
    ? { elevator: 9.7, arm: 12, intake: 125, float: 0, climber: 96, drive: 0 }
    : op
      ? { turret: 0, hood: 55, intake: 0, drive: 0 }
      : file
        ? Object.fromEntries(
            [...new Set(file.joints.map((j) => j.channel))].map((k) => [k, 0]),
          )
        : {
            intake: 0,
            ...(m.game === "reef" ? { elevator: 0, arm: 0 } : {}),
            ...(b.turret ? { turret: 0, hood: 55 } : {}),
            drive: 0,
          };
  if (dumper)
    Object.assign(defaults, { intake: 100, hood: 60, steer: 0, wheel: 0 });
  if (id === "biobean") Object.assign(defaults, { leg: 0, pitch: 0 });
  if (bio && bioRevision >= 5.3) defaults.tread = 0;
  if (r2)
    Object.assign(defaults, {
      leg: 0,
      tread: 0,
      intake: 100,
      ...(id === "bioturret" ? { turret: 0, shuttle: 0 } : {}),
    });
  if (r4) {
    delete defaults.hood;
    Object.assign(defaults, {
      leg: 0,
      tread: 0,
      intake: 100,
      turret: 94.8,
      shuttle: 0,
      guide: 146,
    });
  }
  if (id === "strata" || id === "sounder")
    Object.assign(defaults, { sequence: 0, traverse: 0 });
  const program = file || summit || light ? null : physics ? profile(b) : {};
  const animated = !physics;
  let review;
  if (program && b.chop)
    Object.assign(defaults, {
      extension: 33.3,
      climb: 0,
      elevator: 27.5,
      arm: 65,
      intake: 100,
      hood: 58,
    });
  if (
    program &&
    b.m.game === "rebuilt" &&
    !b.turret &&
    (b.teamFuel || b.remy || b.darwin)
  )
    defaults.hood = b.remy ? 74 : 80;
  defaults.explode = 0;
  // The WebGL edge pass has constant cost per pixel regardless of the part count.
  let state = {
    pose: { ...defaults },
    hide: [],
    ghost: [],
    cut: 0,
    flip: false,
    plane: 0.5,
    colour: $("#colour").options[prefs.colour]?.disabled ? 0 : prefs.colour,
    edges: prefs.edges,
    ortho: prefs.ortho,
    grab: false,
    measure: false,
  };
  let sel = [],
    focus = null,
    point = null,
    bounds;
  const undo = [],
    redo = [],
    keys = {},
    inputs = {},
    buttons = [];
  const cad = viewer({
    canvas,
    stage,
    halfView,
    iso,
    ortho: state.ortho,
    marks,
    readout: (text) => ($("#readout").textContent = text),
    render: () =>
      globalThis.BeanFinish.draw(T, render, scene, cad.camera, state.edges),
    setSize(w, h) {
      render.setSize(w, h, false);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
    },
  });
  const { paint: draw, clearMeasure } = cad;
  cad.sensitivity(+(document.querySelector("#sensitivity23")?.value || 1));
  canvas.onviewerchange23 = cad.sensitivity;
  const visible = () => parts.filter((p) => p.body.visible);
  function snapshot() {
    return JSON.stringify(state);
  }
  function save(old = snapshot()) {
    if (undo.at(-1) !== old) undo.push(old);
    if (undo.length > 70) undo.shift();
    redo.length = 0;
  }
  function change(fn) {
    save();
    fn();
    refresh();
  }
  function history(from, to) {
    if (!from.length) return;
    to.push(snapshot());
    state = JSON.parse(from.pop());
    clearMeasure();
    refresh();
  }
  function move(override) {
    if (animated && !override && review?.active) return review.refresh();
    const p = override || state.pose,
      f = light ? 1 - p.intake / 125 : (p.intake || 0) / 100;
    if (summit) root.pose(p);
    else if (program) {
      if (review && !animated) review.refresh();
      else {
        manualPose(b, p);
        if (animated) {
          b.hang = p.hang || null;
          if (r2) b.hoodTrim = p.hoodTrim || 0;
        }
        applyPose(root, b);
      }
    } else if (file)
      root.pose(
        Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v / 100])),
      );
    else {
      if (light)
        b.inspector = {
          height: 0.38 + p.elevator * inches,
          climber: p.climber,
          intake: p.intake,
          float: p.float,
        };
      if (b.hopper) {
        b.hopper.front = 0.332 + 0.297 * f;
        b.hopper.angle = (1 - f) * 1.87;
      }
      Object.assign(b, {
        rollerDown: f,
        roll: p.drive * D,
        flyAngle: p.drive * D,
        leg: (p.leg || 0) / 100,
        sequence: p.sequence || 0,
        traverse: p.traverse || 0,
        deploy: f,
        roller: p.drive * D,
        rotor: p.drive * D,
        belt: p.drive * D,
        mouth: f,
        rollerAngle: p.drive * D,
        elevator: 0.49 + (p.elevator || 0) * inches,
        wristAngle: -(p.arm || 0) * D,
        turretYaw: (p.turret || 0) * D,
        hoodAngle: (90 - (p.hood || 55)) * D,
      });
      root.tick(b);
    }
    if (mounted && summit) mounted(f, (p.drive || 0) * D, (p.drive || 0) * D);
    root.updateMatrixWorld(true);
    const line = root.children[0]?.userData.line;
    if (line)
      $("#line").textContent =
        "Line span " +
        fmt(line[0]) +
        " · moment arm " +
        fmt(line[1]) +
        " (estimated)";
    for (const [k, input] of Object.entries(inputs)) {
      if (!animated && review?.active && k !== "explode") continue;
      input.value = p[k];
      input.nextElementSibling.textContent =
        p[k].toFixed(
          k === "explode"
            ? 2
            : (k === "elevator" && !file) ||
                k === "tread" ||
                (dumper && k === "hood")
              ? 1
              : 0,
        ) + input.dataset.unit;
    }
    for (const p of parts)
      if (!p.single)
        p.body.position
          .copy(p.home)
          .addScaledVector(p.center, state.pose.explode);
    root.updateMatrixWorld(true);
    // Animation playback and envelope sampling draw the final pose themselves.
    if (!animated || !override) draw();
  }
  function extent(set = visible()) {
    const box = new T.Box3();
    for (const p of set)
      box.union(
        p.body.geometry.boundingBox.clone().applyMatrix4(p.body.matrixWorld),
      );
    if (box.isEmpty())
      box.setFromCenterAndSize(new V(0, 0, 0.5), new V(1, 1, 1));
    return box;
  }
  function fit(dir = null, set = visible(), envelope = null) {
    if (!envelope && (light || !file) && set.length)
      return cad.fit(
        set.map((p) => p.body),
        { dir, margin: dumper ? 1.165 : 1.1 },
      );
    const box = envelope || extent(set),
      center = box.getCenter(new V()),
      s = box.getSize(new V());
    const d = dir ? new V(...dir) : cad.direction();
    let scale = Math.max(
      0.016,
      (s.length() * 0.55) / Math.min(1, stage.clientWidth / stage.clientHeight),
    );
    if (envelope) {
      const n = d.clone().normalize(),
        right = new V().crossVectors(cad.camera.up, n).normalize(),
        up = new V().crossVectors(n, right);
      const aspect = stage.clientWidth / stage.clientHeight,
        point = new V();
      const pad = stage.classList.contains("reviewing")
        ? Math.min(0.32, 103 / stage.clientHeight)
        : 0.02;
      const tangent = state.ortho ? 0 : Math.tan(halfView);
      let r = -Infinity,
        l = r,
        top = r,
        bottom = r;
      const include = (p, radius = 0) => {
        const x = p.dot(right) / aspect,
          y = p.dot(up),
          z = p.dot(n) * tangent;
        r = Math.max(r, x + z + radius / aspect);
        l = Math.max(l, -x + z + radius / aspect);
        top = Math.max(top, y + z + radius);
        bottom = Math.max(bottom, -y + z + radius);
      };
      const visit = (pieces) => {
        const boundsOf = (body) => {
          const { min, max } = body.geometry.boundingBox;
          for (let i = 0; i < 8; i++)
            include(
              point
                .set(
                  i & 1 ? max.x : min.x,
                  i & 2 ? max.y : min.y,
                  i & 4 ? max.z : min.z,
                )
                .applyMatrix4(body.matrixWorld)
                .sub(center),
            );
        };
        for (const { body } of set) boundsOf(body);
        if (b.bioService && b.serviceTime)
          root.traverse((o) => {
            if (o.userData.serviceTool) boundsOf(o);
          });
        for (const piece of pieces) {
          if (
            piece.type === "plate" ||
            (!envelope.fixture &&
              !piece.held &&
              Math.hypot(...piece.pos.slice(0, 2)) > 1.06)
          )
            continue;
          include(
            point.fromArray(piece.pos).sub(center),
            {
              panel: 0.305,
              algae: 0.206,
              coral: 0.16,
              crystal: 0.156,
              seed: 0.127,
            }[piece.type] || 0.089,
          );
        }
      };
      if (envelope.inspectPath) envelope.inspectPath(visit);
      else
        visit(
          scene.children
            .filter((o) => o.name.startsWith("Review ") && o.visible)
            .map((o) => ({ pos: o.position.toArray(), type: o.name.slice(7) })),
        );
      for (const p of envelope.fixture || [])
        include(point.fromArray(p.pos).sub(center), p.radius);
      if (Number.isFinite(r + l + top + bottom)) {
        scale =
          Math.max(0.02, (r + l) * 0.5, ((top + bottom) * 0.5) / (1 - pad)) *
          1.102;
        center
          .addScaledVector(right, ((r - l) * aspect) / 2)
          .addScaledVector(up, (top - bottom) / 2 - scale * pad);
      }
    }
    cad.place(center, d, scale);
  }
  for (const [k, d] of Object.entries({
    Front: [1, 0, 0],
    Rear: [-1, 0, 0],
    Left: [0, 1, 0],
    Right: [0, -1, 0],
    Top: [0.00001, 0, 1],
    Bottom: [0.00001, 0, -1],
    Corner: iso,
    Fit: null,
  }))
    button("#views", k, () => fit(d), "View " + k);

  const panels = parts.filter(
    (p) =>
      p.body.userData.accessory &&
      p.body.children.some((c) => c.userData.decal),
  );
  if (panels.length === 2) {
    const right = panels.find((p) => p.r.studyId.startsWith("SP-R-"));
    let next = right;
    button(
      "#views",
      "Sponsors",
      () => {
        review?.stop();
        if (!next.body.visible || state.cut || state.ghost.length) show();
        root.updateMatrixWorld(true);
        const direction = new V(
          0,
          next === right ? -1 : 1,
          0,
        ).transformDirection(next.body.matrixWorld);
        fit(direction.toArray(), [next]);
        next = panels.find((p) => p !== next);
      },
      "Frame the sponsor panel. Click again to see the opposite side.",
    );
  }
  function toggle(k) {
    change(() => {
      state[k] = !state[k];
      if (k === "measure") clearMeasure();
    });
  }
  function show() {
    change(() => {
      state.hide = [];
      state.ghost = [];
      state.cut = 0;
    });
  }
  function act(action, ids = sel) {
    if (action === "Ghost" && state.ghost.length) {
      change(() => (state.ghost = []));
      return;
    }
    if (!ids.length) return;
    if (action === "Fit")
      return fit(
        null,
        ids.map((i) => parts[i]),
      );
    const set = new Set(ids),
      rest = parts.filter((p) => !set.has(p.i)).map((p) => p.i);
    change(() => {
      if (action === "Only") {
        state.hide = rest;
        state.ghost = [];
      }
      if (action === "Ghost") {
        state.hide = [];
        state.ghost = state.ghost.length ? [] : rest;
      }
      if (action === "Hide") state.hide = [...new Set([...state.hide, ...ids])];
      if (action === "Show") state.hide = state.hide.filter((i) => !set.has(i));
    });
  }
  for (const [k, n, t] of [
    ["edges", "Edges", "E"],
    ["ortho", "Parallel view", "O"],
    ["grab", "Grab to move", "V"],
    ["measure", "Measure", "M"],
  ])
    keys[k] = button("#tools", n, () => toggle(k), t);
  const back = button("#tools", "Undo", () => history(undo, redo), "Ctrl+Z"),
    forward = button("#tools", "Redo", () => history(redo, undo), "Ctrl+Y");
  button("#tools", "Show everything", show, "A");
  $("#colour").onchange = (e) =>
    change(() => (state.colour = e.target.selectedIndex));
  for (const [i, t] of [
    "Off",
    "Front/rear",
    "Side",
    "Height",
    "Flip",
  ].entries())
    buttons.push(
      button("#cuts", t, () =>
        change(() => {
          if (i === 4) state.flip = !state.flip;
          else state.cut = i;
        }),
      ),
    );
  function cut() {
    const k = state.cut - 1;
    buttons.forEach((b, i) =>
      b.classList.toggle("active", i === 4 ? state.flip : i === state.cut),
    );
    $("#plane").value = state.plane;
    $("#plane").disabled = k < 0;
    if (k < 0) {
      render.clippingPlanes = [];
      cad.section(-1);
      $("#slice").textContent = "Off";
    } else {
      const v =
        bounds.min.getComponent(k) +
        (bounds.max.getComponent(k) - bounds.min.getComponent(k)) * state.plane;
      render.clippingPlanes = [cad.section(k, v, state.flip)];
      $("#slice").textContent = fmt(v);
    }
  }
  // Manual dragging and sliders obey the same exclusion as the robot.
  // Moving any actuator first returns the two conflicting axes to stow.
  function setPose(k, v) {
    const axes = ["intake", "pitch", "leg"];
    if (bio && v > 0 && axes.includes(k))
      for (const other of axes) if (other !== k) state.pose[other] = 0;
    if (bio && "tread" in state.pose) {
      if (k === "tread" && v > 0) {
        state.pose.intake = 0;
        state.pose.pitch = 0;
      }
      if ((k === "intake" || k === "pitch") && v > 0) state.pose.tread = 0;
    }
    state.pose[k] = v;
  }
  function slider(el, fn) {
    let old;
    el.oninput = () => {
      if (!old) old = snapshot();
      fn(+el.value);
    };
    el.onchange = () => {
      if (old && old !== snapshot()) save(old);
      old = null;
      toolbar();
    };
  }
  slider($("#plane"), (n) => {
    state.plane = n;
    cut();
  });
  const config = {
    tread: ["Barn tread travel", 0, 887.5, 0.5, " mm"],
    pitch: ["Stage pitch", 0, 100, 1, "%"],
    leg: ["Climber", 0, 100, 1, "%"],
    sequence: ["Scoring", 0, 100, 1, "%"],
    traverse: ["Climb", 0, 100, 1, "%"],
    elevator: ["Elevator", 0, 52, 0.1, "″"],
    arm: ["Arm", -68, 88, 1, "°"],
    climber: ["Climber", 32, 96, 1, "°"],
    float: ["Floating roller", 0, 14, 1, "°"],
    intake: light ? ["Intake", 0, 125, 1, "°"] : ["Intake", 0, 100, 1, "%"],
    drive: ["Rollers", 0, 720, 1, "°"],
    turret: ["Turret", -185, 185, 1, "°"],
    hood: ["Release angle", 39.5, 73.5, 0.5, "°"],
    explode: ["Pull apart", 0, 1, 0.01, "×"],
  };
  if (program && b.chop)
    Object.assign(config, {
      turret: ["Turret", -360, 360, 1, "°"],
      hood: ["Launch angle", 38, 63, 0.5, "°"],
      arm: ["Panel wrist", -90, 70, 1, "°"],
      extension: ["Carriage reach", 0, 100, 1, "%"],
      climb: ["Suction climb", 0, 100, 1, "%"],
      elevator: ["Carriage lift", 0, 43, 0.1, "″"],
    });
  if (program && b.ma)
    Object.assign(config, {
      arm: ["Wrist", -78, 88, 1, "°"],
      elevator: ["Lift travel", 0, 62.36, 0.01, "″"],
    });
  if (r2 || r4)
    Object.assign(config, {
      turret: ["Shooter heading", -180, 180, 1, "°"],
      shuttle: ["Transfer heading", -180, 180, 1, "°"],
    });
  if (r4) {
    config.guide = ["Guide half-gap", 127, 146, 0.1, " mm"];
    config.turret[3] = 0.1;
  }
  if (program && b.m.game === "rebuilt" && !b.turret)
    config.hood = ["Launch angle", 35, b.remy ? 74 : 90, 0.5, "°"];
  if (dumper)
    Object.assign(config, {
      hood: ["Launch angle", 50, 60, 0.5, "°"],
      intake: ["Intake and wall", 0, 100, 1, "%"],
      steer: ["Swerve azimuth", -180, 180, 1, "°"],
      wheel: ["Wheel roll", 0, 360, 1, "°"],
    });
  for (const k of Object.keys(defaults)) {
    const [title, min, max, step, unit] =
      file && k !== "explode" ? [channels[k] || k, 0, 100, 1, "%"] : config[k];
    const label = document.createElement("label");
    label.innerHTML =
      esc(title) +
      '<input aria-label="' +
      esc(title) +
      '" type="range" min="' +
      min +
      '" max="' +
      max +
      '" step="' +
      step +
      '" data-unit="' +
      unit +
      '"><output></output>';
    const el = (inputs[k] = label.querySelector("input"));
    el.style.order = 1;
    slider(el, (v) => {
      if (k !== "explode") review?.end();
      setPose(k, v);
      clearMeasure();
      move();
      if (state.cut) cut();
    });
    $("#motions").append(label);
  }
  const presets = summit
    ? { "Pickup deployed": { intake: 100 }, "Half fold": { intake: 50 } }
    : id === "biobean"
      ? {
          "Floor pickup": { intake: 100 },
          "Silo 37°": { pitch: 100 },
          "Barn supports": { leg: 100 },
        }
      : dumper
        ? {
            Stowed: { intake: 0 },
            "Wall dwell": { intake: (100 * 84) / 108 },
            "Half fold": { intake: 50 },
            "Hub shot": { intake: 0, hood: 60 },
            Pass: { intake: 0, hood: 50 },
          }
        : light
          ? {
              "Inside the frame": { arm: 73, intake: 125, elevator: 12 },
              "Floor pickup": { intake: 0, float: 12, arm: 15, drive: 210 },
              "Coral transfer": {
                intake: 0,
                float: 0,
                arm: 0,
                elevator: 0,
                drive: 330,
              },
              "Climber out": { climber: 32, intake: 49 },
              Climbed: { climber: 80, intake: 49 },
              "Fully raised": { arm: 45, elevator: 52, intake: 125 },
            }
          : op
            ? {
                "Inside the frame": {},
                Collect: { intake: 100, drive: 245 },
                "Hub shot": { intake: 48, hood: 69, turret: 55, drive: 390 },
                Ferry: { intake: 22, hood: 40, turret: -109, drive: 530 },
              }
            : {
                "Full travel": Object.fromEntries(
                  Object.keys(defaults)
                    .filter((k) => k !== "explode")
                    .map((k) => [k, +inputs[k].max]),
                ),
              };
  for (const [name, v] of Object.entries({ "As modelled": {}, ...presets }))
    button("#poses", name, () => {
      review?.stop();
      change(() => {
        state.pose = { ...defaults, ...v };
        clearMeasure();
      });
      fit();
    });
  function toolbar() {
    back.disabled = !undo.length;
    forward.disabled = !redo.length;
    for (const [k, e] of Object.entries(keys)) {
      e.classList.toggle("active", state[k]);
      e.setAttribute("aria-pressed", state[k]);
    }
    $("#colour").selectedIndex = state.colour;
    remember({
      edges: state.edges,
      ortho: state.ortho,
      ...(!$("#colour").options[prefs.colour]?.disabled || state.colour
        ? { colour: state.colour }
        : {}),
    });
  }
  button("#tools", "Model only", () => present(true), "Model only");
  const exitPhoto = document.createElement("button");
  exitPhoto.textContent = "Show tools";
  exitPhoto.id = "restore";
  stage.append(exitPhoto);
  exitPhoto.onclick = () => present(false);
  function present(v) {
    document.body.classList.toggle("model-only", v);
    requestAnimationFrame(() => {
      cad.resize();
      fit();
    });
  }
  const sourceLegend = summit
    ? "Teal · supplier CAD    Sand · custom part"
    : catalog
      ? "Blue · FRCDesign    Teal · supplier only    Sand · no link"
      : "Blue · linked sheet    Teal · bought    Sand · inferred";
  globalThis.BeanFinish.apply(root, {
    edges: true,
    // These budgets affect optional visual smoothing only. Keep the original
    // positions for picking, export and measurements at every quality level.
    limit: { low: 0, medium: 9000, high: 33000, ultra: 60000 }[graphics],
  });
  const edgeMat = new T.LineBasicMaterial({
    color: 0x132439,
    transparent: true,
    opacity: light ? 0.76 : 0.57,
  });
  function paint() {
    globalThis.BeanFinish.edges(root, state.edges);
    const hidden = new Set(state.hide),
      ghosts = new Set(state.ghost),
      chosen = new Set(sel);
    for (const p of parts) {
      const { body, orig, mat } = p,
        ghost = ghosts.has(p.i),
        picked = chosen.has(p.i);
      body.visible = !hidden.has(p.i);
      for (const child of body.children)
        if (child.userData.decal)
          child.visible = !ghost && !picked && !state.colour;
      const source = (catalog ? p.native : p.sheet)
        ? 0x137cb3
        : (catalog ? p.supplier : p.bought)
          ? 0x06a586
          : 0xb49869;
      const tone = picked
        ? 0xff911e
        : [
            null,
            source,
            p.error == null
              ? 0xadb9c8
              : Math.abs(p.error) > 3
                ? 0xd24834
                : 0x07996b,
            palettes[groups.get(p.group) % palettes.length],
          ][state.colour];
      const colors = tone == null && orig.vertexColors;
      if (colors !== mat.vertexColors) {
        mat.vertexColors = colors;
        mat.needsUpdate = true;
      }
      if (mat.color) mat.color.set(tone ?? orig.color);
      mat.transparent = ghost || (!picked && orig.transparent);
      mat.opacity = ghost ? 0.105 : picked ? 1 : orig.opacity;
      mat.depthWrite = !ghost && (picked || orig.depthWrite);
      if (
        !render.isWebGLRenderer &&
        state.edges &&
        !p.edge &&
        p.size.length() > 0.025 &&
        body.geometry.attributes.position.count < 100000 &&
        !/net|retainer/i.test(p.name)
      ) {
        p.edge = new T.LineSegments(
          new T.EdgesGeometry(body.geometry, 29),
          edgeMat,
        );
        p.edge.raycast = () => {};
        body.add(p.edge);
      }
      if (p.edge) p.edge.visible = state.edges && !ghost;
    }
    $("#notice").textContent = state.measure
      ? "Pick two points to measure · Esc clears"
      : state.ghost.length
        ? "Ghost view · G restores opacity"
        : [
            "",
            sourceLegend,
            "Red · >3%    Green · within 3%    Grey · no comparison",
            "Colour by assembly",
          ][state.colour];
    draw();
  }
  function rowBlock(parent, title, items, model) {
    const ids = model ? items.map((v) => v.i) : [],
      all = ids.length && ids.every((i) => state.hide.includes(i));
    const h = document.createElement("div");
    h.className = "heading";
    function add(el, text, fn) {
      const n = document.createElement("button");
      n.textContent = text;
      n.title = text;
      n.onclick = fn;
      el.append(n);
      return n;
    }
    add(
      h,
      title + " · " + items.length,
      () => {
        fold.has(title) ? fold.delete(title) : fold.add(title);
        list();
      },
    ).setAttribute("aria-expanded", String(!fold.has(title)));
    if (model) {
      add(h, "Only", () => act("Only", ids));
      add(h, all ? "Show" : "Hide", () => act(all ? "Show" : "Hide", ids));
    }
    parent.append(h);
    if (fold.has(title)) return;
    for (const p of items) {
      const r = document.createElement("div"),
        hidden = model && state.hide.includes(p.i);
      const label = model
        ? p.label
        : p.code +
          " " +
          (p.qty ? " ×" + p.qty + " " : " ") +
          (p.title || "Sheet " + p.page);
      const e = add(r, label, (ev) => {
        if (model) select(p, ev.shiftKey);
        else {
          const hits = parts.filter(
            (v) => v.sheet?.code === p.code || v.code === p.code,
          );
          sel = hits.map((v) => v.i);
          focus = p;
          point = null;
          paint();
          detail();
          list();
        }
        if (innerWidth <= 1000) {
          $("#tree").classList.remove("open");
          $("#panel").classList.add("open");
        }
      });
      e.className =
        "entry" + ((model ? sel.includes(p.i) : p === focus) ? " active" : "");
      if (model) {
        e.style.setProperty("--swatch", "#" + p.color.getHexString());
        if (hidden) e.classList.add("hidden");
        add(r, hidden ? "Show" : "Hide", () =>
          act(hidden ? "Show" : "Hide", [p.i]),
        );
      }
      parent.append(r);
    }
  }
  function list() {
    const host = $("#list"),
      frag = document.createDocumentFragment(),
      q = $("#find").value.trim().toLowerCase(),
      k = $("#filter").selectedIndex;
    const data =
      mounted && $("#filter").value === "installed-intake"
        ? parts.filter((p) => p.r.installedIntake)
        : summit || r4
          ? k === 0
            ? parts
            : parts.filter((p) => (k === 1 ? p.bought : !p.bought))
          : catalog
            ? k === 0
              ? parts
              : parts.filter((p) =>
                  k === 1
                    ? p.supplier
                    : k === 2
                      ? p.native
                      : !p.supplier && !p.native,
                )
            : [
                parts,
                parts.filter((p) => p.code && !p.bought),
                parts.filter((p) => p.bought),
                parts.filter((p) => !p.sheet && !p.r.upload),
                parts.filter((p) => Math.abs(p.error) > 3),
                sheets,
                bom,
              ][k];
    const sets = new Map();
    let n = 0;
    for (const p of data) {
      if (
        q &&
        ![
          p.label,
          p.group,
          p.code,
          p.sheet?.code,
          p.title,
          p.r?.mat ?? p.mat,
          p.sheet?.mat,
          p.r?.review?.[1],
          p.r?.sku,
          p.r?.studyId,
          r4 ? p.r?.supplier : "",
          r4 ? p.r?.reference : "",
          p.r?.installedIntake && intakeKey === "lowline" ? "Intake R2" : "",
          p.supplier,
          p.native,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q)
      )
        continue;
      if (!sets.has(p.group)) sets.set(p.group, []);
      sets.get(p.group).push(p);
      n++;
    }
    for (const [title, items] of sets) rowBlock(frag, title, items, k < 5);
    if (!n) frag.append("No matches in this filter.");
    $("#count").textContent =
      n +
      (k === 6
        ? " lines"
        : k === 5
          ? " sheets"
          : " / " + parts.length + " bodies");
    host.replaceChildren(frag);
  }
  $("#find").oninput = list;
  $("#filter").onchange = () => {
    fold.clear();
    list();
    $("#list").scrollTop = 0;
  };
  function detail() {
    const p = parts[sel[0]],
      sheet = focus || p?.sheet;
    let html =
      "<h3>" + esc(focus ? focus.code : p?.label || "Select a part") + "</h3>";
    if (focus)
      html +=
        "<p>" +
        esc(focus.title) +
        " · " +
        esc(focus.group) +
        (focus.qty ? " · Qty " + focus.qty : "") +
        "</p>";
    if (sheet)
      html +=
        "<p>" +
        esc(sheet.code) +
        " · " +
        link(pkg + "#page=" + sheet.page, "Sheet " + sheet.page) +
        "<br>" +
        esc(sheet.mat) +
        (sheet.lb ? " · " + sheet.lb + " lb on sheet" : "") +
        "</p>";
    if (p?.code) {
      const rows = bom.filter((v) => v.code === p.code);
      if (rows.length)
        html +=
          "<p>Assembly BOM · " +
          rows
            .map((v) =>
              link(
                pkg + "#page=" + v.page,
                "p. " + v.page + (v.qty ? " ×" + v.qty : ""),
              ),
            )
            .join(" · ") +
          "</p>";
    }
    if (p)
      html +=
        "<p>" +
        esc(p.group) +
        " · " +
        ((dumper || summit) && p.r.source
          ? esc(p.r.source)
          : p.r.upload
            ? "Uploaded CAD"
            : p.r.studyId || m.game === "crystal"
              ? "BEAN design"
              : id === "biobean"
                ? "BEAN STEP"
                : p.sheet
                  ? "Reconstructed from references"
                  : p.bought
                    ? "Bought · approximate"
                    : "Shape inferred") +
        "<br>" +
        p.dims.map(fmt).join(" × ") +
        (p.mass
          ? "<br>Estimated stock " +
            p.mass.toFixed(3) +
            " lb · " +
            p.error.toFixed(1) +
            "% vs sheet"
          : "") +
        (sel.length > 1 ? "<br>" + sel.length + " selected" : "") +
        "</p>";
    else
      html +=
        "<p>" +
        (focus
          ? "No separate body linked. See drawing for this item."
          : "Pick a face or search the assembly. Shift-click to add parts.") +
        "</p>";
    if (p?.r.review) {
      const [msg, ref, url] = p.r.review;
      html +=
        "<p>" +
        esc(p.r.mat) +
        " · " +
        (p.r.g == null
          ? "accessory"
          : Number(p.r.g).toFixed(1) + " g estimated") +
        "<br>" +
        esc(p.r.link) +
        (p.r.spin ? " / " + esc(p.r.spin) : "") +
        "</p><p>" +
        esc(msg) +
        "</p>";
      if (ref) html += "<p>" + esc(ref) + "</p>";
      if (!catalog && !summit && /^https?:\/\//i.test(url))
        html += link(url, "Family reference");
      if (p.supplier) html += link(p.supplier, "Supplier");
      if (p.native) html += link(p.native, "FRCDesign");
    }
    if ((r2 || r4) && p)
      html +=
        "<p>" +
        esc(p.r.origin) +
        " · " +
        esc(p.r.supplier || p.r.mat || "Material unspecified") +
        "</p>";
    if (dumper && p?.r.material) html += "<p>" + esc(p.r.material) + "</p>";
    $("#selected").innerHTML = html + '<div class="actions"></div>';
    if (p)
      for (const name of ["Fit", "Only", "Ghost", "Hide"])
        button(".actions", name, () => act(name));
    $("#face").innerHTML =
      "<h2>Clicked face</h2><p>" +
      esc(
        point ||
          "Select a hole, round feature or flat face. Dimensions refer to the displayed mesh.",
      ) +
      "</p>";
  }
  function select(p, add = false, info = null) {
    if (p) review?.inspect?.();
    focus = null;
    point = info;
    sel = p
      ? add
        ? sel.includes(p.i)
          ? sel.filter((k) => k !== p.i)
          : [...sel, p.i]
        : [p.i]
      : [];
    detail();
    paint();
    list();
    if (p && program) $("#selected").scrollIntoView({ block: "nearest" });
  }
  function refresh() {
    if (cad.ortho !== state.ortho) cad.project(state.ortho);
    move();
    bounds = extent();
    cut();
    paint();
    list();
    detail();
    toolbar();
  }

  function feature(p, hit) {
    const n = hit.face.normal,
      v = p.body.worldToLocal(hit.point.clone()),
      r = p.r;
    const loc = v.clone();
    if (r.center) loc.sub(new V(...r.center));
    if (r.angle)
      loc.applyQuaternion(
        new T.Quaternion()
          .setFromEuler(
            new T.Euler(
              ...(Array.isArray(r.angle) ? r.angle : [0, 0, r.angle]),
              "ZYX",
            ),
          )
          .invert(),
      );
    if (r.drawing === "P511" || r.drawing === "P512")
      loc.applyAxisAngle(new V(1, 0, 0), -Math.PI / 2);
    if (r.holes)
      for (const [x, y, rad] of r.holes)
        if (Math.abs(Math.hypot(loc.x - x, loc.y - y) - rad) < 0.00085)
          return "Bore Ø " + fmt(rad * 2) + " · radius " + fmt(rad);
    if (r.axis != null) {
      const d = p.dims[(r.axis + 1) % 3];
      return (
        "Cylinder Ø " +
        fmt(d) +
        " · radius " +
        fmt(d / 2) +
        " · length " +
        fmt(p.dims[r.axis])
      );
    }
    if (!r.box) {
      const radius = roundRadius(p.body.geometry, hit.face);
      if (radius)
        return (
          "Fitted edge radius ≈ " + fmt(radius) + " · Ø " + fmt(2 * radius)
        );
    }
    const a = p.body.geometry.attributes.position,
      idx = p.body.geometry.index;
    let area = 0,
      u = new V(),
      w = new V(),
      t = new V(),
      normal = new V(),
      box = new T.Box3(),
      tri = new T.Triangle(u, w, t);
    for (let i = 0; i < (idx?.count || a.count); i += 3) {
      u.fromBufferAttribute(a, idx ? idx.getX(i) : i);
      w.fromBufferAttribute(a, idx ? idx.getX(i + 1) : i + 1);
      t.fromBufferAttribute(a, idx ? idx.getX(i + 2) : i + 2);
      if (
        Math.abs(n.dot(u) - n.dot(v)) > 0.00001 ||
        tri.getNormal(normal).dot(n) < 0.99999
      )
        continue;
      area += tri.getArea();
      box.expandByPoint(u);
      box.expandByPoint(w);
      box.expandByPoint(t);
    }
    return (
      "Planar area " +
      (area / inches ** 2).toFixed(4) +
      " in² · XYZ " +
      hit.point.toArray().map(fmt).join(" / ")
    );
  }
  const hitTest = (e) =>
    cad.pick(
      e,
      parts
        .filter((p) => p.body.visible && !state.ghost.includes(p.i))
        .map((p) => p.body),
    );
  function joint(p) {
    if (summit || (mounted && p.r.joint === "intake")) return p.r.joint;
    if (id === "biobean")
      return p.r.link === "Lift"
        ? "intake"
        : p.r.link === "Pitch"
          ? "pitch"
          : /^(Truck|Link|LiftDog|LiftSpring|TreadDog|TreadSpring)/.test(
                p.r.link,
              )
            ? "leg"
            : p.r.spin
              ? "drive"
              : undefined;
    if (file) return file.joints[p.r.upload?.joint - 1]?.channel;
    const s = p.series + " " + p.group;
    if (dumper) {
      if (/Wheel [0-3]/.test(p.series)) return "wheel";
      if (/Swerve [0-3]/.test(p.series)) return "steer";
      if (/Hopper|Collector|Pivot/.test(s)) return "intake";
      if (/Hood|trim/.test(s)) return "hood";
      if (/Shooter|Floor|Primer/.test(s)) return "drive";
    }
    if (b.chop && /wrist|claw/i.test(s)) return "arm";
    if (b.chop && /pad|cup/i.test(s)) return "climb";
    if (/Climber|Winch|Cage/i.test(s)) return "climber";
    if (/Floating/.test(s)) return "float";
    if (/pickup|intake|Rack follower|hopper|Extension pinion/i.test(s))
      return "intake";
    if (/gripper|pivot arm/i.test(s)) return "arm";
    if (/Elevator stage|Carriage|Cable carrier/.test(s)) return "elevator";
    if (/Hood sector/.test(s)) return "hood";
    if (/Turret/.test(s)) return "turret";
    if (/feed|roller|grip|kicker/i.test(s)) return "drive";
  }
  cad.gestures({
    hit: hitTest,
    grab(e) {
      if (!state.grab || state.measure || review?.active) return;
      if (e.ctrlKey || e.shiftKey) return;
      const h = hitTest(e),
        p = h && parts[h.object.userData.partIndex],
        k = p && joint(p),
        el = inputs[k];
      if (!el) return;
      const old = snapshot(),
        v = state.pose[k];
      return {
        move(dx, dy) {
          const delta =
            k === "turret" || k === "drive"
              ? dx
              : k === "intake" && !light
                ? Math.abs(dx) > Math.abs(dy)
                  ? dx
                  : -dy
                : -dy;
          review?.end();
          setPose(
            k,
            T.MathUtils.clamp(
              v +
                (delta * (+el.max - el.min)) /
                  Math.max(180, stage.clientHeight * 0.6),
              +el.min,
              +el.max,
            ),
          );
          clearMeasure();
          move();
        },
        end(moved) {
          if (!moved || snapshot() === old) return;
          save(old);
          toolbar();
        },
      };
    },
    tap(e) {
      const h = hitTest(e),
        p = h && parts[h.object.userData.partIndex];
      if (state.measure && h) cad.measure(h.point);
      else select(p, e.shiftKey, p ? feature(p, h) : null);
    },
  });
  window.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if (e.target.matches("input[type=search],select")) return;
    if (key === "escape" && document.body.classList.contains("model-only")) {
      present(false);
      return;
    }
    const fn =
      e.ctrlKey || e.metaKey
        ? { z: e.shiftKey ? forward : back, y: forward }[key]
        : {
            i: () => act("Only"),
            g: () => act("Ghost"),
            h: () => act("Hide"),
            a: show,
            f: () => fit(),
            v: keys.grab,
            m: keys.measure,
            e: keys.edges,
            o: keys.ortho,
            escape: () => {
              clearMeasure();
              state.measure = false;
              select(null);
              toolbar();
            },
          }[key];
    if (fn) {
      e.preventDefault();
      typeof fn === "function" ? fn() : fn.click();
    }
  });
  for (const [k, p, o] of [
    ["left", "tree", "panel"],
    ["right", "panel", "tree"],
  ])
    $("#" + k).onclick = () => {
      $("#" + o).classList.remove("open");
      $("#" + p).classList.toggle("open");
    };
  refresh();
  fit();
  {
    function fitReview(run, data, close = false) {
      if (!run && !close) return fit();
      const box = extent();
      if (!close) {
        box.inspectPath = data.sampleEnvelope;
        box.fixture = run?.fixture;
      }
      fit(run?.view || null, visible(), box);
    }
    const jointReview = !program;
    const runs = Object.entries(inputs)
      .filter(([key]) => key !== "explode")
      .map(([key, el]) => ({
        id: "joint-" + key,
        title: el.getAttribute("aria-label"),
        steps: ["Extend", "Return"].map((title) => ({
          title,
          duration: 2,
          note: "Kinematic sweep of the selected joint. No load calculation.",
        })),
        sample(t) {
          const value =
            +el.min +
            ((+el.max - +el.min) * (1 - Math.cos((t * Math.PI) / 2))) / 2;
          move({ ...state.pose, [key]: value });
          return [];
        },
        readout: (t) => [
          ["Time", t.toFixed(2) + " s"],
          ["Drive", el.getAttribute("aria-label")],
        ],
      }));
    const animationClips = animated && !file && !light
      ? motions(b, defaults, move, () => applyPose(root, b))
      : [];
    review = installReview({
      b,
      root,
      parts,
      stage,
      scene,
      profile: animated ? {
        jointReview: true,
        animationOnly: true,
        runs: [...animationClips, ...runs.map((r) => ({ ...r, animation: true }))],
        summary: "Animated CAD poses. No contact or load calculation.",
      } : program || {
        jointReview,
        runs: summit ? [] : runs,
        summary: "Joint range preview",
      },
      draw,
      fit: fitReview,
      manual: move,
      pose: () => state.pose,
      esc,
      paint,
      params,
    });
    if (!review.active) move();
  }

  if (params.get("view") === "model") present(true);
  $("#badge").textContent =
    parts.length +
    (summit
      ? " components · in"
      : dumper
        ? " parts"
        : " bodies · in" + (render.software ? " · CPU" : ""));
}
