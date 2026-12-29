import { Vector3 as V, Triangle } from "three";
// Recover a fillet from adjacent facets when STEP/STL has lost its B-rep.
// Require four projected vertices at a common radius before reporting a fit.
export function roundRadius(geo, face) {
  const a = geo.attributes.position,
    index = geo.index;
  if (a.count > 240000) return;
  const coord = (i) => new V().fromBufferAttribute(a, i);
  const verts = [face.a, face.b, face.c].map(coord);
  const eq = (u, v) => u.distanceToSquared(v) < 1e-14;
  const neighbors = [];
  for (let i = 0; i < (index?.count || a.count); i += 3) {
    const tri = [i, i + 1, i + 2].map((j) => coord(index ? index.getX(j) : j));
    if (!tri.some((p) => verts.some((q) => eq(p, q)))) continue;
    const normal = new Triangle(...tri).getNormal(new V());
    const c = normal.dot(face.normal);
    if (c > 0.65 && c < 0.999999) neighbors.push({ tri, normal });
  }
  for (const { tri, normal } of neighbors) {
    const common = verts.filter((p) => tri.some((q) => eq(p, q)));
    if (common.length !== 2) continue;
    const axis = new V().subVectors(common[1], common[0]).normalize();
    if (
      Math.abs(
        new V().crossVectors(normal, face.normal).normalize().dot(axis),
      ) < 0.999
    )
      continue;
    const org = common[0],
      proj = (p) => new V().subVectors(p, org).projectOnPlane(axis);
    const p = proj(verts.find((p) => !common.includes(p))),
      q = proj(tri.find((p) => !common.some((v) => eq(p, v))));
    if (
      !p.length() ||
      !q.length() ||
      Math.abs(p.length() / q.length() - 1) > 0.12
    )
      continue;
    const mid = p.clone().add(q);
    if (mid.length() < 1e-7) continue;
    mid.multiplyScalar((p.lengthSq() + q.lengthSq()) / (2 * mid.lengthSq()));
    const r = mid.length();
    if (!Number.isFinite(r) || r < 0.00015 || r > 1) continue;
    const on = (p) => Math.abs(mid.distanceTo(p) / r - 1) < 0.008;
    if (!on(p) || !on(q)) continue;
    for (const t of neighbors) {
      if (Math.abs(t.normal.dot(axis)) > 0.001) continue;
      const points = t.tri.map(proj);
      if (
        points.every(on) &&
        points.some((v) => v.length() > 1.35 * p.length())
      )
        return r;
    }
  }
}
