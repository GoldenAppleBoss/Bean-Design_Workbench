// Restore shared archive members only when the user opens or downloads a run.
async function materializeStudy(files) {
  const digest = async (bytes) =>
    Array.from(
      new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
      (n) => n.toString(16).padStart(2, "0"),
    ).join("");
  const [inputs, study, manual] = await Promise.all(
    [files.run.url, files.study.url, files.run.manual].map(async (url, i) => {
      const bytes = await hostRead(url);
      if ((await digest(bytes)) !== files.run.checksums[i])
        throw Error("Study file is incomplete. Reload and retry.");
      return bytes;
    }),
  );
  const extra = fflate.unzipSync(inputs),
    common = fflate.unzipSync(study);
  const { names, info } = JSON.parse(
    new TextDecoder().decode(extra["_manifest.json"]),
  );
  const contents = Object.fromEntries(
    names.map((k) => [
      k,
      k === "design.zip" ? [study, { level: 0 }] : extra[k] || common[k],
    ]),
  );
  const archive = fflate.zipSync(contents, { level: 4 });
  info.archive_sha256 = await digest(archive);
  return fflate.zipSync({
    "run.json": new TextEncoder().encode(JSON.stringify(info)),
    "files.zip": [archive, { level: 0 }],
    "manual.bin": [manual, { level: 0 }],
  });
}
function HeroStudy(data, compact = false) {
  const name = compact ? "Lowline" : "Relay",
    owner = name + "Study",
    count = compact ? 363 : 399;
  const { files, designs, options, cases, choices, drives, rollers } = data;
  const modes = [
    "Shot cycle",
    "Assembly",
    "Packaging",
    "Designs & cases",
    "Drive checks",
    "Files",
  ];
  async function downloadRun(button) {
    const old = button.textContent;
    button.disabled = true;
    button.textContent = "Preparing backup…";
    try {
      downloadBlob(
        await materializeStudy(files),
        files.run.name,
        "application/zip",
      );
    } catch (e) {
      toast(e.message);
    } finally {
      button.disabled = false;
      button.textContent = old;
    }
  }
  const file = (k) =>
    k === "run"
      ? `<button class="btn" onclick="${owner}.downloadRun(this)">${esc(files.run.name)}</button>`
      : `<a class="btn" onclick="Hub.downloadStep(this,event)" href="${files[k].url}" download="${files[k].name}">${esc(files[k].name)} · ${(files[k].size / 1e6).toFixed(2)} MB</a>`;
  const card = (title, text) =>
    `<article><h3>${esc(title)}</h3>${text}</article>`;
  const viewer = (
    k,
  ) => `<iframe title="${name} ${k === "shot" ? "shot animation" : "assembly viewer"}" src="${files[k].url}" allowfullscreen></iframe>
 <div class="rl-row"><p>${k === "shot" ? "Play the full cycle, or scrub through a handoff. Try Slip to see a miss." : "Pick a part for dimensions. Use Side, Six bubbles and Half view to inspect the queues."}</p><a class="btn" href="${files[k].url}" target="_blank" rel="noopener">Expand<i class="ic ic-out" aria-hidden="true"></i></a></div>
 ${k === "shot" ? `${compact ? "<p>Test the feed interlock with <b>Stopped feed</b> or <b>Drum recovering</b>. Press Shoot, then Play. Release requires 1.2–1.4 m/s entry, both drums within 1% of 2,400 rpm and alignment. The launch-speed menu independently tests the trajectory.</p>" : ""}<details><summary>Model assumptions and limits</summary><p>Six Ø7 in bubbles start in two aligned rows. Prescribed motion represents bumper compression, arm compliance and belt indexing. Releases are 0.42 s apart within each trio. The chassis translates 8.5 in between volleys. This loop omits the trip to a legal shooting position and time to acquire targets.</p><p>Gravity acts from the modeled nip at ${compact ? "15.68 in and 30°" : "22.03 in and 25°"}. The assumed 20 × 20 in test opening is 144 in away with its center ${compact ? "46" : "46.03"} in above the ground. A bubble clears when its center crosses within ±6.5 in of center. The assumed opening and rise need field confirmation. Drag, spin, contact forces, motor recovery and field scoring are excluded. The default velocity is solved for the center.</p></details>` : ""}`;
  function packaging() {
    if (compact) return LowPackaging(card);
    return `<div class="rl-grid">
 ${card("01   •   Over the bumper", `<p>The front bumper stays intact. The center of a 7 in bubble has to rise from 3.5 in on the floor to at least 10.05 in to clear the 6.55 in bumper. Nose and lift start that climb. Corner and transition turn the bubble rearward. Exit assist and crest carry it to the belts.</p><p>One traction motor links the six rollers. A separate drive folds the arm and apron. Six contact locations are a design hypothesis. Compare a simpler intake with a compliant roller and guide against this one for jams, current and missed pickups.</p>`)}
 ${card("02   •   Two powered magazines", `<p>Three 7 in bubbles per side at 7.4 in pitch fit across two parallel runs. A single file of six would need 44 in of straight length. Both lanes rise at the launcher’s 25° angle from a 14 in center height to 22.03 in at release.</p><p>That puts storage above the battery and controls in a 25.75 in square frame. The belts must hold the load uphill. This costs center-of-gravity height and service access but avoids a second lift at the shooter.</p>`)}
 <img src="${files.section.url}" alt="Relay side section showing the inclined path and rear launcher">
 ${card("03   •   One pair of drums", `<p>Each lane has its own feed. Both use the same opposed drums at the back. The 8.5 in lane spacing means the chassis has to aim twice. Each lane sits 4.25 in off center. Swerve lets the robot move sideways while keeping the pitch fixed.</p><p>Team 254’s 2022 robot informed the pickup and launch surfaces. Team 5687’s 2026 conveyor informed the belt spacing. The geometry here is specific to Relay.</p>`)}
 ${card("04   •   What could rule it out?", `<p>Check the modeled 1.67 in entry interference with real foam and arm compliance. Confirm continuous grip over the corner and test a stopped restart. Loaded tip onset is estimated at 0.92 g, below the 1.2 g design screen. Both solid poses include unresolved intersections.</p><p>Time the two aim corrections under defense. A defended cycle above 18 s or fewer than eight legal targets would favor revisiting the simpler single lane.</p>`)}
 </div>`;
  }
  function compare(i = 0) {
    const o = options[i],
      group = cases.filter((c) => c.option_id === o.id);
    return `<div class="rl-tabs">${options.map((a, j) => `<button aria-pressed="${i === j}" onclick="${owner}.compare(${j})">${esc(a.family)}</button>`).join("")}</div>
  <div class="rl-grid">${card("Route & tradeoffs", `<p>${esc(o.piece_path)}</p><p><b>Advantage</b> · ${esc(o.useful_advantage)}</p><p><b>Cost</b> · ${esc(o.cost_and_limit)}</p><p><b>Revisit if</b> · ${esc(o.rejection_condition)}</p>`)}
  ${card("Open an editable layout", designs.map((d, j) => (d.option.replace(/B$/, "") === o.id ? `<button class="btn rl-design" onclick="${owner}.edit(${j})">${compact || j >= 6 ? "Agent study" : j >= 4 ? "Revision 2" : "Initial"} · ${esc(d.name)} · ${d.parts.length} parts<i class="ic ic-out" aria-hidden="true"></i></button>` : "")).join("") + `<p>Opens a copy in Concept Studio. The detailed ${count}-body model is under Assembly.</p>`)}</div>
  <h3>Alliance cases</h3><p>Scenario estimates from the design study. Scores show our alliance first. Expand to see the assumptions and the same partners without this robot.</p>
  ${group.map((c, j) => `<details ${j ? "" : "open"}><summary>${esc({ normal: "Baseline", weak: "Weak partners", offline: "Partner offline", counter: "Counterplay" }[c.case])} &nbsp; · &nbsp; ${c.score.join(" – ")} &nbsp; · &nbsp; ${c.rp} RP</summary><p><b>Partners</b> · ${esc(c.partners.join(" / "))}<br><b>Rivals</b> · ${esc(c.rivals.join(" / "))}<br><b>Without robot</b> · ${c.without.score.join(" – ")} · ${c.without.rp} RP</p><p>${esc(c.basis)}</p></details>`).join("")}
  ${i ? "" : `<h3>Robot library evidence</h3>${compact ? "<details open><summary>2024-1746 · whole-robot packaging</summary><p>" + esc(DB.packaging.reference.observation) + '</p><button class="btn" onclick="openDossier(\'2024-1746\')">Inspect OTTO</button></details>' : ""}${choices.map((c) => `<details><summary>${esc(c.robot_id + " · " + c.task_id + " · " + c.mechanism)}</summary><p>${esc(c.version)} · ${esc(c.transferred_feature)}</p><p>${esc(c.adaptation)} ${esc(c.rival_and_tradeoff)}</p><small>${esc(c.source_id)}</small></details>`).join("")}`}`;
  }
  function checks() {
    return `<h3>Opposed drums · 3 in tires at ${compact ? "2,400" : "2,600"} rpm</h3><p>Energy estimates before drag. Compare the 15% speed drop limit against both loss assumptions. Measure entry speed and wait for wheel recovery before releasing the next bubble.</p>
  <div style="overflow:auto"><table><thead><tr><th>Feed</th><th>Loss factor</th><th>Exit</th><th>Speed drop</th><th>Check</th></tr></thead><tbody>${rollers.map((r) => `<tr><td>${r.feed} m/s</td><td>${r.loss}×</td><td>${r.v.toFixed(2)} m/s</td><td>${r.drop.toFixed(1)}%</td><td>${r.passes ? "Pass" : "Hold"}</td></tr>`).join("")}</tbody></table></div>
  <h3>${drives.length} drive studies</h3><p>Nominal and adverse inputs for each mechanism. Open the five-pass run for the engineering results.</p>
  ${drives.map((d) => `<details><summary>${esc(d.body)} · ${esc(d.basis.split(".")[0])} · ${esc(d.motor)}</summary><p>${esc(d.basis)}</p><p>Ratios · ${d.reductions.join(" / ")} &nbsp; · &nbsp; ${d.voltage} V &nbsp; · &nbsp; ${d.other_A} A concurrent</p></details>`).join("")}`;
  }
  function downloads() {
    return `<div class="rl-grid">${[
      ["Workbench study", "run", "study", "layout", "clearance", "cases"],
      ["Offline players", "shot", "cad"],
      ["Solid models & geometry", "working", "stowed", "master", "hinges"],
      [
        "Engineering inputs & contacts",
        "drives",
        "rollers",
        "analysis",
        "feed",
        "sweep",
        "contacts",
        "folded",
      ],
    ]
      .map(([title, ...keys]) =>
        card(
          title,
          `<div class="actions">${keys
            .filter((k) => files[k])
            .map(file)
            .join("")}</div>`,
        ),
      )
      .join(
        "",
      )}</div><p>The .bean backup includes the original manual. The Workbench archive includes the pose drawings. The two separate STEP assemblies each contain ${count} solids. Contact tables include intentional overlaps and unresolved interfaces. Concept review only.</p>`;
  }
  function show(i = 0) {
    document
      .querySelectorAll("#rl-nav button")
      .forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    $("#rl-panel").innerHTML = [
      () => viewer("shot"),
      () => viewer("cad"),
      packaging,
      compare,
      checks,
      downloads,
    ][i]();
  }
  function edit(i) {
    const d = designs[i],
      origin = name + " layout " + i;
    const existing = Studio.board().list.findIndex((c) => c.origin === origin);
    const copy = Studio.validate({
      ...structuredClone(d),
      origin,
      id: crypto.randomUUID(),
      note: "",
    });
    tab("home");
    if (existing >= 0) Studio.choose(existing);
    else Studio.commit(() => Studio.append(copy), true);
  }
  async function run(button) {
    button.disabled = true;
    button.textContent = "Opening run…";
    try {
      const id = compact ? LOW.runId : "886e4817a78842cc";
      if ((await Plan.list()).some((r) => r.id === id)) await openRun(id);
      else
        await Plan.restore(
          new File([await materializeStudy(files)], files.run.name),
        );
    } catch (e) {
      toast(e.message);
    } finally {
      button.disabled = false;
      button.textContent = "Open five-pass run";
    }
  }
  function render() {
    $("#view").innerHTML =
      heading(
        "1833 " + name,
        compact
          ? "Hero Heist · Mystic / 24″ stowed · 6 bubbles · 3 rollers"
          : "Hero Heist · Mystic / Six-bubble concept",
        `<div class="actions"><button class="btn" onclick="tab('architecture')">Compare heights</button> <button class="btn primary" onclick="${owner}.run(this)">Open five-pass run</button></div>`,
      ) +
      `<div class="rl-tabs" id="rl-nav">${modes.map((m, i) => `<button onclick="${owner}.show(${i})">${m}</button>`).join("")}</div><section id="rl-panel"></section>`;
    show();
  }
  return {
    render,
    show,
    run,
    edit,
    downloadRun,
    compare: (i) => ($("#rl-panel").innerHTML = compare(i)),
  };
}
const RelayStudy = HeroStudy(RELAY_DATA),
  LowlineStudy = HeroStudy(LOW, true);
