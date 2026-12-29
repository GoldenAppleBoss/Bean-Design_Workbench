import * as T from "three";
const round = new T.CylinderGeometry(0.5, 0.5, 1, 72);
const shapes = {
  roller: round,
  wheel: round.clone().rotateZ(Math.PI / 2),
  post: round.clone().rotateX(Math.PI / 2),
};
export function solid(kind, sz, tri, fallback) {
  if (!tri) return shapes[kind] || fallback;
  const profile = new T.BufferGeometry();
  profile.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      tri[0].flatMap((pt) => pt.map((v, i) => v / sz[i])),
      3,
    ),
  );
  profile.setIndex(tri[1].flat());
  profile.userData.profile = true;
  return profile;
}
// A stripe on the original cylindrical surface is a rotation witness, not
// an added shaft, bearing or second set of wheels.
export function turnPart(wheel, steps, spin, r, origin, angle) {
  const c = wheel.geometry.attributes.color,
    v = wheel.geometry.attributes.position;
  for (let i = 0; i < v.count; i += 3) {
    const x = v.getX(i) + v.getX(i + 1) + v.getX(i + 2),
      z = v.getZ(i) + v.getZ(i + 1) + v.getZ(i + 2);
    if (x > 2.05 * r && Math.abs(z) < 0.13 * x)
      for (let j = i; j < i + 3; j++)
        c.setXYZ(
          j,
          Math.min(1, c.getX(j) * 1.35 + 0.05),
          Math.min(1, c.getY(j) * 1.35 + 0.05),
          Math.min(1, c.getZ(j) * 1.35 + 0.05),
        );
  }
  wheel.position.copy(origin);
  wheel.rotation.set(...angle, "ZYX");
  const rest = wheel.quaternion.clone(),
    axis = new T.Vector3(0, 1, 0),
    q = new T.Quaternion();
  steps.push((b) => {
    wheel.quaternion.copy(rest);
    if (spin === "wheel") {
      const u =
          b.vx * Math.cos(b.a) + b.vy * Math.sin(b.a) - b.omega * origin.y,
        v = b.vy * Math.cos(b.a) - b.vx * Math.sin(b.a) + b.omega * origin.x;
      if (Math.hypot(u, v) > 0.075) wheel.rotateZ(Math.atan2(v, u));
    }
    const rot =
      spin === "wheel"
        ? b.meters / r
        : spin === "lower"
          ? -b.rotor
          : spin === "upper"
            ? b.rotor
            : spin === "pinion"
              ? (b.rotor * 60) / 36
              : spin === "pickup"
                ? b.roller
                : -b.belt;
    wheel.quaternion.multiply(q.setFromAxisAngle(axis, rot || 0));
  });
}
// Nine load-bearing rows with their attached lacing. The independent wall
// drives the longitudinal spacing. The side returns stay pinned below the
// slide, while the roof gives locally under load.
export function webbing(root, steps) {
  const first = 0.042164,
    half = 0.354838,
    z = 0.55499,
    bottom = 0.313182;
  const nodes = [],
    mat = new T.MeshBasicMaterial({ color: 0x305465, side: T.DoubleSide });
  const group = new T.Group();
  group.name = "Hopper webbing";
  root.add(group);
  for (let j = 0; j < 9; j++) {
    const segments = [];
    const line = (x, y, h, X, Y, H, width = 0.00088) =>
      segments.push([x, y, h, X, Y, H, width]);
    const lo = Math.max(0, 2 * j - 1),
      hi = Math.min(16, 2 * j + 1);
    for (let k = lo; k < hi; k++) {
      for (let s = 0; s <= 12; s++)
        line(k, s, 0, k + 1, s, 0, s % 12 ? 0.00083 : 0.00167);
      for (const y of [0, 12])
        for (let i = 1; i <= 5; i++)
          line(k, y, i, k + 1, y, i, i === 5 ? 0.00148 : 0.00084);
    }
    for (let k = lo; k <= hi; k++) {
      if (k === hi && j < 8) continue;
      for (let s = 0; s < 12; s++)
        line(k, s, 0, k, s + 1, 0, k % 2 ? 0.0008 : 0.001016);
      for (const y of [0, 12]) line(k, y, 0, k, y, 5);
    }
    if (j === 0 || j === 8) {
      const k = j * 2;
      for (let i = 0; i <= 12; i++) line(k, i, 0, k, i, 0.2);
      line(k, 0, 0.2, k, 12, 0.2, 0.00235);
    }
    const g = new T.BufferGeometry(),
      p = new T.BufferAttribute(new Float32Array(segments.length * 12), 3);
    g.setAttribute("position", p);
    g.setIndex(
      segments.flatMap((_, i) => {
        const a = i * 4;
        return [a, a + 1, a + 2, a + 2, a + 1, a + 3];
      }),
    );
    const mesh = new T.Mesh(g, mat);
    mesh.frustumCulled = false;
    mesh.name = "Net row " + (j + 1);
    group.add(mesh);
    nodes.push({ segments, p, g });
  }
  const roof = Array.from({ length: 17 }, () => new Float32Array(13)),
    a = new T.Vector3(),
    b = new T.Vector3(),
    n = new T.Vector3();
  steps.push((bot) => {
    const front = bot.hopper.front,
      dx = (front - first) / 16;
    const balls = bot.cargo.filter(
      (c) => c.ball?.z > z - 0.083 && !c.pick && !c.passing,
    );
    const cap = Math.max(z, bot.hopper.crown || z);
    for (let k = 0; k <= 16; k++)
      for (let s = 0; s <= 12; s++) {
        const x = first + dx * k,
          y = half * (s / 6 - 1);
        let h = z;
        for (const { ball } of balls) {
          const d = 0.00616 - (x - ball.x) ** 2 - (y - ball.y) ** 2;
          if (d > -0.043)
            h = Math.max(
              h,
              d > 0.0031
                ? ball.z + Math.sqrt(d)
                : ball.z + 0.111 - Math.sqrt(0.00616 - d),
            );
        }
        roof[k][s] = k && s && k < 16 && s < 12 ? Math.min(cap + 0.003, h) : z;
      }
    const at = (v, k, s, h) =>
      v.set(
        first + k * dx,
        half * (s / 6 - 1),
        h ? z - ((z - bottom) * h) / 5 : roof[k][s],
      );
    for (const { p, segments, g } of nodes) {
      let i = 0;
      for (const [k, s, h, K, S, H, w] of segments) {
        at(a, k, s, h);
        at(b, K, S, H);
        n.set(
          k === K ? w : 0,
          k !== K && h === 0 ? w : 0,
          k !== K && h ? w : 0,
        );
        for (const v of [a, b]) {
          p.setXYZ(i++, v.x - n.x, v.y - n.y, v.z - n.z);
          p.setXYZ(i++, v.x + n.x, v.y + n.y, v.z + n.z);
        }
      }
      p.needsUpdate = true;
      g.boundingSphere = null;
      g.computeBoundingBox();
    }
  });
}
