import * as T from "three";
const clamp = (x) => Math.max(0, Math.min(1, x || 0));
export const channels = {
  intake: "Intake deployment",
  roller: "Intake roller",
  elevator: "Elevator",
  wrist: "Wrist",
  shooter: "Shooter pitch",
  wheel: "Flywheel",
  feed: "Feeder",
  turret: "Turret",
  climb: "Climber",
};
export const presets = {
  intake: ["hinge", "Y", 95],
  roller: ["spin", "Y", 1],
  elevator: ["slide", "Z", 1100],
  wrist: ["hinge", "Y", 50],
  shooter: ["hinge", "Y", -32],
  wheel: ["spin", "Y", -1],
  feed: ["spin", "Y", 1],
  turret: ["hinge", "Z", 180],
  climb: ["slide", "Z", 710],
};
export function signals(b) {
  if (b.type === "crystal") {
    const { mode, t = 0 } = b.job || {},
      reach = clamp(Math.min(t / 0.35, (1 - t) / 0.25));
    const feed = mode === "intake",
      high = mode === "high" || mode === "gem",
      hook = mode === "climb";
    return {
      intake: feed ? clamp((1 - t) * 6) : b.deploy || 0,
      roller: feed ? t * 25 : 0,
      feed: feed ? t * 12 : 0,
      elevator: feed || hook ? 0 : reach * (high ? 1 : 0.55),
      wrist: feed || hook ? 0 : reach,
      shooter: 0,
      wheel: 0,
      turret: 0,
      climb:
        b.end === 20
          ? 0.56
          : hook
            ? clamp(t * 4) - 0.44 * clamp((t - 0.6) * 3)
            : 0,
    };
  }
  const bio = b.type === "seed",
    lift = b.ma?.travel ?? (b.elevator ?? 0.49) - 0.49;
  return {
    intake: clamp(bio ? b.mouth : b.deploy),
    roller: bio ? b.rollerAngle || 0 : b.roller || 0,
    elevator: clamp(
      b.type === "panel" ? ((b.panelZ || 0.25) - 0.25) / 1.7 : lift / 1.21,
    ),
    wrist: clamp(
      b.ma ? Math.abs(b.ma.wrist) / 1.4 : b.placing ? 1 : lift / 1.21,
    ),
    shooter: clamp(
      bio
        ? b.deploy
        : b.hoodAngle != null
          ? b.hoodAngle / 0.78
          : (b.rpm || 0) / 2600,
    ),
    wheel: bio ? b.flyAngle || 0 : b.rotor || 0,
    feed: bio ? b.rollerAngle || 0 : b.belt || 0,
    turret: (b.turretYaw || 0) / Math.PI,
    climb: clamp(bio ? b.leg : (b.hang?.reach || 0) - (b.hang?.up || 0)),
  };
}
export function preview(t, only, turns = t) {
  const values = {};
  for (const [k, [type]] of Object.entries(presets))
    values[k] =
      !only || only === k ? (type === "spin" ? turns * 12 * Math.PI : t) : 0;
  return values;
}
export function fit(model) {
  if (model.traced) return new T.Matrix4().makeScale(0.001, 0.001, 0.001);
  const { up, turn, width, floor } = model.fit;
  const mat = new T.Matrix4().makeRotationZ((turn * Math.PI) / 180);
  if (up === "Y") mat.multiply(new T.Matrix4().makeRotationX(Math.PI / 2));
  if (up === "X") mat.multiply(new T.Matrix4().makeRotationY(-Math.PI / 2));
  const box = new T.Box3(),
    v = new T.Vector3();
  for (const p of model.parts)
    for (let i = 0; i < p.xyz.length; i += 3)
      box.expandByPoint(v.fromArray(p.xyz, i).applyMatrix4(mat));
  const size = box.getSize(new T.Vector3()),
    c = box.getCenter(new T.Vector3());
  if (!Number.isFinite(size.length()) || size.x * size.y * size.z < 1e-14)
    throw Error(
      "A solid 3D assembly is required. Check the export and vertical axis.",
    );
  const f = width / 1000 / Math.max(size.x, size.y);
  mat
    .setPosition(-c.x, -c.y, -box.min.z)
    .premultiply(new T.Matrix4().makeScale(f, f, f));
  mat.elements[14] += floor / 1000;
  return mat;
}
export function center(model, ids, mat = fit(model)) {
  const box = new T.Box3(),
    v = new T.Vector3();
  for (const i of ids) {
    const a = model.parts[i].xyz;
    for (let j = 0; j < a.length; j += 3)
      box.expandByPoint(v.fromArray(a, j).applyMatrix4(mat));
  }
  return box.getCenter(v).multiplyScalar(1000).toArray().map(Math.round);
}
// Geometry is supplied in the stowed pose. Each joint has its own absolute
// home pivot. Child pivots are rebased on their parent's home pivot.
export function assemble(model, editing = false, mat = fit(model)) {
  const root = new T.Group(),
    home = [new T.Vector3()],
    nodes = [root],
    meshes = [];
  const axes = {
    X: new T.Vector3(1, 0, 0),
    Y: new T.Vector3(0, 1, 0),
    Z: new T.Vector3(0, 0, 1),
  };
  const joints = model.joints;
  for (const j of joints) {
    const node = new T.Group(),
      pivot = new T.Vector3(...j.pivot).multiplyScalar(0.001);
    node.position.copy(pivot).sub(home[j.parent]);
    nodes[j.parent].add(node);
    nodes.push(node);
    home.push(pivot);
  }
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    side: T.DoubleSide,
    roughness: 0.58,
    metalness: 0.18,
  });
  // One draw call per rigid assembly. Preserve a reverse map from each
  // picked triangle to its CAD solid, including after the joint moves.
  const batches = new Map();
  model.parts.forEach((p, i) => {
    const key = p.joint;
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(i);
  });
  for (const [id, indices] of batches) {
    const parts = indices.map((i) => model.parts[i]);
    const joint = parts[0].joint,
      geo = new T.BufferGeometry(),
      len = parts.reduce((a, p) => a + p.xyz.length, 0);
    const xyz = new Float32Array(len),
      colors = new Float32Array(len);
    const ranges = [];
    let offset = 0;
    for (const p of parts) {
      xyz.set(p.xyz, offset);
      for (let i = offset; i < offset + p.xyz.length; i += 3)
        colors.set(p.color, i);
      ranges.push([indices[ranges.length], offset, offset + p.xyz.length]);
      offset += p.xyz.length;
    }
    geo.setAttribute("position", new T.BufferAttribute(xyz, 3));
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    geo
      .applyMatrix4(mat)
      .translate(-home[joint].x, -home[joint].y, -home[joint].z);
    const mesh = new T.Mesh(geo, editing ? material.clone() : material);
    if (editing) mesh.userData.ranges = ranges;
    nodes[joint].add(mesh);
    meshes.push(mesh);
  }
  if (editing) {
    root.pick = (hit) =>
      hit.object.userData.ranges.find(
        ([i, start, end]) =>
          start <= 9 * hit.faceIndex && 9 * hit.faceIndex < end,
      )[0];
    root.highlight = (selected, active) => {
      for (const mesh of meshes) {
        const attr = mesh.geometry.attributes.color;
        for (const [i, start, end] of mesh.userData.ranges) {
          const p = model.parts[i],
            color = selected.has(i)
              ? [1, 0.22, 0.028]
              : active && p.joint === active
                ? [0.03, 0.68, 0.55]
                : p.color;
          for (let k = start; k < end; k += 3) attr.array.set(color, k);
        }
        attr.needsUpdate = true;
      }
    };
  }
  const offsets = nodes.map((n) => n.position.clone());
  const T0 = new T.Vector3(),
    Q0 = new T.Quaternion();
  root.pose = (state) => {
    joints.forEach((j, i) => {
      const node = nodes[i + 1],
        axis = axes[j.axis],
        value = (state[j.channel] || 0) * j.amount;
      if (j.type === "path") {
        const t = clamp(state[j.channel] * j.amount) * (j.rows.length - 1),
          k = Math.min(j.rows.length - 2, Math.floor(t));
        node.position
          .fromArray(j.rows[k])
          .lerp(T0.fromArray(j.rows[k + 1]), t - k)
          .multiplyScalar(0.001);
        node.quaternion
          .fromArray(j.rows[k], 3)
          .slerp(Q0.fromArray(j.rows[k + 1], 3), t - k);
      } else if (j.type === "slide")
        node.position.copy(offsets[i + 1]).addScaledVector(axis, value * 0.001);
      else
        node.quaternion.setFromAxisAngle(
          axis,
          j.type === "spin" ? value : (value * Math.PI) / 180,
        );
    });
  };
  root.tick = (b) => root.pose(signals(b));
  root.parts = meshes;
  root.nodes = nodes;
  return root;
}

// Stagger the bench preview. It only demonstrates assigned travel. In a
// match the controller state above replaces the preview clock entirely.
export function cycle(t, used) {
  const phases = [
    ["Intake", ["intake", "roller"]],
    ["Score", ["elevator", "shooter", "wheel", "wrist", "feed", "turret"]],
    ["Climb", ["climb"]],
  ].filter(([, keys]) => keys.some((k) => used.has(k)));
  const phase = Math.min(phases.length - 1, Math.floor(t * phases.length));
  const state = preview(0);
  if (!phases.length) return { state, label: "Fixed chassis" };
  const u = t * phases.length - phase;
  function ramp(a, b) {
    const s = clamp((u - a) / (b - a));
    return s * s * (3 - 2 * s);
  }
  const sweep = (a, b, c, d) => ramp(a, b) - ramp(c, d);
  const label = phases[phase][0];
  if (label === "Intake") {
    state.intake = sweep(0, 0.29, 0.69, 1);
    state.roller = ramp(0.11, 0.84) * 16 * Math.PI;
  } else if (label === "Score") {
    state.elevator = sweep(0, 0.36, 0.64, 1);
    state.shooter = state.turret = sweep(0.06, 0.33, 0.66, 0.94);
    state.wrist = sweep(0.25, 0.43, 0.57, 0.75);
    state.wheel = ramp(0.08, 0.88) * 36 * Math.PI;
    state.feed = ramp(0.39, 0.65) * 8 * Math.PI;
  } else state.climb = sweep(0, 0.42, 0.61, 1);
  return { state, label };
}
