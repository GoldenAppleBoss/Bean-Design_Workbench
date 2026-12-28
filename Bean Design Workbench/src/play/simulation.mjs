// One visible simulation surface. Solver documents keep ownership of their
// scene, frame clock and inputs, including handlers bound directly to nodes.
import { prefs } from "./workspace.mjs";
const names = {
  approach: "Approach",
  force: "Force",
  lat: "Lateral offset",
  pitch: "Pitch",
  rpm: "Speed",
  range: "Range",
  fuelCount: "Fuel count",
  lanes: "Lanes",
  field: "Field elements",
  enableFieldElements: "Field elements",
  hopperFirst: "Hopper first",
  follow: "Follow piece",
  compress: "Compression",
  jog: "Pulse intake",
  squeeze: "Compression",
  preload: "Preload",
  pad: "Test pad",
  filter: "Assembly",
  camera: "Shot camera",
  view: "Detail view",
};
const text = (e) => e?.textContent.trim() || "";
function change(el, value, type = "change") {
  el.value = value;
  el.dispatchEvent(
    new el.ownerDocument.defaultView.Event(type, { bubbles: true }),
  );
}
function mirror(el) {
  const button = el.tagName === "BUTTON",
    check = el.type === "checkbox";
  const node = document.createElement(el.localName);
  for (const k of ["type", "min", "max", "step", "title"])
    if (el.hasAttribute(k)) node.setAttribute(k, el.getAttribute(k));
  const row = button ? node : document.createElement("label");
  const output = document.createElement("small");
  if (button || check) node.onclick = () => el.click();
  else {
    node.oninput = () => change(el, node.value, "input");
    node.onchange = () => change(el, node.value);
  }
  if (!button) {
    const label = el.closest("label");
    const caption = Array.from(label?.childNodes || [])
      .filter((n) => n.nodeType === 3)
      .map(text)
      .join(" ")
      .trim();
    const span = document.createElement("span");
    span.textContent =
      (el.id === "rpm" && caption) ||
      names[el.id] ||
      el.getAttribute("aria-label") ||
      caption ||
      el.id.replace(/([A-Z])/g, " $1") ||
      text(label?.querySelector("span")) ||
      "Value";
    span.append(output);
    row.append(span, node);
  }
  let options;
  function update() {
    if (button) {
      const title = el.getAttribute("aria-label") || text(el);
      if (node.textContent !== title) node.textContent = title;
      node.setAttribute(
        "aria-pressed",
        el.getAttribute("aria-pressed") === "true" ||
          el.classList.contains("on"),
      );
    } else {
      if (el.options && options !== el.innerHTML) {
        options = el.innerHTML;
        node.replaceChildren(
          ...Array.from(el.options, (o) =>
            Object.assign(new Option(o.text, o.value), {
              disabled: o.disabled,
            }),
          ),
        );
      }
      if (check) node.checked = el.checked;
      else if (node.value !== el.value && document.activeElement !== node)
        node.value = el.value;
      if (el.type === "range")
        output.textContent =
          text(el.closest("label")?.querySelector("output")) || el.value;
    }
    node.disabled = el.disabled;
  }
  update();
  return { el, row, update };
}

// Scale mouse deltas in standalone solvers without moving the picking ray
// for touch gestures or a grabbed game piece.
function mouseSpeed(doc) {
  const canvas = doc.querySelector("#stage canvas");
  if (!canvas) return;
  let origin;
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      origin = null;
      if (
        e.pointerType !== "mouse" ||
        doc.querySelector("#grab.on,#grab.active,#grab[aria-pressed=true]")
      )
        return;
      origin = [e.clientX, e.clientY];
    },
    true,
  );
  canvas.addEventListener("lostpointercapture", () => (origin = null));
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (!origin || !e.buttons || prefs.sensitivity === 1) return;
      Object.defineProperties(e, {
        clientX: {
          value: origin[0] + (e.clientX - origin[0]) * prefs.sensitivity,
        },
        clientY: {
          value: origin[1] + (e.clientY - origin[1]) * prefs.sensitivity,
        },
      });
    },
    true,
  );
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (prefs.sensitivity !== 1)
        Object.defineProperty(e, "deltaY", {
          value: e.deltaY * prefs.sensitivity,
        });
    },
    true,
  );
}

// The archived shot and lift players rebuild their orthographic camera on
// every frame. Preserve their moving target and apply the user's view last.
function recordingCamera(doc) {
  const finish = doc.defaultView.BeanFinish,
    canvas = doc.querySelector("#stage canvas");
  if (!finish || !canvas) return;
  const draw = finish.draw,
    shot = doc.querySelector("#camera");
  let yaw,
    pitch,
    zoom = 1,
    x = 0,
    y = 0,
    drag;
  function redraw() {
    doc.querySelector("#arc").dispatchEvent(new doc.defaultView.Event("input"));
  }
  function reset() {
    yaw = pitch = undefined;
    zoom = 1;
    x = y = 0;
  }
  shot?.addEventListener("change", reset, true);
  finish.draw = function (T, renderer, scene, cam, ...args) {
    if (yaw === undefined)
      return draw.call(this, T, renderer, scene, cam, ...args);
    const saved = cam.clone(),
      distance = shot ? 262 : 130;
    const target = cam
      .getWorldDirection(new T.Vector3())
      .multiplyScalar(distance)
      .add(cam.position);
    cam.position
      .copy(target)
      .addScaledVector(
        new T.Vector3(
          Math.cos(yaw) * Math.cos(pitch),
          Math.sin(yaw) * Math.cos(pitch),
          Math.sin(pitch),
        ),
        distance,
      );
    cam.lookAt(target);
    cam.translateX(x * (cam.top - cam.bottom));
    cam.translateY(y * (cam.top - cam.bottom));
    cam.zoom = zoom;
    cam.updateProjectionMatrix();
    try {
      return draw.call(this, T, renderer, scene, cam, ...args);
    } finally {
      cam.copy(saved);
    }
  };
  function set(i) {
    reset();
    if (shot) change(shot, "iso");
    else doc.querySelector("#iso")?.click();
    yaw = [-0.95, -Math.PI / 2, 0][i];
    pitch = i ? 0 : 0.42;
    zoom = shot?.value === "iso" ? 0.84 : 1;
    redraw();
  }
  canvas.oncontextmenu = (e) => e.preventDefault();
  const listen = (key, fn) =>
    canvas.addEventListener(
      key,
      (e) => {
        e.stopImmediatePropagation();
        fn(e);
      },
      { capture: true, passive: false },
    );
  listen("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    if (yaw === undefined) set(0);
    drag = { x: e.clientX, y: e.clientY, pan: e.button !== 0 || e.shiftKey };
  });
  listen("pointermove", (e) => {
    if (!drag) return;
    const dx = (e.clientX - drag.x) * prefs.sensitivity,
      dy = (e.clientY - drag.y) * prefs.sensitivity;
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (drag.pan) {
      x -= dx / (canvas.clientHeight * zoom);
      y += dy / (canvas.clientHeight * zoom);
    } else {
      yaw -= dx * 0.007;
      pitch = Math.max(-1.55, Math.min(1.55, pitch + dy * 0.007));
    }
    redraw();
  });
  for (const key of ["pointerup", "lostpointercapture", "pointercancel"])
    listen(key, () => (drag = null));
  listen("wheel", (e) => {
    e.preventDefault();
    if (yaw === undefined) set(0);
    zoom = Math.min(
      12,
      Math.max(0.15, zoom * Math.exp(-e.deltaY * 0.0011 * prefs.sensitivity)),
    );
    redraw();
  });
  return set;
}

export function simulation(host, id) {
  const q = (s) => document.querySelector(s);
  const menu = document.createElement("select");
  menu.id = "studyMode";
  menu.setAttribute("aria-label", "Simulation study");
  q("#modes").after(menu);
  const choices = Array.from(
    host.querySelectorAll("[data-mode],[data-run]"),
  ).filter((b) => !b.closest("[hidden].rv-runs"));
  for (const [i, b] of choices.entries())
    menu.add(new Option(b.textContent, String(i)));
  menu.onchange = () => choices[menu.selectedIndex]?.click();
  const camera = document.createElement("div");
  camera.id = "simCamera";
  camera.innerHTML =
    "<button>Fit</button><button>Side</button><button>Front</button>";
  const status = document.createElement("div");
  status.id = "simPhase";
  status.innerHTML =
    "<strong></strong><small>Drag to orbit · Right-drag to pan · Scroll to zoom</small>";
  q("section").append(camera, status);
  const rail = document.createElement("div");
  rail.id = "simRail";
  rail.innerHTML =
    '<details open><summary>Study settings</summary><div id="simInputs"></div><button id="simRestart">Run again</button></details><div id="simReadings"><h2>Live telemetry</h2><div id="simMetrics"></div><p></p><div id="simSummary"></div></div>';
  host.before(rail);
  const inputs = q("#simInputs"),
    metrics = q("#simMetrics"),
    summary = q("#simSummary");
  let source,
    recordView,
    bindings = [],
    last = "",
    timer;
  function cameraView(i) {
    const find = (s) => source?.querySelector(s);
    if (recordView) return recordView(i);
    if (!source && i === 0 && host.querySelector(".rv-active:not([hidden])"))
      return host.querySelector("[data-act=fit]").click();
    // Onyx moves Fit out of #views. Its motion control uses the current tape pose.
    if (source && id === "strata" && i === 0)
      return find("#review [data-act=fit]")?.click();
    if (!source || id === "strata") {
      const doc = source || document;
      const target = ["Fit", "Right", "Front"][i];
      Array.from(doc.querySelectorAll("#views button"))
        .find((b) => text(b) === target)
        ?.click();
    } else if (id === "summit")
      find(["#home", "#sideView", "#front"][i])?.click();
    else if (id === "dumper")
      change(find("#view"), ["Isometric", "Side", "Intake"][i]);
    else find(["#iso", "#side", "#head"][i])?.click();
  }
  Array.from(camera.children).forEach(
    (b, i) => (b.onclick = () => cameraView(i)),
  );
  q("#simRestart").onclick = () => {
    const restart = source?.querySelector(
      id === "summit"
        ? "#solve"
        : id === "strata"
          ? "#reviewDock .runAgain"
          : id === "dumper"
            ? "#play"
            : "#restart",
    );
    if (source && id === "dumper") {
      source.querySelector("#reset").click();
      if (prefs.auto) restart.click();
    } else if (restart && ["summit", "strata"].includes(id)) restart.click();
    else if (source) {
      const dock = q("#reviewDock");
      dock.querySelector("[data-act=prev]").click();
      if (prefs.auto) dock.querySelector("[data-act=play]").click();
    } else menu.onchange();
  };
  function sync() {
    const doc = source || document,
      find = (s) => doc.querySelector(s),
      all = (s) => Array.from(doc.querySelectorAll(s));
    const active = choices.findIndex(
      (b) => b.getAttribute("aria-pressed") === "true",
    );
    if (active >= 0) menu.selectedIndex = active;
    const low = source && id === "summit",
      dum = source && id === "dumper",
      onyx = source && id === "strata";
    const selector = !source
      ? "#review .rv-options :is(select,input,button)"
      : low
        ? "#setup :is(select,input,button):not(#solve,#hide),#filter,#guards,#cut,#field"
        : dum
          ? "#view,#test :is(select,input,button):not(#mode,#play,#reset,#rate)"
          : onyx
            ? "#review :is(input,select,button):not([data-run],[data-act],.rv-steps button),#enableFieldElements,#rvRingTools button"
            : "#filter,#drive,#speed,#feed,#fault,#pad,#cut,#cover,#camera,#grip,#hang";
    const fields = all(selector).filter(
      (e) => !e.closest("[hidden]") && e.getClientRects().length,
    );
    if (
      fields.length !== bindings.length ||
      fields.some((e, i) => bindings[i]?.el !== e)
    ) {
      bindings = fields.map(mirror);
      inputs.replaceChildren(...bindings.map((b) => b.row));
    } else bindings.forEach((b) => b.update());
    if (dum) {
      const mode = find("#mode").value;
      const idx = choices.findIndex((b) => b.dataset.mode === mode);
      if (idx >= 0 && idx !== menu.selectedIndex) menu.selectedIndex = idx;
    }
    const phase =
      text(
        find(
          low
            ? "#phase"
            : dum
              ? "#status"
              : source && !onyx
                ? "#phase,#count"
                : "#reviewDock strong",
        ),
      ) ||
      menu.selectedOptions[0]?.textContent ||
      "Manual drives";
    if (status.firstChild.textContent !== phase)
      status.firstChild.textContent = phase;
    if (!prefs.readouts) return;
    const rows = (selector) =>
      all(selector).map((e) => [text(e.firstChild), text(e.lastChild)]);
    const values = (list) =>
      list
        .map(([label, key]) => [
          label,
          find("#" + key)?.closest("[hidden]") ? "" : text(find("#" + key)),
        ])
        .filter((pair) => pair[1]);
    let items,
      details = [],
      note = "";
    if (low) {
      items = rows("#live>div");
      details = rows("#readout .row");
      note = text(find("#readout p"));
    } else if (dum) {
      const scores = rows("#scores .tile");
      items = scores.slice(0, 4);
      details = [
        ...scores.slice(4),
        ...values([
          ["Fuel", "retained"],
          ["Hopper", "hopperCount"],
          ["Throat", "throatCount"],
          ["Nip", "nipCount"],
          ["Drive", "pidDrive"],
          ["Load", "pidLoad"],
          ["Amplitude", "pidAmplitude"],
          ["Target", "pidTarget"],
          ["Feed", "feedState"],
          ["Pressure", "pressure"],
          ["Queue", "queueState"],
          ["Sensors", "beams"],
        ])
          .filter(([, v]) => v !== "—")
          .map(([k, v]) => [k, v.replace(/^Drive /, "")]),
      ];
      note = text(find("#surface"));
    } else if (!source || onyx) {
      items = rows("#review .rv-meta>span");
      note = [
        text(find("#review .rv-note")),
        text(find("#review .motorState")),
        text(find("#rvGrabHint")),
      ]
        .filter(Boolean)
        .join(" ");
    } else {
      items = values([
        ["Time", "clock"],
        ["Progress", "percent"],
        ["Lift", "count"],
        ["Phase", "phase"],
      ]);
      note = text(find("#detail")) || text(find("#result"));
    }
    if (dum && !items.length) items = details.splice(0, 2);
    if (!items.length) items = [["Study", phase]];
    const key = JSON.stringify([items, details, note]);
    if (last === key) return;
    last = key;
    function paint(parent, entries) {
      parent.replaceChildren(
        ...entries.map(([label, value]) => {
          const cell = document.createElement("div"),
            k = document.createElement("small"),
            v = document.createElement("strong");
          k.textContent = label;
          v.textContent = value;
          cell.append(k, v);
          return cell;
        }),
      );
    }
    paint(metrics, items);
    paint(summary, details);
    q("#simReadings p").textContent = note;
  }
  function attach(doc) {
    if (
      source === doc &&
      timer &&
      document.body.classList.contains("simulation")
    )
      return;
    if (doc && ["summit", "dumper"].includes(id)) mouseSpeed(doc);
    source = doc;
    recordView = doc?.querySelector("#arc") ? recordingCamera(doc) : null;
    last = "";
    bindings = [];
    inputs.replaceChildren();
    metrics.replaceChildren();
    summary.replaceChildren();
    q("#simReadings p").textContent = "";
    clearInterval(timer);
    timer = null;
    if (document.body.classList.contains("simulation")) {
      sync();
      timer = setInterval(sync, 125);
    }
  }
  q("#tabRun").addEventListener("click", () => {
    if (!q("#physicsStage iframe") && q("#reviewDock")?.hidden) menu.onchange();
  });
  q("#panel").addEventListener("workspacechange", () =>
    attach(q("#physicsStage iframe")?.contentDocument),
  );
  return attach;
}
