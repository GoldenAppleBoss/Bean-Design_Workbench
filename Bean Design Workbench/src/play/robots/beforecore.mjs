// BEFORECORE robots. See index.mjs for the meaning and unit of each value.
import continuousMass from "../floor-mass.json" with { type: "json" };
import { bioName } from "../bio-version.mjs";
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
};
