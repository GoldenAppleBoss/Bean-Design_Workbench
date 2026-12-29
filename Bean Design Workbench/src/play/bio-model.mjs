import "../crystal/stickers.js";
import "../sponsor-panels.js";
import "../sponsor-biobean.js";
import { loadBio } from "./bio-load.mjs";
import liners from "./bio-liners.json" with { type: "json" };
import { serviceFrames } from "./bio-service.mjs";
import { selectBio, currentBio } from "./bio-version.mjs";
// BioBean. mm, Z up, +X forward. Same definition as the analytical STEP.
// Keep per-occurrence identities in inspection and batch by rigid link in play.
import * as T from "three";
const data = new Map(),
  rigs = new Map(),
  d = Math.PI / 180;
function prep(p, team, inspect) {
  const buckets = new Map(),
    tally = {};
  for (const [id, name, system, k, paint, mat, link, spin, m, g] of p.parts) {
    const track = /^T\d+$/.test(spin),
      pc = mat === "Polycarbonate";
    const shield = name.startsWith("Barn shield");
    const phase = track ? (tally[spin] = (tally[spin] || 0) + 1) - 1 : 0;
    if (
      !inspect &&
      !shield &&
      (/SHCS|BHCS|Flanged bearing|shank|washer|fastener|socket|Rim screw|Bearing shield|Inner race|Beam shim|indicator|lever|rivet|Bearing OD|Tire lock|collar/.test(
        name,
      ) ||
        (track && phase % 8))
    )
      continue;
    // The R / L fork and wheel share a yaw pivot, but only the tire rolls.
    // Split these otherwise stationary fork meshes before batching.
    const corner = name.match(
      /^(Front|Rear) ([RL]) .*MK5n[AB] (steering fork|wheel and tread)$/,
    );
    const pod = corner
      ? 2 * Number(corner[1] === "Front") + Number(corner[2] === "L")
      : -1;
    const joint = track && !inspect ? "" : spin;
    const key = inspect ? id : [link, joint, pc, pod, shield].join(":");
    if (!buckets.has(key))
      buckets.set(key, {
        link,
        joint,
        pc,
        pod,
        phase,
        rec: {
          start: 0,
          studyId: id,
          label: name,
          drawing: "1833-26o-" + id,
          assembly: p.assemblies[system],
          review: p.review?.[id] ?? p.review?.[name],
          mat,
          g,
          link,
          spin,
        },
        positions: [],
        rgb: [],
        idx: [],
      });
    const { positions, rgb, idx } = buckets.get(key);
    const [a, b] = (!inspect && !shield && p.play?.[k]) || p.mesh[k],
      base = positions.length / 3;
    const c = new T.Color(
      !inspect && /Bumper cover|Energy absorber|welt/.test(name) ? team : paint,
    );
    for (let j = 0; j < a.length; j += 3) {
      const x = a[j] / 100,
        y = a[j + 1] / 100,
        z = a[j + 2] / 100;
      for (let h = 0; h < 12; h += 4)
        positions.push(
          (x * m[h] + y * m[h + 1] + z * m[h + 2] + m[h + 3]) * 0.001,
        );
      if (!inspect && joint && !track && x > 0 && Math.abs(y) < x * 0.1)
        rgb.push(1, 0.68, 0.2);
      else rgb.push(c.r, c.g, c.b);
    }
    for (const j of b) idx.push(base + j);
  }
  return [...buckets.values()].map(({ positions, rgb, idx, ...meta }) => {
    const geo = new T.BufferGeometry();
    for (const [n, v] of [
      ["position", positions],
      ["color", rgb],
    ])
      geo.setAttribute(n, new T.Float32BufferAttribute(v, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return { ...meta, geo };
  });
}
function trackPoint(points, f) {
  let s = (((f % 1) + 1) % 1) * points.at(-1)[2],
    j = 1;
  while (points[j][2] < s && j < points.length - 1) j++;
  const [x, z, t] = points[j - 1],
    [u, v, w] = points[j],
    r = (s - t) / (w - t);
  return [
    (x + r * (u - x)) * 0.001,
    0,
    (z + r * (v - z)) * 0.001,
    -Math.atan2(v - z, u - x),
  ];
}
import { dogStroke } from "./bio-barn.mjs";
export async function beanRobot(b, bin, skin, colors, inspect = false) {
  const version = inspect ? selectBio(b.bioRevision) : currentBio,
    file = "biobean" + version;
  if (!data.has(file))
    data.set(
      file,
      loadBio(file, bin)
        .then((model) => {
          if (version === 5.4)
            for (const part of model.parts) {
              const replacement = liners[part[0]];
              if (!replacement || part[1] !== "Internal Seed liner") continue;
              const k = part[3];
              model.mesh[k] = replacement;
              if (model.play) model.play[k] = replacement;
              part[1] = "Slapdown centering leaf";
              part[4] = "#168fa6";
              part[9] = Number(part[0]) === 4131 ? 105.968 : 107.884;
            }
          return model;
        })
        .catch((error) => {
          data.delete(file);
          throw error;
        }),
    );
  const p = await data.get(file),
    key = file + "-" + b.team + "-" + inspect;
  if (!rigs.has(key)) rigs.set(key, prep(p, colors[b.team], inspect));
  const root = new T.Group(),
    frames = new Map(),
    events = [];
  if (inspect)
    root.userData.bio = {
      version,
      count: p.solids || p.parts.length,
      occurrences: p.parts.length,
      massKg: p.parts.reduce((sum, part) => sum + part[9], 0) / 1000,
    };
  const glass = skin.clone();
  glass.transparent = true;
  glass.opacity = 0.4;
  glass.depthWrite = false;
  const tracks = p.tracks.map((path) => {
    let t = 0;
    return path.map(([x, z], i) => [
      x,
      z,
      i ? (t += Math.hypot(x - path[i - 1][0], z - path[i - 1][1])) : 0,
    ]);
  });
  function frame(name, parent, pivot, run) {
    const a = new T.Group(),
      g = new T.Group();
    a.position.fromArray(pivot);
    g.position.copy(a.position).negate();
    a.name = name;
    parent.add(a);
    a.add(g);
    events.push((o) => run(a, o));
    return g;
  }
  if (inspect) b.bioService = p.service;
  const service =
    inspect && p.service ? serviceFrames(p.service, root, frame) : null;
  for (const { link, joint, pc, pod, rec, geo, phase } of rigs.get(key)) {
    if (!frames.has(link)) {
      let l = root;
      if (link === "Lift")
        l = frame(
          "Pickup",
          root,
          [0.329, 0, 0.3335],
          (a, o) =>
            (a.rotation.y =
              ((o.mouth || 0) - 1) *
              (version >= 6.4 ? 155 : version >= 6 ? 136 : 160) *
              d),
        );
      if (link === "Pitch")
        l = frame(
          "Shooter",
          root,
          [-0.02374200471, 0, 0.37384179139],
          (a, o) => (a.rotation.y = (o.deploy || 0) * 33 * d),
        );
      const s = link.endsWith("L") ? 1 : -1,
        angle = (o) => (o.leg || 0) * Math.acos(1 - 258 / 218);
      if (link.startsWith("Truck"))
        l = frame("Barn carrier", root, [0, 0, 0], (a, o) =>
          a.position.set(
            0,
            s * 0.218 * Math.sin(angle(o)),
            0.218 * (Math.cos(angle(o)) - 1),
          ),
        );
      if (link.startsWith("Link"))
        l = frame(
          "Barn arm",
          root,
          link[4] === "0" ? [0, s * 0.267, 0.24] : [0, s * 0.294, 0.194],
          (a, o) => (a.rotation.x = -s * angle(o)),
        );
      if (/^(Lift|Tread)(Dog|Spring)/.test(link))
        l = frame(link, root, [0, 0, 0], (a, o) => {
          const tread = link.startsWith("Tread"),
            spring = link.includes("Spring");
          const stroke = dogStroke(tread, o.leg || 0, o.trackTravel || 0);
          a.scale.z = spring ? 1 - stroke / 18 : 1;
          const dz = spring
            ? (tread ? 0.3764734012447073 : 0.304) * (1 - a.scale.z)
            : stroke * 0.001;
          a.position.set(
            0,
            tread ? s * 0.218 * Math.sin(angle(o)) : 0,
            dz + (tread ? 0.218 * (Math.cos(angle(o)) - 1) : 0),
          );
        });
      frames.set(link, l);
    }
    let parent = service?.get(String(rec.studyId)) || frames.get(link);
    if (pod >= 0) {
      const k = "azimuth" + pod;
      const pivot = [
        pod >= 2 ? 0.288925 : -0.288925,
        pod % 2 ? 0.288925 : -0.288925,
        0.0508,
      ];
      if (!frames.has(k))
        frames.set(
          k,
          frame(k, parent, pivot, (a, o) => {
            a.rotation.z = o.pods?.[pod]?.angle ?? 0;
          }),
        );
      parent = frames.get(k);
    }
    if (joint) {
      const k = link + joint + ":" + phase;
      if (!frames.has(k)) {
        const axle = p.axes[joint];
        if (axle) {
          const [xyz, ax, drive, f] = axle;
          frames.set(
            k,
            frame(
              joint,
              parent,
              xyz.map((v) => v * 0.001),
              (a, o) => {
                const r = o.rollerAngle || 0;
                const angle =
                  drive === "fly"
                    ? o.flyAngle
                    : drive === "meter"
                      ? (o.meterAngle ?? r * 0.57)
                      : drive === "index"
                        ? (o.indexAngle ?? r * 0.57)
                        : drive === "liftLeg"
                          ? (o.leg || 0) * Math.acos(1 - 258 / 218)
                          : drive === "track"
                            ? -(o.trackTravel || 0) /
                              (version >= 3 ? 0.15 / (2 * Math.PI) : 0.0235)
                            : drive === "wheel"
                              ? (o.pods?.[pod]?.roll ?? o.roll)
                              : r;
                a.rotation[ax] =
                  joint === "Drum" && o.drumAngle != null
                    ? o.drumAngle
                    : f * (angle || 0);
              },
            ),
          );
        } else {
          const path = tracks[+joint.slice(1)],
            t = phase / 96,
            q = trackPoint(path, t);
          frames.set(
            k,
            frame("Crawler tread", parent, q, (a, o) => {
              const u = trackPoint(path, t - (o.trackTravel || 0) / 0.6096);
              a.position.fromArray(u);
              a.rotation.y = u[3] - q[3];
            }),
          );
        }
      }
      parent = frames.get(k);
    }
    const obj = new T.Mesh(geo, pc ? glass : skin);
    obj.name = rec.label;
    if (inspect) {
      obj.userData.records = [rec];
      const traction = rec.label === "Barn traction loop";
      // The 5.3 common belt is enclosed. Its pulleys turn inside the
      // physical covers. Only the working treads get motion witnesses.
      const enclosed = version >= 5.3 && link.startsWith("Truck") && !traction;
      if (
        !enclosed &&
        (traction ||
          ["Rise", "Bend", "Rear meter", "Index belt"].includes(rec.label) ||
          / belt$/.test(rec.label) ||
          (version >= 6.5 && / band$/.test(rec.label)))
      ) {
        // The outside loop is the convex hull of the extruded band in side view.
        const v = geo.attributes.position,
          pts = [];
        for (let j = 0; j < v.count; j++)
          pts.push(new T.Vector2(v.getX(j) * 1000, v.getZ(j) * 1000));
        pts.sort((a, b) => a.x - b.x || a.y - b.y);
        const half = (ps) => {
          const h = [];
          for (const q of ps) {
            while (h.length >= 2) {
              const a = h.at(-2),
                b = h.at(-1);
              if ((b.x - a.x) * (q.y - a.y) > (b.y - a.y) * (q.x - a.x)) break;
              h.pop();
            }
            h.push(q);
          }
          return h.slice(0, -1);
        };
        const path = half(pts).concat(half(pts.reverse()));
        geo.computeBoundingBox();
        const box = geo.boundingBox,
          mid = box.getCenter(new T.Vector3());
        const pick = link === "Lift",
          upper = mid.z > 0.25;
        const fly = rec.label === "Lower flywheel belt",
          remote =
            rec.label === "Remote meter belt" ||
            rec.label === "Upper companion belt";
        const crawler = link.startsWith("Truck");
        // Closed-loop travel is defined at the pitch line. The lower sleeve
        // and its transfer shaft run opposite the Lead, on 24T 3M pulleys.
        const feed = rec.label.endsWith(" band")
          ? -0.023199
          : rec.studyId === "4623"
            ? 36 / (1000 * Math.PI)
            : null;
        const speed =
          feed ??
          (crawler
            ? 24 / 30
            : fly
              ? 0.011937
              : remote
                ? rec.label.startsWith("Upper")
                  ? -0.011937
                  : 0.011937
                : rec.label === "162-3M-06 nose belt" ||
                    rec.label === "204-3M-09 side belt"
                  ? -36 / (1000 * Math.PI)
                  : rec.label.endsWith("5M-09 side belt")
                    ? -50 / (1000 * Math.PI)
                    : pick
                      ? -0.019099
                      : (/^(Upper|Lower) index/.test(rec.label)
                          ? rec.label.startsWith("Upper")
                            ? -1
                            : 1
                          : upper
                            ? -1
                            : 1) * 0.028648);
        // The side-view hull runs from -X to +X along its bottom.
        // During a rear-first climb the lower working face travels toward +X.
        if (traction && version >= 5.3) rec.barnTrace = true;
        Object.assign(rec, {
          beltPath: path.map((q) => q.toArray()),
          center: [0, mid.y, 0],
          size: box.getSize(new T.Vector3()).toArray(),
          bioDrive: crawler
            ? "trackTravel"
            : fly
              ? "flyAngle"
              : pick
                ? "rollerAngle"
                : link === "Pitch"
                  ? "meterAngle"
                  : "indexAngle",
          advance: traction
            ? version >= 5.3
              ? 1
              : -1
            : version >= 3
              ? speed
              : (pick || upper ? -0.02 : 0.035) * (pick ? 1 : upper ? 1.75 : 1),
        });
      }
    }
    parent.add(obj);
  }
  if (version === 6.7)
    for (const panel of globalThis.BeanBioPanels) {
      const mount = service?.get(panel.mountId) || frames.get(panel.link);
      if (!mount) throw Error("BioBean sponsor carrier missing " + panel.link);
      globalThis.BeanPanels.install(T, mount, panel, 0.001);
    }
  root.tick = (o) => {
    for (const f of events) f(o);
  };
  root.tick(b);
  return root;
}
import { staged } from "./cavern.mjs";
export async function beanField(bin, skin, id = "beforecore") {
  const { parts } = JSON.parse(new TextDecoder().decode(await bin(id))),
    group = new T.Group(),
    batches = new Map();
  const floors = [];
  for (const { name, color, positions, indices, opacity = 1 } of parts) {
    if (id === "crystal" && staged.includes(Number(name.slice(5)))) continue;
    const floor = name.match(/^silo-(north|south)-floor-(red|blue)-/);
    if (floor) {
      const g = new T.BufferGeometry();
      g.setIndex(indices);
      g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
      g.scale(0.001, 0.001, 0.001);
      g.computeVertexNormals();
      const mesh = new T.Mesh(
        g,
        new T.MeshStandardMaterial({ color, side: T.DoubleSide }),
      );
      group.add(mesh);
      floors.push({
        mesh,
        team: +(floor[2] === "blue"),
        side: floor[1] === "north" ? 1 : -1,
      });
      continue;
    }
    if (!batches.has(opacity)) batches.set(opacity, { p: [], c: [], i: [] });
    const { p, c, i } = batches.get(opacity),
      base = p.length / 3,
      rgb = new T.Color(color);
    for (let j = 0; j < positions.length; j += 3) {
      p.push(
        positions[j] / 1000,
        positions[j + 1] / 1000,
        positions[j + 2] / 1000,
      );
      c.push(rgb.r, rgb.g, rgb.b);
    }
    for (const k of indices) i.push(base + k);
  }
  for (const [opacity, { p, c, i }] of batches) {
    const g = new T.BufferGeometry();
    g.setIndex(i);
    g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    g.computeVertexNormals();
    const mat = skin.clone();
    if (opacity < 1) {
      mat.transparent = true;
      mat.opacity = opacity;
      mat.depthWrite = false;
    }
    group.add(new T.Mesh(g, mat));
  }
  if (!floors.length) return group;
  group.tick = (sim) => {
    for (const { mesh, team, side } of floors) {
      const p = sim.goals.find((g) => g.team === team && g.side === side),
        age = sim.t - (p.released ?? -5);
      const open = Math.max(0, Math.min(1, age / 0.24, (2.24 - age) / 0.42));
      const angle = ((p.axis[1] * p.openDegrees * Math.PI) / 180) * open;
      const { x, z } = p.hinge;
      mesh.rotation.y = angle;
      mesh.position.set(
        x - x * Math.cos(angle) - z * Math.sin(angle),
        0,
        z + x * Math.sin(angle) - z * Math.cos(angle),
      );
    }
  };
  return group;
}
export function football() {
  const edge = [];
  for (let i = -10; i <= 10; i++)
    edge.push(
      new T.Vector2(
        0.07366 * Math.pow(Math.max(0, 1 - (i / 10) ** 2), 0.68),
        0.0127 * i,
      ),
    );
  return new T.LatheGeometry(edge, 16);
}
