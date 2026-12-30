// The reader starts in the design workspace. Detailed research has its own entry point.
WB.mode = "human";
WB.libraryView = "robots";
WB.benchmarkPage = 0;
WB.eventType = "";
WB.eventWeek = "";
WB.eventQuery = "";
WB.benchmarkYear = "";
WB.lessonYear = "";
WB.lessonQuery = "";
WB.lessonPage = 0;
state.year = "";
state.robot = "";
const dossierReviews = Object.fromEntries(
  (DB.dossierReviews || []).map((r) => [r.robot_id, r]),
);

function asText(value) {
  if (value == null) return "";
  if (Array.isArray(value)) return value.map(asText).join("\n\n");
  if (typeof value === "object")
    return Object.entries(value)
      .map(([k, v]) => k.replaceAll("_", " ") + ": " + asText(v))
      .join("\n\n");
  return String(value);
}
function prose(value) {
  return asText(value)
    .split(/\n\n/)
    .filter(Boolean)
    .map((t) => `<p>${esc(t)}</p>`)
    .join("");
}
function bullets(value) {
  if (!value || !value.length) return "";
  return (
    "<ul>" +
    (Array.isArray(value) ? value : [value])
      .map((v) => `<li>${esc(asText(v))}</li>`)
      .join("") +
    "</ul>"
  );
}
function audience(mode) {
  WB.mode = mode;
  tab(mode === "agent" ? "agent" : "home");
}
function librarySection(name) {
  WB.libraryView = name;
  tab(
    { robots: "robots", lessons: "architectures", benchmarks: "bench" }[name],
  );
}
// Keep the preferred view linked to the dossier's original evidence ID.
// Binder pages often begin with a small component or a detail drawing.
const dossierLead = {
  "2018-971": "history-2018-971-p13",
  "2018-1610": "history-2018-1610-p12",
  "2018-2898": "history-2018-2898-p9",
  "2019-1610": "history-2019-1610-p11",
  "2022-254": "binder-f93f8ab32955ff8090-p17-1",
  "2022-971": "binder-786e3d5aabeae7d675-p6-3",
  "2022-2910": "64a7498bcd8f4d7aab",
  "2023-125": "8c2c1e877164070623",
  "2023-2056": "7c83ea51d023e730ee",
  "2024-604": "01e7f0030fe23008de",
  "2024-1690": "e2a353d98ecdf53a82",
  "2024-1778": "f5a1c179e82e03b346",
  "2024-2056": "binder-fd6ffec203a0f28f66-p17-1",
  "2024-2910": "85982e84bda5d22598",
  "2024-3005": "2803d70c44497ae8c1",
  "2024-3847": "c89706a05719568475",
  "2024-5940": "a2d8fbef805ca6ed60",
  "2025-118": "binder-fea3938f462d86d32d-p16-1",
  "2025-604": "b23e8ab82dc90d9fd4",
  "2025-1678": "8f5182ea3fc2d50536",
  "2025-2056": "binder-cb12c402d721aad7df-p16-1",
  "2025-4946": "binder-3dfd18a3f5f1ef7749-p8-2",
  "2025-5940": "binder-dd729524010212768b-p4-1",
  "2026-604": "604-source-2026-hopper",
  "2026-1678": "physical-1678-whole",
  "2026-1768": "2afddaccc0895bc2f1",
  "2026-1987": "ef178510472c04f85c",
  "2026-2046": "binder-9edf90221b2e646336-p29-1",
  "2026-2056": "binder-86ae539d8a57982e4c-p11-1",
  "2026-4414": "87a35415e4b148ecb8",
  "2026-5687": "862cb0aec96d485cef",
  "2026-9470": "binder-web-9470-12baca1f867c694d51",
  "2026-9496": "cab72a1b471748d2bc",
};
function dossierPictures(a) {
  const pictures = (a.images || []).filter(
    (i) => !i.human_hidden && DB.hostImages[i.id],
  );
  const lead = pictures.findIndex((i) => i.id === dossierLead[a.id]);
  if (lead > 0) pictures.unshift(...pictures.splice(lead, 1));
  return pictures;
}
function dossierThumbnail(a) {
  const first = dossierPictures(a)[0];
  if (first)
    return `<img loading="lazy" decoding="async" src="${esc(imageSrc(first))}" alt="" width="88" height="68">`;
  const year = esc(a.year),
    team = esc(a.team);
  // In the absence of a matching image, identify the season and team explicitly.
  return `<span class="dossier-number" data-season="${year}" title="No photo supplied for team ${team} in ${year}" aria-hidden="true">
  <svg viewBox="0 0 88 68" width="88" height="68" focusable="false">
   <path fill="#222d39" stroke="#556676" d="M10 5.5h68l6.5 6.5v44L78 62.5H10L3.5 56V12Z"/>
   <path fill="currentColor" d="M19 6h50l-3.5 4H22.5Z"/>
   <g fill="#96aaba" stroke="#0c121a" stroke-width="1.2">
    <circle cx="10" cy="13" r="2.1"/><circle cx="78" cy="13" r="2.1"/>
    <circle cx="10" cy="55" r="2.1"/><circle cx="78" cy="55" r="2.1"/>
   </g>
   <text x="44" y="38" fill="#f8fafc" font-size="24" font-weight="850">${team}</text>
   <path stroke="currentColor" d="M13 49h10m42 0h10"/>
   <text x="44" y="53" fill="currentColor" font-size="11" font-weight="700" letter-spacing="1">${year}</text>
  </svg></span>`;
}
const sourceDossier = robotDetail;
robotDetail = function (a) {
  if (!a) return "<p>Select a robot dossier.</p>";
  const review = dossierReviews[a.id];
  const original = DB.technicalNotes.filter((n) => n.robot_id === a.id);
  const pictures = dossierPictures(a);
  const cad = Library.geometry(new Set([a.id]));
  const geometryLink =
    cad.assets.length || cad.sources.length
      ? `<a href="#tree/geometry/${a.id}">${cad.assets.length ? cad.assets.length + " STEP files" : "Onshape references"}</a>`
      : "";
  const sections = [
    ["overview", "Whole robot"],
    ["flow", "Piece flow"],
    ["mechanisms", "Mechanisms"],
    ["versions", "Versions"],
    ["sources", "Sources"],
  ];
  const mechanisms =
    review?.subsystems ||
    original.map((n) => ({
      name: n.title,
      construction: n.construction,
      team_rationale: n.team_stated_reason,
      engineering_analysis: n.engineering_analysis,
      unknowns: n.limitations,
      source_urls: [n.source_url],
    }));
  return `<div class="dossier-title"><div class="eyebrow">${a.year} · ${esc(a.game)}</div><h2>${a.team} · ${esc(a.team_name)}</h2><p class="lede">${esc(a.robot || a.architecture)}</p></div><nav class="dossier-jumps" aria-label="Dossier sections"><a href="#tree/${a.id}">Knowledge tree</a>${geometryLink}${sections.map(([k, l]) => `<a href="#dossier-${k}" onclick="event.preventDefault();this.closest('article, #research-drawer-body').querySelector('#dossier-${k}').scrollIntoView({behavior:'smooth'})">${l}</a>`).join("")}</nav>
    <section id="dossier-overview"><h3>The whole robot</h3>${prose(review?.whole_robot_explanation || a.architecture)}${pictures.length ? '<div class="gallery">' + pictures.slice(0, 2).map(figure).join("") + "</div>" : ""}</section>
    <section id="dossier-flow"><h3>Follow the game piece</h3>${
      review
        ? prose(review.piece_flow)
        : Object.entries(a.subsystems)
            .map(([k, v]) => `<p><b>${esc(k)}</b> ${esc(v)}</p>`)
            .join("")
    }<h3>Packaging and movement</h3>${prose(review?.packaging_and_motion || a.analysis)}</section>
    <section id="dossier-mechanisms"><h3>How the mechanisms work</h3>
    ${
      cad.assets.length
        ? `<div class="arch-deps">${cad.assets
            .filter(
              (x) =>
                !x.assembly || x.assembly.paths?.some((p) => p.length <= 2),
            )
            .map(
              (x) => `<a href="#tree/${x.id}">${esc(x.subsystem)} · STEP</a>`,
            )
            .join("")}</div>`
        : ""
    }${mechanisms.map((m, i) => `<div class="mechanism-chapter"><h4>${i + 1} · ${esc(m.name)}</h4>${prose(m.construction)}${prose(m.operation)}${m.team_rationale ? "<h5>Team rationale</h5>" + prose(m.team_rationale) : ""}${m.engineering_analysis ? '<div class="inference"><h5>Engineering interpretation</h5>' + prose(m.engineering_analysis) + "</div>" : ""}${m.interfaces ? "<h5>Interfaces</h5>" + prose(m.interfaces) : ""}${m.service_and_failure_modes ? "<h5>Service and failure modes</h5>" + prose(m.service_and_failure_modes) : ""}${m.unknowns ? "<details><summary>Evidence limits</summary>" + bullets(m.unknowns) + "</details>" : ""}<p class="small">${(m.source_urls || []).map((u) => link(u, "Primary source")).join(" · ")}</p></div>`).join("")}</section>
    <section id="dossier-versions"><h3>Changes and versions</h3>${bullets(review?.revisions || a.versions)}${revisionDetails(a)}</section>
    <section><h3>Design lessons</h3>${bullets(review?.transferable_principles || [a.analysis])}${bullets(review?.disconfirming_conditions)}${architectureDetails(a)}</section>
    ${pictures.length > 2 ? '<section><h3>Mechanism references</h3><div class="gallery">' + pictures.slice(2).map(figure).join("") + "</div></section>" : ""}
    <section id="dossier-sources"><h3>Evidence and sources</h3><p class="small">${review ? "Expanded source review" : "Existing source study · deeper review still pending"}</p>${(review?.source_reviews || []).map((s) => `<details><summary>${esc(s.title)}</summary><p>${link(s.url)}</p>${prose(s.locator)}${prose(s.review_basis)}${prose(s.facts)}${prose(s.limitations)}</details>`).join("")}${bullets(review?.remaining_gaps || a.limits)}${a.primary.map((u) => `<p class="small">${link(u)}</p>`).join("")}${review ? "<details><summary>Earlier technical notes</summary>" + original.map((n) => `<h4>${esc(n.title)}</h4>${prose(n.construction)}${prose(n.engineering_analysis)}`).join("") + "</details>" : ""}</section>`;
};
robotList = function () {
  const words = state.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const found = DB.robots
    .filter(
      (a) =>
        (!state.year || a.year == state.year) &&
        (!state.family || a.tags.includes(state.family)) &&
        words.every(
          (w) =>
            robotSearchText(a).includes(w) ||
            JSON.stringify(dossierReviews[a.id] || {})
              .toLowerCase()
              .includes(w),
        ),
    )
    .sort((a, b) => b.year - a.year || a.team - b.team);
  if (found.length && !found.some((a) => a.id === state.robot))
    state.robot = found[0].id;
  $("#count").textContent =
    `${found.length} robot dossiers · team-number order`;
  $("#robot-list").innerHTML =
    found
      .map(
        (a) =>
          `<button class="row ${a.id === state.robot ? "chosen" : ""}" data-robot="${a.id}" aria-pressed="${a.id === state.robot}">${dossierThumbnail(a)}<span class="small">${a.year} · ${esc(a.robot || a.game)}</span><strong>${a.team} ${esc(a.team_name)}</strong><span class="subtitle">${esc(a.architecture)}</span></button>`,
      )
      .join("") ||
    '<p>No matching robots. <button class="hub-action" id="clear-dossier">Clear filters</button></p>';
  if ($("#clear-dossier"))
    $("#clear-dossier").onclick = () => {
      state.query = state.family = state.year = "";
      robots();
      $("#search").focus();
    };
  document.querySelectorAll("[data-robot]").forEach(
    (b) =>
      (b.onclick = () => {
        const list = $("#robot-list"),
          top = list.scrollTop;
        state.robot = b.dataset.robot;
        robotList();
        list.scrollTop = top;
        if (innerWidth <= 860) focusDossier();
        else list.querySelector(".chosen")?.focus({ preventScroll: true });
      }),
  );
  $("#detail").innerHTML = found.length
    ? '<button class="hub-action dossier-list" id="dossier-list">Robot list</button>' +
      robotDetail(found.find((a) => a.id === state.robot))
    : "";
  if ($("#dossier-list"))
    $("#dossier-list").onclick = () => {
      const selected = $("#robot-list .chosen");
      selected?.focus({ preventScroll: true });
      selected?.scrollIntoView({ block: "center" });
    };
};
function focusDossier() {
  const detail = $("#detail");
  detail.tabIndex = -1;
  detail.focus({ preventScroll: true });
  detail.scrollIntoView({ block: "start" });
}
const browseRobots = robots;
robots = function () {
  browseRobots();
  const filter = $("#family");
  if (filter?.options)
    for (const option of [...filter.options])
      if (/supplement|historical|curated primary/i.test(option.value))
        option.remove();
  $("#view").insertAdjacentHTML(
    "afterbegin",
    heading(
      "Robot library",
      "Find a robot by season, team or mechanism. Each dossier follows the complete piece path and links to the evidence.",
      `<a class="btn" href="#tree/geometry">Robot CAD</a> <a class="btn" href="#matrix">Decision matrix</a>`,
    ),
  );
};
function openDossier(id) {
  state.year = id.slice(0, 4);
  state.robot = id;
  state.query = "";
  state.family = "";
  tab("robots");
  if (innerWidth <= 860) focusDossier();
}
architectures = function () {
  const query = WB.lessonQuery.toLowerCase().trim();
  const rows = (DB.dossierReviews || []).filter((r) => {
    if (WB.lessonYear && !r.robot_id.startsWith(WB.lessonYear + "-"))
      return false;
    return (
      !query ||
      asText([
        r.robot_id,
        r.whole_robot_explanation,
        r.transferable_principles,
        r.disconfirming_conditions,
      ])
        .toLowerCase()
        .includes(query)
    );
  });
  const pageSize = 20;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  WB.lessonPage = Math.max(0, Math.min(WB.lessonPage, pages - 1));
  const cards = rows
    .slice(WB.lessonPage * pageSize, (WB.lessonPage + 1) * pageSize)
    .map((r) => {
      const robot = DB.robots.find((a) => a.id === r.robot_id);
      const principles = Array.isArray(r.transferable_principles)
        ? r.transferable_principles.slice(0, 2)
        : r.transferable_principles;
      return `<section class="panel"><div class="eyebrow">${r.robot_id}</div><h2>${esc(robot?.robot || r.robot_id)}</h2>${bullets(principles)}<details><summary>When the trade reverses</summary>${bullets(r.disconfirming_conditions)}</details><button class="btn soft" onclick="openDossier('${r.robot_id}')">Read the whole robot</button></section>`;
    })
    .join("");
  const comparisons = (DB.designComparisons || [])
    .map(
      (c) =>
        `<details><summary>${esc(c.title)}</summary><p><strong>Decision.</strong> ${esc(c.decision)}</p><p>${esc(c.analysis)}</p><p><strong>How to compare.</strong> ${esc(c.check)}</p><div class="actions">${c.robots.map((id) => `<button class="btn soft" onclick="openDossier('${id}')">${id}</button>`).join("")}</div></details>`,
    )
    .join("");
  $("#view").innerHTML =
    heading(
      "Design lessons.",
      "Compare decisions across teams and see when each one stops paying off.",
    ) +
    `<form id="lesson-filters" class="toolbar"><select id="lesson-year" aria-label="Lesson season">${years()}</select><input id="lesson-query" aria-label="Find a design lesson" placeholder="Try transfer, service access, or defense" value="${esc(WB.lessonQuery)}"><button class="btn">Apply</button></form>
    <section class="panel"><h2>Architecture comparisons</h2>${comparisons}${(DB.architectureCases || []).map((c) => `<details><summary>${esc(c.robot_id + " · " + c.title)}</summary>${architectureCase(c)}</details>`).join("")}</section>
    <p>${rows.length} robot studies · Page ${WB.lessonPage + 1} of ${pages}</p>
    <div class="lesson-grid">${cards || "<p>No design lessons match these filters.</p>"}</div>
    <div class="actions"><button class="btn" ${WB.lessonPage === 0 ? "disabled" : ""} onclick="WB.lessonPage--;render()">Previous</button><button class="btn" ${WB.lessonPage === pages - 1 ? "disabled" : ""} onclick="WB.lessonPage++;render()">Next</button></div>
`;
  $("#lesson-year").value = WB.lessonYear;
  $("#lesson-filters").onsubmit = (event) => {
    event.preventDefault();
    WB.lessonYear = $("#lesson-year").value;
    WB.lessonQuery = $("#lesson-query").value;
    WB.lessonPage = 0;
    render();
  };
};
function benchmarkValue(b, stage, k) {
  return b.alliance_populations?.[stage]?.metrics?.no_foul?.[k] ?? null;
}
function distributionTable(data) {
  return `<div class="tablewrap"><table class="data-table"><thead><tr><th>Metric</th><th>Sample</th><th>P25</th><th>Median</th><th>P75</th><th>P90</th><th>Range</th></tr></thead><tbody>${Object.entries(
    data || {},
  )
    .map(
      ([k, d]) =>
        `<tr><td>${esc(k.replaceAll("_", " "))}</td><td>${num(d.n)}</td><td>${num(d.p25)}</td><td>${num(d.median)}</td><td>${num(d.p75)}</td><td>${num(d.p90)}</td><td>${num(d.min)}–${num(d.max)}</td></tr>`,
    )
    .join("")}</tbody></table></div>`;
}
function showBenchmark(id) {
  const b = DB.benchmarks.find((x) => x.event === id);
  $("#benchmark-detail").innerHTML =
    `<section class="panel"><h2>${b.year} · ${esc(b.name)}</h2><p>${link(b.tba_url, "Match results")} · ${link(b.data_url, "Source bundle")}</p><p>${esc(b.notes)}</p>${Object.entries(
      b.alliance_populations || {},
    )
      .map(
        ([k, p]) =>
          `<h3>${esc(k)} alliance scoring</h3><p>${p.completed_matches} matches · ${p.alliance_observations} alliance rows · ${p.excluded_dq} DQ rows excluded · ${p.missing_score} missing clean scores</p>${distributionTable(Object.fromEntries(Object.entries(p.metrics).filter(([key]) => ["no_foul", "score", "auto_points", "teleop_points", "endgame_points", "endgame_tower", "barge_points", "total_coral_points", "total_algae_points"].includes(key))))}<details><summary>All scoring components</summary>${distributionTable(p.metrics)}</details>${
            k === "qualification" && Object.keys(p.ranking_points).length
              ? "<details><summary>Qualification bonus RP rates</summary><ul>" +
                Object.entries(p.ranking_points)
                  .map(
                    ([name, d]) =>
                      `<li>${esc(name)} · ${d.achieved} of ${d.observed} recorded alliance outcomes</li>`,
                  )
                  .join("") +
                "</ul></details>"
              : ""
          }`,
      )
      .join(
        "",
      )}${b.individual_epa ? "<h3>Individual EPA</h3>" + distributionTable(b.individual_epa) : "<p>This earlier event record has a narrower scoring sample.</p>"}</section>`;
  $("#benchmark-detail").scrollIntoView({ behavior: "smooth" });
}
bench = function () {
  const values = DB.benchmarks;
  const rows = values
    .filter(
      (b) =>
        (!WB.benchmarkYear || WB.benchmarkYear == b.year) &&
        (!WB.eventType || WB.eventType === b.type) &&
        (!WB.eventWeek || WB.eventWeek == b.week) &&
        (!WB.eventQuery ||
          (b.name + " " + b.event)
            .toLowerCase()
            .includes(WB.eventQuery.toLowerCase())),
    )
    .sort(
      (a, b) =>
        b.year - a.year ||
        (a.week || 0) - (b.week || 0) ||
        a.name.localeCompare(b.name),
    );
  const maxPage = Math.max(0, Math.ceil(rows.length / 30) - 1);
  WB.benchmarkPage = Math.min(maxPage, Math.max(0, WB.benchmarkPage));
  const view = rows.slice(30 * WB.benchmarkPage, 30 * (WB.benchmarkPage + 1));
  $("#view").innerHTML =
    heading(
      "Performance benchmarks.",
      "Compare alliance output by event stage and individual EPA in separate columns.",
    ) +
    `<form id="benchmark-filters" class="toolbar"><select id="benchmark-year" aria-label="Season">${years()}</select><select id="benchmark-type" aria-label="Event type"><option value="">All event types</option>${[
      ...new Set(values.map((b) => b.type)),
    ]
      .sort()
      .map(
        (t) =>
          `<option value="${esc(t)}">${esc(t.replaceAll("_", " "))}</option>`,
      )
      .join(
        "",
      )}</select><select id="benchmark-week" aria-label="Week"><option value="">All weeks</option>${[
      ...new Set(values.map((b) => b.week)),
    ]
      .filter((v) => v != null)
      .sort((a, b) => a - b)
      .map((w) => `<option>${w}</option>`)
      .join(
        "",
      )}</select><input id="benchmark-search" aria-label="Find an event" placeholder="Find an event" value="${esc(WB.eventQuery)}"><button class="btn">Apply</button></form>
    <p class="notice">${values.length} event records. The expanded sample includes the first and last event key for each season, event type and week, plus available PCH and Worlds events. These distributions describe the observed sample.</p><section class="panel"><p>${rows.length} events match · Page ${WB.benchmarkPage + 1} of ${maxPage + 1}</p><div class="tablewrap"><table class="data-table"><thead><tr><th>Event</th><th>Stage</th><th>Qual clean median</th><th>Qual clean P90</th><th>Playoff clean median</th><th>8th pre-elim EPA</th></tr></thead><tbody>${view.map((b) => `<tr><td><button type="button" class="text-button" data-benchmark="${b.event}">${b.year} · ${esc(b.name)}</button></td><td>${esc(b.type.replaceAll("_", " "))} · Week ${num(b.week)}</td><td>${num(benchmarkValue(b, "qualification", "median"))}</td><td>${num(benchmarkValue(b, "qualification", "p90"))}</td><td>${num(benchmarkValue(b, "playoff", "median"))}</td><td>${num(b.pre_elim_epa_8th)}</td></tr>`).join("")}</tbody></table></div><div class="actions"><button class="btn" ${WB.benchmarkPage === 0 ? "disabled" : ""} onclick="WB.benchmarkPage--;render()">Previous</button><button class="btn" ${WB.benchmarkPage === maxPage ? "disabled" : ""} onclick="WB.benchmarkPage++;render()">Next</button></div></section><div id="benchmark-detail"></div>`;
  $("#benchmark-year").value = WB.benchmarkYear;
  $("#benchmark-type").value = WB.eventType;
  $("#benchmark-week").value = WB.eventWeek;
  $("#benchmark-filters").onsubmit = (e) => {
    e.preventDefault();
    WB.benchmarkYear = $("#benchmark-year").value;
    WB.eventType = $("#benchmark-type").value;
    WB.eventWeek = $("#benchmark-week").value;
    WB.eventQuery = $("#benchmark-search").value;
    WB.benchmarkPage = 0;
    render();
  };
  document
    .querySelectorAll("[data-benchmark]")
    .forEach((e) => (e.onclick = () => showBenchmark(e.dataset.benchmark)));
};
agent = function () {
  const m = DB.agentManifest;
  $("#view").innerHTML =
    heading(
      "Agent entry point.",
      "Retrieve full robot packets and carry their source limits into the recommendation.",
    ) +
    `<section class="panel"><h2>Run the design investigation.</h2><p>Use the local launcher to restore the embedded corpus. Give it the actual manual and a design brief. It runs four research stages and produces recommendation.md.</p><div class="actions"><button class="btn primary" onclick="showSetup()">Set up the local workspace</button><button class="btn" onclick="tab('create')">Prepare the design brief</button></div></section><div class="entry-cards"><section class="panel"><h2>Read the full packet.</h2><pre>python scripts/query_agent.py packet 2018-254\npython scripts/query_agent.py search Lockdown --kind dossier_review\npython scripts/query_agent.py images --robot 2026-4414</pre><p>Read AGENTS.md, the game chapter and the team design doctrine first. Open source images at the correct robot version and compare complete architectures.</p></section><section class="panel"><h2>Research coverage</h2><p>${m.counts.robot_packets} robot packets · ${m.counts.deep_dossier_reviews || 0} expanded reviews · ${DB.benchmarks.length} event benchmarks.</p><details><summary>Machine-readable manifest</summary><pre style="overflow:auto;max-height:420px">${esc(JSON.stringify(m, null, 2))}</pre></details></section></div>`;
};
