// WCP Hero Heist. Hypotheses are distinct from manual rules.
const Heist = (() => {
  const rules =
    "https://docs.google.com/document/d/1nNpAchUD-hpe1uz8j9genUILXjWeNt5UqWTSC6C7gyg/edit?tab=t.0";
  const field =
    "https://cad.onshape.com/documents/72ab84c17eaad5eb0db7fb43/w/b0a20be2e499269ecbe62338/e/ea33118b43086c8deb622d02";
  const roles = ["Gadgeteer", "Mystic", "Commander"];
  const sets = [["BBBP", "BBPB", "BPBB", "PBBB"], ["BBB"], ["P"]],
    loads = ["BBBP", "BBBBBB", "PPP"];
  const hold = (x) => (x === 4 ? 25 : x >= 2 ? 10 : 0);
  const ownership = (x) => Math.sign(x) * hold(Math.abs(x)) || 0;
  function legal(i, s, auto = false) {
    if (
      !Number.isInteger(i) ||
      !roles[i] ||
      typeof s !== "string" ||
      !/^[PB]*$/.test(s)
    )
      return false;
    const p = s.split("P").length - 1,
      b = s.length - p;
    if (auto && (b > 3 || p > 1)) return false;
    return [
      b && p ? b <= 3 && p === 1 : b <= 4 && p <= 2,
      p === 0 && b <= 6,
      b === 0 && p <= 3,
    ][i];
  }
  function fresh(n = 6) {
    return {
      level: Array(n).fill(0),
      earned: [0, 0],
      bonus: [0, 0],
      partial: [new Set(), new Set()],
      full: [new Set(), new Set()],
      awarded: new Set(),
    };
  }
  function total(m, i) {
    return (
      m.earned[i] +
      m.bonus[i] +
      m.level.reduce((s, x) => s + hold(i ? -x : x), 0)
    );
  }
  function play(m, i, d, p, auto = false) {
    if (
      ![0, 1].includes(i) ||
      !Number.isInteger(d) ||
      d < 0 ||
      d >= m.level.length ||
      !["P", "B"].includes(p)
    )
      throw Error("Invalid delivery");
    const sign = i ? -1 : 1,
      x = m.level[d] * sign;
    if (p === "P" && x === -1)
      throw Error(
        "Opposing one-light panel is ambiguous. Choose another district.",
      );
    const bank = p === "P" || x <= -2 ? 0 : (x >= 2 ? 3 : 1) * (auto ? 2 : 1);
    m.earned[i] += bank;
    const y =
      p === "B" ? (x >= 2 ? x : x + 1) : x <= -2 ? 0 : Math.min(4, x + 2);
    m.level[d] = sign * y || 0;
    if (y >= 2 && y < 4) m.partial[i].add(d);
    // A bubble can knock a full district back into the other side's partial history.
    if (y === -3 || y === -2) m.partial[1 - i].add(d);
    if (y === 4) {
      m.full[i].add(d);
      if (auto && !m.awarded.has(d)) {
        m.awarded.add(d);
        m.bonus[i] += 10;
      }
    }
    return { from: x, to: y, bank, swing: ownership(y) - ownership(x) };
  }
  function ordered(order, auto = true) {
    const m = fresh(1);
    const events = [...order].map((p) => ({
      ...play(m, 0, 0, p, auto),
      p,
      score: total(m, 0),
      bonus: m.bonus[0],
    }));
    return {
      events,
      score: total(m, 0),
      bank: m.earned[0] + m.bonus[0],
      held: hold(m.level[0]),
    };
  }
  // A single docking per trip. Pick one legal district by immediate differential. No free retargeting.
  function seek(m, i, s) {
    let best = -Infinity,
      choice = null;
    for (let d = 0; d < m.level.length; d++) {
      const x = m.level[d] * (i ? -1 : 1);
      let y = x,
        gain = 0,
        valid = true;
      for (const p of s) {
        if (p === "P") {
          if (y === -1) {
            valid = false;
            break;
          }
          y = y <= -2 ? 0 : Math.min(4, y + 2);
        } else {
          gain += y >= 2 ? 3 : y <= -2 ? 0 : 1;
          if (y < 2) y++;
        }
      }
      const net = gain + ownership(y) - ownership(x);
      if (valid && net > best) {
        best = net;
        choice = d;
      }
    }
    return choice;
  }
  const base = {
    g: 12,
    m: 12,
    c: 12,
    bubble: 90,
    panel: 90,
    wait: 4,
    delay: 0,
    counter: 0,
    order: 0,
    opponent: 1,
    climb: 0,
  };
  let opts = { ...base },
    pane = "squad";
  // Public calls and restored parameters go through a boundary check. A zero loop
  // can otherwise keep adding events before the simulation clock has advanced.
  function verify(q, seed) {
    if (
      !q ||
      ![q.g, q.m, q.c].every((x) => Number.isFinite(x) && x >= 9 && x <= 60) ||
      ![q.bubble, q.panel].every(
        (x) => Number.isFinite(x) && x >= 0 && x <= 100,
      ) ||
      ![q.delay, q.wait].every(
        (x) => Number.isFinite(x) && x >= 0 && x <= 135,
      ) ||
      ![1, 2].includes(q.opponent) ||
      ![0, 1, 2, 3].includes(q.order) ||
      ![true, false, 0, 1].includes(q.counter) ||
      !Number.isFinite(q.climb) ||
      !Number.isInteger(seed) ||
      seed < 0 ||
      seed > 0xffffffff
    )
      throw RangeError("Invalid 1v1 parameters or seed.");
  }
  function run(q, seed = 0) {
    verify(q, seed);
    return simulate(q, seed, true);
  }
  function simulate(q, seed, record) {
    const m = fresh(),
      held = [0, 0],
      events = [],
      robots = [0, q.opponent],
      scores = [0, 0],
      completed = [0, 0],
      stalled = [0, 0],
      log = [];
    const rand = (side, index, k) => {
      let n =
        Math.imul(seed + 1, 0x9e3779b1) ^
        Math.imul(side + 9, 0x85ebca6b) ^
        Math.imul(index + 9, 0xc2b2ae35) ^
        Math.imul(k + 1, 0x27d4eb2d);
      n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
      n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
      return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    };
    const available = robots.map(() => ({
      B: Array(15).fill(-15),
      P: Array(7).fill(-15),
    }));
    const freq = [q.g, q.m, q.c];
    function spread(s, k) {
      if (!k) return 0;
      return s[k] === "P"
        ? s[k - 1] === "P"
          ? 0.8
          : 2.3
        : s[k - 1] === "P"
          ? 1.6
          : 0.4;
    }
    const span = (s) => [...s].reduce((n, _, k) => n + spread(s, k), 0);
    const timing = (s) => span(s) + 0.9;

    function reserve(i, s, start) {
      const a = available[i];
      s = s.replace("P".repeat(held[i]), "");
      for (const p of ["B", "P"]) {
        const count = [...s].filter((x) => x === p).length;
        if (count > a[p].length) return false;
        if (count && a[p][count - 1] > start) return false;
      }
      for (const p of s) a[p].shift();
      held[i] = 0;
      return true;
    }
    for (let i = 0; i < 2; i++) {
      const role = robots[i],
        auto = sets[role][role ? 0 : q.order];
      reserve(i, auto, -15);
      events.push(
        { t: -Math.max(5, timing(auto)), i, s: auto, n: 0, auto: true },
        { t: 0, i, s: loads[role].replace(/^BBBP$/, auto), n: 1 },
      );
    }
    const push = (o, t) => events.push({ ...o, t });
    while (events.length) {
      events.sort(
        (a, b) => a.t - b.t || ((a.i + seed) % 2) - ((b.i + seed) % 2),
      );
      const e = events.shift(),
        { t, i, s, n, auto } = e;
      if (t > 100 + 1e-6) break;
      if (!auto && e.k === undefined) {
        if (n === 1 && t === 0 && held[i]) {
          push(e, 0.8);
          continue;
        }
        const cycle =
          freq[robots[i]] + q.delay + (i === 0 && q.order === 1 ? 1.6 : 0);
        const back = 1.7;
        if (t + cycle - back - span(s) > 100 + 1e-6) continue;
        if (!reserve(i, s, t)) {
          stalled[i] += 0.25;
          push(e, t + 0.25);
          continue;
        }
        push({ ...e, k: 0 }, t + cycle - back - span(s));
        continue;
      }
      const k = e.k || 0,
        p = s[k];
      const focus =
        i && q.counter && p === "B"
          ? m.level.findIndex((x) => x === 2 || x === 4)
          : -1;
      if (focus >= 0 && focus !== e.d && !e.changed && k) {
        push({ ...e, d: focus, changed: true }, t + 0.65);
        continue;
      }
      const d = k ? e.d : focus >= 0 ? focus : auto ? i : seek(m, i, s),
        legalTarget =
          d !== null && !(p === "P" && m.level[d] * (i ? -1 : 1) === -1);
      const hit =
        legalTarget && rand(i, n, k) * 100 < (p === "B" ? q.bubble : q.panel);
      if (hit) {
        play(m, i, d, p, !!auto);
        available[i][p].push(t + q.wait);
        available[i][p].sort((a, b) => a - b);
        scores[i]++;
      }
      // A missed bubble stays on the field. A failed panel remains on board against the next possession cap.
      if (p === "P" && !hit) held[i]++;
      if (k < s.length - 1 && t + spread(s, k + 1) <= 100 + 1e-6)
        push({ ...e, k: k + 1, d, changed: false }, t + spread(s, k + 1));
      else {
        if (!auto && k === s.length - 1) completed[i]++;
        if (record)
          log.push({
            t,
            side: i,
            d,
            s: s.slice(0, k + 1),
            a: total(m, 0),
            b: total(m, 1),
            level: m.level.slice(),
          });
        if (!auto && k === s.length - 1)
          push({ i, s, n: n + 1 }, t + 1.7 + (held[i] ? 0.8 : 0));
      }
    }
    const points = [total(m, 0), total(m, 1)];
    return {
      m,
      log,
      scores,
      points,
      completed,
      stalled,
      diff: points[0] - points[1] + q.climb,
    };
  }
  function sample(q, N = 256) {
    verify(q, 0);
    if (!Number.isInteger(N) || N < 1 || N > 100000)
      throw RangeError("Choose 1–100000 trials.");
    const margins = [],
      points = [0, 0],
      tours = [0, 0],
      wait = [0, 0];
    let one,
      delta = 0,
      wins = 0,
      ties = 0;
    for (let seed = 0; seed < N; seed++) {
      const r = simulate(q, seed, seed === 0);
      if (!seed) one = r;
      for (let i = 0; i < 2; i++) {
        points[i] += r.points[i];
        tours[i] += r.completed[i];
        wait[i] += r.stalled[i];
      }
      margins.push(r.diff);
      delta += r.diff;
      wins += +(r.diff > 0);
      ties += +(r.diff === 0);
    }
    margins.sort((a, b) => a - b);
    const mean = (x) => x / N;
    return {
      delta: mean(delta),
      lo: margins[Math.floor(0.1 * N)],
      hi: margins[Math.floor(0.9 * N)],
      points: points.map(mean),
      tours: tours.map(mean),
      wait: wait.map(mean),
      one,
      win: mean(wins),
      tie: mean(ties),
    };
  }
  const money = (v) => (v > 0 ? "+" : "") + v.toFixed(1);
  function buttons(labels, action, sel) {
    return labels
      .map(
        (x, i) =>
          `<button type="button" aria-pressed="${sel === i}" onclick="Heist.${action}(${i})">${x}</button>`,
      )
      .join("");
  }
  function stat(v, s) {
    return "<div><strong>" + v + "</strong><span>" + s + "</span></div>";
  }
  function lab() {
    const slider = (k, title, min, max, step, u) =>
      `<label><span>${title}<output id="o-${k}">${opts[k]}${u}</output></span><input type="range" min="${min}" max="${max}" step="${step}" value="${opts[k]}" oninput="Heist.change('${k}',+this.value,'${u}')"></label>`;
    const opp = opts.opponent;
    return `<div class="hh-grid hh-lab"><section class="panel"><div class="hh-head"><h2>Match assumptions</h2><button class="text-link" onclick="Heist.reset()">Reset</button></div>
 <div class="hh-strip">${buttons(["Mystic", "Commander"], "rival", opp - 1)}</div>
 ${slider("g", "Gadgeteer loop", 10, 20, 0.1, " s")}${slider(opp === 1 ? "m" : "c", roles[opp] + " loop", 10, 20, 0.1, " s")}${slider("bubble", "Bubble accuracy", 50, 100, 1, "%")}${slider("panel", "Panel capture", 50, 100, 1, "%")}${slider("delay", "Traffic per loop", 0, 5, 0.25, " s")}${slider("wait", "Piece return delay", 0, 25, 0.5, " s")}${slider("climb", "BEAN endgame advantage", -45, 0, 15, " pts")}
 ${opp === 1 ? '<label class="hh-check"><input type="checkbox" onchange="Heist.change(\'counter\',+this.checked)" ' + (opts.counter ? "checked" : "") + "> Mystic retargets vulnerable districts</label>" : ""}
 <h3>Gadgeteer delivery order</h3><div class="hh-strip">${buttons(sets[0], "order", opts.order)}</div><p>B = bubble &nbsp; P = panel. BBPB costs an extra 1.6 s to return to a firing pose. Other cycle times are inputs.</p>
 </section><div id="hh-out"></div></div>`;
  }
  function results() {
    const r = sample(opts),
      s = sets[0][opts.order],
      op = roles[opts.opponent],
      a = ordered(s),
      b = ordered(s, false);
    const rows = [...new Set([10, 11, 12, 12.5, 13, 14, 15, 16, opts.g])].sort(
      (a, b) => a - b,
    );
    scheduleSweep(rows, r);
    return `<section class="panel"><div class="eyebrow">Gadgeteer vs ${op} · 256 paired trials</div>
 <div class="hh-stats">${stat(money(r.delta), "mean differential")}${stat(r.lo + " to " + r.hi, "10th–90th percentile")}${stat(r.tours.map((n) => n.toFixed(1)).join(" / "), "loads · BEAN / rival")}</div>
 <p>Scoring averages ${r.points.map((n) => n.toFixed(1)).join(" / ")} before endgame. Apply ${opts.climb} points for the selected endgame difference. Station waits average ${r.wait.map((n) => n.toFixed(1)).join(" / ")} s.</p>
 <p>BEAN finished ahead in <b>${(100 * r.win).toFixed(1)}%</b> of trials and tied in ${(100 * r.tie).toFixed(1)}%. Ties and wins include the selected endgame difference.</p>
 <h3>What changes if we reverse the order?</h3>
 <div id="hh-orders" aria-live="polite">Testing all four sequences…</div>
 <p>The same pieces can generate different scores. Compare the first clean district to the full match with targeting, misses and finite returns.</p>
 <h3>How much is a faster loop worth?</h3>
 <div id="hh-sweep" aria-live="polite">Sweeping loop times…</div>
 <p>Mean margin at each loop time, 256 paired trials per row. Select a row to run it. An opponent scoring last can reverse a lead.</p>
 <details><summary>Replay one trial</summary><div class="hh-scroll"><table><thead><tr><th>Time</th><th>Team</th><th>Attempt</th><th>Score</th><th>Districts ±</th></tr></thead><tbody>${r.one.log.map((l) => `<tr><td>${l.t < 0 ? "Auto" : l.t.toFixed(1)}</td><td>${l.side ? op : "BEAN"}</td><td>${l.s}</td><td>${l.a} / ${l.b}</td><td>${l.level.join(" ")}</td></tr>`).join("")}</tbody></table></div><p>After each scoring visit. Positive lights favor BEAN. Endgame is excluded. A partial load counts only the attempts before cutoff.</p></details>
 </section><section class="panel"><h2>Clean district scoring</h2>
 <div class="hh-stats">${stat(a.score, "auto · " + s)}${stat(b.score, "teleop · " + s)}${stat(a.bank, "auto banked")}</div>
 <p>Clean opening into an empty district. Auto totals after each piece are ${a.events.map((x) => x.p + " " + x.score).join(" → ")}. The last ${a.held} ownership points can disappear.</p></section>
 <details class="panel"><summary>Model assumptions &amp; limits</summary>
 <p>Six Downtown districts, two independent squads with one active robot each, separate auto targets by default, 100 s scoring and 20 s reserved. Each side begins with seven panels and fifteen bubbles in distribution before preloads. No field pickup, allies, fouls, ranking-point prediction, physical contact or driver model. Auto assumes a reachable scoring pose.</p>
 <p>Each load targets the district with the best immediate differential given perfect execution, ties by index. A fresh draw decides each delivery. Bubble spacing 0.4 s, successive panels 0.8 s, last bubble to panel 2.3 s and panel to bubble 1.6 s. Opponent retargeting costs 0.65 s per intra-burst change. A 1.7 s return is part of each entered loop, so a final score can count before the return. Assume first docking available at teleop start.</p>
 <p>Scored pieces recirculate after the selected delay. Missed bubbles stay on the field. A failed panel remains on board with 0.8 s recovery cost. No credit for a panel against one opposing light because that transition is ambiguous. Pairs reuse deterministic draws by side, trip and piece. These are sensitivity cases, not win probabilities.</p>
 </details>`;
  }
  // Yield between paired samples so a later slider change can cancel the sweep.
  let frame, sweepFrame;
  function scheduleSweep(times, baseRun) {
    cancelAnimationFrame(sweepFrame);
    const v = { ...opts },
      orders = [],
      loops = [];
    function step() {
      const seq = $("#hh-orders"),
        bars = $("#hh-sweep");
      if (!seq || !bars) return;
      if (orders.length < 4) {
        const order = orders.length;
        orders.push(order === v.order ? baseRun : sample({ ...v, order }));
        if (orders.length === 4) {
          seq.innerHTML =
            '<div class="hh-scroll"><table><thead><tr><th>Sequence</th><th>Clean auto</th><th>Mean margin</th><th>Ahead</th></tr></thead><tbody>' +
            orders
              .map(
                (r, i) =>
                  '<tr><th scope="row"><button class="text-link" aria-pressed="' +
                  (v.order === i) +
                  '" onclick="Heist.order(' +
                  i +
                  ')">' +
                  sets[0][i] +
                  (v.order === i ? ' <i class="ic ic-check" role="img" aria-label="Selected"></i>' : "") +
                  "</button></th><td>" +
                  ordered(sets[0][i]).score +
                  "</td><td>" +
                  money(r.delta) +
                  "</td><td>" +
                  (100 * r.win).toFixed(1) +
                  "%</td></tr>",
              )
              .join("") +
            "</tbody></table></div>";
        }
      } else {
        const g = times[loops.length];
        loops.push([g, g === v.g ? baseRun.delta : sample({ ...v, g }).delta]);
        if (loops.length === times.length) {
          const max = Math.max(1, ...loops.map((x) => Math.abs(x[1])));
          bars.innerHTML =
            '<div class="hh-bars">' +
            loops
              .map(
                ([t, n]) =>
                  '<button aria-pressed="' +
                  (v.g === t) +
                  '" onclick="Heist.cycle(' +
                  t +
                  ')"><span>' +
                  t.toFixed(1) +
                  ' s</span><span class="hh-track"><i style="width:' +
                  (Math.abs(n) / max) * 49 +
                  "%;" +
                  (n < 0 ? "right:50%;background:#bc5d4a" : "left:50%") +
                  '"></i></span><b>' +
                  money(n) +
                  "</b></button>",
              )
              .join("") +
            "</div>";
          return;
        }
      }
      sweepFrame = requestAnimationFrame(step);
    }
    sweepFrame = requestAnimationFrame(step);
  }
  function change(k, v, u) {
    opts[k] = v;
    if (u) $("#o-" + k).textContent = v + u;
    cancelAnimationFrame(frame);
    cancelAnimationFrame(sweepFrame);
    frame = requestAnimationFrame(() => {
      const el = $("#hh-out");
      if (el) el.innerHTML = results();
    });
  }
  const panes = ["3v3 captaincy", "1v1 check"];
  function page(i) {
    pane = i === 1 ? "lab" : "squad";
    paint();
  }
  function open(i = 0) {
    pane = i === 1 ? "lab" : "squad";
    tab("heist");
  }
  function leave() {
    cancelAnimationFrame(frame);
    cancelAnimationFrame(sweepFrame);
  }
  function paint() {
    leave();
    const i = pane === "lab" ? 1 : 0;
    $("#hh-nav").innerHTML = buttons(panes, "page", i);
    $("#hh-body").innerHTML = i ? lab() : Squad.panel();
    if (i) $("#hh-out").innerHTML = results();
    else Squad.refresh();
  }
  function render() {
    $("#view").innerHTML =
      heading(
        "Hero Heist",
        "WCP CADathon 2025 · Match simulator",
        `<div class="actions"><button class="btn primary" onclick="tab('lowline')">Lowline shot lab</button><button class="btn" onclick="tab('architecture')">Compare layouts</button><a href="${rules}" class="btn" target="_blank" rel="noopener">Game manual<i class="ic ic-out" aria-hidden="true"></i></a><a href="${field}" class="btn" target="_blank" rel="noopener">Field CAD<i class="ic ic-out" aria-hidden="true"></i></a></div>`,
      ) +
      '<div class="hh"><div class="hh-head"><div id="hh-nav" class="hh-strip"></div><span class="hh-status">Simulation · assumed inputs</span></div><div id="hh-body"></div></div>';
    paint();
  }
  return {
    open,
    squadPane: () => {
      pane = "squad";
    },
    leave,
    render,
    play,
    legal,
    ordered,
    run,
    sample,
    base,
    fresh,
    total,
    page,
    change,
    rules,
    field,
    reset: () => {
      opts = { ...base };
      paint();
    },
    order: (i) => {
      opts.order = i;
      paint();
    },
    cycle: (g) => {
      opts.g = g;
      paint();
    },
    rival: (i) => {
      opts.opponent = i + 1;
      opts.counter = 0;
      paint();
    },
  };
})();
