// From Workbench root. Argument is the Crystal Caverns Field.step path.
const fs = require("fs"),
  z = require("zlib"),
  T = require(process.cwd() + "/src/dumper-f3/three.js"),
  V = T.Vector3;
async function main() {
  const oc = await require(process.cwd() + "/dist/play/occt.js")({
    wasmBinary: z.gunzipSync(fs.readFileSync("dist/play/kernel.bin")),
  });
  const raw = process.argv[2]
    ? fs.readFileSync(process.argv[2])
    : z.gunzipSync(fs.readFileSync("src/play/Crystal Caverns Field.step.gz"));
  if (
    require("crypto").createHash("sha256").update(raw).digest("hex") !==
    require("../play/crystal-layout.json").sha256
  )
    throw Error("Field revision changed");
  const db = oc
    .ReadStepFile(raw, {
      linearUnit: "millimeter",
      linearDeflectionType: "bounding_box_ratio",
      linearDeflection: 0.0025,
      angularDeflection: 0.46,
    })
    .meshes.map((m, i) => [
      i,
      m.name,
      m.attributes.position.array.map(
        (x, j) => x / 25.4 - (j % 3 === 2 ? 0.188 : 0),
      ),
      m.index.array,
    ]);
  if (db.length !== 1036) throw Error("Unrecognized field");
  const all = db.map(([i, , v, t]) => {
    const a = [];
    for (let k = 0; k < v.length; k += 3) a.push(new V().fromArray(v, k));
    const b = new T.Box3().setFromPoints(a),
      c = b.getCenter(new V());
    return { a, b, c, i, t };
  });
  const plates = all.filter(
      ({ b }) => Math.abs(b.max.z - b.min.z - 10.5) < 0.015,
    ),
    results = [];
  for (const { a, i, c } of plates) {
    const base = plates.find((x) => x.i !== i && x.c.distanceTo(c) < 0.3);
    if (!base) continue;
    const angle =
      (Math.round(Math.atan2(c.y - base.c.y, c.x - base.c.x) / (Math.PI / 24)) *
        Math.PI) /
      24;
    const n = new V(Math.cos(angle), Math.sin(angle), 0),
      u = new V(-n.y, n.x, 0);
    const projection = a.map((v) => v.dot(n)),
      thick = Math.max(...projection) - Math.min(...projection);
    if (thick > 0.05) continue;
    let best;
    search: for (const range of c.z < 20
      ? [36, 42, 50, 60]
      : c.z < 60
        ? [96, 104, 112]
        : [152, 148, 156, 160, 164, 168, 180, 192, 204])
      for (const skew of [
        0,
        10,
        -10,
        20,
        -20,
        30,
        -30,
        ...Array.from({ length: 10 }, (_, i) => [31 + i, -31 - i]).flat(),
        45,
        -45,
        50,
        -50,
        55,
        -55,
      ]) {
        const facing = angle + (skew * Math.PI) / 180,
          N = new V(Math.cos(facing), Math.sin(facing), 0),
          U = new V(-N.y, N.x, 0);
        const midpoint = c.clone().addScaledVector(N, range + 17.904 - 2.55);
        const box = new T.Box3(new V(-19, -18, 0.45), new V(19, 18, 27));
        function local(pt) {
          const rel = pt.clone().sub(midpoint);
          return new V(rel.dot(N), rel.dot(U), pt.z);
        }
        const footprint = new T.Box3(
          new V(midpoint.x - 27, midpoint.y - 27, 0.45),
          new V(midpoint.x + 27, midpoint.y + 27, 27),
        );
        if (Math.abs(midpoint.x) > 305 || Math.abs(midpoint.y) > 144) continue;
        let occupied = false;
        for (const m of all)
          if (m.b.intersectsBox(footprint)) {
            const a = m.a.map(local),
              t = m.t;
            for (let j = 0; j < t.length; j += 3)
              if (
                box.intersectsTriangle(
                  new T.Triangle(a[t[j]], a[t[j + 1]], a[t[j + 2]]),
                )
              ) {
                occupied = true;
                break;
              }
            if (occupied) break;
          }
        if (occupied) continue;
        const detail = [];
        for (const s of [1, -1]) {
          const eye = c
            .clone()
            .addScaledVector(N, range)
            .addScaledVector(U, -s * 8.65);
          eye.z = 15.45 - (s * 8.875) / 25.4;
          let margin = 90,
            hits = new Set();
          for (const du of [-5.25, 0, 5.25])
            for (const dz of [-5.25, 0, 5.25]) {
              const target = c.clone().addScaledVector(u, du);
              target.z += dz;
              const d = target.sub(eye),
                length = d.length();
              margin = Math.min(
                margin,
                41 -
                  (Math.atan(Math.abs(d.dot(U)) / -d.dot(N)) * 180) / Math.PI,
                28.1 - (Math.atan(Math.abs(d.z) / -d.dot(N)) * 180) / Math.PI,
              );
              const ray = new T.Ray(eye, d.normalize()),
                p = new V();
              for (const m of all) {
                if (m.i === i || m.i === base.i || !ray.intersectsBox(m.b))
                  continue;
                const { t, a } = m;
                for (let k = 0; k < t.length; k += 3)
                  if (
                    ray.intersectTriangle(
                      a[t[k]],
                      a[t[k + 1]],
                      a[t[k + 2]],
                      false,
                      p,
                    ) &&
                    eye.distanceTo(p) < length - 0.05
                  ) {
                    hits.add(m.i);
                    break;
                  }
              }
            }
          detail.push({ margin: +margin.toFixed(2), hits: [...hits] });
        }
        if (detail.every((d) => !d.hits.length && d.margin >= 2)) {
          best = {
            skew,
            midpoint: [midpoint.x, midpoint.y].map((x) => +x.toFixed(3)),
            face: i,
            center: c.toArray().map((x) => +x.toFixed(2)),
            normal: Math.round(((angle * 180) / Math.PI) * 10) / 10,
            range,
            detail,
          };
          break search;
        }
      }
    results.push(best || { face: i, failed: true });
  }
  console.log(JSON.stringify(results));
  if (
    results.length !== 26 ||
    results.some(
      (r) => r.failed || r.detail.every((d) => d.hits.length || d.margin <= 0),
    )
  )
    process.exitCode = 1;
}
main();
