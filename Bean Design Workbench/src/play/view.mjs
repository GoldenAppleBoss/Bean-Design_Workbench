import { graphicsProfile } from "./preferences.mjs";
import { r4HeldSeeds } from "./r4model.mjs";
import { mountedMatch } from "./intake-rig.mjs";
import "../cad-finish.js";
import { caveItems, hand } from "./cavern-view.mjs";
import { shapeFuel, foamSurface } from "./dumper-foam.mjs";
import { contactPlanes } from "./dumper-live.mjs";
import { shades } from "./cavern.mjs";
import { hubPosition } from "./hub.mjs";
import { reefFinish } from "./reef-items.mjs";
import { troughPoint } from "./reef-play.mjs";
import { read } from "./registry.mjs";
import { assemble } from "./articulate.mjs";
import { pickPose, seedPose, seedShape, pickupRoll } from "./bio-pick.mjs";
import { carried } from "./teams.mjs";
import * as T from "three";
import { fieldVolume } from "./chase.mjs";
import { home, frameCamera, displayBot } from "./cameras.mjs";
import { climbOrigin } from "./climbing.mjs";
import { mantaPiece, guidedPose } from "./advantage.mjs";
import { stadium } from "./stadium.mjs";
import {
  colors,
  heist,
  cad,
  robot,
  filler,
  panelLift,
  pi,
  V,
  carpetShadow,
  itemShape,
  itemColor,
  skin,
} from "./models.mjs";
import {
  cargoPos,
  channels,
  drum,
  stow,
  panelPose,
  capturedPanel,
  mailbox,
  attitude,
  returnPose,
} from "./mechanisms.mjs";
import { short } from "./engine.mjs";
import { clamp } from "./math.mjs";
const $ = (s) => document.querySelector(s),
  vec = new V(),
  sph = new T.Object3D();
const basic = (c) => new T.MeshBasicMaterial({ color: c }),
  lambert = (c) => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide });
const geom = new T.BoxGeometry(),
  disk = new T.PlaneGeometry(),
  shadow = carpetShadow(),
  ring = new T.RingGeometry(0.602, 0.645, 48);
const add = (root, obj) => {
  root.add(obj);
  return obj;
};
function dispose(root) {
  root.traverse((o) => {
    if (o.geometry && ![geom, disk, ring].includes(o.geometry))
      o.geometry.dispose();
    if (o.material && o.material !== skin && o.material !== shadow) {
      o.material.map?.dispose();
      o.material.dispose();
    }
    if (o.isLight && o.shadow) o.shadow.dispose();
    if (o.isInstancedMesh) o.dispose();
  });
}
// A faded copy of a robot's model. It shares the geometry and the live position
// of every part, so intakes and lifts move with the original.
function phantom(node) {
  const root = new T.Group(),
    // Depth is drawn first, or every hidden part inside the robot shows through.
    solid = new T.MeshBasicMaterial({ colorWrite: false, transparent: true }),
    made = new Map();
  const clear = (m) => {
    if (!made.has(m)) {
      const c = (m === node.cut ? skin : m).clone();
      c.transparent = true;
      c.depthWrite = false;
      // Dark parts would vanish against the carpet.
      c.emissive?.set(0x4a6266);
      made.set(m, c);
    }
    return made.get(m);
  };
  const each = (m, f) => (Array.isArray(m) ? m.map(f) : f(m));
  const copy = (src) => {
    const o = new T.Group();
    o.matrixAutoUpdate = false;
    o.matrix = src.matrix;
    Object.defineProperty(o, "visible", { get: () => src.visible });
    if (src.isMesh)
      for (const [material, order] of [
        [each(src.material, () => solid), 8],
        [each(src.material, clear), 9],
      ]) {
        const m = src.isInstancedMesh
          ? new T.InstancedMesh(src.geometry, material, 0)
          : new T.Mesh(src.geometry, material);
        if (src.isInstancedMesh) {
          m.instanceMatrix = src.instanceMatrix;
          m.instanceColor = src.instanceColor;
          Object.defineProperty(m, "count", { get: () => src.count });
        }
        m.renderOrder = order;
        m.frustumCulled = false;
        o.add(m);
      }
    for (const child of src.children) o.add(copy(child));
    return o;
  };
  root.add(copy(node.mesh));
  const base = [...made].map(([m, c]) => [c, m.opacity]);
  return {
    root,
    source: node.mesh,
    fade: (k) => base.forEach(([c, full]) => (c.opacity = full * k)),
    // Geometry belongs to the real robot, so only the materials go.
    remove() {
      root.removeFromParent();
      for (const m of [solid, ...made.values()]) m.dispose();
    },
  };
}
export class Arena {
  constructor(el, notify, graphics = "high") {
    const quality = graphicsProfile(graphics);
    this.quality = quality;
    // BeanFinish uses a separate multisampled depth target for outlines.
    // Low draws the original CAD triangles and skips this second pass.
    this.finish = {
      edges: graphics !== "low",
      limit: { low: 0, medium: 3000, high: 9000, ultra: 33000 }[graphics],
    };
    this.el = el;
    this.notify = notify;
    const r = (this.r = new T.WebGLRenderer({
      antialias: quality.antialias,
      alpha: true,
      powerPreference: "high-performance",
    }));
    r.localClippingEnabled = true;
    r.shadowMap.enabled = quality.shadows;
    r.shadowMap.type = T.PCFSoftShadowMap;
    r.setPixelRatio(quality.pixelRatio);
    el.prepend(r.domElement);
    const camera = (this.camera = new T.PerspectiveCamera(37, 1, 0.033, 360));
    camera.up.set(0, 0, 1);
    this.mode = "Broadcast";
    this.seat = 0;
    this.tags = true;
    this.cutaway = true;
    this.chopCut = false;
    this.caveCut = false;
    this.home();
    this.focus = new V(0, 0, 0.14);
    let drag;
    r.domElement.onpointerdown = (e) => {
      drag = [e.clientX, e.clientY];
      r.domElement.setPointerCapture(e.pointerId);
      window.focus();
    };
    r.domElement.onpointerup = r.domElement.onpointercancel = () =>
      (drag = null);
    r.domElement.onpointermove = (e) => {
      if (!drag) return;
      this.yaw -= (e.clientX - drag[0]) * 0.007;
      this.pitch = clamp(
        this.pitch + (e.clientY - drag[1]) * 0.006,
        this.mode === "Driver" ? -0.22 : 0.13,
        1.568,
      );
      drag = [e.clientX, e.clientY];
      this.ease();
    };
    r.domElement.onwheel = (e) => {
      e.preventDefault();
      this.zoom = clamp(this.zoom * Math.exp(e.deltaY * 0.00086), 0.3, 1.89);
      this.ease();
    };
    new ResizeObserver(() => {
      let w = Math.max(1, el.clientWidth),
        h = Math.max(1, el.clientHeight);
      r.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      this.dirty = true;
    }).observe(el);
  }
  home() {
    home(this);
  }
  ease() {
    this.dirty = true;
    this.settleUntil = performance.now() + 630;
  }
  setCamera(mode) {
    this.mode = mode;
    this.home();
  }
  async load(sim, custom, locals) {
    if (this.scene) {
      for (const node of this.robots)
        if (node.cut && node.cut !== node.mesh.material) node.cut.dispose();
      dispose(this.scene);
    }
    this.sim = sim;
    this.custom = custom;
    this.dirty = true;
    this.snap = true;
    let scene = (this.scene = new T.Scene());
    const hemi = add(scene, new T.HemisphereLight(0xe5f4ff, 0x93a4ba, 1.83));
    hemi.position.set(0, 0, 10);
    stadium(scene, sim);
    const keyLight = add(scene, new T.DirectionalLight(0xfff1dc, 2.05));
    keyLight.position.set(-3.4, -4.2, 11);
    keyLight.castShadow =
      this.quality.shadows &&
      (sim.key !== "beforecore" || this.el.clientWidth > 900);
    Object.assign(keyLight.shadow.camera, {
      left: -10.9,
      right: 10.9,
      top: 9,
      bottom: -9,
      near: 0.5,
      far: 29,
    });
    keyLight.shadow.camera.updateProjectionMatrix();
    if (keyLight.castShadow)
      keyLight.shadow.mapSize.set(
        this.quality.shadowSize,
        this.quality.shadowSize,
      );
    keyLight.shadow.normalBias = 0.006;
    keyLight.shadow.bias = -0.00017;
    add(scene, new T.DirectionalLight(0xb7d9ff, 1.05)).position.set(3, 8, 4);
    let deck = add(scene, new T.Mesh(geom, lambert(0x1d2a37)));
    deck.scale.set(sim.g.x * 2 + 0.3, sim.g.y * 2 + 0.3, 0.216);
    deck.position.z = -0.138;
    this.pool = {};
    this.foam = [];
    this.up = new V(0, 0, 1);
    this.volume = null;
    this.fieldMesh = null;
    const trails = new T.BufferGeometry();
    trails.setAttribute(
      "position",
      new T.BufferAttribute(new Float32Array(3 * 2 * 6 * 96), 3).setUsage(
        T.DynamicDrawUsage,
      ),
    );
    trails.setAttribute(
      "color",
      new T.BufferAttribute(new Float32Array(3 * 2 * 6 * 96), 3).setUsage(
        T.DynamicDrawUsage,
      ),
    );
    this.trails = add(
      scene,
      new T.LineSegments(
        trails,
        new T.LineBasicMaterial({
          transparent: true,
          opacity: 0.76,
          vertexColors: true,
          depthWrite: false,
        }),
      ),
    );
    this.trails.frustumCulled = false;
    this.dots = add(scene, new T.InstancedMesh(disk, shadow, 128));
    this.dots.frustumCulled = false;
    this.districts =
      sim.key === "heist" && !custom
        ? sim.goals.map((p) =>
            Array.from({ length: 4 }, (_, j) => {
              let led = add(scene, new T.Mesh(geom, basic(0x99aab4))),
                d = (j - 1.5) * 0.186;
              led.position.set(
                p.x + 0.274 * Math.cos(p.a) - d * Math.sin(p.a),
                p.y + 0.274 * Math.sin(p.a) + d * Math.cos(p.a),
                p.z + 0.156,
              );
              led.rotation.z = p.a;
              led.scale.set(0.088, 0.15, 0.124);
              return led;
            }),
          )
        : [];
    this.hubs =
      sim.key === "rebuilt" && !custom
        ? sim.goals.map((p) => {
            let m = add(
              scene,
              new T.Mesh(
                new T.TorusGeometry(0.62, 0.043, 8, 36),
                basic(colors[p.team]),
              ),
            );
            m.position.set(p.x, p.y, 1.87);
            return m;
          })
        : [];
    this.rangeMark = add(
      scene,
      new T.Mesh(new T.RingGeometry(0.47, 0.505, 56), basic(0x76f5ca)),
    );
    this.target = add(
      scene,
      new T.Mesh(new T.TorusGeometry(0.365, 0.03, 6, 32), basic(0xffdf75)),
    );
    let tags = $("#markers");
    tags.replaceChildren();
    this.robots = sim.bots.map((b) => {
      let body = add(scene, new T.Group());
      let pad = add(scene, new T.Mesh(disk, shadow));
      pad.scale.setScalar(1.68);
      let marker = add(scene, new T.Mesh(ring, basic(colors[b.team])));

      let tag = document.createElement("div");
      tag.className = "tag t" + b.team;
      tags.append(tag);
      const mesh = add(body, filler(b));
      globalThis.BeanFinish.apply(mesh, this.finish);
      let lift = null;
      if (
        !b.chop &&
        !b.m.upload &&
        (b.m.type === "panel" || b.m.extra === "hybrid")
      ) {
        lift = panelLift(b.team);
        body.add(lift.root);
        globalThis.BeanFinish.apply(lift.root, this.finish);
      }
      const paths = new T.Group();
      if (
        b.m.game !== "crystal" &&
        b.m.game !== "beforecore" &&
        b.m.game !== "reef" &&
        b.m.type !== "panel"
      )
        for (let t of b.dumper
          ? [0, 1, 2, 3].map((i) => drum(i, b))
          : channels(b)) {
          const geo = new T.BufferGeometry().setFromPoints(
            t.points.map((v) => new V(...v)),
          );
          const line = add(
            paths,
            new T.Line(
              geo,
              new T.LineDashedMaterial({
                color: 0xffe489,
                dashSize: 0.027,
                gapSize: 0.016,
              }),
            ),
          );
          line.computeLineDistances();
        }
      body.add(paths);
      return { body, pad, marker, tag, mesh, h: 0.93, lift, paths };
    });
    const uploads = new Map();
    let floor = custom
      ? Promise.resolve(custom.clone())
      : sim.key === "heist"
        ? Promise.resolve(heist(sim))
        : cad(sim.key);
    await Promise.all([
      floor
        .then((obj) => {
          if (scene === this.scene) {
            if (sim.key === "reef" && !custom) obj.tick?.(sim);
            obj.traverse((n) => {
              if (!n.isMesh) return;
              n.receiveShadow = true;
              // The field stays opaque. Cutaway is local to the inspected robot.
            });
            scene.add(obj);
            this.fieldMesh = obj;
            this.volume = fieldVolume(obj);
            this.snap = true;
            this.dirty = true;
          }
        })
        .catch(() =>
          this.notify("Field mesh unavailable. Showing the practice floor."),
        ),
      ...sim.bots.map(async (b) => {
        try {
          const id = b.m.skinId;
          if (id && !uploads.has(id)) uploads.set(id, read(id));
          const mounted =
            !id &&
            !locals.has(b.m.id) &&
            ["biobean", "summit"].includes(b.m.id);
          let mesh = id
            ? assemble(await uploads.get(id))
            : mounted
              ? await mountedMatch(b)
              : await robot(b, locals.get(b.m.id), sim.key === "crystal");
          if (scene !== this.scene) return;
          let node = this.robots[b.i];
          node.body.remove(node.mesh);
          dispose(node.mesh);
          node.mesh = add(node.body, mesh);
          globalThis.BeanFinish.apply(mesh, this.finish);
          mesh.traverse((o) => {
            if (o.isMesh) o.castShadow = true;
          });
          if (
            !id &&
            (b.chop ||
              b.m.group.startsWith("BEAN") ||
              ["reef", "rebuilt"].includes(b.m.game))
          ) {
            node.sections = [];
            mesh.traverse((child) => {
              if (child.material === skin && !child.userData.frame)
                node.sections.push(child);
            });
            node.slice = new T.Plane();
            node.cut = skin.clone();
            node.cut.clipIntersection = true;
            node.keepBase = new T.Plane(new V(0, 0, -1), 0.19);
            node.cut.clippingPlanes = [node.slice, node.keepBase];
          }
          node.h = Math.min(
            1.9,
            Math.max(
              0.64,
              new T.Box3().setFromObject(mesh, true).getSize(new V()).z,
            ),
          );
          this.dirty = true;
        } catch (e) {
          this.notify(b.m.name + " unavailable. Filler geometry in use.");
          console.warn(e);
        }
      }),
    ]);
  }
  item(
    type,
    t,
    x,
    y,
    z,
    scale = 1,
    rot = 0,
    tilt = 0,
    pitch = 0,
    q = null,
    compression = 1,
  ) {
    let key = type + t,
      m = this.pool[key];
    if (!m) {
      m = this.pool[key] = add(
        this.scene,
        new T.InstancedMesh(
          itemShape(type, t),
          type === "panel"
            ? skin
            : type === "algae" || type === "coral"
              ? reefFinish
              : lambert(itemColor(type, t)),
          type === "panel" ? 32 : 768,
        ),
      );
      m.frustumCulled = false;
      m.count = 0;
      m.castShadow = true;
    }
    if (m.count >= 768) return;
    sph.position.set(x, y, z);
    sph.scale.set(scale, scale, scale * compression);
    if (q) sph.quaternion.copy(q);
    else sph.rotation.set(tilt, pitch, rot, "ZYX");
    sph.updateMatrix();
    m.setMatrixAt(m.count++, sph.matrix);
  }
  // The driver's own robot, see-through. It never touches the match.
  drawGhost(sim, width, height) {
    const g = this.ghost,
      node = g && this.robots[g.i];
    // The full model can finish loading after the ghost first appears.
    if (g && (this.phantom?.source !== node.mesh || this.phantom.root.parent !== this.scene)) {
      this.phantom?.remove();
      this.ghostSpot?.removeFromParent();
      this.ghostTag?.remove();
      this.phantom = phantom(node);
      this.scene.add(this.phantom.root);
      this.ghostSpot = add(
        this.phantom.root.parent,
        new T.Mesh(ring, new T.MeshBasicMaterial({ color: 0x1f9e86, transparent: true, opacity: 0.6 })),
      );
      this.ghostTag = document.createElement("div");
      this.ghostTag.className = "tag ghost";
      $("#markers").append(this.ghostTag);
    }
    if (!this.phantom) return;
    const { root, fade } = this.phantom;
    root.visible = this.ghostSpot.visible = !!g;
    this.ghostTag.hidden = !g;
    if (!g) return;
    const u = Math.min(1, (sim.ticks - g.tick) / 12),
      x = g.from.x + (g.to.x - g.from.x) * u,
      y = g.from.y + (g.to.y - g.from.y) * u,
      turn = Math.atan2(Math.sin(g.to.a - g.from.a), Math.cos(g.to.a - g.from.a)),
      b = sim.bots[g.i],
      // It starts each action inside the driver's robot, so fade in with distance.
      apart = clamp((Math.hypot(x - b.x, y - b.y) - 0.15) / 0.9);
    root.position.set(x, y, node.body.position.z);
    root.rotation.set(0, 0, g.from.a + turn * u, "ZYX");
    root.visible = apart > 0;
    fade(0.36 * apart);
    this.ghostSpot.visible = !!g.spot;
    if (g.spot) this.ghostSpot.position.set(g.spot.x, g.spot.y, 0.03);
    vec.set(x, y, node.h + 0.15).project(this.camera);
    this.ghostTag.hidden =
      !apart || Math.abs(vec.x) > 1 || Math.abs(vec.y) > 1 || Math.abs(vec.z) > 1;
    this.ghostTag.textContent = g.label;
    this.ghostTag.style.transform = `translate(${Math.round((vec.x + 1) * width * 0.5)}px,${Math.round((1 - vec.y) * height * 0.5)}px) translate(-50%,-100%)`;
  }
  render(player, low, elapsed, phase) {
    let sim = this.sim;
    if (!sim) return;
    // A driver sees the latest solved pose immediately. Interpolation is
    // only needed for spectating, slowed replays and non-player robots.
    this.shown = sim.bots.map((b) =>
      b.live && b.i === player ? b : displayBot(b, phase ?? 1),
    );
    frameCamera(this, player, low, elapsed);
    this.dirty = performance.now() < this.settleUntil;
    for (let m of Object.values(this.pool)) m.count = 0;
    let deformed = 0;
    for (const mesh of this.foam) mesh.visible = false;
    this.fieldMesh?.tick?.(sim);
    if (sim.key === "crystal") caveItems(this, sim);
    if (sim.key === "beforecore" && !this.custom)
      for (const g of sim.goals) {
        for (let j = 0; j < g.count; j++) {
          // Display accepted Seeds resting in the correct divided pocket.
          this.item(
            "seed",
            g.team,
            g.x + ((j % 3) - 1) * 0.198,
            g.y + g.side * (0.207 + (Math.floor(j / 3) % 2) * 0.32),
            1.101 + Math.floor(j / 6) * 0.18,
          );
        }
      }
    for (const p of sim.netBalls || [])
      this.item("algae", p.team, p.x, p.y, p.z, 1, 0, 0, 0, p.q);
    if (sim.hubQueue)
      for (const q of sim.hubQueue)
        this.item("fuel", q.p.team, ...hubPosition(q, sim.ticks));
    for (let p of sim.pieces)
      this.item(
        p.type,
        p.team,
        p.x,
        p.y,
        p.z ||
          {
            coral: 0.078,
            algae: 0.21,
            panel: 0.00635,
            bubble: 0.102,
            fuel: 0.09,
          }[p.type],
        1,
        p.id * 1.21,
        p.type === "coral" && !p.body && p.z > 0 ? pi / 2 : 0,
        0,
        p.q,
      );
    this.dots.count = 0;
    let count = 0;
    const trail = this.trails.geometry,
      line = trail.attributes.position,
      ink = trail.attributes.color;
    for (let f of sim.flights) {
      if (f.type === "panel") {
        if (f.captured) {
          const [x, y, z, a, pitch] = capturedPanel(f);
          this.item("panel", f.b.team, x, y, z, 1, a, 0, pitch);
        }
        continue;
      }
      if (!f.direct) {
        const t = f.b.team;
        this.item(
          f.type,
          t,
          f.x,
          f.y,
          f.z,
          1,
          f.rotation ?? (f.bearing || 0),
          0,
          0,
          f.q,
        );
        // Line segments join recorded centres, so the trail also shows deflections.
        for (let j = 0; j < f.trail.length && count + 1 < line.count; j++) {
          const a = f.trail[j],
            next = f.trail[j + 1] || [f.x, f.y, f.z],
            v = (j + 1) / f.trail.length;
          line.setXYZ(count, ...a);
          line.setXYZ(count + 1, ...next);
          for (let q = 0; q < 2; q++)
            ink.setXYZ(
              count++,
              v,
              t === 0 ? 0.58 * v : 0.79 * v,
              t === 0 ? 0.45 * v : v,
            );
        }
        if (this.dots.count < 128) {
          sph.position.set(f.x, f.y, 0.025);
          sph.rotation.set(0, 0, 0);
          sph.scale.setScalar(f.r * 3.3);
          sph.updateMatrix();
          this.dots.setMatrixAt(this.dots.count++, sph.matrix);
        }
        continue;
      }
      if (f.guided) {
        const [x, y, z, a, w] = guidedPose(f);
        this.item(f.type, f.b.team, x, y, z, 1, a, pi / 2, pi / 2 - w);
        continue;
      }
      let u = f.age / f.length,
        v = 1 - u;
      let z =
        f.z * u +
        v * f.z0 +
        (f.direct ? 0.09 : 4.905 * f.length * f.length) * u * v;
      this.item(
        f.type,
        f.b.team,
        f.x * u + v * f.x0,
        f.y * u + v * f.y0,
        z,
        1,
        f.b.a,
        f.type === "coral" ? u * 1.2 : 0,
      );
    }
    trail.setDrawRange(0, count);
    line.needsUpdate = ink.needsUpdate = true;
    this.dots.instanceMatrix.needsUpdate = true;
    for (let f of sim.placed) {
      if (f.liveTube) continue;
      if (f.guided)
        this.item(
          "coral",
          f.b.team,
          f.x,
          f.y,
          f.z,
          1,
          f.bearing,
          pi / 2,
          pi / 2 - f.finishAngle,
        );
      else
        this.item(
          "coral",
          f.b.team,
          f.x,
          f.y,
          f.z,
          1,
          f.p.a + pi / 2,
          f.set === 1 ? 0 : 1.32,
        );
    }
    for (let [i, leds] of this.districts.entries()) {
      let p = sim.goals[i];
      leds.forEach((l, j) =>
        l.material.color.set(
          j < Math.abs(p.own) ? colors[p.own > 0 ? 0 : 1] : 0x6b8192,
        ),
      );
    }
    this.hubs.forEach((h, j) =>
      h.material.color.set(
        sim.assessing ? 0xffffff : sim.active(j) ? colors[j] : 0x48515a,
      ),
    );
    this.rangeMark.visible = this.target.visible = false;
    let width = this.el.clientWidth,
      height = this.el.clientHeight;
    this.drawGhost(sim, width, height);
    for (let b of this.shown) {
      let node = this.robots[b.i],
        { body, pad, marker, tag, h, lift, paths } = node;
      const selected = b.i === (player < 0 ? this.seat : player);
      body.visible = pad.visible =
        !sim.demo ||
        b.i === sim.demo.i ||
        (!!sim.trial && b.team === sim.demo.team);
      marker.visible =
        body.visible &&
        this.tags &&
        !(selected && ["Follow", "Chase"].includes(this.mode));
      if (!body.visible) {
        tag.hidden = true;
        continue;
      }
      const inspect = this.mode === "Mechanism" && selected;
      if (b.m.upload && b.type === "panel")
        b.panelZ = (
          b.returning
            ? returnPose(b)
            : b.load
              ? panelPose(b, b.load - 1)
              : [0, 0, stow(0)]
        )[2];
      node.mesh.tick?.(b);
      const showInside =
        inspect &&
        !b.engaged &&
        (!node.cut ||
          (b.type === "crystal"
            ? this.caveCut
            : b.chop
              ? this.chopCut
              : this.cutaway));
      paths.visible =
        showInside && !node.mesh.userData.mountedIntake && b.type !== "panel";
      if (paths.visible)
        for (const line of paths.children) {
          const length = line.geometry.attributes.position.count;
          // Stowed intakes have no active ground path. Only show the fixed guide.
          if (b.darwin || b.remy || b.teamFuel || b.turret) {
            const t = b.dumper
              ? drum(paths.children.indexOf(line), b)
              : channels(b)[0];
            t.points.forEach((p, j) =>
              line.geometry.attributes.position.setXYZ(j, ...p),
            );
            line.geometry.attributes.position.needsUpdate = true;
            line.computeLineDistances();
          }
          let from =
            b.deploy > 0.925
              ? 0
              : b.dumper
                ? 10
                : length > 13
                  ? 10
                  : Math.min(3, length - 2);
          line.geometry.setDrawRange(from, length - from);
        }
      if (node.cut) {
        for (const mesh of node.sections)
          mesh.material = showInside ? node.cut : skin;
        const sign = Math.cos(this.heading - b.a) < 0 ? -1 : 1;
        const n = vec.set(-Math.sin(b.a) * sign, Math.cos(b.a) * sign, 0);
        node.slice.set(n, 0.139 - b.x * n.x - b.y * n.y);
        node.keepBase.constant = 0.184 + attitude(b).lift;
      }
      const [bx, by, up] = climbOrigin(b);
      const pose = attitude(b),
        z = up + pose.lift;
      body.rotation.set(
        pose.roll + (b.hang?.roll || 0),
        pose.pitch + (b.hang?.pitch || 0),
        b.a + (b.hang?.yaw || 0),
        "ZYX",
      );
      body.position.set(
        bx,
        by,
        z +
          (["beforecore", "crystal"].includes(b.m.game)
            ? 0.001
            : b.m.game === "rebuilt"
              ? 0.004
              : b.m.id === "summit"
                ? 0
                : 0.017),
      );
      if (b.panelReserve) {
        vec
          .set(0.15, 0, 1.06)
          .applyQuaternion(body.quaternion)
          .add(body.position);
        this.item("panel", b.team, vec.x, vec.y, vec.z, 1, b.a, 0, 0);
      }
      pad.position.set(bx + 0.063, by + 0.056, 0.019);
      marker.position.set(bx, by, b.lift ? 0.026 : z + 0.026);
      marker.material.color.set(
        sim.disabled
          ? 0x8a9baa
          : b.bump > 0.05
            ? 0xffb853
            : player === b.i
              ? 0xffea92
              : colors[b.team],
      );
      if (player === b.i && b.goal && !inspect) {
        let p = b.goal;
        if (b.shotSpot) {
          this.rangeMark.position.set(b.shotSpot.x, b.shotSpot.y, 0.022);
          this.rangeMark.visible = true;
        }
        if (b.type === "seed") {
          this.target.scale.setScalar(p.door ? 0.51 : 0.9);
          this.target.position.set(p.x, p.y, p.z);
          this.target.rotation.set(0, pi / 2, p.normal, "ZYX");
        } else if (b.type === "panel") {
          const slot = mailbox(p);
          this.target.position.set(
            p.x - slot.face * Math.cos(p.a),
            p.y - slot.face * Math.sin(p.a),
            slot.z,
          );
          this.target.rotation.set(0, pi / 2, p.a, "ZYX");
        } else if (p.slots && b.set === 1) {
          const q = troughPoint(b, p);
          this.target.scale.setScalar(0.39);
          this.target.position.set(q.x, q.y, 0.461);
          this.target.rotation.set(0, 0, 0);
        } else {
          this.target.scale.setScalar(b.type === "crystal" ? 0.48 : 1);
          this.target.position.set(
            p.x,
            p.y,
            p.slots ? [0, 0.49, 0.81, 1.21, 1.81][b.set] : (p.z || 1) + 0.12,
          );
          this.target.rotation.set(0, 0, 0);
        }
        this.target.visible = true;
      }
      if (lift) {
        lift.root.visible = b.type === "panel";
        lift.set(
          ...(b.returning
            ? returnPose(b)
            : b.load && b.type === "panel"
              ? panelPose(b, b.load - 1)
              : [0, 0, stow(0), 0]),
        );
      }
      if (b.r4 || b.r2) {
        for (const p of b.r4 ? r4HeldSeeds(b) : b.r2.seeds) {
          vec
            .set(p.x, p.y, p.z)
            .applyQuaternion(body.quaternion)
            .add(body.position);
          if (b.r4)
            this.item(
              "seed",
              b.team,
              vec.x,
              vec.y,
              vec.z,
              1,
              0,
              0,
              0,
              p.q.premultiply(body.quaternion),
            );
          else
            this.item(
              "seed",
              b.team,
              vec.x,
              vec.y,
              vec.z,
              1,
              b.a + p.yaw,
              0,
              p.theta + pose.pitch,
            );
        }
      } else if (b.type === "seed") {
        for (let i = 0; i < b.load; i++) {
          const mounted = b.m.id === "biobean";
          vec.fromArray(
            b.acquiring?.j === i
              ? pickPose(b.acquiring)
              : seedPose(b.seedCenters[i], b.deploy, b.seedSides[i], mounted),
          );
          let [pitch, compression] = seedShape(vec.x, b.deploy, vec.z, mounted);
          const f = b.acquiring?.j === i ? b.acquiring : null;
          const passive = f?.passive;
          if (passive?.mounted2910 && !f.transferred) {
            const bed = Math.max(
              0,
              passive.ground.g || 0,
              ...passive.beds.map((r) => r.g || 0),
            );
            const closure = Math.max(0, (passive.top.g || 0) + bed);
            pitch = 0;
            compression = 1 - (0.8 * closure) / 0.14732;
          }
          const yaw = b.seedYaws[i],
            roll = f ? pickupRoll(f) : 0;
          vec.applyQuaternion(body.quaternion).add(body.position);
          this.item(
            "seed",
            b.team,
            vec.x,
            vec.y,
            vec.z,
            1,
            b.a - yaw,
            roll,
            pitch + pose.pitch,
            null,
            compression,
          );
        }
      } else if (b.type === "panel") {
        for (let i = 0; i < b.load; i++) {
          const [x, y, h, pitch] = panelPose(b, i);
          vec.set(x, y, h).applyQuaternion(body.quaternion).add(body.position);
          this.item("panel", b.team, vec.x, vec.y, vec.z, 1, b.a, 0, pitch);
        }
      } else if (b.type === "coral") {
        if (b.load && b.manta) {
          const [x, y, h, w] = mantaPiece(b);
          vec.set(x, y, h).applyQuaternion(body.quaternion).add(body.position);
          this.item(
            "coral",
            b.team,
            vec.x,
            vec.y,
            vec.z,
            1,
            b.a,
            pi / 2,
            pi / 2 - w,
          );
        } else if (b.load) {
          const [x, y, h] = carried(b);
          const u =
            b.acquire && b.acquire.point[2] < 0.22
              ? Math.min(
                  1,
                  b.acquire.age / (b.m.teamModel?.assembly?.handoff || 0.34),
                )
              : 1;
          vec.set(x, y, h).applyQuaternion(body.quaternion).add(body.position);
          this.item(
            "coral",
            b.team,
            vec.x,
            vec.y,
            vec.z,
            1,
            b.a,
            (pi / 2) * u,
            pi / 2 - (b.wristAngle ?? -0.15),
          );
        }
      } else if (b.type === "crystal") hand(this, node, b);
      else
        for (const c of b.cargo) {
          vec
            .set(...cargoPos(b, c))
            .applyQuaternion(body.quaternion)
            .add(body.position);
          const patches = b.f3 && contactPlanes(b, c);
          if (patches?.length && patches.some((p) => p[3] < 2.955)) {
            let mesh = this.foam[deformed];
            if (!mesh) {
              mesh = add(
                this.scene,
                new T.Mesh(foamSurface(), lambert(itemColor("fuel", b.team))),
              );
              mesh.castShadow = true;
              this.foam.push(mesh);
            }
            deformed++;
            mesh.visible = true;
            mesh.quaternion.copy(body.quaternion);
            mesh.position.copy(vec);
            shapeFuel(mesh.geometry, patches);
            continue;
          }
          this.item(b.type, b.team, vec.x, vec.y, vec.z, 1, b.a);
        }
      vec.set(bx, by, z + h + 0.26).project(this.camera);
      tag.hidden =
        this.mode === "Mechanism" ||
        !this.tags ||
        vec.z > 1 ||
        vec.z < 0 ||
        Math.abs(vec.x) > 1 ||
        Math.abs(vec.y) > 1 ||
        (["Chase", "Follow"].includes(this.mode) &&
          b.i === (player < 0 ? this.seat : player));
      if (!tag.hidden) {
        tag.style.transform =
          "translate(" +
          Math.round((vec.x + 1) * width * 0.5) +
          "px," +
          Math.round((1 - vec.y) * height * 0.5) +
          "px) translate(-50%,-100%)";
        let txt =
          short(b.i) +
          (b.i === player
            ? " · YOU"
            : b.lift === 1
              ? " ↑"
              : b.guard != null
                ? " · DEF"
                : "");
        tag.classList.toggle("contact", b.bump > 0.055 && !sim.disabled);
        if (b.type === "crystal" && (b.load || b.gem))
          txt += " · " + (b.gem ? "Gem" : shades[b.color]);
        if (b.type === "seed")
          txt += b.end === 10 ? " ↑" : " · " + b.load + "/2";
        if (tag.textContent !== txt) tag.textContent = txt;
      }
    }
    for (let m of Object.values(this.pool)) m.instanceMatrix.needsUpdate = true;
    globalThis.BeanFinish.draw(
      T,
      this.r,
      this.scene,
      this.camera,
      this.finish.edges,
      this.robots,
    );
  }
}
