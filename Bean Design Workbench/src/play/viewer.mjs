// The one CAD viewer: camera, orbit, fit, section, picking, taps and measuring.
// The inspector and joint editor import it. Lowline, Dumper F3 and Onyx 27 get
// the same file through ../viewer-bundle.cjs. Z is up.
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function viewer({
  canvas,
  stage,
  render, // draw one frame
  setSize, // (width, height) in CSS pixels
  halfView = (19 * Math.PI) / 180,
  iso = [2, -2, 1.45],
  ortho = false,
  metre = 1, // scene units in a metre
  near = 0.001 * metre,
  reach = 0, // fixed distance of the parallel camera, or 0 to follow the scale
  marks = null, // scene group for the measuring marks
  readout = () => {},
}) {
  const V = T.Vector3,
    tan = Math.tan(halfView),
    rays = new T.Raycaster(),
    mouse = new T.Vector2(),
    plane = new T.Plane();
  let cam,
    orbit,
    speed = 1,
    cutting = false,
    queued = false,
    first = null,
    second = null;
  const inch = metre * 0.0254,
    fmt = (v) => (v / inch).toFixed(3) + "″";
  function paint() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      render();
    });
  }
  // Half the visible height at the target, for either projection.
  const scaleOf = () =>
    cam.isPerspectiveCamera
      ? cam.position.distanceTo(orbit.target) * tan
      : 1 / cam.zoom;
  function resize() {
    const w = Math.max(1, stage.clientWidth),
      h = Math.max(1, stage.clientHeight),
      a = w / h;
    setSize(w, h);
    if (cam.isPerspectiveCamera) cam.aspect = a;
    else {
      cam.left = -a;
      cam.right = a;
      cam.top = 1;
      cam.bottom = -1;
    }
    cam.updateProjectionMatrix();
    paint();
  }
  function sensitivity(scale) {
    speed = scale;
    Object.assign(orbit, {
      rotateSpeed: 0.68 * scale,
      zoomSpeed: 1.65 * scale,
      panSpeed: 0.97 * scale,
      minDistance: 0.044 * metre,
      maxDistance: 35 * metre,
      minZoom: 0.05 / metre,
      maxZoom: 100 / metre,
    });
  }
  function place(center, dir, scale) {
    cam.position.copy(
      dir
        .clone()
        .normalize()
        .multiplyScalar((cam.isOrthographicCamera && reach) || scale / tan)
        .add(center),
    );
    orbit.target.copy(center);
    if (cam.isOrthographicCamera) cam.zoom = 1 / scale;
    cam.updateProjectionMatrix();
    orbit.update();
    paint();
  }
  const direction = () => cam.position.clone().sub(orbit.target);
  function project(parallel) {
    const dir = cam ? direction() : new V(...iso),
      target = orbit?.target.clone() || new V(),
      scale = cam ? scaleOf() : metre;
    orbit?.dispose();
    ortho = parallel;
    cam = ortho
      ? new T.OrthographicCamera(-1, 1, 1, -1, near, 250 * metre)
      : new T.PerspectiveCamera(
          (360 * halfView) / Math.PI,
          1,
          near,
          250 * metre,
        );
    cam.up.set(0, 0, 1);
    orbit = new OrbitControls(cam, canvas);
    orbit.zoomToCursor = true;
    orbit.mouseButtons.MIDDLE = T.MOUSE.PAN;
    sensitivity(speed);
    place(target, dir, scale);
    orbit.addEventListener("change", paint);
    resize();
  }
  // Fit the projected silhouette rather than the diagonal of the enclosing box.
  // Each body needs a geometry and matrixWorld.
  function fit(bodies, { dir = null, margin = 1.1 } = {}) {
    const box = new T.Box3(),
      v = new V();
    for (const { geometry, matrixWorld } of bodies) {
      if (!geometry.boundingBox) geometry.computeBoundingBox();
      box.union(geometry.boundingBox.clone().applyMatrix4(matrixWorld));
    }
    if (box.isEmpty()) return;
    const center = box.getCenter(new V()),
      n = (dir ? new V(...dir) : direction()).normalize(),
      right = new V().crossVectors(cam.up, n).normalize(),
      up = new V().crossVectors(n, right),
      aspect = Math.max(1, stage.clientWidth) / Math.max(1, stage.clientHeight);
    let r = -Infinity,
      l = r,
      t = r,
      b = r;
    for (const { geometry, matrixWorld } of bodies) {
      const pos = geometry.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        v.fromBufferAttribute(pos, j).applyMatrix4(matrixWorld).sub(center);
        const x = v.dot(right) / aspect,
          y = v.dot(up),
          z = ortho ? 0 : v.dot(n) * tan;
        r = Math.max(r, z + x);
        l = Math.max(l, z - x);
        t = Math.max(t, z + y);
        b = Math.max(b, z - y);
      }
    }
    center
      .addScaledVector(right, ((r - l) * aspect) / 2)
      .addScaledVector(up, (t - b) / 2);
    place(
      center,
      n,
      Math.max(0.016 * metre, (l + r) / 2, (t + b) / 2) * margin,
    );
  }
  // Presets and camera moves use a heading, a pitch and the visible height.
  function view() {
    const d = direction(),
      len = d.length();
    return {
      yaw: Math.atan2(d.y, d.x),
      pitch: Math.asin(T.MathUtils.clamp(d.z / len, -1, 1)),
      span: 2 * scaleOf(),
      center: orbit.target.clone(),
    };
  }
  function look(next) {
    const { yaw, pitch, span, center } = { ...view(), ...next },
      // Straight up or down has no heading, so stop just short of it.
      p = T.MathUtils.clamp(pitch, -Math.PI / 2 + 1e-5, Math.PI / 2 - 1e-5);
    place(
      center,
      new V(
        Math.cos(yaw) * Math.cos(p),
        Math.sin(yaw) * Math.cos(p),
        Math.sin(p),
      ),
      span / 2,
    );
  }
  // Keep the side below the value, or above it when flipped. Axis -1 is off.
  function section(axis, value, flip = false) {
    cutting = axis >= 0;
    if (cutting) {
      plane.normal.set(0, 0, 0).setComponent(axis, flip ? 1 : -1);
      plane.constant = value * (flip ? -1 : 1);
    }
    paint();
    return cutting ? plane : null;
  }
  function ray(e) {
    const a = canvas.getBoundingClientRect();
    mouse.set(
      ((e.clientX - a.left) * 2) / a.width - 1,
      1 - ((e.clientY - a.top) * 2) / a.height,
    );
    cam.updateMatrixWorld();
    rays.setFromCamera(mouse, cam);
    return rays;
  }
  const pick = (e, objects, deep = false) =>
    ray(e)
      .intersectObjects(objects, deep)
      .find(
        (h) =>
          h.object.isMesh && (!cutting || plane.distanceToPoint(h.point) >= 0),
      );
  function clearMeasure() {
    first = second = null;
    readout("");
    for (const o of marks.children) {
      o.geometry.dispose();
      o.material.dispose();
    }
    marks.clear();
    paint();
  }
  function measure(v) {
    if (second) clearMeasure();
    const marker = new T.Mesh(
      new T.SphereGeometry(0.006 * metre, 16, 12),
      new T.MeshBasicMaterial({ color: 0xec541a, depthTest: false }),
    );
    marker.renderOrder = 9;
    marker.position.copy(v);
    marks.add(marker);
    if (!first) {
      first = v;
      readout("A   " + v.toArray().map(fmt).join("  "));
    } else {
      second = v;
      const d = v.clone().sub(first);
      const line = new T.Line(
        new T.BufferGeometry().setFromPoints([first, v]),
        new T.LineBasicMaterial({ color: 0xb33618, depthTest: false }),
      );
      line.renderOrder = 8;
      marks.add(line);
      readout(
        fmt(d.length()) +
          "   " +
          ((d.length() / metre) * 1000).toFixed(2) +
          " mm\nΔ XYZ   " +
          d.toArray().map(fmt).join("  "),
      );
    }
    paint();
  }
  // grab(e) may return { move(dx, dy, e), end(moved) } to drag something in
  // place of the camera. A press that does not move is a tap, unless end()
  // returns true. hit(e) finds the point that a double click centers.
  function gestures({ grab, tap, hit }) {
    let press = null;
    const finish = (e) => {
      const p = press;
      press = null;
      orbit.enabled = true;
      if (!p) return;
      const used = p.held?.end?.(p.moved);
      if (e.type === "pointerup" && !p.moved && !used) tap?.(e);
    };
    canvas.addEventListener(
      "pointerdown",
      (e) => {
        if (!e.isPrimary) return finish(e);
        if (e.button !== 0) return;
        press = {
          x: e.clientX,
          y: e.clientY,
          moved: false,
          held: grab?.(e),
        };
        if (press.held) {
          orbit.enabled = false;
          canvas.setPointerCapture(e.pointerId);
        }
      },
      true,
    );
    canvas.addEventListener(
      "pointermove",
      (e) => {
        if (!press) return;
        const dx = e.clientX - press.x,
          dy = e.clientY - press.y;
        if (!press.moved && Math.hypot(dx, dy) < 4) return;
        press.moved = true;
        press.held?.move(dx, dy, e);
      },
      true,
    );
    canvas.addEventListener("pointerup", finish, true);
    canvas.addEventListener("pointercancel", finish, true);
    canvas.addEventListener("dblclick", (e) => {
      const found = hit?.(e);
      if (!found) return;
      cam.position.add(found.point).sub(orbit.target);
      orbit.target.copy(found.point);
      orbit.update();
      paint();
    });
  }
  project(ortho);
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  return {
    get camera() {
      return cam;
    },
    get orbit() {
      return orbit;
    },
    get ortho() {
      return ortho;
    },
    get view() {
      return view();
    },
    paint,
    resize,
    sensitivity,
    project,
    place,
    direction,
    fit,
    look,
    section,
    ray,
    pick,
    measure,
    clearMeasure,
    gestures,
    dispose() {
      observer.disconnect();
      orbit.dispose();
    },
  };
}
