import * as T from "three";
import { pipeR, pipeHalf, ballR } from "./reef-play.mjs";
const cache = new Map();
export const reefFinish = new T.MeshStandardMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  roughness: 0.78,
});
export function reefPiece(type) {
  if (cache.has(type)) return cache.get(type);
  let geometry;
  if (type === "coral") {
    // Closed annular cross-section, including the cut faces and the bore.
    const r = pipeR,
      h = pipeHalf,
      i = 0.0508,
      k = 0.0008;
    geometry = new T.LatheGeometry(
      [
        [i, -h + k],
        [i + k, -h],
        [r - k, -h],
        [r, -h + k],
        [r, h - k],
        [r - k, h],
        [i + k, h],
        [i, h - k],
        [i, -h + k],
      ].map(([x, y]) => new T.Vector2(x, y)),
      40,
    ).toNonIndexed();
    const p = geometry.attributes.position,
      colors = [];
    for (let j = 0; j < p.count; j += 3) {
      const w = Math.hypot(p.getX(j), p.getZ(j)),
        l = Math.hypot(p.getX(j + 1), p.getZ(j + 1));
      const col = new T.Color(
        w < 0.052 && l < 0.052
          ? 0x9ba1a3
          : Math.abs(p.getY(j + 1) - p.getY(j)) < 0.01
            ? 0xe1e2de
            : 0xfdfbf0,
      );
      for (let n = 0; n < 3; n++) colors.push(col.r, col.g, col.b);
    }
    // A narrow print line gives the eye a spin reference even in chase view.
    const pos = Array.from(p.array);
    for (let j = 0; j < 56; j++) {
      const y = -0.12 + j * 0.0033;
      if (j % 13 > 9) continue;
      for (let a = 0; a < 3; a++) {
        const x = 0.004 * a - 0.006;
        if ((j * 7 + a * 5) % 8 < 3) continue;
        for (const [u, v] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [1, 1],
          [0, 1],
          [0, 0],
        ]) {
          const xx = x + u * 0.003;
          pos.push(xx, y + 0.002 * v, Math.sqrt(r * r - xx * xx) + 0.0002);
          colors.push(0.17, 0.21, 0.23);
        }
      }
    }
    geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  } else {
    // Molded channels and a recessed valve mark rotate with the ball.
    geometry = new T.SphereGeometry(ballR, 64, 36);
    const p = geometry.attributes.position,
      colors = [];
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j),
        y = p.getY(j),
        z = p.getZ(j);
      const seam = Math.min(
        Math.abs(x),
        Math.abs(y),
        Math.abs(z),
        Math.abs(x - z) * 0.707,
        Math.abs(x + z) * 0.707,
      );
      const valve = Math.hypot(x - 0.062, z - 0.055) < 0.014 && y > 0;
      const scale = 1 - (seam < 0.002 ? 0.008 : 0);
      p.setXYZ(j, x * scale, y * scale, z * scale);
      const c = new T.Color(
        valve ? 0x123c39 : seam < 0.002 ? 0x099c8f : 0x21d8bd,
      );
      colors.push(c.r, c.g, c.b);
    }
    geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  }
  geometry.computeVertexNormals();
  cache.set(type, geometry);
  return geometry;
}
