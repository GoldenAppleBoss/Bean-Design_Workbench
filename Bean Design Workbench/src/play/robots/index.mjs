// One definition per robot. SI units unless noted. A robot that lacks a value
// it needs stops the load, so it can never run on another robot's number.
//
//   profile      library entry: name, capacity, climb level, free speed (m/s)
//                and firing rate (pieces/s)
//   team         real team's robot: lift or feed style, stages or rollers, lift
//                or belt rate, roller width, carriage or shooter X
//   assembly     joint limits fitted to the linked design: pickup kind, roller
//                X and radius, travel time, bed rise per metre, then flywheel
//                radius and axle height, or lift base X and handoff time. null
//                falls back to the generic pickup timing.
//   half, top    half length and width of the bumpers, collision height
//   drive        running mass, drive force at the current limit, carpet grip,
//                unloaded yaw inertia, half wheelbase, half track, maximum yaw
//                rate, usable fraction of turning torque
//   intake       reach, half width, ticks between fuel, roller nose X.
//                Team robots derive theirs from assembly and team.
//   net          hopper net: rim height, stretch when full, height at the nose.
//                A rigid lid has its closed height and rise. null has neither.
//   pack         load at which the intake wall starts to close, and over how
//                many more fuel it finishes
//   hood         hood limits in degrees. reverseShot fires steeply backwards
//                when close to the hub.
//   turret       turret travel each way in degrees
//   cage         REEFSCAPE climb, see reef-cage.mjs. Angles in degrees.
//   rearCoral, rearStation   coral or station pickup through the back
//   wristRate, algaeGrip     wrist rate (rad/s), algae held on a swinging or
//                            fixed reach
//   pickupSpeed, beltSpeed   roller and belt surface speed (m/s)
//   model        which builder in models.mjs draws it
//
// Unless marked on the team sheet, speeds, forces, capacities and mechanism
// response are tuning inputs.
import { intakeGuide } from "../machine.mjs";
import { refs } from "../team-sources.mjs";
import crystal from "./crystal.mjs";
import beforecore from "./beforecore.mjs";
import heist from "./heist.mjs";
import reef from "./reef.mjs";
import rebuilt from "./rebuilt.mjs";
const games = { crystal, beforecore, heist, reef, rebuilt };
const all = Object.assign({}, ...Object.values(games));
// Menu order. Checks and random line-ups also pick robots in this order.
const order =
  `strata sounder biobean bioturret-r4 bioturret bioturret-fixed summit h2 hopper secure climb park low relay chopshop
  mystic captain hybrid dumper manta kit25 darwin kit26 remy note coral algae
  flex shooter runner tower citrus25 baja25 op25 spectre aurelia firefly bread25
  undertow daisy25 vortex25 citrus26 windup26 ripcurrent poofs26 op26 reblitz
  omega26 downpour bear26 cyclone`.split(/\s+/);
export const robots = Object.fromEntries(order.map((id) => [id, all[id]]));
// An uploaded robot runs on the mechanism of the robot it was based on.
export const robotSpec = (m) => robots[m.mechanism || m.id];

export function missing(id, game, r) {
  const need = ["profile", "half", "top", "drive", "model"];
  if (game === "reef") need.push("cage");
  if (game === "reef" && id !== "manta") need.push("wristRate");
  if (game === "reef" && r?.team && id !== "op25") need.push("algaeGrip");
  if (game === "rebuilt")
    need.push("net", ...(r?.team ? ["pack"] : ["intake"]));
  if (id === "darwin") need.push("pack");
  if (r?.team) need.push("assembly");
  if (r?.team?.style === "turret") need.push("turret");
  if (
    ["heist", "reef"].includes(game) ||
    (game === "rebuilt" && id !== "dumper")
  )
    need.push("pickupSpeed");
  return need.filter((k) => r?.[k] === undefined);
}
for (const [game, list] of Object.entries(games))
  for (const id in list) {
    const gaps = missing(id, game, list[id]);
    if (!robots[id]) throw Error(id + " is not in the robot order.");
    if (gaps.length) throw Error(id + " has no " + gaps.join(", ") + ".");
  }

export const library = {};
for (const [id, r] of Object.entries(robots)) {
  if (!r.team) {
    library[id] = { id, ...r.profile };
    continue;
  }
  const game = reef[id] ? "reef" : "rebuilt",
    year = reef[id] ? 2025 : 2026,
    { number, plannerInertia = false, trench, cad, note, ...t } = r.team;
  const teamModel = {
    id,
    year,
    team: number,
    plannerInertia,
    title: t.title,
    tint: t.tint,
    style: t.style,
    stages: t.stages,
    rate: t.rate,
    width: t.width,
    x: t.x,
    size: r.half,
    drive: r.drive,
    source: refs[year + "-" + number],
    cad,
    note,
    assembly: r.assembly,
  };
  if (trench) {
    teamModel.guide = intakeGuide(teamModel);
    teamModel.trench = trench;
  }
  library[id] = {
    id,
    name: number + " · " + t.title,
    teamModel,
    game,
    group: cad ? "Team CAD · articulated" : "BEAN · team design studies",
    ...r.profile,
    type: reef[id] ? "coral" : "fuel",
    extra: "",
  };
}
