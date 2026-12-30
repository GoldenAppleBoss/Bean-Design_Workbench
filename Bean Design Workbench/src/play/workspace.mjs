// Shared by installed rigs, uploaded joints and specialist physics engines.
// Never persist a selection, hidden part, pose, run or model-specific option.
import { choices, inspectorKey as key, inspectorSettings as settings } from "./preferences.mjs";
export { settings };
let raw;
try {
  raw = JSON.parse(localStorage.getItem(key));
} catch {}
export const prefs = settings(raw);
export function remember(change) {
  Object.assign(prefs, settings({ ...prefs, ...change }));
  try {
    localStorage.setItem(key, JSON.stringify(prefs));
  } catch {}
}

export function workspace(stage, stop) {
  const one = (s) => document.querySelector(s);
  const panel = one("#panel"),
    host = one("#review"),
    mobile = one("#mobileReview");
  const tools = document.createElement("div");
  tools.id = "cadTools";
  while (host.nextElementSibling) tools.append(host.nextElementSibling);
  panel.append(tools);
  const tabs = document.createElement("div");
  tabs.id = "modes";
  tabs.innerHTML =
    '<button id="tabInspect">Inspect</button><button id="tabRun">Simulation</button>';
  one("#robot").after(tabs);
  const settings = document.createElement("div");
  settings.id = "viewerSettings";
  settings.innerHTML =
    '<label>Mouse speed<select id="sensitivity23"><option value="0.55">Precise</option><option value="1">Standard</option><option value="1.65">Fast</option></select></label><label><input type="checkbox" name="fit">Fit on start</label><label><input type="checkbox" name="auto">Autoplay</label><label><input type="checkbox" name="tree">Assembly tree</label><label><input type="checkbox" name="readouts">Readouts</label>';
  const preferences = document.createElement("details");
  preferences.id = "workspacePreferences";
  preferences.innerHTML = "<summary>Settings</summary>";
  preferences.append(settings);
  tabs.after(preferences);
  document.addEventListener("pointerdown", (e) => {
    if (!preferences.contains(e.target)) preferences.open = false;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") preferences.open = false;
  });
  const mouse = one("#sensitivity23");
  mouse.value = String(prefs.sensitivity);
  mouse.onchange = () => {
    remember({ sensitivity: +mouse.value });
    stage.querySelector("canvas")?.onviewerchange23?.(+mouse.value);
    one("#physicsStage iframe")
      ?.contentDocument?.querySelector("main canvas")
      ?.onviewerchange23?.(+mouse.value);
  };
  mouse.onchange();
  for (const el of settings.querySelectorAll("input")) {
    el.checked = prefs[el.name];
    const apply = () => {
      if (el.name === "tree")
        document.body.classList.toggle("no-tree", !el.checked);
      if (el.name === "readouts") {
        document.body.classList.toggle("no-readouts", !el.checked);
        one("#physicsStage iframe")?.contentDocument?.body?.classList.toggle(
          "no-readouts",
          !el.checked,
        );
      }
    };
    el.onchange = () => {
      remember({ [el.name]: el.checked });
      apply();
    };
    apply();
  }
  function view(run) {
    document.body.classList.toggle("simulation", run);
    if (!run) stop();
    host.hidden = !run;
    tools.hidden = run;
    panel.scrollTop = 0;
    one("#tabRun").setAttribute("aria-pressed", run);
    one("#tabInspect").setAttribute("aria-pressed", !run);
  }
  function show(run) {
    if (!run && location.protocol !== "file:") {
      const url = new URL(location.href);
      url.searchParams.delete("simulation");
      history.replaceState(null, "", url);
    }
    view(run);
    panel.dispatchEvent(new Event("workspacechange"));
    if (matchMedia("(max-width:1000px)").matches) {
      one("#tree").classList.remove("open");
      panel.classList.toggle("open", !run);
    }
  }
  one("#tabRun").onclick = () => show(true);
  one("#tabInspect").onclick = () => show(false);
  mobile.hidden = true;
  one("#right").textContent = "Controls";
  return view;
}
export function timeline(stage) {
  const dock = document.createElement("div");
  dock.id = "reviewDock";
  dock.hidden = true;
  stage.append(dock);
  dock.innerHTML = `<div class="rv-row"><strong></strong><output></output></div>
 <input type="range" aria-label="Sequence frame" title="Drag to scrub. Use arrow keys for single frames." min="0" step="1" value="0">
 <div class="rv-row"><button data-act="prev" aria-label="First frame" title="First frame">Start</button><button data-act="back" aria-label="Back one frame">−1f</button><button data-act="play">Play</button><button data-act="nextFrame" aria-label="Forward one frame">+1f</button><button data-act="next" aria-label="Last frame" title="Last frame">End</button>
 <select aria-label="Playback speed">${choices.speed.map((n) => '<option value="' + n + '">' + n + "×</option>").join("")}</select><button data-act="loop" aria-pressed="${prefs.loop}">Loop</button></div>`;
  dock.querySelector("select").value = String(prefs.speed);
  return dock;
}

// One press steps immediately. Repeating stops on release, blur or unloading.
export function frameButtons(dock, step) {
  let timer;
  function cancel() {
    clearTimeout(timer);
  }
  for (const [key, delta] of [
    ["back", -1],
    ["nextFrame", 1],
  ]) {
    const btn = dock.querySelector("[data-act=" + key + "]");
    btn.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      e.preventDefault();
      cancel();
      btn.focus({ preventScroll: true });
      btn.setPointerCapture(e.pointerId);
      const advance = () =>
        dock.isConnected && !dock.hidden && step(delta) !== false;
      const repeat = () => {
        if (advance()) timer = setTimeout(repeat, 55);
      };
      if (advance()) timer = setTimeout(repeat, 330);
    };
    btn.onpointercancel = btn.onlostpointercapture = btn.onpointerup = cancel;
    btn.onclick = (e) => {
      if (!e.detail) step(delta);
    };
    btn.oncontextmenu = (e) => e.preventDefault();
  }
  window.addEventListener("blur", cancel);
  return Object.assign(cancel, {
    dispose() {
      cancel();
      window.removeEventListener("blur", cancel);
    },
  });
}
