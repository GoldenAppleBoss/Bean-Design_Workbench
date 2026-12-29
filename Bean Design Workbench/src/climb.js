const ClimbStudy = (() => {
  const { files, design } = CLIMB;
  const names = [
    "Climb cycle",
    "Shot cycle",
    "Engineering",
    "Endgame trade",
    "CAD & checks",
  ];
  function edit() {
    const origin = "Lowline C · grip layout",
      i = Studio.board().list.findIndex((c) => c.origin === origin);
    const c = Studio.validate({
      ...structuredClone(design),
      origin,
      id: crypto.randomUUID(),
      note: "",
    });
    tab("home");
    if (i >= 0) Studio.choose(i);
    else Studio.commit(() => Studio.append(c), true);
  }
  const file = (k, label) =>
    `<a class="btn rl-design" onclick="Hub.downloadStep(this,event)" href="${files[k].url}" download="Lowline C ${files[k].name}">${label} · ${(files[k].size / 1e6).toFixed(2)} MB ↓</a>`;
  const viewer = (
    k,
  ) => `<iframe title="Lowline C ${k} cycle" src="${files[k].url}" allowfullscreen></iframe>
 <div class="rl-row"><p>${k === "Climb" ? "Play the 12 s sequence. Select Grip, then Jaws for a close look. The blue pad is a fit assumption." : "Try Worn at 2,310 rpm, compare 2,400 rpm or stop the feed. Choose Feed cutaway to see the handoff."}</p><a class="btn" target="_blank" rel="noopener" href="${files[k].url}">Expand<i class="ic ic-out" aria-hidden="true"></i></a></div>`;
  function engineering() {
    return `<div class="rl-grid">
 <article><h3>Where the ball goes</h3><p>Each reversible belt holds three 7″ bubbles at 13.8″ center height. A 2.26″ kicker feeds the rear bubble into the gap between the drums. Only the last 3.75″ of travel inclines at 30°, raising the center 1.88″. The other five stay low.</p><p>One X60 drives each full-width shaft directly. The two shafts counter-rotate so both tire surfaces carry the ball up and back. Matching surface speed aims to reduce added spin. The chassis shifts 8.5″ to aim the other lane. A shared shaft makes recovery after each shot important.</p>
 <p>Three 3″ tires per lane per shaft, 9.64″ shaft spacing and a 6.64″ gap give 0.36″ nominal squeeze. Check rebound, compression and lane-to-lane consistency with used foam.</p></article>
 <article><h3>Why lower the speed?</h3><p>At a 12 ft test plane, a 20″ square opening leaves ±6.5″ for the ball center. The assumed center height is 46″. With a 15.68″ exit and no drag the centered speed is 8.08 m/s.</p>
 <table><thead><tr><th>Drums</th><th>Ready</th><th>Worn</th></tr></thead><tbody><tr><td>2,400 rpm</td><td>5.75″ high</td><td>1.74″ high</td></tr><tr><td>2,310 rpm</td><td>2.09″ high</td><td>2.21″ low</td></tr><tr><td>2,270 rpm</td><td>0.33″ high</td><td>4.12″ low</td></tr></tbody></table>
 <p>The middle setting leaves the largest minimum clearance of these three cases. The animation couples speed to feed condition. Its 0.42 s spacing, recovery and alignment are scripted. Validate range, angle, drag, spin and legal G21 launch locations on the field.</p></article>
 <article><h3>What changed at the tower</h3><p>The original comparison overlooked the points gained over parking. Lowline C uses four nested square tubes on each side. Spring packs raise the bridge 40.5″. One screw with opposite threads closes two jaws on the vertical outside faces. Two lines on one winch shaft retract the masts while the bridge stays fixed.</p><p>The target is 36″ of whole-robot clearance for a 35″ medium climb. At a 45″ high climb the folded nose would reach 69″, above the assumed 65.5″ underside in this alignment. High requires new packaging and a separate clearance study.</p>
 <p>Manual pp. 5, 14, 18, 21–23. Use extension above 42″ only inside the Tower Zone in the final 20 s. G18 caps absolute height at 78″. G20 permits only the three external pad faces. No hook can rest on a top edge.</p></article>
 <article><h3>What still has to hold</h3><p>The 24″ length and ½″ wall come from the manual. A 13″ outside width and 6″ exposed side height are fixtures for the study. The jaws close from 15″ to 13″. At full height the friction patches span 66.4–69.5″. Survey the actual section, approach space and surface first.</p><p>For a screening load of twice the 459 N weight, each jaw needs 918 N normal force at assumed friction 0.50, rising to 1,530 N at 0.30. That second case needs about 3.25 N·m on a two-nut screw at 2 mm lead and 30% efficiency. A 0.552″ spool radius implies 12.9 N·m total at twice static load before springs or losses.</p><p>Test slip, twist from uneven pickup, power-off retention and brake release on a supported fixture. Gear ratios, spring force, cable routing, guides, stops, fasteners and structure still need design and load tests.</p></article></div>
 <h3>Robot library · what transferred</h3>
 <details open><summary>254 SIDEWAYS · 2022 &nbsp; / &nbsp; 4414 Shooter V1 · 2026</summary><p><a href="https://media.team254.com/2022/10/8f2407a5-Team_254_Tech_Binder_2022.pdf" target="_blank" rel="noopener">SIDEWAYS binder</a> shows a 9″ wheel, powered back rollers, adjustable hood and turret. Lowline borrows powered contact on both sides. <a href="https://2026.team4414.com/#prototyping" target="_blank" rel="noopener">4414’s prototype</a> also shows opposed roller regions. Lowline’s equal drums, fixed pitch, squeeze and two lanes are original hypotheses.</p></details>
 <details open><summary>254 VORTEX · 2024 &nbsp; / &nbsp; 1746 OTTO · 2024</summary><p><a href="https://media.team254.com/2024/10/8f2607a0-2024-Tech-Binder.pdf" target="_blank" rel="noopener">VORTEX</a> separates sprung engagement from a rope winch. Only that division carries over. The friction clamp is an untested response to G20. OTTO prompted the short horizontal queue. Adding the clamp raises stow from 24″ to 29″ while the ball path stays put.</p><button class="btn" onclick="openDossier('2024-1746')">Inspect OTTO</button></details>
 <details><summary>Calculation basis</summary><p>Summing annular inertia ½m(R² + r²) over a drum, axle, six tires, collars and fittings gives about 0.000940 kg·m² per shaft. The earlier model assumed 0.000930. The 0.142 kg bubble enters at 1.4 or 1.2 m/s. The paired contact model increases ideal rotational energy loss by 1.25× or 1.60×, both assumptions. Feed requires 1.2–1.4 m/s and both wheels within 1% of command. The display tests the center at one plane and excludes contact duration, field depth and lateral errors.</p></details>`;
  }
  function trade() {
    return `<div class="rl-grid"><article><h3>What is a climb worth?</h3><p>A park earns 5. A low, medium or high climb earns 20, 35 or 50. The alliance bonus requires 60 combined. Match points still matter if the bonus is unreachable.</p>
 <p><label>Successful climb &nbsp; <select id="cl-level"><option value="20">Low · 20</option><option value="35" selected>Medium · 35</option><option value="50">High · 50 (comparison)</option></select></label></p>
 <p><label>Chance of success &nbsp; <input type="range" id="cl-p" min="0" max="100" value="75"> <b id="cl-percent"></b></label></p>
 <p><label>Shots sacrificed &nbsp; <input type="range" id="cl-n" min="0" max="6" value="6"> <b id="cl-shots"></b></label></p>
 <p><label>Partner points &nbsp; <select id="cl-partners"><option value="10">Park + park · 10</option><option value="25" selected>Low + park · 25</option><option value="40">Low + low · 40</option><option value="55">High + park · 55</option></select></label></p></article>
 <article><h3>Expected point advantage</h3><div id="cl-out" aria-live="polite"></div><p>Assume 90% accuracy, 3 points per banked bubble and zero on failure. No ownership flips, fouls or extra cycle-time losses. Slider defaults are examples. The animation is a timing target.</p></article></div>
 <h3>When to keep the park</h3><p>A full six-shot volley plus parking is worth 21.2 expected points here. A low climb cannot beat it on points alone. Medium requires over 60.6% success. High requires over 42.4%, but is outside this layout. If partner points are 25, a successful medium makes the bonus exactly. Two parking partners need a high.</p>`;
  }
  function update() {
    const level = +$("#cl-level").value,
      p = +$("#cl-p").value,
      n = +$("#cl-n").value,
      b = +$("#cl-partners").value,
      cost = 5 + n * 2.7,
      delta = (p * level) / 100 - cost;
    $("#cl-percent").textContent = p + "%";
    $("#cl-shots").textContent = n;
    $("#cl-out").innerHTML =
      `<strong style="font-size:32px">${delta > 0 ? "+" : ""}${delta.toFixed(1)} points</strong><p>${((p * level) / 100).toFixed(1)} expected from the climb versus ${cost.toFixed(1)} from parking and shooting.</p><p>Break-even success · ${((100 * cost) / level).toFixed(1)}%</p><p>Alliance if successful · ${b + level} / 60 &nbsp; · &nbsp; ${b + level >= 60 ? "Bonus reached" : "Below bonus"}</p><p>Alliance if parked · ${b + 5} / 60</p>`;
  }
  function downloads() {
    return `<div class="rl-grid"><article><h3>434-body assembly</h3>${file("Stowed", "Stowed STEP") + file("Grip", "Clamped STEP") + file("Hang", "Raised STEP") + file("master", "Master geometry · mm") + file("Study", "Full study · models, scripts, checks & players")}</article>
 <article><h3>Workbench concept</h3><p>Edit the 58-part envelope from stow to grip in Concept Studio. The detailed animation also includes the hoist phase.</p><button class="btn primary" onclick="ClimbStudy.edit()">Open editable copy</button>${file("Layout", "Layout · inches") + file("Engineering", "Shot, load & clearance calculations") + file("Climb", "Standalone climb viewer") + file("Shot", "Standalone shot viewer")}</article>
 <article><h3>Geometry checks</h3><p>Three STEP files reopened with 434 solids each. Five static poses including reach and intake deployed showed no new common volumes over 1 mm³ involving the 71 climb bodies. Original chassis contact flags remain unresolved. The archive separates inherited and new checks.</p><p>121 intake poses and 618,552 box comparisons give a minimum sampled separating gap of 1.21″ to the climber. Two sampled ball centerlines give 1.50″ minimum clearance to the new boxes after subtracting radius. These are discrete checks against nominal geometry.</p></article>
 <article><h3>Mass hold · 103.2 lb estimated</h3><p>41.19 kg baseline + 5.61 kg climb = 46.80 kg. Including the battery and bumpers, the study exceeds the 100 lb Mystic cap by 1.44 kg before unmodeled hardware. Verify the weigh-in basis and weigh an actual assembly. No weight exemption is assumed.</p><p>This is a separate concept branch. The archived five-pass study applies to the original Lowline. Keep the lighter package available until grip, mass, reliability and match value are demonstrated.</p></article></div>`;
  }
  function show(i) {
    document
      .querySelectorAll("#cl-tabs button")
      .forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    $("#rl-panel").innerHTML =
      i === 0
        ? viewer("Climb")
        : i === 1
          ? viewer("Shot")
          : i === 2
            ? engineering()
            : i === 3
              ? trade()
              : downloads();
    if (i === 3) {
      for (let s of document.querySelectorAll(
        "#rl-panel input,#rl-panel select",
      ))
        s.oninput = update;
      update();
    }
  }
  function render() {
    $("#view").innerHTML =
      heading(
        "1833 Lowline C",
        "Mystic · 29″ stowed · 36″ lifted · Concept on hold for weight and grip tests",
        `<div class="actions"><button class="btn primary" onclick="ClimbStudy.edit()">Edit layout</button></div>`,
      ) +
      `<div class="rl-tabs" id="cl-tabs">${names.map((n, i) => `<button onclick="ClimbStudy.show(${i})">${n}</button>`).join("")}</div><section id="rl-panel"></section>`;
    show(0);
  }
  return { render, show, edit };
})();
