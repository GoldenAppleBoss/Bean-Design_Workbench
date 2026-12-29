import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { gunzipSync } from "node:zlib";
const require = createRequire(import.meta.url);
const S = require("./src/crystal/model.js"),
  M = require("./src/crystal/motion.js"),
  C = require("./src/crystal/step.js");
const armDatum = JSON.parse(
  gunzipSync(fs.readFileSync("src/crystal/onyx-r9.bin")),
).home.a;
assert.equal(armDatum, -0.16021326679624617);
const parts = S.make(),
  catalog = require("./dist/play/catalog.json");
assert.equal(parts.length, 2656);
assert.deepEqual(
  parts,
  JSON.parse(
    gunzipSync(fs.readFileSync("dist/assets/robots/strata-parts.json.gz")),
  ),
);
assert.equal(catalog.strata.game, "crystal");
assert.equal(parts.filter((p) => p.label === "Drive motor").length, 8);
const elements = JSON.parse(
  gunzipSync(fs.readFileSync("dist/assets/robots/strata-field.gz")),
);
const pts = (type, id) =>
  elements[type].find((x) => x[0] === id)[2].filter((_, i) => i % 3 === 2);
assert.equal(Math.max(...pts("cave", 646)), 2900);
assert.equal(Math.max(...pts("cave", 644)), 4200);
assert.ok(
  Math.abs(
    (Math.min(...pts("exit", 332)) + Math.max(...pts("exit", 332))) / 200 -
      47.945,
  ) < 0.01,
);
const size = parts.map((p) => {
  const mesh = C.surface(p, [0, 0, 0]);
  const edge = new Set();
  for (const f of mesh.faces)
    f.forEach((a, i) => {
      let b = f[(i + 1) % f.length];
      assert(!edge.has(a + "," + b));
      edge.add(a + "," + b);
    });
  for (const key of edge) assert(edge.has(key.split(",").reverse().join()));
  return [0, 1, 2].map((i) =>
    Math.max(...mesh.verts.map((v) => Math.abs(v[i]))),
  );
});
const min = Math.min,
  max = Math.max,
  abs = Math.abs;
const poles = elements.cave.flatMap(([id, c, v]) => {
  const a = [0, 1, 2].map((k) => v.filter((_, i) => i % 3 === k));
  const tip = max(...a[2]) / 100;
  if (tip !== 29 && tip !== 42) return [];
  const [x, y] = a.map((b) => (min(...b) + max(...b)) / 200);
  const r = v.reduce(
    (r, h, i) =>
      i % 3 === 2 && h === tip * 100
        ? max(r, Math.hypot(v[i - 2] / 100 - x, v[i - 1] / 100 - y))
        : r,
    0,
  );
  return [{ x, y, tip, r, id }];
});
assert.equal(poles.length, 12);
// Intersect an inclined extrusion with the occupied height band before
// measuring lateral clearance. The full AABB includes the empty area below it.
function section(p, q, x, z, l, bottom, top) {
  const [ax, a, az] = S.orient(p, q);
  if (p.type !== "box" || ax || az || !a) return [x, l];
  const u = p.size[0] / 2,
    v = p.size[2] / 2,
    c = Math.cos(a),
    s = Math.sin(a);
  const corners = [
    [-u, -v],
    [u, -v],
    [u, v],
    [-u, v],
  ].map(([X, Z]) => [x + X * c + Z * s, z - X * s + Z * c]);
  const inside = [];
  for (const [i, [a, b]] of corners.entries()) {
    if (b >= bottom && b <= top) inside.push(a);
    const [c, d] = corners[(i + 1) % 4];
    for (const k of [bottom, top])
      if ((b - k) * (d - k) < 0) inside.push(a + ((c - a) * (k - b)) / (d - b));
  }
  if (!inside.length) return [Infinity, 0];
  return [
    (max(...inside) + min(...inside)) / 2,
    (max(...inside) - min(...inside)) / 2,
  ];
}
let poses = 0,
  top = 0,
  far = 0,
  base = 0,
  gap = 100;
const cases = [
  ...Object.keys(M.length).filter((k) => !["traverse", "summit"].includes(k)),
  "low",
  "high",
  "low",
  "high",
  "low",
  "high",
];
for (const [index, mode] of cases.entries()) {
  const stack = index < 11 ? 0 : 1 + Math.floor((index - 11) / 2);
  const high = mode === "high",
    score = high || mode === "low",
    gem = mode === "gem",
    tip = high ? 42 : 29;
  const a = Math.PI - (high ? (3 * Math.PI) / 4 : Math.PI / 8),
    offset = high ? 65.177 : gem ? 61.3 : 62.5;
  const post = poles.map((p) => ({
    ...p,
    x: offset + p.x * Math.cos(a) - p.y * Math.sin(a),
    y: p.y * Math.cos(a) + p.x * Math.sin(a),
  }));
  const center = post.find((p) => Math.hypot(p.x - M.target[mode], p.y) < 0.07);
  if (score) assert(center);
  for (let frame = 0; frame <= 240; frame++) {
    const t = frame / 240,
      q = M.sample(mode, M.length[mode] * t, { stack });
    poses++;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i],
        [x, y, z] = S.transform(p, q);
      let [l, w, h] = size[i];
      if (
        p.high != null ||
        ["link", "head", "plus", "minus", "skids", "arm", "elbow"].includes(
          p.joint,
        ) ||
        p.joint.startsWith("slide") ||
        p.joint.startsWith("roller")
      ) {
        const a = S.orient(p, q);
        if (p.type === "box" && a[0] === 0 && a[2] === 0) {
          const c = abs(Math.cos(a[1])),
            sn = abs(Math.sin(a[1]));
          l = 0.5 * (c * p.size[0] + sn * p.size[2]);
          h = 0.5 * (sn * p.size[0] + c * p.size[2]);
        } else if (
          a[2] !== 0 ||
          (p.type === "round" && p.angle[0] === 0 && q.pitch)
        ) {
          const [A, B, C] = a,
            sa = Math.sin(A),
            ca = Math.cos(A),
            sb = Math.sin(B),
            cb = Math.cos(B),
            sc = Math.sin(C),
            cc = Math.cos(C);
          const extent = (u, v, w) =>
            0.5 *
            (p.type === "round"
              ? p.size[0] * Math.hypot(u, v) + p.size[2] * abs(w)
              : abs(u) * p.size[0] + abs(v) * p.size[1] + abs(w) * p.size[2]);
          l = extent(cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa);
          w = extent(sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa);
          h = extent(-sb, cb * sa, cb * ca);
        }
      }
      if (!index) {
        base = max(base, z + h);
        if (p.group !== "Chassis")
          assert(max(abs(x) + l, abs(y) + w) <= 13.001, p.label + " perimeter");
      }
      top = max(top, z + h);
      far = max(far, x + l);
      if (z - h < -0.001 || z + h > 54.001 || x + l > 63.001)
        throw Error([p.label, mode, t, z - h, z + h, x + l].join(" "));
      if (mode === "slot") assert(x + l < 32);
      if (mode === "intake" && p.group === "Crystal gripper" && z - h <= 6.61)
        assert(x - l > 17.75);
      if ((score || gem) && x + l > 22) {
        for (const g of post) {
          if (z - h > g.tip || z + h < g.tip - 10) continue;
          const distance = (limit) => {
            const [cx, dx] = section(p, q, x, z, l, g.tip - 9.875, limit);
            return Math.hypot(
              max(abs(cx - g.x) - dx, 0),
              max(abs(y - g.y) - w, 0),
            );
          };
          const clear = distance(g.tip) - g.r;
          gap = min(gap, clear);
          if (clear < 0)
            throw Error([mode, frame, p.label, g.id, clear].join(" "));
          const n = g === center ? stack : gem && g.tip === 42 ? 0 : 4;
          if (
            n &&
            z - h < g.tip - 9.875 + 2 * n &&
            distance(g.tip - 9.875 + 2 * n) <= 5.5
          )
            throw Error("stack " + [mode, frame, p.label, g.id].join(" "));
        }
      }
    }
    if (mode === "intake" || mode === "handoff") {
      const [cx, cy, cz] = q.ring;
      const shafts = parts
        .filter((p) => p.label === "Hex tube" && p.joint.startsWith("roller"))
        .map((p) => S.transform(p, q));
      for (const [a, b, l] of [
        [shafts[0], shafts[1], Math.hypot(5.9, 5.23)],
        [shafts[1], [-11.35, 0, 9.22], Math.hypot(7.45, 0.62)],
      ]) {
        assert(
          abs(Math.hypot(a[0] - b[0], a[2] - b[2]) - l) < 1e-6,
          "belt span",
        );
      }
      for (let j = 0; j <= 60; j++) {
        const rx = cx + 4.5 * Math.cos(q.angle) * (j / 30 - 1),
          rz = cz - 4.5 * Math.sin(q.angle) * (j / 30 - 1);
        assert(rz >= 0.999, "carpet " + [t, rz]);
        const clearance =
          Math.hypot(
            max(0, -16.25 - rx, rx + 13),
            max(0, rz - 6.6, 1.54 - rz),
          ) - 1;
        assert(clearance >= 0, "bumper " + [t, clearance]);
        if (q.deploy > 0.999)
          for (const [x, z, x1, z1] of [
            [-22.5, 0.1, -16.28, 6.71],
            [-16.28, 6.71, -12.73, 9.2],
          ]) {
            const a = x1 - x,
              b = z1 - z,
              h = min(
                1,
                max(0, ((rx - x) * a + (rz - z) * b) / (a * a + b * b)),
              );
            assert(
              Math.hypot(rx - x - h * a, rz - z - h * b) > 1.053,
              "ramp " + t,
            );
          }
        if (q.deploy > 0.999)
          shafts.forEach(([x, , z], k) =>
            assert(
              Math.hypot(x - rx, z - rz) >= [2.37, 2.04, 2.24][k],
              "tread " + [t, k],
            ),
          );
      }
    }
    if (score) {
      const [x, y, z] = q.ring;
      for (const g of post) {
        if (z - 1 > g.tip || z + 1 < g.tip - 9.875) continue;
        const d = Math.hypot(g.x - x, g.y - y);
        assert(
          d + g.r < 3.5 || d > 5.5 + g.r,
          "ring contact " + [g.id, mode, t],
        );
      }
      if (t >= 0.505 && t <= 0.534)
        assert(x === M.target[mode] && z + 1 > tip && z - 1 < tip);
      if (t === 1) assert.equal(z, M.levels[mode] + 1 + 2 * stack);
    }
  }
}
assert(top <= 54 && base <= 42 && top - base <= 12);
// Sweep the actual cross-sections of each fork around the stationary bar.
function profileDistance(p, x, z) {
  let sq = Infinity,
    inside = false;
  for (let i = 0, j = p.outline.length - 1; i < p.outline.length; j = i++) {
    const [a, b] = p.outline[j],
      [u, v] = p.outline[i],
      dx = u - a,
      dz = v - b;
    const f = min(
      1,
      max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)),
    );
    sq = min(sq, (x - a - dx * f) ** 2 + (z - b - dz * f) ** 2);
    if (b > z !== v > z && x < a + (dx * (z - b)) / dz) inside = !inside;
  }
  return inside ? 0 : Math.sqrt(sq);
}
const forks = parts.filter((p) => p.joint === "hook");
for (const rung of [47.4, 47.945])
  for (const fault of [false, true]) {
    let last = 0;
    for (let i = 0; i <= 1500; i++) {
      const q = M.sample("climb", (M.length.climb * i) / 1500, { rung, fault });
      assert(q.lift >= last && q.lift <= 4);
      if (fault || !q.seated) assert.equal(q.lift, 0);
      last = q.lift;
      for (const p of forks) {
        const [x, y, z] = S.transform(p, q),
          a = S.orient(p, q)[1],
          dx = M.target.climb - x,
          dz = rung - z;
        const [l, w, h] = S.size(p, q);
        const c = Math.cos(a),
          s = Math.sin(a);
        const gap = p.strip
          ? profileDistance(p, c * dx - s * dz, s * dx + c * dz)
          : p.type === "round"
            ? Math.hypot(dx, dz) - l / 2
            : Math.hypot(
                max(0, abs(c * dx - s * dz) - l / 2),
                max(0, abs(s * dx + c * dz) - h / 2),
              );
        assert(
          gap >= 0.75 - 1e-7,
          [p.label, "rung interference", gap, i, rung, q.hook, q.lean].join(
            " ",
          ),
        );
        if (!p.high && q.lift > 0 && p.label === "Bearing seat")
          assert(abs(gap - 0.75) < 1e-7);
      }
    }
  }
// Check stationary rungs in field coordinates, telescopes in chassis coordinates.
const arms = parts.filter((p) => p.high != null);
assert(
  !parts.some(
    (p) => p.label === "Retention dog" || p.label === "Spring cassette",
  ),
);
assert.equal(parts.filter((p) => p.label === "Bearing seat").length, 8);
assert.equal(parts.filter((p) => p.label === "Common hex shaft").length, 2);
assert.equal(parts.filter((p) => p.label === "Extension drum").length, 4);
assert.equal(parts.filter((p) => p.label === "Return drum").length, 4);
for (const [rung, upper, end] of [
  [47.945, 55.68, 70.63],
  [47.4, 55.5, 70.4],
])
  for (const failure of ["high", "top", "none"]) {
    let peak = 0,
      relative = 0,
      travel = 0;
    for (let i = 0; i <= 1440; i++) {
      const t = (M.length.summit * i) / 1440,
        q = M.sample("summit", t, {
          rung,
          upper,
          end,
          highFault: failure === "high",
          topFault: failure === "top",
        });
      const bearings = [0, 0, 0];
      for (const p of arms) {
        const [x, y, z] = S.transform(p, q),
          a = S.orient(p, q)[1],
          c = Math.cos(a),
          s = Math.sin(a);
        const [l, w, h] = S.size(p, q);
        assert(h > 0 && Number.isFinite(h), p.label + " invalid length");
        const radial = p.type === "round" && p.angle[0] === 0;
        const height =
          z +
          (p.type === "round" && !radial
            ? l / 2
            : (abs(c) * h + abs(s) * l) / 2);
        peak = max(peak, height);
        relative = max(relative, height - q.lift);
        assert(
          height - q.lift <= base + 12 && height - q.lift <= 54,
          "relative height " + p.label + " " + t + " " + height,
        );
        assert(abs(x) + 0.5 * (abs(c) * l + abs(s) * h) < 63.001);
        for (const k of [0, 1, 2]) {
          const dx = M.target.climb + [0, 24.56, 45.52][k] - x - q.dx,
            dz = [rung, upper, end][k] - z;
          const gap = p.strip
            ? profileDistance(p, c * dx - s * dz, s * dx + c * dz)
            : p.type === "round" && !radial
              ? Math.hypot(dx, dz) - l / 2
              : Math.hypot(
                  max(0, abs(c * dx - s * dz) - l / 2),
                  max(0, abs(s * dx + c * dz) - h / 2),
                );
          assert(gap >= 0.75 - 1e-6, [t, p.label, p.high, k, gap].join(" "));
          if (p.label === "Bearing seat" && abs(gap - 0.75) < 1e-6)
            bearings[k]++;
        }
      }
      if (t >= 1.67) assert(q.seated);
      if (q.lift > 0.001)
        assert(bearings.includes(4), "no support " + [t, bearings]);
      if (q.dx > 0 && q.dx < 24.56) assert.deepEqual(bearings, [4, 4, 0]);
      if (q.dx > 24.56 && q.dx < 45.52 - 1e-6)
        assert.deepEqual(bearings, [0, 4, 4]);
      if (failure === "high") assert.equal(q.dx, 0);
      if (failure === "top") assert(q.dx <= 24.56);
      if (i === 1440)
        assert.deepEqual(
          bearings,
          failure === "high"
            ? [4, 0, 0]
            : failure === "top"
              ? [0, 4, 0]
              : [0, 0, 4],
        );
      travel = max(travel, q.dx);
    }
    console.log({ rung, failure, peak, relative, travel });
  }
console.log("Vertical travel (inches)", top - base);
for (const rung of [47.4, 47.945])
  for (const fault of [false, true]) {
    const q = M.sample("climb", M.length.climb, { rung, fault });
    if (!fault) assert(abs(q.lift + q.hook - rung) < 1e-8);
    assert.equal(q.lift >= 3, !fault);
  }
for (const mode of ["intake", "handoff"]) {
  const q = M.sample(mode, M.length[mode] * 0.41);
  assert.equal(q.deploy, 1);
  assert(q.angle < 0);
  const hold = M.sample(mode, M.length[mode], { transferFault: true });
  assert(hold.status.includes("Hold") && hold.ring[0] === -8.5);
  assert.deepEqual(M.sample(mode, M.length[mode]).ring, [6.65, 0, 11]);
}
for (const mode of Object.keys(M.length)) {
  let prior;
  for (let j = 0; j <= 1000; j++) {
    const q = M.sample(mode, (j / 1000) * M.length[mode]);
    assert(abs(Math.hypot(q.wx - q.sx, q.wz - q.h) - 8.4) < 1e-8);
    assert(abs(22 * q.pitch + q.a - armDatum) < 1e-8);
    if (mode === "jewel" && j >= 460 && j < 490) {
      assert(
        abs(q.cone[0] - 29) < 1e-6 && abs(q.cone[2] - 2) < 1e-6,
        "center placement registration",
      );
      assert(q.drop / 4 < 4 && q.a > -45 * S.D, "center placement travel");
    }
    if (prior)
      assert(
        Math.hypot(q.x - prior.x, q.z - prior.z) < 0.6,
        "discontinuous " + [mode, j],
      );
    prior = q;
  }
}
const cad = C.step(parts, S, S.base());
assert.equal(cad.split("MANIFOLD_SOLID_BREP(").length - 1, parts.length);
assert(!/NaN|undefined|Infinity/.test(cad));
console.log({ parts: parts.length, poses, base, top, far, gap });
// Check the moving arms against the intake in each occupied side plane.
// The y intervals are fixed. In x-z, separate oriented bounding boxes
// using the local axes of both parts. Bound roller treads conservatively.
function sectionBox(p, q) {
  const [x, y, z] = S.transform(p, q),
    [rx, ry] = S.orient(p, q);
  let [w, d, h] = S.size(p, q);
  if (rx > 1.5) [d, h] = [h, d];
  const c = Math.cos(ry),
    s = Math.sin(ry);
  return {
    p,
    x,
    y,
    z,
    v: [
      [c, -s, w / 2],
      [s, c, h / 2],
    ],
    d: d / 2,
  };
}
function intersect(a, b) {
  if (abs(a.y - b.y) >= a.d + b.d) return false;
  for (const [u, v] of [...a.v, ...b.v]) {
    const radius = (k) =>
      k.v.reduce((s, [x, z, l]) => s + abs(u * x + v * z) * l, 0);
    if (abs((a.x - b.x) * u + (a.z - b.z) * v) >= radius(a) + radius(b))
      return false;
  }
  return true;
}
const rollerParts = parts.filter(
  (p) => p.group === "Onyx rear intake" && (p.pos[1] > 10 || p.size[2] > 20),
);
const upperArms = arms.filter((p) => p.pos[1] > 0);
for (const mode of ["traverse", "summit"])
  for (const rung of [47.4, 47.945]) {
    for (let i = 0; i <= 360; i++) {
      const q = M.sample(mode, (M.length[mode] * i) / 360, { rung });
      const intake = rollerParts.map((p) => sectionBox(p, q));
      for (const part of upperArms) {
        const a = sectionBox(part, q);
        for (const b of intake)
          if (intersect(a, b))
            throw Error([mode, rung, i, a.p.label, b.p.label].join(" "));
      }
    }
  }
