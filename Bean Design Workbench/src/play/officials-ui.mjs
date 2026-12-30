import { bioName } from "./bio-version.mjs";
import { referenceStrip } from "./comparisons.mjs";
import { interviews } from "./interviews.mjs";
import { readings } from "./readings.mjs";
import { bioFiles } from "./bio-ui.mjs";
import { ratings, pushLimit, pieceKg } from "./drive.mjs";
import { tariffs, label, holdWarningTicks, clearTicks } from "./referee.mjs";
import { library, station, short } from "./engine.mjs";

const official = {
  beforecore:
    "The referee checks the opposing start line, Seed limits, Barn access, endgame interference and coordinated blockades. A pin exceeding 15 s triggers an egregious-play warning.",
  reef: "The referee checks auto contact, possession, the one-defender limit, blockades, reef and barge access, cage interference and dislodged trough coral. A pin over 3 s costs a minor, then a major every 3 s.",
  rebuilt:
    "G403 covers auto crossings and contact. G404 checks repeated manual targeting. G405 covers deliberate ejections. G407 uses the bumper position at release. G408 checks catches directly from a hub. Fuel scores at the hub exit, with a 3 s grace window after deactivation. G413 checks sustained expansion. G418 calls a minor after 3 s of pinning and a major every 3 s thereafter. The published reset requires more than 3 s of clearance. G419 covers coordinated blockades, including both bumps or both trenches. G420 protects tower contact during the last 30 s and grants an airborne climber Level 3.",
  heist:
    "G04 covers auto contact across midfield. G11 calls a technical foul for a pin against a barrier or third robot lasting over 3 s. G12 covers blockades. G14 protects Home and the Collector throughout play and the Tower in the final 20 s. G15 and G21 check possession and launches.",
  crystal:
    "The referee checks autonomous crossings, plowing, possession, protected areas, pins and coordinated blockades. Crystal Caverns foul values are simulation estimates.",
};
const alliance = (t) => (t ? "Blue" : "Red");
const stations = (f) => (f.members || [f.i]).map(short).join(" + ");
const severity = (m, f) =>
  f.card
    ? (f.points ? label(m, f.major) + " + " : "") + f.card + " card"
    : label(m, f.major);
const credit = (f) =>
  f.points ? alliance(f.credit) + " +" + f.points : "No points";
const protection = (f) =>
  f.endFloor ? " · Climb guaranteed " + f.endFloor : "";
export function guide(m) {
  const [a, b] = tariffs[m.key];
  return (
    '<p class="note">' +
    official[m.key] +
    "</p><p>Playground warns after 1.5 s of continuous holding. Move at least 6 ft (1.83 m) bumper to bumper to pause the count. Stay outside for 1.5 s to clear it. Returning early resumes the count." +
    "</p><p>" +
    label(m, false) +
    " +" +
    a +
    " · " +
    label(m, true) +
    " +" +
    b +
    " to the opposing alliance.</p>"
  );
}
export function calls(m) {
  if (m.demo) return "";
  const events = [...m.penalties].reverse();
  return `<div class="ruling"><h3>Automatic referee <span>${events.length} ${events.length === 1 ? "call" : "calls"}</span></h3>
 <div class="calls">${events.map((f) => `<div class="call"><span><b>${stations(f)} · ${f.rule} · ${f.reason}</b><br>${f.time.toFixed(1)} s · ${severity(m, f)}${f.victim != null ? " · against " + short(f.victim) : ""}${protection(f)}</span><strong class="award${f.credit}">${credit(f)}</strong></div>`).join("") || "No penalties."}</div>
 <details><summary>How calls work</summary>${guide(m)}<p class="note">Calls use positions, contacts and timing. The simulator estimates intent from motion. Inspection, damage and human conduct require evidence outside the field simulation.</p></details></div>`;
}

// Keep the driver's hold in view when AI robots are pinned elsewhere.
// Among simultaneous holds, prioritize the most urgent active count.
function currentHold(m, player) {
  if (m.disabled || m.done || m.demo) return;
  let selected, rank = Infinity, soonest = Infinity;
  for (const p of m.ref.pins.values()) {
    if (p.ticks < holdWarningTicks) continue;
    const priority = p.b.i === player ? 0 : p.v.i === player ? 1 : 2;
    const remaining = p.separated ? Infinity : p.next - p.ticks;
    if (priority < rank || (priority === rank && remaining < soonest)) {
      selected = p;
      rank = priority;
      soonest = remaining;
    }
  }
  return selected;
}

function holdRow(m, p) {
  const clearing = p.separated > 0,
    repeat = p.next > 181 && m.key !== "beforecore",
    active = Number.isFinite(p.next);
  const title = clearing ? "Clearing" : active ? "Hold warning" : "Hold called";
  const instruction = clearing
    ? "Stay 6 ft apart"
    : !active
      ? "Exit the 6 ft zone"
      : m.key === "beforecore"
        ? "Card in"
        : repeat ? "Next penalty in" : "Penalty in";
  const icon = clearing
    ? "M9 8l-4 4 4 4M15 8l4 4-4 4M2 5v14M22 5v14"
    : "M12 3 2 21h20L12 3ZM12 10v4m0 3v.1";
  return `<div class="ref-row ref-hold${clearing ? " ref-clear" : ""}">
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${icon}"/></svg>
    <span><small>${title} · ${short(p.b.i)} → ${short(p.v.i)}</small><b>${instruction}</b></span>
    ${clearing || active ? '<strong class="ref-clock" role="timer" aria-live="off"></strong>' : ""}
  </div>`;
}

// Show queued awards in real time for legibility at 16× playback. Keep
// the live pin in the same card, timed only by the referee's control ticks.
export function refereeDisplay(node) {
  let match, cursor, shown, until, last, clock;
  return (m, now = performance.now(), player = -1) => {
    if (match !== m || (m.demo && last)) {
      match = m;
      cursor = until = 0;
      shown = last = clock = null;
      node.replaceChildren();
    }
    if (m.demo) return;
    if (
      cursor < m.penalties.length &&
      (!shown || now >= Math.min(until, shown.start + 1450))
    ) {
      shown = { f: m.penalties[cursor++], start: now };
      until = now + 3550;
    }
    if (now >= until) shown = null;
    const f = shown?.f, p = currentHold(m, player);
    const id = (f ? f.id + ":" + f.endFloor : "") +
      (p ? `/${p.b.i}:${p.v.i}:${p.next}:${!!p.separated}` : "");
    if (id !== last) {
      last = id;
      const award = f ? `<div class="ref-row ref-team${f.team}">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M4 2h2v1c5-3 8 4 15 0v11c-7 4-10-3-15 0v8H4z"/></svg>
        <span><small>${severity(m, f)} · ${f.rule} · ${stations(f)}</small><b>${f.reason}${protection(f)}</b></span>
        <strong class="award${f.credit}">${credit(f)}</strong>
      </div>` : "";
      node.innerHTML = award + (p ? holdRow(m, p) : "");
      clock = p && node.querySelector(".ref-clock");
    }
    if (clock) {
      const ticks = p.separated ? clearTicks(m.key) - p.separated : p.next - p.ticks;
      const value = Math.max(0.1, ticks / 60).toFixed(1) + " s";
      if (value !== clock.textContent) clock.textContent = value;
    }
  };
}
export function monitor(m) {
  if (m.disabled || m.done || m.demo) return "";
  const pin = m.bots.reduce(
    (found, b) =>
      b.pinClock > 0.45 && (!found || b.pinClock > found.pinClock) ? b : found,
    null,
  );
  if (pin) return short(pin.i) + " · Pin " + pin.pinClock.toFixed(1) + " s";
  const clear = m.bots.find((b) => b.pinClear > 0);
  if (clear)
    return short(clear.i) + " · Clearing " + clear.pinClear.toFixed(1) + " s";
  return "";
}
export function sheet({ game, id, seat, menu, esc, show, assign }) {
  const m = library[id],
    r = ratings(m),
    t = m.teamModel,
    src = t?.source;
  const link = (href, label) =>
    `<a href="${esc(href)}" rel="noopener" target="_blank">${label} ↗</a>`;
  const cards = [
    ["Free speed", m.speed.toFixed(2), "m/s"],
    ["Drive limit", r.acceleration.toFixed(2), "m/s²"],
    ["Running mass", r.empty.toFixed(2), "kg"],
    ["Yaw limit", r.turnRate.toFixed(2), "rad/s"],
    ["Turn acceleration", r.angularAccel.toFixed(2), "rad/s²"],
    ["Yaw inertia", r.restI.toFixed(3), "kg·m²"],
    ["Wheelbase", (r.axleX * 2).toFixed(3), "m"],
    ["Track", (r.axleY * 2).toFixed(3), "m"],
    ["Peak drive force", r.force, "N"],
  ];
  if (game === "rebuilt")
    cards.push(
      ["Loaded mass", (r.empty + pieceKg.fuel * m.cap).toFixed(2), "kg"],
      ["Empty push", Math.round(pushLimit(r)), "N"],
      [
        "Full push",
        Math.round(pushLimit(r, r.empty + pieceKg.fuel * m.cap)),
        "N",
      ],
    );
  const ref = interviews[id],
    run = readings[id];
  const motion =
    id === "note" || id.startsWith("kit")
      ? "Intake and release timing"
      : id === "chopshop"
        ? "Panel reach, hood position, suction timing and loaded climb"
        : game === "reef"
          ? "Pickup, transfer, wrist, lift and cage timing"
          : "Collector travel, feeder speed, hood angles and climb timing";
  const sources = ref
    ? `<section class="team-ref"><h3>${ref.btb ? "Behind the Bumpers" : id === "chopshop" ? "Team 254 CADathon design" : "Design evidence"}</h3>
 <p>${esc(ref.detail)}</p>${ref.metrics ? `<p><b>Reported</b> · ${esc(ref.metrics)}</p>` : ""}
 <p class="links">${ref.btb ? link(ref.btb, "Interview") : ""} ${link(ref.source, id === "chopshop" ? "Design packet" : "Primary source")} ${ref.extra ? link(ref.extra, id === "chopshop" ? "Onshape" : id === "windup26" ? "More evidence" : "Additional source") : ""} ${ref.reveal ? link(ref.reveal, "Reveal") : ""} ${src?.cad && src.cad !== ref.source ? link(src.cad, id === "windup26" ? "Earlier Alpha CAD" : "Team CAD") : ""} ${src?.binder && src.binder !== ref.source && src.binder !== ref.extra ? link(src.binder, "Binder") : ""}</p>
 <p class="motion-status">${esc(motion)} still need video verification. ${ref.btb ? "Interview descriptions and design references were available." : ""}</p></section>`
    : "";
  const benchmark = run
    ? `<h3>Simulator test</h3><div class="numbers trial">
 <div>0 to 2 m/s<strong>${run.ms} <small>ms</small></strong></div><div>First 0.25 s<strong>${run.acc} <small>m/s²</small></strong></div>
 ${run.bps ? `<div>${run.n} fuel<strong>${run.bps} <small>BPS</small></strong></div>` : t?.year === 2025 ? `<div>Lift setting<strong>${t.rate} <small>m/s</small></strong></div>` : id === "summit" ? `<div>Drum / alternating<strong>8 / 4 <small>BPS</small></strong></div>` : `<div>Feed limit<strong>${m.rate} <small>/s</small></strong></div>`}</div>
 <p class="note">Unloaded straight-line test on carpet. ${run.bps ? `From rest to first shot took ${run.first} ms. Average BPS counts releases after the first volley through the last. ${run.burst ? `Opening burst across three volleys averaged ${run.burst} BPS. ` : ""}Configured limit · ${m.rate} BPS.` : "Acceleration is averaged over the first quarter second."}</p>`
    : "";
  const desc = `<p><b>${esc(m.group)}</b> · ${m.cap} ${game === "crystal" ? "Crystal" : game === "beforecore" ? "Seeds" : game === "reef" ? "piece" : m.type === "panel" ? "panels" : game === "rebuilt" ? "fuel" : "bubbles"} · ${(game === "crystal" ? ["No climb", "Cave Exit"] : game === "beforecore" ? ["Park", "Barn climb"] : game === "reef" ? ["Park", "Shallow cage", "Deep cage"] : game === "rebuilt" ? ["Park", "L1", "L2", "L3"] : ["Park", "Low climb", "Medium climb", "High climb"])[m.climb]}</p>`;
  const source =
    id === "summit"
      ? "<p>Summit fires both lanes every 0.25 s only when both are ready and simulated accuracy clears 90% for each lane at this range, angle and opening height. Unverified shots, motion and impacts default to alternating, individually aimed shots. A lone bubble fires without waiting for a partner. Release requires open gates and drum speed within 1% of target. Timing and speed are simulation estimates.</p>"
      : m.upload
        ? "<p>Imported CAD · " +
          esc(library[m.mechanism].name) +
          " drive, collision and game piece profile. Motion follows your saved joints.</p>"
        : game === "crystal" && id === "strata"
          ? "<p>BEAN Onyx v27 · Team 1833 · linked hand, rear slapdown and powered J-hooks. Engineering preview. Inspect CAD opens the detailed contact simulation.</p>"
          : game === "crystal"
            ? "<p>Sounder · three swerve modules · rear slapdown and belt transfer · inclined elevator and wristed C hand · 53 in upper placement · twin low hooks. Simulated timing and traction are estimates.</p>"
            : game === "beforecore"
              ? bioFiles +
                "<p>" +
                bioName +
                " · SDS MK5n · one intake drive with recessed guides · fixed front queue · tilting rear launcher · four driven tracks · 6.25 s simulated climb from alignment. The robot mesh and STEP share one assembly definition. The field uses the original field STEP.</p>"
              : t
                ? `<p>${esc(t.note)}</p><p class="links">${src.cad ? link(src.cad, "Team geometry") : ""} ${src.binder ? link(src.binder, "Design reference" + (src.pg ? " · p. " + src.pg : "")) : ""}</p>`
                : "";
  const note =
    id === "chopshop"
      ? "Reconstructed from Team 254’s render and specifications. "
      : t?.cad
        ? "The team mesh has been simplified and rigged for this simulation. "
        : t
          ? "This is a BEAN reconstruction from public design references. "
          : "";
  show(
    "Robot specs",
    `<select aria-label="Robot model" id="browse">${menu(id)}</select>${desc}${sources || source}${referenceStrip(id, "../", esc)}${benchmark}
 <h3>Simulation parameters · estimates</h3>
 <div class="numbers">${cards.map(([n, v, u]) => `<div>${n}<strong>${v} <small>${u}</small></strong></div>`).join("")}</div>
 <p class="note">${note}Figures are unloaded simulation limits unless marked full or loaded. ${game === "rebuilt" ? "Push estimates use 216.4 g per Fuel, tire grip and sustained current limits. " + (id === "dumper" ? "The F3 hopper wall follows the folding pickup after a 24° dwell, then retracts 11.6 in. " : "") : ""} Peak force is available at low speed. Continuous force is ${r.continuous} N before contact limiting. Treat values as estimates unless a team configuration is identified above. Steering shares traction with drive. Carrying pieces, extending the intake and lifting the arm change the response. Press the period key for live readings.</p>
 <div class="row"><select id="seatPick" aria-label="Assign to station">${Array.from({ length: 6 }, (_, i) => `<option value="${i}" ${seat === i ? "selected" : ""}>${station(i)}</option>`).join("")}</select><button id="inspectRig" class="primary">Load in Mechanism</button></div>
 <p class="note">Loading changes the selected station and resets the match.</p>`,
  );
  const pick = () => +document.querySelector("#seatPick").value;
  document.querySelector("#browse").onchange = (e) =>
    sheet({ game, id: e.target.value, seat: pick(), menu, esc, show, assign });
  document.querySelector("#inspectRig").onclick = () => assign(id, pick());
}
