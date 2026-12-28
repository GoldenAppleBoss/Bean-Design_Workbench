// REBUILT, mirrored in both axes. References: Chief Delphi 518735
// (two lead sweeps), 519765 (117's follower), 509957/36 (2056 return).
// These are simulator paths, not exported robot trajectories.
export const midfield = [
  [
    "Bump split + depot",
    "Both leads cross the bumps, collect toward center and widen on the second pass. Support clears the depot, then visits the outpost.",
  ],
  [
    "Trench split + depot",
    "Both leads enter through opposite trenches, collect inward and return over the bumps. Support takes the depot and outpost.",
  ],
  [
    "Bump split + outpost follower",
    "Two bump leads. Support shoots preloads, then follows the outpost lead through the outside bank after it clears.",
  ],
  [
    "Bump split + depot follower",
    "Two bump leads. Support shoots preloads and backs up the depot-side sweep through the adjacent trench.",
  ],
];
export const assignments = [
  ["Trench", "Inside bump", "Outside bump"],
  ["Trench volley", "Inside bump", "Outside bump"],
  ["Trench + outpost", "Inside bump", "Depot + bump"],
  ["Double sweep", "Inside bump", "Far trench"],
  ...midfield.map((_, i) => [
    "Outpost lead",
    "Depot lead",
    i < 2 ? "Depot → outpost" : i === 2 ? "Follow outpost" : "Follow depot",
  ]),
];
export const trenchRoles = (k) =>
  k === 5 ? [0, 1] : k >= 6 ? [2] : k === 3 ? [0, 2] : [0];
export function rankLeads(slots, k) {
  // Estimate useful fuel delivered over two cycles. Extra capacity beyond
  // a swipe has little value if it takes too long to empty.
  const value = (b) => {
    const n = Math.min(42, Math.max(1, b.m.cap - 4));
    return (
      n /
      (10 / Math.max(0.8, b.autoSpeed || b.speed) +
        n / Math.max(1, b.m.rate) +
        (b.turret ? 0.18 : 0.54))
    );
  };
  const ranked = slots.slice().sort((a, b) => value(b) - value(a));
  if (k === 5) ranked.sort((a, b) => Number(a.remy) - Number(b.remy));
  if (k >= 6 && ranked[2].remy) {
    const i = ranked[1].remy ? 0 : 1;
    [ranked[2], ranked[i]] = [ranked[i], ranked[2]];
  }
  return ranked;
}
export function splitPlan(m, b, k, lane, start, go) {
  const s = b.s,
    home = s > 0 ? Math.PI : 0,
    hub = m.goals[b.team],
    trench = k === 5;
  const follow = k >= 6,
    sign = k === 6 ? 1 : -1;
  const lead = lane !== 0,
    side = s * (lead ? -lane : sign);
  const point = (x, y, cmd = "drive", extras = {}) =>
    go(x, side * y, cmd, { a: home, ...extras });
  const shot = (x, y, rolling = false) =>
    point(x, y, "score", { p: hub, rolling });
  b.split = true;
  b.sweepLead = lead;
  if (!lead && !follow) {
    // The depot route stays behind the two scoring spots. The outpost
    // crossing passes inside the tower, away from the uprights at x=7.23.
    start(4.234 + b.hx, side * (trench ? 1.53 : 3.38));
    b.depotRunner = true;
    if (trench) point(6.49, 1.82, "drive", { a: home + Math.PI, vacate: true });
    if (b.m.cap < 21) shot(6.53, 2.95);
    point(6.54, 2.73, "drive", { a: home + Math.PI, prime: true });
    for (let i = 0; i < (b.m.cap < 19 ? 2 : 1); i++) {
      const face = { a: home + Math.PI };
      point(7.12, 2.14, "collect", face);
      point(7.51, 2.18, "collect", face);
      point(7.51, 1.64, "collect", face);
      point(6.78, 1.88, "drive", { prepare: true });
      shot(6.49, 2.69);
    }
    point(6.48, 1.26);
    point(6.48, -1.38);
    for (let j = 0; j < 2; j++) {
      point(6.49, -2.37, "drive", { a: home + Math.PI });
      point(6.72, -3.27, "source", {
        p: m.stock(b, "fuel"),
        a: home + Math.PI,
      });
      shot(6.5, -2.85);
    }
    return;
  }
  if (!lead) {
    b.followLane = -sign;
    b.lowReturn = true;
    start(4.234 + b.hx, side * 3.38);
    shot(5.31, 3.19);
    for (let i = 0; i < 4; i++) {
      point(5.19, 3.38, "turn");
      point(2.61, 3.38, "drive", { trench: true, prime: true });
      point(2.28, 3.18, "gate", { round: i });
      point(1.33, 2.66, "collect", { a: home + sign * 0.35 });
      point(0.846, 2.17, "collect", { a: home + sign * 0.31 });
      point(0.836, 1.82, "collect", { a: home + sign * 0.26 });
      point(1.41, 2.57, "collect");
      point(2.47, 3.38);
      point(4.95, 3.38, "drive", { trench: true, prepare: true });
      shot(5.31, 3.19);
    }
    return;
  }
  b.underTrench = trench;
  b.paired = follow && -lane === sign;
  const bank = trench ? 3.38 : 1.56;
  start(4.234 + b.hx, side * bank);
  if (b.m.cap <= 10) shot(4.89, trench ? 3.22 : 1.59);
  for (let i = 0; i < 5; i++) {
    if (i || b.m.cap <= 10) point(4.91, bank, "turn", { loop: i + 1 });
    point(2.58, bank, "drive", { prime: true, trench, bankEntry: true });
    const outside = b.paired && i ? 1.38 : i ? 2.29 : 2.03;
    if (trench) point(1.74, 2.93, "collect", { trench: true });
    point(1.29, outside, "collect", { a: home - lane * 0.19 });
    point(0.805, outside - 0.13, "collect", { a: home - lane * 0.38 });
    point(0.8, 1.18, "collect", { a: home - lane * 0.32 });
    point(0.815, 0.794, "collect", { a: home - lane * 0.24 });
    point(1.55, 1.11, "drive", { roundDone: i });
    point(2.55, 1.54, "drive", {
      prepare: true,
      returnGate: trench && lane === 1,
    });
    point(4.62, 1.6, "drive", { prepare: true, rolling: true });
    shot(4.89, trench ? 2.22 : 1.59, true);
  }
}
