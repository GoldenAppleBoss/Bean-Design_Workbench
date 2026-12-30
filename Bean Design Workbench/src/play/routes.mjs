import { dyes } from "./cavern.mjs";
import { editor } from "./route-editor.mjs";
import { autos } from "./auto.mjs";
import { Match, short, library } from "./engine.mjs";
const $ = (s) => document.querySelector(s);
const ink = ["#ff6870", "#5bbaff"];
const x = (v) => +(300 + v * 31.8).toFixed(1),
  y = (v) => +(148 - v * 31.8).toFixed(1);
export const pt = (a, b) => x(a) + "," + y(b);
// One robot with its number and a nose that shows its heading.
export const car = (i, team, a, b, angle) =>
  `<g id="car${i}" transform="translate(${pt(a, b)})"><rect x="-13.5" y="-12" width="27" height="24" rx="5" fill="${ink[team]}" stroke="#111b26" stroke-width="2"/><path id="nose${i}" d="M14 -4L19 0L14 4Z" fill="white" transform="rotate(${(-angle * 180) / Math.PI})"/><text y="4" text-anchor="middle" font-size="12" font-weight="800" fill="#061221">${short(i)}</text></g>`;
// The field from above, without pieces or robots.
export function backdrop(m) {
  const rect = (a, b, w, h, c) =>
    `<rect x="${x(a - w / 2)}" y="${y(b + h / 2)}" width="${w * 31.8}" height="${h * 31.8}" rx="2" fill="${c}"/>`;
  let bg =
    rect(0, 0, m.g.x * 2, m.g.y * 2, "#1d2b3c") +
    rect(0, 0, 0.04, 2 * m.g.y, "#677a94");
  for (let i of [-1, 1]) {
    const c = ink[m.bots[0].s === i ? 0 : 1];
    if (m.key === "heist") bg += rect(i * 4.14, 0, 0.94, 8.23, c + "24");
    else if (m.key === "beforecore") {
      bg +=
        rect(i * 8.215, 0, 1.016, 3.86, c + "59") +
        rect(i * 2.158, i * 3.16, 2.032, 0.914, "#418f8d");
      bg += `<path d="M${pt(5.52 * i, 4.026 * i)}V${y(-2.299 * i)}H${x(3.615 * i)}V${y(-4.026 * i)}" fill="none" stroke="${c}"/>`;
      for (const d of [-1, 1])
        bg += `<path d="M${pt(8.77 * i, 2.72 * d)} L${pt(7.08 * i, 4 * d)}" stroke="${c}" stroke-width="4"/>`;
    } else
      bg += rect(
        i * (m.g.line ?? (m.key === "reef" ? 1.2 : 4.234)),
        0,
        0.065,
        m.g.y * 2,
        c,
      );
    if (m.key === "crystal") {
      bg += `<circle cx="${x(i * 4.13)}" cy="148" r="36" fill="${c}33" stroke="${c}"/>`;
      bg +=
        rect(i * 5, 3.56, 3.35, 0.91, c + "66") +
        rect(i * 8.18, 1.442, 0.14, 1.55, c) +
        rect(i * 7.42, -3.63, 1.53, 0.75, ink[+(i > 0)] + "55");
      for (const g of m.goals.filter((g) => g.x * i > 0))
        bg += `<circle cx="${x(g.x)}" cy="${y(g.y)}" r="4" fill="#${dyes[g.color].toString(16)}"/>`;
    }
    if (m.key === "rebuilt") {
      for (let k of [-1, 1]) {
        bg +=
          rect(i * 3.645, k * 1.68, 1.14, 1.83, "#34475c") +
          rect(i * 3.645, k * 3.38, 0.15, 1.26, "#7c879d");
        bg += rect(i * 3.645, k * 2.69, 0.2, 0.2, "#d5e0f1");
      }
      bg +=
        rect(i * 3.645, 0, 1.43, 1.43, c + "66") +
        rect(i * 7.21, i * 0.289, 0.25, 1.31, c + "85");
      bg += `<circle cx="${x(i * 3.645)}" cy="148" r="15" fill="#0e1928" stroke="${c}" stroke-width="2"/>`;
    }
    if (m.key === "reef") {
      bg += `<polygon fill="${c}44" points="${Array.from({ length: 6 }, (_, k) => pt(i * 4.28 + 0.97 * Math.cos(((k + 0.5) * Math.PI) / 3), 0.97 * Math.sin(((k + 0.5) * Math.PI) / 3))).join(" ")}"/>`;
      for (let k of [-1, 1])
        bg += `<path d="M${pt(8.77 * i, k * 2.48)} L${pt(6.83 * i, 4.03 * k)}" stroke="${c}" stroke-width="4"/>`;
    }
  }
  if (m.key !== "rebuilt" && m.key !== "crystal")
    for (let g of m.goals)
      bg += rect(
        g.x,
        g.y,
        m.key === "heist" ? 0.46 : 0.17,
        m.key === "heist" ? 0.46 : 0.17,
        "#adbed0",
      );
  return bg;
}
function map(m) {
  let bg = backdrop(m),
    routes = "",
    cars = "";
  for (let q of m.pieces)
    bg += `<circle cx="${x(q.x)}" cy="${y(q.y)}" r="${q.type === "fuel" ? 1.48 : 2.8}" fill="${q.type === "crystal" ? "#" + dyes[q.color].toString(16) : q.type === "fuel" ? "#f3c456" : "#bad9df"}" opacity=".50"/>`;
  for (let b of m.bots) {
    let a = b.plan[0],
      c = ink[b.team],
      pts = b.plan.map((p) => pt(p.x, p.y)).join(" ");
    routes += `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="18" opacity=".10" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts}" fill="none" stroke="${c}" stroke-width="1.3" opacity=".7" stroke-dasharray="4 3"/><polyline id="trace${b.i}" stroke="${c}" stroke-width="2.7" stroke-linejoin="round" fill="none"/>`;
    for (let p of b.plan)
      if (p.cmd === "score")
        routes += `<circle cx="${x(p.x)}" cy="${y(p.y)}" r="4.4" stroke="#0e1928" stroke-width="1.6" fill="${c}"/>`;
    cars += car(b.i, b.team, a.x, a.y, b.a);
  }
  return `<svg class="routes" viewBox="0 0 600 296" aria-label="Six autonomous routes. Dashed lines show plans. Solid lines follow the simulation." role="img">${bg}${routes}${cars}</svg>`;
}
export function autoMenu({ sim, seed, slots, custom, show, apply }) {
  let mode = sim.auton.selection,
    key = sim.key,
    worker;
  const options = [
    ["random", "Random per alliance"],
    ...autos[key].map(([name], j) => [j, name]),
  ];
  const manual = key === "rebuilt" || key === "crystal";
  if (manual) mode = editor(sim, seed, show, preview);
  else
    show(
      "Autonomous routes",
      `<div class="row prep"><label>Opening<select id="program">${options.map(([v, t]) => `<option value="${v}" ${mode == v ? "selected" : ""}>${t}</option>`).join("")}</select></label><label>Match seed<input id="routeSeed" type="number" min="0" max="4294967295" value="${seed}"></label></div>
 <div id="routeView"></div><div class="row"><button id="shuffle">Shuffle routes</button><button class="primary" id="applyAuto">Set up match</button></div>
 <p class="note">Scrub the full period to inspect pickups and shots. Dashed lines show planned routes. Solid lines include live adjustments. Scores include shots that land during the disabled interval. Gaps use bumper circles.</p>`,
    );
  $("#modal").addEventListener("close", () => worker?.terminate(), {
    once: true,
  });
  function preview() {
    worker?.terminate();
    worker = null;
    if (!manual) mode = $("#program").value;
    seed = Number($("#routeSeed").value) >>> 0;
    $("#routeSeed").value = seed;
    const m = new Match(key, slots, seed, custom, mode, { physics: !sim.animated }),
      a = m.auton;
    const label =
      key === "beforecore" && !a.errors.length
        ? "Six starts on the L lines"
        : a.errors.length
          ? a.errors.join(" · ")
          : a.holds.length
            ? "Obstacle stop · " + a.holds.map(short).join(", ")
            : "Six starts checked · " +
              Math.round(100 * a.margin) +
              (key === "crystal" ? " cm starting gap" : " cm planned gap");
    $("#routeView").innerHTML =
      map(m) +
      `<div class="scrubber"><output id="scrubTime">0.0 s</output><input type="range" id="scrub" aria-label="Autonomous time" min="0" max="${m.g.auto * 10}" value="0" disabled><span id="runState"></span></div><div id="motions"></div><div class="clearance">${label}</div>` +
      a.styles
        .map(
          (k, j) =>
            `<div class="brief"><b style="color:${ink[j]}">${j ? "BLUE" : "RED"} &nbsp; ${autos[key][k][0]}</b><div>${autos[key][k][1]}</div></div>`,
        )
        .join("");
    $("#applyAuto").disabled = !!a.errors.length;
    if (manual) {
      const status = $("#routeView .clearance");
      status.classList.toggle(
        "routeError",
        !!(a.errors.length || a.holds.length),
      );
      $("#routeView").insertAdjacentHTML(
        "beforeend",
        key === "crystal"
          ? '<p class="routeFoot">Dashed lines show plans. Scrub to see actual paths, loads and scores. Clearance uses bumper circles.</p>'
          : '<p class="routeFoot">Dashed lines show plans. Scrub to compare driven paths. Scores include shots in flight at the buzzer. Gaps use bumper circles.</p>',
      );
    }
    m.dispose();
    if (a.errors.length) return;
    const state = $("#runState"),
      slider = $("#scrub");
    state.textContent = "Simulating…";
    worker = new Worker("series.js", { type: "module" });
    const active = worker;
    worker.onerror = () => {
      if (worker !== active) return;
      state.textContent = "Preview unavailable";
      active.terminate();
    };
    worker.onmessage = ({ data }) => {
      if (worker !== active) return;
      if (data.ready) {
        active.postMessage({
          rehearse: true,
          physics: !sim.animated,
          hopperFirst: document.getElementById("hopperFirst")?.checked === true,
          game: key,
          slots,
          models: library,
          custom: custom || [],
          count: 1,
          seed,
          selection: mode,
        });
        return;
      }
      if (data.fraction != null) {
        state.textContent = Math.floor(100 * data.fraction) + "%";
        return;
      }
      const { frames, contacts, clearance, score } = data;
      active.terminate();
      state.textContent =
        contacts === 0 ? "No robot contacts" : "Robot contact";
      if (contacts) state.style.color = "#ff8383";
      if (!a.holds.length)
        $("#routeView .clearance").textContent =
          label +
          " · " +
          Math.round(clearance * 100) +
          " cm closest simulated gap";
      $("#routeView")
        .querySelectorAll(".brief b")
        .forEach((el, i) => (el.textContent += " · " + score[i] + " pts"));
      slider.disabled = false;
      slider.value = frames.length - 1;
      slider.oninput = () => {
        const t = +slider.value;
        $("#scrubTime").textContent = (t / 10).toFixed(1) + " s";
        $("#motions").innerHTML = frames[t]
          .map(([u, v, angle, load, hits, act], i) => {
            $("#car" + i).setAttribute(
              "transform",
              "translate(" + pt(u, v) + ")",
            );
            $("#nose" + i).setAttribute(
              "transform",
              "rotate(" + (-angle * 180) / Math.PI + ")",
            );
            $("#trace" + i).setAttribute(
              "points",
              frames
                .slice(0, t + 1)
                .map((f) => pt(f[i][0], f[i][1]))
                .join(" "),
            );
            return `<span><b style="color:${ink[+(i > 2)]}">${short(i)}</b> ${t === frames.length - 1 ? hits + " scored" : act + " · " + load}</span>`;
          })
          .join("");
      };
      slider.oninput();
    };
  }
  if (!manual) $("#program").onchange = $("#routeSeed").onchange = preview;
  if (!manual)
    $("#shuffle").onclick = () => {
      $("#program").value = "random";
      $("#routeSeed").value = Math.floor(Math.random() * 4294967296);
      preview();
    };
  $("#applyAuto").onclick = () => apply(mode, seed);
  preview();
}
