// Run at Workbench root. Inject one observer into the repository's v27 solver harness.
const fs = require("fs"),
  T = require(process.cwd() + "/src/dumper-f3/three.js"),
  vec = (a) => new T.Vector3(...a);
const root = process.cwd(),
  dir = root + "/verification/onyx27";
const src = fs.readFileSync(dir + "/mechanisms.cjs", "utf8");
const observer = `
const fn='  function B(e, t) {\\n    let o = t.home, E = {}'
const pos=s.indexOf(fn)
if(pos<0)throw Error('Check v27 inspector source')
configure(onyxData,Function('return ('+s.slice(pos,s.indexOf('\\n  }',pos)+4)+')')())
`;
let sample;
function configure(d, angles) {
  const meshes = d.mesh.map(([v]) => {
    const bb = new T.Box3();
    for (let i = 0; i < v.length; i += 3)
      bb.expandByPoint(
        new T.Vector3(v[i], v[i + 1], v[i + 2]).multiplyScalar(0.001),
      );
    return bb;
  });
  const moving = d.items
    .filter((p) => p[2] !== "Frame")
    .map(([id, , link, m, , p, r]) => [
      id,
      link,
      meshes[m]
        .clone()
        .applyMatrix4(
          new T.Matrix4()
            .makeRotationFromEuler(new T.Euler(...r, "ZYX"))
            .setPosition(vec(p)),
        ),
    ]);
  const checks = d.items
    .filter((p) => !p[0].startsWith("VIS-"))
    .map(([id, , k, i, , pos, r]) => {
      const matrix = new T.Matrix4()
        .makeRotationFromEuler(new T.Euler(...r, "ZYX"))
        .setPosition(vec(pos));
      const [v, t] = d.mesh[i];
      return {
        id,
        k,
        t,
        v,
        matrix,
        box: meshes[i].clone().applyMatrix4(matrix),
      };
    });
  // Split the stepped carriers and caps below. Identify them by occurrence
  // so a change of description cannot introduce a solid box across the cutouts.
  const split = new Set(["VIS-L01", "VIS-R12", "VIS-L02", "VIS-R13"]);
  for (const id of split)
    if (!d.items.some((p) => p[0] === id)) throw Error("Missing " + id);
  const kit = d.items
    .filter((p) => p[0].startsWith("VIS-") && !split.has(p[0]))
    .map(([id, , k, i, , pos, r]) =>
      meshes[i]
        .clone()
        .applyMatrix4(
          new T.Matrix4()
            .makeRotationFromEuler(new T.Euler(...r, "ZYX"))
            .setPosition(vec(pos)),
        )
        .expandByScalar(0.002),
    );
  for (const s of [-1, 1])
    for (const [x, X, y, Y, h] of [
      [16.37, 16.62, 6.97, 10.46, 1.66],
      [16.37, 17.08, 10.32, 10.55, 1],
      [16.88, 17.08, 10.55, 11.82, 1],
    ]) {
      kit.push(
        new T.Box3(
          vec([x, s > 0 ? y : -Y, 15.45 - h]),
          vec([X, s > 0 ? Y : -y, 15.45 + h]),
        ).expandByScalar(0.002),
      );
    }
  // Split the stepped cap into its front, returns and locating eye.
  for (const sign of [1, -1]) {
    for (const [x, X, y, Y, z, Z] of [
      [17.84, 17.94, 10.41, 11.82, 14.45, 16.45],
      [17.72, 17.84, 10.41, 10.83, 14.45, 16.45],
      [17.72, 17.84, 11.39, 11.82, 14.45, 16.45],
      [17.18, 17.94, 11.56, 11.71, 12.36, 14.51],
    ]) {
      const bb = new T.Box3(
        vec([x, sign > 0 ? y : -Y, z]),
        vec([X, sign > 0 ? Y : -y, Z]),
      ).expandByScalar(0.002);
      if (z === 12.36) bb.locator = sign > 0 ? "B0081" : "B0053";
      kit.push(bb);
    }
  }
  // Reproject each surveyed approach into robot coordinates at every solver snapshot.
  const eyes = [1, -1].map(
    (s) =>
      new T.Vector3(16.62 + 32.61 / 25.4, s * 8.65, 15.45 - (s * 8.875) / 25.4),
  );
  const targets = require("./results.json");
  const rays = eyes.map((eye) =>
    targets.map(({ center, range, skew }) => {
      const a = (skew * Math.PI) / 180;
      return [-5.25, 0, 5.25].flatMap((u) =>
        [-5.25, 0, 5.25].map(
          (dz) =>
            new T.Ray(
              eye,
              vec([
                range - u * Math.sin(a),
                -u * Math.cos(a) - eye.y,
                center[2] + dz - eye.z,
              ]).normalize(),
            ),
        ),
      );
    }),
  );
  // Intersect actual grille triangles once since cameras and guards share the frame.
  for (const [id, name, , index, , pos, r] of d.items.filter(
    (p) => p[1] === "Lens grille",
  )) {
    const [v, t] = d.mesh[index],
      points = [],
      rot = new T.Euler(...r, "ZYX");
    for (let i = 0; i < v.length; i += 3)
      points.push(
        vec(v.slice(i, i + 3))
          .multiplyScalar(0.001)
          .applyEuler(rot)
          .add(vec(pos)),
      );
    const pt = new T.Vector3();
    for (const ray of rays.flat(2))
      for (let i = 0; i < t.length; i += 3) {
        if (
          ray.intersectTriangle(
            points[t[i]],
            points[t[i + 1]],
            points[t[i + 2]],
            false,
            pt,
          )
        )
          throw Error("Grille blocked " + id);
      }
  }
  let clear = targets.map(() => 0),
    both = clear.slice(),
    blocked = new Set();
  let count = 0,
    issues = new Set();
  sample = (pose) => {
    count++;
    const a = angles(pose, d),
      world = { Frame: new T.Matrix4() };
    function transform(k) {
      if (world[k]) return world[k];
      const { parent, type, axis, center } = d.links[k],
        c = vec(center),
        n = vec(axis),
        q = a[k] || 0;
      if (!["slide", "hinge"].includes(type)) throw Error(k + " " + type);
      const m =
        type === "slide"
          ? new T.Matrix4().makeTranslation(...n.multiplyScalar(q).toArray())
          : new T.Matrix4()
              .makeTranslation(...center)
              .multiply(new T.Matrix4().makeRotationAxis(n, q))
              .multiply(
                new T.Matrix4().makeTranslation(...c.negate().toArray()),
              );
      return (world[k] = transform(parent).clone().multiply(m));
    }
    const ok = eyes.map(() => targets.map(() => true));
    for (const { id, k, t, v, matrix, box } of checks) {
      const mat = transform(k),
        worldBox = box.clone().applyMatrix4(mat);
      if (worldBox.max.x < 16.35) continue;
      const boxes = /^S(0610|0845)$/.test(id)
        ? []
        : kit.filter((b) => b.locator !== id && b.intersectsBox(worldBox));
      const todo = [];
      if (worldBox.max.x > 17.9)
        rays.forEach((groups, i) =>
          groups.forEach((g, j) => {
            if (ok[i][j])
              for (const ray of g)
                if (ray.intersectsBox(worldBox)) todo.push([ray, i, j]);
          }),
        );
      if (!boxes.length && !todo.length) continue;
      const M = mat.clone().multiply(matrix),
        vertices = [];
      for (let i = 0; i < v.length; i += 3)
        vertices.push(
          new T.Vector3().fromArray(v, i).multiplyScalar(0.001).applyMatrix4(M),
        );
      const pt = new T.Vector3();
      for (let i = 0; i < t.length; i += 3) {
        const a = vertices[t[i]],
          b = vertices[t[i + 1]],
          c = vertices[t[i + 2]];
        for (const bb of boxes)
          if (bb.intersectsTriangle(new T.Triangle(a, b, c))) issues.add(id);
        for (const [ray, l, j] of todo)
          if (ok[l][j] && ray.intersectTriangle(a, b, c, false, pt)) {
            ok[l][j] = false;
            blocked.add(id);
          }
      }
    }
    for (let j = 0; j < targets.length; j++) {
      if (count === 1 && (!ok[0][j] || !ok[1][j]))
        issues.add("acquisition " + targets[j].face);
      if (ok[0][j] || ok[1][j]) clear[j]++;
      if (ok[0][j] && ok[1][j]) both[j]++;
    }
  };
  globalThis.checkVision = (p) => sample(p);
  process.on("beforeExit", () => {
    console.log(
      "Vision pose samples",
      count,
      "moving bodies",
      moving.length,
      "clear",
      clear,
      "both",
      both,
      "blockers",
      [...blocked],
      "candidates",
      [...issues],
    );
    if (!count || issues.size || clear.some((n) => n !== count))
      process.exitCode = 1;
  });
}
const harness = src
  .replace("s=s.slice(0,s.indexOf", observer + "\ns=s.slice(0,s.indexOf")
  .replace("f.step(.05)", "f.step(.05);checkVision(f.pose)");
Function("require", "__dirname", "configure", harness)(require, dir, configure);
