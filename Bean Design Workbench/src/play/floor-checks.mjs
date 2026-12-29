// From the Workbench root run node src/play/floor-checks.mjs.
// Independent static drop test in mm. Project the actual installed strips
// along gravity, from the deployed bridge through the end of the lower meter.
// A Seed with all diameters >=127.32 mm contains a sphere of that diameter
// at any yaw. A vertical drop must clear its entire projected disk.
// This does not test dynamic roll-off, belt deflection or powered handoff.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

const radius = (147.32 - 20) / 2,
  dy = 0.25,
  step = Math.PI / 720;
function measure(rev) {
  const url = new URL(
    "../../dist/play/biobean" + rev + ".bin",
    import.meta.url,
  );
  const { parts, mesh } = JSON.parse(gunzipSync(readFileSync(url)));
  const rows = new Map(parts.map((r) => [+r[0], r]));
  const pivot = rows.get(6001)[8],
    px = pivot[3],
    pz = pivot[11];
  function geometry(id) {
    const row = rows.get(id),
      m = row[8],
      [v, index] = mesh[row[3]],
      pts = [];
    for (let i = 0; i < v.length; i += 3) {
      pts.push(
        [0, 4, 8].map(
          (j) =>
            m[j + 3] +
            (m[j] * v[i] + m[j + 1] * v[i + 1] + m[j + 2] * v[i + 2]) / 100,
        ),
      );
    }
    const ys = pts.map((p) => p[1]);
    return {
      id,
      pts,
      index,
      lo: Math.min(...ys),
      hi: Math.max(...ys),
      pitch: row[6] === "Pitch",
    };
  }
  function half(left, right) {
    const a = -geometry(left).hi,
      b = geometry(right).lo;
    assert(Math.abs(a - b) < 0.01);
    return (a + b) / 2;
  }
  // Require paired triangles covering each full-width extruded surface.
  // A box enclosing a detached return strand cannot satisfy this test.
  function strip(id) {
    const body = geometry(id),
      { pts, lo, hi, index } = body;
    const faces = new Map();
    for (let i = 0; i < index.length; i += 3) {
      const tri = index.slice(i, i + 3).map((j) => pts[j]);
      if (!tri.some((q) => q[1] === lo) || !tri.some((q) => q[1] === hi))
        continue;
      const pair = [...new Set(tri.map(([x, , z]) => x + "," + z))].sort();
      if (pair.length !== 2) continue;
      const key = pair.join("|");
      const face = faces.get(key) || [];
      face.push(tri.map((q) => q.join()));
      faces.set(key, face);
    }
    const quads = [];
    for (const [key, face] of faces) {
      if (face.length !== 2 || new Set(face.flat()).size !== 4) continue;
      const common = face[0]
        .filter((p) => face[1].includes(p))
        .map((p) => p.split(","));
      if (common.length !== 2 || common[0][1] === common[1][1]) continue;
      if (common[0][0] === common[1][0] && common[0][2] === common[1][2])
        continue;
      quads.push(key.split("|").map((p) => p.split(",").map(Number)));
    }
    assert(quads.length, id + " missing solid web");
    return { ...body, quads };
  }
  function footprint(body, t) {
    const x = ([u, v]) =>
      body.pitch ? px + (u - px) * Math.cos(t) + (v - pz) * Math.sin(t) : u;
    const spans = body.quads
      .map((pair) => pair.map(x).sort((a, b) => a - b))
      .sort((a, b) => a[0] - b[0]);
    let right = spans[0][0];
    for (const [a, b] of spans) {
      assert(a - right < 1e-6, body.id + " has a longitudinal hole");
      right = Math.max(right, b);
    }
    return { left: spans[0][0], right, lo: body.lo, hi: body.hi };
  }
  const bridge = strip(5133),
    mag = [5022, 5025, 5028].filter((i) => rows.has(i)).map(strip);
  const rear = [6038, 6041, 6044, 6047].filter((i) => rows.has(i)).map(strip);
  const halfMag = half(5029, 5085),
    halfRear = half(6104, 6174);
  function gaps(bank, w) {
    const a = [bank[0].lo + w, w - bank.at(-1).hi];
    for (let i = 1; i < bank.length; i++) a.push(bank[i].lo - bank[i - 1].hi);
    assert(a.every((g) => g > 0));
    return a.map((v) => +v.toFixed(2));
  }
  const front = gaps(mag, halfMag),
    back = gaps(rear, halfRear);
  console.log({ rev, magazineGaps: front, meterGaps: back });
  if (rev === "6.6") {
    for (const widths of [front, back])
      assert(widths.slice(0, 2).every((g) => g > 2 * radius));
    // At the far sides a squeezed disk can miss every belt along both
    // old runs. Verify signed offsets and sufficient length as well as width.
    for (const [bank, width] of [
      [mag, halfMag],
      [rear, halfRear],
    ]) {
      const belts = bank.map((b) => footprint(b, 0));
      const x = (belts[0].left + belts[0].right) / 2;
      for (const sign of [-1, 1]) {
        const y = sign * (width - radius - 1);
        for (const b of belts) {
          assert(Math.min(x - b.left, b.right - x) > radius);
          assert(Math.max(y - b.hi, b.lo - y) > radius);
        }
      }
    }
    return;
  }
  assert.deepEqual(front, [48.91, 48.91, 77, 77]);
  assert.deepEqual(back, [63.91, 63.91, 57, 31, 57]);
  // Every point moves at most R * (step / 2) between pitch samples.
  // Deduct that and half the lateral spacing from the usable disk radius.
  const R = Math.max(
    ...rear.flatMap((q) => q.pts.map(([x, , z]) => Math.hypot(x - px, z - pz))),
  );
  const effective = radius - dy / 2 - (R * step) / 2;
  const fixed = [bridge, ...mag].map((b) => footprint(b, 0));
  const xEnd = fixed[0].right;
  const count = Math.ceil((Math.max(halfMag, halfRear) - radius) / dy);
  let cases = 0,
    maxSeam = 0;
  for (let j = 0; j <= 132; j++) {
    const projected = rear.map((b) => footprint(b, j * step));
    const xStart = projected[0].left;
    maxSeam = Math.max(maxSeam, fixed[1].left - projected[0].right);
    const floor = [...projected, ...fixed];
    // At each lateral offset intersect the dilated strips with the entire
    // longitudinal line. Union must reach all the way from meter to pad.
    for (let k = -count; k <= count; k++) {
      const y = k * dy,
        intervals = [];
      for (const { left, right, lo, hi } of floor) {
        const d = Math.max(lo - y, 0, y - hi);
        if (d >= effective) continue;
        const dx = Math.sqrt(effective ** 2 - d ** 2);
        intervals.push([left - dx, right + dx]);
      }
      intervals.sort((a, b) => a[0] - b[0]);
      let cursor = xStart;
      for (const [a, b] of intervals) {
        if (a > cursor) break;
        cursor = Math.max(cursor, b);
      }
      assert(
        cursor >= xEnd,
        "Clear drop at " + (4 + j * 0.25) + " deg, Y " + y + ", X " + cursor,
      );
      cases++;
    }
  }
  console.log({
    cases,
    poses: 133,
    maxSeamMm: maxSeam,
    conservativeRadiusMm: effective,
  });
}
measure("6.6");
measure("6.7");
