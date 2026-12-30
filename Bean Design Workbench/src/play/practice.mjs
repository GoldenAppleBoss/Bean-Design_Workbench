// A fixed teleop exercise using the normal six-robot field and controllers.
// Opening 4 places Red 1 on the bump lane. With a tied starting score,
// seed 2026 gives red the first active shift, covering all 30 seconds.
export const practiceOpening = Object.freeze({ seed: 2026, selection: 4 });
const duration = 30;
const goal = 5;
const hz = 60;

export function wantsPractice(search) {
  const q = new URLSearchParams(search);
  return q.get("practice") === "1" && q.get("game") === "rebuilt" &&
    q.get("robot") === "dumper" && !q.has("fixture");
}

export async function preparePractice(sim, progress) {
  if (sim.auton.errors.length) throw Error(sim.auton.errors[0]);
  // Start on the actual tape with fuel still at midfield. A full AI auto
  // produces different collisions across runtimes, sometimes leaving the
  // driver turned sideways against a wall. Send the preload to the outpost,
  // then use the real disabled interval to settle the field and enter teleop.
  const bot = sim.bots[0];
  sim.supply[bot.team] += bot.load;
  bot.load = bot.cargo.length = 0;
  bot.start = false;
  sim.t = sim.g.auto;
  const start = sim.ticks = sim.g.auto * hz;
  const stop = start + 3 * hz;
  while (sim.ticks < stop) {
    const end = performance.now() + 24;
    do {
      sim.step(0);
    } while (sim.ticks < stop && performance.now() < end);
    progress((sim.ticks - start) / (stop - start));
    if (sim.ticks < stop) await new Promise((resolve) => setTimeout(resolve, 0));
  }
  const points = bot.fuelPoints || 0;
  // Use the match report's floorIntakes counter for both solver profiles.
  const pickups = () => bot.inlet.handedOff ?? bot.inlet.total;
  const collected = pickups();
  return {
    scored: 0, pickups: 0, first: null, remaining: duration,
    step() {
      const elapsed = (sim.ticks - stop) / hz;
      this.scored = (bot.fuelPoints || 0) - points;
      this.pickups = pickups() - collected;
      this.remaining = Math.max(0, duration - elapsed);
      if (this.scored > 0) this.first ??= elapsed;
      return this.remaining === 0;
    },
  };
}

export function mountPractice({ match, sceneReady, toggle, replay, ready, show }) {
  const $ = (selector) => document.querySelector(selector);
  document.body.classList.add("practice");
  $("h1").textContent = "Driver practice";
  $("#game").insertAdjacentHTML("afterend", `
    <span class="practice-id">REBUILT &nbsp; / &nbsp; Dumper F3 &nbsp; · &nbsp; <b>Red 1</b></span>`);
  $("#controls").insertAdjacentHTML("beforebegin", `
    <a class="practice-link" href="./index.html?game=rebuilt&amp;robot=dumper">Full match</a>`);
  // Keep the shell URL and Back button in sync. Standalone sessions keep
  // the relative link above. Cross-origin frames cannot access frameElement.
  if (window.frameElement?.classList.contains("bean-playground")) {
    const link = $(".practice-link");
    link.href = window.parent.location.href.split("#")[0] + "#playground/rebuilt/dumper";
    link.target = "_parent";
  }
  $("#hud").insertAdjacentHTML("afterbegin", `
    <div id="practiceScore" hidden>
      <span>Loaded <b id="drillLoad"></b></span>
      <span>Time left <b id="drillTime"></b></span>
      <span>Scored <b id="drillScore"></b></span>
    </div>`);
  $(".transport").insertAdjacentHTML("beforebegin", `
    <section id="drill" aria-label="Fuel cycle practice">
      <div class="drill-copy">
        <h2 id="drillTitle" aria-live="polite"></h2>
        <p id="drillNote"></p>
      </div>
      <div id="drillActions">
        <button id="drillReset" hidden>Restart</button>
        <button id="drillStart" class="primary" disabled>Preparing field…</button>
      </div>
      <div id="drillKeys">
        <span><kbd>WASD</kbd> Drive</span><span><kbd>J / L</kbd> Turn</span>
        <span><kbd>F</kbd> Hold to collect</span><span><kbd>Space</kbd> Hold to shoot</span>
        <span><kbd>Esc</kbd> Pause</span>
      </div>
    </section>`);
  const start = $("#drillStart"), reset = $("#drillReset"),
    board = $("#practiceScore"), title = $("#drillTitle"), note = $("#drillNote"),
    bar = $("#progress");
  const put = (el, value) => {
    if (el.textContent !== value) el.textContent = value;
  };
  let run, best = null, state = "loading", progress = 0;
  const mission = `Score ${goal} fuel in ${duration} seconds`;
  const intro = "Hold W + F into midfield. Reverse over the red bump with S + F. Stop and hold Space to shoot.";
  $("#controls").onclick = () => show("Practice controls", `
    <p><b>Dumper F3 · Red 1</b> starts empty on the red line. The red hub stays active for this drill. Follow keeps your view facing midfield as the chassis turns.</p>
    <table><tr><th>Action</th><th>Keyboard</th><th>Xbox</th></tr>
      <tr><td>Drive</td><td>WASD</td><td>Left stick</td></tr>
      <tr><td>Turn</td><td>J / L</td><td>Right stick</td></tr>
      <tr><td>Collect fuel</td><td>Hold F</td><td>Hold LT</td></tr>
      <tr><td>Aim and shoot</td><td>Hold Space</td><td>Hold RT</td></tr>
      <tr><td>Pause / resume</td><td>Esc</td><td>Back</td></tr>
      <tr><td>Reset attempt</td><td>R</td><td>Start</td></tr>
    </table>
    <p>Drive through the loose fuel, then reverse past the bump into your red zone. Release the drive controls and hold shoot. Outside your zone you pass fuel instead.</p>
    <p>Only your fuel that reaches the hub’s counter during the drill counts toward your goal. Leave a few seconds for the last shot to register.</p>
    <p class="note">Press a button to connect a gamepad. Retry repeats the same opening. Open Full match for team scores, replays and Coach.</p>`);
  async function prepare(retrying = false) {
    state = "loading";
    run = null;
    progress = 0;
    start.disabled = true;
    board.hidden = reset.hidden = true;
    title.textContent = mission;
    note.textContent = intro;
    start.textContent = "Preparing field…";
    try {
      const [attempt] = await Promise.all([
        preparePractice(match(), (v) => {
          progress = v;
          start.textContent = v === 1 ? "Loading CAD…" : "Preparing " + Math.floor(v * 100) + "%";
        }),
        sceneReady,
      ]);
      run = attempt;
      state = "ready";
      start.disabled = board.hidden = false;
      start.textContent = "Begin practice";
      ready();
      // Disabling the retry button loses focus. Restore it once the next
      // attempt is ready unless the driver has moved to another control.
      if (retrying && [document.body, $("#field")].includes(document.activeElement))
        start.focus({ preventScroll: true });
    } catch (error) {
      state = "error";
      title.textContent = "Practice could not start";
      note.textContent = error.message;
      start.disabled = false;
      start.textContent = "Try again";
    }
  }
  function retry() {
    if (state === "loading") return;
    state = "loading";
    replay();
    prepare(true);
  }
  reset.onclick = retry;
  start.onclick = () => {
    if (state === "finished" || state === "error") return retry();
    if (state === "ready") state = "active";
    if (state === "active") toggle();
  };
  prepare();
  return {
    get started() { return state === "active"; },
    retry,
    step() {
      if (!run.step()) return false;
      state = "finished";
      best = Math.max(best || 0, run.scored);
      start.textContent = "Retry practice";
      if (document.activeElement === $("#field"))
        start.focus({ preventScroll: true });
      return true;
    },
    paint(playing, pad) {
      bar.style.width = 100 * (run ? 1 - run.remaining / duration : progress) + "%";
      if (!run) return;
      const sim = match(), bot = sim.bots[0];
      put($("#drillLoad"), String(bot.load));
      put($("#drillTime"), "0:" + String(Math.ceil(run.remaining)).padStart(2, "0"));
      put($("#drillScore"), run.scored + " / " + goal);
      board.classList.toggle("achieved", run.scored >= goal);
      reset.hidden = state !== "active";
      if (state === "finished") {
        const first = run.first == null ? "No score" : "First score at " + run.first.toFixed(1) + " s";
        put(title, (run.scored >= goal ? "Goal met" : "Time up") + " · " + run.scored + " fuel scored");
        put(note, run.pickups + " collected · " + first + " · Best this session " + best + " · Retry from the same start.");
      } else if (state === "active") {
        const intake = pad ? "LT" : "F", shoot = pad ? "RT" : "Space";
        put(start, playing ? "Pause" : "Resume");
        put(title, !playing ? "Practice paused" : run.scored >= goal
          ? "Goal met · Keep scoring" : mission);
        put(note, !playing ? intro : !bot.load
          ? "Face loose fuel and hold " + intake + " as you drive over it."
          : !sim.zone(bot)
            ? "Hold " + intake + " to collect midfield fuel. Back up into the red zone before shooting."
            : !sim.active(0)
              ? "Red hub inactive. Collect fuel while you wait."
              : "In the red zone. Stop and hold " + shoot + " to aim and shoot.");
      }
    },
  };
}
