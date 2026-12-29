// Local retrieval from record fields. The vocabulary describes physical relationships,
// never specific seasons or robots. The index and relevance feedback are rebuilt from the corpus.
function createPrecedentSearch(records, terms) {
  const clean = (s) =>
    String(s || "")
      .toLowerCase()
      .replace(/[-_‐‑–—/]/g, " ")
      .replace(/\bre (grip|grasp|orient)/g, "re$1")
      .replace(/\s+/g, " ")
      .trim();
  const vocabulary = [
    // Concept, readable cue, query language, evidence in a mechanism, search expansion.
    [
      "place",
      "controlled placement",
      /\b(plac\w+|deposit\w*|insert\w*|(?:deliver|mov|tak|bring|get|put|present|guid|lower|feed)\w* .{0,75}\b(?:in|into|onto|to|at|on|over) (?:an? |the |specific |designated |precise |exact |scoring |target |marked |fixed )*(?:spot|place|position|goal|location|target|platform|area|shelf|ledge|slot|peg|post|zone)\b|deliver\w* (?:onto|to)|set(?:ting)? (?:down|an?|the|it|on)|put(?:ting)?\b|lay(?:ing)?\b|seat(?:ing)?\b|slotting|mounting|hang\w* .*(?:piece|object|on a peg)|lower\w* .*onto|slid\w* .*onto|stack\w*|load\w* .*onto|drop\w* .* (?:on|into)|position\w* .* (?:on|at|in)|(?:on|onto) (?:an? |the )?(?:peg|post|branch|shelf|node|hook|rack))/,
      /\b(grippers?|claw\w*|effector\w*|wrist\w*|manipulator\w*|grasp\w*|scoring hand|roller hand|shared hand|jaw\w*|coral release|coral scorer|placement geometry|place(?:s|d)? (?:the |a )?(?:cone|hatch|cube|coral))\b/,
      "gripper wrist effector release",
    ],
    [
      "hold",
      "grip and retention",
      /\b(grip\w*|grab\w*|grasp\w*|retain\w*|retention|hold\w*|carry\w*|secure\w*|clamp\w*|without dropping|keep.*(?:drop|slip|fall))/,
      /\b(grip\w*|claw\w*|jaw\w*|effector\w*|grasp\w*|reten\w*|retain\w*|clamp\w*|holding|contact arrangements)/,
      "grip retention contact",
    ],
    [
      "orient",
      "orientation and centering",
      /\b(orient\w*|auto ?align\w*|align\w*|straighten\w*|centr\w*|center\w*|right side up|upright|sideways|end on|flip\w*|turn\w* (?:it|the piece)|rotate\w*|register\w*|wrong way|any angle)/,
      /\b(orient\w*|reorient\w*|center\w*|centr\w*|straighten\w*|wrist\w*|alignment|funnel\w*|registration|flip\w*|sideways|upright|transverse wheel)/,
      "wrist orientation centering",
    ],
    [
      "intake",
      "acquisition",
      /\b(pick ?(?:it )?up|picking up|collect\w*|gather\w*|scoop\w*|acqui\w*|intak\w*|retriev\w*|sweep\w* up|suck\w* in|pull\w* in)/,
      /\b(collect\w*|intak\w*|acqui\w*|pickup|scoop\w*|dustpan|slapdown)/,
      "intake collector pickup",
    ],
    [
      "pass",
      "handoff",
      /\b(hand ?off\w*|hand\w* .*off|transfer\w*|pass\w* .*between|regrip\w*|regrasp\w*)/,
      /\b(hand ?off\w*|transfer\w*|regrip\w*|regrasp\w*|receiving)/,
      "transfer handoff",
    ],
    [
      "single",
      "continuous ownership",
      /\b(same tool|one tool|shared (?:hand|tool)|direct pick|single tool|keep possession|one motion|never let go|same gripper)/,
      /\b(no handoff|direct (?:floor|pickup|grip|acqui\w*)|same (?:tool|tip|hand)|one (?:tool|end mechanism|gripper)|without (?:a )?handoff|continuous ownership|avoids? (?:a )?handoff|shared (?:hand|wrist|gripper))/,
      "direct shared gripper",
    ],
    [
      "launch",
      "projectile release",
      /\b(shoot\w*|shots?|fir(?:e|ing)\w*|launch\w*|throw\w*|fling\w*|toss\w*|lob\w*|hurl\w*|volley|catapult\w*|projectile\w*)/,
      /\b(shoot\w*|launch\w*|flywheel\w*|catapult|shot\w*|powered hood|firing)/,
      "shooter flywheel launch",
    ],
    [
      "flow",
      "storage and metering",
      /\b(feed\w*|queue\w*|buffer\w*|bulk|store\w*|storage|hopper\w*|index\w*|meter\w*|bps|throughput|singulat\w*|serializ\w*|rapid succession|one (?:by one|at a time))/,
      /\b(feed\w*|index\w*|storage|hopper\w*|primer\w*|serializ\w*|conveyor\w*|agitat\w*|spindex\w*|buffer\w*|meter\w*|roller floor)/,
      "feed hopper index",
    ],
    [
      "drum",
      "drum and wide feed",
      /\b(drum\w*|wide feed|full width (?:feed|primer)|roller floor|multi lane|parallel stream\w*|primer)\b/,
      /\b(drum\w*|full width (?:feed|roller)|primer\w*|roller floor|floor roller\w*|four wide|multi lane|powered floor|wide feed|parallel stream\w*|hopper floor)\b/,
      "drum primer roller floor",
    ],
    [
      "pivot",
      "pivot and sweep",
      /\b(pivot\w*|swing\w*|rotating arm|swept|articulat\w*|four bar|linkage\w*)/,
      /\b(pivot\w*|shoulder|swing|hinge\w*|swept|wrist|four bar|articulat\w*|linkage\w*)/,
      "pivot swing arm",
    ],
    [
      "stability",
      "load and stability",
      /\b(inertia|top heavy|tip(?:ping|over)?\b|stability|balanc\w*|mass distribution|load balance|cg|cog|cent(?:er|re) of (?:mass|gravity))\b/,
      /\b(inertia|stabil\w*|tip\w*|load\w*|cg|cog|counterbalanc\w*|mass|balanc\w*)/,
      "mass inertia stability",
    ],
    [
      "impact",
      "impact and compliance",
      /\b(hit\w*|impact\w*|surviv\w*|shock\w*|crash\w*|collid\w*|collision\w*|damage|absorb\w*|bend\w*)/,
      /\b(impact\w*|collision\w*|crash\w*|damage\w*|flex\w*|compli\w*|bend\w*|bent|protect\w*)/,
      "impact compliant protection",
    ],
    [
      "wall",
      "constrained approach",
      /\b(wall\w*|boundary|corner\w*|against (?:a |the )?(?:rail|barrier)|flush with)/,
      /\b(wall\w*|boundary|corner\w*|against|flush|perimeter|dead zone|rail\w*)/,
      "wall corner",
    ],
    [
      "reach",
      "reach and height",
      /\b(high (?:up|goal|shelf|target|ledge|node|rack|scoring|level|peg)|overhead|at height|up high|elevat\w*|upper (?:level|shelf)|reach\w*|heights?\b|tall|rais\w*|lift\w*|extend\w*|telescop\w*|above|out of reach)/,
      /\b(elevat\w*|lift\w*|telescop\w*|extend\w*|carriage|arm|reach|linkage)/,
      "elevator arm reach",
    ],
    [
      "climb",
      "climb and latch",
      /\b(climb\w*|ascen\w*|winch\w*|end ?game|hang\w* (?:from|the robot)|(?:pull|raise|lift|hoist)\w* (?:itself|the robot|the bot|ourselves|up onto|our robot))/,
      /\b(climb\w*|winch\w*|cage\w*|hook\w*|ascent|traversal|hang\w*)/,
      "climb hook winch",
    ],
    [
      "drive",
      "driving and access",
      /\b(drivetrain|swerve|driv\w* (?:over|through|under)|ramp\w*|trench\w*|cross\w* (?:the )?(?:field|bump)|obstacle\w*|traction|mobility)/,
      /\b(drive(?:train)?|chassis|swerve|traction|wheelbase|trench|ramp)/,
      "drive chassis traction",
    ],
    [
      "sense",
      "sensing and feedback",
      /\b(detect\w*|sense\w*|sensing|sensor\w*|vision|track\w*|localiz\w*|know when|tell (?:if|when)|feedback|camera\w*)/,
      /\b(sensor\w*|vision|detect\w*|beam\w*|camera\w*|feedback|canrange|encoder\w*|odometr\w*)/,
      "sensor beam detection",
    ],
    [
      "jam",
      "jam prevention and recovery",
      /\b(jam\w*|bridg\w*|wedge\w*|stuck|clog\w*|blockage\w*|bind\w*|unblock\w*|stall\w*|bunch\w* up)/,
      /\b(jam\w*|bridg\w*|wedg\w*|trap\w*|block\w*|stuck|clog\w*|revers\w*|agitat\w*|stall\w*)/,
      "jam recovery reverse",
    ],
    [
      "service",
      "service access",
      /\b(servic\w*|repair\w*|maintenance|replace\w*|swap\w*|battery access|access .*battery)/,
      /\b(servic\w*|repair\w*|access|replace\w*|swap\w*|remov\w*|hinged)/,
      "service battery access",
    ],
    [
      "passive",
      "passive geometry",
      /\b(passive\w*|unpowered|self (?:align|center|orient)\w*|gravity|mechanically|no extra (?:axis|motor)|without (?:an? )?(?:extra |additional )?(?:motor|actuator|power))/,
      /\b(passive\w*|guide\w*|wedge\w*|funnel\w*|gravity|compliant|compliance|sprung|taper\w*)/,
      "guide passive compliance",
    ],
    [
      "compact",
      "compact packaging",
      /\b(low profile|compact|low clearance|short robot|fit (?:under|inside)|small footprint|stow\w*|fold\w*|limited space)/,
      /\b(stow\w*|fold\w*|compact|low profile|low deck|clearance|retract\w*|low pivot)/,
      "compact stow clearance",
    ],
    [
      "floor",
      "floor contact",
      /\b(floor|ground|carpet|off the mat|under bumper)/,
      /\b(floor|ground|carpet|bumper|slapdown|dustpan|otb)\b/,
      "ground floor",
    ],
    [
      "peg",
      "peg or branch placement",
      /\b(peg\w*|post\b|prong\w*|branch\w*|spike\w*|pole\b|dowel\w*|reef|pin\b)/,
      /\b(reef|branch\w*|coral|cone\w*|peg\w*|node\w*)\b/,
      "cone coral branch",
    ],
    [
      "irregular",
      "orientation-sensitive shape",
      /\b(irregular\w*|asymmetr\w*|wonky|uneven(?:ly)? shaped|non ?(?:regular|uniform|spheric\w*|round|standard|symmetr\w*|circular)|odd(?:ly)?(?: shaped)?|awkward\w*|strange\w*|weird\w*|unusual\w*|lopsided|off cent\w* (?:mass|weight)|unbalanced|tapered|oblong|one end|different (?:shapes|widths)|long axis|bulky|wider at)/,
      /\b(cones?|coral|asymmetr\w*|taper\w*|reorient\w*|different contact\w*|distinct (?:cone|contact\w*)|two piece\w*|dual piece|hatch\w*|sideways|orientation|internal grip\w*)\b/,
      "orientation contact",
    ],
    [
      "cone",
      "tapered piece",
      /\b(cones?|conical|taper\w*|wide base|pointed end)\b/,
      /\b(cones?|conical|taper\w*)\b/,
      "cone",
    ],
    [
      "tube",
      "hollow or cylindrical piece",
      /\b(coral|tubes?|tubular|pipe\w*|cylind\w*|hollow|sleeves?)\b/,
      /\b(coral|pipe guide\w*|tube roller\w*|tubular|internal grip\w*)\b/,
      "coral",
    ],
    [
      "note",
      "ring-shaped piece",
      /\b(notes?|rings?|torus|toroidal)\b/,
      /\b(notes?|annular|rings?)\b/,
      "note ring",
    ],
    [
      "panel",
      "flat piece or opening",
      /\b(panel\w*|disc\w*|disk\w*|flat (?:piece|object)|hatch\w*|center hole|centre hole|plate shaped|ring\w*)\b/,
      /\b(hatch\w*|disc\w*|disk\w*|notes?|panels?|center hole|annular)\b/,
      "hatch panel",
    ],
    [
      "round",
      "round piece",
      /\b(ball\w*|sphere\w*|spherical|round (?:piece|object)|cargo|fuel|algae)\b/,
      /\b(cargo|balls?|fuel|algae|sphere\w*)\b/,
      "cargo ball",
    ],
    [
      "box",
      "box-like piece",
      /\b(cubes?|cuboid\w*|box(?:es)?|square (?:piece|object)|crates?|rectangular)\b/,
      /\b(cubes?|boxes|cuboid\w*)\b/,
      "cube",
    ],
    [
      "soft",
      "compliant contact",
      /\b(foam|soft|fragile|squish\w*|deform\w*|delicate|compressible|crush\w*|damage the piece)/,
      /\b(compli\w*|compression|compress\w*|flex\w*|foam|soft|pinch|grip force)/,
      "compression compliant",
    ],
    [
      "precision",
      "repeatable release",
      /\b(precis\w*|accur\w*|repeatab\w*|narrow (?:target|slot)|tight (?:fit|tolerance)|reliab\w*|consisten\w*)/,
      /\b(align\w*|repeat\w*|backlash|precision|accuracy|sensor\w*|release|centering|stiffness)/,
      "alignment repeatability",
    ],
  ];
  const index = new Map(vocabulary.map((v) => [v[0], v]));
  const cue = (id) => index.get(id)[1];
  const evidenceCues = [
    [
      /\b(shared (?:cone|hand|wrist)|same (?:hand|tool)|one end mechanism)\b/,
      "Check whether a single grip can survive the full pickup-to-release path",
    ],
    [
      /\b(independent\w* (?:drive|roller|contact)|opposing contacts|separate contact\w*)\b/,
      "Compare independent contacts for centering and release",
    ],
    [
      /\b(tilted elevator|telescoping arm|inclined lift)\b/,
      "Trace the held piece through the full reach and return path",
    ],
    [
      /\b(reorient\w*|wrong orientation|sideways)\b/,
      "Test the worst entry pose and whether the piece can settle the wrong way",
    ],
    [
      /\b(passive|compliant|sprung|flex\w*)\b/,
      "Test how compliance affects alignment and retention",
    ],
    [
      /\b(centering|center|orient\w*|reorient\w*|registration)\b/,
      "Check which contact sets the entry pose",
    ],
    [
      /\b(articulat\w*|wrist|pivot\w*)\b/,
      "Compare wrist or pivot motion with the required release angle",
    ],
    [
      /\b(claw|gripp\w*|jaw\w*|grip)\b/,
      "Compare the gripping surfaces and release clearance",
    ],
    [/\b(handoff|transfer|indexer)\b/, "Trace possession across the transfer"],
    [
      /\b(elevator|lift|telescop\w*)\b/,
      "Check loaded reach and clearance through the sweep",
    ],
    [/\b(roller\w*|belt\w*)\b/, "Check contact order, compression and slip"],
    [
      /\b(flywheel|drum|shooter|launch\w*)\b/,
      "Check release consistency and recovery between shots",
    ],
  ];
  const intentIDs = new Set(
    "place hold orient intake pass launch flow reach climb drive sense service pivot".split(
      " ",
    ),
  );
  const stop = new Set(
    "how does did any you are get our best find like want looking that what way similar with shape shaped irregularly location onto something object point example examples reference site requires needs need required using moving move use make thing where have which about".split(
      " ",
    ),
  );
  const tokens = (s) => terms(clean(s)).filter((w) => !stop.has(w));
  const unique = (a) => [...new Set(a)];
  // Sparse term vectors. Shared vocabulary in the actual library determines similarity.
  const df = new Map();
  function vector(fields) {
    const result = new Map();
    for (const [field, weight] of fields)
      for (const w of tokens(field))
        result.set(w, Math.max(result.get(w) || 0, weight));
    return result;
  }
  function normalize(v) {
    let length = 0;
    for (const n of v.values()) length += n * n;
    if (length) for (const [w, x] of v) v.set(w, x / Math.sqrt(length));
    return v;
  }
  function weight(v) {
    for (const [w, x] of v)
      if (df.has(w)) v.set(w, x * Math.log(1 + records.length / df.get(w)));
      else v.delete(w);
    return normalize(v);
  }
  function similar(a, b) {
    let s = 0;
    for (const [w, v] of a.size <= b.size ? a : b)
      s += v * ((a.size <= b.size ? b : a).get(w) || 0);
    return s;
  }
  const documents = records.map((r) => {
    const head = clean(r.title),
      body = clean([r.feature, r.operation, r.interfaces].join(" "));
    const extra = clean([r.analysis, r.test, r.reason].join(" "));
    const v = vector([
      [head, 2],
      [body, 1.2],
      [extra, 0.48],
    ]);
    for (const w of v.keys()) df.set(w, 1 + (df.get(w) || 0));
    const features = new Map();
    for (const [id, , , re] of vocabulary) {
      const strength = re.test(head)
        ? 1
        : re.test(body)
          ? 0.88
          : re.test(extra)
            ? 0.34
            : 0;
      if (strength) features.set(id, strength);
    }
    return { r, v, features, body: head + " " + body };
  });
  for (const d of documents) weight(d.v);
  const byID = new Map(documents.map((d) => [d.r.id, d]));
  const order = (a, b) =>
    b.score - a.score ||
    (a.d.r.id === b.d.r.id ? 0 : a.d.r.id < b.d.r.id ? -1 : 1);
  // Consume only coordinated mechanism names. A comma without a final
  // conjunction, a new verb or a new clause ends the negative scope.
  const mechanism =
    /\b(?:shoot\w*|launch\w*|throw\w*|fir(?:e|ing)|hand ?off\w*|transfer\w*|regrip\w*|regrasp\w*|elevator\w*|wrist\w*|vision|camera\w*|sensor\w*|pneumatic\w*|turret\w*|climb\w*|hopper\w*|bulk storage|spindexer\w*)\b/g;
  const item = "(?:an? |the )?" + mechanism.source;
  const negative =
    /\b(?:no|not|neither|without|avoid(?:ing)?|instead of|rather than|do not|don['’]t|can['’]t|cannot|never) (?:using |needing |having to )?/;
  const exclusions = new RegExp(
    negative.source +
      item +
      "(?:(?:, *" +
      item +
      ")*(?:,? (?:and|or|nor) " +
      item +
      ")+)?",
    "g",
  );
  function interpret(text, legacy = false) {
    const excluded = [];
    const positive = legacy
      ? clean(text).replace(
          /\b(?:no|not|without|avoid(?:ing)?|instead of|rather than|do not|don['’]t|can['’]t|cannot|never)\s+(?:using |needing |having to )?(?:an? |the )?(shoot\w*|launch\w*|throw\w*|fir(?:e|ing)|hand ?off\w*|transfer\w*|regrip\w*|regrasp\w*|elevator\w*|wrist\w*|vision|camera\w*|sensor\w*|pneumatic\w*|turret\w*|climb\w*)\b/g,
          (_, word) => {
            const id = /^(shoot|launch|throw|fir)/.test(word)
              ? "launch"
              : /^(hand|transfer|reg)/.test(word)
                ? "pass"
                : /^(vision|camera|sensor)/.test(word)
                  ? "sense"
                  : word.replace(/s$/, "");
            excluded.push(id);
            return " ";
          },
        )
      : clean(text).replace(exclusions, (phrase) => {
          for (const word of phrase.match(mechanism)) {
            const id = /^(shoot|launch|throw|fir)/.test(word)
              ? "launch"
              : /^(hand|transfer|reg)/.test(word)
                ? "pass"
                : /^(vision|camera|sensor)/.test(word)
                  ? "sense"
                  : /^climb/.test(word)
                    ? "climb"
                    : word.replace(/s$/, "");
            excluded.push(id);
          }
          return " ";
        });
    const physical = positive
      .replace(/\bcent(?:er|re) of (?:gravity|mass)\b/g, "mass distribution")
      .replace(/\bnon (?:spherical|round)\b/g, "irregular");
    const ids = vocabulary
      .filter(([, , re]) => re.test(physical))
      .map((x) => x[0]);
    if (
      ids.includes("climb") &&
      /\b(itself|ourselves|robot|bot)\b/.test(physical)
    )
      ids.splice(
        0,
        ids.length,
        ...ids.filter((id) => !["floor", "reach", "hold"].includes(id)),
      );
    if (
      ids.includes("floor") &&
      /\b(roller|hopper|powered|storage|feed|belt|moving|tilting) floor\b/.test(
        physical,
      ) &&
      !ids.includes("intake")
    )
      ids.splice(ids.indexOf("floor"), 1);
    if (excluded.includes("pass")) ids.push("single");
    if (
      ids.includes("place") &&
      !ids.includes("launch") &&
      ids.includes("irregular")
    )
      ids.push("hold", "orient");
    if (
      ids.includes("peg") &&
      !ids.some((id) => ["launch", "place", "intake", "climb"].includes(id))
    )
      ids.push("place");
    const focus = unique(ids).filter((id) => !excluded.includes(id));
    return {
      positive,
      focus,
      excluded: unique(excluded),
      labels: focus.map(cue),
      avoid: unique(excluded).map((id) => (index.has(id) ? cue(id) : id)),
      expand: unique(focus.map((id) => index.get(id)[4])),
    };
  }
  function search(q, context, options = {}) {
    const { positive, focus, excluded } = q,
      has = (id) => focus.includes(id);
    const words = tokens(positive),
      actions = focus.filter((id) => intentIDs.has(id));
    const query = weight(
      vector([
        [positive, 1.6],
        [q.expand.join(" "), 1],
        [context, 0.25],
      ]),
    );
    const example = byID.get(options.like);
    const candidates = [],
      neighbors = [];
    const piece = positive
      .match(
        /\b(fuel|coral|algae|cargo|cubes?|notes?|cones?|hatch(?:es)?)\b/,
      )?.[1]
      ?.replace(/hatches$/, "hatch")
      .replace(/s$/, "");
    const exact =
      positive.match(/\bteam \d{2,5}\b/g)?.map((x) => x.slice(5)) || [];
    for (const d of documents) {
      const { r, features: f } = d;
      if (options.year && r.robot.split("-")[0] !== String(options.year))
        continue;
      if (example?.r.robot === r.robot) continue;
      const strength = (id) => f.get(id) || 0;
      if (
        excluded.some((id) =>
          index.has(id) ? strength(id) > 0.6 : d.body.includes(id),
        )
      )
        continue;
      const literal = words.filter((w) => d.v.has(w));
      const matched = focus.filter((id) => strength(id) > 0.6);
      const specific = piece && d.body.includes(piece);
      const named = exact.includes(r.robot.split("-")[1]);
      const relevant = actions.some((id) => strength(id) > 0.6);
      if (!named && !matched.length && !literal.length) {
        if (!focus.length && words.length) neighbors.push(d);
        continue;
      }
      if (
        actions.length &&
        !relevant &&
        !named &&
        !(literal.length >= 2 && matched.length)
      )
        continue;
      if (has("climb") && !matched.includes("climb") && !named) continue;
      if (
        !has("climb") &&
        has("hold") &&
        strength("climb") === 1 &&
        !named &&
        !/\b(gripper|claw|effector|wrist)\b/i.test(r.title)
      )
        continue;
      if (
        !has("climb") &&
        has("hold") &&
        strength("climb") > 0.6 &&
        !named &&
        !/\b(coral|algae|cones?|cubes?|hatch|gripper|effector|cargo|gamepiece|game piece)\b/.test(
          d.body,
        )
      )
        continue;
      if (has("drum") && has("flow") && !matched.includes("drum") && !named)
        continue;
      if (
        has("orient") &&
        !has("place") &&
        /\b(sideways|end on|upright|orientation|wrong way)\b/.test(positive) &&
        !/\b(cones?|coral|algae|cube\w*|notes?|gamepiece|piece|cargo|roller\w*|intake|grip\w*|effector|orientation)\b/.test(
          d.body,
        )
      )
        continue;
      if (has("place") && !has("launch") && !named) {
        if (!matched.includes("place") || strength("launch") > 0.6) continue;
        // A wrist in a climb report or a gripping feed roller is not itself a placement precedent.
        if (
          !has("climb") &&
          strength("climb") > 0.6 &&
          !/\b(coral|algae|cone|cube|hatch|gripper|effector)\b/.test(d.body)
        )
          continue;
        if (
          has("irregular") &&
          strength("irregular") < 0.6 &&
          strength("hold") < 0.6
        )
          continue;
      }
      const affinity = similar(query, d.v);
      const fit = focus.reduce(
        (s, id) =>
          s +
          strength(id) * (id === "place" ? 6 : intentIDs.has(id) ? 3.5 : 4.5),
        0,
      );
      const compatible = matched.length === focus.length && focus.length > 1;
      let score = fit + affinity * 32 + (compatible ? 2 : 0) + (named ? 22 : 0);
      if (example) score += similar(example.v, d.v) * 44;
      if (specific) score += 5;
      if (
        has("orient") &&
        !has("place") &&
        /\b(reorient\w*|orient\w*|straighten\w*|sideways orientation|wrong pose)\b/.test(
          d.body,
        )
      )
        score += 4;
      if (
        has("drum") &&
        has("flow") &&
        /\b(drum|primer|full width|four wide)\b/.test(d.body)
      )
        score += 5;
      if (
        has("flow") &&
        /\b(hopper|bulk|burst|throughput)\b/.test(positive) &&
        /\b(hopper|bulk|agitat\w*|inventory)\b/.test(d.body)
      )
        score += 4;
      if (has("passive") && /\b(passive|guide wall|wedge\w*)\b/.test(d.body))
        score += 3;
      if (
        has("pivot") &&
        has("stability") &&
        /\b(arm|shoulder|inertia|counterbalance|moment)\b/.test(d.body)
      )
        score += 6;
      if (has("place")) {
        if (
          /\b(plac(?:e|ing|ement)|scor(?:e|er|ing)|releas\w*|deposit\w*|eject\w*)\b/.test(
            d.body,
          )
        )
          score += 4;
        if (
          /\b(grippers?|claw\w*|effector\w*|wrist|shared hand|contact\w*)\b/.test(
            clean(r.feature),
          )
        )
          score += 1.8;
        if (has("irregular") && strength("irregular") < 0.6) score -= 4;
        if (
          has("irregular") &&
          /\b(cones?|coral|taper\w*|reorient\w*|sideways)\b/.test(
            clean(r.feature),
          )
        )
          score += 2;
      }
      if (
        has("intake") &&
        has("compact") &&
        /\b(low|compact|under bumper)\b/.test(d.body)
      )
        score += 2;
      if (has("place") && strength("climb") > 0.6 && !has("climb")) score -= 3;
      if (
        !has("launch") &&
        !has("climb") &&
        has("orient") &&
        strength("launch") > 0.6
      )
        score -= 4;
      if (/\b(turret|pneumatic)\w*/.test(d.body)) score -= 2;
      if (score > 0) candidates.push({ d, score, matched, literal });
    }
    candidates.sort(order);
    // Local relevance feedback. A query-specific centroid promotes mechanisms that share
    // physical details with several independent high-ranked examples, including unseen terms.
    const centroid = new Map(),
      teams = new Set();
    for (const { d, score } of candidates) {
      if (
        teams.size >= 7 ||
        (teams.size >= 2 && score < candidates[0].score * 0.6)
      )
        break;
      const team = d.r.robot.split("-")[1];
      if (teams.has(team)) continue;
      teams.add(team);
      for (const [word, value] of d.v)
        if (df.get(word) > 1 && !query.has(word))
          centroid.set(word, (centroid.get(word) || 0) + value);
    }
    normalize(centroid);
    for (const c of candidates) c.score += similar(c.d.v, centroid) * 7;
    // For an unfamiliar request expand beyond literal hits only when two or more
    // distinctive shared terms support the connection. Keep these below direct evidence.
    if (candidates.length && neighbors.length) {
      const floor = candidates[0].score;
      for (const d of neighbors) {
        const affinity = similar(centroid, d.v);
        if (affinity < 0.16) continue;
        const bridge = [...d.v.keys()]
          .filter((w) => centroid.has(w))
          .sort(
            (a, b) =>
              centroid.get(b) * d.v.get(b) - centroid.get(a) * d.v.get(a),
          )
          .slice(0, 3);
        if (bridge.length >= 2)
          candidates.push({
            d,
            score: floor * Math.min(0.75, affinity * 2),
            matched: [],
            literal: [],
            bridge,
          });
      }
    }
    candidates.sort(order);
    const results = [],
      seen = new Set(),
      years = new Map();
    // Diversify close alternatives without letting diversity rescue a poor match.
    while (results.length < Math.min(options.limit || 12, candidates.length)) {
      let best,
        top = -Infinity;
      for (const c of candidates) {
        if (seen.has(c.d.r.robot)) continue;
        if (c.score < Math.min(9, candidates[0].score * 0.36)) break;
        if (c.score < top) break;
        const year = c.d.r.robot.slice(0, 4),
          adjusted = c.score - (years.get(year) || 0) * 1.6;
        if (adjusted > top) {
          best = c;
          top = adjusted;
        }
      }
      if (!best) break;
      const { d, matched, literal } = best,
        year = d.r.robot.slice(0, 4);
      const shape = d.body.match(
        /\b(cones?|coral|cubes?|hatch|algae|cargo|fuel|notes?)\b/,
      )?.[0];
      const evidence = matched.map(cue);
      const reason = unique([
        ...(shape ? [shape] : []),
        ...evidence,
        ...literal.slice(0, 2),
      ]).slice(0, 5);
      const check =
        has("flow") && has("jam")
          ? /\b(agitat\w*|jam\w*|bridg\w*)\b/.test(d.body)
            ? "Check how the flow recovers from a stable jam"
            : /\b(drum|primer|feeder)\b/.test(d.body)
              ? "Compare the feed width with the narrowest downstream opening"
              : "Test the last pieces under uneven loading"
          : has("stability") && has("pivot")
            ? "Compare inertia and torque at the worst loaded pose"
            : evidenceCues.find(([re]) => re.test(d.body))?.[1];
      const why = best.bridge
        ? "Related through " + best.bridge.join(", ")
        : check ||
          (reason.length
            ? "Compare " + reason.slice(0, 3).join(" · ")
            : "Requested team");
      results.push({
        r: d.r,
        why,
        signals: evidence,
        unconfirmed: focus.filter((id) => !matched.includes(id)).map(cue),
      });
      seen.add(d.r.robot);
      years.set(year, 1 + (years.get(year) || 0));
    }
    return results;
  }
  return {
    interpret,
    search,
    rarity: (w) => Math.log(1 + records.length / (1 + (df.get(w) || 0))),
  };
}
