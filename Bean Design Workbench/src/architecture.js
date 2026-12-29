const Architecture = (() => {
  function choices(value) {
    return [
      ...LOW.options
        .slice(0, 2)
        .map((o, i) => ({
          key: "l" + i,
          label:
            (i ? "Relay · Raised six" : "Lowline · Level six") +
            " · Hero Heist",
        })),
      ...Studio.board().list.map((c, i) => ({
        key: "b" + i,
        label: c.name + " · Studio",
      })),
    ]
      .map(
        (o) =>
          `<option value="${o.key}" ${value === o.key ? "selected" : ""}>${esc(o.label)}</option>`,
      )
      .join("");
  }
  function draw() {
    const keys = ["a", "b"].map((id) => $("#arch-" + id).value);
    const rows = keys.map((key) => {
      let n = Number(key.slice(1)),
        c = key.startsWith("b") ? Studio.board().list[n] : LOW.designs[n];
      const { stations, peak } = Studio.sweep(c),
        study = key.startsWith("b") ? null : LOW.envelopes[n];
      const heights = study?.heights || stations.map((s) => s.height);
      return {
        c,
        study,
        heights,
        peak: Math.max(...heights),
        extension:
          study?.extension ??
          Math.max(
            ...["front", "rear", "left", "right"].map((k) => peak[k][k]),
          ),
      };
    });
    let max = Math.ceil((Math.max(...rows.map((r) => r.peak)) + 2) / 5) * 5;
    const graph = rows
      .map(({ c, heights, peak, study, extension }, i) => {
        const color = i ? "var(--accent)" : "var(--aqua)";
        let line = heights
          .map((h, j) =>
            [42 + (j * 338) / (heights.length - 1), 154 - (h * 134) / max].join(
              ",",
            ),
          )
          .join(" ");
        return `<article style="--series:${color}"><div class="arch-key">${i ? "B" : "A"} · ${study ? "Full assembly" : "Studio sweep"}</div><h3>${esc(c.name)}</h3>
    <div class="arch-stats"><div>Stowed<b>${heights[0].toFixed(1)}″</b></div><div>Working<b>${heights.at(-1).toFixed(1)}″</b></div><div>Peak<b>${peak.toFixed(1)}″</b></div></div>
    <svg role="img" aria-label="Height as the mechanism deploys" viewBox="0 0 400 182" width="100%">${[0, 0.5, 1].map((t) => `<path d="M16 ${154 - t * 134}h364" stroke="var(--line)"/><text fill="var(--muted)" x="16" y="${149 - t * 134}" font-size="11">${max * t}″</text>`).join("")}<polyline points="${line}" fill="none" stroke="var(--series)" stroke-width="3" stroke-linejoin="round"/><g fill="var(--muted)" font-size="12"><text x="16" y="175">Stowed</text><text x="380" y="175" text-anchor="end">Deployed</text></g></svg>
    <p>${heights.length} positions · ${extension.toFixed(1)}″ peak extension past frame</p>
    ${study ? `<p>${esc(LOW.packaging[Number(keys[i].slice(1))].packaging)}</p><button class="btn" onclick="tab('${keys[i] === "l0" ? "lowline" : "relay"}')">Inspect assembly & shots<i class="ic ic-out" aria-hidden="true"></i></button>` : `<p>${esc(c.risk || "Check clearance, service and loaded braking before release.")}</p><button class="btn" onclick="Architecture.edit(${Number(keys[i].slice(1))})">Open in Studio<i class="ic ic-out" aria-hidden="true"></i></button>`}
   </article>`;
      })
      .join("");
    const delta = rows[1].heights[0] - rows[0].heights[0];
    $("#arch-result").innerHTML =
      `<div class="rl-grid">${graph}</div><p><b>${Math.abs(delta) < 0.05 ? "Equal stowed heights" : (delta > 0 ? "A" : "B") + " stows " + Math.abs(delta).toFixed(1) + "″ lower."}</b> Rigid extents exclude bumpers. Compare capacity, legal scoring range, service clearance and loaded braking before choosing. The chart samples poses and cannot rule out collisions between them.</p>`;
  }
  function render() {
    $("#view").innerHTML =
      heading(
        "Architecture comparison",
        "Choose two layouts to compare height and extension at the same scale.",
        `<button class="btn primary" onclick="tab('create')">Start game brief</button>`,
      ) +
      `<section id="rl-panel"><div class="rl-grid arch-inputs">${["a", "b"].map((k, i) => `<label>Layout ${k.toUpperCase()}<select id="arch-${k}" onchange="Architecture.draw()">${choices("l" + i)}</select></label>`).join("")}</div><div id="arch-result"></div>
  <article><h3>Precedent · Team 1746 OTTO, 2024</h3><p>${esc(DB.packaging.reference.observation)}</p><p>Compare a nearly level storage deck with a continuous incline. Locate the first unavoidable height change and ask which mechanism earns the space above it.</p><div class="actions"><button class="btn" onclick="openDossier('2024-1746')">Robot dossier</button><a class="btn" href="${DB.packaging.reference.url}" target="_blank" rel="noopener">Public Onshape CAD<i class="ic ic-out" aria-hidden="true"></i></a></div></article>
  <h3>How the agent reviews a new design</h3>${Packaging.gates.map((g, i) => `<details><summary>${i + 1} · ${esc(DB.designWorkflow.stages[i].title)}</summary><p>${esc(g)}</p></details>`).join("")}</section>`;
    draw();
  }
  return {
    render,
    draw,
    edit: (i) => {
      tab("home");
      Studio.choose(i);
    },
  };
})();
function LowPackaging(card) {
  return `<div class="rl-grid">
 ${card("01   •   Keep the front low", `<p>Three 1.9 in grip rollers guide the bubble over the intact bumper. A single traction drive powers the nose, corner and crest. The short arm rotates 103.5° and pulls a 115° apron through a 10:9 coupling. OTTO’s low deck inspired the layout. The 7 in bubble still needs a climb at the front.</p><p>Model checks put the folded nose below 24 in. The swept envelope reaches 24.03 in during motion. Test off-center pickup and rollback on the unpowered apron with worn foam.</p>`)}
 ${card("02   •   Hold six on a level deck", `<p>Two independently reversible belts hold three bubbles per lane at 7.2 in pitch. All centers stay at 13.8 in. The tray below is intended to drop for battery service. Verify connector access, retention and clearance with the actual pack.</p><p>Estimated loaded CG is 8.15 in high when stowed. A lower CG helps braking, though drivetrain grip and dynamic stability still need measurement.</p>`)}
 ${card("03   •   Turn only at release", `<p>At the rear, the last 3.75 in of travel turn upward 30°. A kicker feeds opposed 3 in drums. Each trio clears through its own lane and the swerve chassis translates 8.5 in between them. Check for stalls at the change in slope.</p><p>At a fixed 46 in target and 12 ft range, lowering the 30° release from 22.03 in to 15.68 in raises ideal exit speed from 7.63 to about 8.1 m/s. Relay’s 25° trajectory requires about 8.54 m/s. Angle and height both matter.</p>`)}
 ${card("04   •   Decision and test plan", `<p>Keep the compact option for prototyping. The confidence limit is the transfer across the lip and the local rise. Run 100 transfers and 25 shots per target with both layouts. Revisit if only the raised option clears 98 transfers or hits 23 of 25 shots at eight legal targets.</p><p>Fabrication hold. The revised lip clears the idlers and the camera clears its mast. Workbench grades the poses partial because rigid members meet the frame boundaries with zero margin. Review the 379 stowed and 382 deployed contact pairs, including nested hardware. Resolve remaining stock overlaps, guide support and fastener fits. Check battery access, braking and feed speed. A six-shot playback is a modeled sequence.</p><button class="btn" onclick="tab('architecture')">Compare 121 poses<i class="ic ic-out" aria-hidden="true"></i></button>`)}
 </div>`;
}
