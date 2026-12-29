// Run from Arena with the original 6328 AdvantageScope asset directories.
// Keep each moving GLB as a separate rigid assembly in the chassis frame.
// Translation and rotation about its physical pivot are applied at runtime.
import fs from "node:fs";
import { gzipSync } from "node:zlib";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
globalThis.ProgressEvent ??= class {};
const V = T.Vector3;
for (const id of process.argv.length > 2
  ? process.argv.slice(2)
  : ["Darwin", "Manta", "Remy", "Note"]) {
  const remy = id === "Remy",
    note = id === "Note";
  const team = ["citrus25", "citrus26", "baja25", "windup26"].includes(id);
  const dir = team
      ? "Robot_" + id + "/"
      : remy
        ? "Robot_Remy/"
        : note
          ? "Robot_16thNoteDetailed/"
          : "Robot_" + id + "V1/",
    cfg = JSON.parse(fs.readFileSync(dir + "config.json"));
  const groups = new Map(),
    darwin = id === "Darwin";
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".glb"))) {
    const buf = fs.readFileSync(dir + file),
      { scene } = await new GLTFLoader().parseAsync(
        buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length),
        "",
      );
    const p = new T.Group();
    p.add(scene);
    for (let { axis, degrees } of cfg.rotations)
      p.rotateOnWorldAxis(
        new V(...{ x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[axis]),
        (degrees * Math.PI) / 180,
      );
    const index = file === "model.glb" ? 0 : Number(file[6]) + 1;
    if (team) {
      p.position.set(...cfg.position);
      if (id === "citrus25" && index === 2) {
        p.rotateOnWorldAxis(new V(0, 1, 0), Math.PI / 2);
        p.position.z = -0.808;
      }
      if (id === "citrus25" && index === 3) p.position.z = -1.5748;
      if (id === "baja25") {
        p.position.x = -0.0254;
        p.position.z += 0.038;
      }
    }
    p.updateMatrixWorld(true);
    p.traverse((o) => {
      if (
        !o.isMesh ||
        /ref(?:erence)?_?cube|rivet|washer|_screw|^screw|_nut|bolt_|PEM_|rivnut|hex_nut/i.test(
          o.name,
        ) ||
        o.material.opacity < 0.1
      )
        return;
      const box = new T.Box3().setFromObject(o, true),
        c = box.getCenter(new V()),
        size = box.getSize(new V());
      const [x, y, z, w, d, h] = [...c.toArray(), ...size.toArray()].map((q) =>
        Math.round(q * 1000),
      );
      let motor = "",
        axis = "y";
      if (team) {
        if (id === "windup26" && Math.max(w, d, h) < 13) return;
        if (id === "citrus26" && index === 0 && d > 470 && w > 75 && z > 420)
          motor = "drum";
        else if (d > 384 && w > 25 && Math.abs(w - h) < 4 && z > 168)
          motor =
            (index === 1 && id === "citrus26") ||
            (index === 2 && id === "windup26")
              ? "pickup"
              : z > 430
                ? "upper"
                : "bed";
        if (id === "citrus25" && index === 7 && /Star|Squish/i.test(o.name))
          motor = "pickup";
        if (id === "windup26" && index === 1 && /Sushi_Roller/i.test(o.name))
          motor = "upper";
      } else if (remy) {
        if (index === 0 && d > 450 && w >= 28 && Math.abs(w - h) < 3)
          motor = "bed";
        if (
          (index === 3 || index === 4) &&
          d > 440 &&
          w >= 32 &&
          Math.abs(w - h) < 4
        )
          motor = "pickup";
        if (index === 2 && d > 470 && w > 24 && Math.abs(w - h) < 4)
          motor = "upper";
      } else if (note) {
        if (/^Flywheel_24/.test(o.name)) motor = "drum";
        if (/^Intake_Roller_14/.test(o.name)) motor = "pickup";
        if (/^Indexer_Roller/.test(o.name)) motor = "bed";
      } else if (darwin) {
        if (index === 0 && o.name.includes("3105_Drum")) motor = "drum";
        else if (
          index === 0 &&
          d > 415 &&
          w >= 36 &&
          w <= 66 &&
          z >= 168 &&
          Math.abs(w - h) < 3
        )
          motor = z > 330 && x > -150 ? "upper" : "bed";
        if (index === 1 && o.name.includes("3132_Hood_Back_Roller"))
          motor = "upper";
        if (index === 2 && d > 430 && w >= 42 && Math.abs(w - h) < 4)
          motor = "pickup";
      } else {
        if (index === 4 && o.name.includes("SquishWheel")) {
          motor = h < 35 ? "tunnel" : "algae";
          if (h < 35) axis = "z";
        }
        if (index === 6 && d > 410 && w > 22 && Math.abs(w - h) < 4)
          motor = "rear";
      }
      const key = motor ? [index, motor, x, y, z].join("/") : String(index);
      if (!groups.has(key))
        groups.set(key, {
          index,
          motor,
          axis,
          c: [x, y, z],
          r: Math.round(w / 2),
          span: axis === "z" ? h : d,
          points: [],
          seen: new Set(),
        });
      const g = groups.get(key);
      const a = o.geometry.attributes.position,
        indices = o.geometry.index?.array;
      let rgb = o.material.color
        .clone()
        .convertLinearToSRGB()
        .toArray()
        .map((n) => Math.min(255, Math.max(0, Math.round(n * 255))));
      if (
        index === 0 &&
        z < 215 &&
        (/bumper|fabric/i.test(o.name) ||
          (team && z < 160 && w > 700 && d > 700)) &&
        !o.name.includes("bracket")
      )
        rgb = [196, 14, 24];
      const v = new V(),
        step = team
          ? motor
            ? 4
            : 8
          : motor
            ? 3
            : Math.min(...size.toArray()) < 0.004
              ? 4
              : 7;
      let verts = new Int16Array(a.count * 3);
      for (let j = 0; j < a.count; j++) {
        v.fromBufferAttribute(a, j).applyMatrix4(o.matrixWorld);
        for (let k = 0; k < 3; k++)
          verts[3 * j + k] =
            step * Math.round((v.getComponent(k) * 1000) / step);
      }
      for (let i = 0; i < (indices?.length || a.count); i += 3) {
        const u = indices ? 3 * indices[i] : i * 3,
          v = indices ? 3 * indices[i + 1] : u + 3,
          t = indices ? 3 * indices[i + 2] : v + 3;
        const code = (j) => verts[j] * 1e7 + verts[j + 1] * 3000 + verts[j + 2];
        const a = code(u),
          b = code(v),
          c = code(t);
        if (a === b || a === c || b === c) continue;
        const s = [a, b, c].sort().join("/");
        if (g.seen.has(s)) continue;
        g.seen.add(s);
        for (let j of [u, v, t])
          g.points.push(verts[j], verts[j + 1], verts[j + 2]);
        g.points.push(...rgb);
      }
    });
  }
  const header = [],
    chunks = [];
  for (const { points, seen, ...info } of groups.values()) {
    if (!points.length) continue;
    header.push({ ...info, count: points.length });
    chunks.push(Buffer.from(new Int16Array(points).buffer));
  }
  const desc = Buffer.from(JSON.stringify(header) + "\n"),
    out = gzipSync(Buffer.concat([desc, ...chunks]), { level: 9 });
  fs.writeFileSync(id.toLowerCase() + "-rig.bin", out);
  console.log(
    id,
    out.length,
    header
      .map((g) =>
        g.motor ? g.motor + " " + g.c.join(",") : "fixed " + g.index,
      )
      .join(" / "),
  );
}
