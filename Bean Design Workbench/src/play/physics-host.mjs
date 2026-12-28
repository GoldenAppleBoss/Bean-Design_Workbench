// The standalone solver documents own their WebGL scenes and input forms.
// Keep one visible transport. Seek on the solver's actual frame grid.
import { timeline, prefs, remember, frameButtons } from "./workspace.mjs";
import lowData from "../lowline.json" with { type: "json" };
import climbData from "../climb.json" with { type: "json" };
import secureData from "../secure.json" with { type: "json" };
import relayData from "../relay-assets.json" with { type: "json" };

const recordings = {
  low: { shot: lowData.files.shot.url },
  relay: { shot: relayData.files.shot.url },
  h2: {
    shot: "assets/robots/h2-shot.html",
    lift: "assets/robots/h2-climb.html",
  },
  hopper: { shot: "assets/robots/hopper-shot.html" },
  secure: {
    shot: secureData.files["Shot.html"].url,
    lift: secureData.files["Climb.html"].url,
  },
  climb: { shot: climbData.files.Shot.url, lift: climbData.files.Climb.url },
};
const studies = {
  summit: [
    "../assets/lowline/summit-h.html",
    { feed: "Pickup & shot", high: "High climb", medium: "Medium climb" },
  ],
  strata: [
    "Onyx-27.html",
    {
      intake: "Pickup",
      low: "Cave L1",
      high: "Cave L2",
      slot: "Classifier",
      gem: "Gemstone",
      climb: "Low climb",
      summit: "Traversal",
    },
  ],
  dumper: [
    "Dumper-F3.html",
    {
      pickup: "Ground pickup",
      burst: "Burst",
      full: "Discharge",
      load: "Fill & settle",
      pass: "Pass",
      close: "Close shot",
      drop: "Drop",
      deploy: "Deploy",
      return: "Return",
    },
  ],
};
export function physicsHost(id, stage, params, stop, standardDock, attach) {
  const recording = recordings[id];
  if (!(studies[id] || recording) || window.BIO_LOCAL) return null;
  const [file, modes] = studies[id] || [
      null,
      { shot: "Shot study", ...(recording.lift ? { lift: "Lift study" } : {}) },
    ],
    onyx = id === "strata",
    low = id === "summit";
  const box = document.createElement("div");
  box.className = "physics-options";
  box.innerHTML = '<h2>Physics</h2><div class="rv-runs"></div>';
  const runs = box.lastElementChild;
  if (recording) box.firstElementChild.textContent = "Original studies";
  document.querySelector("#review").prepend(box);
  const mount = document.createElement("div");
  mount.id = "physicsStage";
  mount.hidden = true;
  document.querySelector("section").append(mount);
  let raf, frame, dock, cleanup;
  function close() {
    if (!frame) return;
    cancelAnimationFrame(raf);
    cleanup?.();
    cleanup = null;
    frame.remove();
    dock.remove();
    stage.append(standardDock);
    mount.hidden = true;
    frame = null;
    attach(null);
    document.body.classList.remove("physics-active");
    for (const b of runs.children) b.setAttribute("aria-pressed", "false");
    const u = new URL(location.href);
    u.searchParams.delete("run");
    history.replaceState(null, "", u);
  }
  function open(mode) {
    close();
    stop();
    const u = new URL(location.href);
    u.searchParams.set("run", mode);
    history.replaceState(null, "", u);
    const url = new URL(
      recording ? "../" + recording[mode] : file,
      location.href,
    );
    url.search = u.search;
    url.searchParams.delete("inspect");
    if (onyx && !params.has("field")) url.searchParams.set("field", "1");
    if (id === "dumper" && mode === "pickup" && !params.has("count"))
      url.searchParams.set("count", 24);
    for (const b of runs.children)
      b.setAttribute("aria-pressed", b.dataset.mode === mode);
    document.querySelector("#panel").classList.remove("open");
    document.body.classList.add("physics-active");
    standardDock.remove();
    mount.hidden = false;
    frame = document.createElement("iframe");
    frame.title = modes[mode] + " physics";
    const current = frame;
    frame.onload = () => {
      if (frame === current) connect(frame.contentDocument, mode);
    };
    frame.src = url.href;
    mount.append(frame);
    dock = timeline(mount);
    dock.querySelector("strong").textContent = "Loading " + modes[mode] + "…";
  }
  function connect(doc, mode) {
    const q = (s) => doc.querySelector(s),
      get = (a) => dock.querySelector('[data-act="' + a + '"]');
    const style = doc.createElement("style");
    const scene = onyx ? "main" : "#stage";
    style.textContent =
      "html,body{margin:0!important;height:100dvh!important;overflow:hidden!important}body{visibility:hidden!important}" +
      scene +
      "{position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;min-height:0!important;max-width:none!important}" +
      scene +
      " canvas{visibility:visible!important}";
    doc.head.append(style);
    doc.defaultView.dispatchEvent(new doc.defaultView.Event("resize"));
    attach(doc);
    if (recording) {
      const arc = q("#arc");
      if (!arc) return;
      const seconds = mode === "lift" ? (id === "climb" ? 12 : 4.45) : +arc.max;
      const end = Math.round(seconds * 60);
      const range = dock.querySelector("input"),
        speed = dock.querySelector("select");
      const play = get("play");
      let running = prefs.auto,
        t = 0,
        last = null,
        previous = -1;
      range.max = end;
      dock.hidden = false;
      dock.querySelector("strong").textContent = modes[mode];
      function render(n) {
        n = Math.max(0, Math.min(end, n));
        if (n !== previous) {
          previous = n;
          arc.value = (+arc.max * n) / end;
          arc.dispatchEvent(
            new doc.defaultView.Event("input", { bubbles: true }),
          );
          range.value = n;
          dock.querySelector("output").textContent =
            n + " / " + end + " f · " + (n / 60).toFixed(3) + " s";
        }
        play.textContent = running ? "Pause" : n === end ? "Replay" : "Play";
      }
      const seek = (n) => {
        running = false;
        t = Math.max(0, Math.min(end, n));
        render(t);
      };
      range.onpointerdown = () => seek(+range.value);
      range.oninput = () => seek(+range.value);
      get("prev").onclick = () => seek(0);
      get("next").onclick = () => seek(end);
      const held = frameButtons(dock, (d) => seek(+range.value + d));
      cleanup = held.dispose;
      play.onclick = () => {
        if (t >= end) t = 0;
        running = !running;
        last = null;
        render(Math.floor(t));
      };
      get("loop").onclick = () => {
        remember({ loop: !prefs.loop });
        get("loop").setAttribute("aria-pressed", prefs.loop);
      };
      speed.onchange = () => remember({ speed: +speed.value });
      function tick(now) {
        if (running) {
          t +=
            last == null ? 0 : Math.min(100, now - last) * 0.06 * prefs.speed;
          if (t >= end) {
            if (prefs.loop) t %= end;
            else {
              running = false;
              t = end;
            }
          }
          render(Math.floor(t));
        }
        last = now;
        raf = requestAnimationFrame(tick);
      }
      render(0);
      raf = requestAnimationFrame(tick);
      return;
    }
    if (onyx) {
      for (const el of doc.querySelectorAll("[data-run]")) el.hidden = true;
      doc.querySelector("main canvas")?.onviewerchange23?.(prefs.sensitivity);
      style.textContent +=
        " #review .rv-close,#review [data-act=joints]{display:none!important}";
      doc.addEventListener(
        "click",
        (event) => {
          if (
            event.target.closest(
              "#tabInspect,[data-act=reset],[data-act=joints]",
            )
          )
            document.querySelector("#tabInspect").click();
        },
        true,
      );
    }
    const range = dock.querySelector("input"),
      speed = dock.querySelector("select");
    const slider = () =>
      q(low ? "#track" : onyx ? "#reviewDock input[type=range]" : "#progress");
    const play = () =>
      q(low ? "#play" : onyx ? "#reviewDock [data-act=play]" : "#togglePlay");
    const label = dock.querySelector("strong"),
      out = dock.querySelector("output");
    label.textContent = modes[mode];
    // The Mine and the starting robot are over two metres apart. Frame both
    // against the actual canvas projection instead of the bare CAD extents.
    function frameOnyx() {
      if (!onyx || !prefs.fit) return;
      const live = doc.defaultView.onyxLive;
      if (!live || live.hookView22) return;
      live.pointAt22?.(null);
      if (mode !== "intake") return;
      const camera = live.camera?.();
      if (!camera) return;
      camera.updateMatrixWorld();
      const tape = doc.defaultView.onyxPlayback23;
      const snapshot = tape?.active ? tape.frames[tape.index] : live;
      const robot = snapshot.bot || live.bot;
      const ring =
        snapshot.ringBody?.translation?.() || live.ringBody?.translation?.();
      let extent = 1;
      for (const [point, radius, height] of [
        [robot, 0.66, 1.15],
        [ring, 0.17, 0.17],
      ]) {
        if (!point) continue;
        for (const dx of [-radius, radius])
          for (const dy of [-radius, radius])
            for (const dz of [0, height]) {
              const p = camera.position
                .clone()
                .set(point.x + dx, point.y + dy, (point.z || 0) + dz)
                .project(camera);
              if (Number.isFinite(p.x + p.y))
                extent = Math.max(
                  extent,
                  Math.abs(p.x) * 1.05,
                  Math.abs(p.y) * 1.05,
                );
            }
      }
      if (extent > 1) {
        camera.zoom /= extent;
        camera.updateProjectionMatrix();
        live.pointAt22?.(null);
      }
    }
    function seek(n) {
      const el = slider();
      if (!el) return;
      el.value = n;
      el.dispatchEvent(new doc.defaultView.Event("input", { bubbles: true }));
      // Onyx stores robot transforms in its replay tape. A seek can jump
      // several metres away from the previous live camera target.
      frameOnyx();
    }
    get("prev").onclick = () => seek(slider()?.min || 0);
    get("next").onclick = () => seek(slider()?.max);
    const held = frameButtons(dock, (d) => seek(+slider().value + d));
    get("play").onclick = () => play()?.click();
    range.onpointerdown = () => seek(range.value);
    range.oninput = () => seek(range.value);
    function setSpeed() {
      const el = q(low ? "#rate" : onyx ? "#reviewDock select" : "#clipSpeed");
      if (!el) return;
      const rates = Array.from(el.options, (o) => +o.value);
      for (const o of speed.options) o.disabled = !rates.includes(+o.value);
      const best = rates.reduce(
        (a, b) =>
          Math.abs(b - prefs.speed) < Math.abs(a - prefs.speed) ? b : a,
        1,
      );
      el.value =
        Array.from(el.options).find((o) => +o.value === best)?.value || "1";
      speed.value = String(best);
      el.dispatchEvent(new doc.defaultView.Event("change", { bubbles: true }));
    }
    speed.onchange = () => {
      remember({ speed: +speed.value });
      setSpeed();
    };
    function loop() {
      get("loop").setAttribute("aria-pressed", prefs.loop);
      const btn = q(low ? "#loop" : "#reviewDock [data-act=loop]");
      if (
        btn &&
        (low
          ? btn.classList.contains("on")
          : btn.getAttribute("aria-pressed") === "true") !== prefs.loop
      )
        btn.click();
    }
    get("loop").onclick = () => {
      remember({ loop: !prefs.loop });
      loop();
    };
    let ready = false,
      wasPlaying = false,
      framed = false;
    function sync() {
      raf = requestAnimationFrame(sync);
      const s = slider(),
        btn = play();
      if (!s || !btn || s.closest("[hidden]")) {
        ready = false;
        dock.hidden = true;
        return;
      }
      if (onyx && !framed && +s.max > 1) {
        framed = true;
        doc.querySelector("main canvas")?.onviewerchange23?.(prefs.sensitivity);
        frameOnyx();
      }
      if (!ready) {
        ready = true;
        setSpeed();
        loop();
        if (prefs.auto !== /pause/i.test(btn.textContent)) btn.click();
      }
      dock.hidden = false;
      range.max = s.max;
      range.min = s.min;
      range.value = s.value;
      const title = btn.textContent.trim().replace(/^Resume$/, "Play");
      if (title !== get("play").textContent) get("play").textContent = title;
      const value =
        s.value +
        " / " +
        s.max +
        " f  ·  " +
        (q(low ? "#clock" : onyx ? "#reviewDock output" : "#elapsed")
          ?.textContent.split("·")
          .at(-1) || "");
      if (out.textContent !== value) out.textContent = value;
      if (
        !low &&
        !onyx &&
        prefs.loop &&
        wasPlaying &&
        s.value === s.max &&
        !/pause/i.test(title)
      )
        q("#replay")?.click();
      wasPlaying = /pause/i.test(title);
    }
    sync();
    const pause = () => {
      if (document.hidden && /pause/i.test(play()?.textContent)) play().click();
    };
    document.addEventListener("visibilitychange", pause);
    cleanup = () => {
      held.dispose();
      document.removeEventListener("visibilitychange", pause);
    };
  }
  for (const [mode, label] of Object.entries(modes)) {
    const btn = document.createElement("button");
    btn.dataset.mode = mode;
    btn.textContent = label;
    btn.onclick = () => open(mode);
    runs.append(btn);
  }
  const mode = params.get("run");
  return {
    close,
    open,
    initial: Object.hasOwn(modes, mode) ? mode : null,
    get active() {
      return !!frame;
    },
  };
}
