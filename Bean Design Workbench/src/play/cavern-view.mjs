import * as T from "three";
import "../crystal/stickers.js";
import "../crystal/r9.js";
function onyxDrive(data) {
  const modules = Array.from({ length: 4 }, (_, i) => {
    const [x, y, z] = data.links["Wheel" + i].center;
    return {
      x: (x - 2.55) * 0.0254,
      y: y * 0.0254,
      r: z * 0.0254,
      angle: 0,
      roll: 0,
    };
  });
  let last;
  return (bot) => {
    const { x, y, a } = bot,
      out = {};
    if (![x, y, a].every(Number.isFinite)) return out;
    const dx = last ? x - last.x : 0,
      dy = last ? y - last.y : 0,
      da = last ? Math.atan2(Math.sin(a - last.a), Math.cos(a - last.a)) : 0;
    const c = Math.cos(a - da / 2),
      s = Math.sin(a - da / 2);
    last = { x, y, a };
    for (const [i, m] of modules.entries()) {
      const u = dx * c + dy * s - da * m.y,
        v = dy * c - dx * s + da * m.x;
      const travel = Math.hypot(u, v);
      if (!bot.hanging && travel > 1e-6 && travel < 0.8) {
        const delta = Math.atan2(v, u) - m.angle;
        m.angle += Math.atan2(Math.sin(delta * 2), Math.cos(delta * 2)) / 2;
        m.roll += (u * Math.cos(m.angle) + v * Math.sin(m.angle)) / m.r;
      }
      out["steer" + i] = m.angle;
      out["wheel" + i] = m.roll;
    }
    return out;
  };
}
export async function onyxPreview(b, colors, inspect, match = false) {
  const data = await globalThis.BeanR9.load(
    match && !inspect
      ? "onyx-match.bin?v=27slim"
      : "/assets/robots/onyx-r9.bin?v=27slim",
  );
  const root = new T.Group(),
    rig = globalThis.BeanR9.rig(T, data, {
      color: colors[b.team],
      inspect,
      lite: !inspect,
    });
  rig.scale.setScalar(inch);
  root.add(rig);
  if (typeof document !== "undefined") {
    const trim = new T.Group();
    trim.scale.setScalar(inch);
    root.add(trim);
  }
  const wheels21 = onyxDrive(data),
    driveChain = globalThis.BeanR9.matchChains26();
  root.tick = (bot) => {
    const run =
      inspect &&
      (bot.traverse > 0 ? "summit" : bot.sequence > 0 ? "high" : null);
    const q = (root.pose = run
      ? onyxMotion.sample(
          run,
          (onyxMotion.length[run] * (bot.traverse || bot.sequence)) / 100,
        )
      : pose(bot));
    root.position.z = (q.lift || 0) * inch;
    rig.updatePose(
      driveChain({ ...data.home, ...q, ...wheels21(bot) }, bot.cadTick),
    );
  };
  root.tick(b);
  return root;
}
import onyxModel from "../crystal/model.js";
import onyxMotion from "../crystal/motion.js";
const inch = 0.0254;
import oldModel from "../crystal/sounder/model.js";
import oldMotion from "../crystal/sounder/motion.js";
const config = (model, motion) => ({
  model,
  motion,
  parts: model.make(),
  rest: model.base(),
});
const onyx = config(onyxModel, onyxMotion),
  sounder = config(oldModel, oldMotion);
const choose = (b) =>
  (b.m.mechanism || b.m.id) === "sounder" ? sounder : onyx;
function pose(b) {
  const { motion, rest } = choose(b);
  const j = b.job;
  if (b.exitPose) return b.exitPose;
  if (b.hanging) return motion.sample("climb", motion.length.climb);
  if (j && j.mode === "intake") {
    const u = j.t + (1 - j.t) * 0.218 * (j.from || 0);
    const q = motion.sample("intake", motion.length.intake * u, {
      reach: j.target.reach,
      lateral: j.target.side,
    });
    q.spin -= j.startSpin || 0;
    return q;
  }
  const q = j
    ? motion.sample(j.mode, motion.length[j.mode] * j.t, {
        stack: j.target.stack?.length || 0,
      })
    : b.gem
      ? motion.sample("gem", motion.length.gem)
      : { ...rest };
  q.deploy = b.rollerDown || 0;
  q.spin = -(b.roll || 0);
  return q;
}
// The inspector needs one addressable solid per part. Instanced meshes are
// reserved for live matches, where six complete assemblies share draw calls.
function reviewRig(bot, colors) {
  const { model, parts, motion, rest } = choose(bot);
  const root = new T.Group(),
    groups = new Map(),
    moving = [];
  const round = new T.CylinderGeometry(0.5, 0.5, 1, 64).rotateX(Math.PI / 2),
    box = new T.BoxGeometry();
  const material = new Map();
  for (const p of parts) {
    if (!groups.has(p.group)) {
      const g = new T.Group();
      g.name = p.group;
      groups.set(p.group, g);
      root.add(g);
    }
    // Keep transforms on a carrier so explode and hide remain independent
    // of the next mechanism sample. All selectable sizes are in metres.
    const carrier = new T.Group();
    groups.get(p.group).add(carrier);
    const geometry = p.outline
      ? model.wedge(T, p).scale(inch, inch, inch)
      : p.type === "round"
        ? round
        : box;
    const color = ["#d72d49", "#b32038"].includes(p.color)
      ? colors[bot.team]
      : p.color;
    if (!material.has(color))
      material.set(
        color,
        new T.MeshStandardMaterial({
          color,
          side: T.DoubleSide,
          roughness: 0.62,
          metalness: 0.15,
        }),
      );
    const solid = new T.Mesh(geometry, material.get(color));
    const dims = p.size.map((x) => x * inch);
    solid.name = p.id + " · " + p.label;
    solid.userData.records = [
      {
        start: 0,
        label: solid.name,
        size: dims,
        axis: p.type === "round" ? 2 : null,
        box: !p.outline && p.type === "box",
      },
    ];
    carrier.add(solid);
    const apply = (q) => {
      const [x, y, z] = model.transform(p, q);
      carrier.position.set(x * inch, y * inch, (z - q.lift) * inch);
      carrier.rotation.set(...model.orient(p, q), "ZYX");
      if (!p.outline)
        carrier.scale.fromArray(model.size(p, q)).multiplyScalar(inch);
    };
    if (p.joint === "base") apply(rest);
    else moving.push(apply);
  }
  root.tick = (b) => {
    const run =
      b.traverse > 0
        ? motion.length.summit
          ? "summit"
          : "climb"
        : b.sequence > 0
          ? "high"
          : null;
    const q = (root.pose = run
      ? motion.sample(
          run,
          (motion.length[run] * (b.traverse || b.sequence)) / 100,
        )
      : pose(b));
    // The hooks stay at their field height while the chassis rises.
    root.position.z = (q.lift || 0) * inch;
    for (const apply of moving) apply(q);
  };
  root.tick(bot);
  return root;
}
export function strata(b, skin, colors, inspect = false) {
  if (inspect) return reviewRig(b, colors);
  const { model, parts, rest } = choose(b);
  const root = new T.Group(),
    tmp = new T.Object3D(),
    batches = [];
  if (model.decorate) {
    const trim = new T.Group();
    trim.scale.setScalar(inch);
    root.add(trim);
    if (typeof document !== "undefined") model.decorate(T, trim);
    for (const p of parts.filter((p) => p.outline)) {
      const m = new T.Mesh(
        model.wedge(T, p),
        new T.MeshStandardMaterial({ color: p.color }),
      );
      m.position.set(...p.pos);
      m.name = p.label;
      trim.add(m);
      if (p.joint !== "base")
        batches.push((q) => {
          const [x, y, z] = model.transform(p, q);
          m.position.set(x, y, z - q.lift);
          m.rotation.set(...model.orient(p, q), "ZYX");
        });
    }
  }
  // A shaft is one rigid object. Store the tread and hub coordinates once
  // in its local frame, so only three carrier transforms change per tick.

  const grouped = model === onyxModel;
  const rollers = grouped
    ? parts.filter((p) => p.joint.startsWith("roller"))
    : [];
  for (let k = 0; grouped && k < 3; k++) {
    const shaft = rollers.filter((p) => p.joint === "roller" + k),
      axis = shaft.find((p) => p.label === "Hex tube");
    const parent = new T.Group();
    root.add(parent);
    for (const round of [false, true]) {
      const list = shaft.filter((p) => (p.type === "round") === round);
      const geo = round
        ? new T.CylinderGeometry(0.5, 0.5, 1, 64).rotateX(Math.PI / 2)
        : new T.BoxGeometry();
      geo.setAttribute(
        "color",
        new T.BufferAttribute(
          new Float32Array(geo.attributes.position.count * 3).fill(1),
          3,
        ),
      );
      const mesh = new T.InstancedMesh(geo, skin, list.length);
      list.forEach((p, i) => {
        tmp.position
          .set(...p.pos)
          .sub(new T.Vector3(...axis.pos))
          .multiplyScalar(inch);
        tmp.scale.set(...p.size).multiplyScalar(inch);
        tmp.rotation.set(...p.angle, "ZYX");
        tmp.updateMatrix();
        mesh.setMatrixAt(i, tmp.matrix);
        mesh.setColorAt(i, new T.Color(p.color));
      });
      parent.add(mesh);
    }
    batches.push((q) => {
      const [x, y, z] = model.transform(axis, q);
      parent.position.set(x * inch, y * inch, (z - q.lift) * inch);
      parent.rotation.y = model.orient(axis, q)[1];
    });
  }
  for (const round of [false, true])
    for (const fixed of [true, false]) {
      const group = parts.filter(
        (p) =>
          !(grouped && p.joint.startsWith("roller")) &&
          !p.outline &&
          (p.type === "round") === round &&
          (p.joint === "base") === fixed,
      );
      const geo = round
        ? new T.CylinderGeometry(0.5, 0.5, 1, 64).rotateX(Math.PI / 2)
        : new T.BoxGeometry();
      geo.setAttribute(
        "color",
        new T.BufferAttribute(
          new Float32Array(geo.attributes.position.count * 3).fill(1),
          3,
        ),
      );
      const mesh = new T.InstancedMesh(geo, skin, group.length);
      mesh.frustumCulled = false;
      root.add(mesh);
      group.forEach((p, i) =>
        mesh.setColorAt(
          i,
          new T.Color(
            ["#d72d49", "#b32038"].includes(p.color) ? colors[b.team] : p.color,
          ),
        ),
      );
      let last;
      const draw = (q) => {
        // Roller spin alone never changes the carriage or the frame.
        const state = [
          q.a,
          q.sx,
          q.h,
          q.gap,
          q.drop,
          q.hook,
          q.tilt,
          q.lean,
          q.reach,
          q.deploy,
          q.elbow,
          q.shoulder,
          q.belt,
          q.pitch,
        ].join(",");
        if (grouped && state === last) return;
        last = state;
        for (const [i, p] of group.entries()) {
          const [x, y, z] = model.transform(p, q);
          tmp.position.set(x * inch, y * inch, (z - q.lift) * inch);
          tmp.rotation.set(...model.orient(p, q), "ZYX");
          tmp.scale.set(...model.size(p, q)).multiplyScalar(inch);
          tmp.updateMatrix();
          mesh.setMatrixAt(i, tmp.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
      };
      draw(rest);
      if (!fixed) batches.push(draw);
    }
  let key;
  root.tick = (bot) => {
    const phase = bot.job
      ? bot.job.mode + bot.job.t
      : bot.end +
        ":" +
        bot.roll +
        ":" +
        bot.rollerDown +
        ":" +
        bot.deploy +
        ":" +
        bot.load +
        ":" +
        !!bot.gem;
    if (key === phase && !bot.exitPose) return;
    key = phase;
    const q = (root.pose = pose(bot));
    root.position.z = q.lift * inch;
    for (const update of batches) update(q);
  };
  root.tick(b);
  return root;
}
export function hand(view, node, b) {
  if (!b.load && !b.gem) return;
  const q = node.mesh.pose || pose(b);
  let x = q.x,
    z = q.z;
  if (b.job?.mode === "intake") {
    const v = new T.Vector3(...q.ring)
      .multiplyScalar(inch)
      .applyQuaternion(node.body.quaternion)
      .add(node.body.position);
    return view.item("crystal", b.color, v.x, v.y, v.z, 1, b.a, 0, q.angle);
  }
  if (b.job?.mode === "slot") x += q.belt;
  if (b.gem && q.cone) {
    x = q.cone[0];
    z = q.cone[2];
  }
  const v = new T.Vector3(x * inch, 0, (z + q.lift) * inch)
    .applyQuaternion(node.body.quaternion)
    .add(node.body.position);
  view.item(
    b.gem ? "gemstone" : "crystal",
    b.gem ? b.team : b.color,
    v.x,
    v.y,
    v.z,
    1,
    b.a,
    0,
    b.gem ? (choose(b) === onyx ? 0 : q.pitch) : q.angle || 0,
  );
}
export function caveItems(view, m) {
  for (const g of m.goals)
    for (const [i, p] of g.stack.entries()) {
      const z = g.z + 0.0254 + i * 0.0508;
      const fall = Math.max(
        0,
        (g.level === 2 ? 1.04521 : 0.71501) - z - 4.905 * (m.t - p.time) ** 2,
      );
      view.item("crystal", p.color, g.x, g.y, z + fall);
    }
  m.gems.forEach((state, t) => {
    if (state === "cave") view.item("gemstone", t, t ? -4.13 : 4.128, 0, 0.816);
    if (state === "jewelry" || state === "practice")
      view.item("gemstone", t, 0, 0, 0.052);
  });
}
export function crystalShape() {
  // The supplied field CAD uses a 4.5 inch pitch radius and 1 inch tube section.
  return new T.TorusGeometry(0.1143, 0.0254, 12, 48);
}
