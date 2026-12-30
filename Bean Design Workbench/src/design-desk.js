// Agent-first product. Human tools act on recommendations, not a robot catalogue.
const REVIEW_KEY = "bean-design-review-v1";
const emptyReview = () => ({
  format: "bean-design-review-v1",
  title: "Design review",
  document: "",
  feedback: [],
  tests: [],
});
let REVIEW = emptyReview(),
  RV = {
    tab: "read",
    selection: "",
    revisionAttached: false,
    editFeedback: null,
    editTest: null,
  };
function validateReview(v) {
  if (
    !v ||
    v.format !== "bean-design-review-v1" ||
    typeof v.title !== "string" ||
    typeof v.document !== "string" ||
    !v.document.trim() ||
    v.document.length > 1500000 ||
    !Array.isArray(v.feedback) ||
    !Array.isArray(v.tests) ||
    v.feedback.length > 250 ||
    v.tests.length > 250
  )
    throw Error("Choose a valid BEAN design review.");
  const ids = new Set();
  for (const f of v.feedback) {
    if (
      typeof f.id !== "string" ||
      !/^r-[a-z0-9-]{1,75}$/.test(f.id) ||
      ids.has(f.id) ||
      !["change", "question", "keep"].includes(f.kind) ||
      !["open", "resolved"].includes(f.status) ||
      ["anchor", "request", "reason"].some(
        (k) => typeof f[k] !== "string" || f[k].length > 10000,
      )
    )
      throw Error("Invalid feedback record.");
    ids.add(f.id);
  }
  for (const t of v.tests) {
    if (
      typeof t.id !== "string" ||
      !/^r-[a-z0-9-]{1,75}$/.test(t.id) ||
      ids.has(t.id) ||
      !["planned", "reported"].includes(t.status) ||
      ["decision", "method", "result", "implication"].some(
        (k) => typeof t[k] !== "string" || t[k].length > 10000,
      )
    )
      throw Error("Invalid test record.");
    ids.add(t.id);
  }
  return v;
}
try {
  const v = localStorage.getItem(REVIEW_KEY);
  if (v) REVIEW = validateReview(JSON.parse(v));
} catch {}
function saveReview() {
  try {
    localStorage.setItem(REVIEW_KEY, JSON.stringify(REVIEW));
  } catch {
    toast("Browser saving is unavailable. Export your review before closing.");
  }
}
function reviewId() {
  return (
    "r-" +
    Date.now().toString(36) +
    "-" +
    Math.random().toString(36).slice(2, 8)
  );
}
function reviewSnapshot() {
  return JSON.parse(JSON.stringify(REVIEW));
}
function rOptions(xs, value) {
  return xs
    .map(
      ([v, l]) =>
        `<option value="${v}" ${v === value ? "selected" : ""}>${l}</option>`,
    )
    .join("");
}
function reviewScreen() {
  const count = REVIEW.feedback.filter((x) => x.status === "open").length;
  $("#view").innerHTML =
    heading(
      "Review the actual design.",
      "Challenge a decision, preserve an insight, and return specific evidence to the agent.",
      `<div class="actions"><button class="btn small" onclick="importDesign()">Import design / review</button><button class="btn small" onclick="restorePreviousReview()">Restore previous review</button><button class="btn small" ${REVIEW.document ? "" : "disabled"} onclick="exportReview()">Export review</button></div>`,
    ) +
    (!REVIEW.document
      ? `<section class="review-empty"><h2>Start with an agent recommendation.</h2><p>Import recommendation.md or open a completed run and choose Review this design. There is no blank design worksheet to fill out.</p><div class="actions"><button class="btn teal" onclick="importDesign()">Import recommendation.md</button><button class="btn" onclick="tab('runs')">Open saved runs</button></div></section>`
      : `<section class="review-header"><div><label>Review title<input maxlength="180" value="${esc(REVIEW.title)}" onchange="REVIEW.title=this.value;saveReview()"></label><p>${count} open feedback items · ${REVIEW.tests.filter((t) => t.status === "reported").length} owner-reported test results</p></div><button class="btn primary" onclick="prepareRevision()">Create revised brief</button></section><nav class="review-tabs" aria-label="Review views">${[
          ["read", "Design & feedback"],
          ["tests", "Tests & results"],
          ["handoff", "Revision handoff"],
        ]
          .map(
            ([k, l]) =>
              `<button aria-pressed="${RV.tab === k}" class="${RV.tab === k ? "active" : ""}" onclick="RV.tab='${k}';render()">${l}</button>`,
          )
          .join(
            "",
          )}</nav>${RV.tab === "tests" ? testScreen() : RV.tab === "handoff" ? handoffScreen() : designScreen()}`);
  const f = $("#review-feedback");
  if (f) {
    f.onsubmit = addFeedback;
    fillEdit(
      f,
      REVIEW.feedback.find((x) => x.id === RV.editFeedback),
    );
  }
  const t = $("#review-test");
  if (t) {
    t.onsubmit = addTest;
    fillEdit(
      t,
      REVIEW.tests.find((x) => x.id === RV.editTest),
    );
  }
  const doc = $("#review-document");
  if (doc)
    doc.onmouseup = () => {
      const sel = window.getSelection();
      if (
        sel &&
        sel.rangeCount &&
        doc.contains(sel.anchorNode) &&
        doc.contains(sel.focusNode) &&
        sel.toString().trim()
      ) {
        RV.selection = sel.toString().trim().slice(0, 10000);
        const a = $("#feedback-anchor");
        if (a) a.value = RV.selection;
      }
    };
}
function designScreen() {
  return `<div class="review-layout"><article class="panel recommendation-paper" id="review-document">${markdown(REVIEW.document)}</article><aside><section class="panel"><h3>Respond to a design choice.</h3><p class="sub">Select text in the design to quote it here, or paste the exact passage.</p><form id="review-feedback"><label class="field"><span>Design passage / decision</span><textarea id="feedback-anchor" name="anchor" maxlength="10000" rows="3" required>${esc(RV.selection)}</textarea></label><label class="field"><span>Response</span><select name="kind">${rOptions(
    [
      ["change", "Change this"],
      ["question", "Investigate this question"],
      ["keep", "Preserve this idea"],
    ],
    "change",
  )}</select></label><label class="field"><span>Specific request</span><textarea name="request" maxlength="10000" rows="3" required placeholder="Explain the handoff at this boundary, or reconsider using the same tool for acquisition and scoring."></textarea></label><label class="field"><span>Reason / evidence</span><textarea name="reason" maxlength="10000" rows="2" required placeholder="What assumption, constraint or observed behavior affects the choice?"></textarea></label><button class="btn teal">Save feedback</button></form></section><section class="panel"><h3>Review notes</h3>${feedbackList()}</section></aside></div>`;
}
function feedbackList() {
  return (
    REVIEW.feedback
      .map(
        (f) =>
          `<div class="review-item"><span class="review-tag">${esc(f.kind)} · ${esc(f.status)}</span><blockquote>${esc(f.anchor)}</blockquote><b>${esc(f.request)}</b><p>${esc(f.reason)}</p><div class="actions"><button class="text-button" onclick="editReviewItem('feedback','${f.id}')">Edit</button><button class="text-button" onclick="removeReviewItem('feedback','${f.id}')">Remove</button><button class="text-button" onclick="toggleFeedback('${f.id}')">${f.status === "open" ? "Mark addressed by me" : "Reopen"}</button></div></div>`,
      )
      .join("") ||
    '<p class="sub">No feedback yet. Notes stay attached to the exact design snapshot, not an unbound list of preferences.</p>'
  );
}
function addFeedback(e) {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(e.currentTarget));
  if (["anchor", "request", "reason"].some((k) => !v[k]?.trim())) return;
  if (!quoteMatches(REVIEW.document, v.anchor.trim())) {
    toast(
      "Quote a passage from this recommendation so the feedback stays anchored.",
    );
    return;
  }
  const record = {
    id: RV.editFeedback || reviewId(),
    kind: v.kind,
    status: "open",
    anchor: v.anchor.trim(),
    request: v.request.trim(),
    reason: v.reason.trim(),
  };
  if (!RV.editFeedback && REVIEW.feedback.length >= 250)
    return toast("Export your review before adding more than 250 items.");
  if (RV.editFeedback)
    REVIEW.feedback = REVIEW.feedback.map((x) =>
      x.id === RV.editFeedback ? record : x,
    );
  else REVIEW.feedback.push(record);
  RV.editFeedback = null;
  RV.selection = "";
  saveReview();
  render();
}
function toggleFeedback(id) {
  const f = REVIEW.feedback.find((f) => f.id === id);
  f.status = f.status === "open" ? "resolved" : "open";
  saveReview();
  render();
}
function testScreen() {
  return `<div class="review-layout"><section class="panel"><h2>Record a decision-changing test.</h2><p class="sub">Use this after the agent identifies a consequential uncertainty. Keep planned checks separate from owner-reported observations.</p><form id="review-test"><label class="field"><span>Decision this test affects</span><input name="decision" maxlength="10000" required placeholder="Can this tool retain both pieces through the wrist motion?"></label><label class="field"><span>Method and conditions</span><textarea name="method" maxlength="10000" rows="3" required placeholder="Describe piece orientation, load and the check you plan or performed."></textarea></label><label class="field"><span>Evidence status</span><select name="status">${rOptions(
    [
      ["planned", "Planned · not performed"],
      ["reported", "Performed · owner-reported result"],
    ],
    "planned",
  )}</select></label><label class="field"><span>Result / observation</span><textarea name="result" maxlength="10000" rows="3" placeholder="Required for a performed test; record misses and limits too."></textarea></label><label class="field"><span>Design implication / next decision</span><textarea name="implication" maxlength="10000" rows="2" required></textarea></label><button class="btn teal">Save test record</button><p id="test-error" role="alert"></p></form></section><section class="panel"><h2>Evidence returned to the agent</h2>${REVIEW.tests.map((t) => `<article class="review-item"><span class="review-tag">${t.status === "reported" ? "OWNER-REPORTED RESULT" : "PLANNED · UNPERFORMED"}</span><h3>${esc(t.decision)}</h3><p><b>Conditions:</b> ${esc(t.method)}</p><p><b>Observation:</b> ${esc(t.result || "None — not performed.")}</p><p><b>Implication:</b> ${esc(t.implication)}</p><div class="actions"><button class="text-button" onclick="editReviewItem('tests','${t.id}')">Edit</button><button class="text-button" onclick="removeReviewItem('tests','${t.id}')">Remove</button></div></article>`).join("") || '<p class="sub">No tests recorded. This tool does not require a test campaign or claim that a design has been validated.</p>'}</section></div>`;
}
function addTest(e) {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(e.currentTarget));
  if (["decision", "method", "implication"].some((k) => !v[k].trim()))
    return toast("Describe the decision, test method and implication.");
  if (v.status === "reported" && !v.result.trim()) {
    $("#test-error").textContent =
      "Record the observation before marking this test performed.";
    return;
  }
  const record = {
    id: RV.editTest || reviewId(),
    decision: v.decision.trim(),
    method: v.method.trim(),
    status: v.status,
    result: v.result.trim(),
    implication: v.implication.trim(),
  };
  if (!RV.editTest && REVIEW.tests.length >= 250)
    return toast("Export your review before adding more than 250 tests.");
  if (RV.editTest)
    REVIEW.tests = REVIEW.tests.map((x) => (x.id === RV.editTest ? record : x));
  else REVIEW.tests.push(record);
  RV.editTest = null;
  saveReview();
  render();
}
function revisionPrompt() {
  return `Revise the attached Team 1833 robot recommendation using the attached bean-design-review-v1 JSON. Work in the same corpus with the ACTUAL GAME MANUAL. Read agent/WORKFLOW_MAP.md, agent/design_workflow.json and the current BEAN doctrine. Recheck the lowest direct path against the raised option with equal payload. Document every added handoff, extra roller, service restriction and height change. The agent owns game/meta analysis, internal priorities, mechanism research, packaging and critique.\n\nRead the exact original recommendation in the JSON document field. Address every OPEN change/question record, preserve keep records unless evidence requires changing them, and retain already resolved notes as history. Do not treat owner questions as settled facts. Treat reported tests as owner-reported observations under their stated conditions; planned tests are unperformed. Reopen sources and challenge the archetype if new evidence invalidates it. Ask only consequential unresolved questions.\n\nRequire human priority, architecture, sketch and engineering decisions. Return revised sketches, editable concept geometry, calculations and recommendation.md, one coherent mechanism-level robot with plain explanations, supported historical feature lineage, complete piece path, packaging and conceptual diagram. Explain material revisions briefly within that document. Do not output a separate report or invent tests, geometry or performance. No turret, pneumatics or support-only architecture.\n\nReview title: ${REVIEW.title}\nOpen feedback: ${REVIEW.feedback.filter((f) => f.status === "open").length}\nAttached review JSON contains the original design and all feedback/test records. This instruction file alone is not the review bundle.`;
}
function handoffScreen() {
  return `<section class="panel"><h2>Send decisions and evidence back.</h2><p>The bundle contains the original design, passage-linked feedback and test records. An IDE agent can use it with the same repository and actual manual. A revised brief includes this review. Reattach the manual before starting.</p><div class="actions"><button class="btn teal" onclick="exportRevision()">Export revision bundle</button><button class="btn" onclick="prepareRevision()">Create revised brief</button></div><details><summary>Revision instructions</summary><pre>${esc(revisionPrompt())}</pre></details><p class="sub">Marking a note addressed is your review status. It does not prove the agent fixed it or the robot works.</p></section>`;
}
function exportReview() {
  downloadBlob(
    JSON.stringify(reviewSnapshot(), null, 2),
    "BEAN-design-review.json",
    "application/json",
  );
}
function exportRevision() {
  downloadBlob(
    JSON.stringify(
      {
        format: "bean-design-revision-v1",
        instructions: revisionPrompt(),
        review: reviewSnapshot(),
      },
      null,
      2,
    ),
    "BEAN-design-revision.json",
    "application/json",
  );
}
function prepareRevision() {
  if (!REVIEW.document) {
    toast("Import or open a recommendation first.");
    return;
  }
  WB.brief.title = REVIEW.title.slice(0, 168) + " · revision";
  WB.brief.owner_review = reviewSnapshot();
  RV.revisionAttached = true;
  WB.manual = null;
  tab("create");
  captureBrief();
}
function detachReview() {
  delete WB.brief.owner_review;
  RV.revisionAttached = false;
  render();
  captureBrief();
}
function importDesign() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".md,.txt,.json";
  input.onchange = async () => {
    try {
      const f = input.files[0];
      if (!f) return;
      if (f.size > 40 * 1024 * 1024)
        throw Error("Design/review must be under 40 MiB.");
      const text = await f.text();
      let next;
      if (/\.json$/i.test(f.name)) {
        const v = JSON.parse(text);
        next = validateReview(
          v.format === "bean-design-revision-v1" ? v.review : v,
        );
      } else {
        if (!text.trim()) throw Error("The recommendation is empty.");
        next = {
          ...emptyReview(),
          title: f.name.replace(/\.[^.]+$/, ""),
          document: text,
        };
      }
      validateReview(next);
      if (REVIEW.document) {
        localStorage.setItem(REVIEW_KEY + "-previous", JSON.stringify(REVIEW));
      }
      REVIEW = next;
      RV = {
        tab: "read",
        selection: "",
        revisionAttached: false,
        editFeedback: null,
        editTest: null,
      };
      saveReview();
      tab("review");
    } catch (e) {
      toast(e.message);
    }
  };
  input.click();
}
async function reviewCurrentRun() {
  const j = WB.run;
  if (!j) return;
  try {
    const res = j.handoff
      ? new Response(j.recommendation || j.draft)
      : await fetch(
          "/api/runs/" +
            j.id +
            "/" +
            (j.has_recommendation ? "recommendation" : "draft"),
        );
    if (!res.ok) throw Error("This run has no readable design yet.");
    const doc = await res.text();
    if (!doc.trim() || doc.length > 1500000)
      throw Error("This recommendation is empty or too large to review.");
    if (doc === REVIEW.document) {
      tab("review");
      return;
    }
    if (REVIEW.document)
      localStorage.setItem(REVIEW_KEY + "-previous", JSON.stringify(REVIEW));
    REVIEW = { ...emptyReview(), title: j.title, document: doc };
    RV = {
      tab: "read",
      selection: "",
      revisionAttached: false,
      editFeedback: null,
      editTest: null,
    };
    saveReview();
    tab("review");
  } catch (e) {
    toast(e.message);
  }
}
const reviewRunRender = renderRun;
renderRun = function () {
  reviewRunRender();
  if (
    WB.run &&
    (WB.run.has_recommendation ||
      WB.run.results?.some((r) => r.recommendation_markdown))
  )
    $("#view").insertAdjacentHTML(
      "afterbegin",
      '<div class="run-review-action"><button class="btn teal" onclick="reviewCurrentRun()">Review this design</button><span>Attach feedback and test evidence to this recommendation.</span></div>',
    );
};
const reviewCreate = createBrief;
createBrief = function () {
  reviewCreate();
  if (WB.brief.owner_review)
    $("#brief-form").insertAdjacentHTML(
      "afterbegin",
      `<section class="review-attached"><b>Revision review attached: ${esc(WB.brief.owner_review.title)}</b><p>Original recommendation, ${WB.brief.owner_review.feedback.length} feedback records and ${WB.brief.owner_review.tests.length} test records will be included in the agent brief. Attach the actual manual for this run.</p><button type="button" class="text-button" onclick="detachReview()">Detach review · start a new design instead</button></section>`,
    );
};
const reviewCapture = captureBrief;
captureBrief = function () {
  reviewCapture();
  delete WB.brief.design_workspace;
};
// Old reference collections are left in browser storage; they are no longer
// silently attached to new design runs.
function restorePreviousReview() {
  try {
    const raw = localStorage.getItem(REVIEW_KEY + "-previous");
    if (!raw) {
      toast("No previous review is saved in this browser.");
      return;
    }
    const old = validateReview(JSON.parse(raw));
    localStorage.setItem(REVIEW_KEY + "-previous", JSON.stringify(REVIEW));
    REVIEW = old;
    RV = {
      tab: "read",
      selection: "",
      revisionAttached: false,
      editFeedback: null,
      editTest: null,
    };
    saveReview();
    tab("review");
  } catch (e) {
    toast(e.message);
  }
}
agent = function () {
  const w = DB.designWorkflow;
  $("#view").innerHTML =
    heading(
      "Evidence search",
      "Describe a design task to find comparable mechanisms, failure modes and evidence. Independent game analysis starts in Game brief.",
      `<button class="btn primary" onclick="exportTask()">Export independent start</button>`,
    ) +
    `<section class="panel"><div class="eyebrow">ENTRY POINT</div><h2>Agent map and workflow</h2><div class="actions"><a class="btn" href="#matrix">Decision matrix</a><a class="btn" href="#tree">Knowledge tree</a></div><p>The browser prepares the manual and task instructions. The first pass excludes the preferred design and research archive. The next pass adds the library. After priority review, create 4–6 distinct layouts using workbench/CONCEPTS.md. Return the layouts inside reply.json for Studio. Wait for the team to compare, edit and select one layout before detailed CAD and engineering.</p><div class="actions"><button class="btn teal" onclick="showSetup()">ChatGPT setup</button><button class="btn" onclick="tab('create')">Prepare a run</button></div></section><div class="workflow-grid">${w.stages.map((s) => `<section class="panel"><span class="step-num">0${s.index}</span><h2>${esc(s.title)}</h2><p><b>Read:</b> ${esc(s.read)}</p><p><b>Internal handoff:</b> ${esc(s.exit)}</p><details><summary>Exact stage instructions</summary>${prose(s.instructions)}</details></section>`).join("")}</div><section class="panel"><h3>Repository map</h3><pre>map/NEXT.json — reading order for passes 2–5
map/current.json — current task decisions and qualification comparison
map/AGENT_MAP.md — navigation and source verification
map/matrix.json — gates, selection order and mechanism lookup rules
map/nodes.jsonl and map/edges.jsonl — connected records in this packet
agent/manifest.json — original research archive metadata
agent/design_workflow.json — exact five-pass instructions
team1833/design_profile.json — goals and constraints
workbench/RUN_CONTRACT.md — pass/output contract
research/START.json — approved tasks and reading order
research/catalog.jsonl — source IDs and versions
research/guide.md — Cooper Meitz’s subsystem and release guide
agent/robot_packets/ — complete robot and source records</pre><p>Keep rule/action ids, mechanism/version/source references, integration checks and critique in the notebook and stage results. Generate the full design package using workbench/ENGINEERING.md. Human feedback and test observations may be attached as owner_review; neither substitutes for reading the manual.</p></section>`;
};
WB.brief.goal =
  "Captain a Worlds division and reach Einstein. Prioritize wins and independent ranking points with weak partners. Execute the game’s decisive task with the simplest effective architecture.";
WB.brief.build_profile = "2027";

function fillEdit(form, record) {
  if (!record) return;
  for (const [key, value] of Object.entries(record)) {
    const el = form.elements.namedItem(key);
    if (el) el.value = value;
  }
  const button = form.querySelector("button");
  button.textContent = "Save changes";
  button.insertAdjacentHTML(
    "afterend",
    ` <button type="button" class="btn small" onclick="RV.editTest=RV.editFeedback=null;RV.selection='';render()">Cancel</button>`,
  );
}
function editReviewItem(collection, id) {
  RV.tab = collection === "tests" ? "tests" : "read";
  RV.editFeedback = collection === "feedback" ? id : null;
  RV.editTest = collection === "tests" ? id : null;
  render();
  $(
    collection === "tests" ? "#review-test" : "#review-feedback",
  ).scrollIntoView({ block: "center" });
}
function removeReviewItem(collection, id) {
  try {
    localStorage.setItem(REVIEW_KEY + "-previous", JSON.stringify(REVIEW));
  } catch {
    return toast("Could not save an undo copy. Export the review first.");
  }
  if (RV.editFeedback === id) RV.editFeedback = null;
  if (RV.editTest === id) RV.editTest = null;
  REVIEW[collection] = REVIEW[collection].filter((x) => x.id !== id);
  saveReview();
  render();
  toast("Record removed. Restore previous review to undo.");
}

function quoteMatches(document, quote) {
  if (typeof quote !== "string" || !quote.trim()) return false;
  const plain = (s) =>
    s
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[*_`#>]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  return (
    !!plain(quote) &&
    (document.includes(quote) || plain(document).includes(plain(quote)))
  );
}

const independentCreate = createBrief;
createBrief = function () {
  independentCreate();
  $("#brief-form").insertAdjacentHTML(
    "afterbegin",
    `<details class="packaging-help"><summary>Architecture checks for new runs</summary><p>After the independent manual study the agent compares low and raised options with measured or estimated heights, handoffs, penalties and rejection tests. Evidence may favor either.</p><button type="button" class="wb-btn text" onclick="tab('architecture')">Compare envelopes →</button></details><details class="review-attached"><summary>Optional · challenge an existing idea</summary><label class="field"><span>Optional preferred concept / references — revealed after the baseline</span><textarea name="owner_concept" rows="3" maxlength="10000" placeholder="For example, an architecture you want the agent to challenge rather than assume.">${esc(WB.brief.owner_concept || "")}</textarea></label><p class="sub">The agent reads your proposed design only after its independent game analysis.</p></details>`,
  );
};
taskPrompt = function () {
  captureBrief();
  const filtered = Object.fromEntries(
    [
      "organizer",
      "revision",
      "goal",
      "resources",
      "constraints",
      "build_profile",
    ].map((k) => [k, WB.brief[k] || ""]),
  );
  return (
    "FRESH INDEPENDENT PASS ONLY. Supply the actual manual. Do not read the full corpus or owner proposal yet. Derive the minimum task heights, package an independent direct route and a contrasting raised layout, and preserve the same scoring task.\n\n" +
    JSON.stringify(filtered, null, 2) +
    "\n\n" +
    Captain.mission(WB.brief) +
    " Compare every concept with normal, weak and offline partners and a counter-composition. Use matched scorelines with and without BEAN.\n\n" +
    DB.designWorkflow.stages[0].instructions +
    "\n\nAfter saving and hashing independent-baseline.json, show the complete proposed task list for human priority review. Wait for explicit approval. Then request the separately exported full brief and follow the repository map. Use workbench/CONCEPTS.md for 4–6 options, return the JSON array for Studio import and wait for a selection before detailed design. This packet intentionally omits the owner concept and prior review."
  );
};
exportTask = function () {
  downloadBlob(taskPrompt(), "BEAN-independent-start.txt");
  toast(
    "Independent start exported. Export the full brief separately and reveal it only after the baseline.",
  );
};

WB.brief.owner_concept = WB.brief.owner_concept || "";

// Validate the complete import before changing any part of the active draft.
const briefDefaults = { ...WB.brief };
async function readBrief(file) {
  if (file.size > 90 * 1024 * 1024) throw Error("The brief exceeds 90 MiB.");
  const data = JSON.parse(await file.text());
  if (
    data?.format !== "bean-design-brief-v1" ||
    !data.brief ||
    typeof data.brief !== "object" ||
    Array.isArray(data.brief)
  )
    throw Error("Choose a BEAN exported design brief.");
  const brief = { ...briefDefaults };
  for (const key of Object.keys(briefDefaults)) {
    if (!Object.hasOwn(data.brief, key)) continue;
    if (typeof data.brief[key] !== "string")
      throw Error("Invalid brief field " + key + ".");
    brief[key] = data.brief[key];
  }
  if (data.brief.owner_review)
    brief.owner_review = validateReview(data.brief.owner_review);
  let manual = null;
  if (data.manual) {
    const { name, base64 } = data.manual;
    if (
      typeof name !== "string" ||
      typeof base64 !== "string" ||
      base64.length > 50 * 1024 * 1024
    )
      throw Error("Invalid manual attachment.");
    const raw = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    manual = new File([raw], name);
    Plan.checkManual(manual);
  }
  return { brief, manual };
}
chooseBriefImport = function () {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json";
  input.onchange = async () => {
    const file = input.files[0];
    if (!file) return;
    try {
      const next = await readBrief(file);
      Object.assign(WB, next);
      RV.revisionAttached = !!next.brief.owner_review;
      // A same-route navigation can flush the old form over the new fields.
      if (state.tab === "create") render();
      else tab("create");
      captureBrief();
      toast(
        next.manual
          ? "Brief and manual imported."
          : "Brief imported. Choose the matching manual.",
      );
    } catch (e) {
      toast(e.message);
    }
  };
  input.click();
};
const bootDesk = bootWorkbench;
bootWorkbench = function () {
  bootDesk();
  try {
    const cached = JSON.parse(localStorage.getItem("bean-brief-v1") || "{}");
    if (cached?.owner_review) {
      WB.brief.owner_review = validateReview(cached.owner_review);
      RV.revisionAttached = true;
    }
  } catch {
    toast("Check your saved draft. The previous review could not be attached.");
  }
};
setManual = function (file) {
  if (!file) return;
  const status = $("#form-error"),
    label = $("#manual-label");
  try {
    Plan.checkManual(file);
    WB.manual = file;
    status.textContent = "";
    label.textContent =
      file.name +
      " · " +
      (file.size >= 1048576
        ? (file.size / 1048576).toFixed(1) + " MiB"
        : Math.ceil(file.size / 1024) + " KiB");
  } catch (e) {
    // Never silently start a second game against the previous attachment.
    WB.manual = null;
    status.textContent = e.message;
    label.textContent = "Choose a new manual";
    toast(e.message);
  }
};
const showBrief = createBrief;
createBrief = function () {
  showBrief();
  const file = $("#manual-file"),
    drop = $("#manual-drop"),
    error = $("#form-error");
  file.onchange = () => {
    setManual(file.files[0]);
    file.value = "";
  };
  drop.ondrop = (e) => {
    e.preventDefault();
    drop.classList.remove("dragging");
    if (e.dataTransfer.files.length !== 1) {
      WB.manual = null;
      $("#manual-label").textContent = "Choose one manual";
      error.textContent = "Drop one complete game manual.";
      toast(error.textContent);
      return;
    }
    setManual(e.dataTransfer.files[0]);
  };
  const first = $("[name=owner_concept]");
  if (first && WB.brief.owner_concept?.trim())
    first.closest("details").open = true;
  error.setAttribute("aria-live", "polite");
};
// Use stable form positions. Imported question IDs never become DOM field names.
const answerKey = (j) => "bean-answers-" + j.id + "-" + j.ticket;
questionForm = function (j) {
  let draft = [];
  try {
    draft = JSON.parse(localStorage.getItem(answerKey(j)) || "[]") || [];
  } catch {}
  return `<section class="panel pipe-questions"><h2>Clarification needed</h2><p class="sub">Your answers carry into the next task. The current checkpoint remains open.</p>
 <form id="answer-form" oninput="saveAnswerDraft(this)">${j.questions.map((q, i) => `<label class="field"><span>${esc(q.question)}</span><textarea name="answer-${i}" required rows="2">${esc(draft[i] || "")}</textarea><small>${esc(q.decision_affected)}</small></label>`).join("")}
 <button class="btn primary" type="submit">Save answers and resume</button><small role="status"></small></form></section>`;
};
function saveAnswerDraft(form) {
  const values = Array.from(form.querySelectorAll("textarea"), (e) => e.value);
  try {
    localStorage.setItem(answerKey(WB.run), JSON.stringify(values));
    form.querySelector("[role=status]").textContent =
      "Draft saved in this browser.";
  } catch {
    form.querySelector("[role=status]").textContent =
      "Browser saving unavailable. Keep this tab open.";
  }
}
answerQuestions = async function (e) {
  e.preventDefault();
  const form = e.currentTarget,
    j = WB.run,
    button = form.querySelector("button");
  const answers = Object.fromEntries(
    j.questions.map((q, i) => [
      q.id,
      form.elements.namedItem("answer-" + i).value.trim(),
    ]),
  );
  if (Object.values(answers).some((x) => !x))
    return toast("Answer every question before resuming.");
  button.disabled = true;
  try {
    WB.run = await api("runs/" + j.id + "/answer", { answers });
    try {
      localStorage.removeItem(answerKey(j));
    } catch {}
    if (state.tab === "run") renderRun();
    else toast("Answers saved. Reopen the run to continue.");
  } catch (err) {
    toast(err.message);
    button.disabled = false;
  }
};
