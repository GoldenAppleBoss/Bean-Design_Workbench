import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { skin, V, pi } from "./models.mjs";
function step(data, format) {
  return new Promise((resolve, reject) => {
    let w = new Worker("./step.js");
    let done = () => {
      w.terminate();
      clearTimeout(timer);
    };
    let timer = setTimeout(() => {
      done();
      reject(Error("Import took too long. Try a simplified assembly."));
    }, 120000);
    w.onmessage = (e) => {
      done();
      if (e.data.error) return reject(Error(e.data.error));
      let group = new T.Group();
      for (let m of e.data) {
        const g = new T.BufferGeometry();
        g.setAttribute(
          "position",
          new T.Float32BufferAttribute(m.attributes.position.array, 3),
        );
        g.setIndex(m.index.array);
        group.add(
          new T.Mesh(
            g,
            new T.MeshBasicMaterial({
              color: new T.Color(...(m.color || [0.38, 0.47, 0.55])),
            }),
          ),
        );
      }
      resolve(group);
    };
    w.onerror = (e) => {
      done();
      reject(Error("STEP reader failed to load. Try a GLB or STL export."));
    };
    w.postMessage({ data, format }, [data]);
  });
}
export async function readCAD(file) {
  if (!file || file.size > 120 * 1024 * 1024)
    throw Error("Choose a self-contained file under 120 MB.");
  const ext = file.name.split(".").pop().toLowerCase(),
    data = await file.arrayBuffer();
  let obj;
  if (ext === "glb") {
    const manager = new T.LoadingManager();
    manager.setURLModifier((url) => {
      if (!/^(blob:|data:)/i.test(url)) throw Error("Embed all GLB resources.");
      return url;
    });
    obj = (await new GLTFLoader(manager).parseAsync(data, "")).scene;
  } else if (ext === "stl")
    obj = new T.Mesh(
      new STLLoader().parse(data),
      new T.MeshBasicMaterial({ color: 0x7798aa }),
    );
  else if (ext === "obj")
    obj = new OBJLoader().parse(new TextDecoder().decode(data));
  else if (/^(step|stp|igs|iges)$/.test(ext)) obj = await step(data, ext);
  else throw Error("Use STEP, IGES, GLB, OBJ or STL.");
  let pos = [],
    col = [],
    v = new V(),
    count = 0;
  obj.updateMatrixWorld(true);
  obj.traverse((o) => {
    if (!o.isMesh || o.material?.opacity < 0.23) return;
    let g = o.geometry,
      a = g.attributes.position,
      idx = g.index?.array,
      c = g.attributes.color,
      m = o.material;
    if (!a) return;
    let color = (Array.isArray(m) ? m[0] : m)?.color || new T.Color(0x86a4b3);
    count += idx?.length || a.count;
    if (count > 7200000)
      throw Error("Export a simpler mesh under 2.4 million triangles.");
    for (let j = 0; j < (idx?.length || a.count); j++) {
      let i = idx ? idx[j] : j;
      v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld);
      pos.push(v.x, v.y, v.z);
      if (c) col.push(c.getX(i), c.getY(i), c.getZ(i));
      else col.push(color.r, color.g, color.b);
    }
  });
  if (!count) throw Error("The file contained no visible solids.");
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  return { g, count: Math.floor(count / 3), name: file.name };
}
export function fitCAD(raw, game, robot, axis, angle, ratio, height) {
  let m = new T.Mesh(raw.g, skin),
    root = new T.Group();
  root.add(m);
  if (axis === "Y") m.rotation.x = pi / 2;
  if (axis === "X") m.rotation.y = -pi / 2;
  m.rotateOnWorldAxis(new V(0, 0, 1), (angle * pi) / 180);
  let bounds = new T.Box3().setFromObject(root, true),
    size = bounds.getSize(new V()),
    center = bounds.getCenter(new V());
  if (!Number.isFinite(size.x + size.y + size.z) || size.x * size.y < 1e-15)
    throw Error("Choose a different up axis or export a solid.");
  let scale =
    (robot
      ? 0.86 / Math.max(size.x, size.y)
      : Math.min((game.x * 2) / size.x, (game.y * 2) / size.y)) * ratio;
  m.position.set(-center.x, -center.y, -bounds.min.z);
  root.scale.setScalar(scale);
  root.position.z = height;
  root.updateMatrixWorld();
  return root;
}
// Collect posts and walls crossing bumper height. Game rules still supply goals and station coordinates.
export function barriers(field, game) {
  let map = new Map(),
    v = new V(),
    m = field.children[0],
    a = m.geometry.attributes.position;
  const cell = 0.39;
  function sample(x, y, z) {
    if (
      z < 0.09 ||
      z > 0.49 ||
      Math.abs(x) > game.x - 0.8 ||
      Math.abs(y) > game.y - 0.8
    )
      return;
    x = Math.round(x / cell) * cell;
    y = Math.round(y / cell) * cell;
    map.set(x + "," + y, { x, y, r: 0.22 });
  }
  for (let i = 0; i < a.count; i += 3) {
    let first, last;
    for (let j = 0; j < 4; j++) {
      v.fromBufferAttribute(a, i + (j % 3)).applyMatrix4(m.matrixWorld);
      sample(v.x, v.y, v.z);
      if (
        last &&
        Math.min(v.z, last.z) < 0.49 &&
        Math.max(v.z, last.z) > 0.09
      ) {
        let n = Math.min(86, Math.ceil(last.distanceTo(v) / 0.16));
        for (let k = 1; k < n; k++)
          sample(
            last.x + ((v.x - last.x) * k) / n,
            last.y + ((v.y - last.y) * k) / n,
            last.z + ((v.z - last.z) * k) / n,
          );
      }
      last = v.clone();
    }
  }
  if (map.size > 200)
    throw Error(
      "Dense obstacle scan. Correct floor height or use game collisions.",
    );
  return [...map.values()];
}
