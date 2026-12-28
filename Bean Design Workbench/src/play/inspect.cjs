let fs = require("fs");
for (let n of ["Field3d_2026FRCFieldV2", "Field3d_2025FRCFieldWeldedV3"]) {
  let b = fs.readFileSync(n + "/model.glb"),
    j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)));
  let ct = {},
    tris = {},
    ex = {};
  for (let a of j.meshes) {
    for (let p of a.primitives) {
      let k = p.material;
      ct[k] = (ct[k] || 0) + 1;
      tris[k] = (tris[k] || 0) + j.accessors[p.indices].count / 3;
      ex[k] = a.name;
    }
  }
  for (let k of Object.keys(ct)
    .sort((a, b) => tris[b] - tris[a])
    .slice(0, 22)) {
    let m = j.materials[k];
    console.log(
      k,
      ct[k],
      Math.round(tris[k] / 1000),
      m.pbrMetallicRoughness.baseColorFactor
        ?.slice(0, 3)
        .map((x) => x.toFixed(2))
        .join(" "),
      ex[k]?.slice(0, 35),
    );
  }
}
