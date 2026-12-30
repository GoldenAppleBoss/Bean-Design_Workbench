// BioTurret R4F. STEP +X intake, +Z up, mm. All display transforms read live mechanism state.
import * as T from "three";
import { dogStroke } from "./bio-barn.mjs";
import { parkYaw, localSeed } from "./r4/launcher.mjs";
import { installSponsorArt } from "./bioturret-r4/R4B/panels/sponsor-bioturret.mjs";

const mm = 0.001,
  turn = Math.PI / 180,
  legMax = Math.acos(1 - 258 / 218),
  pivot = [-194, 0, 0];
const { sin, cos, PI, sqrt, asin } = Math;
const cache = new WeakMap(),
  prepared = new WeakMap();
const yAxis = (x, z, driver, ratio = 1) => [[x, 0, z], "y", driver, ratio];
const added = {
  DeployGear: yAxis(-15, 499.59968838518, "deployAngle", 3),
  DeployMotor: yAxis(-15, 499.59968838518, "deployAngle", 75),
};
const bank = { Upper: 0, Left: 1, Right: 2 };
const replacements = {
  7257: "Link0R",
  7624: "Link0L",
  7283: "TruckR",
  7650: "TruckL",
};
const linked = {
  5001: "Upper index",
  5002: "Lower index",
  5003: "Door return",
};
const fold = (o) => -101.5 * turn * (1 - T.MathUtils.clamp(o.mouth ?? 0, 0, 1));
const leg = (o) => legMax * (o.leg || 0);
const head = (o) => (o.r4?.h?.head.q ?? o.turretYaw ?? parkYaw) - parkYaw;
const grip = (o) => o.r4?.h?.grip.q ?? o.shuttleYaw ?? 0;
const tip = (o) =>
  T.MathUtils.clamp(
    (o.r4?.h?.s.open ?? o.guideOpen ?? 0.146) * 1000 - 136.5,
    -9.5,
    9.5,
  );

// The local long axis of the football mesh is +Y. Pitch about X precedes the
// rotation about the long axis. Keep both lower pieces and the upper piece in
// their solver frames until the match removes or launches them.
export function r4HeldSeeds(b) {
  const { h, pickup } = b.r4;
  const points = [...pickup.seeds];
  const p = localSeed(h, b);
  if (p) points.push(p);
  return points.map((v) => ({
    ...v,
    q: new T.Quaternion().setFromEuler(
      new T.Euler(v.pitch || 0, v.theta || 0, v.yaw || 0, "ZXY"),
    ),
  }));
}

function decode(blob, stage, count) {
  const bytes = blob instanceof Uint8Array ? blob : new Uint8Array(blob);
  const bad = () => {
    throw Error("Unexpected BioTurret R4F asset · " + stage);
  };
  if (bytes.length < 12) bad();
  const io = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (io.getUint32(0) !== 0x42545232) bad();
  const text = io.getUint32(4, true),
    total = io.getUint32(8, true),
    base = 12 + Math.ceil(text / 4) * 4;
  if (base + total !== bytes.length) bad();
  const metadata = JSON.parse(
    new TextDecoder().decode(bytes.subarray(12, 12 + text)),
  );
  if (metadata.stage !== stage || metadata.items.length !== count) bad();
  const start = base + bytes.byteOffset;
  const meshes = metadata.bank.map(([off, n, count, width, q]) => {
    const faces = off + Math.ceil((n * 6) / 4) * 4;
    if (
      !n ||
      count % 3 ||
      ![2, 4].includes(width) ||
      faces + count * width > total ||
      q < 1
    )
      bad();
    const Index = width === 2 ? Uint16Array : Uint32Array;
    return {
      n,
      q,
      p: new Int16Array(bytes.buffer, start + off, 3 * n),
      index: new Index(bytes.buffer, start + faces, count),
    };
  });
  return { ...metadata, meshes };
}

// Local launcher +X points rearward at zero yaw. The native STEP is parked at
// +94.8 degrees. Axis positions below use the same installed stock datums.
function rotaryAxes(motion, rows) {
  const axes = { ...motion.axes, ...added };
  for (const [k, [x, z, f]] of Object.entries(motion.inputAxes))
    axes["in." + k] = yAxis(
      x,
      z,
      k === "R" || k === "D" ? "indexAngle" : "rollerAngle",
      // Pickup logs indexAngle at the 33.74 mm upper tire. D drives R from a 24.2 mm tire.
      k === "R" || k === "D" ? f * (33.74 / 24.2) : f,
    );
  axes["Upper index"][2] = "indexAngle";
  axes["Lower index"] = yAxis(27.9, 166.3, "lowerIndexAngle");
  axes["Door return"] = yAxis(
    288.59800660343353,
    163.39095119031705,
    "lowerIndexAngle",
    2.4,
  );
  for (const [, name, , , , , , , , , , , , , xyz] of rows) {
    if (/^[ULC]\d axle$/.test(name)) {
      axes[name.slice(0, 2)] = yAxis(
        xyz[0],
        xyz[2],
        name.startsWith("U") ? "turnAngle" : "lowerTurnAngle",
      );
    }
  }
  axes.top = yAxis(-288.5653936493, 164.3, "turnAngle");
  axes.outer = yAxis(-310, 210.00260330748, "lowerTurnAngle");
  const a = PI + parkYaw;
  const toNative = ([x, y, z]) => [
    x * cos(a) - y * sin(a),
    x * sin(a) + y * cos(a),
    z,
  ];
  function axis(name, at, dir, driver, ratio) {
    const point = toNative(at);
    point[0] -= 194;
    axes[name] = [point, toNative(dir), driver, ratio];
  }
  for (const [name, i] of Object.entries(bank)) {
    const y = [0, Math.SQRT1_2, -Math.SQRT1_2][i],
      z = [1, -Math.SQRT1_2, -Math.SQRT1_2][i];
    const L = cos(36 * turn),
      S = sin(36 * turn);
    axis(
      name,
      [145 * L - 112 * S * z, 112 * y, 580 + 145 * S + 112 * L * z],
      [y * S, z, -y * L],
      "fly" + i,
      -1,
    );
  }
  for (const side of [-1, 1]) {
    const lo = side < 0 ? "West" : "East",
      high = side < 0 ? "Port" : "Starboard";
    const i = side < 0 ? 0 : 1;
    axes[lo] = yAxis(-194 - side * 101, 384, "feed" + i, -side);
    axes[lo + " gear"] = yAxis(
      -194 - side * 101,
      400.875,
      "feed" + i,
      side / 2,
    );
    const u = sin(9 * turn),
      v = cos(9 * turn),
      x = -sqrt(39.375 ** 2 - 13.25 ** 2);
    axis(high, [43, side * 103, 492], [v, 0, -u], "feed" + (i + 2), -side);
    axis(
      high + " gear",
      [43 - u * x, side * (103 + 13.25), 492 - v * x],
      [v, 0, -u],
      "feed" + (i + 2),
      side / 6,
    );
    axes[side < 0 ? "Grip yaw" : "Launch yaw"] = [
      [-194, side * 196.2, 0],
      "z",
      side < 0 ? "grip" : "head",
      -158.75 / 38.1,
    ];
  }
  return axes;
}

function binding([id, name, , link, spin]) {
  const n = id.slice(2),
    num = Number(n);
  if (id.startsWith("RD")) {
    const code = name.slice(0, 4);
    link = replacements[code] || "Base";
    spin =
      linked[code] ||
      linked[name.split(" ")[2]] ||
      (/^[UL]2 index [UL]2 /.test(name) ? name.slice(0, 2) : "");
  } else if (id.startsWith("RF")) {
    if (num < 154 && !name.includes("bearing")) spin = name.slice(0, 2);
    else if (num >= 154 && num <= 216 && !name.includes("timing loop"))
      spin = name.split(" ")[1];
    else if (num >= 238 && num <= 246) spin = "top";
    else if (num === 247 || num === 248) spin = "U0";
    else if (num >= 260 && num <= 268) spin = "outer";
    else if (num === 269 || num === 270) spin = "C3";
  } else if (id.startsWith("RH")) {
    const tipMatch = /^Tip (-?1) (.*)/.exec(name);
    const [first, second] = name.split(" ");
    if (tipMatch) {
      const [, side, part] = tipMatch;
      const kind = /Face|return|run|elbow|wrist|pivot bar/.test(part)
        ? "slide"
        : /25T output|Horn|Spline retainer|swing/.test(part)
          ? part.includes("106.0 swing")
            ? "106"
            : "91.5"
          : "";
      if (kind) link = "Tip " + side + " " + kind;
    } else if (/^(Upper|Left|Right)(9|1[0-4])$/.test(first))
      spin = first.replace(/\d+$/, "");
    else if (
      second === "yaw" &&
      /Spline axle|compliant wheel|Retainer washer|Spline screw/.test(name)
    )
      spin = first + " yaw";
    else if (second === "turn") {
      if (
        /15T output|35A compliant wheel|output axle|pinion screw|pinion washer|inner spacer|outboard spacer|balance ring|flywheel screw/.test(
          name,
        )
      )
        spin = first;
      if (/90T input|stepped hub|gear washer|spline screw/.test(name))
        spin = first + " gear";
    } else if (second === "index") {
      if (/15T|Spindle|35A grip wheel|Pinion|hub shim| spacer/.test(name))
        spin = first;
      if (/30T|Servo arbor|Servo washer|Servo screw/.test(name))
        spin = first + " gear";
    }
  }
  return { link, spin };
}

function split(model, team, inspect) {
  const groups = new Map(),
    ids = [];
  let triangles = 0,
    dry = 0,
    total = 0,
    sourced = 0;
  for (const [
    id,
    label,
    assembly,
    oldLink,
    oldSpin,
    paint,
    mat,
    g,
    review,
    role,
    origin,
    supplier,
    reference,
    k,
    xyz,
  ] of model.items) {
    const { link, spin } = binding([id, label, assembly, oldLink, oldSpin]);
    const podMatch = label.match(
      /^(Front|Rear) ([RL]) .*MK5n[AB] (steering fork|wheel and tread)$/,
    );
    const pod = podMatch
      ? 2 * Number(podMatch[1] === "Front") + Number(podMatch[2] === "L")
      : -1;
    const glass = mat === "PC" || mat === "Polycarbonate";
    const key = inspect ? id : [link, spin, pod, +glass].join("/");
    if (!groups.has(key))
      groups.set(key, { link, spin, pod, glass, parts: [], v: 0, t: 0 });
    const batch = groups.get(key);
    const buf = model.meshes[k];
    if (!buf || (spin && !model.axes[spin]))
      throw Error("Unbound R4F part " + id);
    const color =
      !inspect && /Bumper cover|Energy absorber|welt/.test(label)
        ? team
        : paint;
    const record = {
      studyId: id,
      start: 0,
      label,
      drawing: "BioTurret-R4F-" + id,
      assembly,
      link,
      spin,
      mat,
      g,
      review,
      origin,
      supplier,
      reference,
    };
    batch.parts.push({ buf, xyz, color, record });
    batch.v += buf.n;
    batch.t += buf.index.length;
    triangles += buf.index.length / 3;
    total += g;
    if (role === "dry") dry += g;
    if (
      origin.startsWith("supplier") ||
      origin === "catalog" ||
      origin === "vendor assembly"
    )
      sourced++;
    ids.push(id);
  }
  if (
    ids.length !== 2472 ||
    new Set(ids).size !== 2472 ||
    Math.abs(dry - 50634.191915) > 0.01
  )
    throw Error("Incorrect R4F inventory");
  const meshes = [];
  for (const { link, spin, pod, glass, parts, v, t } of groups.values()) {
    const geo = new T.BufferGeometry(),
      p = new Float32Array(3 * v),
      i = v < 65536 ? new Uint16Array(t) : new Uint32Array(t);
    const rgb = new Uint8Array(3 * v),
      col = new T.Color();
    let offset = 0,
      j = 0;
    for (const { buf, xyz, color } of parts) {
      col.set(color);
      const a = buf.p,
        scale = mm / buf.q,
        x = mm * xyz[0],
        y = mm * xyz[1],
        z = mm * xyz[2];
      const cr = Math.round(col.r * 255),
        cg = Math.round(col.g * 255),
        cb = Math.round(col.b * 255);
      for (let k = 0, k0 = offset * 3; k < a.length; k += 3, k0 += 3) {
        p[k0] = x + scale * a[k];
        p[k0 + 1] = y + scale * a[k + 1];
        p[k0 + 2] = z + scale * a[k + 2];
        rgb[k0] = cr;
        rgb[k0 + 1] = cg;
        rgb[k0 + 2] = cb;
      }
      for (let k = 0; k < buf.index.length; k++) i[j++] = offset + buf.index[k];
      offset += buf.n;
    }
    geo.setAttribute("position", new T.BufferAttribute(p, 3));
    geo.setAttribute("color", new T.BufferAttribute(rgb, 3, true));
    geo.setIndex(new T.BufferAttribute(i, 1));
    geo.computeVertexNormals();
    meshes.push({ link, spin, pod, glass, geo, rec: parts[0].record });
  }
  return {
    meshes,
    meta: {
      version: "R4F",
      fixed: false,
      occurrences: ids.length,
      count: ids.length,
      triangles,
      massKg: total / 1000,
      dryKg: dry / 1000,
      estimatedDryKg: (dry + 1388) / 1000,
      sourced,
      source: model.source,
    },
  };
}

async function assembly(bin, inspect) {
  const file = inspect ? "r4" : "match";
  const [host, module, panels] = await Promise.all(
    [
      [inspect ? "host" : "lite", "match", 1754],
      [file, inspect ? "R4B powered feed" : "R4B match", 682],
      ["panels", "R4B sponsor fit", 36],
    ].map(async ([name, stage, n]) =>
      decode(await bin("bioturret-r4/" + name), stage, n),
    ),
  );
  const source = { ...host.source, ...module.source, ...panels.source };
  for (const [key, digest] of Object.entries({
    "frame.step.gz": "a03ce03f6bf0a627",
    "B-yaw.step": "5f7e66d7809049e7",
    "B-fixed.step": "2116c867168d3863",
    "drive.step": "0f4ef7aa6566de6a",
    "R4B-sponsors.step": "172814202ba7afcc",
  })) {
    if (!source[key]?.startsWith(digest))
      throw Error("Unexpected R4F revision of " + key);
  }
  const items = [],
    meshes = [];
  for (const part of [host, module, panels]) {
    for (const row of part.items) {
      const r = row.slice();
      r[1] = r[1].replaceAll("\uFFFD", "·");
      r[r.length - 2] += meshes.length;
      items.push(r);
    }
    meshes.push(...part.meshes);
  }
  return {
    items,
    meshes,
    source,
    motion: host.motion,
    axes: rotaryAxes(host.motion, module.items),
  };
}

function drive(o, driver, pod) {
  const h = o.r4?.h,
    up = o.r4?.pickup;
  if (driver === "head") return head(o);
  if (driver === "grip") return grip(o);
  if (driver === "deployAngle") return fold(o);
  if (driver === "liftLeg") return leg(o);
  if (driver === "track") return -(o.trackTravel || 0) / (0.15 / (2 * PI));
  if (driver === "wheel") return o.pods?.[pod]?.roll ?? o.roll;
  if (driver.startsWith("fly"))
    return h?.s.motors[Number(driver[3])].angle ?? o.flyAngle;
  if (driver.startsWith("feed")) {
    return h?.s.M[Number(driver[4])].angle;
  }
  return up?.[driver] ?? o[driver];
}

export async function r4Robot(b, bin, skin, colors, inspect = false) {
  if (!cache.has(bin)) cache.set(bin, new Map());
  const table = cache.get(bin),
    lod = inspect ? "inspect" : "match";
  if (!table.has(lod))
    table.set(
      lod,
      assembly(bin, inspect).catch((e) => {
        table.delete(lod);
        throw e;
      }),
    );
  const data = await table.get(lod);
  if (!prepared.has(data)) prepared.set(data, new Map());
  const team = colors?.[b.team] ?? 0x235cb4;
  const key = inspect ? "cad" : team;
  const byConfig = prepared.get(data);
  if (!byConfig.has(key)) byConfig.set(key, split(data, team, inspect));
  const { meshes, meta } = byConfig.get(key);
  const root = new T.Group(),
    frames = new Map(),
    updates = [];
  root.name = "BioTurret R4F";
  root.userData.bioTurret = { ...meta };
  root.userData.bio = root.userData.bioTurret;
  const solid = skin.clone();
  solid.vertexColors = true;
  solid.flatShading = false;
  const glass = solid.clone();
  glass.transparent = true;
  glass.opacity = 0.42;
  glass.depthWrite = false;
  function frame(id, parent, center, update) {
    if (!frames.has(id)) {
      const a = new T.Group(),
        g = new T.Group();
      a.name = id;
      a.position.fromArray(center).multiplyScalar(mm);
      g.position.copy(a.position).negate();
      parent.add(a);
      a.add(g);
      frames.set(id, g);
      updates.push((o) => update(a, o));
    }
    return frames.get(id);
  }
  const J = data.motion.J;
  const launcher = frame(
    "Shooter azimuth",
    root,
    pivot,
    (a, o) => (a.rotation.z = head(o)),
  );
  const receiver = frame(
    "Receiver azimuth",
    root,
    pivot,
    (a, o) => (a.rotation.z = grip(o)),
  );
  const links = new Map([
    ["head", launcher],
    ["grip", receiver],
    ["Base", root],
    ["fixed", root],
  ]);
  function carrier(link) {
    if (links.has(link)) return links.get(link);
    const sign = link.endsWith("L") ? 1 : -1;
    let parent;
    if (link === "input")
      parent = frame(
        "Slapdown",
        root,
        [J[0], 0, J[1]],
        (a, o) => (a.rotation.y = fold(o)),
      );
    else if (link.startsWith("Truck"))
      parent = frame(link, root, [0, 0, 0], (a, o) =>
        a.position.set(
          0,
          sign * 0.218 * sin(leg(o)),
          0.218 * (cos(leg(o)) - 1),
        ),
      );
    else if (link.startsWith("Link"))
      parent = frame(
        link,
        root,
        link[4] === "0" ? [0, sign * 267, 240] : [0, sign * 294, 194],
        (a, o) => (a.rotation.x = -sign * leg(o)),
      );
    else if (/^(Lift|Tread)(Dog|Spring)/.test(link))
      parent = frame(link, root, [0, 0, 0], (a, o) => {
        const tread = link.startsWith("Tread"),
          spring = link.includes("Spring");
        const s = dogStroke(tread, o.leg || 0, o.trackTravel || 0);
        a.scale.z = spring ? 1 - s / 18 : 1;
        const dz = spring
          ? (tread ? 0.3764734012447073 : 0.304) * (1 - a.scale.z)
          : s * mm;
        a.position.set(
          0,
          tread ? sign * 0.218 * sin(leg(o)) : 0,
          dz + (tread ? 0.218 * (cos(leg(o)) - 1) : 0),
        );
      });
    else if (link.startsWith("Tip ")) {
      const [, sign, arm] = link.split(" "),
        side = Number(sign);
      if (arm === "slide")
        parent = frame(link, receiver, [0, 0, 0], (a, o) => {
          const d = tip(o);
          a.position.set(
            0,
            side * (d - 9.5) * mm,
            mm * (sqrt(625 - 9.5 ** 2) - sqrt(625 - d * d)),
          );
        });
      else
        parent = frame(
          link,
          receiver,
          [-194, side * Number(arm), 425.1246621596944],
          (a, o) => {
            a.rotation.x = -side * (asin(9.5 / 25) - asin(tip(o) / 25));
          },
        );
    }
    // Rolling elements travel with their respective cages between the races.
    else if (link === "Index LYDL rolling")
      parent = frame(
        link,
        root,
        pivot,
        (a, o) => (a.rotation.z = 0.5 * grip(o)),
      );
    else if (link === "Aim LYDL rolling")
      parent = frame(
        link,
        root,
        pivot,
        (a, o) => (a.rotation.z = 0.5 * (head(o) + grip(o))),
      );
    else throw Error("No R4F frame for " + link);
    links.set(link, parent);
    return parent;
  }
  for (const { geo, glass: clear, link, spin, pod, rec } of meshes) {
    let parent = carrier(link);
    if (pod >= 0)
      parent = frame(
        "Steer " + pod,
        parent,
        [pod >= 2 ? 288.925 : -288.925, pod % 2 ? 288.925 : -288.925, 50.8],
        (a, o) => (a.rotation.z = o.pods?.[pod]?.angle ?? 0),
      );
    if (spin) {
      const [center, axis, driver, mul] = data.axes[spin];
      const vector = Array.isArray(axis)
        ? new T.Vector3().fromArray(axis).normalize()
        : null;
      parent = frame(link + " " + spin, parent, center, (a, o) => {
        const angle = mul * (drive(o, driver, pod) || 0);
        if (vector) a.quaternion.setFromAxisAngle(vector, angle);
        else a.rotation[axis] = angle;
      });
    }
    const obj = new T.Mesh(geo, clear ? glass : solid);
    obj.name = rec.label;
    if (inspect) obj.userData.records = [{ ...rec }];
    parent.add(obj);
  }
  const art = installSponsorArt(T, carrier, mm);
  if (inspect)
    for (const decal of art) {
      const sheet = root.getObjectByName(
        decal.userData.skin + " Sponsor sheet",
      );
      sheet.userData.accessory = true;
      sheet.add(decal);
    }
  root.tick = (o) => {
    for (const run of updates) run(o);
  };
  root.tick(b);
  return root;
}
