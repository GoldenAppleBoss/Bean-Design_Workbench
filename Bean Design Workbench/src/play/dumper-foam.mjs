// The solver reports support planes in local CAD axes, in inches. Apply
// those planes to an independent SI mesh, always starting from rest so
// paused frames and reverse scrubbing yield identical surfaces.
import { SphereGeometry } from "three";
// An indexed sphere keeps vertex deformation inexpensive. The sagitta of
// any resting triangle is below 0.4 mm, including between latitude rings.
export const foamSurface = () => new SphereGeometry(0.075057, 40, 24);
const rest = new WeakMap();
export function shapeFuel(g, planes) {
  const active = planes?.some((p) => p[3] < 2.955);
  if (!active && !rest.has(g)) return;
  const { position, normal } = g.attributes,
    a = position.array,
    n = normal.array;
  if (!rest.has(g)) rest.set(g, [a.slice(), n.slice()]);
  const [base, n0] = rest.get(g);
  a.set(base);
  n.set(n0);
  if (active) {
    const edge = 0.0006;
    for (const [x, y, z, r, radius = 0] of planes) {
      const limit = r * 0.0254,
        roller = radius * 0.0254;
      for (let i = 0; i < a.length; i += 3) {
        const span = a[i] * z - a[i + 2] * x;
        const bend = Math.max(0.0000254, (0.075057 - limit) * 0.58);
        const relief = roller
          ? bend *
            Math.tanh(
              (Math.sqrt(roller * roller + span * span) - roller) / bend,
            )
          : 0;
        const d = a[i] * x + a[i + 1] * y + a[i + 2] * z - limit - relief;
        if (d <= -edge) continue;
        const k = d >= edge ? d : (d + edge) ** 2 / (4 * edge);
        a[i] -= x * k;
        a[i + 1] -= y * k;
        a[i + 2] -= z * k;
        const t = Math.min(1, (d + edge) / (2 * edge));
        n[i] += t * (x - n[i]);
        n[i + 1] += t * (y - n[i + 1]);
        n[i + 2] += t * (z - n[i + 2]);
      }
    }
  }
  position.needsUpdate = normal.needsUpdate = true;
}
