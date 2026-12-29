import { bioStep, bioName, currentBio } from "./bio-version.mjs";
import { opening, mouth, rail } from "./bio-pick.mjs";
export const bioFiles = `<div class="biofiles"><a href="${bioStep}" download onclick="event.preventDefault();window.downloadFieldSTEP(this)">${bioName} full assembly STEP ↓</a><a href="biobean${currentBio}.csv" download>Parts BOM ↓</a><a href="biobean${currentBio}-custom.csv" download>Custom parts ↓</a><a href="BeforeCore.step.gz" download onclick="event.preventDefault();window.downloadFieldSTEP(this)">Field STEP ↓</a><a href="inspect.html?inspect=biobean" target="_blank" rel="noopener">Inspect BioBean ↗</a></div>`;
export const bioRules = `<p><b>beforeCore · 7691</b> &nbsp; 15 seconds of auto, a 3-second transition, then 135 seconds of teleop. Score assessment runs for 3 seconds after the buzzer.</p>
 ${bioFiles}
 <h3>Play for the release</h3><p>All six BioBeans begin on the colored L lines with one preload apiece. The remaining 54 Seeds are split equally behind the two alliance ends. Human players feed untouched stock automatically. Each robot can carry two.</p>
 <table><tr><th>Action</th><th>Auto</th><th>Teleop</th></tr>
 <tr><td>Leave the starting line</td><td>2</td><td>—</td></tr><tr><td>Deposit at a Barn Door</td><td>1</td><td>1</td></tr><tr><td>Release a Silo floor</td><td>22</td><td>11</td></tr><tr><td>Climb / park</td><td>—</td><td>10 / 2</td></tr></table>
 <p>Only the matching color on each Silo counts. A seeded threshold of 10–12 accepted Seeds opens that pocket and spills them back onto the field. Press Z to return a banked Seed at a cost of one point. If stock runs out and the lane is clear, the AI can return up to five banked Seeds per alliance, including any manual returns in that count.</p>
 <h3>Drive through the pickup</h3><p>Hold F or LT before reaching a flat Seed. The intake opens in ${mouth.time.toFixed(2)} seconds. At full speed, deploy about 4 m before the Seed. Keep the selected drive speed, or stop with the rollers over a wall-side Seed. One motor pulls the Seed in while contact with the rollers and guides turns it broadside. The driver controls the direction and turn rate throughout pickup. An off-center hit can miss or jam.</p>
 <h3>Handling two Seeds</h3><p>The curved path leads to a fixed bridge. The first Seed travels to the rear pocket and the second stops in front. The intake stays down until the entry beam clears and the destination beam detects the Seed. For a Silo shot only the rear launcher tilts to 37°. Between shots it lowers in ${rail.pitchTime.toFixed(2)} seconds, receives the next Seed at 4° in ${rail.transferTime.toFixed(2)} seconds and rises in ${rail.pitchTime.toFixed(2)} seconds. Door shots use the fixed front exit, starting with the front Seed.</p>
 <h3>Endgame</h3><p>Hold G in the final 20 seconds to align and climb rear-first in your station’s lane. Allow travel time plus 6.25 seconds of mechanism motion. One climb and two parks meet the 14-point Barn threshold. The track drives advance until the ratchet teeth line up. Four spring-loaded dogs hold the lift and tracks after power cuts. A late climb can still park.</p>
 <h3>Simulation assumptions</h3><p>The supplied STEP sets the openings, ramps and collision geometry. Cycle prioritizes the near Silo with one Door runner. Partners reserve pickup space, yield to the driver and stage outside an occupied Door. A blocked runner backs out and tries the other Door, then takes the same load to the Silo if both Doors remain blocked. Flex can switch to finish a pocket. Defend shadows an opponent in teleop. All three return for endgame.</p>
 <p class="note">The manual conflicts on preloads and returns. This model uses G303H’s single preload, G408’s two-piece cap, the colored L line as the start and a debit for returned deposits. Ranking thresholds use net Door points and returned deposits. The automatic referee records modeled fouls. G416 or G424 awards the Barn bonus.</p>
 <p class="note">Rapier handles driving, contacts and loose Seeds at 120 Hz. Each loose 10 × 5.8 in, 170 g Seed uses a capsule for contact. The pivot X44 drives the pickup and transfer rollers. Three 62 mm lift bands support the Seed across the intake. Two transfer bands feed the magazine. Three lower belts support the Seed through the magazine and four support it in the rear meter. A free-motion contact model checks both sides of the Seed through the lift and over the two receiver idlers. The tapered black guides stay inside the intake. At full speed, deploy about 4 m before the Seed and aim within 74 mm of center. A level Seed clears the opening behind the lead roller at offsets up to ${Math.round(opening(0) * 1000)} mm broadside or ${Math.round(opening(Math.PI / 2) * 1000)} mm end-on. At a wall, the tread must physically reach the foam. Shift sideways if both bumpers stop the approach in a corner. Nearby Seeds can brush the outer rollers but still block a guide plate. A fit at the entrance can still jam farther in. Wall pickups use a simplified roller contact when the Seed starts inside the normal path. The downstream feed assumes a circular section and stops above 20 mm of compression. Check belt tracking, grip and off-center pickup with physical Seeds before relying on those modeled handoffs. The model carries remaining yaw and lateral offset through release.</p>
 <p class="note">The collision shell represents the chassis. Launches include chassis motion, gravity, estimated drag and aim variation. The rear Seed coasts about 9 mm from the meter to the flywheels. The 36.87° climb ends with the lift and track ratchets seated and the motors off. Foam deformation, grip, impacts during transfer and flight, and field tolerances need physical testing.</p>`;
export const bioControls = `<p>Choose a station under <b>Watch AI</b>. Control transfers after auto and the disabled period. Inputs follow the camera.</p>
 <table><tr><th>Action</th><th>Xbox</th><th>Keyboard</th></tr>${[
   ["Drive", "Left stick", "WASD"],
   ["Turn", "Right stick", "J / L"],
   ["Run front intake", "LT", "Shift / F"],
   ["Switch Silo or Door", "RB", "X"],
   ["Hold to align and fire", "RT", "Space"],
   ["Fold intake", "X", "E"],
   ["Hold to eject", "LB", "Q"],
   ["Return a banked Seed", "B", "Z"],
   ["Hold to align and climb", "Y", "G"],
   ["Reverse camera", "RS", "—"],
   ["Next camera", "—", "C"],
   ["Drive speed", "—", "1 / 2 / 3"],
   ["Pause / reset", "Back / Start", "P / R"],
   ["Stats / report", "—", ". / B"],
 ]
   .map(
     (row) => "<tr>" + row.map((v) => "<td>" + v + "</td>").join("") + "</tr>",
   )
   .join("")}</table>
 <p>Hold <b>F / LT</b> to open the intake at your selected drive speed. Drive the powered roller over the Seed. The tapered plates guide it between the belts. If it is against a wall, hold intake with the roller over the Seed. The roller can pull it in from a stop. You can steer, strafe or back out throughout pickup. Release to fold after transfer.</p>
 <p>Hold <b>Q / LB</b> to reverse the exposed Seed. With both pockets full, the rear Seed stays put during the first purge. A sustained feed fault triggers reverse after ${rail.transferTime.toFixed(2)} seconds.</p>
 <p>Scoring assist drives to the closest matching Silo or the rail-side opening of your selected Door. Hold <b>Space / RT</b> through both shots. Watch the rear launcher lower to reload between Silo shots. To climb, keep <b>G / Y</b> held while the pickup folds and the rear launcher returns to 4°. Release once the carriers begin to lower.</p>`;
export function bioScore(m) {
  let totals = [0, 1].map((t) => {
    const end = m.bots
      .filter((b) => b.team === t)
      .reduce((s, b) => s + b.end, 0);
    const credit = m.penalties.filter((f) => f.credit === t);
    const auto =
      m.auto[t] - credit.reduce((n, f) => n + (f.auto ? f.points : 0), 0);
    const barn =
      end >= 14 || credit.some((f) => f.rule === "G416" || f.rule === "G424");
    const thresholds = [auto >= 25, m.returns[t] >= 5, m.bank[t] >= 30, barn];
    return `<tr><td>${t ? "Blue" : "Red"}</td><td>${m.leave[t]}</td><td>${m.deposits[t]} / ${m.returns[t]}</td><td>${m.bank[t]}</td><td>${m.dumps[t]}</td><td>${m.goals
      .filter((g) => g.team === t)
      .map((g) => g.count + "/" + g.limit)
      .join(" · ")}</td><td>${
      thresholds
        .map((hit, i) => (hit ? ["Auto", "Seeds", "Door", "Barn"][i] : ""))
        .filter(Boolean)
        .join(", ") || "—"
    }</td></tr>`;
  });
  return `<h3>Seed ledger</h3><table><tr><th>Team</th><th>Leaves</th><th>In / back</th><th>Bank</th><th>Dumps</th><th>South · North</th><th>Thresholds met</th></tr>${totals.join("")}</table>
 <p class="note">${m.inventory()} / 60 Seeds accounted for. Stock remaining, red ${m.supply[0]} and blue ${m.supply[1]}. Each pocket shows accepted Seeds and its current trigger. Thresholds use the interpretations in Rules &amp; models.</p>`;
}

if (typeof window !== "undefined")
  window.downloadFieldSTEP = async function downloadFieldSTEP(link) {
    const label = link.textContent;
    try {
      link.textContent = "Preparing…";
      if (link.href.endsWith(bioStep))
        return await (
          await import(
            new URL("../step/biobean.mjs?v=67", document.baseURI).href
          )
        ).download(link, currentBio);
      const r = await fetch(link.href);
      if (!r.ok) throw Error("Missing field");
      const b = await r.blob(),
        data = new Uint8Array(await b.slice(0, 2).arrayBuffer());
      const file =
        data[0] === 31
          ? await new Response(
              b.stream().pipeThrough(new DecompressionStream("gzip")),
            ).blob()
          : b;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(file);
      a.download = new URL(link.href).pathname
        .split("/")
        .pop()
        .replace(/\.gz$/, "");
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    } catch (e) {
      alert(e.message);
    } finally {
      link.textContent = label;
    }
  };
