// Concept-centered workflow. A saved study belongs to the exact concept and assumptions it tested.
const Studies = (() => {
  const M = StudyModel,
    store = StudyStore,
    icon = (k) => Workbench.glyph(k);
  const active = () => Studio.board().list[Studio.board().i];
  const unit = (x) => Number(x.toFixed(2)),
    fmt = (x) => Number(x).toLocaleString("en-US");
  const date = (s) =>
    new Date(s.date).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  const btn = (label, call, style = "") =>
    `<button type="button" class="wb-btn ${style}" onclick="${call}">${label}</button>`;
  const hollow = (k, label, call) =>
    `<button class="wb-plain" title="${label}" aria-label="${label}" onclick="${call}">${icon(k)}</button>`;
  const badge = (label, tone = "") =>
    `<span class="st-badge ${tone}">${esc(label)}</span>`;
  const forConcept = M.settingsFor;
  let page,
    viewer,
    chartPos = 54,
    playing = 0,
    historyRows = [],
    job,
    clock = 0,
    runRows = [];
  const openIssues = (c) =>
    (c.reviewItems || []).filter(
      (o) => o.priority === "Blocker" && o.status !== "Resolved",
    ).length;
  const same = (s, p) =>
    s &&
    s.version === M.version &&
    M.signature(s.concept, s.settings) === p.signature;
  const working = () =>
    job && page && !page.example && job.signature === page.signature;
  const method = M.method;
  let samples,
    sampleId = 0,
    loading;
  async function examples(i = sampleId) {
    const request = (loading = {});
    leave();
    sampleId = i;
    const mount = $("#view");
    if (!samples)
      mount.innerHTML = '<p role="status">Loading worked studies…</p>';
    try {
      if (!samples) {
        const bytes = await hostRead(beanFiles.examples);
        samples = JSON.parse(
          new TextDecoder().decode(fflate.gunzipSync(bytes)),
        );
      }
      if (request !== loading || state.tab !== "examples") return;
      if (samples[i]?.version !== M.version)
        throw Error(
          "Study version mismatch. Refresh to get the latest solver.",
        );
      render(samples[i]);
    } catch (e) {
      if (request === loading && state.tab === "examples") {
        samples = null;
        mount.innerHTML =
          "<p>" + esc(e.message) + "</p>" + btn("Retry", "Studies.examples()");
      }
    }
  }
  function exampleNav() {
    return (
      '<div class="worked-nav">' +
      btn("Dumper F3 · current model", "tab('reference')", "text") +
      samples
        .map(
          (s, i) =>
            '<button class="wb-btn ' +
            (i === sampleId ? "subtle" : "text") +
            '" aria-pressed="' +
            (i === sampleId) +
            '" onclick="Studies.examples(' +
            i +
            ')">' +
            esc({ burst: "Dumper F · archive", fit: "Pivot arm" }[s.type]) +
            "</button>",
        )
        .join("") +
      '<button class="wb-btn text" onclick="tab(\'lowline\')">Hero Heist · Lowline</button><button class="wb-btn text" onclick="tab(\'relay\')">Hero Heist · Relay</button></div>'
    );
  }
  function render(example = null) {
    const c = example?.concept || active(),
      type = M.kind(c),
      v = example?.settings || forConcept(c);
    const p = (page = {
      c,
      type,
      v,
      example,
      signature: M.signature(c, v),
      cases: M.casesFor(c, v),
      goal: M.target(c, v),
      mode: "motion",
      step: 0,
      pose: 100,
      path: false,
      cam: "Iso",
    });
    p.evidence = example?.evidence || M.evidence(c);
    p.g = example?.motion || M.motion(c, v);
    p.record = example || historyRows.find((s) => same(s, p));
    if (working()) p.step = 3;
    else if (p.record) {
      p.mode = "results";
      p.step = 4;
    }
    const name =
      c.revision === "F"
        ? "Archived CAD · F"
        : c.origin
          ? "Agent concept"
          : c.revision === "E"
            ? "Archived CAD"
            : "Block model";
    $("#view").innerHTML = `<div id="design">${example ? exampleNav() : ""}
   <div class="design-head"><div class="wb-line concept-name"><label class="concept-picker"><h1>${esc(c.name)}</h1>${example ? "" : icon("chevron") + Workbench.selector()}</label>${badge(example && c.revision !== "F" ? "Worked example" : name)}</div>
    <div class="wb-line study-actions"><span id="study-export"></span>${example ? "" : hollow("controls", "Study settings", "Studies.settings()")}<span id="run-control"></span></div>
   </div>
   <div class="design-grid">
    <section class="board-card showcase">
     <div class="model-stage">
      <div class="model-tools">
       <div class="wb-line on-glass camera"><select aria-label="Camera view" onchange="Studies.camera(this.value)">${["Iso", "Front", "Side", "Top"].map((t) => "<option>" + t + "</option>").join("")}</select>
        ${c.path?.length ? hollow("path", "Toggle piece path", "Studies.path()") : ""}${hollow("fit", "Fit model", "Studies.fit()")}</div></div>
      <canvas aria-label="Orbit ${esc(c.name)}. Drag or use the arrow keys to rotate. Scroll to zoom." id="model-preview" tabindex="0"></canvas>
      <div class="model-floor"><span id="model-pose">Deployed</span>${example ? btn("Show inputs", "Studies.section('inputs')", "subtle") : btn("Open Studio", "tab('home')", "subtle")}</div>
     </div>
     <dl class="title-block"><div><dt>Drawing</dt><dd>${esc(c.name)}</dd></div>${c.revision ? `<div><dt>Revision</dt><dd>${esc(c.revision)}</dd></div>` : ""}<div><dt>Parts</dt><dd>${fmt(p.g.parts)}</dd></div><div><dt>Units</dt><dd>in</dd></div></dl>
     <div class="pose-controls">${hollow("play", "Play deployment", "Studies.play()")}<span>Stow</span><input aria-label="Deployment" id="model-range" type="range" min="0" max="100" step="0.01" value="100" oninput="Studies.seek(+this.value)"><span>Deploy</span><output id="deploy-label">100%</output></div>
     <div class="model-metrics">${[
       [c.frame.slice(0, 2).join(" × "), "Frame", "in"],
       [c.motors, "Motors", ""],
       [c.dof, "Mechanism axes", ""],
       [unit(p.g.checks[0].value), "Peak height", "in"],
     ]
       .map(
         ([value, label, u]) =>
           `<div><small>${label}</small><b>${value} <em>${u}</em></b></div>`,
       )
       .join("")}</div>
    </section>
    <section class="board-card process-card" id="study-steps"></section>
   </div>

   <section id="work-record" class="board-card"><div id="record-tabs"></div><div id="record-body"></div></section>
   <div class="recent-run" id="linked-run"></div>
   <dialog id="study-dlg"></dialog>
  </div>`;
    camera("Iso");
    chartPos = 54;
    drawSteps();
    drawBody();
    if (!example) {
      refresh(p);
      recent(p);
    } else
      $("#linked-run").innerHTML =
        "<small>Read-only simulation · " +
        date(example) +
        " · no changes to your board</small>" +
        btn("Return to active concept", "tab('process')", "text");
  }
  async function recent(p) {
    runRows = Plan.local() ? await Plan.list() : WB.runs || [];
    if (p !== page) return;
    const run = runRows.find((r) => r.id === p.c.origin) || runRows[0],
      n = Plan.progress(run),
      linked = run && run.id === p.c.origin;
    $("#linked-run").innerHTML =
      `<div class="wb-line">${icon("create")}<div><strong>${run ? esc(run.title) : "Design from a game manual"}</strong><small>${run ? (linked ? "Linked design run" : "Latest saved run") + " · " + n.done + " of " + n.total + " passes · " + esc(n.label) : "Start an independent game analysis with five review stages."}</small></div></div>${btn(run ? esc(n.action) : "New game brief", run ? "Studies.openRunAt(" + runRows.indexOf(run) + ")" : "tab('create')")}`;
  }
  async function refresh(p) {
    const r = await store.history();
    if (page !== p || p.example) return;
    historyRows = r.rows;
    p.offline = r.offline;
    const match = historyRows.find((s) => same(s, p));
    if (!p.record && match && !working()) {
      p.record = match;
      if (!p.interacted) {
        p.mode = "results";
        p.step = 4;
      }
    }
    drawSteps();
    drawBody();
  }
  function leave() {
    stop();
    viewer?.dispose();
    viewer = null;
    page = null;
  }
  function camera(k) {
    viewer?.dispose();
    const [yaw, pitch] = {
      Iso: [-0.72, 0.42],
      Front: [Math.PI / 2, 0],
      Side: [0, 0],
      Top: [0, Math.PI / 2],
    }[k];
    viewer = Studio.preview($("#model-preview"), {
      concept: page.c,
      pose: page.pose,
      yaw,
      pitch,
      path: page.path,
      zoom: k === "Iso" ? 93 : 87,
    });
    page.cam = k;
  }
  function path() {
    page.path = !page.path;
    camera(page.cam);
    $('.camera button[title="Toggle piece path"]').setAttribute(
      "aria-pressed",
      String(page.path),
    );
  }
  function stop() {
    if (playing) cancelAnimationFrame(playing);
    playing = 0;
    const b = $(".pose-controls button");
    if (b) {
      b.innerHTML = icon("play");
      b.title = "Play deployment";
      b.setAttribute("aria-label", b.title);
    }
  }
  function pose(v) {
    if (!page || !viewer) return;
    page.pose = v;
    chartPos = Math.round((v * 54) / 100);
    $("#model-range").value = v;
    $("#deploy-label").textContent = Math.round(v) + "%";
    $("#model-pose").textContent =
      v === 100 ? "Deployed" : !v ? "Stowed" : "In motion";
    viewer.pose(v);
    moveCursor();
  }
  function seek(v) {
    stop();
    pose(Math.min(100, Math.max(0, v)));
  }
  function play() {
    if (playing) return stop();
    const btn = $(".pose-controls button");
    btn.innerHTML = icon("pause");
    btn.title = "Pause deployment";
    btn.setAttribute("aria-label", btn.title);
    const start = performance.now(),
      from = page.pose === 100 ? 0 : page.pose;
    const tick = (now) => {
      const p = Math.min(100, from + Math.max(0, now - start) / 35);
      pose(p);
      if (p < 100) playing = requestAnimationFrame(tick);
      else stop();
    };
    playing = requestAnimationFrame(tick);
  }
  function drawSteps() {
    if (!page) return;
    const { c, g, type, record: r, evidence: e, cases, v, example } = page,
      run = working(),
      cad = example ? null : Native.status(c),
      blocked = openIssues(c),
      status = run ? job.status : "";
    $("#run-control").innerHTML = example
      ? btn("Open as branch", "Studies.copyExample()", "primary")
      : job
        ? btn(run ? "Cancel" : "Cancel other study", "Studies.cancel()")
        : btn(
            icon("play") + (r ? "Run again" : "Run study"),
            "Studies.run()",
            "primary",
          );
    $("#study-export").innerHTML = r
      ? btn(icon("export") + "Report", "Studies.report()")
      : "";
    const items = [
      [
        "Design target",
        M.presets[type].title,
        esc(page.goal),
        example
          ? btn("View assumptions", "Studies.section('inputs')", "text")
          : btn("Edit assumptions", "Studies.settings()", "text"),
      ],
      [
        "Research",
        e.items.length + " leads · " + e.guidance.length + " practices",
        "Review matching mechanisms and pinned evidence. A match needs an engineering check.",
        btn("Inspect sources", "Studies.section('evidence')", "text"),
      ],
      [
        "Alternatives",
        cases.length + (type === "fit" ? " allowances" : " cases"),
        cases.map((x) => esc(x.name)).join(" · "),
        example
          ? btn("Compare results", "Studies.section('results')", "text")
          : btn("Explore variations", "tab('explore')", "text"),
      ],
      [
        "Stress test",
        run
          ? status
          : r
            ? fmt(r.total) +
              (type === "burst" ? " trials" : " checks") +
              " · 55 poses"
            : "55 poses · " + (g.hold ? "outside limits" : "within limits"),
        run
          ? "Computing the same cases under repeatable conditions."
          : r
            ? esc(r.method)
            : "Scrub the envelope to inspect peak extension. Run the study to test every case.",
        btn("Motion envelope", "Studies.section('motion')", "text"),
      ],
      [
        "Decision",
        r
          ? r.outcome.hold
            ? "Review required"
            : "Ready for review"
          : blocked
            ? blocked + " blockers"
            : "Awaiting study",
        r
          ? esc(r.outcome.assessment)
          : "Capture the decision, a reversal condition and a test owner in Review.",
        r
          ? btn("Compare results", "Studies.section('results')", "text")
          : btn("Open review", "tab('review')", "text"),
      ],
    ];
    const n = run ? 3 : r ? 4 : 0;
    $("#study-steps").innerHTML =
      `<div class="wb-line step-head"><h2>Design process</h2>${badge(run ? job.percent + "%" : r ? (r.outcome.hold ? "Release on hold" : "Study complete") : "Local study", r ? (r.outcome.hold ? "warn" : "good") : "")}</div><details class="packaging-help"><summary>Compare the packaging first</summary><p>Sketch the lowest direct route and a raised alternative with the same payload and scoring task. Mark the floor, bumper, battery, center of mass, exit and stowed sweep. Charge each extra handoff against service and cycle time.</p><button class="wb-btn text" onclick="tab('architecture')">Open architecture comparison</button></details><div class="stage-list">${items
        .map(([title, info, why, action], i) => {
          const selected = page.step === i;
          return `<div class="trace-step ${i < n ? "ready" : ""} ${selected ? "opened" : ""}"><button class="step-name" aria-expanded="${selected}" onclick="Studies.step(${i})">
   <span class="step-index">${i < n ? icon("check") : i + 1}</span><span><strong>${title}</strong>${selected ? "" : "<small>" + esc(info) + "</small>"}</span>${icon("chevron")}</button>
   ${selected ? `<div class="step-text"><p>${why}</p>${run && i === 3 ? '<div role="status" id="study-live">' + esc(info) + '</div><progress id="study-progress" max="100" value="' + job.percent + '"></progress>' : action}</div>` : ""}</div>`;
        })
        .join(
          "",
        )}</div>${example ? '<div class="worked-foot">Read-only · model estimates</div>' : `<button class="cad-link" onclick="tab('cad')">${icon("cad")}<b>Onshape</b><small>${esc(cad.label)}</small></button>`}`;
  }
  function step(i) {
    page.interacted = true;
    page.step = page.step === i ? -1 : i;
    drawSteps();
    if (page.step < 0) return;
    if (i === 1) section("evidence", false);
    if (i === 2) section(page.record ? "results" : "cases", false);
    if (i === 3) section("motion", false);
    if (i === 4 && page.record) section("results", false);
    if (i === 0) section(page.example ? "inputs" : "brief", false);
  }
  function section(mode, scroll = true) {
    if (!page) return;
    page.interacted = true;
    page.mode = mode;
    drawBody();
    if (scroll) $("#work-record").scrollIntoView({ block: "nearest" });
  }
  function drawBody() {
    const { mode, c, v, record: r } = page;
    const tabs = [
      ["motion", "Motion envelope"],
      ["results", r ? "Results" : "Test plan"],
      ...(r?.sensitivity ? [["sensitivity", "What if"]] : []),
      ["evidence", "Evidence"],
      ["brief", "Design notes"],
      ...(page.example
        ? [["inputs", "Study inputs"]]
        : [["history", "Study history"]]),
    ];
    $("#record-tabs").innerHTML = tabs
      .map(
        ([k, title]) =>
          `<button aria-pressed="${k === mode || (k === "results" && mode === "cases")}" onclick="Studies.section('${k}',false)">${title}${k === "history" && historyRows.length ? " <span>" + historyRows.length + "</span>" : ""}</button>`,
      )
      .join("");
    const root = $("#record-body");
    if (mode === "motion") drawMotion(root);
    if (mode === "sensitivity" && r?.sensitivity) sensitivity(root);
    if (mode === "history") drawHistory(root);
    if (mode === "inputs")
      root.innerHTML =
        '<div class="study-info"><div><h3>Study inputs</h3><p>' +
        esc(page.goal) +
        "</p><p>" +
        esc(method(page.type, v)) +
        "</p><small>Height " +
        v.height +
        " in · extension " +
        v.reach +
        ' in · bumpers excluded</small></div><div><h3>Cases</h3><div class="cases">' +
        page.cases.map((x) => "<div>" + esc(x.name) + "</div>").join("") +
        "</div></div></div>";
    if (mode === "evidence") {
      drawEvidence(root);
    }
    if (mode === "brief")
      root.innerHTML = `<div class="study-info"><div><h3>Concept intent</h3><p>${esc(c.reason || "No rationale saved.")}</p><p>${esc(c.note)}</p>${page.example ? "" : btn("Edit notes", "tab('home');Studio.act('notes')", "text")}</div><div><h3>What could reverse the decision?</h3><p>${esc(c.risk || "Add an acceptance test in Review.")}</p><p>${esc(M.presets[page.type].test)}</p>${page.example ? "" : btn("Review decisions", "tab('review')", "text")}</div></div>`;
    if (mode === "cases" || mode === "results") {
      if (r) root.innerHTML = summary(r, true);
      else
        root.innerHTML = `<div class="study-info"><div><h3>${esc(page.goal)}</h3><p>${esc(method(page.type, v))}</p>${btn("Edit test plan", "Studies.settings()")}</div><div class="cases">${page.cases.map((x, i) => "<div>" + esc(x.name) + (i ? "" : badge("Baseline")) + "</div>").join("")}</div></div>`;
    }
  }
  function drawMotion(el) {
    const { samples: a, checks } = page.g;
    const max = Math.max(
      1,
      Math.ceil(Math.max(...a.flatMap((s) => [s.height, s.reach])) / 5) * 5,
    );
    const violations = a
      .map((s, i) =>
        s.height > page.v.height || s.reach > page.v.reach || s.floor < 0
          ? i
          : -1,
      )
      .filter((i) => i >= 0);
    const points = (k) =>
      a.map((s, i) => i * 10 + "," + (105 - (s[k] / max) * 100)).join(" ");
    el.innerHTML = `<div class="motion-body"><div class="plot">
   <div class="wb-line plot-legend"><span class="lg-high">Height <b id="legend-height"></b></span><span class="lg-reach">Extension <b id="legend-reach"></b></span><small>${violations.length ? violations.length + " of 55 over limits" : "55 poses"}</small></div>
   <div class="graph">
    <div class="plot-y"><small>${max} in</small><small>${max / 2}</small><small>0</small></div>
    <svg viewBox="0 0 540 110" preserveAspectRatio="none" aria-hidden="true">
     <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--accent)" stop-opacity=".18"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
     <path stroke="var(--line)" stroke-dasharray="3 4" d="M0 5h540M0 55h540M0 105h540"/>
     <polygon points="0,105 ${points("height")} 540,105" fill="url(#area)"/>
     ${violations.map((i) => `<rect x="${i * 10 - 5}" width="10" y="5" height="100" fill="var(--red)" opacity=".13"/>`).join("")}
     ${["height", "reach"].map((k, i) => `<polyline vector-effect="non-scaling-stroke" stroke-width="2" fill="none" stroke="var(--${i ? "aqua" : "accent"})" points="${points(k)}"/>`).join("")}
     <line x1="540" x2="540" id="plot-cursor" stroke="var(--muted)" y1="0" y2="110"/>
    </svg>
    <input type="range" aria-label="Inspect motion chart" min="0" max="54" step="1" value="${chartPos}" oninput="Studies.seek(this.value*100/54)">
    <div class="plot-x"><small>0%</small><small>25%</small><small>50%</small><small>75%</small><small>100%</small></div>
   </div></div>
   <div class="motion-results"><div class="wb-line"><h3>Critical poses</h3>${page.example ? "" : btn("Limits", "Studies.settings()", "text")}</div>
   ${checks.map((x, i) => `<button onclick="Studies.critical(${i})" title="Inspect at ${x.pct}% deployment"><span>${["Height", "Extension", "Lowest point"][i]}</span><b class="${x.margin < 0 ? "warned" : ""}">${unit(x.value)} in</b><small>${Math.round(x.pct)}%</small></button>`).join("")}
   <small>${page.g.hold ? "Outside planning limits" : "Within planning limits"} · bumpers excluded</small>
   ${page.example && page.g.pairs ? "<small>" + page.g.pairs + " possible contacts · " + page.g.transient + " transient</small>" : ""}
   ${!page.example && page.g.pairs ? btn(page.g.pairs + " possible contacts · " + page.g.transient + " transient", "tab('home');Studio.act('check')", "text") : ""}</div>
  </div>`;
    moveCursor();
  }
  function moveCursor() {
    const cursor = $("#plot-cursor");
    if (!cursor) return;
    const s = page.g.samples[chartPos];
    for (const v of ["x1", "x2"]) cursor.setAttribute(v, chartPos * 10);
    $(".graph input").value = chartPos;
    $("#legend-height").textContent = unit(s.height) + " in";
    $("#legend-reach").textContent = unit(s.reach) + " in";
  }
  function critical(i) {
    seek(page.g.checks[i].pct);
    $(".showcase").scrollIntoView({ block: "nearest" });
  }
  function drawEvidence(el) {
    const e = page.evidence;
    el.innerHTML = `<div class="study-info"><div><h3>Mechanism leads</h3><p>${esc(e.action)}</p>
   ${e.items.map((x, i) => `<button class="study-lead" onclick="Studies.lead(${i})"><small>${esc(x.robot)} · ${esc(x.why)}</small><b>${esc(x.title)}</b></button>`).join("") || "<p>No close match. Check a new search or pin a source.</p>"}${btn("Mechanism search", "Desk.go('sources')", "text")}</div>
   <div><h3>From Cooper’s guide</h3>${e.guidance.map((x) => `<p><b>${esc(x.id)}</b> &nbsp; ${esc(x.text)}</p>`).join("")}${e.tests.map((t) => "<p>" + esc(t) + "</p>").join("")}${btn("Full guide", "Evidence.guide()", "text")}</div></div>`;
  }
  function summary(s, current) {
    const type = s.type,
      b = type === "burst",
      p = M.presets[type],
      g = s.motion,
      rows = s.rows;
    const headers = b
      ? [
          "Mode",
          "Nominal",
          "Uneven",
          "High load",
          "Exit BPS",
          "Unfed",
          "Worst mean",
        ]
      : ["Allowance", "Height margin", "Reach margin", "Exceeded", "Tightest"];
    const num = (v) => v.toFixed(2),
      out = s.outcome;
    const max = Math.max(0.001, ...rows.map((r) => Math.abs(r.score)));
    return `<div class="wb-line result-title"><h3>${esc(p.title)} · ${fmt(s.total)} ${type === "fit" ? "pose checks" : "trials"}</h3>${badge(out.hold ? "Hold" : "Model estimate", out.hold ? "warn" : "")}</div>
   <p>${esc(s.goal)} ${esc(s.method)}</p>
   <div class="result-scroll"><table class="result-table"><thead><tr>${headers.map((x) => "<th>" + x + "</th>").join("")}</tr></thead><tbody>
   ${rows
     .map((x, i) => {
       const values = b
         ? [
             ...x.groups.map((y) => num(y.entries)),
             num(x.groups[0].bps),
             num(Math.max(...x.groups.map((y) => y.unfed))),
           ]
         : [x.height + " in", x.reach + " in", x.exceeds + " / 55"];
       return `<tr><th>${esc(x.name)} ${!i ? badge("Base") : ""}</th>${values.map((v) => "<td>" + v + "</td>").join("")}<td><span class="score-cell ${x.score < 0 ? "negative" : ""}" style="--score:${Math.abs(x.score / max) * 100}%">${num(x.score)} ${p.unit}</span></td></tr>`;
     })
     .join("")}</tbody></table></div>
   ${b ? "<small>Entry counts are means per load. Exit BPS measures the full nominal feed. Unfed shows the largest mean number of stranded pieces across conditions.</small>" : type === "fit" && g.pairs ? "<small>" + g.pairs + " possible contacts, including " + g.transient + " between the three quick checks. Inspect intended contacts in Studio.</small>" : ""}
   <div class="study-info outcomes"><div><h3>Decision</h3><p>${esc(out.assessment)}</p><small>${g.parts} parts · ${unit(g.checks[0].value)} in peak height · ${unit(g.checks[1].value)} in peak extension</small></div>
    <div><h3>Next test</h3><p>${esc(s.concept.risk || p.test)}</p>${current && !page.example ? btn("Log acceptance test", "Studies.log()", "text") : ""}</div></div>
   ${current && page.example ? `<div class="wb-line report-actions">${btn(icon("export") + "Study report", "Studies.report()")}${s.sensitivity ? btn("What changes the decision?", "Studies.section('sensitivity',false)") : btn("Inspect travel", "Studies.section('motion',false)")}</div>` : current ? `<div class="wb-line report-actions">${btn(icon("export") + "Study report", "Studies.report()")}${s.sensitivity ? btn("What changes the decision?", "Studies.section('sensitivity',false)") : ""}${b ? btn("Branch leading setup", "Studies.branch()") : btn("Inspect checks", "tab('home');Studio.act('check')")}${btn("Review", "tab('review')", "text")}</div>` : ""}`;
  }
  function sensitivity(el) {
    const s = page.record,
      a = s.sensitivity,
      d = a.data,
      center = a.center;
    const max = Math.max(1, ...d.flatMap((pt) => pt.scores));
    const palette = [
      "var(--accent)",
      "var(--aqua)",
      "var(--blue)",
      "var(--series-4)",
      "var(--series-5)",
    ];
    const points = (i) =>
      d
        .map(
          ({ scores }, j) =>
            (j * 600) / (d.length - 1) + "," + (145 - (140 * scores[i]) / max),
        )
        .join(" ");
    const value = (i) => d[i].x + a.suffix;
    const note =
      a.low === a.high
        ? "The lead at the saved setting changes at every adjacent step."
        : (d[center].leaders.length === 1
            ? s.rows[d[center].leaders[0]].name + " leads"
            : "The saved leaders tie") +
          " from " +
          value(a.low) +
          " to " +
          value(a.high) +
          " on this grid.";
    el.innerHTML = `<div class="wb-line result-title"><h3>What changes the decision?</h3>${btn("Reset to " + value(center), "Studies.adjust(" + center + ")", "text")}</div>
   <div class="what-if"><div>
    <div class="wb-line"><label for="sensitivity-value">${a.label}</label><strong id="sensitivity-at"></strong></div>
    <svg viewBox="0 0 600 150" preserveAspectRatio="none" aria-hidden="true">
     <path stroke="var(--line)" stroke-dasharray="4 5" d="M0 5H600M0 75H600M0 145H600"/>
     ${s.rows.map((r, i) => `<polyline fill="none" stroke="${palette[i]}" stroke-linejoin="round" vector-effect="non-scaling-stroke" stroke-width="2" points="${points(i)}"/>`).join("")}
     <line x1="${(600 * center) / (d.length - 1)}" x2="${(600 * center) / (d.length - 1)}" y1="0" y2="150" stroke="var(--muted)" stroke-dasharray="4 3"/>
     <line id="sensitivity-marker" y1="0" y2="150" stroke="var(--ink)" stroke-width="1.3"/>
    </svg>
    <input type="range" id="sensitivity-value" min="0" max="${d.length - 1}" value="${center}" step="1" oninput="Studies.adjust(+this.value)">
    <div class="wb-line"><small>${value(0)}</small><small>Saved at ${value(center)}</small><small>${value(d.length - 1)}</small></div>
   </div><div>
    <h3>Lowest mean entries</h3>
    ${s.rows.map((r, i) => `<div class="wb-line sensitivity-score"><span style="--series:${palette[i]}">${esc(r.name)}</span><b id="sensitivity-score-${i}"></b></div>`).join("")}
    <p role="status" id="sensitivity-result"></p><small id="sensitivity-risk"></small></div></div>
   <p>${esc(note)} Each point counts successful arrivals by that time across the same three feed conditions. A timed burst can favor a different setup than a complete unload. This preview leaves the saved decision unchanged.</p>
   <div class="wb-line report-actions">${page.example ? "" : btn("Use this setting", "Studies.applyPreview()")}${btn("Saved results", "Studies.section('results',false)", "text")}</div>`;
    adjust(page.sampleIndex ?? center);
  }
  function adjust(i) {
    const a = page.record.sensitivity,
      d = a.data[i];
    page.sampleIndex = i;
    $("#sensitivity-at").textContent = d.x + a.suffix;
    const range = $("#sensitivity-value");
    range.value = i;
    range.setAttribute("aria-valuetext", d.x + a.suffix);
    for (const attr of ["x1", "x2"])
      $("#sensitivity-marker").setAttribute(
        attr,
        (600 * i) / (a.data.length - 1),
      );
    d.scores.forEach((n, j) => {
      const x = $("#sensitivity-score-" + j);
      x.textContent = n.toFixed(2);
      x.parentElement.classList.toggle("leading", d.leaders.includes(j));
    });
    const order = d.scores.slice().sort((x, y) => y - x),
      delta = order[0] - order[1];
    const leader = page.record.rows[d.leaders[0]];
    const left =
      page.type === "burst" && d.leaders.length === 1
        ? Math.max(...leader.groups.map((r) => r.unfed))
        : 0;
    $("#sensitivity-risk").textContent =
      left > 0
        ? "This setup leaves up to " +
          left.toFixed(2) +
          " pieces per load on average after feeding. Check stranded pieces before selecting it."
        : "";
    $("#sensitivity-result").textContent =
      d.leaders.length === 1
        ? page.record.rows[d.leaders[0]].name +
          " leads by " +
          (delta < 0.01 ? "less than 0.01" : delta.toFixed(2)) +
          " " +
          a.unit +
          "."
        : d.leaders.length === d.scores.length
          ? "All cases tie."
          : new Intl.ListFormat("en").format(
              d.leaders.map((j) => page.record.rows[j].name),
            ) + " tie for the lead.";
  }
  function applyPreview() {
    const s = page.record;
    settings();
    const input = $("#study-dlg form").elements.window;
    input.value = s.sensitivity.data[page.sampleIndex].x;
    input.focus();
  }
  function drawHistory(el) {
    el.innerHTML =
      `<div class="wb-line result-title"><h3>Recent studies</h3><small>${page.offline ? "Session only" : "Latest 60 in this browser"}</small></div>` +
      (historyRows.length
        ? historyRows
            .map(
              (
                s,
                i,
              ) => `<details class="study-archive"><summary>${esc(s.concept.name)} · ${esc(M.presets[s.type].title)} <small>${date(s)} ${same(s, page) ? " · Current inputs" : ""}</small></summary>
    ${summary(s, false)}<div class="wb-line">${btn("Download report", "Studies.report(" + i + ")")}${btn("Restore as branch", "Studies.branch(" + i + ")")}</div>
   </details>`,
            )
            .join("")
        : "<p>Run a study to save a snapshot of your concept, its inputs and the result.</p>");
  }

  function settings() {
    const { v, type } = page,
      d = $("#study-dlg");
    const field = (name, label, min, max, step = 0.01) =>
      `<label>${label}<input type="number" name="${name}" min="${min}" max="${max}" step="${step}" required value="${v[name]}"></label>`;
    d.innerHTML = `<form><div class="wb-line result-title"><h2>Study settings</h2>${hollow("close", "Close", "this.closest('dialog').close()")}</div>
   <p>Height and extension limits also apply in Concept Studio for ${esc(page.c.name)}. Confirm the current game rules before using them.</p>
   <div class="study-inputs">
   ${field("height", "Height limit · in", 0, 500, "any")}${field("reach", "Extension limit · in", 0, 500, "any")}
   ${type === "burst" ? field("window", "Entry window · s", 1, 12, 0.1) : field("tolerance", "Allowance · in", 0, 5)}
   ${type === "fit" ? "" : `<label>Study depth<select name="depth">${["Quick", "Standard", "Extended"].map((t, i) => '<option value="' + (i + 1) + '" ' + (i + 1 === v.depth ? "selected" : "") + ">" + t + " · " + [3, 8, 20][i] + " seeds</option>").join("")}</select></label>`}
   </div>
   <p>${type === "fit" ? "The allowance expands the top and every side. Wheels are allowed to touch the floor." : "Each variant uses the same seeds. More seeds reduce sampling noise and take longer to run."} Changes start a new comparison and preserve earlier reports.</p>
   <div class="wb-line result-title">${btn("Reset values", "Studies.reset()", "text")}<button class="wb-btn primary">Apply settings</button></div></form>`;
    d.querySelector("form").onsubmit = (e) => {
      e.preventDefault();
      try {
        const values = Object.fromEntries(
          [...new FormData(e.target)].map(([k, v]) => [k, Number(v)]),
        );
        const next = M.validate({ ...v, ...values });
        Studio.commit(() => M.setInputs(page.c, next));
        d.close();
        renderPage();
      } catch (e) {
        toast(e.message);
      }
    };
    d.showModal();
  }
  function renderPage() {
    tab("process");
  }
  function reset() {
    for (const [k, v] of Object.entries(M.defaults())) {
      const el = $("#study-dlg form").elements[k];
      if (el) el.value = v;
    }
  }
  function cancel() {
    const here = working();
    if (job) {
      job.worker.terminate();
      job = null;
      clearTimeout(clock);
    }
    if (page) {
      if (here) page.step = page.record ? 4 : 0;
      drawSteps();
    }
  }
  function run() {
    if (job) {
      toast(
        "A study is running for " +
          job.concept.name +
          ". Its result will appear in study history.",
      );
      return;
    }
    const { c, type, cases, v, g, signature, evidence, goal } = page;
    const concept = structuredClone(c);
    try {
      const worker = new Worker(beanFiles.study);
      const current = (job = {
        concept,
        worker,
        signature,
        percent: 0,
        status: "Starting study…",
      });
      const fail = (message) => {
        if (current === job) {
          cancel();
          toast("Study stopped. " + message);
        }
      };
      clock = setTimeout(
        () => fail("Time limit reached. Reduce study depth and retry."),
        240000,
      );
      page.step = 3;
      page.mode = "results";
      page.interacted = true;
      drawSteps();
      drawBody();
      worker.onerror = (e) =>
        fail(
          e.message || "Unable to open the local solver. Refresh and retry.",
        );
      worker.onmessageerror = () => fail("Unreadable worker response.");
      worker.onmessage = async ({ data }) => {
        if (job !== current) return;
        if (data.error) return fail(data.error);
        if (data.progress) {
          const { caseName, percent } = data.progress;
          job.percent = percent;
          job.status = caseName + " · " + percent + "%";
          if (page && working()) {
            const live = $("#study-live");
            if (live) live.textContent = job.status;
            const bar = $("#study-progress");
            if (bar) bar.value = percent;
            const badge = $(".step-head .st-badge");
            if (badge) badge.textContent = percent + "%";
          }
          return;
        }
        try {
          const result = data.done,
            outcome = M.conclude(type, result.rows, g, openIssues(concept));
          const snapshot = {
            id: reviewId(),
            version: M.version,
            concept,
            type,
            date: Date.now(),
            goal,
            settings: v,
            method: method(type, v),
            motion: g,
            evidence,
            outcome,
            ...result,
          };
          worker.terminate();
          clearTimeout(clock);
          const show = page && working();
          job = null;
          if (show) {
            page.sampleIndex = undefined;
            page.record = snapshot;
            page.step = 4;
            page.mode = "results";
            drawSteps();
            drawBody();
          }
          const saved = await store.save(snapshot);
          if (!saved)
            toast("Session only. Download the report to keep this study.");
          else if (!show)
            toast(
              "Study complete for " + concept.name + " · See study history.",
            );
          if (page && !page.example) await refresh(page);
        } catch (e) {
          if (current === job) fail(e.message);
          else toast(e.message);
        }
      };
      worker.postMessage({
        type,
        cases,
        settings: v,
        assembly: type === "burst" ? DB.designExample.master : null,
        q: c.q,
        motion: g,
      });
    } catch (e) {
      cancel();
      toast(e.message);
    }
  }
  function branch(i, example = false) {
    if (Studio.board().list.length >= 49)
      return toast("Export and clear an unused concept before branching.");
    const s = i == null ? page.record : historyRows[i];
    if (!s) return;
    const c = structuredClone(s.concept);
    c.id = reviewId();
    c.parentName = c.name;
    const best = s.rows.find((x) => x.name === s.outcome.winner);
    if (i == null && !example && s.type === "burst") {
      if (c.reviewItems)
        c.reviewItems = c.reviewItems.filter((x) => x.status !== "Resolved");
      c.q.compression = best.index;
      c.q.assist = +!!best.index;
      c.name = c.name.slice(0, 75) + " · " + best.name;
      Studio.syncPath(c);
    } else
      c.name = c.name.slice(0, 75) + (example ? " · example" : " · restored");
    try {
      M.setInputs(c, s.settings);
      Studio.validate(c);
      Studio.commit(() => Studio.append(c), true);
      if (active().id !== c.id) return;
      tab(example ? "process" : "home");
    } catch (e) {
      toast(e.message);
    }
  }
  function log() {
    const s = page.record;
    tab("review");
    const f = $(".ds-form");
    if (f) {
      f.elements.issue.value = s.outcome.assessment.slice(0, 240);
      f.elements.test.value = (s.concept.risk || M.presets[s.type].test).slice(
        0,
        360,
      );
      f.elements.person.focus();
      f.scrollIntoView({ block: "center" });
    }
  }
  return {
    render,
    leave,
    run,
    examples,
    copyExample: () => branch(null, true),
    settings,
    reset,
    cancel,
    step,
    seek,
    critical,
    play,
    fit: () => viewer.fit(),
    camera,
    path,
    section,
    branch,
    log,
    adjust,
    applyPreview,
    lead: (i) => openDossier(page.evidence.items[i].robot),
    openRunAt: (i) => openRun(runRows[i].id),
    history: () => section("history"),
    report: (i) => store.download(i == null ? page.record : historyRows[i]),
  };
})();
