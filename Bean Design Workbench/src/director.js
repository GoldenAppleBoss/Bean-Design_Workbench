// Shared navigation and concept-specific evidence. Keep research outside the blind pass.
const Desk = (() => {
  const B = () => Studio.board(),
    active = () => B().list[B().i],
    cp = (x) => JSON.parse(JSON.stringify(x)),
    safe = (x) => esc(String(x ?? "")),
    format = (x) => Number(x.toFixed(2)),
    modify = (fn) => Studio.commit(fn);
  let query = "",
    kind = "all",
    year = "",
    limit = 9,
    results = [],
    drafts = [],
    tool = "ideas";
  const robots = new Map(DB.robots.map((r) => [r.id, r]));
  const flat = DB.dossierReviews
    .flatMap((r) =>
      r.subsystems.map((x, k) => ({
        ref: r.robot_id + "#" + k,
        rid: r.robot_id,
        title: x.name,
        fact: x.construction,
        note: x.engineering_analysis,
        caution: x.service_and_failure_modes,
        limits: x.unknowns,
        url: x.source_urls?.[0],
        type: "Dossier",
      })),
    )
    .concat(
      DB.technicalNotes.map((x) => ({
        ref: x.id,
        rid: x.robot_id,
        title: x.title,
        fact: x.construction,
        note: x.engineering_analysis,
        caution: x.recommended_validation,
        limits: x.limitations,
        url: x.source_url,
        type: "Technical note",
        pages: x.pdf_pages?.join(", "),
      })),
    );
  const byId = new Map(flat.map((x) => [x.ref, x]));
  for (const x of flat) {
    x.name = [x.rid, x.title, robots.get(x.rid)?.team_name]
      .join(" ")
      .toLowerCase();
    x.full = [x.name, x.fact, x.note, x.caution, x.limits]
      .join(" ")
      .toLowerCase();
  }
  const pins = (c) =>
    Array.isArray(c.pins)
      ? c.pins.map((id) => byId.get(id)).filter(Boolean)
      : [];
  const issueList = (c) =>
    Array.isArray(c.reviewItems)
      ? c.reviewItems.filter((x) => x && typeof x === "object")
      : [];
  function decision(c) {
    const f = Studio.stats(c).f;
    return [
      c.name +
        " · " +
        c.frame.slice(0, 2).join(" × ") +
        " in · " +
        c.motors +
        " motors · " +
        c.dof +
        " mechanism axes",
      c.reason,
      c.risk,
      c.note,
      f
        ? "Estimated only. " +
          f.rate.toFixed(2) +
          " BPS, " +
          f.hits +
          "/" +
          f.N +
          " geometric entries, " +
          (f.q.burst
            ? compressionModes[compressionMode(f.q)].name +
              (usesArm(f.q)
                ? ", " +
                  liftControlNames[f.q.control] +
                  (f.q.control === 1
                    ? " (" +
                      f.schedule.retries.length +
                      " backoffs, " +
                      f.q.drop +
                      " deg at " +
                      f.q.trip +
                      "% modeled load)"
                    : "")
                : "") +
              ", unassisted " +
              f.burstRate.toFixed(2) +
              " BPS, 250 ms peak " +
              f.schedule.peak.toFixed(2) +
              " BPS, " +
              f.schedule.bridges +
              " bridges, " +
              f.schedule.gap.toFixed(2) +
              " s worst gap. Use 2046 and 1678 for guided travel, 604 for elastic return, 6369 and 2056 for emptying. Treat 24° dwell and 12 in slide travel as BEAN assumptions. Check side loads, net sag and the 0.02 in extension margin. No pneumatics."
            : "ground pickup") +
          ". Settings " +
          JSON.stringify(f.q)
        : "",
      ...issueList(c).map((o) =>
        [o.priority, o.status, o.owner, o.issue, o.test, o.result]
          .filter(Boolean)
          .join(" · "),
      ),
      ...pins(c).map((x) =>
        [
          x.rid,
          x.title,
          x.type === "Dossier"
            ? "review:" + x.rid + ":mechanism:" + (+x.ref.split("#")[1] + 1)
            : x.ref + ":construction",
          x.fact,
          x.caution,
          x.url,
        ].join(" | "),
      ),
    ]
      .filter(Boolean)
      .join("\n");
  }
  function attach() {
    const prefix = "[Studio review — challenge after the independent pass]",
      prior = (WB.brief.owner_concept || "").split(prefix)[0].trim();
    const n = [prior, prefix, decision(active())].filter(Boolean).join("\n");
    if (n.length > 10000)
      return toast(
        "Shorten the owner brief or remove a few pins to fit 10,000 characters.",
      );
    WB.brief.owner_concept = n;
    tab("create");
    const el = $("[name=owner_concept]");
    el.closest("details").open = true;
    captureBrief();
    toast("Attached to the brief for the research pass.");
  }
  function choose(i) {
    Studio.choose(+i);
    render();
  }
  const switcher = () =>
    '<select aria-label="Active concept" onchange="Desk.choose(this.value)">' +
    B()
      .list.map(
        (c, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === B().i ? "selected" : "") +
          ">" +
          safe(c.name) +
          "</option>",
      )
      .join("") +
    "</select>";
  function top() {
    return (
      '<div class="ds-top"><div class="ds-tabs">' +
      [
        ["ideas", "Variations"],
        ["sources", "Mechanism search"],
        ["pins", "Pinned · " + pins(active()).length],
      ]
        .map(
          ([k, n]) =>
            '<button class="btn ' +
            (tool === k ? "on" : "") +
            '" onclick="Desk.go(\'' +
            k +
            "')\">" +
            n +
            "</button>",
        )
        .join("") +
      "</div>" +
      switcher() +
      "</div>"
    );
  }
  function go(k) {
    tool = k;
    limit = 9;
    tab("explore");
  }
  function pin(ref, button) {
    const c = active(),
      a = pins(c).map((x) => x.ref),
      has = a.includes(ref);
    if (!has && a.length >= 12)
      return toast("Up to 12 references per concept.");
    modify(() => (c.pins = has ? a.filter((r) => r !== ref) : [...a, ref]));
    if (state.tab === "explore") {
      const y = scrollY;
      render();
      window.scrollTo(0, y);
    } else {
      if (button) button.textContent = has ? "Pin to concept" : "Unpin";
      toast(has ? "Reference removed." : "Pinned to " + c.name);
    }
  }
  function find(q = query) {
    query = q;
    const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean),
      ids = pins(active()).map((x) => x.ref);
    const score = (x) =>
      terms.reduce(
        (a, b) => a + (x.name.includes(b) ? 5 : x.full.includes(b) ? 1 : 0),
        0,
      ) + (x.type === "Technical note" ? 1 : 0);
    results =
      tool === "pins"
        ? pins(active())
        : flat
            .filter(
              (x) =>
                (kind === "all" || kind === x.type) &&
                (!year || x.rid.startsWith(year)) &&
                terms.every((t) => x.full.includes(t)),
            )
            .sort((a, b) => score(b) - score(a) || b.rid.localeCompare(a.rid));
    const target = $("#ds-result");
    target.innerHTML =
      '<div class="ds-line">' +
      results.length +
      " records · " +
      new Set(results.map((x) => x.rid)).size +
      ' robot seasons</div><div class="ds-grid">' +
      results
        .slice(0, limit)
        .map(
          (x, i) =>
            `<article class="panel ds-card"><div class="ds-top"><button class="text-link" onclick="openDossier(Desk.result(${i}).rid)">${safe(x.rid)}</button><small>${x.type}${x.pages ? " · p. " + safe(x.pages) : ""}</small></div><h3>${safe(x.title)}</h3><p>${safe(x.fact)}</p><details><summary>Transfer &amp; limitations</summary><p>${safe(x.note)}</p><b>Check before adopting</b><p>${safe(x.caution)}</p><p>${safe(x.limits)}</p></details><div class="ds-foot"><button class="btn ${ids.includes(x.ref) ? "on" : ""}" onclick="Desk.pin(Desk.result(${i}).ref)">${ids.includes(x.ref) ? "Unpin" : "Pin to concept"}</button>${/^https?:\/\//.test(x.url) ? '<a target="_blank" rel="noopener" href="' + safe(x.url) + '">Source<i class="ic ic-out" aria-hidden="true"></i></a>' : ""}</div></article>`,
        )
        .join("") +
      "</div>" +
      (results.length > limit
        ? '<button class="btn" onclick="Desk.more()">Show more records</button>'
        : !results.length
          ? '<section class="panel"><h3>' +
            (tool === "pins"
              ? "No references pinned to this concept."
              : "No matching records.") +
            '</h3><button class="btn" onclick="Desk.reset()">Browse mechanisms</button></section>'
          : "");
  }
  function explore() {
    const c = active(),
      f = Studio.stats(c).f;
    $("#view").innerHTML =
      heading(
        "Explore alternatives",
        "Branch a design, inspect the tradeoff, and keep the source with the concept.",
        `<button class="btn primary" onclick="Desk.attach()">Attach to brief</button>`,
      ) +
      top() +
      `<section class="ds-area"></section>`;
    if (tool !== "ideas") {
      $(".ds-area").innerHTML =
        (tool === "pins"
          ? ""
          : `<div class="ds-search"><input type="search" aria-label="Search mechanism evidence" value="${safe(query)}" placeholder="Team, task, mechanism or failure mode" oninput="Desk.search(this.value)"><select aria-label="Year" onchange="Desk.filter('year',this.value)">${[
              ["", "All seasons"],
              ...[...new Set(DB.robots.map((r) => "" + r.year))]
                .sort()
                .reverse()
                .map((y) => [y, y]),
            ]
              .map(
                ([k, n]) =>
                  '<option value="' +
                  k +
                  '" ' +
                  (year === k ? "selected" : "") +
                  ">" +
                  n +
                  "</option>",
              )
              .join(
                "",
              )}</select><select aria-label="Record type" onchange="Desk.filter('kind',this.value)">${rOptions(
              [
                ["all", "All evidence"],
                ["Dossier", "Dossiers"],
                ["Technical note", "Technical notes"],
              ],
              kind,
            )}</select></div>`) + `<div id="ds-result"></div>`;
      find();
      return;
    }
    drafts = [];
    function branch(title, why, test, change, term) {
      const v = cp(c);
      v.id = reviewId();
      v.name = title;
      v.reviewItems = issueList(c)
        .filter((x) => x.status !== "Resolved")
        .map(cp);
      v.parentName = c.name;
      change(v);
      v.risk = test;
      v.reason = why;
      const stat = Studio.stats(v);
      drafts.push({ v, stat, term });
    }
    if (f) {
      const baseline = { ...c.q, burst: 1 };
      const edit = (name, why, test, delta) =>
        branch(
          name,
          why,
          test,
          (v) => {
            v.q = { ...baseline, ...delta };
            Studio.syncPath(v);
          },
          "feeder",
        );
      edit(
        "Arm down",
        "Isolate the roller floor with the intake fully deployed.",
        "Measure time to empty and fuel left at the outer corners.",
        { assist: 0, lift: 0 },
      );
      edit(
        "Intake push",
        "Lift from the feed command and let the panel follow the clearance cam.",
        "Log pivot current and look for fuel riding over the beam.",
        { assist: 1, compression: 1, lift: 108, slew: 105 },
      );
      edit(
        "Hopper push",
        "Press directly toward the primer from the feed command with an independent slide.",
        "Check the throat for bridging and reopen the panel before folding the arm.",
        { assist: 1, compression: 2, wallSpeed: 16 },
      );
      const best = [];
      for (const floor of [
        c.q.floor,
        c.q.floor <= 2000 ? c.q.floor + 250 : c.q.floor - 250,
        c.q.floor > 800 ? c.q.floor - 175 : c.q.floor + 175,
      ])
        for (const prime of [
          c.q.prime,
          c.q.prime < 1000 ? c.q.prime + 100 : c.q.prime - 100,
        ])
          for (const lift of [92, 100, 108]) {
            const q = {
                ...baseline,
                assist: 1,
                compression: 1,
                floor,
                prime,
                lift,
              },
              weak = flowPlan(DB.designExample.master, {
                ...q,
                fill: Math.max(20, q.fill - 12),
                sweep: Math.round(q.sweep * 0.6),
                other: Math.min(190, q.other + 30),
              });
            best.push({ q, weak });
          }
      const b = best.sort(
        (a, b) =>
          b.weak.rate - a.weak.rate ||
          a.q.floor - b.q.floor ||
          a.q.prime - b.q.prime,
      )[0];
      edit(
        "Feed speed study",
        "Best adverse rate of 18 trials at " +
          b.q.floor +
          " floor rpm, " +
          b.q.prime +
          " primer rpm and " +
          b.q.lift +
          "° lift. Estimated " +
          b.weak.rate.toFixed(1) +
          " BPS with lower occupancy (−12 points), 60% of assumed push strength and +30 A other load, within slider limits.",
        "Confirm floor and primer torque at these speeds. Measure against an arm-down run.",
        b.q,
      );
    }
    for (const [k, n, why, test, term] of [
      [
        1,
        "Fixed drum",
        "Remove aiming motion and feed across the width.",
        "Map the shortest and longest usable scoring positions.",
        "drum",
      ],
      [
        2,
        "Lane bank",
        "Trade a shared opening for indexed release positions.",
        "Test starvation with an uneven pile and one obstructed lane.",
        "index",
      ],
      [
        3,
        "Pivot arm",
        "Keep the same tool on the piece across the entire sweep.",
        "Check the swing volume and drive stability under braking.",
        "arm",
      ],
      [
        4,
        "Inclined lift",
        "Exchange the swing envelope for a fixed linear travel direction.",
        "Check pickup reach and lateral deflection at full extension.",
        "elevator",
      ],
    ]) {
      const v = Studio.preset(k);
      if (c.name === n) continue;
      v.reason = why;
      v.risk = test;
      drafts.push({ v, stat: Studio.stats(v), term, template: true });
    }
    if (!c.detail)
      for (const role of ["intake", "transfer", "score"]) {
        const donor = B().list.find(
          (x) =>
            x !== c &&
            !x.detail &&
            x.parts.some((b) => b.role === role) &&
            JSON.stringify(x.parts.filter((p) => p.role === role)) !==
              JSON.stringify(c.parts.filter((p) => p.role === role)) &&
            x.parts.filter((b) => b.role === role).length +
              c.parts.filter((b) => b.role !== role).length <=
              100,
        );
        if (donor)
          branch(
            "Alternate " + role,
            "Swap in the " +
              role +
              " from " +
              donor.name +
              ". Retain the other mechanisms.",
            "Rebuild the path, verify mounting interfaces and recount motors before selecting.",
            (v) => Studio.replaceRole(v, donor, role),
            role,
          );
      }
    $(".ds-area").innerHTML =
      '<div class="ds-grid">' +
      drafts
        .map(
          ({ v, stat, term, template }, i) =>
            `<article class="panel ds-card"><small>${template ? "Architecture study" : stat.f ? "Burst estimate" : "Mechanism swap"}</small><h3>${safe(v.name)}</h3><div class="ds-pic">${Studio.thumb(v, stat.f && usesArm(v.q) ? 1 - v.q.lift / 108 : 1)}</div><div class="ds-stats">${stat.f ? "<b>" + stat.f.rate.toFixed(1) + " BPS</b> · " + (stat.f.period ? stat.f.period.toFixed(2) + " s" : "stalled") + " · " + (v.q.assist ? v.q.lift : 0) + "° lift" : "<b>" + v.dof + " axes</b> · " + v.motors + " motors · " + stat.over.length + " overlap flags"}</div><p>${safe(v.reason)}</p><div class="ds-test"><b>First test</b> ${safe(v.risk)}</div><div class="ds-foot"><button class="btn" onclick="Desk.branch(${i})">Open comparison</button><button class="text-link" onclick="Desk.lookup('${term}')">Find evidence</button></div></article>`,
        )
        .join("") +
      "</div>";
  }
  function branch(i) {
    if (B().list.length >= 48)
      return toast(
        "The board is full. Export a copy and remove an unused concept.",
      );
    const c = drafts[i].v;
    Studio.commit(() => Studio.append(c), true);
    Studio.compare();
    tab("home");
  }
  function meeting() {
    const c = active(),
      stat = Studio.stats(c),
      items = issueList(c),
      pending = items.filter((x) => x.status !== "Resolved");
    const blockers = pending.filter((x) => x.priority === "Blocker");
    const badge = blockers.length
      ? "Hold · " + blockers.length + " blockers"
      : pending.length
        ? pending.length + " open items"
        : items.length
          ? "Tracked items resolved"
          : "Awaiting review";
    const info = stat.f
      ? "<b>" +
        stat.f.rate.toFixed(1) +
        " BPS</b> · " +
        stat.f.hits +
        "/" +
        stat.f.N +
        " estimated entries"
      : Studio.sweep(c).pairs.length + " contact candidates across 55 poses";
    return `<section class="meeting panel"><div class="ds-top"><div><small>Studio review</small><h2>${safe(c.name)}</h2></div>${switcher()}<button class="btn" onclick="window.print()">Print / PDF</button><button class="btn primary" onclick="Desk.attach()">Attach to brief</button></div>
 <div class="ds-split"><div class="ds-pic">${Studio.thumb(c)}</div><div><div class="ds-line">${info} · ${c.dof} axes · ${c.motors} motors</div><b>${safe(c.reason)}</b><p>${safe(c.risk)}</p><div class="actions"><button class="text-link" onclick="tab('home')">Inspect model</button><button class="text-link" onclick="Desk.go('pins')">${pins(c).length} pinned references</button></div></div></div>
 <div class="ds-top"><h3>Decision log</h3><b class="ds-badge ${blockers.length ? "warn" : ""}">${badge}</b></div>
 ${items.map((o, i) => `<div class="ds-issue"><div><small>${safe(o.priority)} · ${safe(o.owner)} · ${safe(o.status)}</small><h3>${safe(o.issue)}</h3><p>${safe(o.test)}</p>${o.result ? "<b>Reported · " + safe(o.result) + "</b>" : ""}</div><button class="btn" onclick="Desk.change(${i})">${o.status === "Resolved" ? "Reopen" : "Record outcome"}</button></div>`).join("")}
 <form class="ds-form" onsubmit="Desk.log(event)"><input required maxlength="240" name="issue" aria-label="Design issue" placeholder="Issue or decision"><input required name="test" maxlength="360" aria-label="Acceptance test" placeholder="Acceptance test and threshold"><input required name="person" maxlength="80" aria-label="Owner" placeholder="Owner"><select name="priority" aria-label="Severity"><option>Question</option><option>Risk</option><option>Blocker</option></select><button class="btn primary">Add item</button></form>
 <div class="ds-print">${pins(c)
   .map((x) => "<p>" + safe(x.rid + " · " + x.title + " · " + x.url) + "</p>")
   .join("")}</div>
 <dialog id="ds-outcome"><form method="dialog"><h2>Record outcome</h2><textarea required maxlength="800" rows="5" placeholder="What happened? Include the measurement, units and decision."></textarea><div class="actions"><button class="btn" type="button" onclick="this.closest('dialog').close()">Cancel</button><button class="btn primary">Resolve item</button></div></form></dialog></section>`;
  }
  function log(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget),
      c = active(),
      items = issueList(c);
    if (["issue", "test", "person"].some((k) => !form.get(k).trim()))
      return toast("Enter the question, test and owner.");
    modify(
      () =>
        (c.reviewItems = [
          ...items,
          {
            issue: form.get("issue"),
            owner: form.get("person"),
            priority: form.get("priority"),
            test: form.get("test"),
            status: "Open",
          },
        ]),
    );
    render();
  }
  function change(i) {
    const c = active(),
      items = issueList(c),
      x = items[i];
    function set(status, result) {
      modify(() => {
        c.reviewItems = items;
        x.status = status;
        x.result = result;
      });
      render();
    }
    if (x.status === "Resolved") return set("Reopened", x.result);
    const d = $("#ds-outcome");
    d.showModal();
    d.querySelector("form").onsubmit = (e) => {
      e.preventDefault();
      const text = d.querySelector("textarea").value.trim();
      if (text) {
        d.close();
        set("Resolved", text);
      }
    };
  }
  const dossierPage = robotDetail;
  robotDetail = function (a) {
    const text = dossierPage(a);
    if (!a) return text;
    let k = 0;
    return text.replace(/<div class="mechanism-chapter">/g, (tag) => {
      const ref = a.id + "#" + k++;
      return (
        tag +
        (byId.has(ref)
          ? '<button class="btn small ds-pin" onclick="Desk.pin(\'' +
            ref +
            "',this)\">" +
            (pins(active()).some((x) => x.ref === ref)
              ? "Unpin"
              : "Pin to concept") +
            "</button>"
          : "")
      );
    });
  };
  const agentPage = agent;
  agent = function () {
    agentPage();
    if (document.body)
      $("#view .workspace-heading")?.insertAdjacentHTML(
        "afterend",
        Evidence.panel(),
      );
    if (document.body)
      $("#view .panel")?.insertAdjacentHTML(
        "beforeend",
        '<details><summary>Engineering decision standard</summary><p style="white-space:pre-wrap">' +
          safe(DB.reviewRules) +
          "</p></details>",
      );
  };
  const report = runContent;
  runContent = function (j, rs, ims) {
    const content = report(j, rs, ims);
    if (!["overview", "recommendation"].includes(WB.section)) return content;
    const rows = j.results?.[1]?.comparison;
    const review = j.assets?.["design-review.html"]
      ? '<div class="panel ds-top"><h3>Engineering review sheet</h3>' +
        assetButton(j, "design-review.html", "Download printable report") +
        "</div>"
      : "";
    const leads =
      j.stage > 0 && j.decisions?.priorities
        ? Evidence.map(j).map((a) => ({
            outcome: a.outcome,
            candidates: a.picks.map((x) => ({
              robot_id: x.robot,
              title: x.title,
            })),
          }))
        : j.taskEvidence?.actions;
    const evidence =
      j.stage !== 1 && leads?.length
        ? '<details class="panel ds-matrix"><summary>Database leads by task · ' +
          leads.length +
          "</summary><p>Matched by function after priority approval. These suggestions require source review.</p>" +
          leads
            .map(
              (a) =>
                "<h3>" +
                safe(a.outcome) +
                "</h3>" +
                (a.candidates.length
                  ? a.candidates
                      .map(
                        (r) =>
                          '<p><button class="text-link" onclick="Desk.lookup(this.dataset.team)" data-team="' +
                          safe(r.robot_id) +
                          '">' +
                          safe(r.robot_id) +
                          "</button> · " +
                          safe(r.title) +
                          "</p>",
                      )
                      .join("")
                  : "<p>No close matches. Search manually.</p>"),
            )
            .join("") +
          "</details>"
        : "";
    return (
      review +
      Atlas.audit(j) +
      content +
      evidence +
      (!rows?.length
        ? ""
        : `<section class="panel ds-matrix"><h2>Architecture sensitivity</h2><p>${safe(rows[0].metric)} · ${safe(rows[0].unit)} · ${safe(rows[0].direction)} preferred</p>${rows.map((x) => `<details><summary>${safe(j.results[1].architecture_options.find((o) => o.id === x.option_id)?.family)} &nbsp; ${safe(x.nominal)} → ${safe(x.adverse)} <small>nominal → adverse</small></summary><p>${safe(x.basis)}</p><p>${safe(x.uncertainty)}</p><b>Decision test</b> ${safe(x.flip_test)}</details>`).join("")}</section>`)
    );
  };
  return {
    explore,
    meeting,
    go,
    attach,
    choose,
    pin,
    branch,
    log,
    change,
    decision,
    result: (i) => results[i],
    more: () => {
      limit += 9;
      find();
    },
    search: (q) => {
      limit = 9;
      find(q);
    },
    reset: () => {
      year = query = "";
      kind = "all";
      go("sources");
    },
    lookup: (q) => {
      year = "";
      kind = "all";
      query = q;
      go("sources");
    },
    filter: (k, v) => {
      if (k === "year") year = v;
      else kind = v;
      limit = 9;
      find();
    },
  };
})();
