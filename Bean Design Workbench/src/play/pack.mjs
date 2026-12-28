import fs from "node:fs";
import { gzipSync } from "node:zlib";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
globalThis.ProgressEvent = class {};
const ids = ["reef", "rebuilt", "kit25", "kit26", "darwin", "manta"];
const dirs = [
  "Field3d_2025FRCFieldWeldedV3",
  "Field3d_2026FRCFieldV2",
  "Robot_2025FRCKitBotV3",
  "Robot_2026FRCKitBotV2",
  "Robot_DarwinV1",
  "Robot_MantaV1",
];
const V = T.Vector3;
for (let i = 0; i < 6; i++) {
  if (process.argv[2] && ids[i] !== process.argv[2]) continue;
  let dir = dirs[i] + "/",
    cfg = JSON.parse(fs.readFileSync(dir + "config.json")),
    model = new T.Group(),
    field = i < 2;
  for (let file of fs
    .readdirSync(dir)
    .filter((x) => x.endsWith(".glb") && (!field || x == "model.glb"))) {
    const buf = fs.readFileSync(dir + file),
      { scene } = await new GLTFLoader().parseAsync(
        buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length),
        "",
      );
    const pivot = new T.Group();
    pivot.add(scene);
    for (let { axis, degrees } of cfg.rotations)
      pivot.rotateOnWorldAxis(
        new V(...{ x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[axis]),
        (degrees * Math.PI) / 180,
      );
    pivot.position.set(...(cfg.position || [0, 0, 0]));
    model.add(pivot);
    const bb = new T.Box3().setFromObject(pivot, true);
    console.log(
      ids[i],
      file,
      ...[bb.min, bb.max].map((x) =>
        x
          .toArray()
          .map((n) => n.toFixed(2))
          .join(" "),
      ),
    );
  }
  let layout = [],
    points = [],
    v = new V(),
    step = field ? 0.024 : 0.016,
    seen = new Set(),
    cnt = 0;
  model.updateMatrixWorld();
  model.traverse((o) => {
    if (!o.isMesh) return;
    // Preserve cage links, attachment hardware, and the bars the climb hooks grip.
    const cage =
      i === 0 && /GE-25201|GE-25229|carabiner|eyebolt_shoulder/i.test(o.name);
    const grid = cage ? 0.004 : step;
    if (
      field &&
      /algae|fuel|coral|Tower.*Rung|carpet|GE-25214|GE-25213|GE-26329/i.test(
        o.name,
      )
    ) {
      let bb = new T.Box3().setFromObject(o, true);
      layout.push([
        o.name,
        ...bb
          .getCenter(new V())
          .toArray()
          .concat(bb.getSize(new V()).toArray())
          .map((t) => +t.toFixed(3)),
      ]);
      if (/algae|fuel|coral/i.test(o.name)) return;
    }
    if (
      !cage &&
      /rivet|washer|_screw|^screw|_nut|bolt_|PEM_|Bearing|rivnut|PEM |hex_nut/i.test(
        o.name,
      )
    )
      return;
    let a = o.geometry.attributes.position,
      index = o.geometry.index?.array,
      mat = o.material;
    if (mat.opacity < 0.4) return;
    if (field && /carpet/i.test(o.name)) mat.color.set(0x495761);
    let color = mat.color
      .clone()
      .convertLinearToSRGB()
      .toArray()
      .map((x) => Math.min(255, Math.max(0, Math.round(x * 255))));
    let Vals = [];
    for (let j = 0; j < a.count; j++) {
      v.fromBufferAttribute(a, j).applyMatrix4(o.matrixWorld);
      Vals.push(
        v.toArray().map((x) => Math.round(Math.round(x / grid) * grid * 1000)),
      );
    }
    for (let k = 0; k < (index?.length || a.count); k += 3) {
      cnt++;
      let p = Vals[index ? index[k] : k],
        q = Vals[index ? index[k + 1] : k + 1],
        r = Vals[index ? index[k + 2] : k + 2];
      if (
        (p[0] == q[0] && p[1] == q[1] && p[2] == q[2]) ||
        (p[0] == r[0] && p[1] == r[1] && p[2] == r[2]) ||
        (q[0] == r[0] && q[1] == r[1] && q[2] == r[2])
      )
        continue;
      let key = [p.join(","), q.join(","), r.join(",")].sort().join("/");
      if (seen.has(key)) continue;
      seen.add(key);
      points.push(...p, ...q, ...r, color[0], color[1], color[2]);
    }
  });
  if (field) fs.writeFileSync(ids[i] + "-layout.json", JSON.stringify(layout));
  let bin = gzipSync(new Int16Array(points), { level: 9 });
  console.log("tri", cnt, points.length / 12, bin.length);
  fs.writeFileSync(ids[i] + ".bin", bin);
}
