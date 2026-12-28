import "../crystal/stickers.js";
import "../sponsor-panels.js";
import "../sponsor-dumper.js";
import * as T from "three";
import { f3 } from "./dumper-f3.mjs";
import DF from "../dumper-f3/motion.js";

// CAD uses inches and mesh vertices in thousandths of an inch. Bake the rest
// pose once per rigid link, retaining the source triangles and per-part colour.
const inch = 0.0254,
  metres = (n) => inch * n,
  cache = new WeakMap();
function beltTrace(p, vertices) {
  if (
    (!p.source?.includes("Generic Belt") &&
      !(p.id.endsWith(".kick.belt") || p.id === "kicker.low.r.loop")) ||
    vertices.length % 12
  )
    return;
  // The fitted backing uses four corners per section (inner, outer, outer,
  // inner). The inspector expects an XZ centreline in local millimetres.
  const beltPath = [];
  for (let i = 3; i < vertices.length; i += 12)
    beltPath.push([vertices[i] * inch, vertices[i + 2] * inch]);
  const [shaft, radius] = p.id.startsWith("fold_belt")
    ? ["fold", (15 * 5) / (2 * Math.PI * 25.4)]
    : p.id === "trim.belt"
      ? ["trim", 0.495]
      : p.id.endsWith(".kick.belt") || p.id === "kicker.low.r.loop"
        ? ["kicker", (15 * 5) / (2 * Math.PI * 25.4)]
        : p.id.includes("pickup")
          ? ["pickup", (24 * 5) / (2 * Math.PI * 25.4)]
          : p.id.includes("primer")
            ? ["primer", 0.621]
            : [p.bankDrive || (p.pos[0] > 5 ? "bank1" : "bank2"), 0.464];
  // Positive shaft rotation around Y runs against the fitted ring order.
  return { beltPath, beltTravel: (b) => -rotation[shaft](b) * radius * inch };
}
function geometry(rows, mesh, inspect, tint) {
  let nv = 0,
    nt = 0;
  for (const p of rows) {
    const [v, t] = mesh[p.mesh];
    nv += v.length;
    nt += t.length;
  }
  const xyz = new Float32Array(nv),
    rgb = new Float32Array(nv);
  const index = nv / 3 > 65535 ? new Uint32Array(nt) : new Uint16Array(nt);
  const color = new T.Color(),
    point = new T.Vector3(),
    angles = new T.Euler(),
    matrix = new T.Matrix4();
  const records = inspect ? [] : null;
  let a = 0,
    b = 0;
  for (const p of rows) {
    const [v, t] = mesh[p.mesh],
      center = p.pos.map(metres);
    if (records)
      records.push({
        start: b * 3,
        studyId: p.id,
        label: p.label,
        assembly: p.group,
        source: p.source,
        material: p.material,
        center,
        angle: p.angle,
        size: p.size.map(metres),
        ...beltTrace(p, v),
      });
    matrix.makeRotationFromEuler(angles.set(...p.angle)).setPosition(...center);
    color.set(tint ?? p.color);
    const base = a / 3;
    for (const j of t) index[b++] = base + j;
    for (let j = 0; j < v.length; j += 3, a += 3) {
      point
        .fromArray(v, j)
        .multiplyScalar(inch / 1000)
        .applyMatrix4(matrix)
        .toArray(xyz, a);
      color.toArray(rgb, a);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(xyz, 3));
  g.setAttribute("color", new T.BufferAttribute(rgb, 3));
  g.setIndex(new T.BufferAttribute(index, 1));
  // The Playground inspector splits its batches by non-indexed vertex range.
  return { geometry: inspect ? g.toNonIndexed() : g, records };
}

// The original F3 assembly labels each wheel component by module and part.
// Rebuilt modules can instead supply their module index and joint directly.
function wheelLink(p) {
  // SDS identifies each component explicitly, including its fixed base.
  // A case with no joint must stay put, even when its ID contains "wheel".
  if (Number.isInteger(p.module)) return [p.module, p.joint];
  if (p.spin === "drive" || p.spin === "steer")
    return [(p.pos[0] > 0 ? 2 : 0) + (p.pos[1] > 0 ? 1 : 0)];
  const match = /^sw(AR|AL|FR|FL)_(.+)$/.exec(p.id);
  if (!match) return [];
  const module = ["AR", "AL", "FR", "FL"].indexOf(match[1]),
    part = match[2];
  if (
    /^(tire|wheel|web|shaft|bevel|face|(inner|outer)(shoulder|lock|rivet|hub|bush))/.test(
      part,
    )
  )
    return [module, "wheel"];
  if (/^(inner|outer|drop|input|driveCap|fillet|race|flange|crown)/.test(part))
    return [module, "steer"];
  return [];
}
function batches(data, inspect, colors) {
  if (!inspect && cache.has(data)) return cache.get(data);
  const assembly = JSON.parse(new TextDecoder().decode(data)),
    { parts, mesh, replay } = assembly,
    links = new Map(),
    axes = [];
  globalThis.BeanPanels.blacken(parts);
  const leaves = new Set(globalThis.BeanDumperPanels.map((p) => p.mountId));
  // The match rig is visual only. Engineering checks opt into CAD contacts explicitly.
  for (const p of parts) {
    const [module, joint] = wheelLink(p);
    // A gear, spacer or tread may have its own CAD origin. Each SDS fork and
    // wheel instead shares the steering axis at the centre of the tread.
    if (p.axle) axes[module] = p.axle;
    else if (
      joint === "wheel" &&
      p.module == null &&
      (!axes[module] || p.id.endsWith("_tire"))
    )
      axes[module] = p.pos;
    const frame =
      module != null || ["Swerve", "Chassis", "Bumpers"].includes(p.group);
    const tint =
      !inspect &&
      p.group === "Bumpers" &&
      ["#d62942", "#a61934"].includes(p.color);
    const vertical = p.spin === "drive" || p.spin === "steer";
    const edge = p.edge && !inspect ? p.mesh + ":" + p.color : p.edge;
    const key = [
      leaves.has(p.id) ? p.id : null,
      p.motion,
      p.shoe,
      p.fourbar,
      edge,
      p.pitchIndex,
      p.slide,
      p.spin,
      p.spin && p.pos[0],
      p.spin && p.pos[2],
      vertical && p.pos[1],
      vertical && p.angle,
      module,
      joint,
      p.alpha,
      frame,
      tint,
    ].join(":");
    if (!links.has(key))
      links.set(key, { rows: [], module, joint, frame, tint });
    links.get(key).rows.push(p);
  }
  const result = [];
  for (const { rows, module, joint, frame, tint } of links.values()) {
    if (joint && !axes[module])
      throw Error("Missing wheel centre for module " + module);
    // Identical cord blanks share a draw call in live play. The inspector
    // retains every individual strand for picking, measurement and export.
    const spans = rows[0].edge && !inspect ? rows : null;
    const variants = tint
      ? colors.map((c) => geometry(rows, mesh, false, c))
      : [geometry(spans ? [rows[0]] : rows, mesh, inspect)];
    result.push({
      variants,
      frame,
      module,
      joint,
      axis: axes[module],
      p: rows[0],
      spans,
    });
  }
  const model = {
    links: result,
    replay: inspect ? replay : null,
    profile: assembly.profile,
  };
  if (!inspect) cache.set(data, model);
  return model;
}

const rotation = {
  pickup: (b) => b.roller,
  kicker: (b) => -b.roller,
  bank1: (b) => -b.belt,
  bank2: (b) => -(b.rearBelt ?? (b.belt * f3.bank2) / f3.bank1),
  primer: (b) => -(b.primer ?? (b.belt * f3.primer) / f3.bank1),
  tower: (b) => (b.belt * 108) / f3.bank1,
  idler: (b) => (-b.belt * 108) / f3.bank1,
  drum: (b) => -b.rotor,
  live: (b) => 2 * b.rotor,
  motor: (b) => (b.rotor * 80) / 48,
  fold: (b) => -1.5 * b.hopper.angle,
  foldMotor: (b) => -30 * b.hopper.angle,
  trim: (b) => 17.5 * b.hoodAngle,
};
export function dumperRig(data, bot, updates, { skin, colors, inspect }) {
  const root = new T.Group(),
    materials = new Map(),
    pivots = new Map();
  // Rebase the CAD frame about each bearing, preserving nested shaft axes on
  // the collector and live hood throughout their full travel.
  function pivot(parent, name, axis, update) {
    // The fixed motor and moving intake share a shaft line, but only the
    // pulleys inherit the pickup fold. A joint is local to its parent.
    const key = parent.id + ":" + name;
    if (pivots.has(key)) return pivots.get(key);
    const link = new T.Group(),
      rest = new T.Group();
    link.name = name;
    link.position.set(...axis.map(metres));
    rest.position.copy(link.position).negate();
    parent.add(link);
    link.add(rest);
    pivots.set(key, rest);
    updates.push((b) => update(link, b));
    return rest;
  }
  const { links, replay, profile } = batches(data, inspect, colors);
  // The inspector stores vertices in the deployed assembly frame. Undo that
  // bind pose for each span, then stretch its local X axis between the two
  // actual knots. Keep the same profile and net coordinates as the solver.
  const rotationAt = new T.Euler(),
    stretch = new T.Vector3();
  let strand;
  updates.push(({ hopper: h }) => {
    strand = DF.placement(
      { profile },
      {
        wall: h.front / inch,
        crown: Math.max(0, h.crown - f3.rim) / inch,
        net: h.net,
      },
    );
  });
  // One motion track serves corresponding links on both sides. The links
  // start at each pitch pin with the plate extending to the following one.
  const chainRest = DF.chainPath(0);
  let chain = chainRest,
    chainAngle = 0;
  if (replay) bot.hopperReplay = replay;
  for (const { variants, p, module, joint, frame, axis, spans } of links) {
    const { geometry, records } = variants[bot.team] || variants[0];
    if (p.alpha && !materials.has(p.alpha))
      materials.set(
        p.alpha,
        Object.assign(skin.clone(), {
          transparent: true,
          depthWrite: false,
          opacity: p.alpha,
          forceSinglePass: true,
        }),
      );
    const material = materials.get(p.alpha) || skin;
    const body = spans
      ? new T.InstancedMesh(geometry, material, spans.length)
      : new T.Mesh(geometry, material);
    if (records) body.userData.records = records;
    if (frame) body.userData.frame = true;
    let parent = root;
    if (joint) {
      parent = pivot(root, "Swerve " + module, axis, (link, b) => {
        const pod = b.pods?.[module];
        if (pod) {
          link.rotation.z = pod.angle ?? 0;
          return;
        }
        const u =
          b.vx * Math.cos(b.a) +
          b.vy * Math.sin(b.a) -
          b.omega * axis[1] * inch;
        const v =
          b.vy * Math.cos(b.a) -
          b.vx * Math.sin(b.a) +
          b.omega * axis[0] * inch;
        if (Math.hypot(u, v) > 0.075) link.rotation.z = Math.atan2(v, u);
      });
      if (joint === "wheel")
        parent = pivot(
          parent,
          "Wheel " + module,
          axis,
          (link, b) =>
            (link.rotation.y =
              b.pods?.[module]?.roll ?? (b.meters || 0) / 0.0508),
        );
    } else if (p.motion === "chain") {
      const start = chainRest[p.pitchIndex];
      parent = pivot(
        root,
        "Fold chain " + p.pitchIndex,
        [start.x, 0, start.z],
        (link, b) => {
          if (chainAngle !== b.hopper.angle) {
            chainAngle = b.hopper.angle;
            chain = DF.chainPath(chainAngle);
          }
          const step = chain[p.pitchIndex];
          link.position.set(step.x * inch, 0, step.z * inch);
          link.rotation.y = step.angle - start.angle;
        },
      );
    } else if (p.motion === "arm")
      parent = pivot(
        root,
        "Intake pivot",
        [12, 0, 9],
        (link, b) => (link.rotation.y = -b.hopper.angle),
      );
    else if (p.motion === "hood")
      parent = pivot(
        root,
        "Hood sector",
        [-8.24, 0, 14.96],
        (link, b) => (link.rotation.y = -b.hoodAngle),
      );
    else if (p.motion === "pinion")
      parent = pivot(
        root,
        "Hood pinion",
        [1.02859, 0, 14.79822],
        (link, b) => (link.rotation.y = 17.5 * b.hoodAngle),
      );
    else if (p.edge) {
      const inverse = new T.Matrix4()
        .makeRotationFromEuler(new T.Euler(...p.angle))
        .setPosition(...p.pos.map(metres))
        .invert();
      function place(cord, matrix) {
        const {
          pos: [x, y, z],
          angle,
          scale,
        } = strand(cord);
        return matrix
          .makeRotationFromEuler(rotationAt.set(...angle))
          .scale(stretch.set(scale, 1, 1))
          .setPosition(x * inch, y * inch, z * inch)
          .multiply(inverse);
      }
      if (spans) {
        const matrix = new T.Matrix4();
        body.instanceMatrix.setUsage(T.DynamicDrawUsage);
        body.frustumCulled = false;
        updates.push(() => {
          for (let i = 0; i < spans.length; i++)
            body.setMatrixAt(i, place(spans[i], matrix));
          body.instanceMatrix.needsUpdate = true;
        });
      } else {
        body.matrixAutoUpdate = false;
        updates.push(() => {
          place(p, body.matrix);
          body.matrixWorldNeedsUpdate = true;
        });
      }
    } else if (p.slide)
      parent = pivot(
        root,
        "Hopper slide " + p.slide,
        [0, 0, 0],
        (link, b) => (link.position.x = (b.hopper.front - f3.deploy) * p.slide),
      );
    if (p.fourbar)
      parent = pivot(
        parent,
        "Kicker linkage",
        [DF.shoe.ax, 0, DF.shoe.az],
        (link, b) => (link.rotation.y = -DF.linkage(b.hopper.angle).rod),
      );
    if (p.shoe)
      parent = pivot(
        parent,
        "Kicker shoe",
        [DF.shoe.x, 0, DF.shoe.z],
        (link, b) => (link.rotation.y = -DF.linkage(b.hopper.angle).toe),
      );
    if (p.spin === "drive" || p.spin === "steer") {
      // In the CAD reference both motor shafts turn about their own local Z.
      // The match scales each independently by that corner's wheel travel or yaw.
      const z = new T.Vector3(0, 0, 1).applyEuler(new T.Euler(...p.angle));
      parent = pivot(
        parent,
        [p.spin, ...p.pos, ...p.angle].join(" "),
        p.pos,
        (link, b) => {
          const pod = b.pods?.[module],
            roll = pod?.roll ?? (b.meters || 0) / 0.0508;
          const turn =
            p.spin === "drive"
              ? (roll * 0.0508 * 100) / f3.speed
              : (pod?.angle ?? 0) * 30;
          link.quaternion.setFromAxisAngle(z, turn);
        },
      );
    } else if (p.spin) {
      const [x, , z] = p.pos;
      parent = pivot(
        parent,
        [p.spin, x, z].join(" "),
        [x, 0, z],
        (link, b) =>
          (link.rotation.y =
            (b.contactAngles?.[DF.shaft(p)] ?? rotation[p.spin](b)) +
            (p.shoe && p.spin === "kicker"
              ? DF.linkage(b.hopper.angle).toe
              : 0)),
      );
    }
    const leaf = globalThis.BeanDumperPanels.find(
      (panel) => panel.mountId === p.id,
    );
    if (leaf) body.add(globalThis.BeanPanels.mark(T, leaf, inch));
    parent.add(body);
  }
  return root;
}
