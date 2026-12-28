import { paths } from "./cavern.mjs";
import { assignments, rankLeads, trenchRoles } from "./midfield.mjs";
import { autos } from "./auto.mjs";
import { short } from "./engine.mjs";
const $ = (s) => document.querySelector(s);
const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const names = ["Red", "Blue"];
const orderFrom = (sim, t) =>
  sim.bots
    .filter((b) => b.team === t)
    .sort((a, b) => {
      const lanes =
        sim.key === "rebuilt" && sim.auton.styles[t] >= 4
          ? [-1, 1, 0]
          : [-1, 0, 1];
      return lanes.indexOf(a.autoLane) - lanes.indexOf(b.autoLane);
    })
    .map((b) => b.i);
export function editor(sim, seed, show, update) {
  const teams = sim.auton.selection?.teams
    ? structuredClone(sim.auton.selection.teams)
    : [0, 1].map((t) => ({
        style: sim.auton.styles[t],
        order: orderFrom(sim, t),
        tune: [{}, {}, {}],
      }));
  const cc = sim.key === "crystal";
  let team = 0;
  const mode = { teams };
  show(
    "Autonomous routes",
    `<div class="routeDesk">
  <section class="routeInputs">
   <div class="routeTabs">${names.map((name, t) => `<button data-team="${t}">${name} alliance</button>`).join("")}</div>
   <div id="routeConfig"></div>
   <div class="routeTools"><label>Match seed<input id="routeSeed" type="number" value="${seed}" min="0" max="4294967295"></label>
   <button id="shuffle">Shuffle routes</button></div>
  </section>
  <section id="routeView" aria-label="Simulated autonomous period"></section>
  <div class="routeApply"><span>Both alliances · ${sim.g.auto} s auto</span><button class="primary" id="applyAuto">Set up match</button></div>
 </div>`,
  );
  function suggest(k) {
    const roster = sim.bots.filter((b) => b.team === team);
    if (cc)
      return {
        style: k,
        order: roster
          .sort((a, b) => (b.autoSpeed || b.speed) - (a.autoSpeed || a.speed))
          .map((b) => b.i),
        tune: [{}, {}, {}],
      };
    const ranked = rankLeads(roster, k);
    if (k < 4) {
      if (k === 3) ranked.sort((a, b) => Number(b.turret) - Number(a.turret));
      for (const i of trenchRoles(k))
        if (ranked[i].remy) {
          const j = ranked.findIndex(
            (b, n) => !b.remy && !trenchRoles(k).includes(n),
          );
          if (j >= 0) [ranked[i], ranked[j]] = [ranked[j], ranked[i]];
        }
    }
    return { style: k, order: ranked.map((b) => b.i), tune: [{}, {}, {}] };
  }
  function draw() {
    const cfg = teams[team],
      k = cfg.style;
    const options = (indices) =>
      indices
        .map(
          (i) =>
            `<option value="${i}" ${i === k ? "selected" : ""}>${autos[sim.key][i][0]}</option>`,
        )
        .join("");
    document.querySelectorAll(".routeTabs [data-team]").forEach((btn) => {
      btn.setAttribute("aria-pressed", +btn.dataset.team === team);
      btn.onclick = () => {
        team = +btn.dataset.team;
        draw();
      };
    });
    $("#routeConfig").innerHTML =
      `<label class="strategy">Opening<select id="program">${cc ? options([1, 2, 3, 4, 0]) : `<optgroup label="Two midfield leads">${options([4, 5, 6, 7])}</optgroup><optgroup label="Other openings">${options([0, 1, 2, 3])}</optgroup>`}</select></label>
  <p>${autos[sim.key][k][1]}</p>
  <div class="routeLegend"><strong>Path assignments</strong><button id="suggest">Auto-assign</button></div>
  ${(cc ? paths : assignments[k])
    .map((role, i) => {
      const bot = sim.bots[cfg.order[i]],
        tune = cfg.tune[i];
      const max = +bot.m.speed.toFixed(2),
        pace = Math.min(
          max,
          tune.speed ?? +(bot.driver ? bot.autoSpeed : bot.speed).toFixed(2),
        );
      const input = (key, label, v, lo, hi) =>
        `<label>${label}<input aria-label="${role} ${label}" data-row="${i}" data-tune="${key}" inputmode="decimal" type="number" step="0.01" min="${lo}" max="${hi}" value="${v}"></label>`;
      return `<div class="pathRow">
    <label class="pathSeat"><b>${role}</b><select data-role-index="${i}" aria-label="${role} robot">${sim.bots
      .filter((w) => w.team === team)
      .map(
        (w) =>
          `<option value="${w.i}" ${bot === w ? "selected" : ""}>${short(w.i)} · ${escape(w.m.name)}</option>`,
      )
      .join("")}</select></label>
    <div class="pathRates">${input("speed", "Max m/s", pace, 0.6, max)}${input("sweep", "Pickup m/s", Math.min(tune.sweep ?? (cc ? 1.85 : 3.31), pace), 0.5, Math.min(4.2, pace))}${input("delay", "Delay (s)", tune.delay ?? 0, 0, 12)}</div>
   </div>`;
    })
    .join("")}
  <p class="tuningHint">Swapping robots keeps settings on the path. ${cc ? "Pickup speed limits the approach to each ring." : "Turns and trench clearance can limit speed."} Auto-assign restores defaults.</p>`;
    $("#program").onchange = (e) => {
      teams[team] = suggest(+e.target.value);
      draw();
      update();
    };
    $("#suggest").onclick = () => {
      teams[team] = suggest(k);
      draw();
      update();
    };
    for (const el of document.querySelectorAll(
      "#routeConfig [data-role-index]",
    ))
      el.onchange = () => {
        const i = +el.dataset.roleIndex,
          j = cfg.order.indexOf(+el.value);
        [cfg.order[i], cfg.order[j]] = [cfg.order[j], cfg.order[i]];
        draw();
        update();
      };
    for (const el of document.querySelectorAll("#routeConfig [data-tune]"))
      el.onchange = () => {
        const row = el.dataset.row,
          t = cfg.tune[row];
        el.value = Math.min(+el.max, Math.max(+el.min, +el.value)).toFixed(2);
        t[el.dataset.tune] = +el.value;
        if (el.dataset.tune === "speed") {
          const sweep = $(`[data-row="${row}"][data-tune="sweep"]`);
          sweep.max = Math.min(4.2, t.speed);
          sweep.value = Math.min(+sweep.max, t.sweep ?? (cc ? 1.85 : 3.31));
        }
        update();
      };
  }
  draw();
  $("#routeSeed").onchange = update;
  $("#shuffle").onclick = () => {
    const prev = team;
    for (team = 0; team < 2; team++) {
      const low = sim.bots.filter((b) => b.team === team && !b.remy).length;
      const list = cc
        ? [1, 2, 3, 4]
        : [4, ...(low >= 2 ? [5] : []), ...(low ? [6, 7] : [])];
      teams[team] = suggest(list[Math.floor(Math.random() * list.length)]);
    }
    team = prev;
    $("#routeSeed").value = Math.floor(Math.random() * 4294967296);
    draw();
    update();
  };
  return mode;
}
