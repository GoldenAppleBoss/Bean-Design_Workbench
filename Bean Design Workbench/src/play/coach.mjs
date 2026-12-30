// The Coach window. It shows a driver what to change, using the saved films and
// the plan taught by ghost.mjs.
import { games } from "./fields/index.mjs";
import { library, short } from "./engine.mjs";
import { clock } from "./scoreboard.mjs";
import {
  at,
  check,
  discard,
  films,
  flipY,
  frameTime,
  heaps,
  keep,
  mean,
  pilesEvery,
  sideOf,
  stats,
  teleop,
  unpack,
} from "./film.mjs";
import { play, review, scenes, shadow } from "./ghost.mjs";
import { backdrop, car, pt } from "./routes.mjs";
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const you = "#d9622f",
  ghostInk = "#1f9e86";
export const driverName = {
  get: () => {
    try {
      return localStorage.getItem("bean.driver") || "Driver 1";
    } catch {
      return "Driver 1";
    }
  },
  set: (v) => {
    try {
      localStorage.setItem("bean.driver", v.trim().slice(0, 40) || "Driver 1");
    } catch {}
  },
};
// Learning takes several seconds, so it runs beside the page. Each set of
// matches is learned once.
const lessons = new Map();
const teach = (tracks, progress) =>
  new Promise((resolve, reject) => {
    const w = new Worker("series.js", { type: "module" }),
      end = (settle, value) => {
        w.terminate();
        settle(value);
      };
    w.onerror = () => end(reject, Error("The ghost could not learn from these matches."));
    w.onmessage = ({ data }) => {
      if (data.ready) w.postMessage({ teach: tracks });
      else if (data.fraction != null) progress?.(data.fraction);
      else if (data.taught) end(resolve, data.taught);
      // A driver who has not scored yet is expected, not a failure.
      else if (/No completed/.test(data.error)) end(resolve, null);
      else end(reject, Error(data.error));
    };
  });
// Films of one driver in one robot, newest first.
const tracksFor = (all, game, robot, driver) =>
  all
    .filter(
      (r) =>
        r.source === "playground" &&
        r.game === game &&
        r.seat >= 0 &&
        r.driver === driver &&
        r.robots[r.seat].id === robot,
    )
    .map((rec) => ({ rec, i: rec.seat }));
// The taught plan for a driver, or null until there is a match to learn from.
export async function lesson(game, robot, driver, all, progress) {
  all ??= await films();
  let tracks = tracksFor(all, game, robot, driver);
  // Before the first drive, learn from saved AI matches with the same robot.
  if (!tracks.length)
    tracks = all
      .filter((r) => r.source === "playground" && r.game === game && r.seat < 0)
      .flatMap((rec) =>
        rec.robots.flatMap((r, i) => (r.id === robot ? [{ rec, i }] : [])),
      );
  if (!tracks.length) return null;
  const key = [game, robot, ...tracks.map((t) => t.rec.id + t.i)].join("|");
  if (!lessons.has(key)) {
    lessons.set(key, teach(tracks, progress));
    lessons.get(key).catch(() => lessons.delete(key));
  }
  return lessons.get(key);
}

const secs = (v) => v.toFixed(1) + " s",
  whole = (v) => String(Math.round(v)),
  signed = (v) => (v >= 0 ? "+" : "−") + Math.abs(Math.round(v)),
  left = (game, t) => clock(Math.max(0, games[game].time - t));
// Spots are stored in the robot's frame. Name them as its driver sees them.
function spotName(game, p, s = 1) {
  const u = p.x / games[game].x,
    side = sideOf(p.y * flipY(game, s), s);
  return (
    (u > 0.62
      ? "near your wall"
      : u > 0.25
        ? "in your half"
        : u > -0.25
          ? "at midfield"
          : "in the far half") + (side === "center" ? ", center" : ", " + side)
  );
}
// Two spots can share a name. Say which one by how it differs.
function swap({ from, to }, game, s) {
  const a = spotName(game, to, s),
    b = spotName(game, from, s);
  if (a !== b) return `Score ${a}, not ${b}`;
  const deep = Math.abs(to.x - from.x) > Math.abs(to.y - from.y);
  return `Score ${a}, but ${
    deep
      ? (to.x > from.x ? "closer to" : "farther from") + " your wall"
      : "closer to the " + (Math.abs(to.y) < Math.abs(from.y) ? "center" : "side")
  }`;
}
function advice(q, game, s) {
  switch (q.kind) {
    case "spot":
      return [
        swap(q, game, s),
        q.marked
          ? "A defender was sitting on your line. The other side was open."
          : q.partner
            ? "A partner was already in that spot."
            : "It was the shorter way to points from where you were.",
      ];
    case "light":
      return [
        `Fill up before you leave`,
        `You left with ${q.load}. The ghost leaves with about ${q.goal}, so it repeats the trip less often.`,
      ];
    case "idle":
      return [
        `Keep moving`,
        `You stood still for ${secs(q.secs)} without collecting, scoring or being blocked.`,
      ];
    case "ferry":
      return [
        `Ferry while the hub is off`,
        `You waited with ${q.load} on board and ${whole(q.off)} s to go. Shoot them into your zone from midfield, then fill up again.`,
      ];
    case "wait":
      return [
        `Fill up while the hub is off`,
        `You waited ${secs(q.secs)} with ${q.load} on board. There was time to fetch about ${q.extra} more.`,
      ];
    case "marked":
      return [
        `Break contact with ${new Intl.ListFormat("en-GB").format(q.by.map(short)) || "the defender"}`,
        `You pushed for ${secs(q.contact)}. Back off and take the other side while they turn.`,
      ];
    case "dead":
      return [
        `Hold your shots while the hub is off`,
        `${q.count} went in for no points. Fill up or wait at your scoring spot.`,
      ];
    default:
      return [
        `Leave for the climb with ${q.left} s left`,
        `This robot can still earn ${q.pts} points at the end.`,
      ];
  }
}
function trend(values) {
  if (values.length < 2) return "—";
  const top = Math.max(1, ...values),
    p = values.map((v, i) => [
      4 + (i * 92) / (values.length - 1),
      24 - (20 * v) / top,
    ]);
  return `<svg class="trend" viewBox="0 0 100 28" role="img" aria-label="Points by match, oldest first: ${values.map(whole).join(", ")}"><polyline points="${p.map((v) => v.join()).join(" ")}" fill="none" stroke="${you}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>${p.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6" fill="transparent"><title>Match ${i + 1}: ${whole(values[i])} points</title></circle>`).join("")}</svg>`;
}

// app supplies the running match and the actions that change it.
export async function coach(app) {
  const { sim, esc, show, toast } = app,
    game = sim.key,
    testLabel = sim.animated ? "Test with animated mechanisms" : "Test in full physics",
    { modal } = app;
  let all,
    tab = "match",
    group,
    picked,
    timer,
    workers = [];
  const stop = () => {
    clearInterval(timer);
    timer = null;
    for (const w of workers) w.terminate();
    workers = [];
  };
  show("Coach", `<div class="coach"><p role="status">Reading matches…</p></div>`);
  modal.addEventListener("close", stop, { once: true });
  const box = $(".coach");
  try {
    all = await films();
  } catch (e) {
    box.innerHTML = `<p>${esc(e.message)}</p>`;
    return;
  }
  const played = () =>
    all.filter((r) => r.source === "playground" && r.game === game);
  const groups = () => {
    const list = new Map();
    for (const r of played()) {
      if (r.seat < 0) continue;
      const b = r.robots[r.seat];
      list.set(JSON.stringify([r.driver, b.id]), r.driver + " · " + b.name);
    }
    return list;
  };
  async function draw() {
    stop();
    if (!box.isConnected) return;
    const list = groups();
    if (!list.has(group)) group = list.keys().next().value;
    const tabs = [
      ["match", "What to change"],
      ["plan", "Plan"],
      ["drivers", "Drivers and data"],
    ];
    box.innerHTML = `<div class="row coachBar"><label>Driver name for new matches<input id="driverName" maxlength="40" value="${esc(driverName.get())}"></label><label>Review<select id="group" ${list.size ? "" : "disabled"}>${[...list].map(([k, v]) => `<option value="${esc(k)}" ${k === group ? "selected" : ""}>${esc(v)}</option>`).join("") || "<option>No driven matches yet</option>"}</select></label></div>
 <div class="routeTabs" role="group" aria-label="Coach views">${tabs.map(([k, v]) => `<button data-tab="${k}" aria-pressed="${k === tab}">${v}</button>`).join("")}</div><div id="coachPage"></div>`;
    $("#driverName").onchange = (e) => {
      driverName.set(e.target.value);
      e.target.value = driverName.get();
      app.renamed();
    };
    $("#group").onchange = (e) => {
      group = e.target.value;
      picked = null;
      draw();
    };
    for (const el of $$("[data-tab]"))
      el.onclick = () => {
        tab = el.dataset.tab;
        draw();
      };
    if (tab === "drivers") return driversPage();
    const page = $("#coachPage");
    if (!group) {
      page.innerHTML = `<p>Pick a station under <b>Watch AI</b>, drive a full match and come back. Every match you drive is saved in this browser.</p>`;
      return;
    }
    const [driver, robot] = JSON.parse(group);
    page.innerHTML = `<p role="status" id="learning">Learning from ${esc(driver)}’s matches…</p>`;
    let L;
    try {
      L = await lesson(game, robot, driver, all, (f) => {
        if ($("#learning"))
          $("#learning").textContent = `Trying other plans… ${Math.round(100 * f)}%`;
      });
    } catch (e) {
      page.innerHTML = `<p>${esc(e.message)}</p>`;
      return;
    }
    if (!page.isConnected) return;
    const tracks = tracksFor(all, game, robot, driver);
    if (!L) {
      page.innerHTML = `<p>No completed scoring cycles yet. Score at least once, then open Coach again.</p>`;
      return;
    }
    if (tab === "match") matchPage(page, L, tracks);
    else planPage(page, L, tracks, robot);
  }

  function matchPage(page, L, tracks) {
    const track = tracks.find((t) => t.rec.id === picked) || tracks[0],
      { rec, i } = track,
      now = stats(rec, i),
      usual = tracks.map((t) => stats(t.rec, t.i)),
      avg = (k) => mean(usual.map((s) => s[k]).filter((v) => v != null)),
      ghost = shadow(track, L.M, L.plan),
      { trace } = ghost,
      fixes = [],
      cap = rec.robots[i].cap,
      s = rec.robots[i].s,
      result = ["Lost", "Tied", "Won"][now.won + 1];
    // One line for each habit, with every time it happened.
    for (const q of review(track, L)) {
      const [head, why] = advice(q, game, s),
        same = fixes.find((f) => f.head === head);
      if (same) {
        same.at.push(q);
        same.pts += q.pts;
        same.secs += q.secs;
      } else fixes.push({ head, why, at: [q], pts: q.pts, secs: q.secs });
    }
    fixes.sort((a, b) => b.pts - a.pts).splice(5);
    const jump = (k, n) => {
      const time = left(game, fixes[k].at[n].t);
      return `<button data-fix="${k}" data-at="${n}" aria-label="Show ${time} in the replay">${time}</button>`;
    };
    const rows = [
      ["Teleop points, with climb", whole(now.points + now.end), whole(avg("points") + avg("end")), ""],
      ["Scoring cycle, open", now.open ? secs(now.open) : "—", avg("open") ? secs(avg("open")) : "—", ""],
      ["Scoring cycle, defended", now.marked ? secs(now.marked) : "—", avg("marked") ? secs(avg("marked")) : "—", ""],
      ["Load when leaving", whole(now.fill * cap), whole(avg("fill") * cap), whole(Math.max(1, L.plan.fill * cap))],
      ["Shots made", whole(100 * now.accuracy) + "%", whole(100 * avg("accuracy")) + "%", ""],
      ["Standing still", secs(now.idle), secs(avg("idle")), secs(0)],
      ["Pushed by defenders", secs(now.contact), secs(avg("contact")), ""],
      ...(rec.piles ? [["Ferried to your zone", whole(now.passed), whole(avg("passed")), ""]] : []),
      ...(L.M.climb
        ? [["Climb started with", now.climbAt ? secs(now.climbAt) + " left" : "No climb", "", secs(L.plan.climb) + " left"]]
        : []),
    ];
    page.innerHTML = `<div class="row"><label>Match<select id="film">${tracks.map(({ rec: r, i: k }) => `<option value="${esc(r.id)}" ${r === rec ? "selected" : ""}>${esc(new Date(r.at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }))} · ${short(k)} · ${r.score[+(k > 2)]}–${r.score[+(k < 3)]}</option>`).join("")}</select></label></div>
 <h3>Do this instead</h3>
 ${fixes.length ? `<ol class="fixes">${fixes.map((q, k) => `<li>${jump(k, 0)}<div><b>${esc(q.head)}</b><span>${esc(q.why)}</span>${q.at.length > 1 ? `<span class="again">Also at ${q.at.slice(1, 6).map((_, n) => jump(k, n + 1)).join("")}</span>` : ""}</div><em>${q.pts >= 0.5 ? "about " + whole(q.pts) + (whole(q.pts) === "1" ? " point" : " points") : secs(q.secs)}</em></li>`).join("")}</ol>` : now.cycles ? "<p>No clear mistakes in this match. The ghost would have made the same choices.</p>" : "<p>You did not finish a scoring cycle in this match. Collect, then score at least once.</p>"}
 <h3>Replay</h3>
 <svg class="routes" viewBox="0 0 600 296" role="img" aria-label="Top view of the recorded match with the ghost">${backdrop(sim)}<g id="heaps" fill="#f3c456" opacity=".45"></g><g id="lines"></g>${rec.robots.map((_, k) => car(k, +(k > 2), 0, 0, 0)).join("")}<g id="ghostCar"><rect x="-13.5" y="-12" width="27" height="24" rx="5" fill="${ghostInk}88" stroke="#e9fff8" stroke-width="2" stroke-dasharray="4 3"/><text y="4" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">G</text></g></svg>
 <div class="scrubber"><button id="roll">Play</button><input type="range" id="scrub" aria-label="Match time" min="0" max="${rec.frames.length - 1}" value="0"><output id="scrubTime"></output></div>
 <p class="note" id="legend">${short(i)} is the driver. G is the ghost. It starts each action where ${short(i)} does, plays it its own way against the same robots, then waits.${ghost.first ? ` It finished first in ${ghost.first} of ${ghost.actions} actions and waited ${secs(ghost.saved)} in total.` : ""}${rec.piles ? " Yellow dots are fuel on the floor. Bigger dots hold more." : ""}</p>
 <table class="compare"><tr><th></th><th>This match · ${result} ${rec.score[+(i > 2)]}–${rec.score[+(i < 3)]}</th><th>Average of ${tracks.length}</th><th>Ghost</th></tr>${rows.map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join("")}</tr>`).join("")}</table>
 <div class="row coachEnd"><button id="drop">Delete this match</button></div>`;
    $("#film").onchange = (e) => {
      picked = e.target.value;
      draw();
    };
    const from = teleop(rec),
      fy = flipY(game, s),
      slider = $("#scrub");
    let fix = null;
    const seek = () => {
      const n = +slider.value;
      for (let k = 0; k < 6; k++) {
        const p = at(rec, n, k);
        $("#car" + k).setAttribute("transform", `translate(${pt(p.x, p.y)})`);
        $("#nose" + k).setAttribute("transform", `rotate(${(-p.a * 180) / Math.PI})`);
      }
      const g = trace[n - from],
        me = at(rec, n, i),
        row = rec.piles?.[Math.floor(n / pilesEvery)];
      // Bigger dots for squares that held more pieces.
      if (row)
        $("#heaps").innerHTML = heaps(unpack(row))
          .map((p) => `<circle cx="${pt(p.x, p.y).replace(",", '" cy="')}" r="${(2.6 * Math.sqrt(p.n)).toFixed(1)}"/>`)
          .join("");
      $("#ghostCar").style.display = g ? "" : "none";
      if (g) $("#ghostCar").setAttribute("transform", `translate(${pt(g.x * s, g.y * fy)})`);
      $("#scrubTime").textContent =
        left(game, rec.frames[n][0]) +
        (g
          ? ` · ${short(i)} has ${me.load} · G ${g.done ? `waiting ${secs(g.waited)}` : `has ${whole(g.load)}`}`
          : " · Auto");
      const line = (p, c, dash) =>
        `<path d="M${pt(me.x, me.y)}L${pt(p.x * s, p.y * fy)}" stroke="${c}" stroke-width="3" stroke-dasharray="${dash}"/>`;
      $("#lines").innerHTML =
        fix?.to && Math.abs(n - fix.n) < 15
          ? line(fix.from, you, "") + line(fix.to, ghostInk, "6 4")
          : "";
    };
    const roll = (on) => {
      clearInterval(timer);
      timer = on
        ? setInterval(() => {
            if (+slider.value >= +slider.max) return roll(false);
            slider.value = +slider.value + 1;
            seek();
          }, 1000 * frameTime)
        : null;
      $("#roll").textContent = on ? "Pause" : "Play";
    };
    slider.oninput = () => {
      roll(false);
      seek();
    };
    $("#roll").onclick = () => roll(!timer);
    for (const el of $$("[data-fix]"))
      el.onclick = () => {
        fix = fixes[+el.dataset.fix].at[+el.dataset.at];
        slider.value = fix.n;
        roll(false);
        seek();
        $(".routes").scrollIntoView({ block: "center" });
      };
    fix = fixes[0]?.at[0];
    slider.value = fix?.n ?? from;
    seek();
    $("#drop").onclick = async () => {
      if (!confirm("Delete this match? This cannot be undone.")) return;
      try {
        await discard(rec.id);
        all = all.filter((r) => r !== rec);
        picked = null;
        draw();
      } catch (e) {
        toast(e.message);
      }
    };
  }

  function planPage(page, L, tracks, robot) {
    const { M, plan } = L,
      last = tracks[0],
      s = last.rec.robots[last.i].s;
    // The spots the ghost really used, most used first.
    const favourite = (mark, kind) => {
      const count = new Map(),
        trace = [];
      for (const t of tracks.slice(0, 6)) play(t, M, plan, mark, trace);
      trace.forEach((g, n) => {
        if (g.kind !== kind || g.spot === trace[n - 1]?.spot) return;
        const name = spotName(game, g.spot, s);
        count.set(name, (count.get(name) || 0) + 1);
      });
      return [...count].sort((a, b) => b[1] - a[1])[0]?.[0] || "";
    };
    const route = (mark) => {
      const a = favourite(mark, "collect"),
        b = favourite(mark, "score");
      return a && b ? `Collect ${a}. Score ${b}.` : "Too few cycles to say.";
    };
    const n = (f) => Math.max(1, Math.round(f * M.cap)),
      names = {
        film: "As recorded",
        none: "Nobody defending you",
        full: "One defender on you all match",
      };
    page.innerHTML = `<h3>Match plan</h3>${L.better ? "" : "<p><b>No other plan reliably beat your habits yet,</b> so the ghost plays your way. More matches give it more to try.</p>"}<dl class="plan">
 <dt>Open field</dt><dd>${route("none")}</dd>
 <dt>Defended</dt><dd>${route("full")} ${plan.avoid > 0.5 ? `Go around a defender when the other way costs less than ${secs(plan.avoid)} more.` : "Keep your line. Going around costs more than the push."}</dd>
 <dt>Partners</dt><dd>${plan.share > 0.5 ? `Give a spot to a partner who is already there if another is within ${secs(plan.share)}.` : "Partners rarely cost you a spot."} Ask them to stay clear of your scoring spot ${favourite("none", "score") || "near the goal"}.</dd>
 ${M.cap > 1 ? `<dt>Load</dt><dd>Leave with about ${n(plan.fill)}, or ${n(plan.pressed)} when someone is defending you. You leave with ${n(M.habit.fill)}.</dd>` : ""}
 ${games[game].name === "REBUILT" ? `<dt>Hub off</dt><dd>Fill up, ferry that load from midfield to your zone, then fill up again. Go home with a full load just before the hub turns on.</dd>
 <dt>Defense</dt><dd>With your hub off, one robot should defend: the one with the smallest hopper. Load up first, then stand between a loaded opponent and its hub.</dd>` : ""}
 ${M.climb ? `<dt>Climb</dt><dd>${plan.climb ? `Be at the climb with ${whole(plan.climb)} s left. It takes about ${secs(M.climb.secs)} and earns ${M.climb.pts}.` : "Keep scoring. The climb earned less than the cycles it replaced."}</dd>` : ""}
 </dl>
 <h3>What it should be worth</h3>
 ${games[game].name === "REBUILT" ? `<p>The loads and sharing rules come from full-physics matches between AI alliances. Your spots, pace and shooting come from your films. Press <b>${testLabel}</b> to measure this plan against your habits with the current lineup.</p>` : `<table class="compare"><tr><th>Points for your robot</th><th>Your habits</th><th>Ghost plan</th><th>Gain</th></tr>${scenes.map((k) => `<tr><td>${names[k]}</td><td>${whole(L.scenes[k].you)}</td><td>${whole(L.scenes[k].ghost)}</td><td>${signed(L.scenes[k].ghost - L.scenes[k].you)}</td></tr>`).join("")}</table>
 <p class="note">Estimates from a fast model of your pace, spots and shooting. ${L.held ? `Averaged over all six stations of your ${L.held > 1 ? L.held + " newest matches" : "newest match"}, which it did not learn from.` : "Averaged over other stations in the same matches. Drive four or more for a fair test."} For your own driving the model was off by ${L.error.toFixed(1)} points per match.${Math.abs(L.scenes.film.ghost - L.scenes.film.you) < L.error ? " <b>The gain is smaller than that error, so treat it as unproven.</b>" : ""}</p>`}
 <div class="row"><button id="watchGhost" class="primary">Watch the ghost drive ${short(last.i)}</button><button id="prove">${testLabel}</button></div>
 <output id="proof" role="status"></output>
 <p class="note">The test plays the current lineup twice with each plan, on the same seeds. AI drives your seat both times. It can take several minutes.</p>`;
    $("#watchGhost").onclick = () => {
      stop();
      modal.close();
      app.watch(last.i, robot, { M, plan });
    };
    const known = Object.hasOwn(library, robot) && library[robot].game === game;
    if (!app.canPilot || !known) {
      $("#watchGhost").disabled = $("#prove").disabled = true;
      $("#proof").textContent = known
        ? "The ghost can run beside you in this game, but it cannot drive a robot here yet."
        : "This robot is not in your library, so the ghost cannot drive it.";
    }
    $("#prove").onclick = () => prove(last.i, robot, L);
  }

  function prove(seat, robot, { M, plan }) {
    const out = $("#proof"),
      done = [];
    $("#prove").disabled = true;
    out.textContent = "Preparing matches…";
    const jobs = [0, 1].flatMap((k) =>
      [M.habit, plan].map((p, ghost) => ({ seed: app.seed + k, ghost, p })),
    );
    const progress = jobs.map(() => 0);
    const next = () => {
      const k = jobs.findIndex((j) => !j.started);
      if (k < 0) return;
      const job = jobs[k];
      job.started = true;
      const w = new Worker("series.js", { type: "module" });
      workers.push(w);
      w.onerror = () => {
        stop();
        if (!out.isConnected) return;
        out.textContent = "The test stopped early. Try again.";
        $("#prove").disabled = false;
      };
      w.onmessage = ({ data }) => {
        if (!out.isConnected) return stop();
        if (data.ready) {
          w.postMessage({
            game,
            physics: !sim.animated,
            hopperFirst: sim.bots.some((b) => b.hopper?.hopperFirst),
            selection: app.selection,
            models: library,
            custom: app.custom,
            count: 1,
            seed: job.seed,
            slots: app.slots.map((v, i) =>
              i === seat ? { ...v, id: robot, coach: { M, plan: job.p } } : v,
            ),
          });
          return;
        }
        if (data.fraction != null) {
          progress[k] = data.fraction;
          out.textContent = `Playing ${jobs.length} matches… ${Math.floor(100 * mean(progress))}%`;
          return;
        }
        w.terminate();
        progress[k] = 1;
        done.push({ ...job, pts: data.rows[seat][0], margin: (data.red - data.blue) * (seat < 3 ? 1 : -1) });
        if (done.length < jobs.length) return next();
        const of = (g, key) => mean(done.filter((d) => d.ghost === g).map((d) => d[key]));
        out.textContent = `Your habits scored ${whole(of(0, "pts"))} points and the ghost plan scored ${whole(of(1, "pts"))}. Alliance margin went from ${signed(of(0, "margin"))} to ${signed(of(1, "margin"))}. Two matches each is a small sample.`;
        $("#prove").disabled = false;
      };
    };
    // Leave cores for the page while comparison matches run.
    for (let k = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 2)); k--; ) next();
  }

  function driversPage() {
    const page = $("#coachPage"),
      by = new Map();
    for (const r of played().filter((r) => r.seat >= 0).reverse())
      by.set(r.driver, [...(by.get(r.driver) || []), stats(r)]);
    const frs = all.filter((r) => r.source === "frsim");
    const col = (list, k) => mean(list.map((x) => x[k]).filter(Boolean));
    page.innerHTML = `<h3>${esc(games[game].name)} drivers</h3>
 ${by.size ? `<table><tr><th>Driver</th><th>Matches</th><th>Won</th><th>Points</th><th>Per min</th><th>Open cycle</th><th>Defended</th><th>Shots</th><th>Still</th><th>Points by match</th></tr>${[...by].map(([name, list]) => `<tr><td>${esc(name)}</td><td>${list.length}</td><td>${list.filter((s) => s.won > 0).length}</td><td>${whole(mean(list.map((s) => s.points + s.end)))}</td><td>${mean(list.map((s) => s.perMinute)).toFixed(1)}</td><td>${secs(col(list, "open"))}</td><td>${col(list, "marked") ? secs(col(list, "marked")) : "—"}</td><td>${whole(100 * col(list, "accuracy"))}%</td><td>${secs(mean(list.map((s) => s.idle)))}</td><td>${trend(list.slice(-12).map((s) => s.points + s.end))}</td></tr>`).join("")}</table>` : "<p>No driven matches yet.</p>"}
 <h3>FRSim results</h3>
 <p>FRSim’s terms do not allow tools to collect its data, so type in your own results. They show up here but do not teach the ghost.</p>
 <form id="frs" class="row"><label>Game<select id="frsGame"><option>REBUILT</option><option>REEFSCAPE</option><option>CRESCENDO</option></select></label><label>Us<input id="frsUs" type="number" min="0" max="5000" required></label><label>Them<input id="frsThem" type="number" min="0" max="5000" required></label><label>My cycles<input id="frsCycles" type="number" min="0" max="500" required></label><label>Defended<select id="frsDef"><option value="">No</option><option value="1">Yes</option></select></label><button>Add</button></form>
 ${frs.length ? `<table><tr><th>Date</th><th>Driver</th><th>Game</th><th>Score</th><th>Cycles</th><th>Defended</th><th></th></tr>${frs.map((r) => `<tr><td>${esc(new Date(r.at).toLocaleDateString())}</td><td>${esc(r.driver)}</td><td>${esc(r.game)}</td><td>${r.us}–${r.them}</td><td>${r.cycles}</td><td>${r.defended ? "Yes" : "No"}</td><td><button data-drop="${esc(r.id)}" aria-label="Delete this FRSim result">Delete</button></td></tr>`).join("")}</table>` : ""}
 <h3>Share matches</h3>
 <p>Matches stay in this browser. Export them to combine drivers from several computers.</p>
 <div class="row"><button id="exportFilms" ${all.length ? "" : "disabled"}>Export ${all.length} saved</button><button id="importFilms">Import</button><input id="filmFile" type="file" accept=".json" hidden></div>`;
    const save = async (list) => {
      try {
        for (const r of list) await keep(r);
        all = await films();
        draw();
        return true;
      } catch (e) {
        toast(e.message);
      }
    };
    $("#frs").onsubmit = (e) => {
      e.preventDefault();
      try {
        save([
          check({
            v: 1,
            id: crypto.randomUUID(),
            at: Date.now(),
            source: "frsim",
            driver: driverName.get(),
            game: $("#frsGame").value,
            us: +$("#frsUs").value,
            them: +$("#frsThem").value,
            cycles: +$("#frsCycles").value,
            defended: !!$("#frsDef").value,
          }),
        ]);
      } catch (e) {
        toast(e.message);
      }
    };
    for (const el of $$("[data-drop]"))
      el.onclick = async () => {
        try {
          await discard(el.dataset.drop);
          all = all.filter((r) => r.id !== el.dataset.drop);
          draw();
        } catch (e) {
          toast(e.message);
        }
      };
    $("#exportFilms").onclick = () => {
      const a = document.createElement("a");
      a.download = "BEAN-matches.json";
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(all)], { type: "application/json" }),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    $("#importFilms").onclick = () => $("#filmFile").click();
    $("#filmFile").onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const list = JSON.parse(await file.text());
        if (!Array.isArray(list)) throw Error("This is not a BEAN match file.");
        const good = list.map(check);
        if (await save(good)) toast(good.length + " matches imported");
      } catch (e) {
        toast(e instanceof SyntaxError ? "This is not a BEAN match file." : e.message);
      }
    };
  }
  draw();
}
