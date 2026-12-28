// An offline handoff for a modeller with access to the team's Onshape workspace.
// Report checks concern data consistency. They cannot prove that a document exists.
const Native = (() => {
  const format = "bean.onshape.1",
    maxBytes = 2 * 1024 * 1024;
  const tests = [
    [
      "BP-70",
      "Active torque path",
      "Trace every drive to the piece with suppressed parts visible.",
    ],
    [
      "BP-71",
      "Transmission geometry",
      "Record pitch, center distances, calculated values and differences.",
    ],
    [
      "BP-72",
      "Regeneration",
      "Run the error filter. Record failed connectors, mates and features.",
    ],
    [
      "BP-73",
      "Mass and CG",
      "Check materials, subsystem scope, moving masses and extended CG.",
    ],
    [
      "BP-74",
      "Game piece path",
      "Dimension each contact, compression and transfer in section.",
    ],
    [
      "BP-75",
      "Impact and service",
      "Identify first contact and time replacement of exposed parts.",
    ],
    [
      "BP-76",
      "Mechanical stops",
      "Show both physical stops and load paths at travel limits.",
    ],
    [
      "BP-77",
      "Poses and travel",
      "Name configurations and sweep intermediate poses for clearance.",
    ],
    [
      "BP-78",
      "Tension adjustment",
      "Identify adjustment, lock and termination for every flexible drive.",
    ],
    [
      "BP-79",
      "Loaded testing",
      "Report actual test conditions, cycles, failures and acceptance threshold.",
    ],
  ];
  const perConcept = new Map(),
    session = new Map();
  const briefJobs = [
    "Build a native KrayonCAD assembly",
    "Revise an existing assembly",
    "Review this concept",
  ];
  const jobs = [
    "Build one native, mated KrayonCAD assembly. Check the motion path and document unresolved interfaces.",
    "Revise the linked assembly against this concept. Preserve unaffected components and record each change.",
    "Review the concept, rank failure modes and identify the most useful physical test.",
  ];
  const active = () => {
    const b = Studio.board();
    return b.list[b.i];
  };
  const key = (c) => format + "." + c.id;
  const check = (ok, message) => {
    if (!ok) throw Error(message);
  };
  const fmt = (x) => String(+x.toFixed(3)),
    json = (x) => JSON.stringify(x, null, 2);
  const download = (x, name) =>
    downloadBlob(json(x), name + ".json", "application/json");
  const put = (files, name, x) =>
    (files["onshape/" + name] = new TextEncoder().encode(
      typeof x === "string" ? x : json(x),
    ));
  function address(value) {
    const hint =
      "Use an HTTPS Onshape assembly tab URL with document, workspace or version, and element IDs.";
    check(typeof value === "string" && value.length <= 4096, hint);
    let u;
    try {
      u = new URL(value.trim());
    } catch {
      throw Error(hint);
    }
    const path = u.pathname.match(
      /^\/documents\/([a-z0-9]{24})\/(w|v)\/([a-z0-9]{24})\/e\/([a-z0-9]{24})\/?$/i,
    );
    check(
      path &&
        u.protocol === "https:" &&
        !u.username &&
        !u.password &&
        !u.port &&
        /^[a-z0-9][a-z0-9-]*\.onshape\.com$/.test(u.hostname),
      hint,
    );
    // Preserve a configuration when present. Other sharing parameters and fragments are private.
    const config = u.searchParams.get("configuration");
    u.search = "";
    u.hash = "";
    if (config) u.searchParams.set("configuration", config);
    return {
      url: u.href,
      versioned: path[2].toLowerCase() === "v",
      document: path[1],
      element: path[4],
    };
  }

  // The revision is a deterministic change detector. It is not a security token.
  function revision(c, parts = Studio.output(c)) {
    const text = JSON.stringify([
      c.frame,
      c.revision,
      c.path,
      c.dof,
      c.motors,
      c.parts.map((p) => p.hinge),
      Object.entries(c.q || {}).sort(([a], [b]) =>
        a < b ? -1 : a > b ? 1 : 0,
      ),
      parts,
    ]);
    let a = 2166136261,
      b = 5381;
    for (let i = 0; i < text.length; i++) {
      const ch = text.charCodeAt(i);
      a = Math.imul(a ^ ch, 16777619);
      b = Math.imul(b, 33) ^ ch;
    }
    return [a, b].map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
  }
  const motionLabels = {
    revolute: "Revolute candidate",
    slider: "Slider candidate",
    fixed: "Stationary in sweep",
    other: "Inspect linkage",
  };
  const vectors = (a, b) => a.map((x, i) => x - b[i]),
    norm = (v) => Math.hypot(...v);
  // Infer a single Y-axis pivot only if it predicts all sampled centers and angles.
  // Rollers may spin even with fixed centers. Never infer a rigid constraint from that alone.
  function motion(samples) {
    const first = samples[0],
      last = samples.at(-1),
      d = vectors(last.xyz, first.xyz);
    const angle = ((last.ry - first.ry) * Math.PI) / 180,
      s = Math.sin(angle),
      v = 1 - Math.cos(angle);
    const travel = norm(d),
      angular = samples.some((p) => Math.abs(p.ry - first.ry) > 0.001);
    if (!angular) {
      if (samples.every((p) => norm(vectors(p.xyz, first.xyz)) < 0.001))
        return { kind: "fixed" };
      if (travel > 0.001) {
        const axis = d.map((x) => x / travel),
          projection = (p) =>
            vectors(p.xyz, first.xyz).reduce((n, x, i) => n + x * axis[i], 0);
        const stroke = samples.map(projection);
        if (
          samples.every(
            (p, i) =>
              norm(
                vectors(
                  vectors(p.xyz, first.xyz),
                  axis.map((x) => x * stroke[i]),
                ),
              ) < 0.002,
          )
        ) {
          return {
            kind: "slider",
            axis: axis.map((x) => +x.toFixed(6)),
            stroke_in: +(Math.max(...stroke) - Math.min(...stroke)).toFixed(4),
          };
        }
      }
    } else if (v > 0.00001) {
      const [x, , z] = first.xyz;
      const px = x + (v * d[0] + s * d[2]) / (2 * v),
        pz = z + (-s * d[0] + v * d[2]) / (2 * v);
      const err = samples.map((p) => {
        const r = ((p.ry - first.ry) * Math.PI) / 180,
          cs = Math.cos(r),
          sn = Math.sin(r);
        return norm(
          vectors(p.xyz, [
            px + (x - px) * cs + (z - pz) * sn,
            first.xyz[1],
            pz + (z - pz) * cs - (x - px) * sn,
          ]),
        );
      });
      if (Math.max(...err) < 0.002)
        return {
          kind: "revolute",
          axis: "Y",
          pivot_xz_in: [px, pz].map((n) => +n.toFixed(4)),
          sweep_deg: [
            Math.min(...samples.map((p) => p.ry)),
            Math.max(...samples.map((p) => p.ry)),
          ],
        };
    }
    return { kind: "other" };
  }
  // Shared motion is an assembly-planning lead, never an instruction to fasten.
  // Match the entire sampled displacement, so two drives crossing at the same endpoint stay distinct.
  function motionGroups(rows) {
    const groups = new Map(),
      counter = { revolute: 0, slider: 0 };
    for (const row of rows) {
      const h = row.pose_hint,
        first = row.poses[0];
      if (!Object.hasOwn(counter, h.kind)) continue;
      const revolute = h.kind === "revolute";
      const path = revolute
        ? row.poses.map((p) => fmt(p.ry - first.ry))
        : row.poses.map((p) => vectors(p.xyz, first.xyz).map(fmt));
      const id = JSON.stringify([h.kind, h.pivot_xz_in?.map(fmt), path]);
      if (!groups.has(id)) {
        const label = (revolute ? "R" : "S") + ++counter[h.kind];
        const travel = revolute
          ? fmt(h.sweep_deg[1] - h.sweep_deg[0]) + "°"
          : fmt(h.stroke_in) + " in";
        groups.set(id, {
          id: label,
          kind: h.kind,
          travel,
          example: row.id,
          envelopes: [],
        });
      }
      const set = groups.get(id);
      row.motion_group = set.id;
      set.envelopes.push(row.id);
    }
    return [...groups.values()];
  }
  function plan(c) {
    const parts = Studio.output(c),
      source = Studio.source(c),
      ticks = Array.from({ length: 9 }, (_, i) => i / 8);
    const frames = ticks.map(
      (t) => new Map(Studio.fixed(c, t).parts.map((p) => [p.id, p])),
    );
    const originals = new Map(source.parts.map((b) => [b.id, b]));
    check(
      parts.length && parts.length === originals.size,
      "Check the concept for duplicate envelope IDs.",
    );
    const rows = parts.map((p) => {
      const raw = originals.get(p.id);
      const samples = frames.map((frame) => {
        const item = frame.get(p.id);
        return {
          xyz: item.center.map((n) => +(n / 25.4).toFixed(5)),
          ry: +item.angles[1].toFixed(5),
        };
      });
      check(
        samples.every((p) => [...p.xyz, p.ry].every(Number.isFinite)),
        "Nonfinite pose in " + p.id + ".",
      );
      const hint = motion(samples),
        axis = { wheel: "X", roller: "Y", post: "Z" }[p.shape];
      return {
        id: p.id,
        name: p.name,
        role: p.role,
        shape: p.shape,
        size_in: p.size,
        local_axis: axis,
        material: raw.material,
        pose_hint: hint,
        poses: hint.kind === "fixed" ? [samples[0]] : samples,
      };
    });
    const keep = (items) =>
      (items || []).filter((r) => r.bodies?.every((id) => originals.has(id)));
    return {
      concept_id: c.id,
      revision: revision(c, parts),
      name: c.name,
      units: "inches and degrees",
      datum:
        "Frame center at the floor, Z up. Confirm intake side against the path.",
      frame_in: c.frame,
      mechanism_dof_budget: c.dof,
      motor_budget: c.motors,
      piece_path_in: c.path,
      sample_fractions: ticks,
      pose_definition:
        "XYZ center, rotation about Y. A single row means stationary in this sweep. Axis is local cylinder geometry only. Pivots and slides are candidates derived from samples, with a 0.002 inch center tolerance.",
      motion_groups: motionGroups(rows),
      rows,
      reference_drive_leads: keep(source.drives),
      reference_interfaces: keep(source.interfaces),
      review_checks: tests.map(([id, name, measure]) => ({
        id,
        name,
        measure,
      })),
    };
  }
  function template(p) {
    return {
      format,
      concept_id: p.concept_id,
      revision: p.revision,
      assembly_url: "",
      reviewer: "",
      changes: "",
      single_native_assembly: false,
      ground: "",
      instances: [],
      mates: [],
      checks: p.review_checks.map(({ id, name }) => ({
        id,
        name,
        status: "pending",
        evidence: "",
      })),
      open_items: [],
    };
  }
  function csv(p) {
    const quote = (v) =>
      typeof v === "string"
        ? '"' + v.replace(/^([\s]*[=+@-])/, "'$1").replaceAll('"', '""') + '"'
        : v;
    const rows = p.rows.map((r) => {
      const h = r.pose_hint,
        a = r.poses[0],
        b = r.poses.at(-1);
      return [
        r.id,
        r.name,
        r.role,
        r.shape,
        ...r.size_in,
        ...a.xyz,
        a.ry,
        ...b.xyz,
        b.ry,
        h.kind,
        h.pivot_xz_in?.[0] ?? "",
        h.pivot_xz_in?.[1] ?? "",
        h.stroke_in ?? "",
        r.motion_group || "",
      ];
    });
    return (
      "id,name,role,shape,x_in,y_in,z_in,start_x_in,start_y_in,start_z_in,start_ry_deg,end_x_in,end_y_in,end_z_in,end_ry_deg,pose_hint,pivot_x_in,pivot_z_in,stroke_in,motion_group\r\n" +
      rows.map((r) => r.map(quote).join(",")).join("\r\n")
    );
  }
  const guide = `Read request.txt and the parent START-HERE.txt first. For an analysis-only request, return findings. For a build or revision, use the following native assembly workflow.

Open the authorized Onshape workspace. Confirm the team's KrayonCAD guide, actual block library, manual and sketch. If blocked, report what is missing. Never invent a model or fabricate records to pass the checks.

Use assembly-plan.json to trace envelopes to concept.json. Group parts into configurable KrayonCAD blocks based on the real mechanism. Do not turn each envelope into a solid. Confirm actual interfaces, vendor dimensions and roller spin. The sampled poses describe layout intent only. Motion groups share sampled transforms to roughly 0.001 inch or degree. Confirm the physical link before grouping instances. Recheck reference drive and interface leads on edited designs. Reconstruct a grounded assembly with physical mate connectors, verify all intended degrees of freedom, check for suppressed components and run the complete pose sweep.

Return one completed copy of return-template.json for the assembly. Preserve format, concept_id and revision. Include a reviewer name, change summary and real assembly tab URL. Prefer a fixed version. Workspace URLs stay on hold. Mark single_native_assembly true only for one native assembly of configurable KrayonCAD blocks joined by mates, with no STEP or generated substitute.

For instances, supply an array of objects with the fields id (unique instance label), block (KrayonCAD block and source revision), configuration (actual option values as text) and envelopes (array of matching row IDs). Assign each envelope to one primary instance, grouping multiple envelopes as appropriate. Extra hardware can have an empty envelopes array. Use the grounded instance ID as ground.

For mates, supply an array of objects with the fields name (unique mate label), type (Onshape mate type), from and to (distinct instance IDs), connector_a and connector_b (matching named connectors or locations). Connect each instance to ground through the assembly. Include all mates. A connected graph alone does not establish correct kinematics.

For each BP check supply status as pass, fail, pending or n/a. Support each decision with evidence, location and units as appropriate. Justify n/a. BP-72, BP-77 and BP-79 require actual passes to close. Unmeasured testing stays pending. List open_items as an array of unresolved issues in plain text. Return known gaps honestly. A return is a reviewer record only.`;
  function augment(files, c, fields) {
    const target = fields.target?.trim() ? address(fields.target) : null;
    if (fields.job === briefJobs[1])
      check(
        target && !target.versioned,
        "A revision needs an editable Onshape workspace tab URL (/w/).",
      );
    const p = plan(c);
    p.job = fields.job;
    p.target_workspace = target?.url;
    put(files, "assembly-plan.json", p);
    put(files, "envelopes.csv", csv(p));
    put(files, "return-template.json", template(p));
    put(files, "README.txt", guide);
    const root = "START-HERE.txt";
    files[root] = new TextEncoder().encode(
      new TextDecoder().decode(files[root]) +
        "\nRead onshape/README.txt for the native assembly plan and return format. Use only the authorized workspace.\n",
    );
  }

  function inspect(data, p, c) {
    check(
      data?.format === format,
      "Use the completed return-template.json from a BEAN native CAD brief.",
    );
    check(
      data.concept_id === p.concept_id,
      "This record belongs to another concept. Select the original concept first.",
    );
    check(
      data.revision === p.revision,
      "The geometry or settings changed. Reopen the matching revision or export an updated brief.",
    );
    check(
      data.single_native_assembly === true,
      "The builder must confirm one native, mated KrayonCAD assembly.",
    );
    const url = address(data.assembly_url);
    const text = (value, field, max = 240) => {
      check(
        typeof value === "string" && value.trim() && value.length <= max,
        "Check " + field + " (required, up to " + max + " characters).",
      );
      return value.trim();
    };
    const array = (value, field, max, min = 0) => {
      check(
        Array.isArray(value) && value.length >= min && value.length <= max,
        "Check " + field + " (expected " + min + "–" + max + " entries).",
      );
      return value;
    };
    const result = {
      format,
      concept_id: p.concept_id,
      revision: p.revision,
      single_native_assembly: true,
      assembly_url: url.url,
      reviewer: text(data.reviewer, "reviewer"),
      changes: text(data.changes, "change summary", 4000),
      ground: text(data.ground, "grounded instance"),
    };
    const graph = new Map(),
      missing = new Set(p.rows.map((r) => r.id)),
      labels = new Set();
    result.instances = array(data.instances, "instances", 3000, 2).map(
      (instance, i) => {
        const row = "instance " + (i + 1),
          id = text(instance?.id, row + " ID");
        check(!graph.has(id), "Repeated instance ID " + id + ".");
        graph.set(id, []);
        const envelopes = array(
          instance.envelopes,
          row + " envelopes",
          p.rows.length,
        ).map((v) => {
          check(
            typeof v === "string" && missing.delete(v),
            "Unknown or repeated envelope on " + row + ".",
          );
          return v;
        });
        return {
          id,
          block: text(instance.block, row + " block", 600),
          configuration: text(
            instance.configuration,
            row + " configuration",
            2000,
          ),
          envelopes,
        };
      },
    );
    check(
      graph.has(result.ground),
      "Ground must reference an actual instance ID.",
    );
    result.mates = array(data.mates, "mates", 8000, 1).map((mate, i) => {
      const row = "mate " + (i + 1),
        name = text(mate?.name, row + " name"),
        from = text(mate.from, row + " from"),
        to = text(mate.to, row + " to");
      check(!labels.has(name), "Repeated mate name " + name + ".");
      labels.add(name);
      check(
        from !== to && graph.has(from) && graph.has(to),
        "Check both instance IDs for " + row + ".",
      );
      graph.get(from).push(to);
      graph.get(to).push(from);
      return {
        name,
        from,
        to,
        type: text(mate.type, row + " type"),
        connector_a: text(mate.connector_a, row + " connector A", 600),
        connector_b: text(mate.connector_b, row + " connector B", 600),
      };
    });
    const reached = new Set([result.ground]);
    for (const id of reached)
      for (const next of graph.get(id)) reached.add(next);
    const checks = array(
      data.checks,
      "release checks",
      tests.length,
      tests.length,
    );
    result.checks = tests.map(([id, name]) => {
      const item = checks.find((x) => x?.id === id);
      check(
        item && ["pass", "pending", "fail", "n/a"].includes(item.status),
        "Check the result for " + id + ".",
      );
      const evidence =
        item.status === "pending" && !item.evidence
          ? ""
          : text(item.evidence, id + " evidence", 4000);
      return { id, name, status: item.status, evidence };
    });
    result.open_items = array(data.open_items, "open items", 200).map((x) =>
      text(x, "open item", 1200),
    );
    const open = result.checks.filter(
      (t) =>
        !["pass", "n/a"].includes(t.status) ||
        (t.status === "n/a" && ["BP-72", "BP-77", "BP-79"].includes(t.id)),
    );
    const blockers = (c.reviewItems || []).filter(
      (x) => x?.priority === "Blocker" && x.status !== "Resolved",
    );
    const disconnected = [...graph.keys()].filter((id) => !reached.has(id));
    const gaps = [...result.open_items];
    if (!url.versioned)
      gaps.push(
        "The link points to a changing workspace. Record a version for review.",
      );
    if (missing.size)
      gaps.push(
        missing.size +
          " unmapped envelopes including " +
          [...missing].slice(0, 5).join(", ") +
          ".",
      );
    if (disconnected.length)
      gaps.push(
        disconnected.length +
          " instances without a mate path to ground including " +
          disconnected.slice(0, 4).join(", ") +
          ".",
      );
    if (open.length)
      gaps.push("Checks still open · " + open.map((t) => t.id).join(", "));
    if (blockers.length)
      gaps.push(blockers.length + " unresolved Studio review blockers.");
    return {
      state: gaps.length ? "hold" : "recorded",
      label: gaps.length ? "Review on hold" : "Evidence recorded",
      url: url.url,
      count: tests.length - open.length,
      total: tests.length,
      mapped: p.rows.length - missing.size,
      connected: reached.size,
      report: result,
      gaps,
    };
  }
  function saved(c) {
    if (session.has(key(c))) return session.get(key(c));
    try {
      return JSON.parse(localStorage.getItem(key(c)) || "null");
    } catch {
      return null;
    }
  }
  function status(c, p) {
    const base = {
        state: "pending",
        label: "Awaiting assembly",
        url: "",
        count: 0,
        total: tests.length,
      },
      s = saved(c);
    if (!s) return base;
    try {
      if (!p) {
        const rows = Studio.output(c);
        p = { concept_id: c.id, revision: revision(c, rows), rows };
      }
      if (s.concept_id === c.id && s.revision !== p.revision) {
        return {
          ...base,
          state: "stale",
          label: "Earlier revision",
          report: s,
        };
      }
      return inspect(s, p, c);
    } catch {
      return { ...base, state: "hold", label: "Unreadable record" };
    }
  }
  function store(c, report) {
    const value = JSON.stringify(report);
    check(
      new TextEncoder().encode(value).length <= maxBytes,
      "The return exceeds 2 MiB.",
    );
    try {
      localStorage.setItem(key(c), value);
      session.delete(key(c));
      return true;
    } catch {
      session.set(key(c), report);
      return false;
    }
  }
  function summary(s) {
    if (s.state === "stale")
      return "<p>The saved report covers a different model or setting. Export a new brief to review this revision.</p>";
    if (!s.report)
      return "<p>Send the ZIP and sketch to a builder with access to your Onshape workspace and KrayonCAD library. Import their completed return file here.</p>";
    const r = s.report;
    return `<div class="nc-row"><a class="btn small" target="_blank" rel="noopener noreferrer" href="${esc(s.url)}">Open assembly</a><small>${esc(r.reviewer)} · ${s.count}/${s.total} checks closed</small></div>
   <p>${esc(r.changes)}</p><div class="nc-meta">${s.mapped} mapped envelopes · ${s.connected}/${r.instances.length} instances linked to ground · ${r.mates.length} mates</div>
   ${s.gaps.length ? '<ul class="nc-gaps">' + s.gaps.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" : ""}
   <details><summary>Inspection evidence</summary>${r.checks.map((t) => '<div class="nc-item"><b>' + t.id + " · " + esc(t.name) + " · " + t.status + "</b><p>" + esc(t.evidence || "No evidence supplied") + "</p></div>").join("")}</details>
   <details><summary>Configured instances and mates</summary><div class="nc-list">${r.instances.map((t) => '<div class="nc-item"><b>' + esc(t.id) + (r.ground === t.id ? " · Ground" : "") + "</b> · " + esc(t.block) + "<p>" + esc(t.configuration) + "</p><small>" + esc(t.envelopes.join(", ")) + "</small></div>").join("")}
   ${r.mates.map((t) => '<div class="nc-item"><b>' + esc(t.name) + " · " + esc(t.type) + "</b><p>" + esc(t.from + " (" + t.connector_a + ") / " + t.to + " (" + t.connector_b + ")") + "</p></div>").join("")}</div></details>`;
  }
  const workspaceKey = (c) => "bean.onshape-workspace.1." + c.id;
  function workspace(c) {
    const k = workspaceKey(c);
    try {
      const target = address(session.get(k) || localStorage.getItem(k));
      return target.versioned ? "" : target.url;
    } catch {
      return "";
    }
  }
  function workspaceControls(c) {
    const url = workspace(c);
    return `<details id="nc-workspace">
    <summary>${url ? "Linked workspace" : "Link an existing Onshape workspace"}</summary>
    <form onsubmit="event.preventDefault(); Native.linkWorkspace(this)">
     <label>Editable assembly tab URL<input type="url" required name="assembly" maxlength="4096" placeholder="https://cad.onshape.com/documents/…" value="${esc(url)}"></label>
     <div class="nc-row"><button class="btn small" type="submit">Save link</button>
     ${url ? '<a class="text-link" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">Open workspace</a><button type="button" class="text-link" onclick="Native.linkWorkspace(this.form,true)">Unlink</button>' : ""}</div>
     <p role="status"></p>
    </form>
    <small>The link stays in this browser and pre-fills revision requests. A linked workspace does not close any checks.</small>
   </details>`;
  }
  function linkWorkspace(form, remove = false) {
    const c = active(),
      k = workspaceKey(c),
      output = form.querySelector("[role=status]");
    try {
      const t = remove ? null : address(form.elements.assembly.value);
      check(
        !t?.versioned,
        "Copy the editable workspace tab URL (/w/) instead of a fixed version.",
      );
      const target = t?.url || "",
        previous = workspace(c);
      check(
        previous === form.elements.assembly.defaultValue,
        "The saved link changed elsewhere. Reopen CAD before editing it.",
      );
      try {
        if (remove) localStorage.removeItem(k);
        else localStorage.setItem(k, target);
        session.delete(k);
      } catch {
        check(
          !remove || session.has(k),
          "Unable to remove the saved link in this browser.",
        );
        if (remove) session.delete(k);
        else session.set(k, target);
      }
      const task = $("#nc-brief");
      if (
        !task.elements.target.value ||
        task.elements.target.value === previous
      ) {
        task.elements.target.value = target;
        capture(task);
      }
      $("#nc-workspace").outerHTML = workspaceControls(c);
      const linked = $("#nc-workspace");
      linked.open = true;
      linked.querySelector("[role=status]").textContent = remove
        ? "Unlinked from this concept."
        : session.has(k)
          ? "Session only. Browser storage is full or unavailable."
          : "Workspace linked to this concept.";
    } catch (e) {
      output.textContent = e.message;
    }
  }
  let baseline;
  function receipt(s, c) {
    baseline = JSON.stringify(saved(c));
    return `<div class="nc-row"><h2>Assembly return</h2><span class="nc-status ${s.state}">${s.label}</span></div>
   ${summary(s)}
   ${session.has(key(c)) ? '<p class="nc-warn">Session only. Download a copy before leaving.</p>' : ""}
   <div class="nc-row"><button class="btn" onclick="document.getElementById('nc-file').click()">Import return</button>
    <input id="nc-file" type="file" hidden accept=".json,application/json" onchange="Native.read(this)">
    ${s.report ? '<button class="btn" onclick="Native.exportReport()">Download record</button>' : ""}
    <button class="text-link" onclick="Native.blank()">Return template</button>
   </div>
   <p role="status" id="nc-errors"></p>
   <small>The workbench checks the report against this concept. Open the document to verify the builder’s claims. Save the JSON separately from the board.</small>
   ${workspaceControls(c)}`;
  }
  let current,
    preview,
    serial = 0;
  function capture(form) {
    const f = form.elements,
      job = f.job.selectedIndex;
    perConcept.set(key(active()), {
      job,
      request: f.request.value,
      target: f.target.value,
    });
  }
  function update(form) {
    const f = form.elements,
      i = f.job.selectedIndex;
    if (!f.request.value.trim() || jobs.includes(f.request.value))
      f.request.value = jobs[i];
    f.target.disabled = i !== 1;
    f.target.required = i === 1;
    f.target.closest("label").hidden = i !== 1;
    capture(form);
  }
  function controls(c, p) {
    const d = perConcept.get(key(c)) || {
      job: 0,
      request: c.note?.trim().slice(0, 3000) || jobs[0],
      target: workspace(c),
    };
    return `<div class="nc-row"><h2>Builder brief</h2><span class="nc-status">Rev ${p.revision.slice(0, 8)}</span></div>
   <p>Use one Onshape assembly with configurable KrayonCAD blocks and mates. Keep the game manual and team modeling guide in the authorized workspace.</p>
   <form id="nc-brief" onsubmit="event.preventDefault(); Evidence.cad(this)" oninput="Native.capture(this)">
    <label>Request<select name="job" onchange="Native.update(this)">${briefJobs.map((s, i) => "<option " + (d.job === i ? "selected" : "") + ">" + s + "</option>").join("")}</select></label>
    <label ${d.job === 1 ? "" : "hidden"}>Editable assembly tab URL<input type="url" name="target" placeholder="https://cad.onshape.com/documents/…" maxlength="4096" ${d.job === 1 ? "required" : "disabled"} value="${esc(d.target)}"></label>
    <label>Build notes<textarea name="request" required maxlength="3000" rows="3">${esc(d.request)}</textarea></label>
    <div class="nc-row"><button class="btn primary" type="submit">Export CAD brief</button>
     <button class="text-link" type="button" onclick="Native.planFile()">Assembly plan</button></div>
    <div role="status"></div>
   </form><small>Local ZIP with poses, source packets, decisions and return template. No automatic upload to Onshape or Slack.</small>`;
  }
  function rows(p, q = "", role = "", kind = "") {
    const filtered = p.rows.filter(
      (r) =>
        (!role || r.role === role) &&
        (!kind || r.pose_hint.kind === kind || r.motion_group === kind) &&
        [r.name, r.id, r.role, r.shape]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    );
    const row = (r) => {
      const h = r.pose_hint,
        a = r.poses[0],
        b = r.poses.at(-1),
        xyz = (v) => v.map(fmt).join(", ");
      const note =
        h.kind === "revolute"
          ? "XZ pivot " + xyz(h.pivot_xz_in)
          : h.kind === "slider"
            ? fmt(h.stroke_in) + " in travel"
            : r.local_axis
              ? "Local axis " + r.local_axis
              : "";
      return `<tr><td><b>${esc(r.name)}</b><small>${esc(r.id)} · ${esc(r.role)}</small></td><td>${r.size_in.map(fmt).join(" × ")}<small>${esc(r.shape)}</small></td><td>${xyz(a.xyz)}<small>Y rotation ${fmt(a.ry)}°</small></td><td>${xyz(b.xyz)}<small>Y rotation ${fmt(b.ry)}°</small></td><td>${r.motion_group ? r.motion_group + " · " : ""}${motionLabels[h.kind]}<small>${note}</small></td></tr>`;
    };
    return `<div class="nc-meta" aria-live="polite">${filtered.length} of ${p.rows.length} envelopes · inches · XYZ from the floor at frame center</div>
   ${filtered.length ? '<div class="nc-scroll" tabindex="0"><table><thead><tr><th>Envelope</th><th>Size</th><th>Stowed center</th><th>Working center</th><th>Motion hint</th></tr></thead><tbody>' + filtered.map(row).join("") + "</tbody></table></div>" : "<p>No matches. Try a different role or clear the search.</p>"}`;
  }
  function filter(form) {
    const f = form.elements;
    $("#nc-results").innerHTML = rows(
      current,
      f.query.value,
      f.role.value,
      f.kind.value,
    );
  }
  function panel(c) {
    serial++;
    preview = null;
    const p = (current = plan(c)),
      s = status(c, p);
    const roles = [...new Set(p.rows.map((r) => r.role))],
      moving = p.rows.filter((r) => r.pose_hint.kind !== "fixed").length;
    return `<div class="nc" id="nc">
    <div class="nc-split"><section class="panel">${controls(c, p)}</section>
    <section class="panel" id="nc-record">${receipt(s, c)}</section></div>
    <section class="panel">
     <div class="nc-row"><h2>Assembly scope</h2><button class="btn small" onclick="Native.schedule()">Export CSV</button></div>
     <div class="nc-scope"><div class="nc-pose">${Studio.thumb(c)}</div><div><h3>${esc(c.name)}</h3><div class="nc-meta">${p.rows.length} envelopes · ${roles.length} roles · ${moving} moving · ${p.motion_groups.length} motion groups · ${p.sample_fractions.length} poses</div>
      <p>Filter by shared motion to find parts that may travel on one pivot or slide. Verify supports, spin and compliance before choosing mates.</p>
      <div class="nc-row"><button class="text-link" onclick="tab('home')">Inspect in Studio</button><button class="text-link" onclick="tab('review')">Review decisions</button></div>
     </div></div>
     <form class="nc-filters" oninput="Native.filter(this)" onsubmit="event.preventDefault();Native.filter(this)">
      <input type="search" name="query" placeholder="Search components" aria-label="Search components">
      <select name="role" aria-label="Filter role"><option value="">All roles</option>${roles.map((r) => "<option>" + esc(r) + "</option>").join("")}</select>
      <select name="kind" aria-label="Filter motion"><option value="">All motion</option>${Object.entries(
        motionLabels,
      )
        .map(([id, name]) => '<option value="' + id + '">' + name + "</option>")
        .join("")}
       ${p.motion_groups.length ? '<optgroup label="Motion groups">' + p.motion_groups.map((g) => '<option value="' + g.id + '">' + g.id + " · " + g.travel + " · " + g.envelopes.length + " envelopes</option>").join("") + "</optgroup>" : ""}</select>
     </form><div id="nc-results">${rows(p)}</div>
     <details><summary>What the builder checks</summary>${tests.map(([id, name, measure]) => '<div class="nc-item"><b>' + id + " · " + name + "</b><p>" + measure + "</p></div>").join("")}<button class="text-link" onclick="Evidence.guide()">Download Cooper’s guide</button></details>
    </section>
    <dialog id="nc-preview" aria-labelledby="nc-review-title"><h2 id="nc-review-title">Review the return</h2>
     <div id="nc-summary"></div><p>Saving replaces the local assembly record for this concept. Download the previous record first to keep it.</p>
     <div class="nc-row"><button class="btn" onclick="this.closest('dialog').close()">Cancel</button><button class="btn primary" onclick="Native.accept()">Save record</button></div>
    </dialog>
   </div>`;
  }
  async function read(input) {
    const file = input.files?.[0];
    if (!file) return;
    const ticket = ++serial,
      target = $("#nc-errors");
    input.value = "";
    target.textContent = "Checking return…";
    preview = null;
    try {
      check(
        file.size > 0 && file.size <= maxBytes,
        "Choose a nonempty JSON file up to 2 MiB.",
      );
      const text = await file.text();
      if (ticket !== serial || !target.isConnected) return;
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw Error("The return must be a readable JSON file.");
      }
      const c = active(),
        r = inspect(data, plan(c), c);
      preview = r.report;
      target.textContent = "";
      $("#nc-summary").innerHTML =
        '<span class="nc-status ' +
        r.state +
        '">' +
        r.label +
        "</span>" +
        summary(r);
      $("#nc-preview").showModal();
    } catch (e) {
      if (ticket === serial) target.textContent = e.message;
    }
  }
  function accept() {
    $("#nc-preview").close();
    try {
      const c = active(),
        r = inspect(preview, plan(c), c);
      check(
        JSON.stringify(saved(c)) === baseline,
        "This assembly record changed in another tab. Reopen CAD before replacing it.",
      );
      store(c, r.report);
      preview = null;
      $("#nc-record").innerHTML = receipt(r, c);
    } catch (e) {
      $("#nc-errors").textContent = e.message;
    }
  }
  return {
    panel,
    status,
    augment,
    workspace,
    linkWorkspace,
    capture,
    update,
    filter,
    read,
    accept,
    exportReport: () => download(saved(active()), "BEAN-assembly-record"),
    blank: () => download(template(current), "return-template"),
    planFile: () => download(current, "assembly-plan"),
    schedule: () =>
      downloadBlob(csv(current), "envelopes.csv", "text/csv;charset=utf-8"),
    plan,
    inspect,
    address,
    template,
    motion,
    revision,
    csv,
  };
})();
