// Match geometry is indexed and clustered from the same drawing reconstruction
// as the review viewer. The transforms are in CAD inches until the root.
import * as T from "three";
import { lightningPose } from "./teams.mjs";
const inch = 0.0254,
  rad = Math.PI / 180,
  cache = new Map();
async function build(team, bin, colors) {
  const groups = JSON.parse(
    new TextDecoder().decode(await bin("lightning/match")),
  );
  return groups.map(([parent, spin, parts]) => {
    const position = [],
      color = [],
      index = [];
    for (const [dye, p, tri] of parts) {
      const offset = position.length / 3,
        c = new T.Color(dye === "team" ? colors[team] : dye);
      for (let i = 0; i < p.length; i += 3) {
        position.push(p[i] / 500, p[i + 1] / 500, p[i + 2] / 500);
        color.push(c.r, c.g, c.b);
      }
      for (const i of tri) index.push(i + offset);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
    g.setIndex(index);
    return { parent, spin, g };
  });
}
export async function lightning(b, updates, bin, skin, colors) {
  if (!cache.has(b.team)) cache.set(b.team, build(b.team, bin, colors));
  const parts = await cache.get(b.team);
  const root = new T.Group(),
    groups = { frame: root };
  root.rotation.z = Math.PI;
  root.scale.setScalar(inch);
  root.position.z = 0.6875 * inch;
  function mount(name, x, y, z) {
    const pivot = new T.Group(),
      base = new T.Group();
    pivot.name = "Lightning " + name;
    root.add(pivot);
    pivot.position.set(x, y, z);
    base.position.set(-x, -y, -z);
    pivot.add(base);
    groups[name] = base;
    return pivot;
  }
  const stage = mount("stage", 0, 0, 0),
    carriage = mount("carriage", 0, 0, 0);
  const arm = mount("arm", -6.56, 0, 24.0785),
    intake = mount("intake", 14.00565, 0, 11.55796);
  const climber = mount("climber_arm", 0, -12.740332, 19.082134);
  for (const { parent, spin, g } of parts) {
    const part = new T.Mesh(g, skin);
    if (!spin) {
      groups[parent].add(part);
      continue;
    }
    const [c, n, k, key] = spin,
      axis = new T.Vector3(...n).normalize(),
      pivot = new T.Group();
    pivot.name = "Lightning shaft " + key;
    groups[parent].add(pivot);
    pivot.position.set(...c);
    pivot.add(part);
    part.position.copy(pivot.position).negate();
    updates.push((q) =>
      pivot.quaternion.setFromAxisAngle(
        axis,
        k *
          (key === "in" ? q.roller : key === "gr" ? q.gripSpin : q.belt || 0) ||
          0,
      ),
    );
  }
  updates.push((q) => {
    const { lift, angle } = lightningPose(q);
    stage.position.z = Math.max(0, lift - 20.5);
    carriage.position.z = lift;
    arm.position.z = 24.0785 + lift;
    arm.rotation.y = angle;
    // The blue pickup stays pitched out over the bumper during the
    // side pull (Ontario Technology Q97). Keep it clear of the carpet.
    const intakeOut = q.deploy || 0;
    intake.rotation.y =
      -112 *
      rad *
      (1 - (intakeOut + (0.61 - intakeOut) * (q.hang?.reach || 0)));
    climber.rotation.x = q.hang?.climber ?? 2 * rad;
  });
  return root;
}
