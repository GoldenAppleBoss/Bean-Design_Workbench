// Stable order is intentional. Keep touchpoints and executable lookup rules together.
const Matrix = (() => {
  const principles = [
    "The actual manual and binding brief govern. Reject illegal poses, dedicated yaw turrets, pneumatics and support-only architectures. Chassis aiming and justified elevation are separate decisions.",
    "Design for a primary contributor. Preserve independent scoring and repeatable ranking points (RP) with weak partners. Evaluate elimination wins separately. Respect the stated build profile, staffing and practice time.",
    "Maximize useful legal output over the whole window. Model supply, acquisition, transit, possession, feed, release, recovery and denial. Extra speed or accuracy only earns credit if it changes the outcome.",
    "Start with the simplest complete path. Charge every extra motion, handoff and raised load for integration, access, service and failure recovery. Buy complexity only for a demonstrable advantage.",
    "Separate observations, team claims and assumptions. Try geometry and short calculations first. Reserve physical trials for uncertainties that could reverse the choice.",
  ];
  const gates = [
    [
      "Understand the game",
      "Read every manual page and diagram. Inventory scoring, enabling, denial, autonomous, endgame and RP prerequisites. Cite rule and page, target, time, dependencies and proposed priority per ID.",
      "Use only the manual, filtered brief, binding limits and current answers. Keep historical solutions and owner concepts out.",
      "Compare two strategies and physically distinct tentative layouts. Save the baseline. Stop for human priorities. Resolve missing rules or conflicting dependencies before research.",
    ],
    [
      "Maximize approved priorities",
      "Reopen the baseline. Evaluate every must and should against supply, deadlines, partner loss and opponent response. Read owner feedback now. Keep a control and compare low direct and raised routes on equal terms.",
      "Open the map by task. Read the original game, two independent mechanism records where available, sibling fields, versions, limitations and actual figures. Search beyond the short list. Record adaptation, rival, failure condition and reversal threshold.",
      "Submit 4–6 distinct complete concepts for the team to choose from. If none covers all musts, reopen priorities or the premise. Stop before detailing.",
    ],
    [
      "Integrate the chosen robot",
      "Keep the approved ID. Trace piece orientation and ownership from first to last contact. Assign task IDs, bodies, poses, drives and interfaces. Check swept envelope, loaded stability, battery access and reverse clearing.",
      "Reopen selected and rival packets at each handoff. Inspect interface_ports, physical_studies, version changes and source_review. Treat missing geometry as unknown. Compare the same-tool route.",
      "Submit the master, sketch and integration checks for approval. Return to concept selection if the path, reach or service access fails.",
    ],
    [
      "Check engineering margins",
      "Use approved geometry and pose files. Bound each drive with units, nominal and adverse loads, current, slip, feed recovery and cycle time. Reprice the weak-partner case. The browser runs the solver.",
      "Check published_parameters, publication versions, interfaces and failure reports against operating conditions. Record the actual input source and an independent estimate. Avoid copying historical settings.",
      "Stop for engineering review. Reopen layout for a collision or failed margin. Reopen strategy if a limit changes the best scoring route.",
    ],
    [
      "Challenge and release",
      "Audit every must against approved actions, actual bodies, poses, calculations and human decisions. Reprice the strongest rival. State the smallest remaining test and the change that would reverse the choice.",
      "Verify exact mechanism IDs, version, source, observed feature and adaptation against the original packet. Recheck conflicting revisions, negative evidence and every claimed image. Record unresolved gaps.",
      "Hold for unresolved blockers or changed assumptions. Otherwise release one coherent recommendation with diagram, CAD, calculations and decisions.",
    ],
  ].map(([title, doThis, library, exit], i) => ({
    pass: i + 1,
    title,
    doThis,
    library,
    exit,
  }));
  const order = [
    "Use confirmed priorities only. Must requires a supported path. Research each should and explain exclusions. Consider could only after protecting higher priorities. Skip omit. Reopen an omitted prerequisite before proceeding.",
    "For each option use the same time, supply, partners and opponents. Count legal cycles plus credited partial deliveries. Test at least two orders or operating conditions. Compare scoring during endgame with the time and practice lost to climbing.",
    "Compare normal, weak, offline and counter cases with and without BEAN. Record marginal RP, solo thresholds, score margin and playoff utility. If the game lacks RP use the documented outcome proxy. Keep scenarios separate.",
    "Remove infeasible options first. Respect explicit owner ordering. Otherwise shortlist by dominance on approved targets, marginal RP in each case and playoff performance. An option must be no worse on every measure and better on at least one to dominate.",
    "For equivalent outcomes favor fewer handoffs, then fewer independent motions, then lower service burden. Keep tradeoffs visible for human choice. For a consequential unknown, request a specific fact or test. Never break a technical tie by team rank.",
  ];
  const rule = (id, when, patterns, records, why, limit, test) => ({
    id,
    when,
    patterns,
    records: records.map((r) => r + ":construction"),
    why,
    limit,
    test,
  });
  const rules = [
    rule(
      "orient",
      "Passively align a game piece",
      [
        /\b(passive\w*|self |auto ?align\w*|without (?:an? )?(?:extra )?(?:motor|actuator)|unpowered|gravity)/,
        /\b(orient\w*|align\w*|autoalign\w*|cent(?:er|re)\w*|straighten\w*|funnel\w*)/,
        /\b(gamepieces?|piece\w*|ball\w*|football\w*|object\w*|intake|coral|tube\w*|note\w*|cone\w*|cargo|roller\w*|feed\w*|funnel\w*|puck\w*|cube\w*|ring\w*|disc\w*|orientation|passive alignment|passively align)\b/,
      ],
      ["study6-2025-2481", "study6-2025-3005", "tech-c3e9d55e9042421508-123"],
      "2025 coral handling pairs a passive guide wall with driven contact. Compare the serializer rebuild that switched to powered flaps, then 2024 wedges.",
      "Passive guides can coexist with powered rollers. Field alignment and piece alignment solve different problems.",
      "Sweep entry yaw, offset, wear and speed. Reject the guide if a stable wrong pose persists or recovery misses the cycle target.",
    ),
    rule(
      "irregular",
      "Football or irregular foam piece",
      [
        /\b(foot ?balls?|rugby|oblong|ovoid|ellipsoid\w*|irregular|non ?regular|non ?spherical|asymmetric(?:al)?|odd(?:ly)? shaped|foam rings?|notes?\b.*(?:shoot|intake|launch)|(?:shoot|intake|launch)\w*\b.*notes?|tor(?:us|oid\w*))\b/,
        /\b(foam|foot ?balls?|rugby|balls?|notes?|rings?|tor(?:us|oid\w*))\b/,
      ],
      [
        "study6-2024-604",
        "tech-a2221ee1dc5a83c0f2-96",
        "tech-c3e9d55e9042421508-123",
      ],
      "2024 Note mechanisms center a compliant piece and separate staging from asymmetric launch contact.",
      "The Note is a ring. A football changes contact radius and can tumble. Transfer the staging principle only. Exclude turret aiming.",
      "Vary long-axis orientation and compression. Measure slips, stalls and exit spread against the allowable scoring window.",
    ),
    rule(
      "light",
      "Shoot small, lightweight balls",
      [
        /\b(ball\w*|sphere\w*|fuel|spherical|projectile\w*)\b/,
        /\b(small|tiny|mini\w*|light\w*|fuel)\b/,
        /\b(shoot\w*|sh[oa]ts?|launch\w*|fir[eis]\w*|toss\w*|throw\w*|projectile\w*|volley\w*)/,
      ],
      [
        "physical-2026-2910-rebuild-launch",
        "physical-2026-1678-tunnel",
        "physical-2026-2910-rebuild-floor",
      ],
      "2026 Fuel paths compare a broad drum feed with an accelerating J-path. Check the scoring window before adding lanes.",
      "One piece type does not imply unlimited possession. For a one-at-a-time cap isolate launch and recovery, skip bulk storage.",
      "Bound legal delivered hits by supply, feed and recovery at sufficient accuracy. Compare the first and last releases under sag.",
    ),
    rule(
      "bulk",
      "Bulk storage or burst feed",
      [
        /\b(hopper\w*|burst\w*|bps|bulk|volley\w*|high throughput|fuel|balls per second|multi ball)\b/,
      ],
      [
        "physical-2026-2910-rebuild-floor",
        "study6-2026-7769",
        "physical-2026-1678-floor",
      ],
      "Compare 2026 floor width, passive flow and service access under uneven loading.",
      "Check the possession cap and whether collection can continue while firing.",
      "Simulate the final few pieces, an off-center load and a blocked lane. Compare sustained hits with available supply.",
    ),
    rule(
      "cargo",
      "Control or reject round cargo",
      [/\b(cargo|spheres?|balls?|spherical)\b/],
      ["tech-786e3d5aabeae7d675-33", "tech-f93f8ab32955ff8090-78"],
      "2022 cargo guides and serialization address centering and individual ownership.",
      "Recheck size, compression, identification rules and allowed inventory.",
      "Try simultaneous arrivals and a stopped transfer. Check for wedging and time to clear.",
    ),
    rule(
      "panel",
      "Handle a panel or a second dissimilar piece",
      [
        /\b(hatch\w*|panels?|flat dis[ck]\w*|two (?:different |dissimilar )?(?:game )?piece types|dual piece)\b/,
      ],
      ["history-2019-254-note-3", "history-2019-1678-note-1"],
      "2019 hatch and cargo tools compare a shared contact path with separate retention features.",
      "Confirm a usable opening or edge. Exclude pneumatic actuation.",
      "Check retention during braking and the cost of switching pieces or dropping one.",
    ),
    rule(
      "cone",
      "Manipulate cones or multiple grips",
      [/\b(cones?|mixed shapes?|multi piece|shared (?:hand|grip|tool))\b/],
      ["tech-1b0b189d42a421199e-83", "study6-2023-5940"],
      "Compare 2023 articulated contacts and passive cone orientation.",
      "Shared tooling can compromise entry width, pose coverage and reach.",
      "Trace each pose separately. Reject a shared tool if either required path fails.",
    ),
    rule(
      "cube",
      "Turn or lift a box",
      [/\b(cubes?|boxes|box|cuboid\w*|crates?)\b/],
      [
        "history-2018-254-note-2",
        "history-2018-148-note-2",
        "history-2018-1678-note-2",
      ],
      "2018 cube paths compare reversible wrists, capture orientation and pass-through scoring.",
      "Verify face friction, corner clearance and loaded reach.",
      "Compare diagonal pickup, front and rear placement and loaded tip margin.",
    ),
    rule(
      "reach",
      "Place at height",
      [
        /\b(reach\w*|elevat\w*|high (?:node|placement|goal)|reef|l[234]|level [234]|telescop\w*|coral|algae)\b/,
      ],
      ["study6-2025-604", "study6-2023-2910"],
      "Compare 2025 guided placement with a compact 2023 telescoping package.",
      "Required heights, stiffness and end-effector loads must come from this game.",
      "Check deflection at full reach, low transit clearance and off-axis release.",
    ),
    rule(
      "climb",
      "Capture and climb",
      [/\b(climb\w*|cage\w*|hang\w*|ascen\w*|winch\w*|traversal)\b/],
      ["tech-cb12c402d721aad7df-65", "tech-a2221ee1dc5a83c0f2-98"],
      "Compare 2025 guided cage capture and 2024 hook engagement against continued scoring.",
      "Load paths, allowable contacts and endgame timing are field-specific.",
      "Compare a missed latch, recovery time and stability against the RP threshold.",
    ),
    rule(
      "ground",
      "Capture from the floor",
      [
        /\b(acquir\w*|pick ?up|collect\w*|intake\w*|captur\w*)/,
        /\b(floor|ground|bumper)\b/,
      ],
      ["physical-2026-1678-intake", "study6-2024-2075"],
      "Compare a protected collector with a compliant bumper entrance.",
      "Recheck current bumper rules, leading edge geometry and compliance.",
      "Sweep lateral offsets and braking at approach speed. Inspect rebound and damage risk.",
    ),
    rule(
      "drive",
      "Drive, defend or cross terrain",
      [
        /\b(drivetrain|swerve|chassis|mobility|defen\w*|terrain|trench|ramp\w*|bumps?)\b/,
      ],
      ["study6-2026-2481", "tech-786e3d5aabeae7d675-32"],
      "Compare loaded clearance and gearing with a simpler drive choice.",
      "Check current mass, obstacles, steering needs and field access.",
      "Measure loaded round-trip time, traction and recovery on a contested route.",
    ),
    rule(
      "control",
      "Autonomy, sensing or fallback",
      [
        /\b(autonomous|auto(?! align)|vision|odometry|locali[sz](?:ation|e|ing)|sensors?|aim\w*|fallback)\b/,
      ],
      ["tech-6d8168bcbb62d71a38-7", "tech-c3e9d55e9042421508-126"],
      "Compare 2026 readiness gates and manual fallbacks with 2024 calibration.",
      "Aiming must remain chassis-based. Source calibration is field-specific.",
      "Inject a lost observation, late readiness and a missed pickup. Time driver recovery.",
    ),
    // Strategy and role
    rule(
      "role",
      "Select an independent alliance role",
      [
        /\b(archetypes?|alliance role|weak partners?|partner dependence|solo rp|marginal rp|rank(?:ing)? points?|qualification bonus|playoff strategy|elimination role)\b/,
      ],
      ["history-2019-254-note-6", "study6-2022-176"],
      "Compare self-sufficient objective completion with assigning work to partners already equipped for the task.",
      "Separate qualification thresholds from elimination wins. Reevaluate reliability and who supplies each piece.",
      "Replay normal, weak, absent and contested partners with the same no-robot control. Compare credited bonuses and playoff margin separately.",
    ),
    rule(
      "prioritize",
      "Challenge secondary capability",
      [
        /\b(prioriti[sz]\w*|trade offs?|secondary task|scope cut|delet\w*|omit\w*|simplif\w*|fewer mechanisms|minimum viable|eliminate|unnecessary mechanism)\b/,
      ],
      ["tech-b99a49d2db2fb68f4f-60", "study6-2023-6036"],
      "Test whether a separate pickup improves usable access over a retained tool or alternate supply.",
      "Omitting a manual prerequisite can invalidate several objectives. Propagate that dependency first.",
      "Compare legal full cycles and partner independence with the feature removed, including a blocked preferred source.",
    ),
    rule(
      "supply",
      "Select a source and fallback route",
      [
        /\b(supply|sourcing strategy|piece availability|source choice|starvation|starv\w* feed|ground vs station|station vs ground|floor (?:or|versus) station|human player|midfield)\b/,
      ],
      ["study6-2025-1778", "study6-2025-4414"],
      "Compare early route modeling with a rebuild that changed ground acquisition width.",
      "A wider opening cannot create supply. Bound arrivals, legal ownership, access and refill delay separately.",
      "Replay depleted midfield, defended pickup and late deliveries. Compare accepted pieces per full route.",
    ),
    rule(
      "endgame",
      "Allocate the last scoring window",
      [
        /\b(end ?game|climb or (?:score|shoot)|climb vs (?:score|shoot)|skip (?:a |the )?climb|park(?:ing)? bonus|final seconds|opportunity cost)\b/,
      ],
      ["study6-2022-2056", "tech-9edf90221b2e646336-12"],
      "Compare a partner-dependent climb decision with the inventory cost of retaining a climber.",
      "Use the current scoring table and period length. Include the cost of carrying hardware all match.",
      "Price scoring through the buzzer against park, one attempt and a retry including approach and lost capacity.",
    ),
    rule(
      "auton",
      "Plan an opening with recoverable branches",
      [
        /\b(auton\w*|auto paths?|auto routine|preloads?|starting poses?|opening route|path planning|blind pickup|missed pickup)\b/,
      ],
      ["tech-fd6ffec203a0f28f66-102", "604-expansion-2026-7"],
      "Compare missing-piece diversion with partner timing and reusable path segments.",
      "A planned path is a hypothesis about starting error, partners and available pieces. Verify all legal starting states.",
      "Sweep starting offsets, partner timing, a stolen piece and an obstructed return. Count successful cycles to the period boundary.",
    ),
    rule(
      "schedule",
      "Choose a prototype and practice deadline",
      [
        /\b(prototyp\w*|practice time|build schedule|deadline|build time|resources|staffing|build season|practice robot|kitbot|week zero)\b/,
      ],
      ["tech-discussion-2542026-129", "tech-web-9470-110"],
      "Contrast an early physical test of the core architecture with a fixed field-readiness deadline.",
      "A mechanically feasible path can consume all calibration and driver practice time.",
      "Set a dated go or revert threshold for the highest-risk contact. Include integration, spares and practice in both schedules.",
    ),
    // Whole machine and interfaces
    rule(
      "profile",
      "Keep height local to the required function",
      [
        /\b(low (?:profile|deck|robot|chassis)|short robot|compact (?:architecture|layout|robot)|packag\w*|under bumper|raised (?:path|ramp|intake)|over bumper|height budget|frame layout)\b/,
      ],
      ["cad-2024-1746-low-deck", "tech-fd6ffec203a0f28f66-99"],
      "Compare a low center and localized rear height with a chassis opened around the feed path.",
      "A low roof can still hide a tall swept envelope or a blocked battery. Check bumper support and module rotation.",
      "Overlay a direct path and raised alternative at loaded sag, entry, transit and service poses. Justify each added rise and handoff.",
    ),
    rule(
      "ownership",
      "Carry the piece in one tool",
      [
        /\b(direct (?:pick ?up|capture|path|acquisition)|same (?:tool|hand|gripper)|one tool|continuous ownership|single tool|single possession|one (?:piece|game piece) (?:limit|at a time)|ownership)\b/,
      ],
      ["study6-2023-1727", "architecture-2023-1746-owner-note"],
      "Compare an extending arm with an inclined lift that retains the piece in the same hand.",
      "Longer travel, distal mass and a narrower approach can erase a saved transfer.",
      "Trace the contact patch and time every move from the worst pickup pose to release. Benchmark against a staged transfer.",
    ),
    rule(
      "split",
      "Split the contacts or share the tool",
      [
        /\b(dual intake|dedicated (?:collector|intake|arm|tool)|piece specific|shared (?:tool|gripper|intake|hand)|multiple piece types|two piece types|dissimilar|different contacts|split path)\b/,
      ],
      ["study6-2023-3005", "tech-6054858ce2266dbdc2-38"],
      "Compare articulated piece-specific contacts with concentric pivots and shared roller power.",
      "Shared shafts may constrain relative speeds or prevent simultaneous tasks. Verify allowed possession by type.",
      "Measure both pickup orders, wrong-piece clearing and switching latency. Include the swept envelope of the idle tool.",
    ),
    rule(
      "reuse",
      "Reuse a motion or isolate functions",
      [
        /\b(reus\w*|coupled (?:motion|axes|drives?|mechanism)|dual purpose|multifunction\w*|shared (?:joint|drive|axis|motion|power)|power take ?off|pto|motor count|motor budget|fewer motors)\b/,
      ],
      ["tech-3b948aa1f27320cf6d-104", "tech-6054858ce2266dbdc2-42"],
      "Compare scoring-lift reuse in endgame with shoulder-driven lifting and a separate capture interface.",
      "An axis shared across states may need a different reduction, stop and holding mode at each load.",
      "Enumerate simultaneous demands, peak reactions and transitions. Disable one shared drive and trace all lost functions.",
    ),
    rule(
      "routing",
      "Choose the exit face and branch points",
      [
        /\b(pass through|front (?:and|or|to) (?:back|rear)|back to front|alternate exit|divert\w*|multiple (?:targets|destinations)|branching|bypass|routing destination|revers\w* feed)\b/,
      ],
      ["tech-a2221ee1dc5a83c0f2-97", "study6-2025-3663"],
      "Contrast a dedicated second destination with a sideways lift that opens a pass-through route.",
      "Check retained orientation across every branch and include chassis turnaround in the single-exit control.",
      "Measure both destination orders, reverse clearing, a late switch and interference at the branch.",
    ),
    rule(
      "sweep",
      "Plan a collision-free transition",
      [
        /\b(sweep|swept|interferen\w*|self collision|collision (?:avoidance|planning)|motion envelope|working envelope|keep ?out|stow\w*|transition poses?|intermediate poses?)\b/,
      ],
      ["tech-3dfd18a3f5f1ef7749-74", "study6-2025-1771"],
      "Compare geometry changed by gripper interference with an additional wrist axis that needs planned transit.",
      "Endpoint fit alone cannot establish a legal transition. Include the carried piece, cables, guards and tolerance.",
      "Sweep intermediate configurations and aborted moves at load. Record closest bodies, pose and remaining clearance.",
    ),
    rule(
      "stability",
      "Set the loaded mass distribution",
      [
        /\b(stability|stabili[sz]\w*|tip(?:ping|over)?|anti tip|center of (?:gravity|mass)|centre of (?:gravity|mass)|cg|com height|mass (?:placement|distribution|budget)|weight (?:distribution|limit|budget)|ballast|wheel loads?)\b/,
      ],
      ["tech-6aaa544e036a9d5234-89", "tech-f93f8ab32955ff8090-81"],
      "Compare ballast and shoulder support with low bellypan and central battery placement.",
      "Static mass placement misses drivetrain acceleration, extended loads and uneven contact.",
      "Compute wheel reactions over travel, emergency braking and turn-in with empty and full loads. Compare ballast against moving existing mass.",
    ),
    // Acquisition and retention
    rule(
      "station",
      "Capture a variable station delivery",
      [
        /\b(feeder station|loading station|coral station|substations?|station (?:feed|delivery|pickup|intake|funnel|supply)|human player|chute)\b/,
      ],
      ["study6-2025-3683", "tech-3dfd18a3f5f1ef7749-72"],
      "Compare a ramp and retention revision with a station funnel used while floor pickup evolved.",
      "Release height, incoming speed and operator angle can move the rebound outside the retaining feature.",
      "Drop from the permitted extremes into an offset, braking robot. Record bounce-outs and time to confirmed possession.",
    ),
    rule(
      "impact",
      "Carry a pickup collision into the frame",
      [
        /\b(slap ?down|impact\w*|crash\w*|collision (?:load|damage|resistance)|bash guards?|shock load\w*|reinforc\w*|durabil\w*|breakaway|floating intake)\b/,
      ],
      ["tech-df1392177a72d1aa1e-18", "tech-9edf90221b2e646336-8"],
      "Trace hub load spreading and the change from tube ends to reinforced stub axles.",
      "A stiffer collector can move damage into a pivot or module mount. Include the hard stop and actual bumper attachments.",
      "Check a corner strike and blocked deployment. Inspect fastener shear, shaft deflection, frame load path and alignment after reset.",
    ),
    rule(
      "compression",
      "Size the compliant contact window",
      [
        /\b(compress\w*|compliant (?:wheels?|rollers?|contact|intake)|pinch (?:gap|force)|durometer|roller spacing|slip ratio|normal force|deform\w*|nip gap)\b/,
      ],
      ["tech-fd6ffec203a0f28f66-100", "physical-2026-27-restraint-launch"],
      "Compare deliberate precompression with a later compression retrofit in a staged feed.",
      "A ring, hollow tube and foam sphere have different load paths. Nominal geometric overlap does not establish force.",
      "Sweep piece size, wear, off-axis entry and contact speed. Measure force, slip, motor current, deformation and recovery.",
    ),
    rule(
      "retention",
      "Retain during transport and release deliberately",
      [
        /\b(retention|retain\w* (?:a |the )?(?:piece|cargo|ball|fuel|note|ring|coral)|escape\w*|bounce out|spill\w*|holding current|hold (?:a |the )?piece|drop(?:ped|ping) (?:the )?piece)\b/,
      ],
      ["history-2019-2910-note-2", "tech-786e3d5aabeae7d675-34"],
      "Compare low-power holding commanded by sensors with spring-loaded contacts that open on reversal.",
      "A static grip may trap the piece at release or lose it during an abrupt stop.",
      "Test braking, vibration, loss of holding power and intentional reverse release. Record displacement, temperature and exit time.",
    ),
    // Transport and metering
    rule(
      "handoff",
      "Transfer ownership without free travel",
      [
        /\b(hand ?off\w*|transfer\w*|regrip\w*|regrasp\w*|pass between|receiving gripper)\b/,
      ],
      ["study6-2023-1577", "tech-6054858ce2266dbdc2-39"],
      "Compare a collector delivering into revised arm geometry with a roller handoff using proximity sensing.",
      "Receiving motion and entry error change the overlap between driven contacts.",
      "Plot last donor and first receiver contact across tolerances. Stall either stage and test reverse recovery.",
    ),
    rule(
      "jam",
      "Remove stable jams before adding agitation",
      [
        /\b(jam\w*|unjam\w*|bridg(?:ing|es)|dead ?zones?|wedg(?:e|ing)|stuck|clog\w*|agitat\w*|blockage|wrong orientation|reverse clear\w*)\b/,
      ],
      ["tech-b99a49d2db2fb68f4f-55", "study6-2025-3005"],
      "Compare reducing compression and moving a shaft with replacing passive guides by powered flaps.",
      "A geometric pocket and a force-limited feed require different remedies.",
      "Reproduce the stuck pose, alter one contact at a time and repeat with the last piece, paired arrivals and a disabled roller.",
    ),
    rule(
      "reject",
      "Identify and isolate an unwanted piece",
      [
        /\b(reject\w*|wrong (?:color|colour|piece)|color sort\w*|colour sort\w*|purge|discard|descor\w*|sort\w* (?:pieces|balls|cargo))\b/,
      ],
      ["tech-f93f8ab32955ff8090-78", "study6-2022-624"],
      "Compare tracked color rejection with a locally reversible contact path.",
      "Confirm current rules on ejection, legal destinations and retained pieces before allocating a separate exit.",
      "Test interleaved colors, late detection and a blocked exit. Count correct retained pieces and recovery delay.",
    ),
    rule(
      "expansion",
      "Contain a changing inventory envelope",
      [
        /\b(expand\w*|expansion|telescoping wall\w*|hopper (?:walls?|net|capacity)|capacity (?:limit|states?)|netting|sliding (?:panels?|walls?)|collaps\w* hopper)\b/,
      ],
      ["physical-2026-2910-rebuild-hopper", "physical-2026-1678-expansion"],
      "Compare intake-linked expansion with horizontal and vertical changes tied to different mechanisms.",
      "Useful capacity depends on compressed inventory, panel overlap and loaded wall deflection.",
      "Move every linked axis independently where possible. Test trapped pieces, transient gaps and net excursion through the lowest field opening.",
    ),
    rule(
      "meter",
      "Meter parallel feeds and control back pressure",
      [
        /\b(metering|spindex\w*|serialization|seriali[sz]er|feeder (?:lanes?|speed)|rotor|back ?pressure|multi lane|independent feed|parallel (?:streams|lanes|feeds)|singulat\w*)\b/,
      ],
      ["tech-df1392177a72d1aa1e-19", "tech-web-4414-112"],
      "Compare independently controlled rotor and feed stages with packing relief at the rotor boundary.",
      "A rotor index does not guarantee transfer. Confirm instantaneous exit occupancy and pinch direction.",
      "Test a full bin, asymmetric loading, one disabled stream and the tail. Compare actual accepted feed against a direct open path.",
    ),
    // Manipulation and launch
    rule(
      "grip",
      "Choose active, passive or internal grip",
      [
        /\b(grip\w*|claw\w*|end effector\w*|pinch roller\w*|finger\w*|grasp\w*|clamping)\b/,
      ],
      ["tech-fea3938f462d86d32d-120", "study6-2023-930"],
      "Compare internal engagement with a running belt gripper requiring clearance from the carpet.",
      "Jaw length and opening shape can preclude a required approach before torque becomes limiting.",
      "Test minimum purchase, material variation, acceleration and release drag through the most restricted pose.",
    ),
    rule(
      "wrist",
      "Allocate orientation axes",
      [
        /\b(wrist\w*|shoulder|degrees? of freedom|dof|jointed arm|articulat\w*|arm linkage|four bar|virtual linkage)\b/,
      ],
      ["tech-6054858ce2266dbdc2-41", "tech-b99a49d2db2fb68f4f-58"],
      "Compare coupled differential orientation with distinct shoulder and wrist reductions.",
      "Joint angles, output speed and available torque can couple through a differential or remote drive.",
      "Map all required tool poses and intervention paths. Compare reduced axes under simultaneous speed and load limits.",
    ),
    rule(
      "rigging",
      "Route and tension a stage drive",
      [
        /\b(rigging|spools?|rope\w*|dyneema|reev\w*|cascade|counterbalanc\w*|continuous lift|return spring|cable tension|line management|elevator stages?)\b/,
      ],
      ["tech-b99a49d2db2fb68f4f-57", "study6-2023-1678"],
      "Compare spool and tower stiffening with explicit line management in a continuous lift.",
      "Check opposite-stage synchronization and the changing effective drum radius.",
      "Trace both line ends and every redirect. Calculate payout and tension at each stage transition, reversal and loss of power.",
    ),
    rule(
      "precision",
      "Allocate the error budget",
      [
        /\b(precision|backlash|deflection|toleranc\w*|repeatability|stiffness|position error|placement accuracy|alignment error)\b/,
      ],
      ["study6-2025-604", "tech-fea3938f462d86d32d-116"],
      "Compare reduced lift twist and shimmed joints with wheel compliance affecting tool position.",
      "Encoder resolution alone omits structural and contact errors between the carpet and tool.",
      "Budget the error from wheel to release. Repeat under load, reversed approach and the smallest target opening.",
    ),
    rule(
      "elevation",
      "Select a fixed or moving launch angle",
      [
        /\b(fixed angle|hood\w*|launch angle|shot angle|pitch axis|shot map|ballistic\w*|range table|variable angle|shooting distance)\b/,
      ],
      ["study6-2026-9496", "tech-3b948aa1f27320cf6d-105"],
      "Compare a bounded fixed-angle solution with counterbalanced angle control and output sensing.",
      "Chassis aiming must have enough legal floor area. Allow for defended access and target elevation.",
      "Map make probability by range and trajectory height under sag. Charge the fixed option for repositioning and the moving option for settling.",
    ),
    rule(
      "moving",
      "Lead the target from a moving chassis",
      [
        /\b(moving shots?|shoot\w* (?:on the move|while moving|in motion)|time of flight|flight time|motion compensation|lead the target|velocity compensation)\b/,
      ],
      ["study6-2022-1690", "tech-df1392177a72d1aa1e-21"],
      "Compare velocity-aware shot modeling with empirical flight time and latency compensation.",
      "Transfer the state model only. Chassis aiming changes turn time and launch-point velocity.",
      "Measure lateral miss against speed, yaw rate, latency and feed timing. Compare with stopping to shoot.",
    ),
    rule(
      "recovery",
      "Restore launch speed under repeated impacts",
      [
        /\b(flywheel\w*|rpm (?:dip|drop|recovery|sag)|spin up|spinup|shot recovery|launch recovery|stored energy|wheel inertia|shooter readiness)\b/,
      ],
      ["tech-6d8168bcbb62d71a38-5", "tech-1e35160c2e3b44126d-24"],
      "Compare powered hood contact and an overdriven flywheel with independent launchers using inertia kits.",
      "Reported discharge rate does not establish sustained hits or electrical reserve.",
      "Bound energy lost per release and available recovery under shared current limits. Measure first, middle and last exit speeds.",
    ),
    // Endgame and mobility
    rule(
      "latch",
      "Separate capture, lift and retention",
      [
        /\b(latch\w*|ratchet\w*|hooks?|anti backdrive|power off|power loss|backdrive|disable retention|missed engagement|static hold)\b/,
      ],
      ["tech-fea3938f462d86d32d-121", "tech-ffe1c28c7bdb167b96-53"],
      "Compare magnetic cage intake and one-way latches with powered capture and a ratcheting winch.",
      "Check actual engagement material, approach error, load directions and the rule for when power ends.",
      "Test partial capture, one-sided loading, loss of power at every transition and controlled unloading. Verify retained support separately.",
    ),
    rule(
      "balance",
      "Establish and shift support on a platform",
      [
        /\b(balanc\w*|charging station|support polygon|tilting platform|platform crossing|level (?:a |the )?platform|stabili[sz]er forks?)\b/,
      ],
      ["tech-1b0b189d42a421199e-85", "tech-ba2298a5d1686ccd7a-92"],
      "Compare sliding forks reacting through the bumper structure with over-center linkage deployment.",
      "Do not assume the field allows an outrigger or supports the same contact pressures.",
      "Plot support reactions at approach, breakover, hold and withdrawal. Check partner access and release effort.",
    ),
    rule(
      "traction",
      "Trade acceleration against drive packaging",
      [
        /\b(traction|acceleration|drivetrain gearing|drive ratio|wheel slip|swerve modules?|tank drive|west coast drive|pushing force|braking)\b/,
      ],
      ["tech-786e3d5aabeae7d675-32", "tech-f93f8ab32955ff8090-81"],
      "Contrast a fixed-wheel six-contact base with a low swerve package and reinforced shaft supports.",
      "Free speed excludes steering, carpet traction, load transfer and electrical sharing.",
      "Time a loaded out-and-back route with stops, lateral alignment and contact. Compare tire slip and peak current.",
    ),
    rule(
      "clearance",
      "Reserve terrain and overhead clearance",
      [
        /\b(ground clearance|breakover|bumper clearance|trench\w*|underpass|overhead|duck\w*|wheelbase|ride height|obstacle crossing|cross (?:a |the )?bump)\b/,
      ],
      ["tech-6054858ce2266dbdc2-37", "tech-1e35160c2e3b44126d-25"],
      "Compare asymmetric module clearance with predictive retraction before an overhead obstacle.",
      "A moving solution must retain clearance at the worst approach speed and sensing latency.",
      "Sweep loaded pitch, roll and diagonal crossing. Test a missed retraction command and a safe alternate route.",
    ),
    // Controls and electrical integration
    rule(
      "perception",
      "Protect measurement geometry",
      [
        /\b(cameras?|april ?tags?|fiducials?|occlusion|field of view|calibrat\w*|latency|pose estimat\w*|rangefind\w*|ranging)\b/,
      ],
      ["history-2019-971-note-5", "tech-3dfd18a3f5f1ef7749-76"],
      "Compare multiple localization views with adaptation to close tag geometry and occupancy.",
      "Occlusion changes with payload, mechanism pose, partner position and camera vibration.",
      "Map blind regions for each pose. Inject stale observations, dropped frames and mount error and measure recovery.",
    ),
    rule(
      "interlock",
      "Confirm ownership before moving",
      [
        /\b(interlock\w*|beam breaks?|proximity|piece detection|state machine|debounc\w*|false positive|current sens\w*|possession sens\w*|timeout\w*)\b/,
      ],
      ["tech-cb12c402d721aad7df-62", "history-2019-1323-note-3"],
      "Compare a two-sensor cradle and current-triggered reversal with a confirmed acquisition and transfer sequence.",
      "A motor command or a timer cannot establish possession. Check ambiguous sensor combinations.",
      "Specify guards, aborts and safe manual recovery. Inject stuck-high, stuck-low and delayed transitions.",
    ),
    rule(
      "power",
      "Budget simultaneous electrical demand",
      [
        /\b(power budget|brown ?out\w*|voltage\w*|current (?:limit\w*|draw|budget|spike\w*)|battery sag|amperage|thermal\w*|overheat\w*|electrical load\w*|stator|supply current|pdh|pdp)\b/,
      ],
      ["study6-2026-7558", "history-2019-1323-note-2"],
      "Compare performance under feed and power changes with a corrected holding-current account.",
      "Treat reported current as conditional on controller, operating point and revision. Check motor and supply currents separately.",
      "Combine drive transients with feed, holding and lift demands. Bound bus voltage, heating and branch availability using verified inputs.",
    ),
    rule(
      "wiring",
      "Route power and signals through motion",
      [
        /\b(wir\w*|harness\w*|cable (?:carrier|chain|routing|management)|can ?bus|electrical (?:panel|cover)|electronics|battery (?:access|change|retention|swap)|strain relief)\b/,
      ],
      ["study6-2025-1706", "tech-bae3039bd0aeeccdcb-29"],
      "Compare controlling a moving cable carrier with relocating electronics around a changing hopper.",
      "A static centerline misses service loops, moving connectors and battery removal.",
      "Sweep bend radius and slack in all poses. Test snag, connector strain, signal continuity and battery exchange with guards installed.",
    ),
    // Build and verification
    rule(
      "transmission",
      "Close the mechanical power path",
      [
        /\b(gearbox\w*|gear train|gear ratio|reduction|sprocket\w*|chain drive|belt (?:drive|tension|routing)|pulley\w*|bearing\w*|shaft\w*|tensioner\w*|remote actuation)\b/,
      ],
      ["history-2019-254-note-4", "history-2019-2910-note-3"],
      "Compare remote wrist drive with deliberate chain tension adjustment and keyed power transfer.",
      "Remote drives couple motion and shift backlash. Trace reactions through supports and frame.",
      "Close center distances, wrap and tension adjustment. Check shaft bending, bearing fit, trapped hardware and loaded reversal error.",
    ),
    rule(
      "fabrication",
      "Compare stock and custom construction",
      [
        /\b(fabricat\w*|machin\w* shop|manufactur\w*|stock (?:parts?|tubing)|cots|custom parts?|print(?:ed|ing)?|cnc|fasteners?|rivets?|cycloidal|shop capability|make or buy)\b/,
      ],
      ["study6-2023-973", "tech-fea3938f462d86d32d-122"],
      "Contrast an adapted stock elevator and simplified grip with a low-backlash custom reduction.",
      "Transfer the make-or-buy decision method. Verify stock revision, shop capability, material and tooling.",
      "Cost lead time, setup, tolerance stack, failed parts and spares. Compare repeatability on the actual process.",
    ),
    rule(
      "service",
      "Design removal paths and repairs",
      [
        /\b(servic\w*|repair\w*|pit time|maintenance|removab\w*|spares?|modular\w*|replacement time|tool access|assembly order)\b/,
      ],
      ["tech-web-9470-109", "architecture-2023-4414-elevator-note"],
      "Compare pivot access to a floor with a mast package designed around simple routing.",
      "A removable panel does not guarantee tool reach or a clear path for the failed assembly.",
      "Time a realistic between-match replacement and retensioning. Count disturbed interfaces and verify repeat alignment.",
    ),
    rule(
      "revision",
      "Check configuration drift and evidence",
      [
        /\b(revisions?|rebuild\w*|redesign\w*|version\w*|as built|as played|fielded|iteration\w*|source conflict|cad mismatch|provenance)\b/,
      ],
      ["study6-2023-3467", "study6-2022-4414"],
      "Contrast an early prototype account with multiple pickup and shooter revisions.",
      "A photograph, code branch, CAD release and event result may describe different builds.",
      "Pin team, date and subsystem revision. Identify changed interfaces, reconcile conflicting sources and retest inherited assumptions.",
    ),
  ];
  const singleLimit = (s) =>
    /\b(one at a time|single possession|single (?:game )?piece (?:limit|cap|possession)|(?:only |at most )?(?:one|1) (?:game )?(?:ball|piece|fuel)(?: at a time| (?:limit|cap|maximum|max))|only (?:one|1) (?:game )?(?:ball|piece|fuel)(?! type)|possession (?:limit|cap)(?: of)? (?:one|1))\b/.test(
      s,
    );
  // Read old unsubmitted packets against the original ordered 13-rule contract.
  function legacyRoute(text) {
    const s = text
      .toLowerCase()
      .replace(/[-_‐‑–—]+/g, " ")
      .replace(/\s+/g, " ");
    const hits = rules
      .slice(0, 13)
      .filter((r) => r.patterns.every((re) => re.test(s)));
    return hits.filter(
      (r) =>
        !(
          r.id === "cargo" &&
          hits.some((h) => ["light", "irregular"].includes(h.id))
        ) &&
        !(r.id === "light" && hits.some((h) => h.id === "irregular")) &&
        !(
          r.id === "bulk" &&
          /\b(one at a time|single possession|only one (?:game )?(?:ball|piece) at|possession (?:limit|cap) (?:of )?(?:one|1))\b/.test(
            s,
          )
        ),
    );
  }
  function route(text) {
    const s = text
      .toLowerCase()
      .replace(/[-_‐‑–—]+/g, " ")
      .replace(/\s+/g, " ")
      // Explicitly excluded mechanisms are not positive search targets. Preserve
      // negative conditions such as "without power" and "no wrong-color cargo".
      .replace(
        /\b(?:do not|avoid|without|no|never|instead of|rather than)\s+(?:using )?(?:an? |the )?(?:handoffs?|hand offs?|transfers?|elevators?|wrists?|climb\w*|vision|cameras?|sensors?|turrets?|pneumatics?|shooters?|hoppers?|spindexers?|launchers?)\b/g,
        " ",
      )
      .replace(
        /\b(sponsor|electrical|electronics|service|side|polycarbonate|access) panels?\b/g,
        "$1 cover",
      );
    const hits = rules.filter((r) => r.patterns.every((re) => re.test(s)));
    const has = (id) => hits.some((r) => r.id === id);
    const single = singleLimit(s);
    return hits.filter(
      (r) =>
        !(r.id === "cargo" && (has("light") || has("irregular"))) &&
        !(r.id === "light" && has("irregular")) &&
        !(single && ["bulk", "expansion", "meter"].includes(r.id)) &&
        !(
          r.id === "ground" &&
          !/\b(?:ground|bumper)\b/.test(s) &&
          !/\bfloor\b/.test(
            s.replace(
              /\b(?:roller|hopper|powered|storage|feed|belt|moving|tilting) floor\b/g,
              "",
            ),
          )
        ),
    );
  }
  // Compare only like-for-like validated Captain cases. No hidden weights or implied design approval.
  function compare(alliance) {
    const cases = alliance?.cases;
    if (!Array.isArray(cases) || !cases.length) return null;
    const scenarios = ["normal", "weak", "offline", "counter"];
    const ids = [...new Set(cases.map((c) => c.option_id))].sort();
    const rows = [];
    for (const id of ids) {
      const row = { id, marginal_rp: [], score_margin: [] };
      for (const name of scenarios) {
        const group = cases.filter((c) => c.case === name);
        const c = group.find((c) => c.option_id === id);
        if (
          !c ||
          group.length !== ids.length ||
          !Number.isFinite(c.rp) ||
          !Number.isFinite(c.without?.rp) ||
          !Array.isArray(c.score) ||
          c.score.length !== 2 ||
          !c.score.every(Number.isFinite)
        )
          return null;
        const control = (x) =>
          JSON.stringify([
            x.partners,
            x.rivals,
            x.without?.rp,
            x.without?.score,
          ]);
        if (!group.every((x) => control(c) === control(x))) return null;
        row.marginal_rp.push(+(c.rp - c.without.rp).toFixed(6));
        row.score_margin.push(c.score[0] - c.score[1]);
      }
      rows.push(row);
    }
    for (const r of rows) {
      r.rp_dominated_by = rows
        .filter(
          (t) =>
            t.marginal_rp.every((v, i) => v >= r.marginal_rp[i]) &&
            t.marginal_rp.some((v, i) => v > r.marginal_rp[i]),
        )
        .map((t) => t.id);
    }
    return {
      scenarios,
      rows,
      review: rows.filter((r) => !r.rp_dominated_by.length).map((r) => r.id),
      scope:
        "Qualification comparison only. Each vector follows scenarios in order. Recheck feasibility, approved actions, solo bonuses, tiebreaks and playoff value before human selection.",
    };
  }
  function nextTask(a, k) {
    const instruction = [
      "Read the manual without the library.",
      "Compare two lineages and retain a rival and reversal test.",
      "Verify the selected and rival interfaces against bodies and swept poses.",
      "Check source conditions against units, concurrent loads and adverse cases.",
      "Reconcile sources, solver picks and remaining holds before release.",
    ][k];
    if (a.priority === "could")
      return "Defer unless it preserves every higher priority and fits the available resources.";
    if (k === 1 && !a.picks.length)
      return "Widen the search. Record an evidence gap and request clarification if the decision is blocked.";
    if (k > 1 && !a.chosen.length)
      return a.priority === "must"
        ? "Reopen selection. A required task lacks a retained mechanism."
        : "Justify exclusion or reopen selection.";
    if (k > 2 && !a.bodies.length && a.priority === "must")
      return "Reopen the layout. Trace this task to the missing body and pose.";
    if (k === 4 && a.studies.some((s) => !s.feasible))
      return "Hold release. Resolve the failed study and recheck the whole cycle.";
    return instruction;
  }
  function manifest(pass, allowed) {
    const rows = rules.map(({ patterns, records, ...r }) => ({
      ...r,
      match_all: patterns.map((re) => re.source),
      records: records.filter(
        (id) => !allowed || allowed.has(Evidence.summary(id).robot),
      ),
    }));
    return {
      version: 2,
      pass,
      principles,
      gates,
      order,
      decisions: ArchPlan.decisions,
      archetypes: ArchPlan.scope(allowed),
      consult: ArchPlan.instructions,
      matching:
        "Lowercase approved outcome and target, replace dashes and underscores with spaces, collapse whitespace. All patterns in a row must match. Use all matching rows in order. Irregular shape supersedes small sphere. Both supersede general cargo. Exclude negated mechanisms, distinguish covers from game panels and powered floors from field pickup. Skip bulk, expansion and metering for single possession. Use the task decision_rules as the authoritative parsed matches. Verify against the manual, especially negation and compound tasks. Empty records in a focused export require wider lookup.",
      fallback:
        "Search functions, mechanism titles, construction, failure modes, seasons and the guide. Record a gap if no credible lineage exists. Do not silently copy a mechanism.",
      rules: rows,
    };
  }
  return {
    principles,
    gates,
    order,
    rules,
    route,
    legacyRoute,
    manifest,
    compare,
    nextTask,
    singleLimit,
    connect: (ctx) => ArchPlan.connect(ctx),
  };
})();

// Decisions are a prerequisite graph. Each row names the evidence to open,
// a challenge with an observable consequence, and the decision to revisit.
const ArchPlan = (() => {
  const families = [
    {
      id: "direct-cycle",
      title: "Direct pickup and placement",
      role: "Single-piece scoring",
      when: "The tool can acquire and score in the required poses without releasing the piece.",
      requires: [
        "Compatible entry and exit grips",
        "Ground access without wheel or bumper conflict",
        "A legal retained transit pose",
      ],
      path: [
        "Approach the exposed piece",
        "Grip at the working face",
        "Confirm seating and fold inward",
        "Travel loaded",
        "Present and release",
        "Retract clear",
      ],
      benefit: "One owner removes transfer timing and jam recovery.",
      cost: "The scoring tool must survive floor strikes and accept approach error.",
      veto: "A required orientation cannot be picked up directly, or loading blocks the next scoring cycle.",
      test: "Compare pickup and release success across entry yaw, wall proximity and worn contacts against a separate collector. Include retry time.",
      records: [
        "study6-2023-1727:construction",
        "study6-2025-359:construction",
        "study6-2023-1325:construction",
      ],
      basis: [
        "End roller gathers directly from floor and station.",
        "Telescoping shoulder avoids transfer at the cost of moving collector mass.",
        "Driver practice changed the need for another collector.",
      ],
      rivals: ["guided-place", "pivot-arm", "lean-cycle"],
      rules: ["ground", "reach", "cube"],
    },
    {
      id: "reversible-path",
      title: "Front and rear delivery",
      role: "Single-piece scoring",
      when: "Turning at the target or source consumes a material part of each cycle.",
      requires: [
        "Legal rear release and visibility",
        "Continuous grip through reversal",
        "Clear structure through both sweeps",
      ],
      path: [
        "Acquire on the accessible face",
        "Identify orientation",
        "Choose the shorter legal approach",
        "Reverse the wrist or pass through the frame",
        "Release on the selected side",
        "Return to pickup",
      ],
      benefit:
        "Cuts whole-robot turns and gives a second approach around congestion.",
      cost: "Backside visibility, cable travel and clearance become limiting interfaces.",
      veto: "Either path loses grip through reversal or violates extension, frame or station clearances.",
      test: "Compare identical front and rear routes with a timed chassis turn. Include missed alignment, cable sweep and a late side change.",
      records: [
        "history-2019-1678-note-2:construction",
        "tech-c8be42e3972c8859d8-45:construction",
        "history-2018-254-note-2:construction",
      ],
      basis: [
        "Front and rear scoring via pass-through elevator.",
        "Reversible handoff and scoring with distinct roller directions.",
        "Separate driven wrist on a cube gripper. Transfer the turnover principle only.",
      ],
      rivals: ["direct-cycle", "elevator-wrist", "pivot-arm"],
      rules: ["cube", "panel", "reach"],
    },
    {
      id: "indexed-shot",
      title: "Staged chassis-aimed shooter",
      role: "Launch scoring",
      when: "Controlled single releases or repeatable starting position matter more than parallel flow.",
      requires: [
        "Permitted launch geometry",
        "Measurable piece position",
        "Reachable aiming poses and retention while braking",
      ],
      path: [
        "Center the piece",
        "Detect the staged position",
        "Hold clear of launch wheels",
        "Aim chassis and verify speed",
        "Meter one release",
        "Confirm exit or reverse a jam",
      ],
      benefit:
        "A defined starting state isolates launch variation from acquisition.",
      cost: "Staging, aiming and speed recovery can serialize the entire cycle.",
      veto: "The required launch region cannot be covered from legal chassis poses, even with justified elevation adjustment.",
      test: "Map first-shot delay, miss spread and recovery after a late pickup or low voltage. Compare fixed elevation with one adjustable axis.",
      records: [
        "tech-c3e9d55e9042421508-125:construction",
        "study6-2022-1619:construction",
        "study6-2026-9496:construction",
      ],
      basis: [
        "Low-mass staging and preacceleration integrated with the shooter.",
        "Belts retain and feed into a fixed-heading launcher.",
        "Fixed hood with speed adjustment, chassis aim and fallback.",
      ],
      rivals: ["mobile-shot", "bulk-drum", "lean-cycle"],
      rules: ["irregular", "light", "cargo", "control"],
    },
    {
      id: "mobile-shot",
      title: "Moving release with chassis aim",
      role: "Launch scoring",
      when: "Stopping to aim loses scoring windows and the drive can hold the required heading while translating.",
      requires: [
        "Known release delay and flight-time range",
        "Timestamped pose and velocity",
        "Safe stationary fallback",
      ],
      path: [
        "Stage while driving",
        "Estimate target relative motion at release",
        "Steer chassis onto predicted bearing",
        "Check speed and pose uncertainty",
        "Gate release or slow to the stationary shot",
        "Check miss and recover",
      ],
      benefit: "Overlaps transit and scoring under measured motion limits.",
      cost: "Position error, yaw rate and speed sag now couple to release timing.",
      veto: "The motion error budget exceeds target tolerance, or chassis steering sacrifices more time than stopping.",
      test: "Compare credited hits per legal window against stop-and-shoot across lateral acceleration, delayed vision and missed detections.",
      records: [
        "tech-fd6ffec203a0f28f66-102:construction",
        "tech-df1392177a72d1aa1e-21:construction",
        "study6-2022-1690:construction",
      ],
      basis: [
        "Velocity compensation and diversion on missing game pieces.",
        "Gyro latency and flight-time modeling only. Exclude the turret.",
        "Distance plus chassis velocity as model inputs only. Exclude the turret.",
      ],
      rivals: ["indexed-shot", "autonomous-cycle", "bulk-drum"],
      rules: ["control", "light", "irregular"],
    },
    {
      id: "bulk-drum",
      title: "Wide floor and common drum",
      role: "Bulk scoring",
      when: "Many pieces can be held and the scoring window rewards a short burst.",
      requires: [
        "Legal multi-piece inventory",
        "Sufficient supply, width and energy",
        "Containment at full and nearly empty load",
      ],
      path: [
        "Collect across the bumper",
        "Contain inventory during travel",
        "Drive the floor under load",
        "Feed across the tower width",
        "Accelerate at a common drum",
        "Recover speed and clear residual pieces",
      ],
      benefit:
        "Maintaining width can eliminate a serial bottleneck in a short window.",
      cost: "Crowd pressure, uneven loading and a shared wheel-speed drop can affect every release.",
      veto: "A possession cap, supply rate or required narrowing removes the throughput gain.",
      test: "Measure first release to last exit, residual inventory, current and credited hits for full, partial and one-sided loads. Compare equal supply and stored energy.",
      records: [
        "tech-6d8168bcbb62d71a38-4:construction",
        "tech-6d8168bcbb62d71a38-5:construction",
        "tech-bae3039bd0aeeccdcb-30:construction",
        "tech-discussion-2542026-127:construction",
      ],
      basis: [
        "RE-BLITZ widened floor and feeder into the tower.",
        "Same RE-BLITZ revision, drum and speed recovery. Treat its rate as a team report.",
        "DCMP change to a four-wide drum feed.",
        "Floor revisions address binding, shaft failure and escaped belts.",
      ],
      rivals: ["bulk-lanes", "indexed-shot", "relay-feed"],
      rules: ["bulk", "light"],
    },
    {
      id: "bulk-lanes",
      title: "Divided parallel feed",
      role: "Bulk scoring",
      when: "Crowding or unequal feed across a wide exit dominates lost shots.",
      requires: [
        "Multiple legal simultaneous pieces",
        "Width for dividers, drive supports and clearing",
        "One blocked lane can be isolated or cleared",
      ],
      path: [
        "Capture into shared storage",
        "Spread the load before the split",
        "Guide into parallel feeds",
        "Detect starvation or blockage",
        "Meter to launch surfaces",
        "Recover the lagging lane",
      ],
      benefit:
        "Separate feeds allow independent control of arrival timing and localized jams.",
      cost: "Dividers consume volume and create bridging points. More drives can raise peak current.",
      veto: "The split creates a stable bridge, or one lane routinely starves while another saturates.",
      test: "Block each lane in turn and sweep entry offset. Compare legal hits, last-piece clearance and bus sag with an undivided floor.",
      records: [
        "tech-1e35160c2e3b44126d-23:construction",
        "tech-1e35160c2e3b44126d-24:construction",
        "tech-9edf90221b2e646336-11:construction",
        "tech-web-9470-107:construction",
      ],
      basis: [
        "Active wedges and center divider before two streams.",
        "Paired launchers on that same robot.",
        "Three-lane prototype reduced to two with an S-path and drum.",
        "A channel-to-open-path change is a counterexample to permanent dividers.",
      ],
      rivals: ["bulk-drum", "indexed-shot", "relay-feed"],
      rules: ["bulk", "light", "cargo"],
    },
    {
      id: "relay-feed",
      title: "Scorer with a passing mode",
      role: "Alliance strategy",
      when: "Short relay trips can raise alliance output during restricted or congested scoring windows.",
      requires: [
        "Legal passing corridor and inventory",
        "A credible receiving route",
        "Independent direct scoring when the receiver is absent",
      ],
      path: [
        "Acquire from contested supply",
        "Retain the next scoring reserve",
        "Check receiver and legal corridor",
        "Send a controlled pass or keep the load",
        "Return to direct scoring",
      ],
      benefit:
        "Keeps collection useful between personal scoring opportunities.",
      cost: "Missed passes, field losses and duplicated travel can erase alliance benefit.",
      veto: "Passing sacrifices a mandatory solo objective or depends on a receiver unavailable in the weak-partner case.",
      test: "Compare net alliance scores with and without passing for a ready, late and absent receiver. Track losses and reserve at the next window.",
      records: [
        "tech-75601cba410631181a-2:construction",
        "tech-86ae539d8a57982e4c-14:construction",
      ],
      basis: [
        "Original BLITZ passing context. Keep separate from the RE-BLITZ drum rebuild.",
        "Minimum inventory control while passing. Transfer inventory policy only.",
      ],
      rivals: ["bulk-drum", "pressure-cycle", "mobile-shot"],
      rules: ["bulk", "control"],
    },
    {
      id: "guided-place",
      title: "Guided loading and precise placement",
      role: "Single-piece scoring",
      when: "A predictable supply opening or narrower final grip rewards upstream orientation.",
      requires: [
        "Legal supply access",
        "A datum for orientation",
        "Defined receiver overlap and a reverse route",
      ],
      path: [
        "Capture through a funnel or collector",
        "Align against a guide",
        "Measure the seating state",
        "Overlap receiver contact",
        "Lift and align to the target",
        "Release and clear",
      ],
      benefit:
        "A conditioned handoff can simplify the distal tool and widen effective acquisition.",
      cost: "Every extra contact introduces another potential trapped orientation or mistimed release.",
      veto: "A stable wrong orientation persists or the supply approach becomes inaccessible under defense.",
      test: "Sweep both presentation directions, lateral error and simultaneous release. Time recovery from a reversed piece against direct pickup.",
      records: [
        "604-expansion-2025-3:construction",
        "tech-6054858ce2266dbdc2-39:construction",
        "tech-cb12c402d721aad7df-62:construction",
      ],
      basis: [
        "Station funnel and independently powered gripper contacts.",
        "Upper and lower rollers condition a direct handoff.",
        "Active straightening, reversal and anti-bounce cradle as alternatives to passive guides.",
      ],
      rivals: ["direct-cycle", "elevator-wrist", "shared-tool"],
      rules: ["orient", "cone", "reach", "panel"],
    },
    {
      id: "pivot-arm",
      title: "Rotary placement arm",
      role: "Placement structure",
      when: "Required poses fit a swept arc or a compact sequence of linked arcs.",
      requires: [
        "Known wrist orientation at every target",
        "Supported pivot and controlled backlash",
        "Loaded stability throughout the arc",
      ],
      path: [
        "Acquire at a supported low pose",
        "Retract inside transit limits",
        "Accelerate shoulder and optional elbow",
        "Settle the tool angle",
        "Release without dragging the target",
        "Fold through a clear return arc",
      ],
      benefit:
        "Fixed-length links can reach around obstacles with little linear guidance hardware.",
      cost: "Joint errors amplify with reach. Gravity torque and chassis loading vary with pose.",
      veto: "The loaded sweep intersects a required corridor, or holding torque and deflection cannot meet the target.",
      test: "Plot loaded torque and tip error through the full arc. Compare a single joint, a second joint and a straight lift on equal clearance and settling time.",
      records: [
        "tech-6aaa544e036a9d5234-87:construction",
        "study6-2023-2046:construction",
        "tech-c3e9d55e9042421508-124:construction",
      ],
      basis: [
        "Two driven joints with counterbalanced shoulder.",
        "Low transmissions and a rigid support in the collect pose.",
        "Single-joint reuse as a simpler rotary control, from a different game.",
      ],
      rivals: ["direct-cycle", "elevator-wrist", "telescoping-reach"],
      rules: ["reach", "cone", "cube"],
    },
    {
      id: "elevator-wrist",
      title: "Vertical lift with wrist",
      role: "Placement structure",
      when: "Several destinations share comparable horizontal distance but different heights and release angles.",
      requires: [
        "Usable lift stroke within stow limits",
        "Guidance, rigging and harness space",
        "Sufficient grip at peak acceleration",
      ],
      path: [
        "Seat and retain the piece",
        "Move to safe lift clearance",
        "Raise the carriage",
        "Orient the wrist during safe travel",
        "Settle and place",
        "Retract below the transit ceiling",
      ],
      benefit:
        "Separating height from orientation simplifies repeatable alignment across levels.",
      cost: "Elevated mass, guide drag, cable management and stage racking affect recovery.",
      veto: "Either loaded side binds, or the highest placement lacks stability or release clearance.",
      test: "Compare one stage, continuous and cascade lifts under the same payload. Check skew, tip deflection, backlash and full release-to-retract time.",
      records: [
        "study6-2025-604:construction",
        "tech-ffe1c28c7bdb167b96-51:construction",
        "tech-dd729524010212768b-68:construction",
      ],
      basis: [
        "Single-stage anti-twist chain drive and shimmed arm and wrist.",
        "Continuous internally belted lift. Reported travel excludes the rest of the cycle.",
        "Cascade rigging and counterbalance.",
      ],
      rivals: ["pivot-arm", "telescoping-reach", "guided-place"],
      rules: ["reach", "cube", "cone"],
    },
    {
      id: "telescoping-reach",
      title: "Retractable horizontal reach",
      role: "Placement structure",
      when: "A barrier separates legal chassis positions from one or more targets, while transit favors a short folded envelope.",
      requires: [
        "Target offsets beyond a simpler tool",
        "Loaded overlap in every stage",
        "A controlled retraction corridor",
      ],
      path: [
        "Grip while retracted",
        "Align to a legal stand-off",
        "Set height or shoulder angle",
        "Extend with overlap maintained",
        "Release and withdraw from the target",
        "Retract before driving away",
      ],
      benefit:
        "Variable reach can clear a barrier without a large shoulder sweep.",
      cost: "Compliance, backlash, changing load moment and long service loops grow with extension.",
      veto: "A simpler pivot covers the same poses with greater loaded margin, or a jam leaves no legal retreat.",
      test: "Check cantilever deflection, bearing spacing, cable tension and tip reserve at full extension. Repeat with an offset target and an interrupted retreat.",
      records: [
        "tech-1b0b189d42a421199e-82:construction",
        "tech-ba2298a5d1686ccd7a-91:construction",
        "study6-2023-2910:construction",
      ],
      basis: [
        "Independent vertical and inclined extension axes.",
        "Light telescoping arm and shimmed rotary interfaces.",
        "Telescoping shoulder and wrist with separate floor and shelf poses.",
      ],
      rivals: ["elevator-wrist", "pivot-arm", "direct-cycle"],
      rules: ["reach", "cube", "cone"],
    },
    {
      id: "shared-tool",
      title: "Shared manipulator for dissimilar pieces",
      role: "Hybrid scoring",
      when: "The robot must handle two piece types but only one occupies the tool at a time.",
      requires: [
        "Compatible retention and release geometry",
        "A reliable way to select the piece mode",
        "Legal switching and recovery",
      ],
      path: [
        "Identify the piece and entry pose",
        "Select contacts and speed",
        "Capture against the correct datum",
        "Confirm the held state",
        "Move to the matching target",
        "Release and reset the tool",
      ],
      benefit:
        "One carriage and motion path can reduce distal mass and duplicate hardware.",
      cost: "Contact stiffness, ratio and clearances become compromises between piece types.",
      veto: "Either piece slips, collides with an inactive contact or cannot clear without losing another mandatory action.",
      test: "Run alternating piece types and adverse orientations. Measure retention under braking, mode-switch time and release accuracy against separate tools.",
      records: [
        "tech-c8be42e3972c8859d8-45:construction",
        "tech-dd729524010212768b-69:construction",
        "tech-b99a49d2db2fb68f4f-56:construction",
        "study6-2023-2468:construction",
      ],
      basis: [
        "One manipulator with different roller directions.",
        "Piece-specific contacts share one drive through separate ratios.",
        "Changing compression and shields affects both grip and release.",
        "Narrow gripper on a tilted lift for two other piece shapes.",
      ],
      rivals: ["split-path", "direct-cycle", "guided-place"],
      rules: ["panel", "cone", "cube", "reach"],
    },
    {
      id: "split-path",
      title: "Dedicated secondary piece or low goal route",
      role: "Hybrid scoring",
      when: "A mandatory second task has incompatible contact, height or timing needs and the shared tool blocks productive cycles.",
      requires: [
        "Legal occupancy in all modes",
        "Independent access to both routes",
        "Interlocks for shared space and power",
      ],
      path: [
        "Select the active source",
        "Route to the matching collector",
        "Retain or transfer with positive ownership",
        "Inhibit conflicting motions",
        "Score at the matching goal",
        "Clear the common workspace",
      ],
      benefit:
        "Secondary work may proceed without repositioning the main scorer.",
      cost: "A second path consumes width, mass, current and fabrication time even when unused.",
      veto: "Added work produces no measurable alliance advantage, or either route loses its safe clearing pose.",
      test: "Compare complete mixed-task schedules with the second route enabled and removed. Count interference holds and simultaneous peak load.",
      records: [
        "study6-2025-694:construction",
        "tech-fea3938f462d86d32d-119:construction",
        "tech-b99a49d2db2fb68f4f-60:construction",
        "study6-2024-1678:construction",
      ],
      basis: [
        "Dedicated floor and low-goal arm alongside station loading.",
        "Separate floor intake with a transmission sharing climb space.",
        "Removal after prototype comparison is the control for excess complexity.",
        "Single piece routed to two scoring destinations, a routing analogy only.",
      ],
      rivals: ["shared-tool", "reversible-path", "lean-cycle"],
      rules: ["panel", "cone", "reach", "ground"],
    },
    {
      id: "low-clearance",
      title: "Low transit scorer",
      role: "Mobility and field access",
      when: "A short legal passage or terrain shortcut changes access to supply or scoring.",
      requires: [
        "Measured loaded height, width and ground clearance",
        "Protected mechanisms in the travel pose",
        "A usable detour on stow failure",
      ],
      path: [
        "Load within the frame",
        "Secure inventory",
        "Confirm transit envelope",
        "Cross the shortcut at controlled speed",
        "Verify deployment and retained load",
        "Score and stow",
      ],
      benefit:
        "Shorter travel and a low mass distribution can increase completed cycles without a faster mechanism.",
      cost: "Stow travel, roof compression and underbody clearance can constrain usable volume and speed.",
      veto: "Loaded swept geometry or the rules invalidate the shortcut, or stowing takes longer than the detour.",
      test: "Compare loaded shortcut and detour times with chassis pitch, field variation and failed stow. Count spillage, snags and repeatability.",
      records: [
        "history-2018-148-note-1:construction",
        "study6-2026-9128:construction",
        "tech-bae3039bd0aeeccdcb-29:construction",
      ],
      basis: [
        "Reduced chassis and collapsed envelope for under-scale travel.",
        "Flexible roof compresses for trench transit and returns afterward. Verify current contact rules.",
        "Net containment and electrical access during a trench-oriented rebuild.",
      ],
      rivals: ["pressure-cycle", "bulk-drum", "telescoping-reach"],
      rules: ["drive", "bulk", "reach"],
    },
    {
      id: "autonomous-cycle",
      title: "Adaptive opening with reusable scoring path",
      role: "Match timing",
      when: "Early uncontested inventory or an autonomous bonus can change the preferred starting configuration.",
      requires: [
        "Legal starts and partner separation",
        "A sensor for acquisition or scoring confirmation",
        "An independent scoring route after a missed pickup",
      ],
      path: [
        "Verify starting pose and preload",
        "Deliver the first legal score",
        "Approach reserved supply",
        "Confirm capture or branch to a fallback",
        "Return and score within the remaining time",
        "Hand over in a safe state",
      ],
      benefit:
        "Confirmed states keep an early miss from invalidating every later action.",
      cost: "Visibility, field calibration, partner negotiation and practice effort compete with mechanism development.",
      veto: "An alternate branch crosses a reserved path, violates a phase rule or cannot exit safely before control changes.",
      test: "Run each starting lane with missing supply, displaced pieces, blocked vision and delayed partners. Compare expected credited output to a conservative opener.",
      records: [
        "tech-fd6ffec203a0f28f66-102:construction",
        "604-expansion-2026-7:construction",
        "study6-2022-5940:construction",
      ],
      basis: [
        "Correction to actual piece location and missing-piece diversion.",
        "Partner path timing, reusable partial paths and pauses.",
        "Second collector added for drive-by acquisition, a physical alternative to rerouting.",
      ],
      rivals: ["direct-cycle", "mobile-shot", "pressure-cycle"],
      rules: ["control", "ground", "drive"],
    },
    {
      id: "climb-cycle",
      title: "Cycle scorer with timed endgame capture",
      role: "Match timing",
      when: "A climb, suspension or endgame threshold may outweigh one more scoring cycle.",
      requires: [
        "A legal attachment and final state",
        "A continuous support path to the frame",
        "Time for approach, engagement and at least the planned recovery",
      ],
      path: [
        "Finish or abandon the last cycle at a decision point",
        "Clear shared space",
        "Approach and guide the target",
        "Confirm engagement before loading",
        "Raise and mechanically retain",
        "Verify final position after disable",
      ],
      benefit:
        "An independent endgame can protect a ranking threshold when partner capability is uncertain.",
      cost: "Added mass and captured space tax every cycle. A missed latch also consumes the remaining scoring window.",
      veto: "The attachment cannot retain the loaded robot when power is lost, or the opportunity cost defeats an optional objective.",
      test: "Compare climb, retry and continued scoring with weak and capable partners. Separate qualification bonus from playoff margin. Check shock and power-off support.",
      records: [
        "tech-cb12c402d721aad7df-65:construction",
        "tech-c8be42e3972c8859d8-46:construction",
        "study6-2022-176:construction",
        "tech-9edf90221b2e646336-12:construction",
      ],
      basis: [
        "Rope winch with ratchet and capture guides.",
        "Shared arm and moving carriage to change hanging balance.",
        "Climb versus continued scoring depends on partner coverage. Transfer the decision only.",
        "Rejected climb package documents a storage tradeoff.",
      ],
      rivals: ["lean-cycle", "pressure-cycle", "autonomous-cycle"],
      rules: ["climb", "control", "drive"],
    },
    {
      id: "pressure-cycle",
      title: "Contact-resilient scorer with selective defense",
      role: "Alliance strategy",
      when: "Congestion, vulnerable supply approaches or brief legal denial opportunities alter the value of another cycle.",
      requires: [
        "Current protected zones and contact limits",
        "Protected acquisition and realistic traction",
        "A clear path back to independent scoring",
      ],
      path: [
        "Choose an available supply route",
        "Acquire and secure inside the frame",
        "Route around pressure",
        "Score and clear the target",
        "Take a bounded legal defensive interval only if justified",
        "Disengage and resume scoring",
      ],
      benefit:
        "A second supply approach and a stable drive reduce reliance on one contested corridor.",
      cost: "Extra protection and traction can cost speed. Denial trades personal scoring time against uncertain opponent losses and foul exposure.",
      veto: "The plan requires prohibited contact, cannot disengage legally or fails an approved scoring floor.",
      test: "Compare score-only, alternate-source and timed defense cases. Include partner traffic, opponent rerouting, penalties and missed re-entry. Verify sprint recovery under load.",
      records: [
        "study6-2025-111:construction",
        "study6-2025-1778:construction",
        "history-2019-254-note-1:construction",
      ],
      basis: [
        "Defense at the loading station motivated a later floor collector.",
        "Station vulnerability informed a wide ground-intake decision.",
        "Low-gear control and defense versus travel gearing. Transfer drive considerations only.",
      ],
      rivals: ["low-clearance", "relay-feed", "autonomous-cycle"],
      rules: ["drive", "ground", "control"],
    },
    {
      id: "lean-cycle",
      title: "Resource-limited primary scorer",
      role: "Build and practice strategy",
      when: "A smaller proven mechanism set may outscore a broader design after build delays, failures and lost practice.",
      requires: [
        "Every mandatory task remains covered",
        "Known stock, tools and team capabilities",
        "A practice-ready date and repair plan",
      ],
      path: [
        "Collect from the most reliable legal source",
        "Retain with the fewest necessary contacts",
        "Drive to a repeatable pose",
        "Release through a bounded working range",
        "Recover manually on sensor loss",
        "Repeat without reconfiguration",
      ],
      benefit:
        "Stock interfaces and fewer axes reserve time for reliability, autonomous practice and spare assemblies.",
      cost: "A narrow scoring region or fewer secondary options may be easier for opponents to deny.",
      veto: "Simplification loses an approved must, depends on a partner for routine scoring or leaves no reachable fallback.",
      test: "Build the smallest scoring prototype first. Compare delivered cycles after practice, repair downtime and spare count against a higher-capability candidate.",
      records: [
        "study6-2023-973:construction",
        "tech-c3e9d55e9042421508-124:construction",
        "tech-786e3d5aabeae7d675-32:construction",
        "study6-2022-2046:construction",
      ],
      basis: [
        "Adapted commercial lift and removal of an unnecessary roller.",
        "A familiar single-joint drive protected practice time.",
        "Simple drive selected for maintenance and short sprints.",
        "Bounded fixed-heading, fixed-elevation scoring as a range compromise.",
      ],
      rivals: ["direct-cycle", "indexed-shot", "climb-cycle"],
      rules: ["drive", "control", "ground"],
    },
  ];
  const byId = new Map(families.map((f) => [f.id, f]));
  const keys = (s) => (s ? s.split(" ") : []);
  const step = (
    id,
    pass,
    parents,
    title,
    question,
    check,
    reopen,
    focus,
    functions,
    bp,
    compare,
  ) => ({
    id,
    pass,
    after: keys(parents),
    title,
    question,
    check,
    reopen,
    rules: keys(focus),
    functions: keys(functions),
    practice: "BP-" + bp,
    compare,
  });
  const decisions = [
    step(
      "manual",
      1,
      "",
      "Legal actions and geometry",
      "Which states, contacts, transitions and time windows are legal for each piece and robot?",
      "Cite pages and diagrams for possession, starting size, dynamic envelope, protected space, scoring and RP prerequisites. Block unresolved contradictions.",
      "manual",
      "role",
      "Controls",
      311,
    ),
    step(
      "value",
      1,
      "manual",
      "Independent scoring and alliance value",
      "Which outcomes can we secure alone with a weak partner?",
      "Compare marginal qualification RP against a matched absence and playoff margin against the best counter. Include thresholds, tiebreaks, deadlines and wasted surplus.",
      "manual",
      "prioritize role",
      "Endgame",
      52,
      "secondary-task-envelope",
    ),
    step(
      "field",
      1,
      "manual",
      "Field access and supply",
      "Where does each legal piece originate and who can deny it?",
      "Map starts, replenishment, travel lanes, traffic, return distances and interference. Compare short loops to long cycles under contested access.",
      "manual",
      "supply drive traction station",
      "Mobility Pickup",
      42,
    ),
    step(
      "budget",
      1,
      "field value",
      "Cycle and throughput budget",
      "Where does supply, movement or release actually limit output?",
      "Account for preload, acquisition, storage cap, transit, queueing, transfer, scoring, misses and reset. Count overlaps once. Run two orders and a late miss.",
      "value",
      "schedule supply prioritize",
      "Transfer Launch",
      62,
      "fuel-throughput-at-field-scale",
    ),
    step(
      "scope",
      1,
      "budget",
      "Team capacity and priorities",
      "Which features justify consuming a build or driver practice window?",
      "Keep a simple independent control. Budget fabrication, money, staffing, software and iteration. Stop for owner priorities before opening precedents.",
      "budget",
      "role prioritize fabrication",
      "Fabrication",
      40,
      "secondary-task-envelope",
    ),
    step(
      "role",
      2,
      "scope",
      "Alliance role and archetypes",
      "Which captain, cycle specialist or hybrid can carry a weak partner?",
      "Keep a control and a different path. Reprice the role with denied supply, a failed partner, match phase changes and a prepared rival.",
      "value",
      "role prioritize supply schedule",
      "Pickup Mobility Transfer",
      48,
      "secondary-task-envelope",
    ),
    step(
      "inventory",
      2,
      "role",
      "Piece states and possession",
      "Single, paired, separate or bulk ownership?",
      "Inventory allowed pose, compliance, dimensions and orientation at each contact. Identify the owner during braking, rejection and a simultaneous arrival.",
      "manual",
      "orient irregular bulk cargo panel cone cube retention reject",
      "Pickup Transfer Placement",
      74,
      "possession-handoff",
    ),
    step(
      "route",
      2,
      "inventory field",
      "Complete path and handoffs",
      "Can the same tool acquire and score? Same end, through frame, reversal or a staged path?",
      "Draw the piece center and contact normals from inlet through release and recovery. Delete one transition and repeat the worst cycle.",
      "inventory",
      "ownership reuse split routing handoff",
      "Pickup Transfer Placement",
      49,
      "possession-handoff",
    ),
    step(
      "frame",
      2,
      "route",
      "Frame, height and drive envelope",
      "Compare low direct, raised and folding layouts against the field route.",
      "Section a loaded path through the bumper, pan, wheels and protected service space. Count lost lanes, true stowed height and unnecessary bends.",
      "route",
      "drive profile clearance stability sweep",
      "Mobility Reach",
      60,
      "low-versus-raised",
    ),
    step(
      "acquire",
      2,
      "inventory frame",
      "Acquisition source and entry",
      "Fixed, deployable, human feed or combined intake?",
      "Determine first powered contact over the full entry width. Compare pickup time, wall access, approach yaw, rebound, sacrificial surfaces and reversing.",
      "frame",
      "ground station impact compression orient",
      "Pickup Linkage",
      75,
      "orientation-in-the-layout",
    ),
    step(
      "buffer",
      2,
      "acquire",
      "Storage and indexing topology",
      "Pass through, one-piece staging, gravity hopper, powered floor or lanes?",
      "Test admitted versus retained count after a hard stop. Load one side, block one exit and measure starvation and clearing of the last piece.",
      "route",
      "bulk meter jam handoff expansion retention reject cargo",
      "Transfer Pickup",
      62,
      "fuel-throughput-at-field-scale",
    ),
    step(
      "place",
      2,
      "acquire route",
      "Placement geometry and load",
      "Low shelf, fixed offset, arm, four-bar, elevator or telescope?",
      "Plot required poses, load moment and release angle against the same chassis origins. Include wrist reversal, joint limits and an off-axis retreat.",
      "frame",
      "reach grip cone cube panel wrist rigging",
      "Reach Pivot Linkage Slide Placement",
      55,
      "orientation-in-the-layout",
    ),
    step(
      "shoot",
      2,
      "buffer",
      "Release and aiming topology",
      "Fixed shot with chassis alignment, adjustable elevation or a moving shot?",
      "Compare legal hit rate times delivered throughput at equal supply. Include aim time, target motion, wheel recovery, sag, exit spin and latency.",
      "buffer",
      "light irregular moving precision elevation recovery",
      "Launch Controls",
      62,
      "fuel-throughput-at-field-scale",
    ),
    step(
      "secondary",
      2,
      "place shoot",
      "Hybrid and secondary functions",
      "Shared tooling, parallel paths or defer a secondary task?",
      "Charge the primary for added mass, switching, common failures, lost recovery and practice. Show the RP threshold or playoff swing for adding each feature.",
      "role",
      "reuse split panel cone ownership",
      "Placement Transfer",
      49,
      "secondary-task-envelope",
    ),
    step(
      "opening",
      2,
      "frame budget",
      "Autonomous and transition",
      "Preload only, repeated local cycle or contested pickup?",
      "Check legal starts, partner lanes, safe handover, missed pickups, deadlines and own-source depletion before crediting additional cycles.",
      "field",
      "auton control perception schedule",
      "Mobility Controls",
      359,
    ),
    step(
      "finish",
      2,
      "secondary budget",
      "Endgame opportunity cost",
      "Continue cycling, park, single latch or traverse?",
      "Compare expected points, RP and time left after a missed latch. Check partner access, support transitions and carried mechanism cost during the whole match.",
      "value",
      "endgame climb latch balance",
      "Endgame",
      338,
      "secondary-task-envelope",
    ),
    step(
      "choice",
      2,
      "finish opening",
      "Select the whole robot",
      "What makes the strongest alternative lose on equal inputs?",
      "Screen feasibility and mandatory coverage first. Compare performance across matched scenarios. Explain tradeoffs, complexity and the reversing measurement. Stop for concept approval.",
      "role",
      "role prioritize revision",
      "Fabrication Mobility",
      48,
      "low-versus-raised",
    ),
    step(
      "datum",
      3,
      "choice",
      "Package from shared datums",
      "Where are floor, frame, bumper, centerline, joints and moving envelopes?",
      "Trace approved path through named poses including intermediate sweeps. Check battery removal, pan, swerve modules, sensor sightlines and legal extents.",
      "frame",
      "profile clearance sweep",
      "Mobility Fabrication",
      77,
      "low-versus-raised",
    ),
    step(
      "contact",
      3,
      "datum",
      "Surface contact and ownership",
      "What moves or retains each piece at every transition?",
      "Verify profiles, contact direction, approach speeds, compliant depth, guide clearance, unsupported spans and jam exit with loaded geometry.",
      "route",
      "compression grip handoff jam retention",
      "Pickup Transfer Placement",
      74,
      "possession-handoff",
    ),
    step(
      "load",
      3,
      "datum",
      "Structure and impact path",
      "How does each load reach the rails?",
      "Section fasteners and bearing stacks, both axial restraints, stops and sacrificial impact paths. Test panel flex toward moving parts.",
      "datum",
      "stability impact fabrication sweep",
      "Fabrication Mobility",
      75,
    ),
    step(
      "drive-line",
      3,
      "load contact",
      "Power transmission and support",
      "What carries torque from each motor and what reacts it?",
      "Resolve couplings, shaft supports, centers, belt pitch and wrap, chain length, tension access and guard clearance through the complete sweep.",
      "load",
      "rigging transmission wrist",
      "Pivot Slide Transfer",
      71,
    ),
    step(
      "control",
      3,
      "drive-line",
      "Electronics, vision and recovery",
      "Which observations authorize each state change?",
      "Map power branches, inputs, harness slack, camera occlusion, calibration and safe manual overrides. Exercise a dropped observation mid-cycle.",
      "datum",
      "power wiring perception control interlock",
      "Controls",
      356,
    ),
    step(
      "service",
      3,
      "control",
      "Fabrication and field service",
      "What order builds and repairs the assembly?",
      "Verify available stock, tolerances, datums, tool access, spares and removal order. Time a belt, motor and battery swap.",
      "drive-line",
      "fabrication service wiring",
      "Fabrication",
      375,
    ),
    step(
      "mass",
      4,
      "service",
      "Loaded stability and mobility",
      "What happens with a full load and maximum extension?",
      "Reconcile materials and mass, wheel reactions, dynamic tip margin, braking and turning on the worst field route.",
      "datum",
      "stability traction clearance drive",
      "Mobility Reach",
      73,
    ),
    step(
      "energy",
      4,
      "mass",
      "Actuator and power limits",
      "Can concurrent loads run within the control and electrical budgets?",
      "Compare ratios at the same payload and current ceiling. Bound motion, peak voltage loss, heat, holding and regeneration through repeated duty.",
      "drive-line",
      "power transmission rigging",
      "Controls Launch Pivot",
      61,
    ),
    step(
      "timing",
      4,
      "energy",
      "Delivered throughput and timing",
      "Which stage limits integrated output after marginal losses?",
      "Check measured or bounded transfer latency, settling, recovery, error spread, piece losses and retry time. Reprice against the blind control.",
      "budget",
      "precision recovery moving schedule meter",
      "Launch Transfer",
      62,
      "fuel-throughput-at-field-scale",
    ),
    step(
      "failure",
      4,
      "timing",
      "Failure containment",
      "Which single fault changes the layout decision?",
      "Block a lane, miss one grip, lose a sensor or cut power under load. Check shock, gravity, hard stops and recovery. Document safe test conditions before physical trials.",
      "load",
      "jam interlock latch balance",
      "Controls Endgame",
      76,
    ),
    step(
      "trial",
      5,
      "failure",
      "Challenge the evidence",
      "Is the transfer still valid for this revision?",
      "Check adverse cases and matched negative controls against simulation and bench evidence separately. Reconcile contradictory revisions and unknowns.",
      "choice",
      "revision interlock",
      "Controls Transfer",
      79,
    ),
    step(
      "match",
      5,
      "trial",
      "Match and season consequence",
      "Does the selected route still win under the strongest credible response?",
      "Recompute marginal RP, win margin, endgame timing and partner burden from bounded cycles. Reopen the premise if the preferred option changes.",
      "value",
      "prioritize supply endgame auton",
      "Mobility Endgame",
      52,
      "secondary-task-envelope",
    ),
    step(
      "release",
      5,
      "match",
      "Release and revision control",
      "Does the deliverable match the accepted physical robot?",
      "Reconcile body counts, poses, materials, bill of materials, assembly, software and exports. Resolve blocking findings and name owners for remaining tests.",
      "trial",
      "revision service fabrication",
      "Fabrication",
      72,
    ),
  ];

  // Keep a distinction between a family that fits the query and a complete
  // architecture satisfying the brief. The first is only a retrieval lead.
  const plus = {
    "direct-cycle": "ownership reuse handoff routing station",
    "reversible-path": "routing ownership wrist reject",
    "indexed-shot": "meter precision recovery interlock",
    "mobile-shot": "moving precision perception traction",
    "bulk-drum": "expansion retention meter",
    "bulk-lanes": "meter jam expansion",
    "relay-feed": "supply station schedule",
    "guided-place": "grip precision station",
    "pivot-arm": "wrist sweep stability",
    "elevator-wrist": "rigging wrist grip stability",
    "telescoping-reach": "profile rigging sweep",
    "shared-tool": "reuse grip ownership",
    "split-path": "split ownership",
    "low-clearance": "profile clearance impact",
    "autonomous-cycle": "auton perception schedule",
    "climb-cycle": "latch balance endgame",
    "pressure-cycle": "traction supply",
    "lean-cycle": "prioritize fabrication service",
  };
  const norm = (s) =>
    String(s || "")
      .toLowerCase()
      .replace(/[-_]/g, " ");
  const unique = (a) => [...new Set(a)];
  const allRules = (f) => unique([...f.rules, ...keys(plus[f.id])]);
  const contexts = [
    ["bulk-drum bulk-lanes", /\b(fuel|bulk|hopper|volley|bps)\b/],
    ["indexed-shot", /\b(note|launch|shoot|shooter|shooting|shots?)\b/],
    ["mobile-shot", /\b(moving shot|shoot on the move|shoot while moving)\b/],
    [
      "reversible-path direct-cycle",
      /\b(reverse|reversible|pass through|handoff|same tool)\b/,
    ],
    [
      "guided-place pivot-arm",
      /\b(placement|place|placing|deposit|shelf|peg|grip|gripper)\b/,
    ],
    [
      "elevator-wrist telescoping-reach",
      /\b(high (?:shelf|reach|placement|node|level)|elevator|reef|extend|l[34]|reach|telescope)\b/,
    ],
    [
      "shared-tool split-path",
      /\b(dual|two types|both pieces|multiple pieces|mixed|secondary|coral.*algae|algae.*coral|cone.*cube|cube.*cone)\b/,
    ],
    ["relay-feed", /\b(supply|shuttle|relay|partner feed)\b/],
    ["autonomous-cycle", /\b(autonomous|auton|preload)\b/],
    ["low-clearance", /\b(trench|low profile|underpass|clearance)\b/],
    ["pressure-cycle", /\b(contested|defen[cs]e|denial)\b/],
    [
      "climb-cycle",
      /\b(hang|hangs|climb|climber|climbing|traversal|endgame)\b/,
    ],
    ["lean-cycle", /\b(practice|resources|simplify|budget)\b/],
  ];
  const forbidden = {
    hopper: ["bulk-drum", "bulk-lanes"],
    "bulk storage": ["bulk-drum", "bulk-lanes"],
    elevator: ["elevator-wrist"],
    wrist: ["elevator-wrist"],
    climb: ["climb-cycle"],
    launch: ["indexed-shot", "mobile-shot", "bulk-drum", "bulk-lanes"],
    pass: ["indexed-shot", "bulk-drum", "bulk-lanes"],
  };
  function match(rows) {
    const tasks = rows.filter((a) => a.priority !== "omit");
    const hits = tasks.map((a) => {
      const text = norm(a.positive ?? a.outcome);
      const single = Matrix.singleLimit(text);
      const direct = new Map(
        contexts.flatMap(([ids, re]) =>
          keys(ids).map((id) => [id, re.exec(text)?.[0]]),
        ),
      );
      return { a, direct, single };
    });
    const list = families
      .map((f) => {
        const via = [],
          conflicts = [];
        for (const { a, direct, single } of hits) {
          const rules = a.decision_rules.filter((x) => allRules(f).includes(x));
          const cue = direct.get(f.id);
          if (
            (single && f.id.startsWith("bulk-")) ||
            (a.forbidden || []).some((id) => forbidden[id]?.includes(f.id))
          ) {
            conflicts.push(a.task || "request");
            continue;
          }
          if (rules.length || cue)
            via.push({
              task: a.task || "request",
              priority: a.priority || "must",
              rules,
              cue,
            });
        }
        return { id: f.id, via, conflicts };
      })
      .filter((x) => x.via.length);
    // Stable retrieval order, never performance or approval. Prefer matches to
    // mandatory functions. Avoid letting optional functions overwhelm them.
    const score = (x) =>
      ["must", "should", "could"].flatMap((k) => {
        const hits = x.via.filter((a) => a.priority === k);
        return [
          hits.length,
          hits.filter((a) => a.cue).length,
          hits.reduce((s, a) => s + a.rules.length, 0),
        ];
      });
    list.sort((x, y) => {
      const a = score(x),
        b = score(y);
      for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return b[i] - a[i];
      return 0;
    });
    return list;
  }
  function scope(allowed) {
    const visible = (id) =>
      !allowed || allowed.has(Evidence.summary(id)?.robot);
    const available = new Set(
      Matrix.rules.filter((r) => r.records.some(visible)).map((r) => r.id),
    );
    return families.map((f) => {
      const records = f.records.filter(visible);
      return {
        ...f,
        rules: allRules(f).filter((id) => available.has(id)),
        records,
        basis: records.map((id) => f.basis[f.records.indexOf(id)]),
        missing: f.records.length - records.length,
      };
    });
  }
  const questions = {
    role: "alliance value",
    inventory: "contact ownership",
    route: "ownership recovery",
    frame: "motion stability",
    acquire: "acquisition contact",
    buffer: "capacity recovery",
    place: "motion release",
    shoot: "release capacity",
    secondary: "practice value",
    opening: "sensing alliance",
    finish: "retain value",
    choice: "practice alliance",
    datum: "motion service",
    contact: "contact ownership",
    load: "load stability",
    "drive-line": "transmission load",
    control: "power sensing",
    service: "practice service",
    mass: "stability load",
    energy: "power transmission",
    timing: "capacity release",
    failure: "retain recovery",
    trial: "sensing recovery",
    match: "value alliance",
    release: "practice service",
  };
  function connect({ nodes, node, link, group, allowed }) {
    const maybe = (x, rel, y) => {
      if (nodes.has(y)) link(x, rel, y);
    };
    group(
      "decisions",
      "Decision sequence",
      "Follow prerequisites, consult sources after priority approval and return to the indicated earlier decision when a check fails.",
    );
    group(
      "archetypes",
      "Robot archetypes",
      "Compare physical paths and role assumptions. The records support individual features, never a whole hypothetical robot.",
    );
    const scoped = scope(allowed);
    for (const a of scoped) {
      const id = "archetype/" + a.id;
      node(id, "archetype", a.title, a.when, {
        limit: a.veto,
        test: a.test,
        facets: [
          { label: "Role", text: a.role },
          { label: "Prerequisites", text: a.requires.join(" · ") },
          { label: "Physical path", text: a.path.join(" → ") },
          { label: "Advantage", text: a.benefit },
          { label: "Cost", text: a.cost },
          ...a.records.map((r, i) => ({
            label: "Analogy · " + r,
            text: a.basis[i],
          })),
          ...(a.missing
            ? [
                {
                  label: "Scope",
                  text:
                    a.missing +
                    " comparison records outside this packet. Reopen research if decisive.",
                },
              ]
            : []),
        ],
      });
      link("archetypes", "consider", id);
      for (const r of a.records) link(id, "partial analogy", r);
      for (const rule of a.rules) link("rule/" + rule, "investigate", id);
    }
    for (const a of scoped)
      for (const rival of a.rivals)
        link("archetype/" + a.id, "challenge with", "archetype/" + rival);
    for (const d of decisions) {
      const id = "decision/" + d.id;
      node(id, "decision", d.title, d.question, {
        test: d.check,
        facets: [
          { label: "Pass " + d.pass, text: Matrix.gates[d.pass - 1].title },
          {
            label: "If the check fails",
            text:
              "Revisit " +
              decisions.find((x) => x.id === d.reopen).title.toLowerCase() +
              ".",
          },
          { label: "Library", text: Matrix.gates[d.pass - 1].library },
        ],
      });
      link("decisions", "pass " + d.pass, id);
      for (const p of d.after) link("decision/" + p, "informs", id);
      if (d.id !== d.reopen)
        link(id, "reopen on failure", "decision/" + d.reopen);
      if (d.pass === 1) continue;
      for (const q of keys(questions[d.id])) link(id, "ask", "topic/" + q);
      for (const r of d.rules) maybe(id, "check condition", "rule/" + r);
      for (const f of d.functions)
        maybe(id, "inspect function", "function/" + f);
      maybe(id, "apply practice", "practice/" + d.practice);
      if (d.compare) maybe(id, "read comparison", "compare/" + d.compare);
      for (const a of scoped)
        if (
          d.id === "choice" ||
          (d.pass === 2 && a.rules.some((r) => d.rules.includes(r)))
        )
          link(id, "compare path", "archetype/" + a.id);
    }
  }
  function walk(pass) {
    return decisions
      .filter((d) => d.pass === pass)
      .map((d) => {
        const { id, title, question, check, after, reopen } = d;
        return {
          id,
          title,
          question,
          check,
          after,
          reopen,
          ...(pass === 1 ? {} : { open: "decision/" + id }),
        };
      });
  }
  const instructions = [
    "Use the current manual only. Stop for priorities before retrieving any historical solution.",
    "Read the original game and robot for each lead. Transfer an observed feature, compare an independent team, then challenge your physical path against a rival archetype.",
    "Follow the approved record to its interfaces and revisions. Recheck the transfer against actual body IDs, power paths and swept poses.",
    "Open the source limits and published parameters. Reconcile units, material and adverse loads with your independent bound.",
    "Compare the surviving alternative, unresolved evidence, adverse tests and changed assumptions against actual solver picks. Reopen any failed premise.",
  ];
  function consult(a) {
    const matches = match([a]).slice(0, 4);
    const hit = new Set(a.decision_rules);
    const focus = decisions
      .filter((d) => d.pass > 1 && d.rules.some((id) => hit.has(id)))
      .map((d) => "decision/" + d.id);
    return {
      focus: focus.length ? focus : ["decision/route", "decision/choice"],
      archetypes: matches,
      challenge: unique(matches.flatMap((m) => byId.get(m.id).rivals))
        .filter((id) => !matches.some((m) => m.id === id))
        .slice(0, 3),
      practice: a.guidance.map((id) => "practice/" + id),
      comparisons: a.cases.map((id) => "compare/" + id),
    };
  }
  // Trace only real, typed links. No similarity edges or keyword scores count as
  // independent sources. Keep the trace reproducible in folder and ZIP views.
  function trace(id, g = Library.graph()) {
    const r = g.nodes.get(id);
    if (r?.type !== "record") throw Error("Unknown mechanism " + id);
    const near = g.neighbors.get(id),
      robot = r.robot,
      season = "season/" + robot.slice(0, 4);
    const step = (a, b, rel) => {
      const e = g.neighbors
        .get(a)
        .find((e) => e.id === b && (!rel || e.rel === rel));
      if (!e) throw Error("Missing tree edge " + a + " → " + b);
      return {
        from: a,
        relation: e.rel,
        direction: e.back ? "reverse" : "forward",
        to: b,
      };
    };
    const history = [
      step(season, robot, "dossier"),
      step(robot, id, "mechanism"),
      step(id, robot, "mechanism"),
    ];
    history.push(step(robot, "lesson/" + robot, "transfer conditions"));
    const links = near.filter(
      (n) =>
        [
          "route",
          "function",
          "archetype",
          "publication",
          "study",
          "port",
          "parameter",
          "case",
        ].includes(g.nodes.get(n.id).type) || n.rel === "next revision",
    );
    const context = g.neighbors
      .get(robot)
      .filter((n) =>
        [
          "case",
          "study",
          "comparison",
          "coverage",
          "review",
          "publication",
        ].includes(g.nodes.get(n.id).type),
      );
    return {
      id,
      history,
      limits: r.limit,
      test: r.test,
      related: links.map((n) => step(id, n.id, n.rel)),
      robot_context: context.map((n) => step(robot, n.id, n.rel)),
      note: "Robot-level records may describe another version. Check scope before transferring.",
    };
  }

  const tight = (x) =>
    typeof x === "string" &&
    x.trim().length > 0 &&
    x.length <= 1200 &&
    new Set(x.toLowerCase().match(/[\p{L}\d]+/gu)).size >= 4;
  const words = (x) =>
    String(x || "")
      .trim()
      .replace(/\s+/g, " ");
  const excerpt = (body, s) =>
    typeof s === "string" &&
    s.length <= 640 &&
    (words(s).split(" ").length >= 4 || words(s) === words(body)) &&
    words(s).split(" ").length <= 18 &&
    (" " + words(body) + " ").includes(" " + words(s) + " ");
  const gateNames = ["legal", "coverage", "capacity"];
  const optionTemplate = {
    option_id: "",
    family: "",
    rival: "",
    legal: "",
    coverage: "",
    capacity: "",
    constraint: "",
    tradeoff: "",
    reopen: "",
    playoff_margin: null,
    playoff_basis: "",
  };
  const treeTemplate = {
    decision: "",
    source_id: "",
    lesson: "",
    observation: "",
    effect: "",
  };
  // Verify claims at their origin. A real source ID attached to another team's
  // lesson, a guessed URL or an inferred topic is not a reading of that source.
  function verifyTree(t, pass, sources) {
    const fail = (m) => {
      throw Error("Knowledge tree · " + m);
    };
    if (!t || !decisions.some((d) => d.pass === pass && d.id === t.decision))
      fail("Use a decision ID for pass " + pass + " from the active walk.");
    const source = Evidence.summary(t.source_id);
    if (
      !source ||
      !sources.includes(t.source_id) ||
      t.lesson !== "lesson/" + source.robot
    )
      fail("Follow the selected mechanism to its own robot lesson.");
    const lesson = Library.graph().nodes.get(t.lesson);
    const field =
      pass === 2
        ? lesson.detail
        : pass === 3
          ? lesson.limit
          : pass === 4
            ? source.test
            : source.limit;
    if (!excerpt(field, t.observation))
      fail(
        "Copy 4–18 consecutive words from " +
          (pass === 2
            ? t.lesson + " detail"
            : pass === 3
              ? t.lesson + " limit"
              : t.source_id + (pass === 4 ? " test" : " limit")) +
          ".",
      );
    if (!tight(t.effect))
      fail("Explain the engineering consequence of that observation.");
  }
  function judge(cards, alliance) {
    const result = Matrix.compare(alliance);
    const scored = cards.map((c) => {
      const q = result?.rows.find((r) => r.id === c.option_id);
      const blocked = gateNames.filter((k) => c[k] === "blocked"),
        unknown = gateNames.filter((k) => c[k] === "unknown");
      return {
        id: c.option_id,
        family: c.family,
        blocked,
        unknown,
        status: blocked.length
          ? "blocked"
          : unknown.length
            ? "open"
            : "eligible",
        marginal_rp: q?.marginal_rp,
        playoff_margin: c.playoff_margin,
      };
    });
    const dominates = (a, b) =>
      a &&
      b &&
      a.length === b.length &&
      a.every((v, i) => v >= b[i]) &&
      a.some((v, i) => v > b[i]);
    for (const s of scored) {
      const others = scored.filter(
        (t) => t.status === "eligible" && s.status === "eligible" && s !== t,
      );
      const ids = (k) =>
        others.filter((t) => dominates(t[k], s[k])).map((t) => t.id);
      s.qualification_dominated_by = ids("marginal_rp");
      s.playoff_dominated_by = ids("playoff_margin");
      s.dominated_by = others
        .filter(
          (t) =>
            s.playoff_margin &&
            t.playoff_margin &&
            s.marginal_rp &&
            t.marginal_rp &&
            dominates(
              [...t.marginal_rp, ...t.playoff_margin],
              [...s.marginal_rp, ...s.playoff_margin],
            ),
        )
        .map((t) => t.id);
    }
    return {
      scenarios: result?.scenarios,
      playoff_cases: ["normal", "denied"],
      options: scored,
      consider: scored
        .filter((s) => s.status === "eligible" && !s.dominated_by.length)
        .map((s) => s.id),
      unresolved: scored.filter((s) => s.status === "open").map((s) => s.id),
      note: "Only feasible options with comparable inputs enter dominance checks. Unknown evidence stays open. No automatic approval or hidden weights.",
    };
  }
  function validate(rows, reply, pass, retained = []) {
    const p = reply.checkpoint;
    if (pass === 2) {
      for (const a of rows.filter((a) => a.priority === "must")) {
        const c = reply.evidence_checks.find((x) => x.task_id === a.task);
        verifyTree(c?.tree, 2, [c?.source_id]);
      }
      const cards = p?.architectures,
        options = reply.result.architecture_options || [],
        ids = new Set(options.map((o) => o.id));
      const fail = (m) => {
        throw Error("Archetype selection · " + m);
      };
      if (!Array.isArray(cards) || !cards.length || cards.length !== ids.size)
        fail("Provide one checkpoint.architectures row per option.");
      const seen = new Set();
      for (const c of cards) {
        if (!c || !ids.delete(c.option_id))
          fail("Unknown or repeated option ID.");
        if (
          !(byId.has(c.family) || c.family === "original") ||
          !byId.has(c.rival) ||
          c.rival === c.family
        )
          fail(
            c.option_id +
              " needs an archetype ID or original and a distinct catalog rival.",
          );
        if (
          !gateNames.every((k) => ["pass", "unknown", "blocked"].includes(c[k]))
        )
          fail(
            "Classify legal, coverage and capacity as pass, unknown or blocked.",
          );
        if (![c.constraint, c.tradeoff, c.reopen].every(tight))
          fail(
            "Explain the constraint, rival advantage and reversal test for " +
              c.option_id +
              ".",
          );
        const key = words(
          c.constraint + " " + c.tradeoff + " " + c.reopen,
        ).toLowerCase();
        if (seen.has(key))
          fail("Explain each physical alternative separately.");
        seen.add(key);
        if (
          c.playoff_margin !== null &&
          !(
            Array.isArray(c.playoff_margin) &&
            c.playoff_margin.length === 2 &&
            c.playoff_margin.every(Number.isFinite) &&
            tight(c.playoff_basis)
          )
        )
          fail(
            "Use null or two signed playoff margins with a specific playoff_basis.",
          );
        if (
          gateNames.some((k) => c[k] === "blocked") &&
          c.option_id === reply.result.selected_architecture
        )
          fail("A blocked option cannot be recommended.");
      }
      if (
        new Set(cards.map((c) => c.family)).size < 2 &&
        cards.every((c) => c.family !== "original")
      )
        fail(
          "Retain a distinct whole-robot control or document an original path.",
        );
      if (
        !cards.some((c) => c.option_id === reply.result.selected_architecture)
      )
        fail("Match the recommendation to its option.");
      const score = judge(cards, p.alliance);
      if (
        score.options.some(
          (x) =>
            x.id === reply.result.selected_architecture &&
            x.dominated_by.length,
        ) &&
        !tight(p.override)
      )
        fail(
          "Explain the unmodeled advantage in checkpoint.override or reconsider the dominated recommendation.",
        );
    } else if (pass > 2) verifyTree(p?.tree, pass, retained);
  }
  function guide(pass) {
    const text = instructions[pass - 1];
    if (pass === 1) return text;
    const field = [
      null,
      null,
      "the lesson detail",
      "the lesson limit",
      "the mechanism test",
      "the mechanism limit",
    ][pass];
    return (
      text +
      " Follow map/architecture.json and the typed edges between the season, robot, mechanism and robot lesson. Use " +
      (pass === 2
        ? "each mandatory evidence_checks row’s tree"
        : "checkpoint.tree for a retained mechanism") +
      " with a current decision ID, exact source_id, lesson/ROBOT_ID, observation of 4–18 consecutive words from " +
      field +
      " in map/nodes.jsonl (use the complete field if shorter) and an effect explaining what changes. " +
      (pass === 2
        ? "Supply checkpoint.architectures with one row per option. Use at least two family IDs or include an original design. For each give a different rival archetype, and classify legal, coverage of must tasks and team capacity as pass, unknown or blocked. Explain constraint, tradeoff and reopen in at least four distinct words each. Use playoff_margin null unless comparable. Otherwise supply [normal,denied] signed margins under matched opponents and a playoff_basis. Justify a jointly dominated choice in checkpoint.override. Never recommend a blocked option."
        : "")
    );
  }
  function plan(rows, pass, record) {
    const cards = record?.architectures;
    return {
      pass,
      consult: guide(pass),
      walk: walk(pass),
      candidates: match(rows),
      archetypes: "map/matrix.json",
      ...(pass === 2
        ? { option_template: optionTemplate }
        : { tree_template: treeTemplate }),
      ...(Array.isArray(cards)
        ? { review: cards, comparison: judge(cards, record.alliance) }
        : {}),
      lookup:
        "Resolve node IDs in map/nodes.jsonl and relation triples in map/edges.jsonl. Read the underlying packet. Use a rival with a different cost. Treat inferred tags as leads only.",
    };
  }
  function audit(checkpoints, safe) {
    const rec = checkpoints[1],
      cards = rec?.architectures;
    if (
      !Array.isArray(cards) ||
      !cards.length ||
      !cards.every((c) => c && typeof c === "object")
    )
      return "";
    const result = judge(cards, rec.alliance);
    const label = (id) =>
      byId.has(id)
        ? '<a href="#tree/archetype/' +
          id +
          '">' +
          safe(byId.get(id).title) +
          "</a>"
        : "Original design";
    const row = (s, i) => {
      const c = cards[i];
      const margins = Array.isArray(s.playoff_margin)
        ? s.playoff_margin.join(" / ")
        : "unverified";
      return (
        "<details><summary>" +
        safe(s.id) +
        " · " +
        safe(byId.get(s.family)?.title || "Original") +
        " · " +
        s.status +
        "</summary><p>" +
        label(c.family) +
        " against " +
        label(c.rival) +
        "</p><p>Legal · " +
        safe(c.legal) +
        " · Required tasks · " +
        safe(c.coverage) +
        " · Capacity · " +
        safe(c.capacity) +
        "</p>" +
        "<p>" +
        safe(c.constraint) +
        "<br>" +
        safe(c.tradeoff) +
        "<br>Revisit · " +
        safe(c.reopen) +
        "</p><p>Marginal RP · " +
        safe(s.marginal_rp?.join(" / ") || "unavailable") +
        "<br>Playoff margin · " +
        safe(margins) +
        "</p>" +
        (s.dominated_by.length
          ? "<p>Dominated under both comparisons by " +
            safe(s.dominated_by.join(", ")) +
            "</p>"
          : "") +
        "</details>"
      );
    };
    return (
      '<details class="route-strip"><summary>Architecture review · ' +
      cards.length +
      " alternatives · " +
      result.options.filter((s) => s.status === "eligible").length +
      " eligible</summary>" +
      "<p>RP in normal, weak, offline and counter cases. Playoffs in normal and denied cases. " +
      safe(result.note) +
      "</p>" +
      result.options.map(row).join("") +
      (rec.override
        ? "<p>Selection basis · " + safe(rec.override) + "</p>"
        : "") +
      checkpoints
        .slice(2)
        .flatMap((p, i) =>
          p?.tree
            ? [
                "<p>Pass " +
                  (i + 3) +
                  ' · <a href="#tree/' +
                  encodeURIComponent(p.tree.source_id) +
                  '">' +
                  safe(p.tree.source_id) +
                  "</a><br>" +
                  safe(p.tree.observation) +
                  "<br>" +
                  safe(p.tree.effect) +
                  "</p>",
              ]
            : [],
        )
        .join("") +
      "</details>"
    );
  }
  return {
    audit,
    families,
    byId,
    decisions,
    match,
    scope,
    connect,
    walk,
    instructions,
    consult,
    trace,
    guide,
    treeTemplate,
    verifyTree,
    validate,
    judge,
    plan,
  };
})();
