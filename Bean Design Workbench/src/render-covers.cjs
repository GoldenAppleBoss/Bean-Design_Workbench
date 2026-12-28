// node src/render-covers.cjs [project IDs]
// Generate the cover set from checked-in CAD. Run before build.mjs, which
// copies src/covers. No network, display server or graphics driver required.
require("./cad-finish.js");
const fs = require("node:fs");
const path = require("node:path");
const z = require("node:zlib");
const play = require("node:module").createRequire(
  path.join(__dirname, "play/build.cjs"),
);
const T = play("three");
const { bioVersions, currentBio } = play("./bio-version.mjs");
const typography = () =>
  new (play("three/addons/loaders/FontLoader.js").FontLoader)().parse(
    play("three/examples/fonts/helvetiker_bold.typeface.json"),
  );
const { pose } = require("./dumper-f3/motion.js");
const rad = Math.PI / 180;
const inputs = (file) => fs.readFileSync(path.join(__dirname, file));
const gzipJson = (file) => JSON.parse(z.gunzipSync(inputs(file)));
const archives = ["onyx-v1", "onyx-v2", "sounder", "keystone", "strata-d"];
const projects = [
  "strata",
  "biobean",
  "reference",
  "summit",
  "h2",
  "capture",
  "hopper",
  "relay",
  "park",
  "climb",
  "lowline",
];
const variants = [
  "archive-e",
  "archive-f",
  ...bioVersions.slice(1).map((v) => "biobean-v" + v),
  ..."ABCDEFG".split("").map((x) => "bio-" + x),
  ...archives,
];
const models = [...projects, ...variants];
const vector = (...args) => new T.Vector3(...args);
const transform = (p, a, scale = 1, order = "ZYX") =>
  new T.Matrix4()
    .makeRotationFromEuler(new T.Euler(...a, order))
    .scale(vector(scale, scale, scale))
    .setPosition(...p);

// Bake the same vector stickers onto the outside of each Onyx polycarb
// guard as the inspector. Containment depth implements the canvas even-odd
// rule, including isolated islands inside the counters of a letter.
require("./crystal/stickers.js");
require("./sponsor-biobean.js");
require("./sponsor-lowline.js");
require("./sponsor-dumper.js");
require("./sponsor-panels.js");
function onyxDecal(add, vertices, matrix, side) {
  const bounds = new T.Box3().setFromArray(vertices);
  const y = (side < 0 ? bounds.min.y : bounds.max.y) + side * 0.0001;
  const g = globalThis.BeanPanels.graphics(
    T,
    globalThis.BeanStickers.onyx(side),
    y,
  );
  add(g.attributes.position.array, g.index.array, matrix, "#ffffff", 1, true);
}
function accessories(root, add) {
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.userData.accessory && !o.userData.decal) return;
    const g = o.geometry,
      a = g.attributes.position;
    const index =
      g.index?.array ?? Uint32Array.from({ length: a.count }, (_, i) => i);
    const mat = o.matrixWorld.clone();
    // Software depth buffer equivalent to the interactive polygon offset.
    if (o.userData.decal)
      mat.elements[13] +=
        Math.sign(a.getY(0)) * Math.min(0.003, Math.abs(a.getY(0)) * 0.00008);
    add(
      a.array,
      index,
      mat,
      "#" + o.material.color.getHexString(),
      1,
      !!o.userData.decal,
    );
  });
}

function assembly(id, add) {
  if (id === "strata") {
    const model = gzipJson("crystal/onyx-r9.bin");
    // Render the actual travel lock, including both intake pivots and chains.
    require("./crystal/r9.js");
    const robot = globalThis.BeanR9.rig(T, model);
    robot.updatePose({ deploy: 0 });
    robot.updateMatrixWorld(true);
    const rows = new Map(model.items.map((r) => [r[0], r]));
    robot.traverse((o) => {
      if (!o.isMesh) return;
      const records = o.userData.records,
        xyz = o.geometry.attributes.position.array,
        idx = o.geometry.index.array;
      for (const [i, { id, start, base, count }] of records.entries()) {
        const [, label, , , color, , , material] = rows.get(id);
        const graphic = /^Sponsor graphic/.test(label);
        const guard = graphic || /^(?:K-?1s[01]|T0121|T0130)$/.test(id);
        const clear = !guard && /polycarbonate|shield040/i.test(material);
        const vertices = xyz.subarray(3 * base, 3 * (base + count));
        if (graphic)
          onyxDecal(
            add,
            vertices,
            o.matrixWorld.clone(),
            Math.sign(vertices[1]),
          );
        const end = records[i + 1]?.start / 3 || idx.length;
        const triangles = idx.subarray(start / 3, end).map((n) => n - base);
        add(
          vertices,
          triangles,
          o.matrixWorld.clone(),
          guard ? "#121519" : color,
          clear ? 0.36 : 1,
        );
      }
    });
  } else if (id === "summit") {
    // Load the same manufactured meshes, vendor assemblies and fold as Inspect CAD.
    const { buildSummit } = play("./summit-c.mjs");
    require("../dist/assets/lowline/low-fabricated-h.js");
    require("../dist/assets/lowline/low-vendor-h.js");
    const robot = buildSummit(
      JSON.parse(inputs("../dist/assets/lowline/summit-h.json")),
      globalThis.LowFabricated,
      globalThis.LowVendor,
    );
    robot.updateMatrixWorld(true);
    accessories(robot, add);
    for (const o of robot.children) {
      if (o.userData.accessory) continue;
      const g = o.geometry,
        attr = g.attributes;
      const idx =
        g.index?.array ??
        Uint32Array.from({ length: attr.position.count }, (_, i) => i);
      const colors = attr.color && new Uint32Array(attr.color.count);
      if (colors) {
        const c = new T.Color();
        for (let i = 0; i < colors.length; i++)
          colors[i] = c.fromBufferAttribute(attr.color, i).getHex();
      }
      add(
        attr.position.array,
        idx,
        o.matrixWorld.clone(),
        "#" + o.material.color.getHexString(),
        o.material.opacity,
        false,
        colors,
      );
    }
    // 1833 is a decal in the simulator, not a separate solid.
    const numbers = new T.ShapeGeometry(
      typography().generateShapes("1833", 1),
      6,
    );
    numbers.center().computeBoundingBox();
    const sz = numbers.boundingBox.getSize(vector());
    numbers
      .scale(8.3 / sz.x, 2.9 / sz.y, 1)
      .applyMatrix4(new T.Matrix4().makeShear(0, 0, 0.16, 0, 0, 0));
    for (const [x, y, d] of [
      [0, -16.26, 0],
      [0, 16.26, 180],
      [16.26, 0, 90],
      [-16.26, 0, -90],
    ]) {
      const mat = transform(
        [x * 0.0254, y * 0.0254, 4.15 * 0.0254],
        [Math.PI / 2, 0, d * rad],
        0.0254,
        "ZXY",
      );
      add(
        numbers.attributes.position.array,
        numbers.index.array,
        mat,
        "#f9fcff",
        1,
        true,
      );
    }
  } else if (id === "reference") {
    const model = gzipJson("dumper-f3/model.json.gz");
    globalThis.BeanPanels.blacken(model.parts);
    const mounted = pose(model, { fold: 0 });
    const group = new T.Group();
    for (const p of globalThis.BeanDumperPanels) {
      const i = model.parts.findIndex((q) => q.id === p.mountId),
        face = globalThis.BeanPanels.mark(T, p, 1);
      face.position.x = mounted[i].pos[0] - model.parts[i].pos[0];
      group.add(face);
    }
    accessories(group, add);
    model.parts.forEach(({ mesh, color, alpha }, i) => {
      const { pos, angle } = mounted[i];
      add(
        ...model.mesh[mesh],
        transform(pos, angle, 0.001, "XYZ"),
        color,
        alpha,
      );
    });
  } else if (id.startsWith("biobean")) {
    if (id === "biobean" && currentBio === 6.7) {
      const group = new T.Group();
      for (const p of globalThis.BeanBioPanels)
        globalThis.BeanPanels.install(T, group, p, 1);
      accessories(group, add);
    }
    // Use the full occurrence meshes, including bearings and hardware. The
    // optional play LOD is for six-robot matches only.
    const model = gzipJson(
      "../dist/play/biobean" +
        (id === "biobean" ? currentBio : id.slice("biobean-v".length)) +
        ".bin",
    );
    for (const [, , , mesh, color, material, , , m] of model.parts) {
      const matrix = new T.Matrix4()
        .set(...m, 0, 0, 0, 1)
        .scale(vector(0.01, 0.01, 0.01));
      add(
        ...model.mesh[mesh],
        matrix,
        color,
        material === "Polycarbonate" ? 0.4 : 1,
      );
    }
  } else if (archives.includes(id)) {
    const dir = "./crystal/" + (id === "strata-d" ? "rev-d" : id);
    const model = require(dir + "/model.js");
    const { surface } = require(dir + "/step.js");
    const home = model.base();
    for (const part of model.make()) {
      const { verts, faces } = surface(
        {
          ...part,
          size: model.size(part, home),
          angle: model.orient(part, home),
        },
        model.transform(part, home),
      );
      const triangles = [];
      for (const f of faces)
        for (let j = 2; j < f.length; j++) triangles.push(f[0], f[j - 1], f[j]);
      // The archived Onyx viewers display the blue bumper setting.
      const color = id.startsWith("onyx")
        ? { "#d72d49": "#1643a2", "#b32038": "#132e74" }[part.color] ||
          part.color
        : part.color;
      add(verts.flat(), triangles, new T.Matrix4(), color);
    }
  } else {
    // Original standalone CAD documents are the source for the older studies.
    const files = "../dist/assets/robots/";
    const bio = id.startsWith("bio-");
    const html =
      id === "archive-e"
        ? null
        : bio && id !== "bio-G"
          ? z.gunzipSync(inputs(files + id + ".gz")).toString()
          : inputs(
              files +
                "cad-" +
                (bio ? "biobean" : id === "archive-f" ? "reference" : id) +
                ".html",
            ).toString();
    const model =
      id === "archive-e"
        ? gzipJson("../dist/" + require("./assets.json").database).designExample
            .archiveE
        : JSON.parse(
            html
              .split(bio ? "const DATA=" : "const master=")[1]
              .split(bio ? ";</script>" : ",hinges=")[0],
          );
    function unpack(arr, Type) {
      if (Array.isArray(arr)) return arr.flat();
      const buf = Buffer.from(arr, "base64");
      return new Type(
        buf.buffer,
        buf.byteOffset,
        buf.length / Type.BYTES_PER_ELEMENT,
      );
    }
    const meshes = model.mesh?.map(([v, t]) => [
      unpack(v, Float32Array),
      unpack(t, Uint16Array),
    ]);
    for (const part of (model.master || model).parts) {
      const mat = transform(
        part.center,
        part.angles.map((a) => a * rad),
      );
      if (bio) {
        add(
          ...meshes[part.geom],
          mat,
          part.color,
          /polycarbonate/i.test(part.material) ? 0.4 : 1,
        );
        continue;
      }
      const [x, y, z] = part.size;
      const d = part.shape === "wheel" ? y : x;
      const length = part.shape === "wheel" ? x : part.shape === "post" ? z : y;
      const geo =
        part.shape === "box"
          ? new T.BoxGeometry(x, y, z)
          : new T.CylinderGeometry(d / 2, d / 2, length, 160);
      if (part.shape === "wheel") geo.rotateZ(Math.PI / 2);
      if (part.shape === "post") geo.rotateX(Math.PI / 2);
      add(geo.attributes.position.array, geo.index.array, mat, part.color);
    }
  }
}

// Transparent cutouts fit both light library cards and dark full-size reels.
// Orthographic framing uses all projected vertices instead of model extents.
function render(id) {
  const [azimuth, elevation] =
    {
      strata: [-122, 23],
      biobean: [-65, 18],
      reference: [-57, 25],
      relay: [-54, 29],
      climb: [-38, 26],
      park: [-52, 31],
      summit: [-67, 18],
      capture: [-43, 28],
      h2: [-53, 26],
      hopper: [-40, 28],
    }[id] || (archives.includes(id) ? [-48, 21] : [-46, 25]);
  const az = azimuth * rad,
    el = elevation * rad;
  const eye = vector(
    Math.cos(az) * Math.cos(el),
    Math.sin(az) * Math.cos(el),
    Math.sin(el),
  );
  const right = vector(-Math.sin(az), Math.cos(az), 0);
  const camera = new T.Matrix4()
    .makeBasis(right, right.clone().cross(eye), eye)
    .transpose();
  const items = [],
    bounds = new T.Box3();
  let occurrences = 0;
  assembly(
    id,
    (vertices, triangles, matrix, color, alpha = 1, decal = false, colors) => {
      if (!decal) occurrences++;
      // Refine round stock before projection. Keep hand-drawn lettering and
      // dense supplier meshes in their original topology.
      if (!decal && !colors) {
        const patch = globalThis.BeanFinish.arcs(vertices, triangles, 13000);
        if (patch) {
          vertices = patch.positions;
          triangles = patch.indices;
        }
      }
      if (
        !vertices.length ||
        !triangles.length ||
        !/^#[a-f0-9]{6}$/i.test(color)
      )
        throw Error("Invalid CAD mesh for " + id);
      const coords = new Float32Array(vertices.length),
        p = vector();
      matrix.premultiply(camera);
      for (let j = 0; j < vertices.length; j += 3) {
        p.fromArray(vertices, j).applyMatrix4(matrix).toArray(coords, j);
        bounds.expandByPoint(p);
      }
      items.push({
        coords,
        triangles,
        colors,
        color: parseInt(color.slice(1), 16),
        alpha,
        decal,
      });
    },
  );
  const samples = 3,
    width = (projects.includes(id) ? 1280 : 1024) * samples,
    height = (width * 3) / 4;
  const size = bounds.getSize(vector()),
    center = bounds.getCenter(vector());
  const scale = 0.929 * Math.min(width / size.x, height / size.y);
  if (!(scale > 0 && isFinite(scale)))
    throw Error("Invalid projection for " + id);
  const depth = new Float32Array(width * height).fill(-Infinity);
  const rgb = new Uint32Array(depth.length),
    coverage = new Uint8Array(depth.length);
  // The camera-space normal and part ID distinguish a cutting edge or an
  // occlusion from an ordinary tessellation seam. Keep glass independent so
  // the outlines of the hardware behind a clear sheet remain visible.
  const normal = new Uint32Array(depth.length);
  const group = new Uint16Array(depth.length),
    glass = new Uint16Array(depth.length);
  const sticker = 65535;
  items.sort((a, b) => b.alpha - a.alpha);
  items.forEach(
    (
      { coords: p, triangles: t, color: baseColor, colors, alpha, decal },
      index,
    ) => {
      for (let j = 0; j < p.length; j += 3) {
        p[j] = (p[j] - center.x) * scale + width / 2;
        p[j + 1] = (p[j + 1] - center.y) * scale + height / 2;
        p[j + 2] = (p[j + 2] - center.z) * scale;
      }
      for (let j = 0; j < t.length; j += 3) {
        const A = t[j] * 3,
          B = t[j + 1] * 3,
          C = t[j + 2] * 3;
        const x = p[A],
          y = p[A + 1],
          z = p[A + 2];
        const a = p[B] - x,
          b = p[B + 1] - y,
          c = p[B + 2] - z,
          d = p[C] - x,
          e = p[C + 1] - y,
          g = p[C + 2] - z;
        const det = a * e - b * d;
        if (Math.abs(det) < 0.0001 || (alpha < 1 && det > 0)) continue;
        const x0 = Math.ceil(x + Math.min(0, a, d)),
          x1 = Math.floor(x + Math.max(0, a, d));
        const y0 = Math.ceil(y + Math.min(0, b, e)),
          y1 = Math.floor(y + Math.max(0, b, e));
        if (x0 > x1 || y0 > y1) continue;
        const nx = (b * g - c * e) / det,
          ny = (c * d - a * g) / det,
          len = Math.hypot(1, nx, ny);
        const N =
          ((127 + (127 * nx) / len) << 16) |
          ((127 + (127 * ny) / len) << 8) |
          ((127 / len) | 0);
        const sun = Math.max(0, (-0.48 * nx - 0.72 * ny + 0.5) / len);
        const rim = Math.max(0, (0.85 * nx - 0.49 * ny + 0.18) / len);
        const color = colors ? colors[t[j]] : baseColor;
        const sky = Math.max(0, (0.45 - 0.89 * ny) / len);
        // Broad overhead softbox, opposed strip light and a grazing highlight.
        const light = decal ? 1 : 0.39 + 0.52 * sun + 0.235 * rim + 0.205 * sky;
        const glint = decal
          ? 0
          : 64 * rim ** 20 +
            44 * sun ** 28 +
            22 * (1 - 1 / len) ** 4 +
            18 * sky ** 10 +
            2;
        const r = Math.min(255, (color >> 16) * light + 0.93 * glint);
        const green = Math.min(255, ((color >> 8) & 255) * light + glint);
        const blue = Math.min(255, (color & 255) * light + 1.08 * glint);
        const shade = (r << 16) | (green << 8) | blue;
        // Clip each scanline to the triangle. Long angled shaft facets can
        // otherwise shade hundreds of thousands of empty samples apiece.
        const du = e / det,
          dv = -b / det,
          dw = -du - dv;
        for (let Y = y0; Y <= y1; Y++) {
          const u = (-(Y - y) * d) / det,
            v = ((Y - y) * a) / det,
            w = 1 - u - v;
          if ((du === 0 && u < 0) || (dv === 0 && v < 0) || (dw === 0 && w < 0))
            continue;
          const lo = Math.max(
            du > 0 ? -u / du : -Infinity,
            dv > 0 ? -v / dv : -Infinity,
            dw > 0 ? -w / dw : -Infinity,
          );
          const hi = Math.min(
            du < 0 ? -u / du : Infinity,
            dv < 0 ? -v / dv : Infinity,
            dw < 0 ? -w / dw : Infinity,
          );
          const start = Math.max(x0, Math.ceil(x + lo - 1e-7)),
            end = Math.min(x1, Math.floor(x + hi + 1e-7));
          for (let X = start; X <= end; X++) {
            const h = z - nx * (X - x) - ny * (Y - y),
              i = Y * width + X;
            if (h <= depth[i]) continue;
            if (alpha < 1) {
              glass[i] = index + 1;
              const behind = ((1 - alpha) * coverage[i]) / 255,
                opacity = alpha + behind,
                w = alpha / opacity,
                q = 1 - w;
              rgb[i] =
                ((w * r + q * (rgb[i] >> 16)) << 16) |
                ((w * green + q * ((rgb[i] >> 8) & 255)) << 8) |
                (w * blue + q * (rgb[i] & 255));
              coverage[i] = Math.round(opacity * 255);
            } else {
              depth[i] = h;
              group[i] = decal ? sticker : index + 1;
              normal[i] = N;
              rgb[i] = shade;
              coverage[i] = 255;
            }
          }
        }
      }
    },
  );
  // Trace visible silhouettes, part boundaries, depth jumps and creases
  // steeper than ~34°. Never ink a triangle edge on a smooth surface.
  const offsets = [
    -2,
    2,
    -2 * width,
    2 * width,
    -width - 1,
    -width + 1,
    width - 1,
    width + 1,
  ];
  function edgeAt(i) {
    const a = group[i],
      pane = glass[i],
      n = normal[i];
    if (a === sticker) return 0;
    let ink = 0;
    for (const offset of offsets) {
      const j = i + offset,
        b = group[j];
      if (!coverage[j]) return 0.97;
      if (pane !== glass[j]) ink = 0.82;
      if (b === sticker) continue;
      if (a !== b) ink = Math.max(ink, pane ? 0.42 : 0.86);
      else if (a) {
        const m = normal[j];
        const diff =
          ((m >> 16) - (n >> 16)) ** 2 +
          (((m >> 8) & 255) - ((n >> 8) & 255)) ** 2 +
          ((m & 255) - (n & 255)) ** 2;
        // At a grazing angle the depth change across one plane is large.
        // Compare the actual step with the local slope of that plane.
        const dz = ((depth[j] - depth[i]) * (n & 255)) / 127;
        if (diff > 5500 || Math.abs(dz) > 5)
          ink = Math.max(ink, pane ? 0.39 : 0.76);
      }
    }
    return ink;
  }
  const taps = Array.from({ length: 24 }, (_, i) => {
    const angle = 2.4 * i,
      r = 2 + width * 0.019 * (i / 24) ** 1.6;
    return [
      Math.round(r * Math.cos(angle)) + width * Math.round(r * Math.sin(angle)),
      r,
    ];
  });
  const out = Buffer.alloc((height / samples) * ((width / samples) * 4 + 1));
  let offset = 0,
    visible = 0;
  for (let y = 0; y < height; y += samples) {
    offset++;
    for (let x = 0; x < width; x += samples) {
      let R = 0,
        G = 0,
        B = 0,
        A = 0;
      for (let k = 0; k < samples; k++)
        for (let j = 0; j < samples; j++) {
          const i = (y + k) * width + x + j,
            h = depth[i],
            opacity = coverage[i];
          if (!opacity) continue;
          let occ = 0;
          if (group[i] && group[i] !== sticker)
            for (let n = 0; n < taps.length; n++) {
              const tap = taps[n],
                dz = depth[i + tap[0]] - h;
              if (dz > 0.65 * tap[1] && dz < width * 0.1)
                occ += Math.min(1, dz / tap[1] - 0.65);
            }
          const ink = edgeAt(i),
            f = (1 - 0.028 * occ) * (1 - ink) * opacity;
          R += f * (rgb[i] >> 16) + ink * opacity * 5;
          G += f * ((rgb[i] >> 8) & 255) + ink * opacity * 8;
          B += f * (rgb[i] & 255) + ink * opacity * 13;
          A += opacity;
        }
      if (A) {
        if (!x || !y || x === width - samples || y === height - samples)
          throw Error("Clipped " + id);
        visible++;
        out[offset] = R / A;
        out[offset + 1] = G / A;
        out[offset + 2] = B / A;
        out[offset + 3] = Math.round(A / samples ** 2);
      }
      offset += 4;
    }
  }
  const area = (100 * visible * samples ** 2) / (width * height);
  if (area < 12) throw Error("Small or empty projection for " + id);
  const png = encode(width / samples, height / samples, out);
  fs.writeFileSync(path.join(__dirname, "covers", id + ".png"), png);
  console.log(
    id,
    occurrences + " occurrences",
    area.toFixed(1) + "% image coverage",
    png.length + " bytes",
  );
}

function encode(w, h, pixels) {
  const u32 = (n) => {
    const b = Buffer.alloc(4);
    b.writeUInt32BE(n);
    return b;
  };
  function chunk(name, bytes) {
    const block = Buffer.concat([Buffer.from(name), bytes]);
    return Buffer.concat([u32(bytes.length), block, u32(z.crc32(block))]);
  }
  // PNG filter 0 compresses the repeated CAD palette and empty background
  // better than adaptive Sub/Up/Paeth on both test assemblies.
  const header = Buffer.concat([u32(w), u32(h), Buffer.from([8, 6, 0, 0, 0])]);
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", header),
    chunk("IDAT", z.deflateSync(pixels, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

for (const key of process.argv.length > 2 ? process.argv.slice(2) : models) {
  if (!models.includes(key)) throw Error("Unknown project ID " + key);
  render(key);
}
