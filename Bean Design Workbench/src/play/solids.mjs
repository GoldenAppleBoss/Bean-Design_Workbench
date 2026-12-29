import { STLLoader } from "three/addons/loaders/STLLoader.js";
// STL doesn't carry mates. Weld only coincident vertices within one solid.
// Keep separate exported solids intact even if they touch in the assembly.
export function shells(xyz) {
  const n = xyz.length / 9,
    parent = Int32Array.from({ length: n }, (_, i) => i);
  function find(i) {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  }
  const seen = new Map();
  for (let j = 0; j < xyz.length; j += 3) {
    const k = xyz[j] + "," + xyz[j + 1] + "," + xyz[j + 2],
      i = Math.floor(j / 9);
    if (seen.has(k)) parent[find(i)] = find(seen.get(k));
    else seen.set(k, i);
  }
  const groups = new Map();
  for (let i = 0; i < n; i++) {
    const id = find(i);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(i);
  }
  if (groups.size > 10000)
    throw Error(
      "Too many disconnected shells. Weld the mesh or export a simplified assembly.",
    );
  return [...groups.values()].map((ids) => {
    const a = new Float32Array(ids.length * 9);
    ids.forEach((i, k) => a.set(xyz.subarray(i * 9, i * 9 + 9), 9 * k));
    return a;
  });
}
export function stlSolids(data) {
  if (data.byteLength < 84) throw Error("Empty or invalid STL.");
  const n = new DataView(data).getUint32(80, true);
  if (
    84 + n * 50 !== data.byteLength &&
    !/^\s*solid/i.test(new TextDecoder().decode(data.slice(0, 80)))
  )
    throw Error("Invalid STL header or length.");
  if (n * 50 + 84 === data.byteLength && n > 2400000)
    throw Error("Simplify the mesh to 2.4 million triangles or fewer.");
  const g = new STLLoader().parse(data),
    a = g.getAttribute("position").array;
  if (a.length > 21600000) throw Error("Simplify the STL before importing.");
  return (
    g.groups.length ? g.groups : [{ start: 0, count: a.length / 3 }]
  ).flatMap(({ start, count }, i) =>
    shells(a.subarray(3 * start, 3 * (start + count))).map((xyz) => ({
      xyz,
      name: g.userData.groupNames?.[i],
    })),
  );
}
export function stepSolids(result) {
  const names = [];
  function visit(node, path) {
    const branch = node.name ? [...path, node.name] : path;
    for (const i of node.meshes || []) names[i] = branch.slice(-2).join(" / ");
    for (const child of node.children || []) visit(child, branch);
  }
  if (result.root) visit(result.root, []);
  let count = 0;
  return result.meshes.map((mesh, i) => {
    const a = mesh.attributes.position.array,
      idx = mesh.index.array;
    count += idx.length;
    if (count > 7200000)
      throw Error("Simplify the STEP model to 2.4 million triangles or fewer.");
    const xyz = new Float32Array(idx.length * 3);
    for (let j = 0; j < idx.length; j++) {
      const k = idx[j] * 3;
      xyz[j * 3] = a[k];
      xyz[j * 3 + 1] = a[k + 1];
      xyz[j * 3 + 2] = a[k + 2];
    }
    return { xyz, name: names[i] || mesh.name, color: mesh.color };
  });
}
