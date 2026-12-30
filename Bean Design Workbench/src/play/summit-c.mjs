// The match rig in studies.bin is a separate, lightweight representation.
// The inspector reads the same occurrences and solid meshes as the design study.
import "../crystal/stickers.js";
import "../sponsor-panels.js";
import "../sponsor-lowline.js";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const inch = 0.0254,
  rad = Math.PI / 180,
  axis = new T.Vector3(0, 1, 0);
const V = (x, y, z) => new T.Vector3(x, y, z);
const unpack = (s, Type) =>
  new Type(Uint8Array.from(atob(s), (x) => x.charCodeAt(0)).buffer);
const assemblies = {
  drive: "Drive modules",
  score: "Shooter",
  control: "Controls",
  climb: "Climber",
};
export const studyURL = "../assets/lowline/summit-h.html";
export function studyMode(run) {
  return ["climb", "high", "summit"].includes(run)
    ? "high"
    : run === "medium"
      ? "medium"
      : run === "cad"
        ? "cad"
        : "feed";
}

export async function loadSummit(baseURI = document.baseURI) {
  const base = new URL("../assets/lowline/", baseURI);
  const [r] = await Promise.all([
    fetch(new URL("summit-h.json", base), { cache: "no-cache" }),
    import(new URL("low-fabricated-h.js", base).href),
    import(new URL("low-vendor-h.js", base).href),
  ]);
  if (!r.ok) throw Error("Summit H model unavailable (" + r.status + ")");
  return buildSummit(
    await r.json(),
    globalThis.LowFabricated,
    globalThis.LowVendor,
  );
}

// One selectable body per BOM entry, even for a supplier assembly whose
// wheel, fork and chassis contain separate meshes in the simulation.
function purchased(vendor, b) {
  const length = ["rail", "hex", "tube"].includes(b.vendor)
    ? Math.max(...b.size) / 25.4
    : null;
  const src = vendor.make(T, b.vendor, length);
  if (b.vendor.startsWith("mk5"))
    src.getObjectByName("steer").rotation.z = -Math.atan2(
      b.rotation[1][0],
      b.rotation[0][0],
    );
  src.updateMatrixWorld(true);
  const pieces = [];
  src.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.clone().applyMatrix4(o.matrixWorld);
    const colors = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3)
      o.material.color.toArray(colors, i);
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
    pieces.push(g);
  });
  return pieces.length === 1 ? pieces[0] : mergeGeometries(pieces);
}

export function buildSummit(model, custom, vendor) {
  if (model.revision !== "summit-h" || !custom || !vendor)
    throw Error("Summit H requires the current Lowline CAD packs.");
  const root = new T.Group(),
    cache = new Map(),
    items = [];
  root.userData.summit = model;
  for (const b of model.parts) {
    const def = custom.byId[b.id],
      v = vendor.spec[b.vendor];
    if (!v && !custom.mesh[def]) throw Error("Missing geometry for " + b.id);
    const key = v
      ? [b.vendor, ...b.size, b.vendor.startsWith("mk5") ? b.id : ""].join("/")
      : def;
    if (!cache.has(key)) {
      let g;
      if (v) g = purchased(vendor, b);
      else {
        const [xyz, tri] = custom.mesh[def];
        g = new T.BufferGeometry();
        g.setAttribute(
          "position",
          new T.BufferAttribute(unpack(xyz, Float32Array), 3),
        );
        g.setIndex(new T.BufferAttribute(unpack(tri, Uint16Array), 1));
        g.computeVertexNormals();
      }
      cache.set(key, g.scale(inch, inch, inch));
    }
    const clear = b.material === "Polycarbonate";
    const mat = new T.MeshStandardMaterial({
      color: v ? 0xffffff : b.color,
      vertexColors: !!v,
      metalness: 0.18,
      roughness: 0.52,
      transparent: clear,
      opacity: clear ? 0.38 : 1,
      depthWrite: !clear,
    });
    const body = new T.Mesh(cache.get(key), mat);
    const assembly =
      assemblies[b.role] || b.role[0].toUpperCase() + b.role.slice(1);
    body.name = b.label;
    body.userData.records = [
      {
        start: 0,
        studyId: b.id,
        assembly,
        label: b.id + " · " + b.label + (v ? " · " + v.sku : ""),
        mat: b.material,
        g: b.kg * 1000,
        link: assembly,
        source: v ? "Supplier CAD" : "BEAN design",
        review: v
          ? [v.geometry, v.name, v.source]
          : ["Custom component from the Summit H STEP assembly.", "", ""],
        joint: b.pivot ? "intake" : b.spin ? "drive" : null,
      },
    ];
    const q = new T.Quaternion();
    if (b.rotation)
      q.setFromRotationMatrix(
        new T.Matrix4().set(
          ...b.rotation[0],
          0,
          ...b.rotation[1],
          0,
          ...b.rotation[2],
          0,
          0,
          0,
          0,
          1,
        ),
      );
    else q.setFromEuler(new T.Euler(...b.angles.map((a) => a * rad), "ZYX"));
    items.push({ b, body, q, p: V(...b.center).multiplyScalar(0.001) });
    root.add(body);
  }
  const pivot = (body, [x, z, deg], a) => {
    const origin = V(x * inch, 0, z * inch),
      turn = new T.Quaternion().setFromAxisAngle(axis, a * deg * rad);
    body.position.sub(origin).applyQuaternion(turn).add(origin);
    body.quaternion.premultiply(turn);
  };
  root.pose = ({ intake = 0, drive = 0, explode = 0, hang }) => {
    // Reuse the Summit H stage tags and hinge axes from lowline/view.js.
    // Positions in the inspector are metres, while the BOM sizes are mm.
    root.position.z = hang?.up || 0;
    const extension = hang ? hang.reach - hang.up : 0;
    for (const { b, body, p, q } of items) {
      body.position.copy(p);
      body.quaternion.copy(q);
      if (b.spin)
        body.quaternion.premultiply(
          new T.Quaternion().setFromAxisAngle(
            axis,
            drive * rad * (b.spinRatio || 1) * (b.spin === "lower" ? -1 : 1),
          ),
        );
      if (b.foldRate)
        body.quaternion.premultiply(
          new T.Quaternion().setFromAxisAngle(
            axis,
            (b.foldRate * model.deployment.th * intake) / 100,
          ),
        );
      if (b.pivot) pivot(body, b.pivot, intake / 100);
      if (b.outerPivot) pivot(body, b.outerPivot, intake / 100);
      if (b.line || b.tape) {
        body.position.z += extension / 2;
        body.scale.z = 1 + (extension * 1000) / b.size[2];
      }
      if (hang) {
        if (b.hinge)
          pivot(body, [b.hinge[0], b.hinge[1], 90 * b.face], hang.unfold);
        body.position.x += (b.face || 0) * hang.jaw;
        body.position.z += (extension * (b.stage || 0)) / 7;
        if (b.spool) body.rotateY(extension / 0.01397);
        if (b.screw) body.rotateX((2 * Math.PI * hang.jaw) / 0.001);
      }
      if (explode)
        body.position.addScaledVector(
          body.position.clone().sub(V(0, 0, 0.27)),
          explode,
        );
    }
  };
  for (const panel of globalThis.BeanLowlinePanels)
    globalThis.BeanPanels.install(T, root, panel, 0.001);
  root.pose({});
  return root;
}
