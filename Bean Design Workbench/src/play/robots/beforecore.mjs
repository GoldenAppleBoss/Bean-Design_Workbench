// BEFORECORE robots. See index.mjs for the meaning and unit of each value.
import continuousMass from "../floor-mass.json" with { type: "json" };
import { bioName } from "../bio-version.mjs";
import turrets from "../bioturret-drive.json" with { type: "json" };
// Same drive modules and traction assumptions as BioBean's chassis. Loaded
// masses, heights and inertias come from the turret's own CAD inventory.
const bioTurret = (id, name) => ({
  profile: {
    name,
    group: "BEAN studies",
    game: "beforecore",
    cap: 2,
    climb: 1,
    speed: 4.511,
    rate: 0,
    type: "seed",
    extra: "",
  },
  half: [0.4331, 0.4331],
  // Sector BT802 peaks at 874.33 mm with the hood at +4°. This keeps 3 mm of
  // clearance and rounds the collision envelope up to 878 mm.
  top: 0.878,
  drive: [
    turrets[id].empty,
    526,
    1.05,
    turrets[id].samples[0],
    0.288925,
    0.288925,
    5.87,
    0.9,
  ],
  model: "bioturret",
});
export default {
  biobean: {
    profile: {
      name: bioName,
      group: "BEAN studies",
      game: "beforecore",
      cap: 2,
      climb: 1,
      speed: 4.511,
      rate: 1.43,
      type: "seed",
      extra: "",
    },
    half: [0.4331, 0.4331],
    top: 0.693577,
    drive: [
      61.115455 + continuousMass.reduce((g, p) => g + p[0], 0) / 1000,
      526,
      1.05,
      6.248977,
      0.288925,
      0.288925,
      5.87,
      0.9,
    ],
    model: "biobean",
  },
  bioturret: bioTurret("bioturret", "BioTurret R2"),
  "bioturret-fixed": bioTurret("bioturret-fixed", "BioTurret R2 · Fixed"),
};
