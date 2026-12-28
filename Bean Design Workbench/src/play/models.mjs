import "../crystal/stickers.js";
import "../sponsor-panels.js";
import "../sponsor-lowline.js";
import { gateParts } from "./summit-fire.mjs";
import { otherDetail } from "./other-detail.mjs";
import { reefDetail } from "./reef-detail.mjs";
import { fuelDetail } from "./fuel-detail.mjs";
import { solid, turnPart } from "./study-shapes.mjs";
import { dumperRig } from "./dumper-rig.mjs";
import { strata, crystalShape, onyxPreview } from "./cavern-view.mjs";
import { dyes } from "./cavern.mjs";
import { cover } from "./tension-net.mjs";
import { reefPiece } from "./reef-items.mjs";
import { beanRobot, beanField, football } from "./bio-model.mjs";
import { rackTilt, notePivot } from "./meco.mjs";
import { studyLift } from "./climbing.mjs";
import { splitCages, cageRig } from "./reef-cage-view.mjs";
import { rad, maxSlam, darwinFront, stageX, stageZ } from "./advantage.mjs";
import { lightning } from "./lightning.mjs";
import { grip } from "./teams.mjs";
import { hardware } from "./hardware.mjs";
import { lettering } from "./drums.mjs";
import { marking, studyRig } from "./team-rigs.mjs";
import * as T from "three";
import { panelHalf, panelRadius, mailbox } from "./mechanisms.mjs";
import { gunzipSync } from "three/addons/libs/fflate.module.js";
export const colors = [0xff394d, 0x328aff],
  steel = 0xaabcd0,
  dark = 0x142430,
  amber = 0xff9c37;
export const V = T.Vector3,
  pi = Math.PI;
export const skin = new T.MeshStandardMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  flatShading: true,
  metalness: 0.13,
  roughness: 0.68,
});
const cubes = new T.BoxGeometry(),
  cyl = new T.CylinderGeometry(0.5, 0.5, 1, 48).rotateX(pi / 2),
  sphere = new T.SphereGeometry(0.5, 32, 20);
export const chassis = (fn) => {
  const records = chassis.inspect ? [] : null;
  const pos = [],
    colors = [],
    v = new V(),
    color = new T.Color(),
    e = new T.Euler(),
    q = new T.Quaternion(),
    m = new T.Matrix4();
  function put(
    x,
    y,
    z,
    w,
    d,
    h,
    c,
    angle = 0,
    g = cubes,
    drawing = null,
    label = null,
  ) {
    if (records)
      records.push({
        start: pos.length,
        size: [w, d, h],
        label,
        drawing,
        profile: g.userData.profile,
        holes: g.userData.holes,
        center: [x, y, z],
        angle,
        axis:
          g === cyl
            ? 2
            : g === shapes.roller
              ? 1
              : g === shapes.wheel
                ? 0
                : null,
        box: g === cubes,
      });
    color.set(c);
    if (Array.isArray(angle)) e.set(...angle, "ZYX");
    else e.set(0, 0, angle, "ZYX");
    m.compose(new V(x, y, z), q.setFromEuler(e), new V(w, d, h));
    const a = g.attributes.position,
      i = g.index?.array;
    for (let j = 0; j < (i?.length || a.count); j++) {
      v.fromBufferAttribute(a, i ? i[j] : j).applyMatrix4(m);
      pos.push(v.x, v.y, v.z);
      colors.push(color.r, color.g, color.b);
    }
  }
  function bar(x, y, z, a, b, c, w, t, trace) {
    let v = new V(a - x, b - y, c - z),
      length = v.length();
    let e = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new V(0, 0, 1), v.normalize()),
      "ZYX",
    );
    put((x + a) / 2, (y + b) / 2, (z + c) / 2, w, w, length, t, [
      e.x,
      e.y,
      e.z,
    ]);
    if (records && trace?.belt)
      Object.assign(records.at(-1), { trace, label: "Belt span" });
  }
  fn(put, bar);
  const body = mesh(pos, colors);
  if (records) body.userData.records = records;
  return body;
};
function mesh(p, c) {
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
  return new T.Mesh(g, skin);
}
const cache = new Map();
async function bin(id) {
  if (!cache.has(id))
    cache.set(
      id,
      (async () => {
        const bio = /^biobean(?:\d+(?:\.\d+)?)?$/.test(id);
        const r = await fetch(
          id + ".bin",
          bio ? { cache: "no-cache" } : undefined,
        );
        if (!r.ok)
          throw Error("Missing model " + id + " (HTTP " + r.status + ")");
        const bytes = new Uint8Array(await r.arrayBuffer());
        // Some servers send Content-Encoding: gzip and the browser unwraps the file.
        if (bio && bytes[0] === 123) return bytes;
        if (bio && (bytes[0] !== 31 || bytes[1] !== 139))
          throw Error(id + ".bin did not contain a model");
        return gunzipSync(bytes);
      })().catch((error) => {
        cache.delete(id);
        throw error;
      }),
    );
  return cache.get(id);
}
export async function cad(id, team) {
  if (id === "beforecore" || id === "crystal") return beanField(bin, skin, id);
  const data = await bin(id),
    field = team === undefined;
  const a = new Int16Array(data.buffer, data.byteOffset, data.length / 2),
    n = a.length / 12;
  let p = new Float32Array(n * 9),
    c = new Float32Array(n * 9),
    col = new T.Color();
  for (let i = 0, j = 0; i < n * 12; i += 12) {
    let r = a[i + 9],
      g = a[i + 10],
      b = a[i + 11];
    if (
      id === "kit26" &&
      r === 234 &&
      g === 234 &&
      b === 234 &&
      a[i + 2] < 190 &&
      Math.max(Math.abs(a[i]), Math.abs(a[i + 1])) >= 415
    )
      col.set(colors[team]);
    else if (
      !field &&
      a[i + 2] < 220 &&
      a[i + 2] > 12 &&
      ((r > 110 && g < 85 && b < 90) || (b > 105 && r < 80 && g < 127))
    )
      col.set(colors[team]);
    else col.setRGB(r / 255, g / 255, b / 255, T.SRGBColorSpace);
    for (let k = 0; k < 9; k += 3) {
      p[j] = a[i + k] / 1000;
      p[j + 1] = a[i + k + 1] / 1000;
      p[j + 2] = a[i + k + 2] / 1000;
      c[j++] = col.r;
      c[j++] = col.g;
      c[j++] = col.b;
    }
  }
  const body = mesh(p, c);
  return id === "reef" ? splitCages(body) : body;
}
const radial = [],
  shapes = {
    box: cubes,
    post: cyl,
    roller: cyl.clone().rotateX(-pi / 2),
    wheel: cyl.clone().rotateY(pi / 2),
  };
// Each rigid group shares one pivot. Recover the pivot from CAD's stowed and
// deployed transforms so the arm rotates on a circle instead of scaling in place.
const asV = (q) => new V(...q);
function hinge(pos, closed, theta) {
  const c = Math.cos(theta),
    s = Math.sin(theta),
    d = 2 * (1 - c);
  const dx = closed[0] - c * pos[0] - s * pos[2],
    dz = closed[2] + s * pos[0] - c * pos[2];
  return new V(((1 - c) * dx + s * dz) / d, 0, ((1 - c) * dz - s * dx) / d);
}
function weave(root, updates, rim = 0.55499, smoke = false) {
  const rows = 22,
    cols = 24,
    geometry = new T.BufferGeometry(),
    vertices = new T.BufferAttribute(
      new Float32Array((rows + 1) * (cols + 1) * 3),
      3,
    ),
    indices = [];
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= cols; j++) {
      const k = i * (cols + 1) + j;
      if (i) indices.push(k, k - cols - 1);
      if (j) indices.push(k, k - 1);
    }
  geometry.setAttribute("position", vertices);
  geometry.setIndex(indices);
  const web = new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({
      color: smoke ? 0x101921 : 0x58717d,
      transparent: true,
      opacity: smoke ? 0.84 : 0.56,
    }),
  );
  web.frustumCulled = false;
  root.add(web);
  updates.push((b) => {
    const h = b.hopper;
    if (!h) return;
    let front = h.front;
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= cols; j++) {
        let u = i / rows,
          v = j / cols,
          x = 0.042164 + u * (front - 0.042164),
          y = (v - 0.5) * 0.704;
        let shape = Math.min(
          1,
          Math.pow(4 * u * (1 - u), 0.41) * 1.35,
          Math.pow(4 * v * (1 - v), 0.41) * 1.38,
        );
        let z = rim + (Math.max(rim, h.crown) - rim) * shape;
        // Local bumps under the flexible crown follow the uppermost spheres.
        if (h.crown > 0.559)
          for (const c of b.cargo) {
            let a = c.ball;
            if (!a || a.z < z - 0.079) continue;
            let d = 0.00578 - (x - a.x) ** 2 - (y - a.y) ** 2;
            if (d > 0) z = Math.max(z, a.z + Math.sqrt(d));
          }
        vertices.setXYZ(i * (cols + 1) + j, x, y, z);
      }
    vertices.needsUpdate = true;
  });
}
function shaft(
  parent,
  updates,
  x,
  y,
  z,
  r,
  width,
  kind,
  colour,
  driver = false,
) {
  const wheel = chassis((put) => {
    put(0, 0, 0, r * 2, width, r * 2, colour, 0, shapes.roller);
    // Split tread and witness marks on the rim, end plate and keyed shaft.
    put(0, 0, r * 0.983, r * 0.47, width * 0.98, 0.0035, 0xf9efd2);
    put(0, 0, -r * 0.983, r * 0.36, width * 0.98, 0.0035, 0x152433);
    for (let s of [-1, 1]) {
      const t = s * (width * 0.5 + 0.0016);
      put(0, t, 0, r * 1.64, 0.003, r * 1.64, 0x324551, 0, shapes.roller);
      put(r * 0.28, t + s * 0.002, 0, r * 1.13, 0.003, r * 0.26, 0xffc85b);
      if (kind !== "wheel" && width > 0.11) {
        for (let j = 0; j < 8; j++) {
          const a = (j * pi) / 4;
          put(
            0.67 * r * Math.sin(a),
            t + s * 0.002,
            0.67 * r * Math.cos(a),
            0.006,
            0.006,
            0.006,
            steel,
            0,
            shapes.roller,
          );
        }
      }
      put(
        0,
        t + s * 0.0039,
        0,
        r * 0.46,
        0.006,
        r * 0.46,
        0xc2d4e2,
        0,
        shapes.roller,
      );
    }
  });
  wheel.position.set(x, y, z);
  wheel.name = typeof kind === "function" ? "Powered roller" : kind;
  parent.add(wheel);
  if (driver) {
    const base = chassis((put) => {
      put(
        x,
        y + width * 0.5 + 0.049,
        z,
        0.056,
        0.072,
        0.056,
        0x101f2b,
        0,
        shapes.roller,
      );
      for (let k = 0; k < 4; k++)
        put(
          x,
          y + width * 0.5 + 0.027 + k * 0.014,
          z,
          0.058,
          0.004,
          0.058,
          0x556977,
          0,
          shapes.roller,
        );
    });
    parent.add(base);
  }
  if (kind === "wheel") {
    wheel.userData.frame = true;
    updates.push((b) => {
      const pod = b.pods?.[(x > 0 ? 2 : 0) + (y > 0 ? 1 : 0)];
      if (pod) {
        wheel.rotation.set(0, (pod.roll * 0.0508) / r, pod.angle ?? 0, "ZYX");
        return;
      }
      const u = b.vx * Math.cos(b.a) + b.vy * Math.sin(b.a) - b.omega * y;
      const v = b.vy * Math.cos(b.a) - b.vx * Math.sin(b.a) + b.omega * x;
      if (Math.hypot(u, v) > 0.075) wheel.rotation.z = Math.atan2(v, u);
      wheel.rotation.y = b.meters / r;
    });
  } else if (typeof kind === "function")
    updates.push((b) => (wheel.rotation.y = kind(b)));
  else
    updates.push(
      (b) =>
        (wheel.rotation.y =
          kind === "gripTop"
            ? b.rotor + b.belt
            : kind === "gripBottom"
              ? -b.rotor - b.belt
              : kind === "lower"
                ? -b.rotor
                : kind === "pinion"
                  ? (b.rotor * 60) / 36
                  : kind === "upper"
                    ? b.rotor
                    : kind === "pickup"
                      ? b.roller
                      : -b.belt),
    );
  return wheel;
}
function studyMesh(b, parts, steps, profiles = {}) {
  const groups = new Map(),
    root = new T.Group(),
    bases = [],
    frame = [];
  const tint = colors[b.team];
  for (const [
    shape,
    size,
    xyz,
    angles,
    c,
    bumper,
    motion,
    stowed,
    delta,
    spin,
    id,
    climb,
  ] of parts) {
    if (motion === "net") continue;
    const pos = xyz.map((n) => n * 0.001),
      dims = size.map((n) => n * 0.001),
      angle = angles.map((x) => (x * pi) / 180);
    let parent = root,
      offset = new V();
    const gate = b.m.id === "summit" && gateParts[id];
    if (gate) {
      const [lane, type, stroke, pinion] = gate,
        arm = new T.Group();
      arm.name =
        (lane ? "Left" : "Right") +
        (type === "in" ? " inlet" : " discharge") +
        (pinion ? " pinion" : " gate");
      arm.position.fromArray(pos);
      offset.copy(arm.position);
      root.add(arm);
      parent = arm;
      groups.set("gate" + id, { arm });
      steps.push((q) => {
        const f = type === "in" ? q.inletGate || 0 : q.gates?.[lane] || 0;
        if (pinion)
          arm.rotation.y = (((type === "out" ? 1 : -1) * stroke) / 0.455) * f;
        else arm.position.z = pos[2] - 0.0254 * stroke * f;
      });
    } else if (climb) {
      const {
        stage,
        hinge: shoe,
        face = 0,
        jaw = 0,
        line,
        tape,
        spool,
        screw,
      } = climb;
      const summit = (b.m.mechanism || b.m.id) === "summit";
      const group =
        line || tape || spool || screw
          ? "reel" + id
          : "tower" + JSON.stringify(climb);
      if (!groups.has(group)) {
        const arm = new T.Group(),
          origin = shoe
            ? new V(shoe[0] * 0.0254, 0, shoe[1] * 0.0254)
            : line || tape || spool || screw
              ? asV(pos)
              : new V();
        arm.position.copy(origin);
        root.add(arm);
        groups.set(group, { arm, origin });
        steps.push((bot) => {
          const q = bot.hang;
          arm.position.copy(origin);
          arm.rotation.set(0, 0, 0);
          arm.scale.z = 1;
          if (!q) return;
          const payout = q.reach - q.up;
          arm.position.z += (payout * stage) / (summit ? 7 : 3);
          if (line || tape) {
            arm.scale.z = 1 + payout / dims[2];
            arm.position.z += payout / 2;
          }
          if (shoe) arm.rotation.y = (face * q.unfold * pi) / 2;
          if (face) arm.position.x += q.jaw * face;
          if (jaw) arm.position.y -= 0.0254 * q.close * jaw;
          if (spool) arm.rotation.y = payout / 0.01397;
          if (screw) arm.rotation.x = (2 * pi * q.jaw) / 0.001;
        });
      }
      parent = groups.get(group).arm;
      offset.copy(groups.get(group).origin);
    } else if (motion === "pivot") {
      const theta = (delta * pi) / 180,
        point = hinge(pos, stowed, theta);
      const group =
        "arm" + delta + " " + point.x.toFixed(3) + " " + point.z.toFixed(3);
      if (!groups.has(group)) {
        let arm = new T.Group();
        arm.position.copy(point);
        root.add(arm);
        groups.set(group, { arm, rows: [] });
        steps.push(
          (bot) =>
            (arm.rotation.y = bot.hopper
              ? -bot.hopper.angle - (bot.skid || 0) / 0.389
              : theta * (1 - bot.deploy)),
        );
      }
      parent = groups.get(group).arm;
      offset.copy(parent.position);
    }
    let local = asV(pos).sub(offset);
    const [label, role, opacity, tri, beltPath] = profiles[id] || [
      id,
      "",
      1,
      null,
    ];
    const geo = solid(shape, size, tri, shapes[shape]),
      paint = bumper && (!chassis.inspect || !b.dumper) ? tint : c;
    const group =
      {
        intake: "Intake",
        transfer: "Transfer",
        score: "Shooter",
        frame: "Frame",
        drive: "Drive modules",
        bumper: "Bumpers",
      }[role] || role;
    if (motion === "pivot") parent.name = "Intake pivot";
    if (climb) parent.name = "Climber";
    if (spin || opacity < 1) {
      const body = chassis((put) =>
        put(0, 0, 0, ...dims, paint, 0, geo, null, label),
      );
      body.name = spin || label;
      if (spin) turnPart(body, steps, spin, dims[0] / 2, local, angle);
      else {
        body.position.copy(local);
        body.rotation.set(...angle, "ZYX");
        body.material = skin.clone();
        Object.assign(body.material, {
          transparent: true,
          depthWrite: false,
          opacity,
          forceSinglePass: true,
        });
      }
      if (body.userData.records)
        Object.assign(body.userData.records[0], {
          studyId: id,
          assembly: group || spin,
        });
      if (spin === "wheel") body.userData.frame = true;
      parent.add(body);
    } else {
      const row = [...local.toArray(), ...dims, paint, angle, geo, null, label];
      row.assembly = group;
      row.id = id;
      row.beltPath = beltPath;
      if (parent === root) (bumper || pos[2] < 0.168 ? frame : bases).push(row);
      else {
        parent.userData.rows ??= [];
        parent.userData.rows.push(row);
      }
    }
  }
  const make = (rows) => {
    const body = chassis((put) => {
      for (let row of rows) put(...row);
    });
    body.userData.records?.forEach((r, i) =>
      Object.assign(r, {
        assembly: rows[i].assembly,
        studyId: rows[i].id,
        beltPath: rows[i].beltPath,
      }),
    );
    return body;
  };
  if (b.m.id === "summit" && !chassis.inspect)
    for (const p of globalThis.BeanLowlineMatchPanels || [])
      globalThis.BeanPanels.install(T, root, p, 0.001);
  const chassisFrame = make(frame);
  chassisFrame.userData.frame = true;
  root.add(make(bases), chassisFrame);
  for (let { arm } of groups.values())
    if (arm.userData.rows) {
      arm.add(make(arm.userData.rows));
      delete arm.userData.rows;
    }
  return root;
}
function accessory(b, root, steps) {
  if (b.m.type === "panel") return;
  const rf = b.m.game === "reef",
    hh = b.m.game === "heist",
    swing = new T.Group();
  if (b.m.id === "kit26" || b.m.id === "kit25") {
    root.add(
      chassis((put, bar) => {
        for (const s of [-1, 1]) {
          if (rf) {
            // The decimated station chute retains its fasteners. Bridge them
            // with the missing edge rails along the measured bolt centres.
            bar(
              -0.359,
              s * 0.224,
              0.665,
              -0.152,
              s * 0.232,
              0.864,
              0.012,
              steel,
            );
            bar(
              -0.152,
              s * 0.232,
              0.864,
              0.246,
              s * 0.232,
              0.716,
              0.014,
              steel,
            );
            bar(0.246, s * 0.232, 0.716, 0.317, s * 0.23, 0.665, 0.012, steel);
          }
          put(0, 0.416 * s, 0.11, 0.37, 0.007, 0.112, colors[b.team]);
          lettering(
            bar,
            "KITBOT",
            0,
            0.11,
            0.267,
            0.062,
            0xfffefa,
            0.422,
            s,
            0.012,
          );
        }
        const x = rf ? 0.496 : 0.416;
        for (const s of [-1, 1]) {
          put(x * s, 0, 0.11, 0.37, 0.007, 0.112, colors[b.team], pi / 2);
          const f = (...args) =>
            bar(
              s * args[0],
              s * args[1],
              args[2],
              s * args[3],
              s * args[4],
              args[5],
              args[6],
              args[7],
            );
          lettering(
            f,
            "KITBOT",
            0,
            0.11,
            0.267,
            0.062,
            0xfffefa,
            x + 0.006,
            0,
            0.012,
          );
        }
      }),
    );
  }
  swing.position.set(0.318, 0, rf ? 0.255 : 0.221);
  const drive = hardware(root, steps, { chassis, shapes, shaft, steel, dark });
  const frame = chassis((put, bar) => {
    for (let s of [-1, 1]) {
      if (!hh) {
        drive.truss(put, 0, s * 0.298, 0, 0.233, -0.114, 0.057, 0.013, dark);
        drive.hub(put, 0.233, s * 0.31, -0.114, 0.028, s, steel);
        drive.belt(bar, 0, s * 0.313, 0, 0.233, -0.114, 0.022);
        drive.motor(put, -0.033, s * 0.246, 0.018, s);
      }
      bar(0, s * 0.298, 0, 0.233, s * 0.298, -0.114, 0.038, steel);
      put(
        0,
        s * 0.298,
        0,
        0.084,
        0.036,
        0.084,
        colors[b.team],
        0,
        shapes.roller,
      );
    }
  });
  swing.add(frame);
  root.add(swing);
  shaft(swing, steps, 0.233, 0, -0.114, 0.048, 0.56, "pickup", 0x28b398, true);
  steps.push(
    (bot) =>
      (swing.rotation.y = -(1 - bot.deploy) * 2.19 - (bot.skid || 0) / 0.245),
  );
  if (rf) {
    const arm = drive.group(root);
    arm.name = "L1 roller tray";
    shaft(
      arm,
      steps,
      0.188,
      0,
      -0.102,
      0.038,
      0.41,
      "gripBottom",
      0x167968,
      true,
    );
    shaft(arm, steps, 0.295, 0, 0.094, 0.032, 0.41, "gripTop", 0x183343);
    drive.attach(arm, (put, bar) => {
      for (let k of [-1, 1]) {
        drive.truss(
          put,
          -0.07,
          k * 0.22,
          -0.067,
          0.291,
          0.094,
          0.053,
          0.012,
          steel,
        );
        drive.truss(
          put,
          -0.07,
          k * 0.22,
          -0.067,
          0.19,
          -0.102,
          0.044,
          0.012,
          steel,
        );
        drive.belt(bar, 0.188, k * 0.23, -0.102, 0.295, 0.094, 0.021);
        put(0.074, k * 0.22, -0.063, 0.324, 0.02, 0.028, dark, [0, 0.12, 0]);
      }
    });
    steps.push((bot) => (arm.position.z = grip(bot)[2]));
  } else if (!b.m.group.startsWith("Online")) {
    const pitch = hh ? pi / 4 : Math.atan2(0.179, 0.103);
    const head = drive.group(root, hh ? -0.225 : -0.21, 0, hh ? 0.425 : 0.412);
    if (b.turret) {
      head.name = "Turret";
      steps.push((q) => (head.rotation.z = q.turretYaw));
      drive.attach(root, (put) =>
        put(-0.21, 0, 0.305, 0.298, 0.298, 0.017, steel, 0, shapes.post),
      );
      drive.attach(head, (put, bar) => {
        put(0, 0, -0.087, 0.283, 0.283, 0.016, dark, 0, shapes.post);
        for (let k of [-1, 1]) {
          drive.truss(
            put,
            -0.074,
            k * 0.115,
            -0.09,
            0.128,
            0.073,
            0.052,
            0.014,
            colors[b.team],
          );
          drive.hub(put, 0.128, k * 0.127, 0.073, 0.031, k);
          bar(-0.128, k * 0.115, -0.073, 0.125, k * 0.115, 0.073, 0.024, dark);
        }
      });
    }
    for (let k of [-1, 1])
      shaft(
        head,
        steps,
        k * 0.146 * Math.sin(pitch),
        0,
        k * 0.146 * Math.cos(pitch),
        hh ? 0.062 : 0.0745,
        b.turret ? 0.213 : 0.456,
        k > 0 ? "upper" : "lower",
        0x344755,
      );
  } else {
    let kit = b.m.id === "kit26";
    if (kit) {
      shaft(root, steps, 0.216, 0, 0.189, 0.032, 0.512, "feed", 0x222529, true);
      drive.attach(root, (put, bar) => {
        for (const k of [-1, 1]) {
          drive.truss(
            put,
            0.216,
            k * 0.268,
            0.189,
            0.133,
            0.427,
            0.051,
            0.009,
            steel,
          );
          drive.belt(bar, 0.216, k * 0.278, 0.189, 0.133, 0.427, 0.021);
          drive.hub(put, 0.133, k * 0.281, 0.427, 0.03, k);
        }
      });
    }
    shaft(
      root,
      steps,
      kit ? 0.133 : -0.261,
      0,
      kit ? 0.427 : 0.422,
      kit ? 0.051 : 0.047,
      0.508,
      "lower",
      0x364b5b,
    );
  }
}
import { chopshop } from "./chopshop.mjs";
export async function robot(b, local, crystalMatch = false) {
  if (!local && b.m.id === "strata")
    return onyxPreview(b, colors, chassis.inspect, crystalMatch);
  if (!local && b.m.id === "sounder")
    return strata(b, skin, colors, chassis.inspect);
  if (!local && b.m.id === "biobean")
    return beanRobot(b, bin, skin, colors, chassis.inspect);
  const updates = [],
    root = new T.Group();
  if (!local && !chassis.inspect && b.m.id === "op25") {
    root.add(await lightning(b, updates, bin, skin, colors));
  } else if (!local && b.m.id === "dumper")
    root.add(
      dumperRig(await bin("dumper-f3"), b, updates, {
        skin,
        colors,
        inspect: chassis.inspect,
      }),
    );
  else if (!local && b.chop)
    root.add(
      chopshop(b, updates, {
        chassis,
        shapes,
        shaft,
        weave,
        colors,
        steel,
        dark,
      }),
    );
  else if (!local && b.m.teamModel)
    root.add(
      b.m.teamModel.cad
        ? await advantageRig(b, updates)
        : studyRig(b, updates, {
            chassis,
            shapes,
            shaft,
            weave,
            colors,
            steel,
            dark,
          }),
    );
  else if (!local && b.m.group.startsWith("Filler") && b.m.game === "reef") {
    const type =
      b.m.id === "algae" ? "arm" : b.m.id === "coral" ? "funnel" : "tilt";
    const teamModel = {
      id: b.m.id,
      team: 0,
      year: 2025,
      style: type,
      tint: colors[b.team],
      stages: type === "arm" ? 3 : 2,
      width: 0.59,
    };
    root.add(
      studyRig({ ...b, m: { ...b.m, teamModel } }, updates, {
        chassis,
        shapes,
        shaft,
        weave,
        colors,
        steel,
        dark,
      }),
    );
  } else if (!local && b.m.group.startsWith("Filler") && b.m.game === "rebuilt")
    root.add(cycler(b, updates));
  else if (!local && ["manta", "darwin", "remy", "note"].includes(b.m.id))
    root.add(await advantageRig(b, updates));
  else if (!local && b.m.game === "heist" && b.m.group.startsWith("Filler"))
    otherDetail(root, b, updates, {
      chassis,
      shaft,
      shapes,
      colors,
      steel,
      dark,
      panelLift,
    });
  else if (!local && b.m.group.startsWith("BEAN")) {
    const parts = JSON.parse(new TextDecoder().decode(await bin("studies")))[
      b.m.id
    ];
    root.add(studyMesh(b, parts, updates));
  } else {
    root.add(
      local
        ? local.clone()
        : b.m.group.startsWith("Online")
          ? await cad(b.m.id, b.team)
          : filler(b),
    );
    if (!local) accessory(b, root, updates);
  }
  if (!local && b.m.game === "reef" && b.m.id !== "op25")
    reefDetail(root, b, updates, { chassis, shapes });
  if (b.m.game === "reef" && b.m.climb) {
    if (
      [
        "citrus25",
        "baja25",
        "bread25",
        "undertow",
        "daisy25",
        "vortex25",
      ].includes(b.m.id)
    )
      cageRig(root, b, updates, { chassis, shapes });
    else if (["coral", "algae", "flex"].includes(b.m.id))
      cageHooks(b, root, updates);
  } else if (!b.chop && b.m.climb && ((!studyLift(b) && !b.remy) || local))
    climbKit(b, root, updates);
  if (!local && b.m.game === "rebuilt" && !["op26", "dumper"].includes(b.m.id))
    fuelDetail(root, b, updates, { chassis, shapes });
  root.tick = (bot) => {
    for (const update of updates) update(bot);
  };
  root.tick(b);
  return root;
}
// Dual upright lift, open stack and telescoping knob gripper. Only the structural
// members are fixed. Lift, slide and wrist follow the panel's actual constraints.
function commander(b) {
  return chassis((put, bar) => {
    let t = colors[b.team],
      graphite = 0x263848;
    put(0, 0, 0.113, 0.876, 0.876, 0.144, t);
    put(0, 0, 0.19, 0.705, 0.695, 0.042, dark);
    for (let s of [-1, 1]) {
      let y = s * 0.344;
      put(0, y, 0.212, 0.72, 0.038, 0.04, steel);
      for (let k of [-1, 1]) {
        put(
          0.281 * k,
          y,
          0.12,
          0.115,
          0.037,
          0.115,
          0x111821,
          0,
          shapes.roller,
        );
        put(0.235 * k, y, 0.339, 0.033, 0.025, 0.231, graphite);
        put(0.235 * k, y, 0.451, 0.044, 0.029, 0.024, t);
      }
      for (let i = 0; i < 3; i++)
        put(0.019, y * 0.83, 0.235 + i * 0.092, 0.23, 0.089, 0.017, 0x47576a);
      put(-0.302, y, 0.786, 0.063, 0.056, 1.16, graphite);
      put(-0.266, y, 0.807, 0.029, 0.041, 1.098, steel);
      put(-0.333, y + s * 0.022, 0.821, 0.016, 0.014, 1.027, 0xf4c861);
      for (let z of [0.293, 1.307]) {
        put(-0.303, y, z, 0.067, 0.08, 0.067, t, 0, shapes.roller);
        put(-0.303, y, z, 0.029, 0.089, 0.029, dark, 0, shapes.roller);
      }
      bar(-0.295, y, 0.896, 0.249, y, 0.224, 0.028, steel);
      put(0.328, y, 0.239, 0.074, 0.052, 0.088, graphite);
      put(0.309, y, 0.276, 0.089, 0.051, 0.089, 0x41beab, 0, shapes.roller);
    }
    put(-0.301, 0, 1.352, 0.062, 0.748, 0.044, steel);
    put(-0.301, 0, 1.384, 0.052, 0.506, 0.025, t);
  });
}
export function panelLift(team) {
  const root = new T.Group(),
    runner = new T.Group(),
    t = colors[team];
  const yoke = chassis((put) => {
    for (let k of [-1, 1]) {
      let y = k * 0.337;
      put(-0.218, y, 0, 0.078, 0.064, 0.192, steel);
      put(-0.218, y, 0.038, 0.084, 0.068, 0.062, t);
      put(-0.236, y, -0.077, 0.036, 0.038, 0.162, 0x8395a8);
      put(-0.253, y, 0.019, 0.02, 0.049, 0.206, dark);
    }
    put(-0.179, 0, 0, 0.057, 0.704, 0.048, 0x394653);
  });
  const slide = chassis((put) => {
    for (let k of [-1, 1]) {
      put(0.5, k * 0.042, 0, 1, 0.032, 0.032, steel);
      put(0.27, k * 0.042, 0, 0.54, 0.044, 0.047, 0x425569);
    }
  });
  const hand = chassis((put) => {
    put(0, 0, 0.094, 0.078, 0.149, 0.051, dark);
    put(0, 0, 0.111, 0.092, 0.083, 0.033, t);
    for (let s of [-1, 1]) {
      put(0, 0.061 * s, 0.067, 0.05, 0.016, 0.063, steel);
      put(0, 0.048 * s, 0.035, 0.04, 0.042, 0.012, 0x303943);
    }
  });
  const extensions = chassis((put) => {
    for (let s of [-1, 1]) {
      put(-0.247, 0.341 * s, 0.5, 0.029, 0.035, 1, steel);
      put(-0.247, 0.319 * s, 0.5, 0.014, 0.008, 1, 0x33465a);
    }
  });
  root.add(runner, hand, extensions);
  runner.add(yoke, slide);
  return {
    root,
    set(x, y, z, pitch) {
      const h = z + 0.095 * Math.cos(pitch),
        end = x + 0.095 * Math.sin(pitch);
      extensions.visible = h > 1.19;
      extensions.position.z = 1.117;
      extensions.scale.z = Math.max(0.095, h - 1.1);
      runner.position.z = h;
      slide.position.set(-0.175, 0, 0);
      slide.rotation.z = Math.atan2(y, end + 0.175);
      slide.scale.x = Math.hypot(end + 0.175, y);
      hand.position.set(x, y, z);
      hand.rotation.y = pitch;
    },
  };
}
// Filler fuel path follows genericFuel in mechanisms.mjs. Parked balls sit
// on the same spaced lanes as the live cargo array.
function cycler(b, updates) {
  const group = new T.Group(),
    paint = colors[b.team],
    high = b.m.cap > 24;
  const drive = hardware(group, updates, {
    chassis,
    shapes,
    shaft,
    steel,
    dark,
  });
  drive.electronics(b);
  const z = high ? 0.624 : b.m.cap > 12 ? 0.483 : 0.392;
  const frame = chassis((put, bar) => {
    for (const s of [-1, 1]) {
      put(s * (b.hx - 0.04), 0, 0.106, 0.08, 2 * b.hy, 0.128, paint);
      put(0, s * (b.hy - 0.04), 0.106, 2 * b.hx - 0.16, 0.08, 0.128, paint);
      put(0, s * 0.323, 0.172, 0.682, 0.029, 0.051, steel);
      bar(-0.24, s * 0.319, 0.17, 0.29, s * 0.319, z, 0.017, dark);
      for (const x of [-0.095, 0.368])
        bar(x, s * 0.32, 0.168, x, s * 0.32, z, 0.017, steel);
      bar(-0.097, s * 0.32, z, 0.368, s * 0.32, z, 0.017, steel);
      for (let i = 0; i < 6; i++)
        bar(
          -0.094,
          s * 0.32,
          0.222 + ((z - 0.222) * i) / 6,
          0.368,
          s * 0.32,
          0.222 + ((z - 0.222) * i) / 6,
          0.004,
          0x516477,
        );
      if (b.turret) {
        drive.truss(
          put,
          -0.32,
          s * 0.119,
          0.165,
          -0.21,
          0.305,
          0.047,
          0.012,
          dark,
        );
        drive.motor(put, -0.203, s * 0.077, 0.21, s);
        continue;
      }
      drive.truss(
        put,
        -0.332,
        s * 0.249,
        0.172,
        -0.081,
        0.485,
        0.066,
        0.012,
        dark,
      );
      drive.belt(bar, -0.289, s * 0.256, 0.339, -0.081, 0.485, 0.028);
      drive.motor(put, -0.186, s * 0.214, 0.222, s);
      drive.hub(put, -0.081, s * 0.257, 0.485, 0.035, s, paint);
      drive.hub(put, -0.289, s * 0.257, 0.339, 0.035, s, paint);
      bar(-0.32, s * 0.213, 0.164, -0.205, s * 0.213, 0.51, 0.034, dark);
      bar(-0.12, s * 0.211, 0.187, -0.205, s * 0.211, 0.51, 0.024, steel);
      for (const h of [0.29, 0.41, 0.51])
        put(-0.21, s * 0.212, h, 0.065, 0.029, 0.065, paint, 0, shapes.roller);
    }
    for (let j = 0; j <= 8; j++)
      bar(
        -0.094,
        j * 0.079 - 0.316,
        z,
        0.366,
        j * 0.079 - 0.316,
        z,
        0.003,
        dark,
      );
    for (let j = 0; j <= 6; j++)
      bar(
        -0.094 + j * 0.076,
        -0.32,
        z,
        -0.094 + j * 0.076,
        0.32,
        z,
        0.003,
        dark,
      );
    for (const s of [-1, 1]) {
      for (const x of [-0.094, 0.365]) {
        put(x, s * 0.325, z - 0.032, 0.036, 0.006, 0.064, paint);
        for (const h of [0.012, 0.046])
          put(
            x,
            s * 0.331,
            z - h,
            0.009,
            0.008,
            0.009,
            steel,
            0,
            shapes.roller,
          );
      }
      bar(-0.093, s * 0.32, z, 0.365, s * 0.32, 0.204, 0.009, dark);
    }
    for (let i = -4; i <= 4; i++)
      bar(0.366, i * 0.076, 0.18, 0.366, i * 0.076, z, 0.005, dark);
    put(0.366, 0, z, 0.015, 0.65, 0.016, steel);
    for (let i = -2; i <= 2; i++)
      bar(-0.11, i * 0.15, 0.18, 0.32, i * 0.15, 0.18, 0.013, steel);
  });
  frame.userData.frame = true;
  group.add(frame);
  for (const s of [-1, 1])
    for (const t of [-1, 1])
      shaft(
        group,
        updates,
        b.axleX * s,
        b.axleY * t,
        0.051,
        0.051,
        0.041,
        "wheel",
        dark,
      );
  for (let i = 0; i < 6; i++)
    shaft(
      group,
      updates,
      -0.066 + i * 0.072,
      0,
      0.165,
      0.019,
      0.606,
      "feed",
      i % 2 ? steel : dark,
    );
  accessory(b, group, updates);
  return group;
}
export function filler(b) {
  if (b.m.type === "panel") return commander(b);
  return chassis((put, bar) => {
    const t = colors[b.team],
      rf = b.m.game === "reef",
      panel = rf || b.m.type === "panel";
    put(0, 0, 0.11, 0.82, 0.82, 0.145, t);
    put(0, 0, 0.177, 0.67, 0.67, 0.06, dark);
    for (let s of [-1, 1]) {
      put(0, s * 0.316, 0.212, 0.655, 0.047, 0.045, steel);
      for (let k of [-1, 1])
        put(
          k * 0.275,
          s * 0.276,
          0.095,
          0.105,
          0.037,
          0.105,
          0x20222a,
          0,
          shapes.roller,
        );
      if (panel) {
        put(-0.17, s * 0.213, 0.602, 0.047, 0.056, 0.807, steel);
        put(-0.12, s * 0.213, 0.617, 0.04, 0.045, 0.791, dark);
        bar(0.24, s * 0.215, 0.21, -0.17, s * 0.215, 0.84, 0.034, steel);
        put(0.06, s * 0.214, 0.52, 0.44, 0.033, 0.127, t, [0, -0.21, 0]);
      } else {
        put(-0.04, s * 0.27, 0.38, 0.6, 0.039, 0.306, steel);
        put(-0.04, s * 0.27, 0.451, 0.62, 0.052, 0.042, t);
        bar(0.24, s * 0.281, 0.25, -0.28, s * 0.281, 0.59, 0.028, dark);
      }
    }
    if (panel) {
      put(-0.16, 0, 1.009, 0.08, 0.48, 0.043, t);
    } else {
      const hh = b.m.game === "heist",
        pitch = hh ? pi / 4 : Math.atan2(0.179, 0.103),
        x = hh ? -0.225 : -0.21,
        z = hh ? 0.425 : 0.412;
      for (let k of [-1, 1]) {
        const cx = x + k * 0.146 * Math.sin(pitch),
          cz = z + k * 0.146 * Math.cos(pitch);
        put(cx, 0, cz, 0.023, 0.596, 0.023, steel, 0, shapes.roller);

        for (let s of [-1, 1]) {
          bar(cx, s * 0.248, cz, -0.166, s * 0.248, 0.284, 0.04, t);
          put(cx, s * 0.285, cz, 0.062, 0.048, 0.062, amber, 0, shapes.roller);
        }
        put(0.076, k * 0.21, 0.263, 0.49, 0.025, 0.035, steel);
      }
      if (b.m.extra === "hybrid")
        for (let k of [-1, 1])
          put(-0.302, k * 0.328, 0.473, 0.052, 0.042, 0.509, steel);
    }
  });
}
export function heist(sim) {
  return chassis((put, bar) => {
    put(0, 0, -0.111, 16.52, 8.27, 0.218, 0x405262);
    const line = (x, y, a, w, d, c = 0xe2ebee) =>
      put(x, y, 0.004, w, d, 0.006, c, a);
    for (let j = -8; j <= 8; j++) line(j, 0, 0, 0.012, 8.2, 0x526779);
    for (let j = -4; j <= 4; j++) line(0, j, 0, 16.4, 0.012, 0x526779);
    for (let side of [-1, 1]) {
      for (let j = -10; j <= 10; j++)
        put(j * 0.816, side * 4.12, 0.24, 0.04, 0.045, 0.51, steel);
      for (let z of [0.09, 0.48])
        put(
          0,
          side * 4.12,
          z,
          16.55,
          0.055,
          z < 0.1 ? 0.165 : 0.043,
          z < 0.1 ? dark : steel,
        );
      const x = side * 4.14,
        c = colors[side > 0 ? 0 : 1];
      line(x - 0.47 * side, 0, 0, 0.055, 8.2);
      line(x + 0.47 * side, 0, 0, 0.075, 8.2, c);
      line(side * 5.95, -2.8, 0, 4.55, 0.065, c);
      line(side * 5.94, -0.026, 0.381 * side, 4.79, 0.075, 0xc084ff);
      for (let j = 0; j < 3; j++) {
        put(side * 8.29, -2.68 + j * 2.25, 0.5, 0.11, 2.23, 1, 0x253744);
        put(side * 8.25, -2.68 + j * 2.25, 0.94, 0.17, 2.2, 0.147, c);
        for (let k of [-1, 1])
          put(
            side * 8.26,
            -2.68 + j * 2.25 + k * 1.085,
            1.07,
            0.07,
            0.065,
            2.11,
            steel,
          );
        put(side * 8.25, -2.68 + j * 2.25, 2.08, 0.11, 2.23, 0.06, steel);
        let y = (j - 1) * 1.58;
        put(x, y, 1.67, 0.3302, 0.6096, 0.0127, c);
        for (let s of [-1, 1]) {
          put(x + s * 0.15875, y, 1.74, 0.0127, 0.6096, 0.1524, c);
          put(x + s * 0.15875, y, 1.809, 0.019, 0.613, 0.014, steel);
        }
      }
      for (let s of [-1, 1]) {
        let xx = x + 0.12 * s;
        for (let z of [1.705, 1.96]) put(xx, 0, z, 0.048, 8.82, 0.048, steel);
        for (let j = -16; j < 16; j++)
          bar(
            xx,
            j * 0.27,
            j % 2 ? 1.72 : 1.958,
            xx,
            (j + 1) * 0.27,
            j % 2 ? 1.958 : 1.72,
            0.027,
            0x788da0,
          );
        for (let y of [-4.27, 4.27]) {
          put(xx, y, 0.964, 0.062, 0.23, 1.94, 0x8696ad);
          put(x, y, 0.11, 0.42, 0.45, 0.22, dark);
          put(x, y, 1.05, 0.34, 0.28, 0.26, c);
        }
      }
      for (let j = -8; j <= 8; j++)
        put(x, j * 0.53, 1.96, 0.295, 0.035, 0.034, steel);
      for (let j = -2; j <= 2; j++)
        line(side * 7.72, j * 0.9 - 0.145, 0, 0.32, 0.045, c);
      put(side * 6.49, -4.21, 0.39, 1.39, 0.29, 0.78, 0x253443);
      put(side * 6.49, -4.18, 0.81, 1.43, 0.32, 0.09, c);
      put(side * 6.17, -4.05, 0.492, 0.706, 0.09, 0.109, 0x0b1521);
      put(side * 6.17, -3.999, 0.439, 0.719, 0.176, 0.02, steel);
      put(side * 7.51, -4.157, 0.366, 0.43, 0.212, 0.732, dark);
      put(side * 7.51, -4.018, 0.27, 0.229, 0.11, 0.226, 0x0b1521);
      put(side * 7.51, -4.031, 0.693, 0.448, 0.106, 0.07, c);
      for (let x of [6.17, 7.51])
        for (let k of [-1, 1])
          line(side * x + k * 0.52, -3.563, 0, 0.032, 0.99, 0xbcc9ce);
    }
    for (let p of sim.goals) {
      let c =
        Math.abs(p.x) > 5
          ? p.x > 0
            ? 0xffb642
            : 0xff783b
          : p.y > 0
            ? 0x9054e6
            : 0x31bd90;
      const part = (x, y, z, w, d, h, t) =>
        put(
          p.x + x * Math.cos(p.a) - y * Math.sin(p.a),
          p.y + x * Math.sin(p.a) + y * Math.cos(p.a),
          z,
          w,
          d,
          h,
          t,
          p.a,
        );
      const { z, pitch, top, face } = mailbox(p),
        base = p.upper ? 0.95 : 0;
      const angled = (x, y, h, w, d, tone, thick) =>
        put(
          p.x + x * Math.cos(p.a) - y * Math.sin(p.a),
          p.y + x * Math.sin(p.a) + y * Math.cos(p.a),
          h,
          w,
          d,
          thick,
          tone,
          [0, pitch, p.a],
        );
      const wall = (x, y, lo, hi, w, d, t) => {
        if (hi > lo) part(x, y, (lo + hi) / 2, w, d, hi - lo, t);
      };
      wall(0.233, 0, base, p.z - 0.074, 0.196, 0.84, dark);
      for (let k of [-1, 1]) {
        wall(-0.054, k * 0.382, base, p.z - 0.05, 0.58, 0.087, dark);
        wall(-0.332, k * 0.392, base, p.z - 0.01, 0.055, 0.053, steel);
        part(0.298 * k, 0, p.z - 0.055, 0.088, 0.754, 0.15, steel);
        part(0, 0.316 * k, p.z - 0.055, 0.69, 0.124, 0.15, c);
      }
      if (top) {
        wall(-0.312, 0, base, p.z - 0.1, 0.043, 0.738, c);
        part(-face, 0, z - 0.412, 0.165, 0.682, 0.026, steel);
        for (let k of [-1, 1]) {
          wall(-0.49, k * 0.205, z - 0.401, z, 0.035, 0.258, 0x19222f);
          wall(-0.408, k * 0.332, z - 0.425, z + 0.04, 0.19, 0.035, dark);
          part(-0.488, k * 0.214, z + 0.008, 0.057, 0.258, 0.018, steel);
        }
        wall(-0.49, 0, z - 0.409, z - 0.28, 0.035, 0.244, 0x19222f);
      } else {
        // Recessed slot with a raised centre keyway for the mushroom knob.
        wall(-0.327, 0, 0, z - 0.046, 0.057, 0.739, c);
        wall(-0.327, 0, z + 0.105, p.z - 0.113, 0.057, 0.739, c);
        for (let k of [-1, 1]) {
          wall(-0.327, k * 0.211, z + 0.037, z + 0.106, 0.057, 0.277, c);
          wall(-0.321, k * 0.354, z - 0.047, z + 0.04, 0.065, 0.044, steel);
          angled(-0.357, k * 0.208, z + 0.041, 0.074, 0.26, 0x152337, 0.019);
          angled(-0.391, k * 0.323, z - 0.024, 0.119, 0.024, steel, 0.032);
          const x = -face + Math.cos(pitch) * 0.204;
          put(
            p.x + x * Math.cos(p.a) - k * 0.164 * Math.sin(p.a),
            p.y + x * Math.sin(p.a) + k * 0.164 * Math.cos(p.a),
            z - 0.204 * Math.sin(pitch) - 0.037,
            0.065,
            0.229,
            0.065,
            0x4f636f,
            p.a,
            shapes.roller,
          );
        }
        angled(-face, 0, z - 0.046, 0.13, 0.651, steel, 0.023);
        angled(
          -0.197,
          0,
          z - 0.055 - 0.166 * Math.sin(pitch),
          0.31,
          0.646,
          0x1a2734,
          0.035,
        );
      }
      part(0.348, 0, p.z + 0.145, 0.05, 0.84, 0.31, c);
      part(0.31, 0, p.z + 0.15, 0.04, 0.77, 0.185, dark);
    }
  });
}
function panelGeometry(team) {
  let rim = new T.Shape();
  rim.absarc(0, 0, panelRadius - 0.002, 0, 2 * pi, false);
  // Cut three radiused, annular windows from a continuous sheet.
  const a0 = 0.031 / 2,
    r = 0.061,
    R = 0.274;
  for (let i = 0; i < 3; i++) {
    let a = (i * 2 * pi) / 3,
      b = a + (2 * pi) / 3,
      hole = new T.Path();
    const inner = Math.asin(a0 / r),
      outer = Math.asin(a0 / R);
    hole.absarc(0, 0, r, a + inner, b - inner, false);
    hole.lineTo(R * Math.cos(b - outer), R * Math.sin(b - outer));
    hole.absarc(0, 0, R, b - outer, a + outer, true);
    hole.closePath();
    rim.holes.push(hole);
  }
  const web = new T.ExtrudeGeometry(rim, {
    curveSegments: 36,
    depth: panelHalf * 2 - 0.004,
    bevelSegments: 3,
    bevelThickness: 0.002,
    bevelSize: 0.002,
  });
  web.translate(0, 0, -panelHalf + 0.002);
  const knob = new T.CylinderGeometry(0.5, 0.5, 1, 64).rotateX(pi / 2);
  return chassis((put) => {
    put(0, 0, 0, 1, 1, 1, colors[team], 0, web);
    for (let [z, d, h, c] of [
      [0.009, 0.068, 0.006, 0x161a1f],
      [0.029, 0.052, 0.037, 0x292f36],
      [0.047, 0.083, 0.009, 0x171b22],
      [0.055, 0.101, 0.012, 0x1b2029],
      [0.062, 0.092, 0.005, 0x3e434a],
      [0.065, 0.043, 0.003, 0x11161e],
      [0.067, 0.038, 0.003, 0xc5c9ca],
    ])
      put(0, 0, z, d, d, h, c, 0, knob);
    for (let j = 0; j < 3; j++)
      put(
        0.029 * Math.cos((j * 2 * pi) / 3),
        0.029 * Math.sin((j * 2 * pi) / 3),
        0.013,
        0.005,
        0.005,
        0.004,
        steel,
        0,
        cyl,
      );
  }).geometry;
}
export function itemShape(k, t) {
  if (k === "crystal") return crystalShape();
  if (k === "gemstone") {
    // Revolve the measured field profile, including the flange and hollow bottom.
    const profile = [
      [3.17, 0],
      [4, 0],
      [4, 0.25],
      [3.8, 0.5],
      [3.26, 0.5],
      [3.11, 1.25],
      [2.96, 2.01],
      [2.81, 2.76],
      [2.67, 3.51],
      [2.52, 4.27],
      [2.22, 5.77],
      [1.92, 7.28],
      [1.62, 8.79],
      [1.04, 11.8],
      [0.84, 12],
      [0.38, 12],
      [0.38, 11.9],
      [0.92, 11.9],
      [3.17, 0.4],
      [3.17, 0],
    ];
    return new T.LatheGeometry(
      profile.map(([r, z]) => new T.Vector2(0.0254 * r, 0.0254 * z)),
      36,
    ).rotateX(pi / 2);
  }
  if (k === "seed") return football();
  if (k === "coral" || k === "algae") return reefPiece(k);
  if (k === "panel") return panelGeometry(t);
  return k === "fuel"
    ? new T.IcosahedronGeometry(0.075057, 3)
    : new T.SphereGeometry(0.0889, 12, 8);
}
export function itemColor(k, t) {
  return k === "crystal"
    ? dyes[t]
    : k === "seed"
      ? 0xffce21
      : k === "coral"
        ? 0xfff9ea
        : k === "algae"
          ? 0x16d8c3
          : k === "fuel"
            ? 0xffcf25
            : colors[t];
}
export function carpetShadow() {
  let c = document.createElement("canvas");
  c.width = c.height = 64;
  let ctx = c.getContext("2d"),
    grad = ctx.createRadialGradient(32, 32, 6, 32, 32, 32);
  grad.addColorStop(0, "rgba(0,0,0,.78)");
  grad.addColorStop(0.58, "rgba(0,0,0,.53)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: new T.CanvasTexture(c),
  });
}

// The compact CAD format stores RGB only. Restore transparency to the
// hopper sheets by part and surface, leaving the rails and motor groups solid.
const clearSheet = new T.MeshStandardMaterial({
  vertexColors: true,
  transparent: true,
  opacity: 0.33,
  depthWrite: false,
  side: T.DoubleSide,
  roughness: 0.38,
});
function hopperSheet(id, index, a, i) {
  const x = a[i],
    y = Math.abs(a[i + 1]),
    z = a[i + 2],
    red = a[i + 9];
  if (id === "windup26")
    return (
      (!index && red === 234 && y > 330) ||
      (index === 2 && red === 85 && z > 188)
    );
  if (id === "citrus26")
    return (
      index === 3 ||
      (index === 2 && red === 207 && (z >= 340 || y > 310 || x > 310))
    );
  if (id === "darwin") return index === 3 || (index === 4 && red === 64);
  if (id === "remy")
    return (index === 3 && red === 230) || (index === 5 && red === 204);
  return false;
}
// 6328 CAD is packed as subassemblies with keyed rollers. Each mesh retains
// its original chassis coordinates until it is attached to a physical joint.
async function advantageRig(b, updates) {
  const data = await bin(b.m.id + "-rig"),
    n = data.indexOf(10);
  const info = JSON.parse(new TextDecoder().decode(data.subarray(0, n)));
  const bytes = data.slice(n + 1),
    a = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.length / 2);
  const root = new T.Group(),
    parts = Array.from(
      { length: b.m.teamModel ? 9 : b.manta || b.remy ? 7 : 5 },
      () => new T.Group(),
    );
  let at = 0;
  for (const { index, motor, axis, c, span, r, count } of info) {
    const group = parts[index],
      p = new Float32Array((count / 12) * 9),
      rgb = new Float32Array(p.length),
      color = new T.Color();
    const sheets = [],
      solid = [];
    for (let i = at, j = 0; i < at + count; i += 12) {
      if (!motor && b.hopper) {
        const dst = hopperSheet(b.m.id, index, a, i) ? sheets : solid;
        dst.push(j / 3, j / 3 + 1, j / 3 + 2);
      }
      let red = a[i + 9],
        green = a[i + 10],
        blue = a[i + 11];
      if (
        b.m.id === "citrus25" &&
        [5, 6, 7].includes(index) &&
        red > 128 &&
        green < 112 &&
        blue < 99
      )
        color.set(0x69be48);
      else if (
        !index &&
        a[i + 2] > 22 &&
        a[i + 2] < 225 &&
        ((red > 105 && green < 83 && blue < 89) ||
          (blue > 110 && red < 79 && green < 124))
      )
        color.set(colors[b.team]);
      else color.setRGB(red / 255, green / 255, blue / 255, T.SRGBColorSpace);
      for (let k = 0; k < 9; k += 3) {
        p[j] = a[i + k] * 0.001;
        p[j + 1] = a[i + k + 1] * 0.001;
        p[j + 2] = a[i + k + 2] * 0.001;
        rgb[j++] = color.r;
        rgb[j++] = color.g;
        rgb[j++] = color.b;
      }
    }
    at += count;
    const obj = mesh(p, rgb);
    if (sheets.length) {
      const panel = new T.Mesh(new T.BufferGeometry(), clearSheet);
      for (const [name, attr] of Object.entries(obj.geometry.attributes))
        panel.geometry.setAttribute(name, attr);
      panel.geometry.setIndex(sheets);
      panel.name = "Polycarbonate";
      group.add(panel);
      if (!solid.length) continue;
      obj.geometry.setIndex(solid);
    }
    if (!motor) {
      group.add(obj);
      continue;
    }
    const axle = new T.Group();
    axle.name = motor;
    axle.position.set(...c.map((v) => v * 0.001));
    obj.position.copy(axle.position).negate();
    const stripe = chassis((put) => {
      if (axis === "y" && r >= 26 && span >= 98)
        for (const k of [-1, 1]) {
          const y = k * (span * 0.0005 + 0.001);
          put(0, y, 0, 0.0013 * r, 0.004, 0.0013 * r, steel, 0, shapes.roller);
          put(
            0.0003 * r,
            y + 0.003 * k,
            0,
            0.00075 * r,
            0.004,
            0.00018 * r,
            amber,
          );
        }
      if (axis === "y")
        put(0, 0, 0.001 * r, 0.00043 * r, 0.00095 * span, 0.0038, 0xffb44e);
      else put(0, r * 0.001, 0, 0.00043 * r, 0.0038, span * 0.00095, 0xffb44e);
    });
    axle.add(obj, stripe);
    group.add(axle);
    updates.push((bot) => {
      const q = bot.ma;
      axle.rotation[axis] =
        motor === "drum"
          ? -bot.rotor
          : motor === "pickup"
            ? bot.roller
            : motor === "rear"
              ? -bot.roller
              : motor === "algae"
                ? (q?.algae ?? bot.roller) * (c[0] > 180 ? 1 : -1)
                : motor === "tunnel"
                  ? (q?.tunnel ?? bot.belt) * Math.sign(c[1])
                  : motor === "upper"
                    ? bot.rotor * 1.13
                    : -bot.belt;
    });
  }
  function joint(i, x, y, z) {
    let pivot = new T.Group();
    pivot.position.set(x, y, z);
    parts[i].position.set(-x, -y, -z);
    pivot.add(parts[i]);
    root.add(pivot);
    return pivot;
  }
  root.add(parts[0]);
  const bib = {
    manta: [6328, 0.441, 0.081],
    darwin: [6328, 0.427, 0.099],
    baja25: [3467, 0.448, 0.124],
    citrus25: [1678, 0.392, 0.089],
    citrus26: [1678, 0.408, 0.104],
    remy: [8324, 0.427, 0.1],
  }[b.m.id];
  if (bib)
    root.add(
      chassis((put) => {
        const [n, width, z] = bib;
        for (const s of [-1, 1]) marking(put, n, s, width, false, z);
      }),
    );
  if (b.m.id === "citrus25") {
    // The team event photo shows a black side panel and violet light bar
    // over the fixed Beta mast. Keep the carriage and inner stage free.
    root.add(
      chassis((put, bar) => {
        put(-0.175, 0.247, 0.718, 0.184, 0.009, 0.572, 0x121421);
        for (const s of [-1, 1]) {
          put(-0.175 + s * 0.093, 0.247, 0.715, 0.006, 0.013, 0.58, 0x313041);
          put(-0.175 + s * 0.09, 0.243, 0.729, 0.008, 0.008, 0.566, 0x8b46c1);
        }
        put(-0.175, 0.247, 1.021, 0.205, 0.028, 0.038, 0x313341);
        for (let i = 0; i < 15; i++)
          put(-0.261 + 0.012 * i, 0.263, 1.024, 0.009, 0.004, 0.012, 0xe8c3ff);
        lettering(
          bar,
          "SUBLIME",
          0.175,
          0.74,
          0.154,
          0.038,
          0x9bd050,
          0.254,
          1,
          0.004,
        );
        for (const [name, h] of [
          ["CITRUS", 0.9],
          ["CIRCUITS", 0.858],
        ]) {
          lettering(
            bar,
            name,
            0.175,
            h,
            0.133,
            0.022,
            0xededee,
            0.254,
            1,
            0.003,
          );
        }
        for (let j = 0; j < 6; j++)
          put(
            -0.177,
            0.253,
            0.45 + 0.033 * j,
            0.084 + (j % 3) * 0.018,
            0.003,
            0.008,
            0x797b8c,
          );
      }),
    );
    const algae = joint(1, -0.303, 0, 0.178),
      wrist = joint(4, -0.17, 0, 0.47);
    const backLink = joint(5, 0.144, 0, 0.236),
      frontLink = joint(6, 0.272, 0, 0.182);
    root.add(parts[2], parts[3], parts[7], parts[8]);
    shaft(parts[7], updates, 0.283, 0, 0.382, 0.036, 0.596, "pickup", 0x252930);
    parts[7].add(
      chassis((put) => {
        for (let j = -5; j <= 5; j++)
          put(
            0.283,
            j * 0.052,
            0.382,
            0.075,
            0.023,
            0.075,
            j % 2 ? 0x5aaf3a : 0x23282c,
            0,
            shapes.roller,
          );
      }),
    );
    wrist.add(
      chassis((put, bar) => {
        for (const k of [-1, 1]) {
          bar(0.165, k * 0.082, 0.038, 0.364, k * 0.102, 0.101, 0.018, steel);
          bar(0.165, k * 0.082, 0.038, 0.364, k * 0.102, -0.101, 0.018, steel);
        }
      }),
    );
    for (const k of [-1, 1])
      shaft(
        wrist,
        updates,
        0.364,
        0,
        k * 0.101,
        0.034,
        0.187,
        k > 0 ? "gripTop" : "gripBottom",
        k > 0 ? 0x232725 : 0xdbb328,
      );
    updates.push((q) => {
      const lift = (q.elevator ?? 0.49) - 0.49;
      const ext = grip(q)[0] - 0.195;
      algae.rotation.y = q.type === "algae" && !q.hang ? -1.79 * q.deploy : 0;
      parts[2].position.z = 0.5 * lift;
      parts[3].position.z = lift;
      wrist.position.set(-0.17 + ext, 0, 0.47 + lift);
      wrist.rotation.y = (q.wristAngle ?? -0.15) + 0.15;
      const a = 1.335 * q.deploy;
      backLink.rotation.y = frontLink.rotation.y = a;
      parts[7].position.set(0.343 * Math.sin(a), 0, 0.343 * (Math.cos(a) - 1));
      parts[8].position.x = q.deploy * 0.13;
    });
  } else if (b.m.id === "baja25") {
    root.add(parts[1], parts[2]);
    const arm = joint(3, 0.23, 0, 0.23);
    shaft(
      arm,
      updates,
      0.204,
      0,
      0.242,
      0.044,
      0.393,
      "pickup",
      0xe35a38,
      true,
    );
    for (let k of [-1, 1])
      shaft(
        parts[2],
        updates,
        0.252,
        0,
        0.28 + k * 0.099,
        0.035,
        0.275,
        k > 0 ? "gripTop" : "gripBottom",
        k > 0 ? 0x151e27 : 0xd85234,
        true,
      );
    updates.push((q) => {
      const lift = (q.elevator ?? 0.49) - 0.49;
      parts[1].position.z = lift * 0.51;
      parts[2].position.set(grip(q)[0] - 0.253, 0, 0.32 + lift);
      arm.rotation.y = 1.18 * q.deploy;
    });
  } else if (b.m.id === "citrus26") {
    // Limestone uses two rigid stages. The original assembly's third
    // group contains the rear and side sheets. It must never follow the nose.
    const roller = joint(1, 0.309, 0, 0.169),
      hood = joint(4, -0.286, 0, 0.509);
    const carriage = parts[2],
      shell = parts[3];
    carriage.name = "Slotted front carriage";
    shell.name = "Rigid upper hopper";
    root.add(carriage, shell);
    const charcoal = 0x1b2022,
      trim = 0x68777d,
      lime = 0x85c532;
    const sheet = chassis((put) => {
      put(0.343, 0, 0.42, 0.005, 0.653, 0.261, 0x293237);
      for (const s of [-1, 1])
        put(0.137, s * 0.353, 0.411, 0.406, 0.00318, 0.252, 0x41494b);
    });
    sheet.material = clearSheet.clone();
    sheet.material.opacity = 0.74;
    carriage.add(sheet);
    carriage.add(
      chassis((put, bar) => {
        for (const side of [-1, 1]) {
          const y = side * 0.356;
          put(0.34, y, 0.418, 0.013, 0.021, 0.27, charcoal);
          put(0.139, y, 0.543, 0.411, 0.008, 0.012, charcoal);
          for (const h of [0.318, 0.476]) {
            put(0.142, y, h, 0.338, 0.003, 0.0127, 0x0a0e10);
            for (const u of [-0.027, 0.311])
              put(u, y, h, 0.013, 0.005, 0.013, charcoal, 0, shapes.roller);
          }
          bar(0.166, y, 0.29, 0.272, y, 0.436, 0.013, charcoal);
          for (let i = 0; i < 7; i++)
            put(
              0.341,
              y + side * 0.011,
              0.31 + 0.035 * i,
              0.006,
              0.007,
              0.006,
              steel,
              0,
              shapes.roller,
            );
        }
        put(0.343, 0, 0.542, 0.014, 0.702, 0.013, charcoal);
        lettering(
          bar,
          "CITRUS CIRCUITS",
          0,
          0.446,
          0.364,
          0.032,
          0xe8ece7,
          0.35,
          0,
          0.004,
        );
      }),
    );
    const upper = chassis((put) => {
      // Bent corrugated back and paired 3/4 inch tube supports.
      put(0.119, 0, 0.531, 0.437, 0.642, 0.005, 0x1b2228);
      for (const side of [-1, 1])
        put(0.115, side * 0.315, 0.434, 0.422, 0.003, 0.189, 0x30383e);
      put(-0.089, 0, 0.467, 0.005, 0.639, 0.139, 0x182028, [0, -0.14, 0]);
    });
    upper.material = clearSheet.clone();
    upper.material.opacity = 0.87;
    shell.add(upper);
    shell.add(
      chassis((put) => {
        for (const side of [-1, 1]) {
          put(0.122, side * 0.311, 0.52, 0.432, 0.01905, 0.01905, charcoal);
          for (let n = 0; n < 4; n++)
            put(
              -0.065 + 0.124 * n,
              side * 0.311,
              0.535,
              0.009,
              0.009,
              0.006,
              steel,
              0,
              shapes.post,
            );
          put(0.278, side * 0.278, 0.372, 0.019, 0.018, 0.313, trim);
          put(0.295, side * 0.258, 0.504, 0.061, 0.046, 0.031, charcoal);
          put(0.318, side * 0.258, 0.484, 0.016, 0.042, 0.038, lime);
        }
        put(0.28, 0, 0.504, 0.026, 0.572, 0.026, charcoal);
      }),
    );
    root.add(
      chassis((put) => {
        for (const k of [-1, 1]) {
          put(0.276, k * 0.279, 0.311, 0.029, 0.029, 0.25, charcoal);
          for (const h of [0.318, 0.476]) {
            put(
              0.285,
              k * 0.362,
              h,
              0.0508,
              0.003,
              0.0508,
              trim,
              0,
              shapes.roller,
            );
            put(
              0.285,
              k * 0.367,
              h,
              0.0127,
              0.008,
              0.0127,
              steel,
              0,
              shapes.roller,
            );
          }
        }
      }),
    );
    // The main drum and two hood rollers are present in the source mesh.
    shaft(hood, updates, 0.177, 0, -0.058, 0.018, 0.558, "upper", 0x2c2d2a);
    shaft(roller, updates, 0.3, 0, -0.047, 0.0254, 0.606, "pickup", 0x252626);
    shaft(
      roller,
      updates,
      0.242,
      0,
      -0.008,
      0.015875,
      0.602,
      "pickup",
      charcoal,
    );
    for (const k of [0, 1])
      shaft(
        roller,
        updates,
        0.126 + 0.055 * k,
        0,
        0.013,
        0.00794,
        0.604,
        "feed",
        charcoal,
      );
    updates.push((q) => {
      roller.rotation.y = -1.63 * (1 - q.deploy) - (q.skid || 0) / 0.31;
      carriage.position.x = q.hopper.front - 0.332;
      shell.position.z = q.hang?.clamped
        ? Math.max(0, 0.182 - q.hang.up)
        : q.hang?.reach
          ? 0.182 * q.hang.reach
          : Math.max(0, q.hopper.crown - 0.55);
      hood.rotation.y = 0.1745 - q.hoodAngle;
    });
  } else if (b.m.id === "windup26") {
    const hood = joint(1, -0.215, 0, 0.48);
    root.add(parts[2], parts[3]);
    updates.push((q) => {
      hood.rotation.y = 0.1745 - q.hoodAngle;
      parts[2].position.set(0.29 * q.deploy, 0, -0.09 * q.deploy);
      parts[3].position.x = q.hopper.front - 0.332;
    });
    weave(root, updates);
  } else if (b.remy) {
    const drum = joint(1, -0.104, 0, 0.425),
      hood = joint(2, -0.10331, 0, 0.423),
      hooks = joint(6, -0.29, 0, 0.512);
    root.add(parts[3], parts[4], parts[5]);
    updates.push((bot) => {
      const d = bot.hopper.angle,
        x = d * Math.cos(rackTilt);
      parts[3].position.set(x, 0, -d * Math.sin(rackTilt) + (bot.skid || 0));
      parts[4].position.x = parts[5].position.x = x;
      drum.rotation.y = bot.rotor;
      hood.rotation.y = bot.hoodAngle;
      hooks.rotation.y = -(bot.hang?.hookAngle || 0);
    });
  } else if (b.note) {
    const intake = joint(1, ...notePivot);
    root.add(
      chassis((put, bar) => {
        for (const k of [-1, 1])
          lettering(
            bar,
            "MECO",
            0,
            0.086,
            0.151,
            0.036,
            0xfff8f4,
            0.231,
            k,
            0.005,
          );
      }),
    );
    // 160 degrees measured between stops. Thin team strip on the practice chassis.
    root.add(
      chassis((put) => {
        for (let k of [-1, 1])
          put(0, k * 0.224, 0.086, 0.437, 0.01, 0.059, colors[b.team]);
      }),
    );
    updates.push(
      (bot) =>
        (intake.rotation.y =
          -160 * rad * (1 - bot.deploy) - (bot.skid || 0) / 0.21),
    );
  } else if (b.darwin) {
    const hood = joint(1, -0.264, 0, 0.486),
      intake = joint(2, 0.317, 0, 0.186);
    root.add(parts[3], parts[4]);
    updates.push((bot) => {
      hood.rotation.y = 10 * rad - bot.hoodAngle;
      intake.rotation.y = maxSlam - bot.hopper.angle - (bot.skid || 0) / 0.31;
      parts[3].position.x = bot.hopper.front - darwinFront(maxSlam);
      parts[4].position.z = bot.hopper.crown - 0.55;
    });
  } else {
    root.add(parts[1], parts[2], parts[3]);
    const wrist = joint(4, 0.1148, 0, 0.243),
      cage = joint(5, -0.0508, 0.3429, 0.32),
      arm = joint(6, -0.28575, 0, 0.28575);
    const angle = 82 * rad;
    updates.push((bot) => {
      const q = bot.ma;
      let inner = Math.max(0.0254, q.travel + 0.32417 + 0.0254 - 0.88821);
      let middle = Math.max(0, inner - 0.8636 + 0.2032);
      parts[1].position.set(
        0.0825 + middle * Math.cos(angle) - 0.085,
        0,
        0.029 + middle * Math.sin(angle) - 0.028953,
      );
      parts[2].position.set(
        0.0825 + inner * Math.cos(angle) - 0.088604,
        0,
        0.029 + inner * Math.sin(angle) - 0.056446,
      );
      const x = stageX(q.travel),
        z = stageZ(q.travel);
      parts[3].position.set(x - 0.114798, 0, z - 0.242732);
      wrist.position.set(x, 0, z);
      wrist.rotation.y = -q.wrist;
      arm.rotation.y = q.ground;
      cage.rotation.x = q.arm - 35 * rad;
    });
  }
  return root;
}

// Fold the REEFSCAPE hooks along the frame rails, then winch the robot
// toward a fixed contact on the cage. The two links keep their length.
function cageHooks(b, root, updates) {
  const { group, attach, truss, hub, motor } = hardware(root, updates, {
    chassis,
    shapes,
    shaft,
    steel,
    dark,
  });
  const paint = b.m.teamModel?.assembly?.accent || dark;
  const x = 0.125,
    z = 0.214,
    L = 0.377;
  for (const k of [-1, 1]) {
    const y = k * 0.058,
      arm = group(root, x, y, z),
      fore = group(arm, L, 0, 0),
      hook = group(fore, L, 0, 0);
    arm.name = "Cage shoulder";
    hook.name = "Cage hook";
    attach(root, (put) => {
      motor(put, x, y - 0.049 * k, z, k);
      hub(put, x, y + 0.009 * k, z, 0.042, k, paint);
    });
    for (const [member, s] of [
      [arm, 0],
      [fore, 1],
    ])
      attach(member, (put) => {
        truss(
          put,
          0,
          s * k * 0.019,
          0,
          L,
          0,
          0.042,
          0.011,
          s ? steel : dark,
          10,
        );
        hub(put, L, 0.024 * k, 0, 0.022, k, paint);
      });
    const latch = group(hook, 0.038, 0, -0.039);
    attach(hook, (put, bar) => {
      bar(-0.029, k * 0.019, 0, 0.011, k * 0.019, 0.068, 0.021, paint);
      bar(0.011, k * 0.019, 0.068, 0.078, k * 0.019, 0.043, 0.021, paint);
      put(0.079, k * 0.019, 0.024, 0.021, 0.029, 0.049, steel);
      put(0.02, k * 0.019, -0.032, 0.043, 0.023, 0.022, steel);
    });
    attach(latch, (put) =>
      put(0.028, k * 0.019, 0, 0.064, 0.012, 0.013, amber),
    );
    updates.push((q) => {
      const t = q.hang?.reach || 0;
      const dx = 0.15 + ((q.hang?.grip?.[0] ?? 0.475) - x - 0.15) * t;
      const dz = 0.09 + ((q.hang?.grip?.[2] ?? 0.6585) - z - 0.09) * t;
      const a = Math.acos(Math.min(1, Math.hypot(dx, dz) / (2 * L)));
      arm.rotation.y = -Math.atan2(dz, dx) - a;
      fore.rotation.y = 2 * a;
      hook.rotation.y = -arm.rotation.y - fore.rotation.y;
      latch.rotation.y = -0.87 * (q.hang?.close || 0);
    });
  }
}
// Filler mechanisms are mounted from the first frame. The drum, telescoping
// rails and carriage are driven by the same stroke that raises the chassis.
function climbKit(b, root, updates) {
  if (b.m.id === "citrus26") return;
  if (b.m.id === "downpour") {
    const boom = new T.Group();
    boom.position.set(0.29, 0, 0.415);
    root.add(boom);
    boom.name = "Pivot hooks";
    boom.add(
      chassis((put, bar) => {
        for (let k of [-1, 1]) {
          const y = k * 0.12;
          bar(0, y, 0, 0.192, y, 0.282, 0.027, steel);
          bar(0.192, y, 0.282, 0.26, y, 0.282, 0.025, 0xe3b33d);
          bar(0.26, y, 0.282, 0.26, y, 0.239, 0.019, 0xe3b33d);
        }
        put(0, 0, 0, 0.061, 0.307, 0.061, dark, 0, shapes.roller);
      }),
    );
    updates.push((q) => {
      boom.rotation.y =
        -2.86 * (1 - (q.hang?.reach || 0)) + 0.61 * (q.hang?.lift || 0);
    });
    return;
  }
  const hh = b.m.game === "heist";
  const team = colors[b.team],
    rail = hh ? 0.259 : 0.073,
    base = hh ? 0 : 0.301;
  const seat = hh ? 0.681 : 0.421,
    stages = hh ? 3 : 5;
  const fixed = chassis((put, bar) => {
    for (const k of [-1, 1]) {
      let y = k * rail;
      put(base, y, 0.204, 0.119, 0.095, 0.051, dark);
      put(base, y, (0.17 + seat) / 2, 0.081, 0.073, seat - 0.17, 0x273e53);
      put(
        base + 0.043,
        y,
        (0.212 + seat) / 2,
        0.009,
        0.043,
        seat - 0.212,
        team,
      );
      bar(base - 0.155, y, 0.205, base, y, seat - 0.04, 0.018, steel);
      put(base, y, seat - 0.023, 0.089, 0.081, 0.024, amber);
      put(base - 0.106, y, 0.243, 0.082, 0.042, 0.082, dark, 0, shapes.roller);
    }
    put(
      base - 0.105,
      0,
      0.243,
      0.014,
      2 * rail + 0.07,
      0.014,
      steel,
      0,
      shapes.roller,
    );
    put(
      base - 0.105,
      0,
      0.243,
      0.066,
      0.093,
      0.066,
      0x203447,
      0,
      shapes.roller,
    );
  });
  root.add(fixed);
  const mast = [];
  for (let i = 1; i <= stages; i++) {
    const width = 0.068 - i * 0.009,
      length = hh ? 0.411 : 0.308;
    const tubes = chassis((put) => {
      for (let s of [-1, 1]) {
        const y = rail * s;
        put(
          base,
          y,
          seat - length / 2,
          width,
          width,
          length,
          i % 2 ? 0x87a7c3 : 0x42596c,
        );
        put(base, y, seat - 0.011, width + 0.004, width + 0.005, 0.016, team);
      }
    });
    mast.push(tubes);
    root.add(tubes);
  }
  const lift = new T.Group();
  root.add(lift);
  const bridge = chassis((put) => {
    put(base, 0, 0, 0.055, 2 * rail + 0.052, 0.031, 0x425b78);
    for (let s of [-1, 1]) {
      put(base, s * rail, 0.017, 0.051, 0.054, 0.042, team);
      put(base, s * rail, 0.03, 0.033, 0.062, 0.033, amber, 0, shapes.roller);
    }
    if (hh) put(0, 0, -0.041, 0.413, 0.026, 0.026, steel);
  });
  lift.add(bridge);
  const jaws = [];
  for (let s of [-1, 1]) {
    const hand = new T.Group();
    lift.add(hand);
    jaws.push(hand);
    if (hh) {
      hand.add(
        chassis((put) => {
          for (let side of [-1, 1]) {
            put(0, side * rail, 0.022, 0.027, 0.068, 0.138, team);
            put(-s * 0.018, side * rail, 0.033, 0.009, 0.091, 0.096, 0x131d26);
            put(-s * 0.055, side * rail, -0.038, 0.115, 0.045, 0.025, 0x384e64);
          }
          put(0, 0, -0.038, 0.029, 0.545, 0.024, steel);
        }),
      );
    } else {
      const boom = chassis((put) => {
        put(0, s * rail, -0.02, 0.157, 0.022, 0.031, steel);
        put(0.044, s * rail, -0.001, 0.086, 0.028, 0.059, team);
        put(0.089, s * rail, -0.029, 0.019, 0.03, 0.083, team);
        put(0.034, s * rail, 0.021, 0.093, 0.032, 0.012, 0x10191f);
        put(
          -0.052,
          s * rail,
          -0.017,
          0.036,
          0.036,
          0.036,
          amber,
          0,
          shapes.roller,
        );
        put(-0.127, s * rail, -0.035, 0.177, 0.021, 0.023, 0x6b8397);
      });
      const latch = chassis((put) => {
        put(0.035, 0, 0, 0.081, 0.019, 0.014, amber);
        put(0, 0, 0, 0.023, 0.034, 0.023, dark, 0, shapes.roller);
      });
      latch.position.set(0.006, s * rail, -0.068);
      hand.add(boom, latch);
      updates.push(
        (bot) => (latch.rotation.y = (1 - (bot.hang?.close || 0)) * 1.27),
      );
    }
  }
  const cables = chassis((put) => {
    for (const k of [-1, 1])
      put(base - 0.048, rail * k, 0, 0.005, 0.005, 1, 0xffc25d);
  });
  const winch = chassis((put) => {
    for (let i = -5; i <= 5; i++)
      put(0, i * 0.005, 0, 0.065, 0.004, 0.065, 0xf7ae44, 0, shapes.roller);
    put(0, 0, 0.033, 0.021, 0.064, 0.003, 0xf9e1a5);
    for (let k of [-1, 1])
      put(0, 0.031 * k, 0, 0.071, 0.008, 0.071, steel, 0, shapes.roller);
  });
  winch.position.set(base - 0.106, 0, 0.243);
  root.add(winch, cables);
  updates.push((bot) => {
    const h = bot.hang,
      reached = h?.reach || 0,
      closed = h?.close || 0,
      up = h?.up || 0;
    const travel = hh
      ? reached - up
      : (bot.dock.z - 0.004 - seat + 0.055) * reached - up;
    mast.forEach((arm, i) => (arm.position.z = (travel * (i + 1)) / stages));
    lift.position.z = seat + travel;
    cables.position.z = (0.25 + seat + travel) / 2;
    cables.scale.z = seat + travel - 0.25;
    winch.rotation.y = travel / 0.032;
    jaws.forEach((hand, i) => {
      if (hh) hand.position.x = (i * 2 - 1) * (0.217 - 0.03 * closed);
      else hand.position.x = base + 0.224 * reached;
    });
  });
}
