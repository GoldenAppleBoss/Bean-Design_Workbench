import { library, games } from "./engine.mjs";
import { mean, physical, season, norms, bonuses } from "./season.mjs";
if (typeof document === "undefined") {
  self.onmessage = async ({ data: f }) => {
    try {
      postMessage({ sides: physical(f) });
    } catch (e) {
      postMessage({ error: e.message });
    }
  };
} else init();
function init() {
  // The embedded schedule follows the workbench, even while a job is running.
  try {
    const root = parent.document.documentElement;
    const matchTheme = () => {
      document.documentElement.dataset.theme =
        root.dataset.theme || localStorage.getItem("bean.theme.v2") || "dark";
    };
    matchTheme();
    if (parent !== window)
      new MutationObserver(matchTheme).observe(root, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
  } catch {
    document.documentElement.dataset.theme = "dark";
  }
  const $ = (s) => document.getElementById(s),
    ids = ["game", "design", "first", "second", "seed", "rounds", "skill"];
  const text = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  const n = (x) => Number(x).toFixed(1),
    pct = (x) => Math.round(x * 100) + "%";
  const options = (rows) =>
    rows
      .map(([id, name]) => `<option value="${id}">${text(name)}</option>`)
      .join("");
  const designs = (game) =>
    Object.values(library)
      .filter((m) => m.game === game)
      .map((m) => [m.id, m.name]);
  const fields = () =>
    Object.fromEntries(
      ids.map((k) => [
        k,
        k === "game" || k === "design" ? $(k).value : +$(k).value,
      ]),
    );
  const save = (k, v) => {
    try {
      localStorage.setItem("bean.season." + k, JSON.stringify(v));
    } catch {
      $("notice").textContent =
        "Browser storage is full. Export before leaving.";
    }
  };
  const read = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem("bean.season." + k)) ?? d;
    } catch {
      return d;
    }
  };
  const cities = {
    gagai: "Gainesville",
    gagwi: "Gwinnett",
    gasta: "Statesboro",
    gadal: "Dalton",
    gaalb: "Albany",
    gacol: "Columbus",
    gacmp: "District Championship",
  };
  function calibration() {
    if (!["reef", "rebuilt"].includes(config.game)) return "";
    const fmt = (a, b, d = 1) =>
      a.toFixed(d) + " / <b>" + b.toFixed(d) + "</b>";
    const p90 = (a) => a.sort((a, b) => a - b)[Math.floor(0.9 * a.length)];
    const rows = norms(config.game).map(({ event, quals }, i) => {
      const matches = state.events[i].matches.filter((f) => !f.pair);
      const sides = matches.flatMap((f) => f.sides);
      const ref = quals.filter((q) => q[2] != null);
      const share = (k) =>
        fmt(
          mean(quals.map((q) => +!!(q[5] & (1 << k)))) * 100,
          mean(sides.map((a) => +a.tasks[k])) * 100,
        ) + "%";
      return row(
        [
          '<a target="_blank" rel="noopener" href="https://www.thebluealliance.com/event/' +
            event +
            '">' +
            event +
            "</a>",
          quals.length / 2 + " / <b>" + matches.length + "</b>",
          fmt(mean(quals.map((q) => q[1])), mean(sides.map((a) => a.score))),
          fmt(p90(quals.map((q) => q[1])), p90(sides.map((a) => a.score))),
          fmt(mean(ref.map((q) => q[2])), mean(sides.map((a) => a.auto))),
          fmt(
            mean(
              quals.map(
                (q) => q[6] + [1, 2, 4].filter((bit) => bit & q[5]).length,
              ),
            ),
            mean(sides.map((a) => a.rp)),
            2,
          ),
          ...[0, 1, 2].map(share),
        ],
        i === week - 1 ? "focus" : "",
      );
    });
    return panel(
      "Qualification results · Historical / Simulated",
      "<p>Each cell shows the published result followed by <b>this schedule</b>. Select an event to check its scores on The Blue Alliance. The last three columns show the share of alliances earning each bonus.</p>" +
        table(
          "Event|Matches|Mean score|90th pct.|Auto|RP avg|" +
            bonuses[config.game].join("|"),
          rows,
        ) +
        "<p>These are alliance averages, including projected and completed physics matches. The baseline uses completed PCH qualifications, with playoffs modeled separately. Missing scoring breakdowns are excluded from the auto mean. The historical column includes the original team 1833. In REBUILT, substituting a different robot can change the event average.</p>",
    );
  }
  const tabs = [
    "Overview",
    "Rankings",
    "Matches",
    "Alliances",
    "Playoffs",
    "District",
    "Compare",
    "Calibration",
  ];
  let config,
    cache,
    state,
    week,
    tab = "Overview",
    focus = 1833,
    filter = "all",
    compare,
    busy = false,
    worker,
    queue,
    historyKey;
  const model = (id) => text(library[id].name);
  const name = (w) => cities[norms(config.game)[w - 1].event.slice(4)];
  const event = () => state.events[week - 1],
    team = (id) => state.teams.find((t) => t.num === id);
  const title = (w) => (w === 6 ? "PCH" : "Week " + w) + " · " + name(w);
  const num = (id) =>
    `<button class="link ${id === 1833 ? "bean" : ""}" data-team="${id}">${id === 1833 ? "1833" : id}</button>`;
  const row = (a, cls = "") =>
    `<tr class="${cls}">${a.map((v) => `<td>${v}</td>`).join("")}</tr>`;
  const table = (labels, rows) =>
    `<div class="scroll"><table><thead><tr>${labels
      .split("|")
      .map((h) => `<th>${h}</th>`)
      .join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
  const panel = (h, b) => `<div class="panel"><h2>${h}</h2>${b}</div>`;
  const metrics = (list) =>
    `<div class="metrics">${list.map(([k, v]) => `<div class="metric"><small>${k}</small><strong>${v}</strong></div>`).join("")}</div>`;
  const meter = (x) =>
    `<span class="track"><i style="width:${pct(x)}"></i></span>${pct(x)}`;
  const record = (r) => [r.won, r.lost, r.tied].join("–");
  const summary = (r) => [
    r.rank,
    num(r.n),
    r.avg.toFixed(2),
    record(r),
    n(r.epa),
  ];
  function leaderboard(e, limit) {
    return table(
      "Rank|Team|RP avg|W–L–T|Sim EPA" +
        (limit
          ? ""
          : "|Auto avg|End avg|" +
            bonuses[config.game].join("|") +
            "|Alliance|Pts"),
      e.ranks
        .filter((r) => !limit || r.rank <= 6 || r.n === 1833)
        .map((r) =>
          row(
            [
              ...summary(r),
              ...(limit
                ? []
                : [
                    n(r.auto / config.rounds),
                    n(r.end / config.rounds),
                    ...r.bonus,
                    r.alliance || "—",
                    r.dp,
                  ]),
            ],
            r.n === 1833 ? "focus" : "",
          ),
        ),
    );
  }
  function chart(t) {
    const series = t.profile.map((p) => p.epa),
      base = norms(config.game).map(
        (o) =>
          mean(o.sample.map((x) => x[0])) *
          (config.game === "beforecore"
            ? 0.45
            : config.game === "heist"
              ? 1.1
              : 1),
      );
    const top =
      Math.ceil(
        Math.max(...series, ...base, ...t.played.map((r) => r.epa)) / 10,
      ) * 10;
    const x = (i) => 38 + 78 * i,
      y = (v) => 156 - (v / top) * 135;
    const line = (a, color) =>
      `<polyline fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" points="${a.map((p, i) => x(i) + "," + y(p)).join(" ")}"/>`;
    return `<svg viewBox="0 0 458 194" role="img" aria-label="Weekly EPA forecast against the district mean and simulated results">
  ${[0, 0.5, 1].map((i) => `<path d="M38 ${y(i * top)}H448" stroke="var(--line)"/><text x="4" y="${4 + y(i * top)}" font-size="12" fill="var(--muted)">${i * top}</text>`).join("")}
  ${line(base, "var(--faint)")}${line(series, "var(--aqua)")}
  ${series.map((p, i) => `<text x="${x(i)}" y="180" font-size="12" fill="var(--muted)" text-anchor="middle">${i === 5 ? "DCMP" : "W" + (i + 1)}</text><circle cx="${x(i)}" cy="${y(p)}" r="4" fill="var(--aqua)"/>`).join("")}
  ${t.played.map((r) => `<circle cx="${x(r.w - 1)}" cy="${y(r.epa)}" r="5" fill="var(--blue)" stroke="white"><title>${n(r.epa)} pts</title></circle>`).join("")}</svg>
  <small>Green · output forecast &nbsp; Gray · field mean &nbsp; Blue · simulated contribution</small>`;
  }
  function matchList(list) {
    return table(
      "Match|Red alliance|Blue alliance|Red|Blue|RP|Source|Review",
      list.map((f) => {
        const side = (i) =>
          f.nums
            .slice(i, i + 3)
            .map(
              (n) =>
                num(n) +
                (f.surrogates.includes(n)
                  ? '<sup title="Surrogate · no ranking credit">S</sup>'
                  : ""),
            )
            .join(" ");
        const score = (i) =>
          `<span class="${i ? "blue" : "red"}">${f.win === i ? "<b>" : ""}${f.sides[i].score}${f.win === i ? "</b>" : ""}</span>`;
        return row(
          [
            `<button class="link" data-detail="${f.label}">${f.label}</button>` +
              (f.pair ? " · " + f.pair.join(" v ") : ""),
            side(0),
            side(3),
            score(0),
            score(1),
            f.pair ? "—" : f.sides.map((a) => a.rp).join(" / "),
            f.physics ? '<span class="tag">Physics</span>' : "Estimate",
            `<button class="link" data-watch="${f.label}">Watch</button> ${f.physics ? "" : '<button class="link" data-one="' + f.label + '">Run</button>'}`,
          ],
          f.nums.includes(1833) ? "focus" : "",
        );
      }),
    );
  }
  function designPanel(f) {
    const side = f.sides.find((a) => a.design);
    if (!side) return "";
    const d = side.design,
      m = library[config.design];
    return panel(
      "1833 · " + model(m.id) + " · projected fuel cycles",
      metrics([
        ["Capacity", m.cap],
        ["Peak BPS", m.rate],
        ["Attempted", d.attempts],
        ["Fuel scored", d.fuel],
        ["Tower", d.end],
        ["Contribution", d.points],
      ]) +
        table(
          "Window|Release at|Fuel sent|Scored",
          d.bursts.map((b) => row([b.phase, n(b.at) + " s", b.count, b.made])),
        ) +
        "<p>Times use elapsed match seconds. Each cycle includes travel, pickup, alignment and release. Run the match to replace this estimate with field physics.</p>",
    );
  }
  function detail(f) {
    const stats = f.sides.map((a, i) =>
      row([
        i ? "Blue" : "Red",
        a.score,
        a.foul || 0,
        a.auto,
        a.end,
        ...(config.game === "reef"
          ? [a.levels.join(" / "), a.processor]
          : config.game === "rebuilt"
            ? [a.fuel]
            : []),
        ...a.tasks.map((x) => (f.pair ? "—" : x ? '<i class="ic ic-check" role="img" aria-label="Earned"></i>' : "–")),
        f.pair ? "—" : a.rp,
      ]),
    );
    return (
      panel(
        title(week) +
          " · " +
          f.label +
          " / " +
          (f.physics ? "Playground result" : "Estimate"),
        matchList([f]) +
          table(
            "Alliance|Total|Fouls|Auto|End" +
              (config.game === "reef"
                ? "|L1 / L2 / L3 / L4|Processor"
                : config.game === "rebuilt"
                  ? "|Fuel"
                  : "") +
              "|" +
              bonuses[config.game].join("|") +
              "|RP",
            stats,
          ) +
          table(
            "Station|Team|Robot|Driver|Auto|Output",
            f.slots.map((s, i) =>
              row([
                (i < 3 ? "Red " : "Blue ") + ((i % 3) + 1),
                num(s.number),
                model(s.id),
                pct(s.driver.skill),
                pct(s.driver.auto) +
                  (s.driver.routine ? " · " + s.driver.routine : ""),
                f.sides[Math.floor(i / 3)].pts[i % 3],
              ]),
            ),
          ) +
          `<p>Seed ${f.seed} · Autonomous plans ${[f.selection]
            .flat()
            .map((x) => x + 1)
            .join(" / ")}</p>`,
      ) + designPanel(f)
    );
  }
  function profile(t) {
    return panel(
      t.name + " / " + t.num + " · " + model(t.id),
      table(
        "Visit|Rank|Record|RP avg|Sim EPA|Pick|District pts",
        t.played.map((r) =>
          row([
            `<button data-week="${r.w}" class="link">${title(r.w)}</button>`,
            r.rank,
            record(r),
            r.avg.toFixed(2),
            n(r.epa),
            r.alliance || "—",
            r.dp,
          ]),
        ),
      ) +
        table(
          "Week|Driver|Auto skill|Forecast|Auto pts|Endgame prior",
          t.profile.map((p, i) =>
            row(
              [
                i + 1,
                meter(p.skill),
                meter(p.auto),
                n(p.epa),
                n(p.opening),
                n(p.end),
              ],
              i === week - 1 ? "focus" : "",
            ),
          ),
        ),
    );
  }
  function compareView() {
    const other = { ...config, design: compare },
      b = season(other, read(JSON.stringify(other), {}));
    const line = (t, events) =>
      t.played.map((r) =>
        row([
          model(t.id),
          title(r.w),
          r.rank,
          record(r),
          n(r.epa),
          r.avg.toFixed(2),
          r.alliance || "—",
          r.dp,
          events[r.w - 1].matches.filter(
            (m) => !m.pair && m.nums.includes(1833) && m.physics,
          ).length +
            "/" +
            config.rounds,
        ]),
      );
    return panel(
      "Matched schedules",
      `<div class="actions"><b>${model(config.design)}</b> vs <select id="other" aria-label="Compare robot">${options(designs(config.game))}</select><button id="swap">Use second design</button></div><p>The seed, driver, attendance and qualification partners stay fixed. Each design earns its own draft and playoff path. Physics counts show how many BEAN qualifications have been run in Playground.</p>` +
        table("Design|Event|Rank|Record|Sim EPA|RP avg|Alliance|DP|Physics", [
          ...line(state.teams[0], state.events),
          ...line(b.teams[0], b.events),
        ]),
    );
  }
  function fieldInfo(e) {
    if (!["reef", "rebuilt"].includes(config.game)) return "";
    const ref = norms(config.game)[e.w - 1];
    const same =
      e.entrants.length === ref.numbers.length &&
      e.entrants.every((n) => ref.numbers.includes(n));
    const name = same
      ? "Historical PCH roster"
      : e.w === 6
        ? "Simulated championship qualifiers"
        : "PCH roster with adjusted visits";
    const m = library[config.design];
    const modelInfo =
      config.game === "rebuilt"
        ? "<b>1833 · " +
          model(m.id) +
          "</b> &nbsp; " +
          m.cap +
          " fuel · " +
          m.rate +
          " peak BPS · " +
          m.speed +
          " m/s &nbsp; · &nbsp; "
        : "";
    return (
      "<p>" +
      modelInfo +
      '<a target="_blank" rel="noopener" href="https://www.thebluealliance.com/event/' +
      ref.event +
      '">' +
      name +
      "</a> · Randomized schedule</p>"
    );
  }
  function show() {
    const e = event(),
      bean = state.teams[0],
      r = e.ranks.find((r) => r.n === 1833),
      done = e.matches.filter((m) => m.physics).length;
    $("weeks").innerHTML = state.events
      .map(
        ({ w, entrants }) =>
          `<button data-week="${w}" class="${week === w ? "on" : ""}"><small>${w < 6 ? "Week " + w : "DCMP"}</small>${name(w)}<span>${entrants.includes(1833) ? "BEAN plays" : "&nbsp;"}</span></button>`,
      )
      .join("");
    $("event").textContent = title(week);
    $("source").textContent =
      e.entrants.length +
      " teams · " +
      done +
      "/" +
      e.matches.length +
      " matches run in physics · remaining results projected";
    $("tabs").innerHTML = tabs
      .map(
        (t) =>
          `<button data-tab="${t}" aria-pressed="${tab === t}" class="${tab === t ? "on" : ""}">${t}</button>`,
      )
      .join("");
    let html = "";
    if (tab === "Overview") {
      html =
        fieldInfo(e) +
        metrics([
          ["BEAN rank", r ? "#" + r.rank : "Away"],
          ["RP average", r ? r.avg.toFixed(2) : "—"],
          ["Sim EPA", r ? n(r.epa) : "—"],
          ["Record", r ? record(r) : "—"],
          ["Winning alliance", "#" + e.champion],
          ["District points", bean.dp],
        ]) +
        '<div class="grid">' +
        panel("BEAN 1833 · " + model(bean.id), chart(bean)) +
        panel("Event leaders", leaderboard(e, true)) +
        "</div>" +
        profile(bean);
    } else if (tab === "Rankings")
      html = panel("Qualification standings", leaderboard(e));
    else if (tab === "Matches" || tab === "Playoffs") {
      const playoffs = tab === "Playoffs";
      const list = e.matches.filter(
        (m) =>
          !!m.pair === playoffs &&
          (filter === "all" || m.nums.includes(+filter)),
      );
      html = panel(
        playoffs
          ? "Double elimination · finals best of three"
          : "Qualification schedule",
        `<select aria-label="Filter by team" id="filter">${options([
          ["all", "All teams"],
          [1833, "BEAN 1833"],
          ...e.entrants
            .filter((x) => x !== 1833)
            .sort((a, b) => a - b)
            .map((i) => [i, "Team " + i]),
        ])}</select>` +
          (list.length
            ? matchList(list)
            : "<p>This team has no matches here.</p>"),
      );
    } else if (tab === "Alliances")
      html = panel(
        "Alliance selection",
        table(
          "Seed|Captain|First pick|Second pick|Finish",
          e.alliances.map((a, i) =>
            row(
              [
                i + 1,
                ...a.map(num),
                i + 1 === e.champion
                  ? "Winner"
                  : e.matches.at(-1).pair.includes(i + 1)
                    ? "Finalist"
                    : "—",
              ],
              a.includes(1833) ? "focus" : "",
            ),
          ),
        ) +
          "<p>Captains select by simulated output, historical strength and autonomous production. The second round reverses pick order.</p>",
      );
    else if (tab === "District")
      html = panel(
        "PCH standings · projected district points",
        table(
          "Rank|Team|Model|Weeks|W1|W2|W3|W4|W5|DCMP|Points",
          state.teams
            .slice()
            .sort((a, b) => b.dp - a.dp)
            .map((t, i) =>
              row(
                [
                  i + 1,
                  num(t.num),
                  model(t.id),
                  t.weeks.join(" / "),
                  ...[1, 2, 3, 4, 5, 6].map(
                    (w) => t.played.find((r) => r.w === w)?.dp ?? "—",
                  ),
                  t.dp,
                ],
                t.num === 1833 ? "focus" : "",
              ),
            ),
        ),
      );
    else if (tab === "Compare") html = compareView();
    else if (tab === "Team") {
      const t = team(focus);
      html =
        profile(t) +
        panel(
          "Team matches · " + name(week),
          matchList(e.matches.filter((f) => f.nums.includes(focus))),
        );
    } else if (tab === "Detail")
      html = detail(e.matches.find((f) => f.label === focus) || e.matches[0]);
    else
      html =
        calibration() +
        panel(
          "Weekly inputs · Statbotics / Popcorn Penguins",
          table(
            "Event|Entries|Mean EPA|Peak EPA|Auto mean|Teleop mean|Endgame mean|RP avg",
            norms(config.game).map(({ event, sample }) =>
              row([
                `<a target="_blank" rel="noopener" href="https://api-statbotics.popcornpenguins.com/v3/team_events?event=${event}&amp;limit=1000">${event}</a>`,
                sample.length,
                n(mean(sample.map((r) => r[0]))),
                n(sample.at(-1)[0]),
                ...[1, 2, 3, 4].map((i) => n(mean(sample.map((r) => r[i])))),
              ]),
            ),
          ) +
            `<p>Historical team and match results come from <a target="_blank" rel="noopener" href="https://statbotics.popcornpenguins.com/teams">Statbotics</a>. For REBUILT and REEFSCAPE, actual team numbers follow their PCH event entries. Generic robots represent other teams with their own event EPA. Teams at events they did not attend use their relative district strength.</p>
   <p>${["reef", "rebuilt"].includes(config.game) ? (config.game === "rebuilt" ? "The selected robot cycles independently of historical EPA. Capacity, peak feed rate, speed, driver skill, travel, estimated pickup time, accuracy and hub windows determine its output. Partners use two shares of a comparable alliance. Historical alliances containing 1833 are excluded from the sampling pool." : "Estimates sample scoring components from alliances of similar strength and adjust for BEAN’s design.") : "This custom game uses scaled 2026 strength profiles and a separate scoring model."} Physics matches record individual scoring actions. Sim EPA excludes opponent penalties and is a qualification average, separate from Statbotics EPA. Watch starts a new Playground run.</p>
   <p>Qualification schedules are randomized. Changing BEAN’s visits swaps attendance with other district teams. The top 45 qualify for DCMP. S marks a surrogate appearance without ranking credit. District points approximate rank, draft and wins, tripled at DCMP. No awards or substitutes. Playoff ties use auto, then endgame, then a seeded draw. RP uses 3 per win, 1 per tie, plus game bonuses.</p>
   <p>${config.game === "reef" ? "All enabled robots leave plus autonomous coral, five coral on each level (three levels with two processor algae per alliance), 14 barge points or an awarded bonus." : config.game === "rebuilt" ? "100 active fuel (240 at DCMP), 360 active fuel, 50 tower points." : config.game === "heist" ? "Custom model using REBUILT priors scaled by 1.10. Bonus targets of 22 auto, 100 non-climb and 70 endgame points." : "Custom model using REBUILT priors scaled by 0.45. Bonus targets of 12 auto, 62 non-climb and 20 endgame points."}</p>`,
        );
    $("page").innerHTML = html;
    if ($("filter")) {
      $("filter").value = filter;
      $("filter").onchange = () => {
        filter = $("filter").value;
        show();
      };
    }
    if ($("other")) {
      $("other").value = compare;
      $("other").onchange = () => {
        compare = $("other").value;
        show();
      };
      $("swap").onclick = () => {
        if (!busy) {
          $("design").value = compare;
          apply();
        }
      };
    }
  }
  function update() {
    state = season(config, cache);
    show();
  }
  function apply() {
    if (busy) return;
    const next = fields();
    if (!next.design || next.first >= next.second) {
      $("notice").textContent =
        "Choose an earlier first visit and a later second visit.";
      return;
    }
    const old = config?.design;
    config = next;
    historyKey = JSON.stringify(config);
    save("last", config);
    cache = read(historyKey, {});
    compare =
      (library[old]?.game === config.game && old !== config.design
        ? old
        : designs(config.game).find(([id]) => id !== config.design)?.[0]) ||
      config.design;
    week = config.first;
    tab = "Overview";
    filter = "all";
    update();
    $("notice").textContent =
      "Projected season ready. Run matches to replace estimates with Playground results. Full-season physics can take hours. Progress saves after each match.";
  }
  function lock(active) {
    busy = active;
    for (const el of document.querySelectorAll(
      "#tools input,#tools select,#tools button,[data-run],#fresh",
    ))
      el.disabled = active;
    $("stop").hidden = $("progress").hidden = !active;
  }
  function stop(note) {
    worker?.terminate();
    worker = null;
    lock(false);
    update();
    $("notice").textContent = note;
  }
  function run(scope, one) {
    if (busy) return;
    if (JSON.stringify(fields()) !== historyKey) {
      $("notice").textContent =
        "Apply the changed settings with Project season first.";
      return;
    }
    const w = week;
    if (scope === "bean" && !event().entrants.includes(1833)) {
      $("notice").textContent = "BEAN is away this week. Pick a BEAN event.";
      return;
    }
    lock(true);
    worker = new Worker(import.meta.url, { type: "module" });
    worker.onerror = (e) =>
      stop(e.message || "Worker failed. Results retained.");
    let current,
      count = 0;
    function next() {
      const events = scope === "season" ? state.events : [state.events[w - 1]];
      const list = events
        .flatMap((e) => e.matches)
        .filter((f) =>
          one
            ? f.label === one
            : scope !== "bean" || (!f.pair && f.nums.includes(1833)),
        );
      current = list.find((f) => !cache[f.key]);
      if (!current) {
        stop(
          "Completed " +
            count +
            " new matches. Saved physics results are reused on the same schedule.",
        );
        return;
      }
      $("progress").max = list.length;
      $("progress").value = list.filter((f) => cache[f.key]).length;
      $("notice").textContent =
        "Running " +
        title(current.w) +
        " / " +
        current.label +
        " in Playground · " +
        $("progress").value +
        " of " +
        list.length +
        " complete. Pause to resume later.";
      worker.postMessage(current);
    }
    worker.onmessage = ({ data }) => {
      if (data.error) {
        stop(data.error + " · Previous results saved.");
        return;
      }
      cache[current.key] = data.sides;
      count++;
      save(historyKey, cache);
      update();
      next();
    };
    next();
  }
  $("stop").onclick = () =>
    stop("Paused. Use the same Run button to continue.");
  $("game").onchange = () => {
    $("design").innerHTML = options(designs($("game").value));
  };
  for (const id of ["first", "second"])
    $(id).innerHTML = options([1, 2, 3, 4, 5].map((i) => [i, "Week " + i]));
  $("first").value = 2;
  $("second").value = 5;
  const last = read("last", null);
  const restore = (id) => {
    const field = $(id);
    if (last?.[id] == null) return;
    const value = String(last[id]);
    if (field.options && ![...field.options].some((o) => o.value === value))
      return;
    field.value = value;
  };
  restore("game");
  $("game").onchange();
  for (const id of ids) restore(id);
  $("tools").onsubmit = (e) => {
    e.preventDefault();
    apply();
  };
  $("fresh").onclick = () => {
    $("seed").value = Math.floor(4294967294 * Math.random()) + 1;
    apply();
  };
  $("export").onclick = () => {
    const a = document.createElement("a");
    a.download = "PCH-" + config.design + "-" + config.seed + ".json";
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ config, ...state })], {
        type: "application/json",
      }),
    );
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $("close").onclick = () => $("watch").close();
  $("watch").onclose = () => {
    $("screen").replaceChildren();
    sessionStorage.removeItem("bean.fixture");
  };
  document.addEventListener("click", (ev) => {
    const d = ev.target.closest("button")?.dataset;
    if (!d) return;
    if (d.run || d.one) {
      run(d.run, d.one);
      return;
    }
    if (d.watch) {
      const f = event().matches.find((m) => m.label === d.watch);
      sessionStorage.setItem("bean.fixture", JSON.stringify(f));
      $("watchTitle").textContent =
        title(week) +
        " · " +
        f.label +
        " · Red " +
        f.nums.slice(0, 3).join(" / ") +
        " · Blue " +
        f.nums.slice(3).join(" / ");
      $("screen").innerHTML =
        `<iframe title="Playground match" allow="gamepad;fullscreen" src="index.html?game=${config.game}&amp;fixture=1"></iframe>`;
      $("watch").showModal();
      return;
    }
    if (d.week) {
      week = +d.week;
      filter = "all";
      if (tab === "Detail") tab = "Matches";
    } else if (d.team) {
      tab = "Team";
      focus = +d.team;
    } else if (d.detail) {
      tab = "Detail";
      focus = d.detail;
    } else if (d.tab) {
      tab = d.tab;
      filter = "all";
    } else return;
    show();
  });
  apply();
}
