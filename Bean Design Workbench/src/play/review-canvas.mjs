import * as T from "three";
export function makeRender(antialias = true) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias });
  if (context)
    return new T.WebGLRenderer({
      canvas,
      context,
      antialias,
      alpha: true,
    });
  return softwareRenderer();
}
// CPU rendering when WebGL2 is unavailable. Use the same pose, part
// matrices, clip plane and dynamic belt and game-piece buffers.
function softwareRenderer() {
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d");
  let W,
    H,
    img,
    depth,
    ids,
    pixels,
    projected = new Float32Array(0),
    stamp = new Uint32Array(0),
    generation = 0;
  const view = new T.Matrix4(),
    model = new T.Matrix4(),
    clip = new T.Vector4();
  let zn = false,
    depthScale = 0,
    seq = new Uint32Array(0);
  function draw(g, transform, id, material, ghost, glass = false) {
    const p = g.attributes.position.array,
      n = p.length / 3,
      attr = material.vertexColors && g.attributes.color;
    if (!g.index && seq.length < n)
      seq = Uint32Array.from({ length: n }, (_, i) => i);
    const t = g.index?.array || seq.subarray(0, n),
      base = material.color;
    let r = Math.sqrt(base.r),
      gc = Math.sqrt(base.g),
      b = Math.sqrt(base.b);
    if (stamp.length < n) {
      projected = new Float32Array(n * 4);
      stamp = new Uint32Array(n);
    }
    generation++;
    const M = model.multiplyMatrices(view, transform).elements,
      A = transform.elements;
    const v = projected;
    for (let j = 0; j < t.length; j += 3) {
      for (let k = j; k < j + 3; k++) {
        const i = t[k];
        if (stamp[i] === generation) continue;
        stamp[i] = generation;
        const x = p[i * 3],
          y = p[i * 3 + 1],
          z = p[i * 3 + 2],
          off = 4 * i;
        const inv = 1 / (M[3] * x + M[7] * y + M[11] * z + M[15]);
        v[off] = (1 + inv * (M[0] * x + M[4] * y + M[8] * z + M[12])) * W * 0.5;
        v[off + 1] =
          (1 - inv * (M[1] * x + M[5] * y + M[9] * z + M[13])) * H * 0.5;
        v[off + 2] = inv * (M[2] * x + M[6] * y + M[10] * z + M[14]);
        v[off + 3] = zn
          ? clip.x * (A[0] * x + A[4] * y + A[8] * z + A[12]) +
            clip.y * (A[1] * x + A[5] * y + A[9] * z + A[13]) +
            clip.z * (A[2] * x + A[6] * y + A[10] * z + A[14]) -
            clip.w
          : 0;
      }
      const a = t[j] * 4,
        d = t[j + 1] * 4,
        e = t[j + 2] * 4;
      const x = v[a],
        y = v[a + 1],
        z = v[a + 2],
        dx = v[d] - x,
        dy = v[d + 1] - y,
        ex = v[e] - x,
        ey = v[e + 1] - y;
      const area = dx * ey - dy * ex;
      if (
        Math.abs(area) < 0.05 ||
        z > 1 ||
        z < -1 ||
        (material.polygonOffset && area >= 0)
      )
        continue;
      const x0 = Math.max(0, Math.ceil(Math.min(x, v[d], v[e]))),
        x1 = Math.min(W - 1, Math.max(x, v[d], v[e]));
      const y0 = Math.max(0, Math.ceil(Math.min(y, v[d + 1], v[e + 1]))),
        y1 = Math.min(H - 1, Math.max(y, v[d + 1], v[e + 1]));
      if (x1 < x0 || y1 < y0) continue;
      const dz = v[d + 2] - z,
        ez = v[e + 2] - z;
      if (attr) {
        const at = t[j];
        r = Math.sqrt(attr.getX(at));
        gc = Math.sqrt(attr.getY(at));
        b = Math.sqrt(attr.getZ(at));
      }
      const scale = depthScale;
      const ax = ((dy * ez - ey * dz) * scale) / area,
        ay = ((ex * dz - dx * ez) * scale) / area;
      const length = Math.sqrt(ax * ax + ay * ay + 1);
      const key = Math.max(0, (0.48 * ax + 0.72 * ay + 0.5) / length);
      const rim = Math.max(0, (-0.85 * ax + 0.49 * ay + 0.18) / length);
      const l = material.polygonOffset
        ? 255
        : ghost
          ? 188
          : 100 +
            133 * key +
            60 * rim +
            52 * Math.max(0, (0.89 * ay + 0.45) / length);
      const shine = material.polygonOffset
        ? 0
        : 48 * rim ** 20 + 36 * key ** 28 + 19 * (1 - 1 / length) ** 4;
      const color = glass
        ? (Math.round(255 * material.opacity) << 24) |
          (Math.round(226 * b) << 16) |
          (Math.round(226 * gc) << 8) |
          Math.round(226 * r)
        : ghost
          ? 0x426c5846
          : 0xff000000 |
            (Math.min(255, l * b + shine * 1.08) << 16) |
            (Math.min(255, l * gc + shine) << 8) |
            Math.min(255, l * r + shine * 0.93);
      for (let Y = y0; Y <= y1; Y++)
        for (let X = x0; X <= x1; X++) {
          const i = Y * W + X,
            u = ((X - x) * ey - (Y - y) * ex) / area,
            w = ((Y - y) * dx - (X - x) * dy) / area;
          if (u < 0 || w < 0 || u + w > 1 || (ghost && ids[i] >= 0)) continue;
          if (zn && v[a + 3] * (1 - u - w) + v[d + 3] * u + v[e + 3] * w > 0)
            continue;
          const D = z + u * dz + w * ez - (material.polygonOffset ? 1e-6 : 0);
          if (glass) {
            if (D >= depth[i] || ids[i] === id) continue;
            if (ids[i] !== -1) {
              const alpha = material.opacity,
                prior = pixels[i];
              let val = 0xff000000;
              for (let bit = 0; bit < 24; bit += 8)
                val |=
                  Math.round(
                    ((color >>> bit) & 255) * alpha +
                      ((prior >>> bit) & 255) * (1 - alpha),
                  ) << bit;
              pixels[i] = val;
            } else pixels[i] = color;
            ids[i] = id;
            depth[i] = D;
            continue;
          }
          if (!ghost && D >= depth[i]) continue;
          if (!ghost) {
            depth[i] = D;
            ids[i] = id;
          }
          pixels[i] = color;
        }
    }
  }

  function render(scene, camera) {
    if (!W || !H) return;
    camera.updateMatrixWorld();
    scene.updateMatrixWorld(true);
    view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    depthScale = camera.isOrthographicCamera ? H * 32 : Math.min(W, H) * 1700;
    const plane = this.clippingPlanes[0];
    zn = !!plane;
    if (zn)
      clip.set(
        -plane.normal.x,
        -plane.normal.y,
        -plane.normal.z,
        plane.constant,
      );
    depth.fill(2);
    ids.fill(-1);
    pixels.fill(0);
    let edges = false;
    const sheets = [];
    scene.traverseVisible((o) => {
      if (o.isLineSegments) {
        edges = true;
        return;
      }
      if (!o.isMesh || !o.geometry.attributes.position?.count) return;
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (m?.color && m.transparent && m.opacity >= 0.18 && m.opacity < 1)
        sheets.push([o, m]);
      else if (m?.color && m.opacity > 0)
        draw(
          o.geometry,
          o.matrixWorld,
          o.userData.decal ? o.parent.id : o.id,
          m,
          m.opacity < 0.5,
        );
    });
    for (const [o, m] of sheets)
      draw(o.geometry, o.matrixWorld, o.id, m, false, true);
    if (edges)
      for (let i = W; i < ids.length; i++) {
        if (ids[i] >= 0 && (ids[i] !== ids[i - 1] || ids[i] !== ids[i - W]))
          pixels[i] = 0xff0e0a06;
      }
    ctx.putImageData(img, 0, 0);
  }
  return {
    domElement: canvas,
    software: true,
    render,
    clippingPlanes: [],
    setPixelRatio() {},
    setSize(w, h) {
      W = canvas.width = w;
      H = canvas.height = h;
      img = ctx.createImageData(W, H);
      pixels = new Uint32Array(img.data.buffer);
      depth = new Float32Array(W * H);
      ids = new Int32Array(W * H);
    },
  };
}
