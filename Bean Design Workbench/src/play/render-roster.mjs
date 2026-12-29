import "../cad-finish.js";
// Offline rendering only. Install Pillow (WebP support) and set PYTHON if
// necessary. Run node render-roster.mjs to refresh all Playground cards,
// or pass model IDs to update a subset. Each view uses the live Match rig.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as T from "three";
import { Match, lineup, library } from "./engine.mjs";
import { robot } from "./models.mjs";
import { mountedMatch } from "./intake-rig.mjs";
import { f3 } from "./dumper-f3.mjs";
import { referenceStrip } from "./comparisons.mjs";
const root = new URL("../../dist/play/", import.meta.url);
// Match browser resolution for the shared /assets/ tree as well as play/*.bin.
globalThis.fetch = async (url) => {
  const file = new URL(String(url).replace(/^\//, "../"), root);
  file.search = "";
  file.hash = "";
  return new Response(readFileSync(file));
};
// Supersample the 1152 x 720 card, including transparent guards and decals.
const w = 2304,
  h = 1440;
const encode = `
from PIL import Image,ImageFilter
import sys
w,h=map(int,sys.argv[1:3])
pixels=sys.stdin.buffer.read()
art=Image.frombytes('RGBA',(w,h),pixels[:4*w*h])
if not art.getbbox() or min(art.getbbox()[:2])<10 or art.getbbox()[2]>w-10 or art.getbbox()[3]>h-10:
    raise ValueError('Empty or clipped projection')
mask=Image.frombytes('L',(w,h),pixels[4*w*h:])
floor=Image.new('RGBA',(w,h),(13,26,43,0))
floor.putalpha(mask.filter(ImageFilter.GaussianBlur(h*.016)))
out=Image.alpha_composite(floor,art)
out.resize((w//2,h//2),Image.Resampling.LANCZOS).save(sys.argv[3],quality=94,method=5)
`;
// Compare pairs of samples around each fragment. A sloped plane has
// opposing gradients, while a recessed part is occluded on both sides.
const samples = [
  [2, 1],
  [-1, 2],
  [6, -4],
  [4, 6],
  [10, 3],
  [-3, 10],
  [14, -11],
  [11, 14],
  [28, 6],
  [-6, 28],
  [33, -25],
  [25, 33],
].map(([x, y]) => [x + y * w, Math.hypot(x, y)]);
// At two samples per output pixel each side of a seam contributes half a
// pixel. A depth jump must be larger than the slope of a grazing face.
const neighbors = [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1];
function finish(buf, z, normals, parts, panes) {
  for (let y = 34; y < h - 34; y++)
    for (let ix = y * w + 34; ix < (y + 1) * w - 34; ix++) {
      const p = 4 * ix;
      if (!buf[p + 3]) continue;
      const d = z[ix],
        n = normals[ix],
        part = parts[ix],
        pane = panes[ix];
      let occlusion = 0,
        ink = 0;
      if (part)
        for (const [offset, r] of samples) {
          const a = z[ix - offset] - d,
            b = z[ix + offset] - d;
          const l = Math.abs(a) > r * 5 ? 0 : a / (r + Math.abs(a));
          const m = Math.abs(b) > r * 5 ? 0 : b / (r + Math.abs(b));
          occlusion += Math.max(0, l + m);
        }
      for (const offset of neighbors) {
        const j = ix + offset;
        if (!buf[j * 4 + 3]) {
          ink = 0.97;
          break;
        }
        if (pane !== panes[j]) ink = Math.max(ink, 0.82);
        if (part !== parts[j]) ink = Math.max(ink, pane ? 0.42 : 0.86);
        else if (part) {
          const m = normals[j];
          const delta =
            ((m >> 16) - (n >> 16)) ** 2 +
            (((m >> 8) & 255) - ((n >> 8) & 255)) ** 2 +
            ((m & 255) - (n & 255)) ** 2;
          if (delta > 5500 || Math.abs(((z[j] - d) * (n & 255)) / 127) > 3.4)
            ink = Math.max(ink, pane ? 0.39 : 0.76);
        }
      }
      const f = Math.max(0.51, 1 - 0.068 * occlusion) * (1 - ink);
      buf[p] = Math.round(buf[p] * f + ink * 5);
      buf[p + 1] = Math.round(buf[p + 1] * f + ink * 8);
      buf[p + 2] = Math.round(buf[p + 2] * f + ink * 13);
    }
}
function render(model, id, park) {
  model.updateMatrixWorld(true);
  const rearIntake = id === "op25" || id === "manta";
  const stowed = rearIntake ? "1.08,-1,.69" : "-1.08,-1,.69";
  const deployed = rearIntake
    ? "-.95,-1,.62"
    : id === "citrus25"
      ? ".87,1,.59"
      : id === "ripcurrent"
        ? "1,-.89,.78"
        : ".97,-1,.66";
  const view = process.env.VIEW || (park ? stowed : deployed);
  const eye = new T.Vector3(...view.split(",").map(Number)).normalize();
  const u = new T.Vector3(-eye.y, eye.x, 0).normalize(),
    v = u.clone().cross(eye);
  const proj = new T.Matrix4().makeBasis(u, v, eye).transpose();
  const meshes = [],
    bounds = new T.Box3();
  let floor = Infinity;
  model.traverseVisible((n) => {
    if (
      !(n.isMesh || n.isLineSegments) ||
      !n.geometry.attributes.position ||
      !n.material.visible ||
      !n.material.opacity
    )
      return;
    const g = n.geometry,
      p = g.attributes.position,
      c = g.attributes.color;
    const xyz = [],
      mat = proj.clone().multiply(n.matrixWorld);
    for (let j = 0; j < p.count; j++) {
      const a = new T.Vector3().fromBufferAttribute(p, j).applyMatrix4(mat);
      xyz.push(a);
      bounds.expandByPoint(a);
      floor = Math.min(floor, a.y * v.z + a.z * eye.z);
    }
    meshes.push({
      xyz,
      c,
      tone: n.material.color?.toArray(),
      i: g.index?.array,
      opacity: n.material.opacity,
      lines: n.isLineSegments,
    });
  });
  const size = bounds.getSize(new T.Vector3()),
    center = bounds.getCenter(new T.Vector3());
  const scale = Math.min((0.875 * h) / size.y, (0.91 * w) / size.x);
  if (!Number.isFinite(scale) || scale <= 0)
    throw Error("Invalid projection " + id);
  const z = new Float32Array(w * h).fill(-Infinity),
    buf = Buffer.alloc(w * h * 5),
    shadow = buf.subarray(w * h * 4);
  const floorY = (floor - center.y * v.z - center.z * eye.z) * scale;
  const ab = new T.Vector3(),
    ac = new T.Vector3(),
    normal = new T.Vector3();
  const normals = new Uint32Array(w * h),
    parts = new Uint32Array(w * h),
    panes = new Uint16Array(w * h);
  const base = new T.Color();
  let group = 0,
    face = 0,
    part = 0;
  function paint(index, depth, col, opacity) {
    if (depth <= z[index]) return;
    const p = index * 4;
    if (opacity === 1) {
      z[index] = depth;
      parts[index] = part;
      normals[index] = face;
      buf[p] = col[0];
      buf[p + 1] = col[1];
      buf[p + 2] = col[2];
      buf[p + 3] = 255;
      return;
    }
    // The clear sheet's outline should not erase the hardware behind it.
    if (panes[index] === group) return;
    panes[index] = group;
    const back = ((1 - opacity) * buf[p + 3]) / 255,
      alpha = opacity + back;
    for (let k = 0; k < 3; k++)
      buf[p + k] = Math.round((col[k] * opacity + buf[p + k] * back) / alpha);
    buf[p + 3] = Math.round(alpha * 255);
  }
  for (const { xyz, c, tone, i, opacity, lines } of meshes.sort(
    (a, b) => b.opacity - a.opacity,
  )) {
    group++;
    for (const a of xyz) {
      a.sub(center).multiplyScalar(scale);
      a.x += w * 0.5;
      a.y += h * 0.495;
    }
    for (let j = 0; j < (i?.length ?? xyz.length); j += lines ? 2 : 3) {
      const ix = i ? i[j] : j,
        a = xyz[ix],
        b = xyz[i ? i[j + 1] : j + 1];
      if (lines) {
        part = group;
        face = 0;
        const col = tone.map((k) => Math.round(255 * Math.pow(k, 1 / 2.2)));
        const n = Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)));
        for (let p = 0; p < n; p++) {
          const t = p / n;
          paint(
            Math.round(a.y + t * (b.y - a.y)) * w +
              Math.round(a.x + t * (b.x - a.x)),
            a.z + t * (b.z - a.z),
            col,
            opacity,
          );
        }
        continue;
      }
      const d = xyz[i ? i[j + 2] : j + 2];
      ab.subVectors(b, a);
      ac.subVectors(d, a);
      normal.crossVectors(ab, ac);
      if (Math.abs(normal.z) < 0.001) continue;
      const inv = 1 / normal.z;
      normal.normalize();
      if (normal.z < 0) normal.negate();
      // Same camera-space light rig as CAD project covers. Match geometry
      // batches multiple parts into one mesh, so track material boundaries too.
      const { x: nx, y: ny, z: nz } = normal;
      const color = (
        c ? base.fromBufferAttribute(c, ix) : base.fromArray(tone)
      ).getHex();
      face =
        ((127 + 127 * nx) << 16) | ((127 + 127 * ny) << 8) | ((127 * nz) | 0);
      part = (Math.imul(group, 0x9e3779b1) ^ color) >>> 0 || 1;
      const sun = Math.max(0, -0.48 * nx - 0.72 * ny + 0.5 * nz);
      const rim = Math.max(0, 0.85 * nx - 0.49 * ny + 0.18 * nz);
      const sky = Math.max(0, 0.45 * nz - 0.89 * ny);
      const light = 0.39 + 0.52 * sun + 0.235 * rim + 0.205 * sky;
      const glint =
        64 * rim ** 20 +
        44 * sun ** 28 +
        22 * (1 - nz) ** 4 +
        18 * sky ** 10 +
        2;
      const col = [
        Math.min(255, (color >> 16) * light + 0.93 * glint),
        Math.min(255, ((color >> 8) & 255) * light + glint),
        Math.min(255, (color & 255) * light + 1.08 * glint),
      ];
      const x0 = Math.ceil(Math.min(a.x, b.x, d.x)),
        x1 = Math.floor(Math.max(a.x, b.x, d.x)),
        y0 = Math.ceil(Math.min(a.y, b.y, d.y)),
        y1 = Math.floor(Math.max(a.y, b.y, d.y));
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const s = ((x - a.x) * ac.y - (y - a.y) * ac.x) * inv,
            t = (ab.x * (y - a.y) - ab.y * (x - a.x)) * inv;
          if (s < 0 || t < 0 || s + t > 1) continue;
          const depth = a.z + s * ab.z + t * ac.z;
          paint(y * w + x, depth, col, opacity);
          // Project low hardware onto the ground. Contact follows each machine's
          // actual footprint, including the collector when it is deployed.
          const height = (y - h * 0.495) * v.z + depth * eye.z - floorY;
          if (opacity === 1 && height < 0.32 * scale) {
            const sy = Math.round(y - height * v.z);
            if (sy >= h - 18) continue;
            const k = sy * w + x;
            shadow[k] = Math.max(
              shadow[k],
              Math.min(98, 110 - (326 * height) / scale) *
                Math.min(1, (h - 18 - sy) / 68),
            );
          }
        }
    }
  }
  finish(buf, z, normals, parts, panes);
  const out = process.env.DEST
    ? pathToFileURL(process.env.DEST + "/")
    : new URL(park ? "parked/" : "looks/", root);
  mkdirSync(out, { recursive: true });
  execFileSync(
    process.env.PYTHON || "python",
    ["-c", encode, w, h, fileURLToPath(new URL(id + ".webp", out))],
    { input: buf },
  );
}
async function snapshot(id, m, park) {
  const slots = lineup(m.game);
  slots[0].id = id;
  const sim = new Match(m.game, slots),
    b = sim.bots[0];
  const model = ["biobean", "summit"].includes(id)
    ? await mountedMatch(b, root)
    : await robot(b);
  if (id === "biobean") b.mouth = park ? 0 : 1;
  const parkAngle = b.hopper?.angle;
  b.deploy = 1;
  b.elevator = 0.525;
  if (b.hopper) {
    b.hopper.front = 0.609;
    b.hopper.angle = 0.32;
  }
  if (id === "dumper") {
    b.hopper.front = f3.deploy;
    b.hopper.angle = 0;
  }
  if (id === "citrus26" && !park) b.hopper.crown = 0.732;
  if (b.turret) b.turretYaw = 1.02;
  if (b.ma && !park) b.ma.ground = (5 * Math.PI) / 180;
  if (park) {
    b.deploy = 0;
    b.elevator = 0.38;
    b.turretYaw = 0;
    if (b.hopper) {
      b.hopper.front = id === "dumper" ? f3.stow : 0.332;
      b.hopper.angle = parkAngle;
    }
  }
  if (process.env.BARGE) {
    b.load = 1;
    b.type = b.mode = "algae";
    b.goal = { net: true };
    b.deploy = 0;
    b.elevator = 1.7;
    b.bargeLift = 1;
    b.wristAngle = -0.91;
    if (b.ma) {
      b.ma.travel = 1.584;
      b.ma.wrist = 0;
    }
  }
  if (process.env.FULL && b.hopper) {
    const { loadCargo } = await import("./mechanisms.mjs"),
      { cadPaths } = await import("./paths.mjs");
    const group = new T.Group(),
      sphere = new T.SphereGeometry(0.075, 20, 14);
    sphere.setAttribute(
      "color",
      new T.Float32BufferAttribute(
        Array.from({ length: sphere.attributes.position.count }, () => [
          0.99, 0.79, 0.027,
        ]).flat(),
        3,
      ),
    );
    b.intaking = true;
    b.hopper.angle = 0;
    b.hopper.front = id === "dumper" ? f3.deploy : 0.643636;
    b.load = 0;
    b.cargo = [];
    for (let i = 0; i < Number(process.env.FULL) && i < b.m.cap; i++) {
      loadCargo(b, true);
      b.load++;
      const [x, y, z] =
        id === "dumper"
          ? cadPaths.fuel[i]
          : [
              -0.111 + 0.152 * (Math.floor(i / 4) % 5),
              ((i % 4) - 1.5) * 0.151,
              0.276 + 0.151 * Math.floor(i / 20),
            ];
      Object.assign(b.cargo.at(-1).ball, { x, y, z });
    }
    const { moveSystems } = await import("./flow.mjs");
    for (let i = 0; i < 90; i++) moveSystems(b, sim);
    for (const {
      ball: { x, y, z },
    } of b.cargo) {
      const piece = new T.Mesh(sphere);
      piece.position.set(x, y, z);
      group.add(piece);
    }
    model.add(group);
  }
  model.tick(b);
  if (process.env.BARGE) {
    const { grip } = await import("./teams.mjs"),
      { mantaPiece } = await import("./advantage.mjs");
    const piece = new T.Mesh(new T.SphereGeometry(0.206375, 24, 16));
    piece.position.set(...(b.ma ? mantaPiece(b) : grip(b)).slice(0, 3));
    piece.geometry.setAttribute(
      "color",
      new T.Float32BufferAttribute(
        Array.from({ length: piece.geometry.attributes.position.count }, () => [
          0.02, 0.68, 0.55,
        ]).flat(),
        3,
      ),
    );
    model.add(piece);
  }
  globalThis.BeanFinish.apply(model);
  globalThis.BeanFinish.swap(model, () => render(model, id, park));
  console.log(id, park ? "stowed" : "deployed");
  sim.dispose();
}
const ids = process.argv.slice(2);
for (const id of ids)
  if (!Object.hasOwn(library, id)) throw Error("Unknown model " + id);
for (const [id, m] of Object.entries(library)) {
  if (
    ids.length
      ? !ids.includes(id)
      : !process.env.ALL && m.group === "BEAN studies"
  )
    continue;
  const paired =
    referenceStrip(id) &&
    !process.env.DEST &&
    !process.env.FULL &&
    !process.env.BARGE;
  if (!process.env.PARK) await snapshot(id, m, false);
  if (process.env.PARK || paired) await snapshot(id, m, true);
}
// One digest per pose keeps unchanged views cached on partial rerenders.
if (!process.env.DEST) {
  const versions = {};
  for (const [id, m] of Object.entries(library)) {
    if (m.group === "BEAN studies") continue;
    for (const pose of referenceStrip(id) ? ["looks", "parked"] : ["looks"]) {
      const key = pose + "/" + id,
        bytes = readFileSync(new URL(key + ".webp", root));
      versions[key] = createHash("sha256")
        .update(bytes)
        .digest("hex")
        .slice(0, 12);
    }
  }
  writeFileSync(
    new URL("./roster-rev.json", import.meta.url),
    JSON.stringify(versions, null, 2) + "\n",
  );
}
