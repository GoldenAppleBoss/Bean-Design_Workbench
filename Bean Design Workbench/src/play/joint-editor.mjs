import "../cad-finish.js";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  assemble,
  channels,
  presets,
  center,
  preview,
  cycle,
  fit,
} from "./articulate.mjs";
export const escapeText = (x) =>
  String(x ?? "").replace(
    /[&<>"']/g,
    (k) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        k
      ],
  );
const e = escapeText,
  opt = (id, name, current) =>
    `<option value="${e(id)}" ${id == current ? "selected" : ""}>${e(name)}</option>`;
const btn = (key, title) =>
  `<button type="button" data-cmd="${key}">${title}</button>`;
const input = (label, id, value, lo = -5000, hi = 5000) =>
  `<label>${label}<input id="${id}" type="number" value="${value}" min="${lo}" max="${hi}" step="any" required></label>`;
const select = (label, id, values, current) =>
  `<label>${label}<select id="${id}">${Object.entries(values)
    .map(([v, n]) => opt(v, n, current))
    .join("")}</select></label>`;
export function editor(el, model) {
  const $ = (q) => el.querySelector(q),
    F = model.fit,
    J = model.joints,
    P = model.parts;
  let mat = fit(model),
    root,
    selected = new Set(),
    joint = J.length ? 1 : 0,
    play = false,
    phase = 0,
    stamp = 0,
    frame = 0,
    picking = false;
  el.innerHTML = `<div class="rg-stage"><div class="rg-canvas"></div>
 <div class="rg-float">${btn("fit", "Fit")}${btn("home", "Stowed")}<span id="coord">+X forward · Z up</span></div>
 <div class="rg-timeline">${btn("run", "Play")}<select id="solo" aria-label="Preview motion"><option value="">Full cycle</option>${Object.entries(
   channels,
 )
   .map(([k, n]) => opt(k, n, ""))
   .join(
     "",
   )}</select><input type="range" aria-label="Motion position" id="progress" value="0" max="1000"><output id="pc">0%</output></div>
 <details class="rg-align"><summary>Orientation & scale · <span id="dimensions"></span></summary>
 <div class="rg-line">${select("Up", "up", { Z: "Z", Y: "Y", X: "X" }, F.up)}${input("Yaw °", "turn", F.turn, -360, 360)}${input("Footprint mm", "width", F.width, 100, 3000)}${input("Floor mm", "floor", F.floor, -1000, 1000)}</div><small>Footprint sets the longer side. Align the front with the orange arrow before setting pivots.</small></details>
 <p id="rig-note" aria-live="polite"></p></div>
 <div class="rg-tools"><div class="rg-line"><b>Motion groups</b>${btn("add", "+ Joint")}</div><div id="joint-options"></div>
 <div class="rg-line"><b id="selection">Parts</b>${btn("all", "Select shown")}${btn("clear", "Clear")}</div>
 <input type="search" id="part-filter" placeholder="Find a part or group" aria-label="Find a part or group">
 <div class="rg-parts"></div>
 <div class="rg-line">${btn("assign", "Assign selected")}${btn("fixed", "Make fixed")}</div>
 <small>Click a part in the model or select rows. Hold Shift to add parts. Assign them to the active joint.</small></div>`;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.001, 250),
    box = $(".rg-canvas");
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  camera.up.set(0, 0, 1);
  box.append(renderer.domElement);
  const controls = new OrbitControls(camera, renderer.domElement);
  scene.add(new T.HemisphereLight(0xf5faff, 0xb8c5d5, 2.15));
  const light = new T.DirectionalLight(0xfff6ea, 2.24);
  light.position.set(4, -3, 7);
  scene.add(light);
  const grid = new T.GridHelper(3, 30, 0x98a4b4, 0xc5cdda);
  grid.rotation.x = Math.PI / 2;
  grid.position.z = -0.003;
  grid.material.transparent = true;
  grid.material.opacity = 0.42;
  scene.add(grid);
  const arrow = new T.ArrowHelper(
    new T.Vector3(1, 0, 0),
    new T.Vector3(0.45, 0, 0.006),
    0.26,
    0xe85e2c,
    0.055,
    0.041,
  );
  const axis = new T.ArrowHelper(
    new T.Vector3(0, 1, 0),
    new T.Vector3(),
    0.35,
    0x16bc9d,
    0.052,
    0.03,
  );
  scene.add(arrow, axis);
  const draw = () => globalThis.BeanFinish.draw(T, renderer, scene, camera);
  function resize() {
    const w = box.clientWidth,
      h = box.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    draw();
  }
  if (model.traced)
    for (const t of el.querySelectorAll(".rg-align input,.rg-align select"))
      t.disabled = true;
  const observer = new ResizeObserver(resize);
  observer.observe(box);
  resize();
  controls.addEventListener("change", draw);
  function home() {
    root.pose({});
    const bounds = new T.Box3().setFromObject(root, true),
      c = bounds.getCenter(new T.Vector3());
    const r = bounds.getBoundingSphere(new T.Sphere()).radius;
    camera.position
      .copy(c)
      .addScaledVector(
        new T.Vector3(1, -1.48, 0.93).normalize(),
        (3.52 * r) / Math.min(1, camera.aspect),
      );
    controls.target.copy(c);
    controls.update();
    pose();
  }
  function dispose(obj) {
    obj.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
  }
  function rebuild() {
    if (root) {
      scene.remove(root);
      dispose(root);
    }
    mat = fit(model);
    root = assemble(model, true, mat);
    globalThis.BeanFinish.apply(root);
    scene.add(root);
    const d = new T.Box3().setFromObject(root, true).getSize(new T.Vector3());
    $("#dimensions").textContent =
      d
        .toArray()
        .map((n) => Math.round(n * 1000))
        .join(" × ") + " mm";
    if (!camera.position.length()) home();
    refresh();
  }
  function pose() {
    const t = +$("#progress").value / 1000,
      j = J[joint - 1];
    const solo = $("#solo").value,
      used = new Set(J.map((j) => j.channel));
    const { state, label } = solo
      ? { state: preview(t, solo), label: channels[solo] }
      : cycle(t, used);
    $("#coord").textContent = t ? label : " +X forward · Z up";
    root.pose(state);
    axis.visible = !!j && j.type !== "path";
    if (j) {
      root.updateMatrixWorld(true);
      axis.position.setFromMatrixPosition(root.nodes[joint].matrixWorld);
      const dir = new T.Vector3()
        .setComponent("XYZ".indexOf(j.axis), 1)
        .transformDirection(root.nodes[joint].matrixWorld);
      axis.setDirection(dir);
    }
    $("#pc").textContent = Math.round(t * 100) + "%";
    draw();
  }
  function animate(now) {
    if (!play) return;
    if (stamp) phase += (now - stamp) / 1000;
    stamp = now;
    const t = $("#solo").value
      ? (1 - Math.cos(phase * 1.52)) / 2
      : (phase / 7) % 1;
    $("#progress").value = t * 1000;
    pose();
    frame = requestAnimationFrame(animate);
  }
  function stop(reset = false) {
    cancelAnimationFrame(frame);
    play = false;
    stamp = 0;
    $("[data-cmd=run]").textContent = "Play";
    if (reset) {
      phase = 0;
      $("#progress").value = 0;
      pose();
    }
  }
  const name = (i) => (i ? J[i - 1].name : "Fixed chassis");
  const matches = () =>
    P.map((p, i) => i).filter((i) =>
      (P[i].name + " " + name(P[i].joint))
        .toLowerCase()
        .includes($("#part-filter").value.toLowerCase()),
    );
  function highlight() {
    root.highlight(selected, joint);
    $("#selection").textContent = selected.size + " / " + P.length;
    $("[data-cmd=assign]").disabled = !selected.size || !joint;
    $("[data-cmd=fixed]").disabled = !selected.size;
    pose();
  }
  function parts() {
    $(".rg-parts").innerHTML =
      matches()
        .map(
          (i) =>
            `<label title="${e(P[i].name)}"><input type="checkbox" value="${i}" ${selected.has(i) ? "checked" : ""}><span>${e(P[i].name)}</span><small>${e(name(P[i].joint))}</small></label>`,
        )
        .join("") || "<small>No matching parts</small>";
    highlight();
  }
  function refresh() {
    const j = J[joint - 1];
    const sel = $("#solo"),
      was = sel.value;
    sel.innerHTML = optionList();
    function optionList() {
      return (
        '<option value="">Full cycle</option>' +
        [...new Set(J.map((j) => j.channel))]
          .map((k) => opt(k, channels[k], was))
          .join("")
      );
    }
    $("[data-cmd=run]").disabled = !J.length;
    $("#joint-options").innerHTML =
      `<select id="joint" aria-label="Motion group">${[0, ...J.map((_, i) => i + 1)].map((i) => opt(i, name(i) + " (" + P.filter((p) => p.joint === i).length + ")", joint)).join("")}</select>` +
      (!j
        ? "<p>Add a joint to move a group of parts. Leave the chassis fixed.</p>"
        : `<div class="rg-line"><label>Group name<input id="jname" maxlength="40" required value="${e(j.name)}"></label>${select("Driven by", "channel", channels, j.channel)}</div>
  <div class="rg-line">${select("Motion", "kind", j.type === "path" ? { path: "CAD path", hinge: "Pivot", slide: "Slide" } : j.type === "spin" ? { spin: "Rotate" } : { hinge: "Pivot", slide: "Slide" }, j.type)}${select("Axis", "axis", { X: "X", Y: "Y", Z: "Z" }, j.axis)}${input(j.type === "path" ? "Path fraction" : j.type === "spin" ? "Ratio ×" : j.type === "slide" ? "Travel mm" : "Travel °", "amount", j.amount)}</div>
  <label ${j.type === "path" ? "hidden" : ""}>Parent<select id="parent">${Array.from({ length: joint }, (_, i) => opt(i, name(i), j.parent)).join("")}</select></label>
  ${["path", "slide"].includes(j.type) ? "" : `<div class="rg-line">${j.pivot.map((v, i) => input("XYZ"[i] + " mm", "pivot" + i, v)).join("")}</div>`}
  <div class="rg-line">${["path", "slide"].includes(j.type) ? "" : btn("pick", "Pick pivot") + btn("center", "Center")}${btn("remove", "Remove joint")}</div>`);
    parts();
  }
  function notify(s) {
    $("#rig-note").textContent = s;
  }
  function command(cmd) {
    const j = J[joint - 1];
    picking = false;
    notify("");
    if (cmd === "run") {
      if (play) return stop();
      play = true;
      const t = Number($("#progress").value) / 1000;
      phase = $("#solo").value ? Math.acos(1 - 2 * t) / 1.52 : 7 * t;
      $("[data-cmd=run]").textContent = "Pause";
      frame = requestAnimationFrame(animate);
    } else if (cmd === "home") stop(true);
    else if (cmd === "fit") home();
    else if (cmd === "pick") {
      stop(true);
      picking = true;
      notify("Click the hinge center on the stowed assembly.");
    } else if (cmd === "center") {
      const ids = selected.size
        ? [...selected]
        : P.flatMap((p, i) => (p.joint === joint ? [i] : []));
      if (!ids.length)
        return notify("Select the parts to center the pivot on.");
      j.pivot = center(model, ids, mat);
      rebuild();
    } else if (cmd === "clear") {
      selected.clear();
      parts();
    } else if (cmd === "all") {
      selected = new Set(matches());
      parts();
    } else if (cmd === "add") {
      const channel = "intake",
        [type, axis, amount] = presets[channel];
      J.push({
        channel,
        name: "Joint " + (J.length + 1),
        type,
        axis,
        amount,
        parent: 0,
        pivot: selected.size
          ? center(model, [...selected], mat)
          : [260, 0, 220],
      });
      joint = J.length;
      for (const i of selected) P[i].joint = joint;
      selected.clear();
      rebuild();
    } else if (cmd === "remove") {
      for (const p of P)
        p.joint =
          p.joint === joint ? 0 : p.joint > joint ? p.joint - 1 : p.joint;
      for (const child of J)
        child.parent =
          child.parent === joint
            ? 0
            : child.parent > joint
              ? child.parent - 1
              : child.parent;
      J.splice(joint - 1, 1);
      joint = Math.min(joint, J.length);
      rebuild();
    } else if (cmd === "assign" || cmd === "fixed") {
      for (const i of selected) P[i].joint = cmd === "fixed" ? 0 : joint;
      selected.clear();
      rebuild();
    }
  }
  el.onclick = (ev) => {
    const cmd = ev.target.closest("[data-cmd]")?.dataset.cmd;
    if (cmd) command(cmd);
  };
  $("#part-filter").oninput = parts;
  $("#progress").oninput = () => {
    stop();
    pose();
  };
  el.onchange = (ev) => {
    const t = ev.target,
      id = t.id,
      v = t.value,
      j = J[joint - 1];
    if (t.type === "checkbox") {
      selected[t.checked ? "add" : "delete"](+v);
      highlight();
      return;
    }
    if (!t.checkValidity()) return;
    if (id === "progress") return;
    if (id === "solo") {
      stop(true);
      return;
    }
    if (id === "joint") {
      joint = +v;
      selected.clear();
      picking = false;
      notify("");
      refresh();
      return;
    }
    if (["up", "turn", "width", "floor"].includes(id)) {
      const old = mat.clone().invert();
      F[id] = id === "up" ? v : +v;
      const transform = fit(model).multiply(old);
      for (const j of J) {
        j.pivot = new T.Vector3(...j.pivot)
          .multiplyScalar(0.001)
          .applyMatrix4(transform)
          .multiplyScalar(1000)
          .toArray()
          .map(Math.round);
      }
      rebuild();
      home();
      return;
    }
    if (!j) return;
    if (id === "jname") j.name = v.trim() || "Joint " + joint;
    else if (id === "channel") {
      if (j.name === channels[j.channel] || j.name.startsWith("Joint "))
        j.name = channels[v];
      j.channel = v;
      [j.type, j.axis, j.amount] = presets[v];
    } else if (id === "kind") {
      j.type = v;
      j.amount = v === "slide" ? 300 : 90;
    } else if (id === "axis") j.axis = v;
    else if (id === "amount" || id === "parent") j[id] = +v;
    else if (id.startsWith("pivot")) j.pivot[+id.slice(-1)] = +v;
    else return;
    rebuild();
  };
  let start;
  const ray = new T.Raycaster();
  renderer.domElement.addEventListener("pointerdown", (ev) => {
    start = [ev.clientX, ev.clientY];
  });
  renderer.domElement.addEventListener("pointerup", (ev) => {
    if (!start || Math.hypot(start[0] - ev.clientX, start[1] - ev.clientY) > 5)
      return;
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        (2 * (ev.clientX - r.left)) / r.width - 1,
        1 - (2 * (ev.clientY - r.top)) / r.height,
      ),
      camera,
    );
    const hit = ray.intersectObjects(root.parts, false)[0];
    if (!hit) return;
    if (picking && joint) {
      J[joint - 1].pivot = hit.point
        .multiplyScalar(1000)
        .toArray()
        .map(Math.round);
      picking = false;
      notify("Pivot set. Use Play to check the sweep.");
      rebuild();
      return;
    }
    if (!ev.shiftKey) selected.clear();
    const i = root.pick(hit);
    selected[selected.has(i) ? "delete" : "add"](i);
    parts();
  });
  rebuild();
  if (P.length === 1)
    notify(
      "One solid. To move just the mechanisms, re-export them as separate parts in the same coordinates.",
    );
  return {
    thumbnail() {
      stop(true);
      axis.visible = false;
      grid.visible = false;
      arrow.visible = false;
      root.highlight(new Set(), 0);
      home();
      axis.visible = false;
      draw();
      const c = document.createElement("canvas");
      c.width = 440;
      c.height = 268;
      const s = renderer.domElement,
        h = Math.min(268, (440 * s.height) / s.width),
        w = (h * s.width) / s.height;
      c.getContext("2d").drawImage(s, (440 - w) / 2, (268 - h) / 2, w, h);
      grid.visible = arrow.visible = true;
      highlight();
      return c.toDataURL("image/webp", 0.87);
    },
    close() {
      stop();
      observer.disconnect();
      controls.dispose();
      dispose(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      el.onclick = el.onchange = null;
    },
  };
}
