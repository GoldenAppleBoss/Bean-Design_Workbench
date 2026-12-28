import { openings } from "./cavern.mjs";
import { midfield, splitPlan, rankLeads, trenchRoles } from "./midfield.mjs";
// Reserve the swept paths in metres. The two shared reef crossings also
// have right-of-way gates that wait for actual partner positions.
import { continueAuto } from "./finish.mjs";
import { profile, followSegment } from "./trajectory.mjs";
import { mantaDock } from "./advantage.mjs";
import { mailbox } from "./mechanisms.mjs";
const { cos, sin, hypot, abs, PI } = Math;
export const autos = {
  crystal: openings,
  beforecore: [
    ["Silo focus", "All three target the near Silo pocket."],
    [
      "Split targets",
      "Two target one Silo pocket. The outside station banks at the Door.",
    ],
    [
      "Door rush",
      "Outside robots bank at both Doors. The center robot attacks the Silo.",
    ],
  ],
  heist: [
    [
      "District rush",
      "Open with preloads. Sweep the grid and stack two panels in each reachable District.",
    ],
    [
      "Double influence",
      "Pair a Commander delivery with a bubble volley, then collect downfield.",
    ],
    [
      "Split control",
      "Divide the opening volleys between Uptown and Downtown and recycle the near grid.",
    ],
  ],
  reef: [
    [
      "Outside cycle",
      "Target five coral from the outside lanes. Clear the inside faces for the net once partners pass.",
    ],
    [
      "Reef sweep",
      "Open on the opposite poles and cycle along the outer reef faces.",
    ],
    ["Level spread", "Split L3 and L4 and fill the return branches."],
  ],
  rebuilt: [
    [
      "Neutral rush",
      "Send loaded high-capacity robots directly to the center pile. Run repeated sweeps through three staggered lanes.",
    ],
    [
      "Trench relay",
      "Rush both bumps while the trench robot opens with a volley, then sweep the outside bank.",
    ],
    [
      "Depot split",
      "Clear the depot with the near intake while partners collect from the neutral zone.",
    ],
    [
      "Trench–bump double sweep",
      "Rush out under the trench, cut across the outer fuel pile, return over the bump and shoot toward the next entry. Partners cover the middle and opposite edge.",
    ],
    ...midfield,
  ],
};
export const distance = (a, b) => hypot(a.x - b.x, a.y - b.y);
const cross = (a, b, c) =>
  (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
function pointSegment(p, a, b) {
  let x = b.x - a.x,
    y = b.y - a.y,
    k = Math.max(
      0,
      Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1)),
    );
  return hypot(p.x - a.x - x * k, p.y - a.y - y * k);
}
export function gap(a, b, c, d) {
  if (
    cross(a, b, c) * cross(a, b, d) < 0 &&
    cross(c, d, a) * cross(c, d, b) < 0
  )
    return 0;
  return Math.min(
    pointSegment(a, c, d),
    pointSegment(b, c, d),
    pointSegment(c, a, b),
    pointSegment(d, a, b),
  );
}
function compile(m, b, k, dice, lane) {
  const s = b.s,
    hh = m.key === "heist",
    rf = m.key === "reef",
    list = [];
  const go = (x, y, cmd = "drive", param = {}) => {
    let p = { x: s * x, y, cmd, ...param };
    list.push(p);
    return p;
  };
  const start = (x, y) => {
    b.x = b.spawn = s * x;
    b.y = y;
    b.a = hh || !rf ? (s > 0 ? PI : 0) : s > 0 ? 0 : PI;
    go(x, y, "start");
  };
  if (m.key === "crystal") {
    const y = [-3.45, -1.97, 2.04][lane + 1];
    start(m.g.line, y);
    go(m.g.line - 0.96, y);
    return list;
  }
  if (hh) {
    start(4.14, lane * 1.86);
    if (b.mode === "panel") {
      let p =
        lane === 1
          ? m.goals.filter((p) => p.x * s > 5 && !p.upper)[k === 2 ? 1 : 0]
          : m.goals.find(
              (p) =>
                abs(p.x - s * (k === 1 ? 1.815 : 3.025)) < 0.01 &&
                p.y === (lane === -1 ? -3.82 : 3.82),
            );
      const dock = (g) => {
        const slot = mailbox(g);
        go(
          s * (g.x - slot.stand * cos(g.a)),
          g.y - slot.stand * sin(g.a),
          "score",
          { p: g },
        );
      };
      const transit = (out) => {
        if (!lane) {
          for (const [x, y] of out
            ? [
                [2.25, 2.63],
                [2.18, 0],
              ]
            : [
                [2.18, 0],
                [2.25, 2.63],
              ])
            go(x, y);
        } else if (lane > 0) go(5.41, 1.71);
        else go(3.14, -1.88);
      };
      // A pair of panels turns partial control into full ownership. Stage
      // another panel while at the wall if no partner needs that approach.
      const count = m.bots.filter(
        (w) => w.team === b.team && w.mode === "panel",
      ).length;
      const rows = lane > 0 ? [4, 3, 2] : lane < 0 ? [0, 1] : [2];
      const row = (i) =>
        m.pieces.find(
          (q) =>
            q.type === "panel" &&
            q.team === b.team &&
            abs(q.y - (-1.95 + i * 0.91)) < 0.02,
        );
      const next =
        lane > 0
          ? m.goals.find((q) => q !== p && q.x * s > 5 && !q.upper)
          : m.goals.find(
              (q) =>
                abs(q.x - s * (k === 1 ? 3.025 : 1.815)) < 0.01 && q.y === p.y,
            );
      if (!lane) transit(false);
      dock(p);
      transit(true);
      const picks = rows.slice(0, count === 3 ? 2 : 4 - count);
      for (const j of picks) {
        const q = row(j);
        if (!q) continue;
        const sidePick = count === 3 && (j === 1 || j === 3);
        const x = sidePick ? 7.195 : 6.918,
          y = sidePick ? q.y + lane * 0.621 : q.y;
        go(x, y, "panel", { p: q, a: Math.atan2(q.y - y, q.x - s * x) });
      }
      if (picks.length > 1) go(6.28, lane > 0 ? 1.69 : -1.95);
      transit(false);
      dock(p);
      if (picks.length > 1) dock(next);
      if (picks.length > 2) dock(next);
      transit(true);
      return list;
    }
    const target = (y, n) =>
      m.goals.find(
        (p) => abs(p.x - s * (0.605 + n * 1.21)) < 0.01 && Math.sign(p.y) === y,
      );
    const side = lane ? -lane : -1;
    const targetX = k === 1 ? 2 : (lane + 1 + k) % 3;
    let y = lane * (1.74 + dice * 0.19);
    go(2.13 + dice * 0.21, y, "score", { p: target(side, targetX) });
    // Stay on our side of the centreline even with the nose deployed.
    go(1.94, lane * 1.53, "collect", { a: s > 0 ? PI : 0 });
    go(1.04, lane * 1.53, "collect", { a: s > 0 ? PI : 0 });
    go(1.49 + dice * 0.4, y, "score", {
      p: target(side, k === 2 ? (targetX + 1) % 3 : targetX),
    });
    // Return through our reserved corridor to collect the row behind the start.
    go(2.29, lane * 1.54, "collect", { a: s > 0 ? 0 : PI });
    go(2.61, lane * 1.54, "collect", { a: s > 0 ? 0 : PI });
    go(2.06, y, "score", {
      p: target(side, k === 1 ? targetX : (targetX + 1) % 3),
    });
    if (lane === -1) {
      // Exit past the end of the mailboxes before approaching the chute.
      go(4.62, -1.84);
      go(6.84, -2.13);
      go(7.48, -3.2, "source", { p: m.stock(b, "bubble"), a: -PI / 2 });
      go(6.84, -2.13);
      go(4.62, -1.84);
      go(2.22, y, "score", { p: target(side, targetX) });
    }
  } else if (rf) {
    start(1.2, lane * (2.07 + 0.14 * dice));
    const side = k === 1 ? -1 : 1;
    const branch = (outer, pole) => {
      const dir = Math.atan2(
        lane * 0.866,
        (lane ? (outer ? 0.5 : -0.5) : -1) * s,
      );
      let g = m.goals.find(
        (g) => g.team === b.team && cos(g.a - dir) > 0.999 && g.p === pole,
      );
      const set =
        b.m.extra === "L1" ? 1 : k === 2 && !!outer === !!(lane < 0) ? 3 : 4;
      let reach = b.manta ? mantaDock(set) : 0.85;
      let x = s * (g.x + reach * cos(g.a)),
        y = g.y + reach * sin(g.a);
      go(x, y, "score", { p: g, set });
    };
    branch(false, side * s);
    if (!lane && b.m.extra === "L1") {
      // Three trough-only robots. Follow the departing negative-side
      // partner around the reef, then cycle the three staged coral from
      // the back face. The partner yields at its station until we pass.
      go(2.58, -0.16, "crossGate", { crossing: true });
      go(2.86, -1.22, "drive", { crossing: true });
      go(4.28, -1.94, "drive", { crossing: true });
      go(5.52, -1.38, "drive", { crossing: true });
      go(6.1, 0, "clearGate", { crossing: true });
      const p = m.goals.find(
        (q) => q.team === b.team && cos(q.a) * s > 0.99 && q.p === 1,
      );
      for (const side of [0, 1, -1]) {
        const q = m.pieces.find(
          (q) =>
            q.type === "coral" &&
            q.team === b.team &&
            abs(q.y - side * 1.829) < 0.01,
        );
        if (!q) continue;
        if (side) go(6.94, side * 0.41);
        go(side ? 7.29 : 6.91, side * 1.14, "mark", {
          p: q,
          a: Math.atan2(side * 0.689, s * (side ? 0.265 : 0.645)),
        });
        if (side) go(6.94, side * 0.41);
        go(6.18, 0, "score", { p, set: 1 });
      }
    }
    if (!lane && b.m.extra !== "L1") {
      // Centre robot can pluck the inner reef face and throw to its own net
      // from the same corridor. No station crossing behind a cycling partner.
      const algae = m.pieces.find(
        (q) =>
          q.type === "algae" &&
          q.x * s > 3.53 &&
          q.x * s < 3.74 &&
          abs(q.y) < 0.06,
      );
      if (algae) {
        go(2.663, 0, "pluck", { p: algae, a: s > 0 ? 0 : PI });
        const net = () =>
          go(2.32, -s * 0.054, "score", {
            p: { x: 0, y: -s * 2.145, z: 2.28, net: true },
            set: 4,
          });
        net();
        // Only enter the inboard faces after both outside robots have passed
        // the reef. Their station cycles remain on the outboard half.
        for (const side of [-s, s]) {
          const q = m.pieces.find(
            (q) =>
              q.type === "algae" &&
              abs(q.x * s - 3.945) < 0.03 &&
              q.y * side > 0.55,
          );
          if (!q) continue;
          const a = Math.atan2(q.y - side * 1.23, q.x - s * 3.35);
          go(2.69, side * 0.7, "release", { side, a });
          go(3.35, side * 1.23, "pluck", { p: q, a, late: side });
          go(2.69, side * 0.7, "drive", { late: side });
          net().late = side;
        }
      }
    }
    if (lane) {
      let sign = s > 0 ? 1 : -1;
      for (let rep = 0; rep < 5; rep++) {
        if (!rep) go(4.26, lane * 2.49);
        go(6.12, lane * 2.51);
        go(6.953, lane * 2.84, "station", {
          p: m.stock(b, "coral"),
          a:
            Math.atan2(lane * 0.16, sign * 0.717) +
            (b.manta || b.m.id === "undertow" || b.m.id === "op25" ? PI : 0),
        });
        go(6.11, lane * 2.43);
        branch(true, side * s * (rep % 2 ? -1 : 1));
        if (rep >= 2 && b.m.extra !== "L1") {
          const last = list.at(-1);
          last.set = rep === 4 ? 2 : last.set === 3 ? 4 : 3;
          if (b.manta) {
            last.x = last.p.x + mantaDock(last.set) * cos(last.p.a);
            last.y = last.p.y + mantaDock(last.set) * sin(last.p.a);
          }
        }
      }
    }
  } else {
    // Stay on the legal side of the starting tape. The tight passage is
    // assigned to a low robot. Mirroring both axes separates opposing intakes.
    if (k >= 4) {
      splitPlan(m, b, k, lane, start, go);
      return list;
    }
    const trench = lane === -1,
      wide = lane === 1,
      home = s > 0 ? PI : 0;
    const y = s * (trench ? 3.38 : wide ? -1.71 : 1.6),
      dir = Math.sign(y);
    start(4.234 + b.hx, y);
    const shot = (n = 0) =>
      go(
        (trench ? 5.46 : 5.79) + dice * 0.18 + n * 0.046,
        trench ? s * 3.145 : y,
        "score",
        { p: m.goals[b.team] },
      );
    // Trench-out / bump-back double sweep, following the OP 2056
    // route described by 3061 (chiefdelphi.com/t/509957/36). Coordinates
    // are new, mirrored for the two alliances. The other two machines
    // split the far bump and far trench so the return corridor stays free.
    if (k === 3) {
      const leader = trench,
        side = s * (leader ? 1 : -1),
        outer = lane !== 0;
      const laneY = side * (outer ? 3.38 : 1.365);
      b.sweepLead = leader;
      b.lowReturn = wide;
      list.length = 0;
      start(4.234 + b.hx, laneY);
      if (b.m.cap < 12)
        go(5.54, side * (outer ? 3.15 : 1.365), "score", {
          p: m.goals[b.team],
        });
      for (let j = 0; j < 4; j++) {
        const band = leader
          ? j % 2
            ? 1.49
            : 1.78
          : wide
            ? 2.005 + 0.1 * (j % 2)
            : 0.272;
        if (j || b.m.cap < 12)
          go(5.24, laneY, "turn", { a: home, loop: j + 1 });
        go(outer ? 2.51 : 2.63, laneY, "drive", {
          a: home,
          trench: outer,
          prime: true,
        });
        if (outer) go(1.74, side * 2.94, "collect", { a: home, trench: true });
        else go(2.07, side * 0.26, "drive", { a: home, prime: true });
        if (leader) {
          go(1.09, side * 2.13, "collect", { a: home - side * 0.34 });
          go(0.835, side * band, "collect", { a: home });
          go(0.86, side * 1.31, "collect", { a: home });
          go(1.67, side * 1.56, "drive", { a: home });
          go(2.62, side * 1.78, "drive", { a: home, prepare: true });
          go(4.64, side * 1.78, "drive", {
            a: home,
            prepare: true,
            rolling: true,
          });
          go(5.15, side * 2.38, "drive", {
            a: home,
            prepare: true,
            rolling: true,
          });
          go(5.47, side * 3.12, "score", { p: m.goals[b.team], rolling: true });
        } else {
          go(1.31, side * band, "collect", { a: home });
          go(0.825, side * band, "collect", { a: home });
          if (wide) go(1.74, side * 2.94, "drive", { a: home });
          else go(2.07, side * 0.26, "drive", { a: home });
          go(outer ? 2.51 : 2.63, laneY, "drive", { a: home, prepare: !wide });
          go(4.94, laneY, "drive", { a: home, prepare: true });
          go(5.54, side * (outer ? 3.15 : 1.365), "score", {
            p: m.goals[b.team],
          });
        }
      }
      return list;
    }
    const direct =
      (k === 0 || (k === 1 && wide) || (k === 2 && !wide)) && b.m.cap >= 16;
    if (!direct) shot();
    if (k === 2 && wide) {
      // Face away from midfield for depot fuel, and clear the end wall before turning.
      go(6.7, -s * 1.84, "collect", { a: home + PI });
      go(7.44, -s * 2.13, "collect", { a: home + PI });
      go(7.44, -s * 1.58, "collect", { a: home + PI });
      go(6.82, -s * 1.77, "drive", { a: home + PI });
      shot(1);
    }
    if (trench && b.remy) {
      // An all-tall lineup cannot reserve the trench. Use the outpost chute.
      if (direct) shot();
      for (let n = 1; n <= 4; n++) {
        go(6.71, y, "source", { p: m.stock(b, "fuel"), a: home + PI });
        shot(n);
      }
      return list;
    }
    for (let n = 0; n < 4; n++) {
      if (trench && n === 1 && k === 2) {
        // After the first swipe the trench bank is usually bare. Spend this
        // cycle on the outpost, leaving time for a last neutral-zone pass.
        go(6.71, y, "source", { p: m.stock(b, "fuel"), a: home + PI });
        shot(n);
        continue;
      }
      const cross = trench ? y : dir * (wide ? 1.65 : 1.36);
      const bank = trench
        ? 1.886 + 0.067 * dice + 0.098 * (n % 3)
        : wide
          ? n === 0
            ? 1.54
            : 2.04
          : 0.181 + 0.024 * dice;
      const shallow = trench ? 0.816 : 0.812,
        edge = dir * bank;
      if (!direct || n) go(5.015, y, "turn", { a: home, loop: n + 1 });
      // Deploy on the approach. On the trench route keep the crown down.
      go(lane === 0 ? 2.63 : 2.37, cross, "drive", {
        a: home,
        trench,
        prime: true,
      });
      if (lane === 0) go(2.03, edge, "drive", { a: home, prime: true });
      if (trench) go(1.71, dir * 2.928, "collect", { a: home, trench });
      go(trench ? 1.094 : 1.39, edge, "collect", { a: home, trench });
      go(shallow, edge, "collect", { a: home, trench });
      if (wide)
        go(0.825, dir * (n === 0 ? 2.13 : 1.465), "collect", { a: home });
      if (!lane)
        go(0.814, dir * (n % 2 ? 0.04 : 0.297), "collect", { a: home });
      if (trench) go(1.71, dir * 2.928, "drive", { a: home });
      if (!trench) go(1.46, edge, "drive", { a: home });
      if (lane === 0) go(2.03, edge, "drive", { a: home });
      go(lane === 0 ? 2.63 : 2.37, cross, "drive", {
        a: home,
        prepare: !trench,
      });
      go(4.91, y, "drive", { a: home, trench, prepare: true });
      shot(n);
    }
  }
  return list;
}
export function plans(m, selection = "random", custom = []) {
  let seed = Math.imul(m.seed ^ 0x6a09e667, 0x9e3779b1) >>> 0;
  const rng = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const report = (m.auton = {
    selection,
    styles: [],
    errors: [],
    margin: Infinity,
    holds: [],
    contacts: 0,
  });
  const hh = m.key === "heist",
    rf = m.key === "reef";
  for (let team = 0; team < 2; team++) {
    const slots = m.bots.filter((b) => b.team === team);
    // Assign panel robots the unshared corner, then Downtown, then Uptown.
    const order = hh
      ? [...slots].sort((a, b) => +(a.mode === "panel") - +(b.mode === "panel"))
      : slots.slice();
    if (rf && order[1].m.extra === "L1") {
      const j = order.findIndex((b) =>
        ["flex", "algae"].includes(b.m.mechanism || b.m.id),
      );
      const i = j < 0 ? order.findIndex((b) => b.m.extra !== "L1") : j;
      if (i >= 0) [order[1], order[i]] = [order[i], order[1]];
    }
    if (!hh && !rf && order[0].remy) {
      const i = order.findIndex((b) => !b.remy);
      if (i > 0) [order[0], order[i]] = [order[i], order[0]];
    }
    if (!hh && !rf && order[1].m.cap < order[2].m.cap)
      [order[1], order[2]] = [order[2], order[1]];
    const config = m.key === "rebuilt" ? selection?.teams?.[team] : null;
    const choice =
      config?.style ?? (Array.isArray(selection) ? selection[team] : selection);
    let k =
      choice === "random"
        ? Math.floor(autos[m.key].length * rng())
        : Number(choice);
    if (!autos[m.key][k]) k = 0;
    if (m.key === "rebuilt" && k >= 4) {
      if (
        !config &&
        ((k === 5 && slots.filter((b) => !b.remy).length < 2) ||
          (k >= 6 && slots.every((b) => b.remy)))
      )
        k = 4;
      order.splice(0, 3, ...rankLeads(slots, k));
    }
    // Two independent trench lanes require two low machines.
    if (
      m.key === "rebuilt" &&
      !config &&
      k === 3 &&
      order.filter((b) => !b.remy).length < 2
    )
      k = 2;
    if (m.key === "rebuilt" && k === 3) {
      const priority = (b) => (b.remy ? -1 : b.m.cap + (b.turret ? 150 : 0));
      order.sort((a, b) => priority(b) - priority(a));
      if (order[2].remy) [order[1], order[2]] = [order[2], order[1]];
    }
    if (config) {
      const assigned = config.order?.map((i) => slots.find((b) => b.i === i));
      if (
        assigned?.length === 3 &&
        assigned.every(Boolean) &&
        new Set(assigned).size === 3
      )
        order.splice(0, 3, ...assigned);
      else
        report.errors.push(
          "Choose three distinct robots for " + (team ? "blue" : "red"),
        );
      if (trenchRoles(k).some((i) => order[i].remy))
        report.errors.push(
          (team ? "Blue" : "Red") + " · Remy needs a bump route",
        );
    }
    report.styles.push(k);
    let lanes = m.key === "rebuilt" && k >= 4 ? [-1, 1, 0] : [-1, 0, 1];
    if (hh && slots.filter((b) => b.mode === "panel").length === 2)
      lanes = [0, -1, 1];
    for (let i = 0; i < 3; i++) {
      let b = order[i];
      if (config) {
        const tune = config.tune?.[i] || {};
        const bounded = (n, l, h, f) =>
          Number.isFinite(n) ? Math.min(h, Math.max(l, n)) : f;
        b.autoSpeed = bounded(
          tune.speed,
          0.6,
          b.m.speed,
          b.autoSpeed || b.speed,
        );
        b.pickSpeed = bounded(
          tune.sweep,
          0.5,
          Math.min(b.autoSpeed, 4.2),
          3.31,
        );
        b.openDelay = bounded(tune.delay, 0, 12, 0);
      }
      b.plan = profile(compile(m, b, k, rng(), lanes[i]), b);
      b.stage = 1;
      b.autoWait = 0;
      b.autoLane = lanes[i];
      // Swerve can translate toward a bump while the intake turns forward.
      // Preserve the stop before the narrow trench where yaw matters.
      if (!hh && !rf && lanes[i] !== -1 && !b.underTrench && !b.lowReturn)
        for (const q of b.plan)
          if (q.cmd === "turn") {
            q.v = Math.min(2.16, q.limit);
            q.cmd = "drive";
          }
      if (rf && lanes[i])
        for (const q of b.plan) {
          if (q.cmd === "station") break;
          q.exiting = true;
        }
      b.routeRadius =
        rf || m.key === "crystal"
          ? hypot(b.hx, b.hy) + 0.057
          : b.m.type === "panel"
            ? 0.649
            : b.darwin
              ? 0.754
              : 0.742;
      if (
        (hh && abs(abs(b.x) - 4.14) + b.hx > 0.47) ||
        (rf && abs(abs(b.x) - 1.2) > b.hx) ||
        (m.key === "crystal" && abs(abs(b.x) - m.g.line) > b.hx) ||
        (m.key === "rebuilt" &&
          (abs(b.x) - b.hx < 4.223 || abs(b.x) - b.hx > 4.25))
      )
        report.errors.push("Outside start tape at station " + (b.i + 1));
      if (custom.some((o) => distance(b, o) < o.r + b.routeRadius))
        report.errors.push("Imported obstacle blocks station " + (b.i + 1));
    }
  }
  for (const b of m.bots) {
    let margin = Infinity;
    for (let j = 1; j < b.plan.length; j++) {
      const a = b.plan[j - 1],
        d = b.plan[j];
      const bad = custom.some(
        (p) => pointSegment(p, a, d) < p.r + b.routeRadius,
      );
      if (bad) {
        b.plan.length = j;
        b.plan.at(-1).v = 0;
        report.holds.push(b.i);
        break;
      }
      if (
        d.x * b.s < b.routeRadius ||
        abs(d.y) > m.g.y - b.hy ||
        abs(d.x) > m.g.x - b.hx
      )
        report.errors.push("Outside reserved half at station " + (b.i + 1));
      for (let w of m.bots) {
        if (w.i >= b.i) continue;
        const width = b.routeRadius + w.routeRadius;
        for (let l = 0; l < Math.max(1, w.plan.length - 1); l++) {
          const u = w.plan[l],
            v = w.plan[l + 1] || u,
            pad = margin + width;
          // Release is a hard gate at runtime. The first outside trip and
          // the second centre cycle cannot occupy these segments together.
          // Support vacates the tape before the first trench return.
          if (
            w.team === b.team &&
            ((d.vacate && w.underTrench) || (v.vacate && b.underTrench))
          )
            continue;
          // The trailing robot enters the shared bank only after its lead
          // releases it. Their approaches and starting positions stay reserved.
          if (
            b.team === w.team &&
            ((b.paired && w.followLane) || (w.paired && b.followLane)) &&
            Math.max(abs(a.x), abs(d.x)) < 3.2 &&
            Math.max(abs(u.x), abs(v.x)) < 3.2
          )
            continue;
          if (
            rf &&
            w.team === b.team &&
            ((d.crossing && w.autoLane === -1) ||
              (v.crossing && b.autoLane === -1))
          )
            continue;
          if (
            rf &&
            w.team === b.team &&
            (((d.late || d.cmd === "release") && v.exiting) ||
              ((v.late || v.cmd === "release") && d.exiting))
          )
            continue;
          if (
            Math.min(a.x, d.x) - Math.max(u.x, v.x) > pad ||
            Math.min(u.x, v.x) - Math.max(a.x, d.x) > pad ||
            Math.min(a.y, d.y) - Math.max(u.y, v.y) > pad ||
            Math.min(u.y, v.y) - Math.max(a.y, d.y) > pad
          )
            continue;
          margin = Math.min(margin, gap(a, d, u, v) - width);
        }
      }
    }
    b.pathMargin = margin;
    if (margin < 0) {
      b.plan.length = 1;
      report.holds.push(b.i);
    } else report.margin = Math.min(report.margin, margin);
  }
}
export function autonomous(m, b, dt) {
  let node = b.plan[b.stage];
  b.requestX = b.requestY = b.requestYaw = 0;
  if (m.auton.errors.length || (m.auton.holds.includes(b.i) && !node)) {
    b.action = "Blocked route";
    return;
  }
  if (m.t < b.openDelay) {
    b.action = "Start delay";
    return;
  }
  if (b.split && !node) {
    b.action = "Route complete";
    return;
  }
  if (
    node?.returnGate &&
    abs(b.x) > 1.94 &&
    m.bots.some((w) => w.team === b.team && w.depotRunner && abs(w.x) < 6.41)
  ) {
    b.action = "Yield depot lane";
    return;
  }
  // Never release the follower just because a nominal delay expired.
  // A late follower must wait for the next inbound pass. If it is
  // already sweeping, hold the lead at its bump until the lane clears.
  if (
    b.bankBusy &&
    b.stage > b.bankBusy + 1 &&
    abs(b.y) > 2.96 &&
    abs(b.x) > 1.85 &&
    b.s * b.vx > 0
  )
    b.bankBusy = false;
  if (
    b.paired &&
    node?.bankEntry &&
    abs(b.x) < 3.7 &&
    m.bots.some((w) => w.team === b.team && w.bankBusy)
  ) {
    b.action = "Yield outside bank";
    return;
  }
  if (node?.cmd === "gate" && distance(node, b) < 0.12) {
    const leader = m.bots.find(
      (w) => w.team === b.team && w.autoLane === b.followLane,
    );
    if (
      !leader ||
      !(leader.sweeps > node.round) ||
      abs(leader.x) < 2.35 ||
      (leader.s * leader.vx < -0.1 && abs(leader.x) < 4.8)
    ) {
      b.action = "Waiting for lead";
      return;
    }
    b.bankBusy = b.stage;
  }
  const routine = b.driver?.routine;
  if (m.key === "reef" && routine && routine !== "cycle") {
    if (routine === "hold" || routine === "leave") {
      if (routine === "leave")
        b.requestX =
          b.s * Math.max(0, Math.min(1.3, 4 * (0.91 - b.s * (b.x - b.spawn))));
      b.action = routine === "hold" ? "Hold start" : "Leave zone";
      return;
    }
    if (routine === "preload" && (!b.load || b.hits)) {
      b.action = "Hold after preload";
      return;
    }
  }
  if (!node) {
    if (m.key === "crystal") {
      b.action = "Hold";
      return;
    }
    continueAuto(m, b, dt);
    // The final piece pursuit also respects the imported obstacle map.
    const v = hypot(b.requestX, b.requestY);
    if (v > 0.02 && m.imported?.length) {
      const look = 0.14 + v / 11;
      const end = { x: b.x + look * b.requestX, y: b.y + look * b.requestY };
      if (
        m.imported.some((o) => pointSegment(o, b, end) < o.r + b.routeRadius)
      ) {
        b.requestX = b.requestY = 0;
        b.action = "Obstacle stop";
      }
    }
    return;
  }
  const left = m.g.auto - m.t;
  const { cmd } = node,
    dx = node.x - b.x,
    dy = node.y - b.y,
    r = hypot(dx, dy);
  let p = node.p;
  // Re-aim from the reserved stop if a partner already secured this District.
  if (
    m.key === "heist" &&
    cmd === "score" &&
    b.type === "bubble" &&
    b.load &&
    p.own * b.s >= 4
  ) {
    const open = m.goals.filter(
      (g) => !g.upper && abs(g.y) > 3.7 && g.own * b.s < 4 && m.canScore(b, g),
    );
    const cost = (g) =>
      distance(node, g) +
      2 *
        m.bots.filter((w) => w !== b && w.team === b.team && w.goal === g)
          .length;
    p = node.p = open.sort((a, c) => cost(a) - cost(c))[0] || p;
  }
  if (node.roundDone != null) b.sweeps = node.roundDone + 1;
  const step = () => {
    b.stage++;
    b.autoWait = 0;
    b.goal = null;
    b.seek = null;
    if (p?.net && !b.load && b.m.type === "coral") b.mode = "coral";
  };
  if (b.pendingPanel) {
    const delivered =
      b.pendingPanel === p && !b.returning?.held && b.misses === b.beforePanel;
    b.pendingPanel = null;
    if (delivered) {
      step();
      return autonomous(m, b, dt);
    }
  }
  if (cmd === "crossGate") {
    const outside = m.bots.find((w) => w.team === b.team && w.autoLane === -1);
    if (outside.x * b.s < 5.31) {
      b.action = "Yield outside lane";
      return;
    }
  }
  if (cmd === "clearGate" && r < 0.12) b.clearedReef = true;
  if (cmd === "release") {
    const outside = m.bots.find(
      (w) => w.team === b.team && w.autoLane === node.side,
    );
    if (
      outside &&
      outside.x * b.s < 4.84 &&
      outside.plan[outside.stage]?.exiting
    ) {
      b.action = "Yield outside lane";
      b.requestYaw = Math.atan2(sin(node.a - b.a), cos(node.a - b.a));
      return;
    }
  }
  let desired = node.a ?? b.a;
  if (cmd === "score" && b.load) {
    b.goal = p;
    b.set = node.set || b.set;
    desired = m.aim(b, p);
  }
  b.requestYaw = Math.atan2(sin(desired - b.a), cos(desired - b.a));
  // Follow the speed envelope through rounded transit points. Advance at
  // the tangent without a frame of zero velocity between adjacent samples.
  if (followSegment(b, node, r, dx, dy)) {
    b.stage++;
    b.autoWait = 0;
    return autonomous(m, b, dt);
  }
  // Remain square to the trench until the rear bumper clears the post.
  // A diagonal wheelbase can be wider than the clear lane.
  const inTrench =
    m.key === "rebuilt" &&
    (b.autoLane === -1 || b.lowReturn || b.underTrench) &&
    abs(b.y) > 2.76 &&
    abs(b.x) < 4.42;
  if (
    m.key === "rebuilt" &&
    !inTrench &&
    !b.turret &&
    b.load &&
    (node.prepare || (cmd === "score" && hypot(b.vx, b.vy) > 0.37))
  ) {
    // Turn for the *release pose* while crossing the bump. Tracking the
    // rapidly changing instantaneous lead here over-rotates a rear shooter.
    const end =
      cmd === "score"
        ? node
        : b.plan.slice(b.stage + 1).find((q) => q.cmd === "score");
    if (end) {
      b.goal = m.goals[b.team];
      const a =
        m.physics.heading(
          { ...b, x: end.x, y: end.y, vx: 0, vy: 0, omega: 0 },
          b.goal,
        ) - b.a;
      b.requestYaw = Math.atan2(sin(a), cos(a));
    }
  }
  if (m.key === "reef" && b.load && cmd === "drive") {
    const next = b.plan.slice(b.stage + 1).find((q) => q.cmd === "score");
    if (next) {
      b.goal = next.p;
      b.set = next.set;
      const a = m.aim(b, next.p) - b.a;
      b.requestYaw = Math.atan2(sin(a), cos(a));
    }
  }
  b.action =
    cmd === "collect" || (node.prime && r < 1.86)
      ? "Intake"
      : cmd === "score"
        ? "Align"
        : "Transit";
  if (node.rolling && b.turret && b.load) {
    const hub = m.goals[b.team];
    b.goal = hub;
    // Track as we descend, start releasing only after clearing the ramp.
    if (
      b.s * b.x > 4.54 &&
      !b.ride?.airborne &&
      hypot(b.vx, b.vy) < 2.8 &&
      !b.feeding
    ) {
      m.fire(b, hub);
      if (b.feeding) b.action = "Rolling volley";
    }
  }
  if (cmd === "collect" && !b.inlet) {
    const pieces = m.pieces
      .filter((q) => m.eligible(q, b) && distance(q, b) < 0.85)
      .sort((a, c) => distance(a, b) - distance(c, b));
    for (let q of pieces) {
      if (b.take > 0) break;
      m.takePiece(b, q);
    }
  }
  if (cmd === "turn" && abs(b.requestYaw) > 0.12 && left > 2.72) return;
  if (
    cmd === "score" &&
    m.key === "rebuilt" &&
    b.load &&
    left < 1.62 &&
    r < 0.79 &&
    m.zone(b)
  ) {
    // Brake and spend the remaining time releasing real shots from here.
    b.requestX = b.requestY = 0;
    if (hypot(b.vx, b.vy) < 0.32) m.fire(b, p);
    return;
  }
  if (cmd === "mark") {
    b.mode = "coral";
    b.action = "Intake";
    if (r < 0.058 && abs(b.requestYaw) < 0.14) {
      b.autoWait += dt;
      m.takePiece(b, p);
      if (b.load || !m.pieces.includes(p) || b.autoWait > 0.71) step();
    }
    return;
  }
  if (cmd === "panel") {
    b.action = "Intake";
    if (!m.pieces.includes(p)) {
      step();
      return;
    }
    if (r < 0.085 && abs(b.requestYaw) < 0.14 && hypot(b.vx, b.vy) < 0.59) {
      b.autoWait += dt;
      m.takePiece(b, p);
      if (!m.pieces.includes(p) || b.autoWait > 0.49) step();
    }
    return;
  }
  if (cmd === "pluck") {
    if (r < 0.065 && abs(b.requestYaw) < 0.087) {
      b.autoWait += dt;
      if (!b.load) b.mode = "algae";
      if (b.autoWait > 0.18) m.takePiece(b, p);
      b.action = "Clear algae";
      if ((b.load && !b.ma?.transfer) || b.autoWait > 2.5) step();
    }
    return;
  }
  if (cmd === "source") {
    b.action = "Stock up";
    if (b.split && !m.supply[b.team]) {
      step();
      return;
    }
    if (r < 0.09 && abs(b.requestYaw) < 0.09) {
      b.autoWait += dt;
      m.takePiece(b, p);
      if (
        b.load >= Math.min(14, b.m.cap) ||
        b.autoWait > 4 ||
        (b.load && left < 3.4) ||
        !m.supply[b.team]
      )
        step();
    }
    return;
  }
  if (
    r >
    (cmd === "score"
      ? b.type === "panel"
        ? 0.01
        : m.key === "rebuilt"
          ? 0.115
          : 0.036
      : cmd === "collect"
        ? 0.077
        : 0.095)
  )
    return;
  b.autoWait += dt;
  if (cmd === "score") {
    b.action = "Score";
    if (
      (!b.load && !b.placing) ||
      (b.autoWait > (m.key === "rebuilt" ? 4.9 : 3.55) &&
        !b.feeding &&
        !b.placing)
    ) {
      step();
      return;
    }
    if (
      b.load &&
      b.autoWait >
        (m.key === "reef"
          ? b.driver?.autoPoints != null
            ? Math.max(0.083, 3.4 - 0.27 * b.driver.autoPoints)
            : 0.083
          : 0.016) &&
      hypot(b.vx, b.vy) < 0.27
    ) {
      m.fire(b, p);
      if (b.placing?.type === "panel") {
        b.pendingPanel = p;
        b.beforePanel = b.misses;
      }
    }
  } else if (cmd === "station") {
    b.mode = "coral";
    b.action = "Station";
    if (b.autoWait > 0.038 && abs(b.requestYaw) < 0.22) m.takePiece(b, p);
    const center =
      b.autoLane === -1 && m.bots.find((w) => w.team === b.team && !w.autoLane);
    if (center && center.m.extra === "L1" && !center.clearedReef) {
      b.action = "Yield rear lane";
      return;
    }
    if (b.load || b.autoWait > 1) step();
  } else if (
    cmd !== "collect" ||
    b.autoWait > (m.key === "rebuilt" ? 0.046 : m.key === "heist" ? 0.17 : 0.13)
  )
    step();
}
