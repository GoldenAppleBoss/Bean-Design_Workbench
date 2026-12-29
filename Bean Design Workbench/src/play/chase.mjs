// Static collision volume built from the same world-space triangles we draw.
// Conservative cells retain even thin tubes, fences and imported structures.
import { Box3, Triangle, Vector3 } from "three";
const { abs, min, max, sin, cos, ceil, floor, hypot } = Math;
const cell = 0.09,
  NX = 300,
  NY = 174,
  layer = NX * NY,
  NZ = 60;
const index = (x, y, z) =>
  floor(x / cell) +
  NX / 2 +
  (floor(y / cell) + NY / 2) * NX +
  floor(z / cell) * layer;
const size = new Vector3(cell, cell, cell);
export function fieldVolume(root) {
  const mask = new Uint8Array(layer * NZ),
    box = new Box3(),
    tri = new Triangle(),
    mid = new Vector3();
  const { a, b, c } = tri;
  root.updateMatrixWorld(true);
  root.traverse((child) => {
    if (!child.isMesh || !child.visible || child.userData.mobile) return;
    const g = child.geometry,
      p = g.attributes.position,
      idx = g.index?.array,
      w = child.matrixWorld;
    for (let k = 0; k < (idx?.length || p.count); k += 3) {
      a.fromBufferAttribute(p, idx ? idx[k] : k).applyMatrix4(w);
      b.fromBufferAttribute(p, idx ? idx[k + 1] : k + 1).applyMatrix4(w);
      c.fromBufferAttribute(p, idx ? idx[k + 2] : k + 2).applyMatrix4(w);
      if (max(a.z, b.z, c.z) < 0.065) continue;
      const x0 = max(-149, floor(min(a.x, b.x, c.x) / cell)),
        x1 = min(148, floor(max(a.x, b.x, c.x) / cell));
      const y0 = max(-86, floor(min(a.y, b.y, c.y) / cell)),
        y1 = min(85, floor(max(a.y, b.y, c.y) / cell));
      const z0 = max(1, floor(min(a.z, b.z, c.z) / cell)),
        z1 = min(58, floor(max(a.z, b.z, c.z) / cell));
      for (let z = z0; z <= z1; z++)
        for (let y = y0; y <= y1; y++)
          for (let x = x0; x <= x1; x++) {
            const i = x + 150 + (y + 87) * NX + z * layer;
            if (mask[i] === 3) continue;
            if (
              (x0 !== x1 || y0 !== y1 || z0 !== z1) &&
              !box
                .setFromCenterAndSize(
                  mid.set((x + 0.5) * cell, (y + 0.5) * cell, (z + 0.5) * cell),
                  size,
                )
                .intersectsTriangle(tri)
            )
              continue;
            // One extra cell protects the near plane, including the corners at wide aspect.
            for (let u = i - layer; u <= i + layer; u += layer)
              for (let v = u - NX; v <= u + NX; v += NX) {
                mask[v - 1] |= 1;
                mask[v] |= 1;
                mask[v + 1] |= 1;
              }
            mask[i] = 3;
          }
    }
  });
  return mask;
}
const prior = new Vector3(),
  ray = new Vector3(),
  candidate = new Vector3(),
  from = new Vector3(),
  goal = new Vector3(),
  delta = new Vector3();
const blocked = (mask, x, y, z) =>
  z < 0.13 ||
  !!(mask && abs(x) < 13.4 && abs(y) < 7.7 && z < 5.3 && mask[index(x, y, z)]);
export function clearance(mask, p, dir, d, bots = null, ignore = null) {
  let n = ceil(d / 0.042),
    step = d / max(1, n);
  for (let k = 1; k <= n; k++) {
    const t = k * step,
      x = p.x + dir.x * t,
      y = p.y + dir.y * t,
      z = p.z + dir.z * t;
    let hit = blocked(mask, x, y, z);
    if (!hit && bots)
      for (const b of bots) {
        if (b === ignore || z > b.top + (b.hang?.up || 0) + 0.16) continue;
        if ((x - b.x) ** 2 + (y - b.y) ** 2 < (hypot(b.hx, b.hy) + 0.06) ** 2) {
          hit = true;
          break;
        }
      }
    if (hit) return max(0, t - step - 0.045);
  }
  return d;
}
// Stay behind the selected chassis. Raise the boom before shortening it. R3
// changes the driving frame independently of obstruction handling.
export function follow(
  camera,
  focus,
  mask,
  bots,
  b,
  h,
  pitch,
  radius,
  snap,
  inspect = false,
  dt = 1 / 60,
  steady = false,
) {
  const eye = camera.position;
  // Move the base by the robot's exact displacement. Only smooth arm
  // length and direction. Sweep the combined move, including that base.
  const base = (camera.userData.lastAnchor ??= new Vector3());
  if (steady && !snap) candidate.copy(eye).add(focus).sub(base);
  else candidate.copy(eye);
  base.copy(focus);
  let quality = -1e4;
  const last = camera.userData.armOffset ?? 0;
  let chosen = 0;
  const ux = sin(h),
    uy = -cos(h);
  from.copy(focus);
  // Under the trench the centre line can be inside a beam. Probe from below
  // it and permit real foreground occlusion if a clear sightline is impossible.
  if (blocked(mask, from.x, from.y, from.z)) from.z = 0.31;
  for (const offset of [
    0, 0.095, 0.19, 0.285, 0.38, 0.475, 0.57, 0.68, 0.79, 0.9, 1.03,
  ]) {
    const a = min(max(pitch, 1.355), max(0.08, pitch + offset));
    ray.set(ux * cos(a), uy * cos(a), sin(a));
    let length = clearance(mask, from, ray, radius, bots, b);
    const score =
      length -
      abs(offset) * radius * 0.64 -
      (snap ? 0 : abs(last - offset) * 0.28);
    if (score > quality) {
      quality = score;
      chosen = offset;
      goal.copy(from).addScaledVector(ray, length);
    }
    if (length >= radius - 0.001) break;
  }
  camera.userData.armOffset = chosen;
  if (goal.distanceTo(from) < min(radius * 0.68, inspect ? 1.24 : 1.81)) {
    // A roof directly over the robot can obstruct every boom angle. Keep
    // the camera outside, above the roof, without hiding any field mesh.
    goal
      .copy(from)
      .addScaledVector(ray.set(ux * 0.37, uy * 0.37, 0.929), max(1.8, radius));
    for (let i = 0; i < 64 && blocked(mask, goal.x, goal.y, goal.z); i++)
      goal.z += 0.093;
  }
  if (snap) {
    eye.copy(goal);
    return;
  }
  // Sweep the actual camera between frames as well as the sightline. Do not
  // teleport through a wall on fast turns or when the camera changes height.
  const retract = eye.distanceTo(from) > goal.distanceTo(from) + 0.16;
  const amount = 1 - Math.exp(-dt * (retract ? 32 : inspect ? 21 : 19));
  candidate.lerp(goal, amount);
  let d = delta.subVectors(candidate, eye).length();
  if (d < 0.00001) return;
  delta.normalize();
  prior.copy(eye);
  const travel = clearance(mask, eye, delta, d);
  eye.addScaledVector(delta, travel);
  if (travel >= d) return;
  // Slide along a face and rise over the top if lateral travel is blocked.
  let gain = 0;
  for (const key of ["z", "x", "y"]) {
    const step = candidate[key] - eye[key];
    if (abs(step) < 0.0001) continue;
    ray.set(0, 0, 0);
    ray[key] = Math.sign(step);
    let l = clearance(mask, eye, ray, abs(step));
    eye[key] += l * ray[key];
    gain += l;
  }
  const lift = min(0.31, 7.2 * dt);
  if (gain < 0.025 && eye.z < 4.3)
    eye.z += clearance(mask, eye, ray.set(0, 0, 1), lift);
  // A slide around a corner must also be clear along the final chord.
  const chord = delta.subVectors(eye, prior).length();
  if (
    chord > 0.00001 &&
    clearance(mask, prior, delta.normalize(), chord) < chord
  ) {
    eye.copy(prior);
    eye.z += clearance(mask, eye, ray.set(0, 0, 1), lift);
  }
}
