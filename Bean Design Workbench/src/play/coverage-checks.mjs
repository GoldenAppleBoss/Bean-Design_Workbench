// node src/play/coverage-checks.mjs
// Millimetres in the deployed intake frame. Measure the installed triangles
// independently of the nominal belt dimensions used by the contact solver.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

function sections(version) {
  const url = new URL(
    "../../dist/play/biobean" + version + ".bin",
    import.meta.url,
  );
  const { parts, axes, mesh } = JSON.parse(gunzipSync(readFileSync(url)));
  const [x, , z] = axes.Lead[0],
    [ex, , ez] = axes.Elbow[0];
  const length = Math.hypot(ex - x, ez - z),
    c = (ex - x) / length,
    s = (ez - z) / length;
  assert(Math.abs(length - 210) < 0.01);
  const bodies = parts.filter(
    ([id, name]) =>
      id === "4064" || id === "4100" || name === "Lift traction band",
  );
  return bodies.map(([id, , , k, , , link, , m]) => {
    assert.equal(link, "Lift");
    const [v, indices] = mesh[k],
      points = [];
    for (let i = 0; i < v.length; i += 3) {
      const [X, Y, Z] = [0, 4, 8].map(
        (j) =>
          m[j + 3] +
          (m[j] * v[i] + m[j + 1] * v[i + 1] + m[j + 2] * v[i + 2]) / 100,
      );
      points.push([(X - x) * c + (Z - z) * s, Y, (Z - z) * c - (X - x) * s]);
    }
    return (station) => {
      let lo = Infinity,
        hi = -Infinity;
      for (let i = 0; i < indices.length; i += 3) {
        for (let j = 0; j < 3; j++) {
          const a = points[indices[i + j]],
            b = points[indices[i + ((j + 1) % 3)]];
          if (a[0] < station === b[0] < station) continue;
          const t = (station - a[0]) / (b[0] - a[0]);
          if (Math.abs(a[2] + t * (b[2] - a[2])) > 25) continue;
          const y = a[1] + t * (b[1] - a[1]);
          lo = Math.min(lo, y);
          hi = Math.max(hi, y);
        }
      }
      assert(hi > lo, "Missing section of " + id + " at " + station + " mm");
      return [lo, hi];
    };
  });
}

const seedMinor = 147.32,
  maxSqueeze = 20;
for (const version of ["6.5", "6.6"]) {
  const cuts = sections(version),
    current = version === "6.6";
  assert.equal(cuts.length, current ? 5 : 3);
  let outer = 0,
    inner = 0;
  // Exclude the wraps and sample both sides over the entire straight opening.
  for (let mm = 25; mm <= 185; mm++) {
    const spans = cuts.map((cut) => cut(mm)).sort((a, b) => a[0] - b[0]);
    for (let j = 1; j < spans.length; j++) {
      const gap = spans[j][0] - spans[j - 1][1];
      assert(gap > 0);
      if (current) assert(gap < seedMinor - maxSqueeze);
      else assert(gap > seedMinor);
      if (j === 1 || j === spans.length - 1) outer = Math.max(outer, gap);
      else inner = Math.max(inner, gap);
    }
  }
  assert(Math.abs(outer - (current ? 61.41 : 176.41)) < 0.02);
  if (current) assert(Math.abs(inner - 53) < 0.02);
  console.log({ version, stations: 161, outerGapMm: outer, innerGapMm: inner });
}
