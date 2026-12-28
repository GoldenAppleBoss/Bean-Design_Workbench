export const spec = {
  name: "beforeCore",
  year: "7691",
  x: 8.7741125,
  y: 4.0259,
  auto: 15,
  time: 150,
  end: 20,
  piece: "seed",
  info: "Carry up to two Seeds. Bank one at the Barn Door or fill a Silo pocket for a floor release. Climb your Barn for 10 points.",
};
export const lineup = Array(6).fill("biobean");
// The BeforeCore match keeps its own clock, drive and scoring. The shared
// physics world calls back for walls and Seeds.
export const colliders = (physics, s, box) => physics.m.fieldWalls(s, box);
export const retired = (m, p) => m.recover(p);
export const takeOver = (physics, disabled) =>
  physics.m.updateSeeds(physics.impacts, disabled);
