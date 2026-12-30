import {
  controls as r4Controls,
  summary as r4Summary,
  startLane,
} from "./r4ui.mjs";
import { pairedEstimate } from "./summit-fire.mjs";
import { wantsPractice, mountPractice, practiceOpening } from "./practice.mjs";
import { touchDrive, caveHelp, caveReport, crystalHud } from "./cavern-ui.mjs";
import { standing } from "./cavern.mjs";
import { index, instance, populate, allowed } from "./registry.mjs";
import { bioRules, bioControls, bioFiles, bioScore } from "./bio-ui.mjs";
import { r2Controls, r2Summary, r2Files, saveR2 } from "./bioturret-ui.mjs";
import {
  Match,
  games,
  library,
  lineup,
  skills,
  station,
  short,
  dt,
} from "./engine.mjs";
import { clamp } from "./math.mjs";
import { clock, scoreboard } from "./scoreboard.mjs";
import { shiftGrace } from "./hub.mjs";
import { autoMenu } from "./routes.mjs";
import { autos } from "./auto.mjs";
import {
  monitor,
  guide,
  calls,
  sheet,
  refereeDisplay,
} from "./officials-ui.mjs";
import { physicsHz, SUBSTEPS } from "./physics.mjs";
import { room } from "./flow.mjs";
import { liveF3 } from "./dumper-live.mjs";
import { roles } from "./defense.mjs";
import { Arena } from "./view.mjs";
import { readPreferences } from "./preferences.mjs";
import { inputs, help } from "./input.mjs";
import { readCAD, fitCAD, barriers } from "./importer.mjs";
import { inspect } from "./inspect.mjs";
import { Film, activeAt, every, flipY, keep, sideOf } from "./film.mjs";
import { follow, live, steer } from "./ghost.mjs";
import { coach, driverName, lesson } from "./coach.mjs";
window.saveR2 = saveR2;
if (document.getElementById("motions") && document.getElementById("tree")) {
  inspect().catch((e) => {
    console.error(e);
    const notice = document.getElementById("notice"),
      retry = document.createElement("button");
    notice.textContent =
      "Could not load this assembly. " +
      (e?.message || String(e || "Unknown loading error"));
    retry.textContent = "Retry";
    retry.onclick = () => location.reload();
    notice.append(retry);
  });
} else {
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const icons = {
    play: "M6 4v16l13-8Z",
    pause: "M8 5v14M16 5v14",
    field: "M2 7 12 2l10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
    pad: "M8 6h8q4 0 5 6l1 5q-1 4-5 0l-2-2H9l-2 2q-4 4-5 0l1-5q1-6 5-6ZM6 11h4M8 9v4M15 11h.2M18 10h.2",
    upload: "M4 15v5h16v-5M12 16V3M7 8l5-5 5 5",
    expand: "M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6",
    tag: "M4 6h16v12H4zM8 10h8M8 14h4",
    focus: "M3 12h4M17 12h4M12 3v4M12 17v4M20 12a8 8 0 1 1-16 0a8 8 0 1 1 16 0",
    reset: "M4 5v6h6M4 11A8 8 0 1 1 6 18",
    list: "M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5",
    close: "M6 6l12 12M6 18 18 6",
  };
  const icon = (k) =>
    `<svg viewBox="0 0 24 24" fill="${k === "play" ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
  for (let el of $$("[data-icon]"))
    el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon));
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (x) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[x],
    );
  const opt = (id, label, picked) =>
    `<option value="${esc(id)}"${picked ? " selected" : ""}>${esc(label)}</option>`;
  const modal = $("#modal"),
    field = $("#field"),
    article = $("article"),
    local = new Map(),
    custom = {},
    keys = new Set(),
    pressed = new Set(),
    queued = {};
  const touch = touchDrive(field, keys, pressed);
  const quickPractice = wantsPractice(location.search);
  const preferences = readPreferences();
  const fixture = new URLSearchParams(location.search).has("fixture");
  let practice, sceneReady;
  let selection = "random",
    key = "heist",
    slots,
    sim,
    player = -1,
    playing = false,
    seed = 1833,
    view,
    acc = 0,
    gear = 1,
    prev = {},
    prevTime = 0,
    pad,
    fps = 0,
    timer,
    lastHUD = 0,
    loadId = 0,
    mode = "Broadcast",
    film, // the match being recorded
    race = false,
    taught, // the lesson for the driver's robot
    racer, // the ghost beside the driver
    coached; // a seat the ghost drives itself
  function toast(msg) {
    let el = $("#toast");
    el.hidden = false;
    el.textContent = msg;
    clearTimeout(timer);
    timer = setTimeout(() => (el.hidden = true), 4400);
  }
  function show(name, html) {
    if (playing) pause();
    modal.querySelector("h2").textContent = name;
    article.innerHTML = html;
    clearInput();
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  $("#close").onclick = () => modal.close();
  modal.onclose = () => {
    clearInput();
    field.focus({ preventScroll: true });
  };
  modal.onclick = (e) => {
    if (e.target === modal) {
      let b = modal.getBoundingClientRect();
      if (
        e.clientX < b.left ||
        e.clientX > b.right ||
        e.clientY < b.top ||
        e.clientY > b.bottom
      )
        modal.close();
    }
  };
  function menu(id) {
    let groups = {};
    for (let m of Object.values(library))
      if (m.game === key && !m.hidden)
        (groups[m.group] ??= []).push(opt(m.id, m.name, id === m.id));
    return Object.entries(groups)
      .map(
        ([group, a]) => `<optgroup label="${group}">${a.join("")}</optgroup>`,
      )
      .join("");
  }
  $("#models").onclick = () => {
    const seat = player >= 0 ? player : view.seat;
    sheet({
      game: key,
      id: slots[seat].id,
      seat,
      menu,
      esc,
      show,
      assign: (id, i) => {
        modal.close();
        slots[i].id = id;
        save();
        view.seat = i;
        if (player >= 0) player = i;
        camera("Mechanism");
        reset();
        lineupOpen(false);
      },
    });
  };
  $("#drivers").onclick = () => {
    const control = (i, k, x) =>
      `<input type="number" aria-label="${station(i)} ${k}" data-p="${i}-${k}" min="0" max="100" value="${Math.round(x * 100)}" style="width:76px">`;
    show(
      "AI drivers",
      `<p>Set drive pace and autonomous ability from 0 to 100. Applying settings restarts the match.</p><table><tr><th>Seat</th><th>Drive</th><th>Auto</th></tr>${slots.map(({ level, driver }, i) => `<tr><td>${station(i)}</td>${["skill", "auto"].map((k) => `<td>${control(i, k, driver?.[k] ?? [0.16, 0.5, 0.81, 1][level])}</td>`).join("")}</tr>`).join("")}</table><button id="applyDrivers">Apply and reset</button> <button id="clearDrivers">Use difficulty presets</button>`,
    );
    const commit = () => {
      modal.close();
      save();
      reset();
    };
    $("#applyDrivers").onclick = () => {
      for (const el of $$("[data-p]")) {
        const [i, k] = el.dataset.p.split("-");
        (slots[i].driver ??= {})[k] = clamp(Number(el.value) / 100, 0, 1);
      }
      slots.forEach(
        (s) => (s.level = Math.min(3, Math.floor(s.driver.skill * 4))),
      );
      commit();
    };
    $("#clearDrivers").onclick = () => {
      slots.forEach((s) => delete s.driver);
      commit();
    };
  };
  const hopperFirst = $("#hopperFirst");
  hopperFirst.checked =
    new URLSearchParams(location.search).get("hopperFirst") === "1";
  function configureDumpers() {
    const bots = sim.bots.filter((b) => b.m.id === "dumper");
    $("#dumperOrder").hidden = !bots.length;
    for (const b of bots) b.hopper.hopperFirst = hopperFirst.checked;
    $("#orderHint").textContent = hopperFirst.checked
      ? "Uncheck for intake first"
      : "Intake first";
  }
  hopperFirst.onchange = configureDumpers;
  function roster() {
    $("#teams").innerHTML = [0, 1]
      .map(
        (team) =>
          `<div class="alliance"><div class="caption"><strong>${team ? "Blue" : "Red"} alliance</strong><span>AI level &nbsp; / &nbsp; Role</span></div>${slots
            .slice(team * 3, team * 3 + 3)
            .map(({ id, level, role }, j) => {
              let i = team * 3 + j,
                s = station(i);
              return `<div class="seat ${i === player ? "pilot" : ""}"><span class="station">${s}</span><button type="button" class="pick-station" data-seat="${i}" aria-pressed="${player === i}" aria-label="${player === i ? "Stop driving " : "Drive "}${s}" title="${player === i ? "Watch AI" : "Drive " + s}">${s}</button><select aria-label="${s} robot" data-id="${i}">${menu(id)}</select><select aria-label="${s} difficulty" data-level="${i}">${skills.map((v, k) => opt(k, v, k === level)).join("")}</select><select data-role="${i}" class="role" title="${s} strategy" aria-label="${s} strategy">${roles.map((v) => opt(v, v, v === role)).join("")}</select></div>`;
            })
            .join("")}</div>`,
      )
      .join("");
    $("#source").textContent = custom[key]
      ? custom[key].name
      : key === "crystal"
        ? "Field STEP · Crystal Caverns"
        : key === "beforecore"
          ? "Field STEP · 7691"
          : key === "heist"
            ? "Field from WCP dimensions"
            : "Field CAD · AdvantageScope";
    let seats = slots.map((_, i) => opt(i, station(i), false)).join("");
    $("#player").innerHTML =
      opt(-1, "Watch AI", player < 0) +
      slots
        .map((_, i) => opt(i, "Play · " + station(i), player === i))
        .join("");
    $("#track").innerHTML = seats;
    $("#track").value = view.seat;
    for (let el of $$(".seat select")) el.disabled = playing;
  }
  function lineupOpen(open) {
    $("#panel").hidden = !open;
    $("#lineup").setAttribute("aria-expanded", String(open));
  }
  $("#lineup").onclick = () => {
    if (playing) pause();
    lineupOpen($("#panel").hidden);
  };
  function refresh() {
    revealTools();
    $("#start").innerHTML =
      icon(playing ? "pause" : "play") +
      "<span>" +
      (playing
        ? "Pause"
        : sim.done
          ? sim.demo || sim.r4Lane
            ? "Replay"
            : "Rematch"
          : sim.t
            ? "Resume"
            : "Start match") +
      "</span>";
    for (let el of $$(".seat select")) el.disabled = playing;
    $("#rate").disabled = player >= 0;
    $("#batch").disabled = !!sim.auton.errors.length || !!sim.demo || !!sim.r4Lane;
    $("#start").disabled = !sim.demo && !sim.r4Lane && !!sim.auton.errors.length;
    hud();
  }
  function pause() {
    playing = false;
    acc = 0;
    refresh();
  }
  function toggle() {
    if (quickPractice && !practice?.started) return;
    if (!sim.demo && !sim.r4Lane && sim.auton.errors.length) {
      toast(sim.auton.errors[0]);
      return;
    }
    if (playing) {
      pause();
      return;
    }
    if (sim.done) {
      const priorLane = sim.r4Lane;
      const preview = !!sim.demo,
        cycle = !!sim.cycle,
        high = sim.trial
          ? "trio"
          : sim.demo?.dock?.summit
            ? "summit"
            : !!sim.demo?.dock?.highExit;
      reset(false);
      if (priorLane) startLane(sim, priorLane.slot, priorLane.fast);
      else if (cycle) sim.previewMechanisms(view.seat);
      else if (preview) sim.previewClimb(view.seat, high);
    }
    if (!sim.ticks && !sim.demo) film = new Film();
    playing = true;
    prevTime = performance.now();
    field.focus({ preventScroll: true });
    if (
      player >= 0 ||
      document.fullscreenElement ||
      innerHeight < 820 ||
      innerWidth < 860
    )
      lineupOpen(false);
    refresh();
  }
  // Move the pointer or tab to a control to bring back the in-game tools.
  let toolsTimeout;
  function revealTools() {
    document.body.classList.remove("quiet");
    clearTimeout(toolsTimeout);
    if (playing)
      toolsTimeout = setTimeout(
        () => document.body.classList.toggle("quiet", playing),
        1900,
      );
  }
  document.addEventListener("pointermove", revealTools, { passive: true });
  document.addEventListener("pointerdown", revealTools, { passive: true });
  document.addEventListener("focusin", revealTools);
  document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement && playing) {
      lineupOpen(false);
      field.focus({ preventScroll: true });
    }
    revealTools();
  });
  // Apply defaults on entry and seat changes. Dedicated routes keep their
  // framing, and the in-game controls still work until the next switch.
  function seatView(forcedCamera) {
    const auto = player < 0 ? "Broadcast" : "Follow";
    const requested = forcedCamera || (fixture ? "Auto" : preferences.camera);
    setLabels(
      preferences.labels === "auto" ? player < 0 : preferences.labels === "on",
    );
    camera(requested === "Auto" ? auto : requested);
  }
  function camera(modeName) {
    mode = modeName;
    $("#cam").value = mode;
    view.setCamera(mode);
    revealTools();
    $("#track").hidden =
      player !== -1 ||
      !["Orbit", "Chase", "Follow", "Driver", "Mechanism"].includes(mode);
  }
  function save() {
    try {
      localStorage.setItem(
        "bean.play." + key,
        JSON.stringify(
          slots.map((v, i) => (local.has(v.id) ? lineup(key)[i] : v)),
        ),
      );
    } catch {}
  }
  function reset(load = true) {
    $("#stat").hidden = !preferences.stats;
    sim?.dispose();
    sim = new Match(
      key,
      slots.map((v, i) =>
        coached?.seat === i ? { ...v, coach: coached.lesson } : v,
      ),
      seed,
      custom[key]?.bars,
      selection,
      { physics: preferences.physics },
    );
    film = racer = view.ghost = null;
    playing = false;
    acc = 0;
    gear = 1;
    clearInput();
    configureDumpers();
    if (load) {
      roster();
      const version = ++loadId;
      $("#hint").textContent = "Loading CAD…";
      sceneReady = view.load(sim, custom[key]?.mesh, local).then(() => {
        if (version === loadId) hud();
      });
    } else {
      view.sim = sim;
      view.dirty = true;
      view.snap = true;
    }
    refresh();
  }
  // Teach the ghost before it is needed. Matches never wait for it.
  async function learn() {
    const id = slots[player]?.id;
    taught = null;
    if (!race || !id) return;
    try {
      const found = await lesson(
        key,
        instance(library[id]).id,
        driverName.get(),
      );
      if (id !== slots[player]?.id) return;
      taught = found;
      if (!found)
        toast("The ghost needs one saved match with this robot. Drive one first.");
    } catch (e) {
      toast(e.message);
    }
  }
  $("#ghost").onclick = () => {
    race = !race;
    $("#ghost").setAttribute("aria-pressed", race);
    racer = view.ghost = null;
    view.dirty = true;
    if (race && player < 0) toast("Pick a station to drive. The ghost joins at teleop.");
    learn();
  };
  $("#coach").onclick = () =>
    sim &&
    coach({
      sim,
      seed,
      slots,
      selection,
      custom: custom[key]?.bars || [],
      modal,
      show,
      esc,
      toast,
      canPilot: !["crystal", "beforecore"].includes(key),
      renamed: learn,
      watch(seat, id, plan) {
        // Keep an imported model whose mechanism is the recorded robot.
        if (instance(library[slots[seat].id]).id !== id) slots[seat].id = id;
        coached = { seat, lesson: plan };
        player = -1;
        view.seat = seat;
        camera("Follow");
        reset();
        lineupOpen(false);
        toggle();
        toast("The ghost is driving " + station(seat));
      },
    });
  // One fifth of a second of ghost, plus the choice it would make from the
  // driver's own position.
  function runGhost() {
    const b = sim.bots[player];
    if (!race || !taught || !b || sim.disabled || sim.t < sim.g.auto) return;
    const { M, plan } = taught,
      fy = flipY(key, b.s),
      // The same formula turns a heading into the robot's frame and back.
      turn = (a) => Math.atan2(Math.sin(a) * fy, Math.cos(a) * b.s),
      field = (g) => ({ x: g.x * b.s, y: g.y * fy, a: turn(g.a) }),
      w = live(sim, player),
      me = { x: b.x * b.s, y: b.y * fy, a: turn(b.a), load: b.load };
    racer ??= {};
    const from = racer.ghost && field(racer.ghost);
    follow(racer, me, w, M, plan, every / 60);
    const to = field(racer.ghost),
      next = (racer.tip = steer(racer.tip, me, w, M, plan)),
      // Agree with the ghost when it is on the same kind of action.
      agree = next.kind === racer.kind,
      spot = (agree && racer.spot) || next.spot,
      doing = {
        collect: "collecting",
        score: "scoring",
        ferry: "ferrying",
        guard: "defending",
        climb: "climbing",
      };
    view.ghost = {
      i: player,
      from: racer.synced ? to : from,
      to,
      tick: sim.ticks,
      spot: racer.spot && { x: racer.spot.x * b.s, y: racer.spot.y * fy },
      label: racer.waited
        ? `Ghost waiting ${racer.waited.toFixed(1)} s`
        : `Ghost ${doing[racer.ghost.goal?.kind || racer.kind]}`,
      advice:
        next.kind === "climb"
          ? "Go climb"
          : // The ghost plays the driver's action, which may not be the best one.
            (agree ? "" : "Better: ") +
            (next.kind === "ferry"
              ? "Ferry to your zone"
              : next.kind === "guard"
                ? "Defend " + short(spot.foe)
                : (next.kind === "collect"
                    ? "Collect"
                    : activeAt(key, sim.first, b.team, sim.t)
                      ? "Score"
                      : "Wait to score") +
                  " · " +
                  sideOf(spot.y * fy, b.s)),
    };
  }
  let inspectID = new URLSearchParams(location.search).get("robot");
  if (inspectID === "bioturret") inspectID = "bioturret-r4";
  else if (inspectID === "bioturret-r2") inspectID = "bioturret";
  function change() {
    const next = $("#game").value;
    if (next !== key)
      selection =
        next === "beforecore"
          ? "1"
          : next === "rebuilt"
            ? 4
            : next === "crystal"
              ? 1
              : "random";
    key = next;
    coached = null;
    slots = lineup(key);
    document.body.dataset.game = key;
    if (quickPractice) {
      // Use an independent lineup. Do not read or write the saved team setup.
      seed = practiceOpening.seed;
      selection = practiceOpening.selection;
      player = view.seat = 0;
      hopperFirst.checked = false;
      seatView("Follow");
      lineupOpen(false);
      reset();
      return;
    }
    try {
      let arr = JSON.parse(localStorage.getItem("bean.play." + key));
      if (
        arr?.length === 6 &&
        arr.every((s) => library[s.id]?.game === key && skills[s.level])
      )
        slots = arr.map((v, i) => ({
          ...v,
          role: roles.includes(v.role) ? v.role : slots[i].role,
        }));
    } catch {}
    slots = allowed(slots, key, library);
    const inspect =
      inspectID &&
      Object.hasOwn(library, inspectID) &&
      library[inspectID].game === key &&
      !library[inspectID].hidden;
    if (inspect) {
      slots[0].id = inspectID;
      view.seat = 0;
      inspectID = null;
    }
    if (fixture) {
      const f = JSON.parse(sessionStorage.getItem("bean.fixture") || "null");
      if (
        f?.game === key &&
        f.slots.length === 6 &&
        f.slots.every(
          (s) => Object.hasOwn(library, s.id) && library[s.id].game === key,
        )
      ) {
        slots = f.slots;
        seed = f.seed;
        selection = f.selection;
        player = -1;
      }
    }
    seatView(inspect ? (key === "crystal" ? "Auto" : "Mechanism") : undefined);
    lineupOpen(innerWidth > 535 && innerHeight > 552);
    reset();
  }
  $("#setup-mode").textContent = preferences.physics ? "Full physics" : "Animated mechanisms";
  $("#teams").addEventListener("click", e => {
    const seat = e.target.closest(".pick-station");
    if (!seat || !document.body.classList.contains("setting-lineup")) return;
    const select = $("#player");
    if (select.disabled) return;
    select.value = +seat.dataset.seat === player ? "-1" : seat.dataset.seat;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  $("#teams").onchange = (e) => {
    let t = e.target,
      i = +(t.dataset.id ?? t.dataset.level ?? t.dataset.role);
    if (t.dataset.id != null) slots[i].id = t.value;
    else if (t.dataset.role != null) slots[i].role = t.value;
    else {
      slots[i].level = +t.value;
      delete slots[i].driver;
    }
    coached = null;
    save();
    reset();
    learn();
  };
  $("#player").onchange = (e) => {
    player = +e.target.value;
    if (coached) {
      coached = null;
      reset(false);
    }
    racer = view.ghost = null;
    learn();
    acc = 0;
    if (player !== -1) {
      $("#rate").value = "1";
      view.seat = player;
      toast(
        sim.t < sim.g.auto || sim.disabled
          ? "AI runs auto. Take control at teleop."
          : "Driving " +
              station(player) +
              (key === "crystal"
                ? " · WASD to drive · J/L to turn"
                : " · Hold RT or Space to score"),
      );
    }
    seatView();
    roster();
    refresh();
    field.focus({ preventScroll: true });
  };
  $("#game").onchange = change;
  $("#r4Sprint").onclick = $("#r4Pair").onclick = (event) => {
    if (sim.r4Lane) {
      reset(false);
      return;
    }
    if (playing || player >= 0 || sim.t || !sim.bots[view.seat]?.r4) return;
    startLane(sim, view.seat, event.currentTarget.id==="r4Sprint");
    view.dirty = view.snap = true;
    lineupOpen(false);
    toggle();
  };
  $("#runMechanisms").onclick = () => {
    if (playing || sim.t || sim.demo) return;
    sim.previewMechanisms(view.seat);
    view.snap = view.dirty = true;
    lineupOpen(false);
    toggle();
  };
  for (const [button, request] of [
    ["#highDemo", true],
    ["#summitDemo", "summit"],
    ["#trioDemo", "trio"],
  ])
    $(button).onclick = () => {
      if (playing || sim.t || sim.demo) return;
      sim.previewClimb(view.seat, request);
      view.snap = view.dirty = true;
      lineupOpen(false);
      toggle();
    };
  $("#climbDemo").onclick = () => {
    if (sim.demo) {
      reset(false);
      lineupOpen(innerHeight > 552);
      return;
    }
    sim.previewClimb(view.seat);
    view.snap = view.dirty = true;
    lineupOpen(false);
    toggle();
  };
  $("#cam").onchange = (e) => {
    camera(e.target.value);
    hud();
    if (player >= 0) field.focus({ preventScroll: true });
  };
  $("#section").onclick = (e) => {
    const prop =
      key === "crystal"
        ? "caveCut"
        : sim.bots[player < 0 ? view.seat : player].chop
          ? "chopCut"
          : "cutaway";
    view[prop] = !view[prop];
    e.currentTarget.setAttribute("aria-pressed", view[prop]);
    view.dirty = true;
  };
  $("#stepFrame").onclick = () => {
    if (playing || player >= 0 || sim.done) return;
    sim.step();
    view.dirty = true;
    refresh();
  };
  $("#track").onchange = (e) => {
    view.seat = +e.target.value;
    view.dirty = true;
    view.snap = true;
    hud();
  };
  $("#home").onclick = () => camera(mode);
  function setLabels(on) {
    view.tags = on;
    $("#tags").setAttribute("aria-pressed", on);
    view.dirty = true;
  }
  $("#tags").onclick = () => setLabels(!view.tags);
  $("#autons").onclick = () =>
    autoMenu({
      sim,
      seed,
      slots,
      custom: custom[key]?.bars,
      show,
      apply: (v, n) => {
        selection = v;
        seed = n;
        modal.close();
        reset(false);
      },
    });
  $("#start").onclick = toggle;
  $("#reset").onclick = () => {
    reset(false);
    lineupOpen(true);
  };
  async function full() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      toast("Open the simulator in a separate tab to use full screen.");
    }
  }
  $("#full").onclick = full;
  const capacity = (b) => room(b);
  const showPenalty = refereeDisplay($("#penalty-popup"));
  let pendingReport;
  function hud() {
    if (!sim) return;
    $("#red").textContent = sim.total(0);
    $("#blue").textContent = sim.total(1);
    const { time, phase } = scoreboard(sim, playing);
    $("#clock").textContent = time;
    $("#phase").textContent = phase;
    const driving = playing && player >= 0 && mode !== "Mechanism";
    touch.show(
      key === "crystal" &&
        playing &&
        player >= 0 &&
        sim.t >= sim.g.auto &&
        !sim.disabled &&
        !sim.done &&
        !pad,
    );
    document.body.classList.toggle("driving", driving);
    document.body.classList.toggle("running", playing && !sim.demo);
    document.body.classList.toggle(
      "setting-lineup",
      !playing && !sim.ticks && !sim.demo && !sim.r4Lane &&
        !document.body.classList.contains("practice"),
    );
    $("#progress").style.width =
      Math.min((sim.t / sim.g.time) * 100, 100) + "%";
    for (let t = 0; t < 2; t++) {
      const cell = $(t ? "#report .blue" : "#report .red"),
        label = t ? "Blue" : "Red";
      const grace = key === "rebuilt" ? Math.ceil(shiftGrace(sim, t)) : 0;
      cell.classList.toggle(
        "inactive",
        !sim.active(t) && !sim.assessing && !sim.done,
      );
      cell.querySelector("small").textContent = grace
        ? label + " +" + grace + "s"
        : label;
      cell.title = grace
        ? "Hub off · exit counter open for " + grace + " s"
        : "";
    }
    let b = sim.bots[player],
      e = sim.events.find((event) => !event.penaltyId);
    showPenalty(sim, performance.now(), player);
    if (pendingReport) {
      if (pendingReport !== sim || modal.open) pendingReport = null;
      else if (!$("#penalty-popup").firstChild) {
        pendingReport = null;
        report();
      }
    }
    const call = monitor(sim);
    $("#feed").classList.toggle("judgement", !!call);
    $("#feed").textContent =
      call ||
      (!e
        ? ""
        : short(e.i) +
          "  ·  " +
          e.text +
          (e.n ? "  " + signedPoints(e.n) : "")) ||
      (!sim.t
        ? (key === "heist"
            ? "20 districts"
            : key === "reef"
              ? "12 branches per level"
              : "Rotating hubs") + "  ·  3 v 3"
        : "");
    field.classList.toggle("disabled-phase", sim.disabled);
    let hint = sim.disabled
      ? "All six robots disabled"
      : sim.done
        ? "Final · Open score breakdown"
        : !sim.t
          ? "Drag to orbit  ·  Scroll to zoom"
          : !playing
            ? "Paused · Edit lineups to reset"
            : player < 0
              ? "AI driving all six"
              : sim.t < sim.g.auto
                ? "Takeover in " + Math.ceil(sim.g.auto + 3 - sim.t) + " s"
                : b.action +
                  " · " +
                  b.load +
                  "/" +
                  capacity(b) +
                  " " +
                  (b.load ? b.type : b.mode) +
                  (key === "reef"
                    ? " · L" + b.set + (b.ground ? " · Ground" : "")
                    : b.fold
                      ? " · Folded"
                      : "");
    const tip = $("#advice");
    tip.hidden = !view.ghost || !playing || sim.done;
    if (!tip.hidden) tip.textContent = view.ghost.advice;
    const seat = sim.bots[player < 0 ? view.seat : player];
    $("#section").hidden =
      mode !== "Mechanism" ||
      !!seat.engaged ||
      !!seat.m.skinId ||
      !(
        seat.chop ||
        seat.m.group.startsWith("BEAN") ||
        ["reef", "rebuilt"].includes(key)
      );
    $("#section").setAttribute(
      "aria-pressed",
      key === "crystal"
        ? view.caveCut
        : seat.chop
          ? view.chopCut
          : view.cutaway,
    );
    $("#stepFrame").hidden =
      player >= 0 || mode !== "Mechanism" || playing || sim.done;
    if (mode === "Mechanism" && !sim.disabled && !sim.done) {
      const bot = sim.bots[player >= 0 ? player : view.seat];
      const f = sim.flights.find((f) => f.b === bot && !f.direct),
        stage = bot.placing?.p;
      let info = bot.action;
      if (stage && bot.type === "panel")
        info =
          (Math.abs(stage.x) > 5 ? "Top" : stage.y > 0 ? "Angled" : "Level") +
          " slot · " +
          info;
      else if (bot.feeding)
        info =
          "Feeding" +
          (bot.type === "bubble"
            ? " lane " + (1 + bot.feeding.piece.lane)
            : "");
      else if (f) {
        const width = sim.flights.filter(
          (q) => q.b === bot && q.age === f.age,
        ).length;
        info =
          (width > 1 ? width + " fuel · " : "") +
          Math.hypot(...f.velocity).toFixed(1) +
          " m/s release";
      } else if (bot.load && bot.type === "bubble")
        info += " · Lane " + (1 + bot.cargo[0].lane);
      hint =
        short(bot.i) +
        " · " +
        bot.m.name +
        " · " +
        info +
        " · " +
        bot.load +
        "/" +
        capacity(bot);
    }
    if (
      key === "beforecore" &&
      sim.t &&
      !sim.demo &&
      !call &&
      mode !== "Mechanism"
    ) {
      if (player >= 0 && !sim.done && !sim.disabled) {
        const driver = sim.bots[player];
        hint = driver.load + "/2 · " + driver.action;
      }
      const counts = (t) =>
        sim.goals
          .filter((g) => g.team === t)
          .map((p) => p.count + "/" + p.limit)
          .join("  ");
      $("#feed").textContent =
        "Red  " +
        counts(0) +
        "     ·     South / North     ·     Blue  " +
        counts(1);
    }
    if (!sim.t && mode !== "Mechanism") {
      $("#feed").textContent =
        autos[key][sim.auton.styles[0]][0] +
        "  /  " +
        autos[key][sim.auton.styles[1]][0];
      hint =
        sim.auton.errors[0] ||
        (sim.auton.holds.length
          ? "Route shortened · check Autos"
          : "Seed " + seed + " · Six starts checked");
    }
    const selected = sim.bots[player < 0 ? view.seat : player],
      h = selected.hopper;
    const meters = $("#mechanics");
    meters.hidden =
      sim.disabled ||
      sim.done ||
      !(
        mode === "Mechanism" ||
        (player >= 0 && (!playing || !$("#stat").hidden) && key !== "reef")
      );
    if (!meters.hidden) {
      const firing =
        selected.m.id === "summit" ? selected.summitArmed?.length || 0 : 0;
      const estimate =
        firing === 2
          ? pairedEstimate(selected, selected.feeding?.p || selected.goal)
          : null;
      const fireMode = estimate?.drum
        ? "Drum · " + Math.round(100 * estimate.accuracy) + "% est."
        : ["Indexing", selected.load === 1 ? "Single" : "Alternating", "Drum"][
            firing
          ];
      const pid = liveF3(selected) && h.pid;
      const detail = pid?.running
        ? (pid.interlock
            ? "Clearance hold"
            : pid.backing
              ? "Backing off"
              : "Intake pulse") +
          " · " +
          pid.amplitude.toFixed(1) +
          "° · " +
          pid.resistance.toFixed(1) +
          " N·m"
        : selected.hang
          ? selected.hang.phase +
            " · " +
            Math.round(selected.hang.up * 100) +
            " cm rise"
          : selected.chop && selected.type === "panel"
            ? "Panel · " + selected.action
            : selected.turret
              ? Math.round((selected.turretYaw * 180) / Math.PI) +
                "° turret · " +
                (selected.feeding
                  ? "Firing"
                  : (h ? h.candidates.length : selected.load)
                    ? "At throat"
                    : "Indexing")
              : selected.teamFuel?.style === "twin"
                ? Math.round(297 * selected.deploy) +
                  " mm slide · " +
                  (selected.feeding?.batch.length || h.candidates.length) +
                  "/2 ready"
                : selected.remy
                  ? Math.round(h.angle * 1000) +
                    " mm rack · " +
                    (selected.feeding?.batch.length || h.candidates.length) +
                    " at drum"
                  : h
                    ? (selected.teamFuel?.assembly.kind === "slide"
                        ? Math.round(297 * selected.deploy) + " mm slide · "
                        : Math.round((h.angle * 180) / Math.PI) + "° arm · ") +
                      Math.round(h.crown * 100) +
                      (selected.darwin || selected.m.id === "citrus26"
                        ? " cm roof · "
                        : " cm net · ") +
                      (selected.feeding?.batch.length || h.candidates.length) +
                      (selected.darwin ? " at drum" : "/4 ready")
                    : selected.ma
                      ? selected.ma.mode +
                        " · " +
                        Math.round(selected.ma.travel * 100) +
                        " cm lift · " +
                        Math.round((selected.ma.wrist * 180) / Math.PI) +
                        "° wrist"
                      : key === "reef"
                        ? Math.round((selected.elevator ?? 0.49) * 100 + 11) +
                          " cm wrist · " +
                          (selected.type === "coral"
                            ? "L" + selected.set
                            : "Algae") +
                          " · " +
                          Math.round(selected.deploy * 100) +
                          "% intake"
                        : selected.m.id === "summit"
                          ? fireMode +
                            " · " +
                            (selected.releaseTicks || []).filter(
                              (t) => sim.ticks - t < 60,
                            ).length +
                            " out/s"
                          : selected.type === "panel"
                            ? "Gripper · " + selected.action
                            : Math.round(selected.deploy * 100) + "% intake";
      const intakeRate = liveF3(selected)
        ? (selected.inlet.confirmed || []).filter((t) => sim.ticks - t < 60)
            .length
        : selected.inlet?.recent.length;
      meters.textContent =
        (selected.hang ||
        selected.type === "panel" ||
        selected.ma ||
        (key === "reef" && selected.type === "coral")
          ? ""
          : Math.round(selected.rpm) + " rpm · ") +
        (selected.darwin ||
        selected.remy ||
        selected.teamFuel ||
        (selected.chop && selected.type === "bubble")
          ? Math.round(
              (selected.hoodAngle * 180) / Math.PI + (selected.remy ? 16 : 0),
            ) + "° hood · "
          : "") +
        detail +
        (selected.inlet && !selected.hang
          ? " · " +
            intakeRate +
            " BPS in · " +
            (selected.releaseTicks || []).filter((t) => sim.ticks - t < 60)
              .length +
            " out"
          : selected.panelReserve
            ? " · 1 panel held"
            : "");
    }
    if (
      selected.r4 &&
      !selected.engaged &&
      !sim.disabled &&
      (mode === "Mechanism" || player >= 0 || sim.r4Lane)
    ) {
      meters.hidden = false;
      meters.textContent =
        sim.r4Lane && sim.done ? sim.r4Lane.result() : r4Summary(selected);
    } else if (selected.r2 && !meters.hidden && !selected.engaged) {
      const deg = (v) => Math.round((v * 180) / Math.PI) + "°";
      const target = selected.fixed
        ? "Fixed"
        : (selected.r2Manual ? "Manual " : "Aim ") +
          deg(selected.turretYaw) +
          " · shuttle " +
          deg(selected.shuttleYaw);
      meters.textContent =
        selected.load +
        "/2 Seeds · " +
        target +
        " · " +
        Math.round(selected.rpm) +
        " rpm · " +
        selected.r2.phase;
    } else if (key === "beforecore" && !meters.hidden)
      meters.textContent = selected.engaged
        ? selected.action +
          " · " +
          ((selected.grade * 180) / Math.PI).toFixed(1) +
          "°"
        : selected.load +
          "/2 Seeds · " +
          (selected.goal?.door || selected.scoreDoor ? "Door" : "Silo") +
          " · " +
          (selected.mouth > 0.01
            ? "Intake " + Math.round(selected.mouth * 100) + "%"
            : "Rear " + (4 + selected.deploy * 33).toFixed(0) + "°");
    if (
      key === "beforecore" &&
      !selected.r4 &&
      !selected.r2 &&
      !meters.hidden &&
      !selected.engaged &&
      selected.mouth === 1
    )
      meters.textContent += " · " + Math.round(selected.rpm) + " rpm";
    if (key === "crystal") {
      if (!meters.hidden)
        meters.textContent =
          crystalHud(sim, selected) +
          " · " +
          Math.hypot(selected.vx, selected.vy).toFixed(1) +
          " m/s";
      if (!sim.disabled && !sim.done && sim.t >= sim.g.auto) {
        hint = player < 0 ? "AI driving all six" : crystalHud(sim, selected);
        if (!call && (!e || sim.t - e.t > 2.8))
          $("#feed").textContent =
            sim.access != null
              ? (sim.access ? "Blue" : "Red") + " · Gemstone access"
              : "Classifier  " + sim.classified.join("  /  ");
      }
    }
    const demo = !!sim.demo;
    const trial = $("#r4Pair");
    trial.hidden =
      !sim.r4Lane &&
      (demo || !seat.r4 || player >= 0 || playing || !!sim.t || mode !== "Mechanism");
    $("#r4Sprint").hidden = trial.hidden || !!sim.r4Lane;
    trial.textContent = sim.r4Lane ? "Exit two-Seed run" : "Run two Seeds";
    if (sim.r4Lane) {
      hint = sim.done
        ? "Two-Seed run · " + sim.r4Lane.result()
        : "Two-Seed run · " + seat.hits + " scored · " + seat.action;
    }
    $("#climbDemo").hidden =
      !demo &&
      (player >= 0 ||
        mode !== "Mechanism" ||
        !!sim.t ||
        !seat.m.climb ||
        playing);
    $("#runMechanisms").title =
      key === "crystal"
        ? "Intake, transfer, L1, L2, Classifier, Gemstone and Jewelry"
        : "Floor pickup, bubble shot, panel delivery and suction climb";
    $("#runMechanisms").hidden =
      demo || (!seat.chop && key !== "crystal") || $("#climbDemo").hidden;
    $("#highDemo").hidden =
      demo ||
      $("#climbDemo").hidden ||
      key !== "crystal" ||
      seat.m.id !== "strata";
    $("#summitDemo").hidden = $("#highDemo").hidden;
    $("#trioDemo").hidden =
      $("#highDemo").hidden ||
      sim.bots.filter((b) => b.team === seat.team && b.m.id === "strata")
        .length !== 3;
    $("#climbDemo").textContent = demo
      ? "Exit preview"
      : !$("#highDemo").hidden
        ? "Low climb"
        : "Preview climb";
    $("#track").disabled =
      $("#cam").disabled =
      $("#player").disabled =
        demo || !!sim.r4Lane;
    $("#feed").hidden = demo || !trial.hidden || !$("#climbDemo").hidden;
    $("#hud").hidden = demo;
    if (demo) {
      hint =
        seat.m.name + " · " + seat.action + " · " + sim.t.toFixed(2) + " s";
      meters.hidden = false;
      meters.textContent =
        sim.cycle && !seat.hang
          ? seat.mode === "panel"
            ? "Panel wrist · " +
              (seat.load
                ? "Captured"
                : seat.returning
                  ? "Release"
                  : Math.round(seat.panelExtension * 100) + "% extended")
            : Math.round(seat.deploy * 100) +
              "% intake · " +
              Math.round((seat.turretYaw * 180) / Math.PI) +
              "° turret · " +
              Math.round((seat.hoodAngle * 180) / Math.PI) +
              "° hood · " +
              Math.round(seat.rpm) +
              " rpm"
          : key === "beforecore"
            ? seat.action + " · " + Math.round(seat.gradeZ * 100) + " cm rise"
            : (seat.hang?.clamped ? "Grip confirmed" : "Approaching grip") +
              " · " +
              Math.round((seat.hang?.up || 0) * 100) +
              " cm rise";
    }
    if (key === "crystal" && demo) meters.textContent = seat.action;
    if (sim.trial) {
      hint = "Three Onyx · " + sim.t.toFixed(2) + " / 15 s";
      meters.textContent =
        sim.trial
          .map(
            ({ i }, n) =>
              ["Traversal", "High", "Low"][n] +
              (sim.bots[i].hanging && !sim.bots[i].job ? " done" : " climbing"),
          )
          .join(" · ") +
        " · " +
        sim.points[seat.team] +
        " pts";
    }
    $("#hint").textContent =
      key !== "crystal" &&
      driving &&
      (sim.t < sim.g.auto ||
        sim.disabled ||
        (b.action === "Drive" && key !== "reef" && !b.fold))
        ? ""
        : hint;
    if (
      key === "rebuilt" &&
      selected.ride &&
      !sim.disabled &&
      !sim.done &&
      !demo
    ) {
      const r = selected.ride,
        ms = Math.round(1000 * (r.airborne ? r.air : r.lastAir));
      const flight =
        r.air > 0.015
          ? "Airborne · " + ms + " ms"
          : r.landing > 0
            ? "Landed · " + ms + " ms in air"
            : "";
      if (!meters.hidden) {
        const deg = (t) => Math.round((t * 180) / Math.PI) + "°";
        meters.textContent =
          (flight || r.contacts + "/4 wheels down") +
          " · " +
          Math.round(r.lift * 100) +
          " cm rise · " +
          deg(r.pitch) +
          " pitch · " +
          deg(r.roll) +
          " roll";
      } else if (flight && player >= 0 && sim.t >= sim.g.auto && playing)
        $("#hint").textContent = flight;
    }
    if (
      key === "reef" &&
      driving &&
      !sim.done &&
      !sim.disabled &&
      sim.t >= sim.g.auto
    ) {
      const h = $("#hint");
      if (selected.type === "algae" && selected.load && selected.set !== 1) {
        const distance = Math.abs(selected.x).toFixed(2);
        h.textContent =
          (selected.charging
            ? selected.launchReady
              ? "Release RT to shoot"
              : "Raising · hold RT"
            : "Hold RT to raise · aim with right stick") +
          " · " +
          distance +
          " m to barge";
      } else if (selected.action?.startsWith("Station"))
        h.textContent =
          selected.action +
          " · " +
          (selected.ground ? "Floor pass" : "Direct feed") +
          " · D-pad → to switch";
      else if (selected.type === "coral" && selected.set === 1 && selected.load)
        h.textContent = "L1 · strafe along the trough · RT to dispense";
    }
    $("#live").textContent = sim.done && !sim.r4Lane ? winner() : "";
    if (key === "beforecore" && sim.ticks >= 9180 && !sim.done)
      $("#hint").textContent =
        "Assessing the Barn · " + Math.ceil(sim.remainingDelay) + " s";
    if (!$("#stat").hidden)
      $("#stat").innerHTML =
        `${Math.round(fps)} fps · ${sim.animated ? "Animated mechanisms · 60 Hz field" : `${physicsHz} Hz physics`} · ${sim.physics.steps} steps &nbsp; #${seed}<br>${sim.bots.map((b) => short(b.i) + " &nbsp; " + b.action + " · " + Math.hypot(b.vx, b.vy).toFixed(1) + " m/s · " + b.mass.toFixed(1) + " kg · " + (key === "rebuilt" ? "push " + Math.round(b.pushN) + " N · " : "") + Math.round(b.effort || 0) + " N" + (b.slipping ? " · slip" : "") + " · " + b.omega.toFixed(2) + " rad/s · " + (b.measuredAlpha || 0).toFixed(1) + " rad/s² · " + b.inertia.toFixed(2) + " kg·m² · " + (b.inertia * b.omega).toFixed(1) + " N·m·s · " + Math.round(b.turnTorque || 0) + " N·m" + (b.pushLimited ? " · limited" : "")).join("<br>")}`;
    $("#controls").style.color = pad ? "#7ee6bb" : "";
    practice?.paint(playing, pad);
  }
  function winner() {
    let d = sim.total(0) - sim.total(1);
    return d === 0
      ? "Tie match"
      : (d > 0 ? "Red" : "Blue") + " wins by " + Math.abs(d);
  }
  function controls() {
    if (key === "crystal")
      return show(
        "Driver controls",
        `<b>Crystal Caverns</b> · <span id="device">${esc(pad?.id || "No gamepad detected")}</span>${caveHelp}<table><tr><th>Action</th><th>Xbox</th><th>Keyboard</th></tr>${help(
          key,
        )
          .map(
            (row) =>
              "<tr>" + row.map((v) => "<td>" + v + "</td>").join("") + "</tr>",
          )
          .join("")}</table>`,
      );
    if (key === "beforecore") {
      const active = sim.bots[player < 0 ? view.seat : player];
      if (active?.r4) return show("BioTurret R4F controls", r4Controls);
      if (active?.r2)
        return show("BioTurret R2 controls", r2Controls(active.fixed));
      return show("beforeCore controls", bioControls);
    }
    show(
      "Driver controls",
      `<p><b>${games[key].name}</b> · <span id="device">${esc(pad?.id || "No gamepad detected")}</span></p>
 <p>Select a seat from <b>Watch AI</b>. After auto and the 3-second disabled period, drive relative to the camera. Press the right stick to reverse the view. Intake and scoring keep your chosen view. ${key === "rebuilt" ? "Hold RT to ferry to your side outside the alliance zone or shoot at the hub inside it. The right stick turns the chassis while the turret tracks. On fixed shooters, release the right stick to resume aiming." : ""} Lead the intake into pieces. Hold score to aim and fire. Slow down and let the chassis settle for a tighter group. Release the drive stick to let vision bring you into range. Hold climb during endgame to approach your assigned position.</p>
 <p class="note">Follow centers your robot and keeps the field steady as you turn. Chase rotates with the chassis. Driver places you at your station. Drag to change the angle and scroll to zoom. Reset camera restores the preset.</p>
 <table><tr><th>Action</th><th>Xbox</th><th>Keyboard</th></tr>${help(key)
   .map(
     (row) =>
       "<tr>" + row.map((str) => "<td>" + str + "</td>").join("") + "</tr>",
   )
   .join("")}</table>
 <p>${key === "reef" ? "A, B, X and Y move the elevator anywhere to L1, L2, L3 and L4. Hold LT to deploy the pickup before driving over a piece. Hold LB or RB to line up on the left or right branch of the nearest face. Press RT to place. An occupied branch keeps your selection. With an empty robot near the reef, hold LT to remove algae. B selects low algae and X selects high. On A or Y, the intake reads the face height. Use A for the processor. For the net, select Y, hold RT to lift, aim with the right stick and release RT to shoot. Start about 2.5 m from midfield. Movement carries into the shot. Releasing early cancels. LT by either station calls for coral. Point the receiving end toward the chute or press D-pad right for a floor pass. On L1, strafe along the trough to find space. Press A to clear a branch selection." : key === "rebuilt" ? "RT feeds toward your zone when outside it. In your zone, time your shots for the active hub. Hold hood and score for a manual shot. A shot into the hub from outside your zone draws a major." : "Hold RT to lock the closest District. Center the left stick to drive to the green ring. Vision uses the fixed shooter angle, waits for the chassis to settle and fires. Release RT to cancel or press again to choose a new District. Commander squares to the mailbox. Gadgeteer switches piece type while empty."}</p>
 <p class="note">Connect a standard Xbox-compatible pad and press a button in the active window. The sticks ignore the center 10% of travel. Release the left stick to brake. Moving it in a new direction brakes the sideways motion while driving into the turn. Gamepads require browser support and an active tab.</p>`,
    );
  }
  $("#controls").onclick = controls;
  async function saveFilm() {
    const rec = film.finish(sim, driverName.get());
    film = null;
    try {
      await keep(rec);
      toast("Match saved. Open Coach to see what to change.");
      learn();
    } catch (e) {
      toast(e.message);
    }
  }
  function signedPoints(n) {
    return n > 0 ? "+" + n : n < 0 ? String(n) : "";
  }
  function report() {
    pendingReport = null;
    const rows = [0, 1]
      .map((t) => {
        let end = sim.bots
          .filter((b) => b.team === t)
          .reduce((s, b) => s + b.end, 0);
        return `<tr><td>${t ? "Blue" : "Red"}</td><td>${sim.auto[t]}</td><td>${sim.points[t] - end}</td><td>${sim.control(t)}</td><td>${end + sim.protectedPoints[t]}</td><td>${sim.foulPoints[t]}</td><td><b>${sim.total(t)}</b></td></tr>`;
      })
      .join("");
    show(
      sim.done ? winner() : "Match report",
      `<p><b>${games[key].name}</b>  ·  ${clock(sim.left)} left  ·  Seed ${seed}</p>
 <table><tr><th>Team</th><th>At auto</th><th>Play</th><th>Control</th><th>End</th><th>Fouls +</th><th>Total</th></tr>${rows}</table>
 <p class="note">Play includes auto. The auto column is a snapshot. Fouls are points received. End includes protected climbs.</p>
 ${key === "crystal" ? caveReport(sim) : key === "beforecore" ? bioScore(sim) : ""}${calls(sim)}
 <table><tr><th>Station</th><th>Model</th><th>Hits</th>${key === "rebuilt" ? "<th>Peak BPS in / out</th>" : ""}<th>Contact</th><th>End</th><th>Pts</th></tr>${sim.bots.map((b) => `<tr><td>${short(b.i)}</td><td>${esc(b.m.name)}</td><td>${b.hits}/${b.tries}</td>${b.inlet ? `<td>${b.inlet.peakConfirmed ?? b.inlet.peak} / ${b.peakOutput || 0}</td>` : ""}<td>${b.contact.toFixed(1)} s</td><td>${b.end}</td><td>${b.earned}</td></tr>`).join("")}</table>
 <p class="note">${key === "rebuilt" ? "Peak BPS shows pickups and releases, each in its busiest one-second window. " : ""}Contact measures time against opposing bumpers. The JSON export includes travel, impact counts and time spent contesting a marked opponent.</p>
 <div class="row"><button id="download">Export JSON</button>${sim.done && film ? '<button id="saveFilm" title="Let the ghost learn from this AI match">Save for the ghost</button>' : ""}<button id="runagain" class="primary">New match</button></div><p class="note">New match changes the random seed. Reset on the field uses the current seed.</p><h3>Recent events</h3>
 ${
   sim.events
     .slice(0, 12)
     .map(
       (e) =>
         `<div>${clock(sim.g.time - e.t)} &nbsp; ${short(e.i)} &nbsp; ${e.text} ${signedPoints(e.n)}</div>`,
     )
     .join("") || "No events yet."
 }`,
    );
    $("#runagain").onclick = () => {
      seed = (seed + 1) >>> 0;
      modal.close();
      reset(false);
      toggle();
    };
    if ($("#saveFilm"))
      $("#saveFilm").onclick = (e) => {
        e.target.disabled = true;
        saveFilm();
      };
    $("#download").onclick = () => {
      let data = {
        game: key,
        seed,
        ledger:
          key === "crystal"
            ? {
                mine: sim.mine,
                poles: sim.goals,
                gemstone: sim.access,
                standings: [0, 1].map((t) => standing(sim, t)),
              }
            : key === "beforecore"
              ? {
                  bank: sim.bank,
                  r4b: sim.r4Bots?.map((b) => ({
                    station: b.i,
                    shots: b.r4.shots,
                    events: b.r4.events,
                    transport: b.r4.pickup.events,
                  })),
                  returns: sim.returns,
                  leaves: sim.leave,
                  supply: sim.supply,
                  goals: sim.goals,
                  inventory: sim.inventory(),
                }
              : undefined,
        player,
        elapsed: sim.t,
        physicalSeconds: sim.ticks / 60,
        physicsHz: sim.animated ? 60 : physicsHz,
        mechanisms: sim.animated ? "animation" : "physics",
        physicsSteps: sim.physics.steps,
        final: sim.done,
        field: custom[key]?.name || "default",
        auto: sim.auto,
        autonomous: sim.auton,
        paths: sim.bots.map((b) => b.plan.map(({ x, y, cmd }) => [x, y, cmd])),
        points: sim.points,
        penalties: sim.penalties,
        foulPoints: sim.foulPoints,
        protectedPoints: sim.protectedPoints,
        totals: [sim.total(0), sim.total(1)],
        robots: sim.bots.map(
          ({
            m,
            level,
            i,
            role,
            tries,
            hits,
            cycles,
            meters,
            end,
            earned,
            contacts,
            contact,
            defended,
            misses,
            inlet,
            peakOutput,
            empty,
            payload,
            mass,
            mu,
            force,
            effort,
            acceleration,
            autoTicks,
            infractions,
            baseI,
            inertia,
            turnRate,
            turnTorque,
            angularAccel,
            measuredAlpha,
            omega,
            pushLimited,
          }) => ({
            name: m.name,
            level,
            drive: {
              emptyKg: empty,
              payloadKg: payload,
              massKg: mass,
              tireCoefficient: mu,
              forceLimitN: force,
              appliedN: effort,
              unloadedMps2: acceleration,
              unloadedInertiaKgM2: baseI,
              inertiaKgM2: inertia,
              yawLimitRadS: turnRate,
              yawRadS: omega,
              torqueNm: turnTorque,
              angularMomentumKgM2S: omega * inertia,
              angularAccelLimitRadS2: angularAccel,
              angularAccelRadS2: measuredAlpha,
              pushLimited,
            },
            infractions,
            autoTicks,
            station: station(i),
            role,
            tries,
            hits,
            cycles,
            meters,
            end,
            earned,
            contacts,
            peakIntakeBps: inlet?.peakConfirmed ?? inlet?.peak,
            peakReleaseBps: inlet ? peakOutput || 0 : undefined,
            floorIntakes: inlet?.handedOff ?? inlet?.total,
            opponentSeconds: contact,
            defenseSeconds: defended,
            misses,
          }),
        ),
        recent: sim.events,
      };
      let a = document.createElement("a");
      a.download = "BEAN-" + key + "-" + seed + ".json";
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
  }
  $("#referee").onclick = $("#report").onclick = () => report();
  $("#about").onclick = () =>
    key === "crystal"
      ? show(
          "Rules & models",
          "<b>Crystal Caverns</b><p>" +
            games.crystal.info +
            "</p><p>Field dimensions and bumper contacts come from the supplied AP242 field assembly. Onyx v27 is an engineering preview. Match play shares the model and joint geometry. Open Inspect for the dedicated contact simulation. Verify against a prototype before fabrication. Low lifts four inches. High takes the next brown rung. Traversal moves again to the outermost rung. Try Three Onyx from Mechanism view to stage an alliance. Check the final measured mass and suspended height before release. The simulated score is 20 for either finish. Use Y for the top cone and A for center placement. Hold RT to align and execute. Both robots use estimated drive parameters. The ring contact model uses flat cylinders. Pickup, wrist timing and scoring assists are estimates. The two low rungs are closer together than two Sounder chassis widths. Automatic foul values are simulation estimates. Open Referee for the call history.</p><p>Complete matching stacks of four in every color, send two rings to the opposite Classifier and aim for 26 movement points. Classifier totals break the Gemstone tie first, then total score, then a seeded draw.</p>",
        )
      : key === "beforecore"
        ? show(
            "Rules & models",
            (sim.bots.some((b) => b.r2) ? r2Summary : "") + bioRules,
          )
        : show(
            "Rules & models",
            `<b>${games[key].name}</b> · ${sim.g.auto} s auto · 3 s disabled · ${sim.g.time - sim.g.auto} s teleop
 <p>${sim.g.info}</p><p>AI level changes reaction time, acceleration, speed, accuracy, handling and climb time. Robots choose open objectives, avoid traffic and return to their own endgame positions.</p>
 <table><tr><th>Robot</th><th>Capacity</th><th>m/s</th><th>Climb</th></tr>${Object.values(
   library,
 )
   .filter((m) => m.game === key && !m.hidden)
   .map(
     (m) =>
       `<tr><td>${esc(m.name)}</td><td>${m.cap}</td><td>${m.speed}</td><td>${(key === "reef" ? ["Park", "Shallow", "Deep"] : ["Park", "Low", "Medium", "High"])[m.climb]}</td></tr>`,
   )
   .join("")}</table>
 <h3>Referee</h3>${guide(sim)}
 <p>Open Referee or click the score to see every call. The same rules apply in matches and series. Export JSON for the full record.</p>
 <h3>Defense</h3>
 <p><b>Cycle</b> focuses on scoring.${key === "rebuilt" ? " Bots drive to the best pile of fuel. With their hub off they ferry fuel to their zone, and <b>Flex</b> defends once it has a load aboard." : " <b>Flex</b> switches to interception during selected reloads."} <b>Defend</b> shadows an opponent during teleop and backs off after sustained contact. Everyone runs auto and returns for endgame. DEF labels mark defenders. An amber ring indicates bumper contact.</p>
 <h3>Autonomous routes</h3>
 ${key === "rebuilt" ? '<p><b>Split openings</b> send two leads toward midfield from opposite sides. The third robot takes depot fuel or waits for a lead to clear the outside bank. These routes use <a href="https://www.chiefdelphi.com/t/middle-auto-meta-strategy/518735" target="_blank" rel="noopener">2026 two-pass strategies</a> and <a href="https://www.chiefdelphi.com/t/triple-neutral-zone-autos-an-update/519765" target="_blank" rel="noopener">117’s follow-up sweeps</a>. Set assignments, travel speed, pickup speed and start delay independently for both alliances in Autos.</p><p><b>Trench–bump double sweep</b> sends a low robot through the trench to gather neutral fuel, then back over the bump. Turrets can fire while returning to the trench. Two low robots are needed per alliance. Adapted from <a href="https://www.chiefdelphi.com/t/frc-3061-huskie-robotics-2026-build-thread/509957/36" target="_blank" rel="noopener">3061’s account of 2056’s route</a>. Waypoints are simulated.</p>' : ""}
 <p>Autos runs a preview of all six routes. Scrub the timeline to check intake, turning, placement and shooting. Solid lines show driven paths and dashed lines show planned routes. Choose an opening or shuffle the two alliances independently. The match seed reproduces the choices. Hero Heist starts inside the Tower Zone. Both FIRST games start with bumper overlap on the starting line. The routes stay on their own half of the field.</p>
 ${key === "rebuilt" ? '<p><b>Hub timing</b> Fuel scores at one of the four exits. The dimmed alliance label counts down the 3 seconds its counter stays open after a shift. Fuel also has 3 seconds to clear after auto and teleop. The simulated transit time uses the <a href="https://firstfrc.blob.core.windows.net/frc2026/FieldAssets/2026-fuel-counter-assessment.pdf" target="_blank" rel="noopener">1.32-second average measured by FIRST</a>. Lane spacing and timing variation are estimates.</p>' : ""}
 <p>The BEAN Einstein database contains 16 matches per FIRST season. Alliance auto medians were 65 in 2025 and 153 in 2026. These are reference scores. Routes earn each point in the simulation.</p>
 <p>REEFSCAPE uses short station cycles inspired by <a href="https://2056.ca/wp-content/uploads/2025/05/OPR25-2056-Technical-Binder.pdf" target="_blank" rel="noopener">2056</a>. The center robot waits for partners to clear before taking more algae. REBUILT uses an outpost refill and a final return shot, informed by <a href="https://2026.team4414.com/" target="_blank" rel="noopener">4414</a>. Hero Heist pairs Commander deliveries for full ownership.</p>
 <p>Start and movement checks follow the WCP Hero Heist manual, pages 18–22, and the <a href="https://firstfrc.blob.core.windows.net/frc2025/Manual/HTML/2025GameManual.htm" target="_blank" rel="noopener">REEFSCAPE</a> and <a href="https://firstfrc.blob.core.windows.net/frc2026/Manual/HTML/2026GameManual.htm" target="_blank" rel="noopener">REBUILT</a> manuals. The referee can flag a card incident and award modeled ranking bonuses. Inspection, human-player conduct and tournament discipline require event officials.</p>
 <h3>6328 mechanisms</h3>
 <p><a href="https://github.com/Mechanical-Advantage/RobotCode2025Public" target="_blank" rel="noopener">Manta</a> receives coral at the rear. Use ground mode for the folding intake. The tunnel advances to the stop, reverses, then rises on the angled elevator. The wrist places coral or carries algae to the processor or barge.</p>
 <p><a href="https://www.chiefdelphi.com/t/frc-6328-mechanical-advantage-2026-build-thread/509595/926" target="_blank" rel="noopener">Darwin</a> uses the late short drum configuration. The intake moves the front wall. Rollers feed a continuous drum across its width. Staging depends on where fuel settles. The <a href="https://github.com/Mechanical-Advantage/RobotCode2026Public" target="_blank" rel="noopener">team’s hood map</a> sets the angle. This configuration has no tower climber.</p>
 <h3>8324 mechanisms</h3>
 <p><a href="https://github.com/MECO-Robotics/2026-Rebuilt/tree/9cd19bc3696743a961fe8dc566ce79adcbfe21c1/sim" target="_blank" rel="noopener">MECO Robotics CAD</a> · Remy extends a 300 mm rack down a 7.5° slope. Its live floor feeds a full-width drum and adjustable hood. The smaller 16th Note is a practice machine with a pivoting arm and a single-ball indexer. Its arm swings 160°. Capacities, pickup rates, grip and ball trajectories are simulation estimates. BPS in counts floor pickups in the last second.</p>
 <p><a href="meco.txt" target="_blank" rel="noopener">MECO model credits, source and license</a></p>
 <h3>254 CHOPSHOP</h3>
 <p>In Mechanism view, select Run mechanisms before starting a match. The preview skips driving between the floor pickup, district, panel station and tower. Select Cutaway to see the feed path. Pause and use +1f to step through the release. Preview climb goes straight to the suction lift.</p>
 <h3>Climb preview</h3>
 <p>Before a match choose Mechanism and a climb-capable station. Preview climb runs its endgame motion at the assigned fixture. The load has to transfer to a closed grip before the chassis can rise. Summit uses the fold-flat study. Manta’s side arm captures and rotates the deep cage. Filler designs use telescoping jaws or winch hooks.</p>
 <h3>Inside Dumper F3</h3>
 <p>The pickup pivots 108° and the hopper wall travels 11.6 inches. Select Hopper first in Lineups to press with the wall before folding the arm. Clear it to fold the arm first. The setting applies to every Dumper F3 in the live match. Two roller banks feed the primer and up to four balls can enter the drum together. The live hood changes the launch angle from 60° for a hub shot to 50° for a pass.</p>
 <p>Matches use a simplified hopper, roller and wall model. Fuel travels as rigid balls on the field. The 52-ball capacity includes the intake and throat. For detailed foam contacts, <a href="inspect.html?inspect=dumper&amp;run=hopper&amp;hopperFirst=${+hopperFirst.checked}" target="_blank" rel="noopener">compare 36-ball trials</a> or <a href="Dumper-F3.html?run=pickup&amp;count=24&amp;lanes=3&amp;hopperFirst=${+hopperFirst.checked}" target="_blank" rel="noopener">try a larger pickup</a>.</p>
 <h3>Inspect a shot</h3>
 <p>Select Mechanism and a station. Watch at 0.1× or pause and use +1f for one control frame (${sim.animated ? "one field update" : SUBSTEPS + " physics steps"}). Toggle Cutaway to see the complete BEAN robot or expose its feed path. Dashed lines follow the shot channels. The thin trail shows the recent flight, including rebounds. The ball inherits velocity from chassis travel and rotation.</p>
 <p>BEAN centerlines come from the working CAD. Rollers constrain the piece until release. 6328 uses separate CAD assemblies with inferred contact surfaces. Filler robots and the KitBots use estimated paths. Imported models inherit the chosen robot’s mechanism. Hood settings, feed speeds and shot spread are estimates.</p>
 ${key === "heist" ? "<p>Commanders square up before insertion. Downtown takes a flat panel, Uptown takes an angled panel and the Foothills receive a vertical panel from above. The rollers engage after about 8 inches of travel. The 24-inch, 2.75-pound panel has a half-inch web. Slot heights, pitch, lifts and pocket depths are estimates.</p>" : ""}
 <h3>Match settings</h3>
 <p>With physics off, you can drive, practice and play full matches. The field runs at 60 Hz for steering, contact calls and scoring. Mechanisms follow timed paths. Timing, shot results and handling are approximate. Use full physics for design comparisons.</p>
 <h3>Full physics</h3>
 <p>Rapier updates contacts, wheel forces and flying game pieces at ${physicsHz} Hz. Controllers and match rules run at 60 Hz. Braking slows each wheel before position hold engages. Drive force depends on the motors, wheel speed and carpet grip. Turning uses some of the same traction as acceleration and braking. Each pickup changes chassis mass and rotational inertia. Incoming pieces transfer momentum and shots produce recoil. Press the period key during play for loaded mass, speed, wheel force, slip, yaw rate, angular acceleration, inertia, angular momentum and torque. The match export includes the drive estimates. Balls bounce off the field, chassis, goal rims and one another. Release speed, aim, robot motion and recent impacts affect where a shot lands. Scoring requires a downward crossing of a goal opening. Clock time holds between auto and teleop while loose balls and shots keep moving.</p>
 <p>Mass, tire grip, ball response and launch dispersion are estimates. Bumpers and field solids use simplified shapes. Higher replay speeds can be limited by device performance. Some mechanisms follow prescribed tracks. Climbers use constrained motion after docking. Hook strength, grip failure under load and cable elasticity are not simulated. Coral uses a guided placement model. Calls are inferred from simulated geometry and motion. REBUILT uses teleop tower scoring. Hero Heist uses a 135-second match and a dimension-based field with estimated goal heights.</p>
 ${key === "rebuilt" ? "<p>Try the BUMP in Mechanism view at 0.1× speed. Each wheel follows the ramp independently. A fast approach can lift all four wheels. The robot coasts until traction returns. The readout shows airtime, rise, pitch and roll. The model estimates tire compliance, damping and center of mass. The collision box follows chassis height and yaw, with no rollover simulation.</p>" : ""}
 <h3>Model library</h3><p>Open Robot specs for season-specific models and drive settings. Three team assemblies are adapted from public assets by 1678 and 3467. Seventeen BEAN team studies reconstruct mechanisms from team design references. <a href="licenses.txt" target="_blank" rel="noopener">Team assembly sources, credits and conversion notes</a>. The Lowline series, Relay and Dumper F3 come from the project CAD masters. The 2025 and 2026 fields, KitBots, Manta and Darwin use simplified meshes bundled from the <a href="https://github.com/Mechanical-Advantage/AdvantageScopeAssets/releases/tag/archive-v1" target="_blank" rel="noopener">AdvantageScope asset archive</a>. Online models are cached with this release. <a href="licenses.txt" target="_blank">Credits and licenses</a></p><p>Controller defaults follow the <a href="https://frsim.com/reefscape" target="_blank" rel="noopener">2025</a> and <a href="https://frsim.com/rebuilt" target="_blank" rel="noopener">2026</a> FRS settings. The simulation and filler robots are independent BEAN models.</p>`,
          );

  $("#inspectCad").onclick = () => {
    const id = slots[player >= 0 ? player : view.seat]?.id || slots[0].id;
    if (playing) pause();
    window.open(
      "inspect.html?inspect=" +
        encodeURIComponent(id === "bioturret" ? "bioturret-r2" : id) +
        (id === "dumper" ? "&hopperFirst=" + Number(hopperFirst.checked) : ""),
      "_blank",
      "noopener",
    );
  };
  $("#project").onclick = () => {
    const id = slots[player >= 0 ? player : view.seat]?.id || slots[0].id;
    if (playing) pause();
    if (id === "bioturret-r4") {
      window.open("./bioturret-r4/index.html", "_blank", "noopener");
      return;
    }
    if (parent === window)
      location.assign("../#projects/inspect/" + encodeURIComponent(id));
    else parent.postMessage({ type: "bean-robot", id }, location.origin);
  };
  function manage(path) {
    if (playing) pause();
    const url = new URL("../#projects/" + path + "/" + key, location.href);
    if (parent === window) location.assign(url);
    else
      parent.postMessage(
        { type: "bean-manager", path, game: key },
        location.origin,
      );
  }
  $("#rosters").onclick = () => manage("rosters");
  $("#cad").onclick = () => {
    show(
      "Import CAD",
      `<button id="persistent" class="primary">Save a robot &amp; set up motion</button> <h3>Temporary import</h3>${key === "beforecore" ? bioFiles + r2Files : key === "crystal" ? "<p>Crystal Caverns · 1,036 STEP bodies</p>" : ""}<p>Use a single local STEP, IGES, STL, OBJ or GLB assembly for <b>${sim.g.name}</b>. Geometry stays in this tab. Importing resets the match.</p>
 <div class="row"><label>Use as<select id="use"><option value="field">Field</option><option value="robot">Robot</option></select></label><label>Vertical axis<select id="axis"><option>Z</option><option>Y</option><option>X</option></select></label><label>Rotation<select id="angle">${[0, 90, 180, 270].map((a) => opt(a, a + "°")).join("")}</select></label></div>
 <input id="pick" type="file" aria-label="CAD file" accept=".glb,.obj,.stl,.stp,.step,.iges,.igs">
 <div class="row"><label>Fit scale (%)<input id="ratio" type="number" min="20" max="400" value="100"></label><label>Floor offset (m)<input id="height" type="number" min="-5" max="5" value="0" step=".01"></label></div>
 <div id="fieldopt"><label class="row"><input id="collision" style="flex:none" type="checkbox"> Add collisions from bumper-height CAD edges</label>
 <p class="note">Auto-fit centers the model and fits the playable rectangle. Adjust for outer walkways. Goals, stock obstacles and stations follow the selected game. Enable edge scanning to include new posts and walls.</p></div>
 <div id="robotopt" hidden><label>Use performance of<select id="copy">${menu(slots[0].id)}</select></label><p class="note">Your model will be assigned to Red 1 and added to all six menus for this game.</p></div>
 <button id="example">Try a sample STEP field</button>
 <output id="status" role="status"></output>
 <div class="row"><button id="restore" ${custom[key] ? "" : "disabled"}>Restore field</button><button class="primary" id="apply">Import model</button></div>`,
    );
    $("#persistent").onclick = () => manage("new");
    $("#use").onchange = () => {
      $("#robotopt").hidden = $("#use").value === "field";
      $("#fieldopt").hidden = !$("#robotopt").hidden;
    };
    $("#pick").onchange = () => {
      $("#axis").value = /\.glb$/i.test($("#pick").files[0]?.name) ? "Y" : "Z";
    };
    $("#restore").onclick = () => {
      delete custom[key];
      modal.close();
      reset();
    };
    $("#example").onclick = async () => {
      let status = $("#status");
      try {
        $("#use").value = "field";
        $("#use").onchange();
        $("#axis").value = "Z";
        $("#collision").checked = true;
        let response = await fetch("PracticeField.step");
        if (!response.ok) throw Error("Sample field unavailable.");
        let file = new File(
          [await response.arrayBuffer()],
          "PracticeField.step",
        );
        await loadModel(file);
      } catch (e) {
        status.textContent = e.message;
      }
    };
    $("#apply").onclick = () => loadModel($("#pick").files[0]);
    async function loadModel(file) {
      const btn = $("#apply"),
        status = $("#status");
      if (!file) {
        status.textContent = "Choose a CAD assembly first.";
        return;
      }
      btn.disabled = $("#example").disabled = true;
      status.textContent = "Reading assembly…";
      try {
        const item = await readCAD(file);
        if (!modal.open || !btn.isConnected) return;
        const robot = $("#use").value === "robot",
          mesh = fitCAD(
            item,
            sim.g,
            robot,
            $("#axis").value,
            +$("#angle").value,
            clamp(+$("#ratio").value, 20, 400) / 100,
            clamp(+$("#height").value, -5, 5),
          );
        if (robot) {
          let id = "local" + local.size;
          library[id] = {
            ...library[$("#copy").value],
            mechanism: library[$("#copy").value].mechanism || $("#copy").value,
            upload: false,
            id,
            group: "Imported CAD",
            name: item.name.replace(/\.[^.]+$/, "").slice(0, 64),
          };
          local.set(id, mesh);
          slots[0].id = id;
        } else {
          let bars = $("#collision").checked ? barriers(mesh, sim.g) : [];
          custom[key] = { mesh, bars, name: item.name };
        }
        modal.close();
        reset();
        toast(item.name + " · " + item.count.toLocaleString() + " triangles");
      } catch (e) {
        status.textContent = e.message;
      } finally {
        btn.disabled = false;
        if ($("#example")) $("#example").disabled = false;
      }
    }
  };
  function clearInput() {
    keys.clear();
    pressed.clear();
    for (const k of Object.keys(queued)) delete queued[k];
  }
  window.addEventListener("keydown", (e) => {
    if (modal.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (quickPractice && e.target.tagName === "BUTTON" && e.code === "Space") {
      if (e.repeat) e.preventDefault();
      return;
    }
    if (e.target.tagName === "SELECT" && e.code.startsWith("Arrow")) return;
    if (
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(
        e.code,
      )
    )
      e.preventDefault();
    if (!e.repeat) pressed.add(e.code);
    keys.add(e.code);
  });
  window.addEventListener("keyup", (e) => keys.delete(e.code));
  window.addEventListener("blur", () => {
    clearInput();
    if (player >= 0 && playing) pause();
  });
  document.addEventListener("visibilitychange", () => {
    prevTime = 0;
    acc = 0;
  });
  const taps = ["set", "special", "fold", "choice"];
  function loop(now) {
    let elapsed = prevTime ? clamp((now - prevTime) / 1000, 0, 0.95) : 0;
    prevTime = now;
    if (elapsed > 0) fps = fps * 0.925 + 0.075 / elapsed;
    try {
      pad = Array.from(navigator.getGamepads?.() || []).find(Boolean);
    } catch {
      pad = null;
    }
    // A key tap can begin and end between display frames. Button edges must
    // also survive a frame in which the 60 Hz control clock has no tick.
    let u = inputs(
      key,
      pressed.size ? new Set([...keys, ...pressed]) : keys,
      touch.input(pad),
      view.heading || 0,
    );
    // At 120/144 Hz a key tap can fit entirely between two drive updates.
    // Retain it for the first control tick only, even on a long render frame.
    const consumed = pressed.size > 0;
    if (!playing || player < 0 || acc + elapsed >= dt) pressed.clear();
    if (modal.open) {
      if ($("#device"))
        $("#device").textContent = pad?.id || "Press a button on your gamepad";
    } else {
      if (u.pause && !prev.pause && !sim.done) toggle();
      if (practice && u.reset && !prev.reset) practice.retry();
      else if (u.reset && !prev.reset) {
        reset(false);
        toggle();
      }
      if (u.full && !prev.full) full();
      if (u.flip && !prev.flip) {
        view.flip = 1 - view.flip;
        view.ease();
      }
      if (!sim.demo && !sim.r4Lane && u.next && !prev.next) {
        let c = $("#cam");
        camera(c.options[(c.selectedIndex + 1) % c.length].value);
      }
      if (u.stats && !prev.stats) $("#stat").hidden = !$("#stat").hidden;
      if (!practice && u.report && !prev.report) report();
      if (u.gear) gear = [0, 0.42, 0.74, 1][u.gear];
      if (u.low !== prev.low) view.ease();
      if (playing) {
        acc += elapsed * (player >= 0 ? 1 : +$("#rate").value);
        let action = { ...u, speed: gear };
        const pulse =
          key === "crystal"
            ? ["set"]
            : sim.bots[player]?.r4
              ? [...taps, "hood"]
              : taps;
        for (let k of pulse) {
          if (u[k] && u[k] !== prev[k]) queued[k] = u[k];
          action[k] = queued[k] || 0;
        }
        // Never skip physics ticks to catch up. Keep accelerated, fuel-heavy games responsive.
        const fuelMatch = key === "rebuilt";
        const deadline =
          performance.now() + (fuelMatch ? (player >= 0 ? 11 : 18) : 36);
        let steps = 0;
        while (acc >= dt && !sim.done) {
          sim.step(player, action);
          film?.tick(sim, player);
          if (race && sim.ticks % every === 0) runGhost();
          acc -= dt;
          if (practice?.step()) {
            pause();
            view.dirty = true;
            break;
          }
          if (!steps && consumed && acc >= dt)
            action = {
              ...inputs(key, keys, touch.input(pad), view.heading || 0),
              speed: gear,
            };
          for (let k of pulse) action[k] = queued[k] = 0;
          if (
            ++steps % (fuelMatch ? 1 : 6) === 0 &&
            performance.now() >= deadline
          ) {
            acc = Math.min(acc, 0.25);
            break;
          }
        }
        if (sim.done) {
          pause();
          view.dirty = true;
          if (!sim.demo && !sim.r4Lane) pendingReport = sim;
          if (film?.held.some(Boolean)) saveFilm();
        }
      }
    }
    prev = u;
    if (playing || view.dirty)
      view.render(
        player,
        u.low,
        elapsed,
        playing && sim.ticks ? Math.min(1, acc / dt) : 1,
      );
    if (now - lastHUD > (playing && player >= 0 ? 40 : 100)) {
      hud();
      lastHUD = now;
    }
    requestAnimationFrame(loop);
  }
  field.tabIndex = -1;
  try {
    const requested = new URLSearchParams(location.search).get("game");
    if (Object.hasOwn(games, requested)) $("#game").value = requested;
    try {
      populate(library, await index());
    } catch {
      toast("Saved robots unavailable. Check browser storage.");
    }
    view = new Arena(field, toast, preferences.graphics);
    change();
    if (quickPractice)
      practice = mountPractice({
        match: () => sim,
        sceneReady,
        toggle,
        show,
        replay() {
          reset(false);
          camera("Follow");
        },
        ready() {
          view.dirty = view.snap = true;
          clearInput();
          refresh();
        },
      });
    if (fixture) {
      lineupOpen(false);
      toggle();
    }
    requestAnimationFrame(loop);
  } catch (e) {
    console.error(e);
    show(
      "Renderer unavailable",
      "Enable WebGL in this browser to load the 3D field. " + esc(e.message),
    );
  }

  let worker;
  modal.addEventListener("close", () => {
    worker?.terminate();
    worker = null;
  });
  $("#batch").onclick = () => {
    show(
      "AI match series",
      `<p>Compare this lineup over multiple seeded matches of <b>${games[key].name}</b>. All six stations use AI. The current field, roles and difficulty carry over. Large runs with hundreds of fuel pieces may take several minutes.</p>
 <div class="row"><label>Matches<select id="games">${[5, 10, 25, 50].map((v) => opt(v, v, v === 10)).join("")}</select></label><label>First seed<input type="number" id="seed" min="0" max="4294967295" value="${seed}"></label><button class="primary" id="run">Run series</button></div><output id="series"></output><div id="results"></div>`,
    );
    $("#run").onclick = () => {
      const count = +$("#games").value,
        rows = [];
      $("#run").disabled = true;
      $("#results").innerHTML = "";
      $("#series").textContent = "Preparing matches…";
      worker = new Worker("series.js", { type: "module" });
      worker.onerror = () => {
        $("#series").textContent = "Series interrupted. Try a smaller run.";
        $("#run").disabled = false;
        worker.terminate();
      };
      const input = {
        physics: preferences.physics,
        hopperFirst: hopperFirst.checked,
        game: key,
        selection,
        slots,
        models: library,
        custom: custom[key]?.bars || [],
        count,
        seed: +$("#seed").value >>> 0,
      };
      worker.onmessage = ({ data }) => {
        if (data.ready) {
          worker.postMessage(input);
          return;
        }
        if (data.fraction != null) {
          $("#series").textContent =
            "Match " +
            data.match +
            " of " +
            count +
            " · " +
            Math.floor(data.fraction * 100) +
            "%";
          return;
        }
        rows.push(data);
        $("#series").textContent = rows.length + " of " + count + " matches";
        if (rows.length !== count) return;
        worker.terminate();
        worker = null;
        $("#run").disabled = false;
        const mean = (fn) =>
          (rows.reduce((s, r) => s + fn(r), 0) / count).toFixed(1);
        let r = rows.filter((x) => x.red > x.blue).length,
          b = rows.filter((x) => x.blue > x.red).length;
        $("#series").textContent =
          "Red " +
          r +
          " wins  ·  Blue " +
          b +
          " wins  ·  " +
          (count - r - b) +
          " tied";
        $("#results").innerHTML =
          `<p>Average score &nbsp; <b style="color:var(--red)">${mean((r) => r.red)}</b> &nbsp;–&nbsp; <b style="color:var(--blue)">${mean((r) => r.blue)}</b></p>
    <table><tr><th>Station</th><th>Robot</th><th>Hits</th><th>Def.</th><th>End</th><th>Avg pts</th></tr>
    ${slots.map((s, i) => `<tr><td>${short(i)}</td><td>${esc(library[s.id].name)}</td><td>${mean((r) => r.rows[i][2])}</td><td>${mean((r) => r.rows[i][6])} s</td><td>${mean((r) => r.rows[i][1])}</td><td>${mean((r) => r.rows[i][0])}</td></tr>`).join("")}</table>
    <p class="note">Def. shows average contact time while defending. Station points exclude alliance control. Select a seed to replay the same AI match.</p>
    <table><tr><th>Seed</th><th>Red</th><th>Blue</th><th>Fouls + (R / B)</th><th></th></tr>${rows.map((r) => `<tr><td>${r.seed}</td><td>${r.red}</td><td>${r.blue}</td><td>${r.foulPoints.join(" / ")}</td><td><button data-watch="${r.seed}">Watch</button></td></tr>`).join("")}</table>`;
        for (let el of $$("[data-watch]"))
          el.onclick = () => {
            seed = +el.dataset.watch;
            player = -1;
            modal.close();
            seatView("Broadcast");
            reset();
            toggle();
          };
      };
    };
  };
}
