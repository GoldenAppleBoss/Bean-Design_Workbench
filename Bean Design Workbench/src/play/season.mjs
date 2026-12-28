import { fuelRun } from "./design-season.mjs";
import { Match, library } from "./engine.mjs";
import history from "./pch.json" with { type: "json" };
const { min, max, round, floor } = Math;
export const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1);
const clamp = (v, l = 0, h = 1) => max(l, min(v, h));
const range = (n) => Array.from({ length: n }, (_, i) => i);
const sum = (a, fn) => a.reduce((v, t) => v + fn(t), 0);
function stream(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function shuffle(a, r) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const norms = (game) => history[game === "reef" ? 2025 : 2026];
export const bonuses = {
  reef: ["Auto", "Coral", "Barge"],
  rebuilt: ["Energized", "Supercharged", "Traversal"],
  heist: ["Opening", "Control", "Climb"],
  beforecore: ["Opening", "Seeds", "Barn"],
};
export function ranking(game, w, a, b) {
  const coop = a.processor >= 2 && b.processor >= 2;
  const tasks =
    game === "reef"
      ? [
          (a.allLeft ?? a.left === (a.enabled ?? 3)) && a.autoCoral > 0,
          a.levels.filter((v) => v >= 5).length >= (coop ? 3 : 4) ||
            !!a.coralAward,
          a.end >= 14 || !!a.bargeAward,
        ]
      : game === "rebuilt"
        ? [a.fuel >= (w === 6 ? 240 : 100), a.fuel >= 360, a.end >= 50]
        : game === "heist"
          ? [a.auto >= 22, a.score - a.end - (a.foul || 0) >= 100, a.end >= 70]
          : [
              a.auto >= 25,
              a.returned != null ? a.returned >= 5 : a.score - a.end >= 62,
              a.end >= 14 || !!a.barnAward,
            ];
  return {
    tasks,
    coop: game === "reef" && coop,
    rp:
      (a.score > b.score ? 3 : a.score === b.score ? 1 : 0) +
      tasks.filter(Boolean).length,
  };
}
// The season roster is independent of the CAD picker. Each numbered team
// carries its own measured component profile. A neutral mechanism stands in
// when a PCH robot has no native model in the library.
function districtRoster(c) {
  const history = norms(c.game),
    byNumber = new Map([[1833, []]]);
  for (const [i, h] of history.slice(0, 5).entries())
    for (const n of h.numbers) {
      if (!byNumber.has(n)) byNumber.set(n, []);
      byNumber.get(n).push(i + 1);
    }
  const bean = byNumber.get(1833),
    requested = [c.first, c.second];
  // A changed travel schedule swaps only conflicting visits. No imported
  // teams and no duplicate appearances in a single qualifier.
  for (const add of requested.filter((w) => !bean.includes(w))) {
    const drop = bean.find((w) => !requested.includes(w));
    const swap = [...byNumber.values()].find(
      (v) => v !== bean && v.includes(add) && !v.includes(drop),
    );
    swap[swap.indexOf(add)] = drop;
    swap.sort();
    bean[bean.indexOf(drop)] = add;
  }
  bean.sort();
  return [...byNumber].map(([num, weeks]) => {
    const own = history.map((e) => e.numbers.indexOf(num));
    const q = mean(
      own.flatMap((idx, i) =>
        idx < 0 || i === 5 ? [] : [(idx + 0.5) / history[i].sample.length],
      ),
    );
    const id =
      num === 1833
        ? c.design
        : c.game === "reef"
          ? q < 0.25
            ? "coral"
            : "flex"
          : q < 0.18
            ? "tower"
            : q < 0.53
              ? "shooter"
              : "runner";
    const m = library[id];
    const profile = history.map(({ sample }, i) => {
      const idx = own[i],
        u = idx < 0 ? q : (idx + 0.5) / sample.length;
      const [epa, auto, tele, end, rp, ...pieces] =
        sample[
          idx < 0 ? Math.min(sample.length - 1, floor(u * sample.length)) : idx
        ];
      const rank = (n, x) => mean(sample.map((row) => +(row[n] <= x)));
      const skill =
        num === 1833 ? c.skill : clamp(0.58 * u + 0.42 * rank(2, tele));
      const ability =
        num === 1833 ? c.skill : clamp(0.68 * rank(1, auto) + 0.32 * u);
      const p = {
        q: u,
        epa: max(0, epa),
        opening: clamp(auto, 0, max(0, epa)),
        end: max(0, end),
        rp,
        pieces,
        skill,
        auto: ability,
        level: min(3, floor(skill * 4)),
        role: num !== 1833 && skill < 0.16 ? "Flex" : "Cycle",
        recorded: idx >= 0,
      };
      if (num === 1833 && c.game === "rebuilt") {
        const random = stream(1833 + i);
        const runs = range(20).map(() =>
          fuelRun(m, skill, i + 1, random, 0.23),
        );
        p.epa = mean(runs.map((x) => x.points));
        p.opening = mean(runs.map((x) => x.auto));
        p.end = mean(runs.map((x) => x.end));
      }
      return p;
    });
    return {
      num,
      weeks,
      id,
      profile,
      name: num === 1833 ? "BEAN" : "Team " + num,
      model: m.name,
    };
  });
}
export function district(c) {
  if (c.game === "rebuilt" || c.game === "reef") {
    if (!(c.first >= 1 && c.first < c.second && c.second <= 5))
      throw Error("Choose two distinct qualifier weeks.");
    return districtRoster(c);
  }
  const r = stream(c.seed),
    models = Object.values(library).filter((m) => m.game === c.game);
  const pairs = shuffle(
    norms(c.game)[0].visits.map((p) => p.slice()),
    r,
  );
  if (!(c.first >= 1 && c.first < c.second && c.second <= 5))
    throw Error("Choose two distinct qualifier weeks.");
  let k = pairs.findIndex((p) => p.includes(c.first) && p.includes(c.second));
  // Keep the historical entry counts when BEAN selects a new pair of weeks.
  if (k < 0) {
    k = pairs.findIndex((p) => p.length === 2 && p.includes(c.first));
    const x = pairs[k].find((w) => w !== c.first);
    const b = pairs.find((p) => p.includes(c.second) && !p.includes(x));
    b[b.indexOf(c.second)] = x;
    b.sort();
    pairs[k] = [c.first, c.second];
  }
  [pairs[0], pairs[k]] = [pairs[k], pairs[0]];
  const teams = pairs.map((weeks, i) => {
    const percentile = i ? r() : c.skill;
    const growth = r() - 0.5;
    // Keep the driver and the design stable across visits. Draw each week
    // from a nearby percentile, retaining the historical component covariance.
    const options = models.filter((m) =>
      percentile < 0.32
        ? m.group.startsWith("Filler") || m.id.startsWith("kit")
        : !m.id.startsWith("kit"),
    );
    const id = i
      ? (options.length ? options : models)[
          floor(r() * (options.length || models.length))
        ].id
      : c.design;
    const m = library[id];
    const profile = norms(c.game).map(({ sample }, j) => {
      const q = clamp(
        percentile + (j - 2) * growth * 0.055 + (r() - 0.5) * 0.1,
      );
      const [epa, auto, tele, end, rp, ...pieces] =
        sample[round(q * (sample.length - 1))];
      const rank = (n) =>
        sample.filter((x) => x[n] <= sample[round(q * (sample.length - 1))][n])
          .length / sample.length;
      const skill = clamp(0.58 * q + 0.42 * rank(2)),
        ability = clamp(0.68 * rank(1) + 0.32 * q);
      const factor =
        c.game === "beforecore" ? 0.45 : c.game === "heist" ? 1.1 : 1;
      const value = max(0, epa * factor);
      return {
        q,
        epa: value,
        opening: clamp(auto * factor, 0, value),
        end: max(0, end),
        rp,
        pieces,
        skill,
        auto: ability,
        level: min(3, floor(skill * 4)),
        role: skill < 0.16 ? "Flex" : "Cycle",
      };
    });
    return {
      num: i || 1833,
      id,
      profile,
      weeks,
      name: i ? "Team " + i : "BEAN",
      model: m.name,
    };
  });
  return teams;
}
// Sample without replacement within the field that actually attended.
// Championship qualification is already a selection step. A district-wide
// percentile cannot be applied a second time to the DCMP-only population.
function stratify(c, teams, w, entrants) {
  const field = norms(c.game)[w - 1].sample;
  const sorted = entrants
    .map((n) => teams.get(n))
    .sort((a, b) => a.profile[w - 1].q - b.profile[w - 1].q);
  sorted.forEach((t, i) => {
    const p = t.profile[w - 1],
      q = (i + 0.5) / sorted.length;
    const [epa, auto, tele, end, rp, ...pieces] =
      field[Math.floor(q * field.length)];
    const rank = (n, x) => mean(field.map((v) => +(v[n] <= x)));
    const skill = clamp(0.58 * q + 0.42 * rank(2, tele)),
      ability = clamp(0.68 * rank(1, auto) + 0.32 * q);
    const factor =
      c.game === "beforecore" ? 0.45 : c.game === "heist" ? 1.1 : 1;
    const value = max(0, epa * factor);
    Object.assign(p, {
      epa: value,
      opening: clamp(auto * factor, 0, value),
      end: max(0, end),
      rp,
      pieces,
      skill,
      auto: ability,
      level: min(3, floor(skill * 4)),
      role: skill < 0.16 ? "Flex" : "Cycle",
    });
  });
}
export function schedule(list, count, seed) {
  // Fill from the least-used teams first. A partial final match can have
  // surrogates. They play but receive no additional ranking credit.
  const rng = stream(seed),
    out = [],
    seen = new Map(),
    red = new Map();
  const key = (a, b) => min(a, b) * 100000 + max(a, b);
  let prior = [],
    queue = [];
  for (let turn = 0; turn < count; turn++) {
    const available = shuffle(list, rng);
    if (queue.length) {
      const ordered = available.filter(
        (n) => !queue.includes(n) && !prior.includes(n),
      );
      for (const n of ordered.slice(0, 6 - queue.length)) {
        queue.push(n);
        available.splice(available.indexOf(n), 1);
      }
    }
    const carry = queue.length === 6 ? queue.slice() : [];
    queue.push(...available);
    for (; queue.length >= 6 || (turn === count - 1 && queue.length);) {
      const extra = max(0, 6 - queue.length);
      const required = carry.splice(0);
      let pick,
        cost = Infinity;
      for (let k = 0; k < 20; k++) {
        const order = required.length
          ? shuffle(required, rng)
          : extra
            ? shuffle(
                queue.concat(
                  shuffle(
                    list.filter((n) => !queue.includes(n) && n !== 1833),
                    rng,
                  ).slice(0, extra),
                ),
                rng,
              )
            : shuffle(queue, rng).slice(0, 6);
        let d = order.filter((t) => prior.includes(t)).length * 16;
        for (let i = 0; i < 6; i++) {
          const a = order[i];
          d += (red.get(a) || 0) * (i < 3 ? 1 : -1) * 0.2;
          for (let j = i + 1; j < 6; j++)
            d +=
              (floor(i / 3) === floor(j / 3) ? 4 : 1) *
              (seen.get(key(a, order[j])) || 0);
        }
        if (d < cost) {
          cost = d;
          pick = order;
        }
      }
      out.push(pick);
      prior = pick;
      pick.forEach((a, j) => {
        const index = queue.indexOf(a);
        if (index >= 0) queue.splice(index, 1);
        red.set(a, (red.get(a) || 0) + (j < 3 ? 1 : -1));
        for (let h = j + 1; h < 6; h++) {
          const z = key(a, pick[h]);
          seen.set(
            z,
            (seen.get(z) || 0) + (floor(j / 3) === floor(h / 3) ? 4 : 1),
          );
        }
      });
    }
  }
  return out;
}
export function spec(c, teams, w, label, nums) {
  let seed = Array.from(w + "-" + label).reduce(
    (a, ch) => (Math.imul(31, a) + ch.charCodeAt(0)) >>> 0,
    c.seed,
  );
  seed = Math.imul(seed ^ (seed >>> 16), 0x7feb352d);
  seed = Math.imul(seed ^ (seed >>> 15), 0x846ca68b);
  seed = (seed ^ (seed >>> 16)) >>> 0;
  const r = stream(seed);
  const slots = nums.map((n) => {
    const t = teams.get(n),
      p = t.profile[w - 1];
    // Select a route before the match, without scripting its success.
    if (c.game === "rebuilt" && n === 1833)
      return {
        id: t.id,
        level: p.level,
        role: "Cycle",
        number: n,
        driver: {
          design: true,
          skill: p.skill,
          auto: p.auto,
          commitClimb: !!library[t.id].climb && r() < p.skill * 0.78,
        },
      };
    const open = p.opening;
    const routine =
      c.game === "reef"
        ? open < 3
          ? r() < open / 3
            ? "leave"
            : "hold"
          : open < 9
            ? r() < (open - 3) / 6
              ? "preload"
              : "leave"
            : r() < (open - 9) / 6
              ? "cycle"
              : "preload"
        : null;
    return {
      id: t.id,
      level: p.level,
      role: p.role,
      driver: {
        routine,
        auto: p.auto,
        skill: p.skill,
        autoPoints: p.opening,
        telePoints: Math.max(0, p.epa - p.opening - p.end),
        endRate: p.end,
        commitClimb: r() < clamp(p.end / (c.game === "reef" ? 8 : 18), 0, 0.97),
        levels: p.pieces.slice(0, 4),
      },
      number: n,
    };
  });
  const styles = [0, 3].map((i) => {
    const a = mean(slots.slice(i, i + 3).map((x) => x.driver.auto));
    return r() < a * 0.78 ? 0 : r() < 0.58 ? 1 : 2;
  });
  const selection = c.game === "beforecore" ? styles[0] : styles;
  return {
    game: c.game,
    w,
    label,
    seed,
    selection,
    slots,
    nums,
    key: [
      slots.some((s) => s.id === "dumper") ? "f3-52-bulk" : "referee1",
      c.skill,
      seed,
      ...nums,
      ...slots.map((x) => x.id),
    ].join("-"),
  };
}
function blank() {
  return {
    auto: 0,
    left: 0,
    autoCoral: 0,
    end: 0,
    processor: 0,
    fuel: 0,
    levels: [0, 0, 0, 0],
    score: 0,
    pts: [],
  };
}
export function physical(f) {
  const m = new Match(f.game, f.slots, f.seed, [], f.selection);
  try {
    if (m.auton.errors.length || m.auton.holds.length)
      throw Error("Invalid autonomous route in " + f.label);
    while (!m.done && m.ticks < 11000) m.step();
    if (!m.done) throw Error("Match did not finish");
    return [0, 1].map((i) => {
      const a = blank(),
        team = m.bots.filter((b) => b.team === i);
      a.score = m.total(i);
      a.foul = m.foulPoints?.[i] || 0;
      a.pts = team.map((b) => b.earned);
      const penalties = m.penalties.filter((p) => p.credit === i);
      a.auto = m.auto[i] - sum(penalties, (p) => (p.auto ? p.points : 0));
      a.bargeAward =
        f.game === "reef" &&
        penalties.some((p) => p.rule === "G418" || p.rule === "G428");
      a.coralAward =
        f.game === "reef" && penalties.some((p) => p.rule === "G410");
      a.barnAward =
        f.game === "beforecore" &&
        penalties.some((p) => p.rule === "G416" || p.rule === "G424");
      if (f.game === "beforecore") a.returned = m.returns[i];
      a.end = m.protectedPoints?.[i] || 0;
      for (const b of team) {
        a.left += +!!b.leftLine;
        a.autoCoral += +!!b.autoCoral;
        a.end += b.end || 0;
        a.processor += b.processed || 0;
        a.fuel += b.fuelPoints || 0;
      }
      if (f.game === "rebuilt") a.fuel = m.goals[i].scored;
      for (const p of m.placed || []) if (p.b.team === i) a.levels[p.set - 1]++;
      return a;
    });
  } finally {
    m.dispose();
  }
}
// Sample correlated match components among similarly strong alliances at
// this event. Keep qualifications separate from higher-output playoff play.
// A design changes the rate of actual scoring actions, never the RP directly.
function empirical(f, teams) {
  const event = norms(f.game)[f.w - 1],
    reef = f.game === "reef";
  const pool = (f.label[0] === "Q" ? event.quals : event.elim).filter(
    (x) => x[4] != null && (reef || !x.at(-1)),
  );
  // Keep both processors correlated. Teams often coordinate to earn
  // Coopertition, especially at the district championship.
  let partnerProcessor;
  return [0, 3].map((start) => {
    const rand = stream(f.seed ^ (start ? 0x79c90a4d : 0x147af3c9)),
      a = blank();
    const numbers = f.nums.slice(start, start + 3);
    const design = reef ? -1 : numbers.indexOf(1833);
    const robots = numbers.map((n) => {
      const t = teams.get(n),
        p = t.profile[f.w - 1],
        m = library[t.id];
      // The field already contains the historical mix of mechanisms.
      if (!reef)
        return {
          prior: n === 1833 ? 0 : p.epa,
          weight: n === 1833 ? 0 : p.epa,
        };
      const rate = reef
        ? m.extra === "L1"
          ? 0.42
          : m.teamModel?.rate / 2.4 || 1
        : Math.sqrt(((m.rate / 13) * m.cap) / 42);
      const factor =
        n !== 1833
          ? 1
          : clamp(0.35 + (0.25 * m.speed) / 4.7 + 0.4 * rate, 0.55, 1.32);
      return { weight: p.epa * factor, prior: p.epa };
    });
    // With two partners, sample a three-robot equivalent and remove the
    // extra share before adding the independent design cycle simulation.
    const share = design < 0 ? 1 : 2 / 3;
    const strength = sum(robots, (t) => t.prior) / share,
      adjusted = sum(robots, (t) => t.weight) / share;
    const coordinated =
      reef && start === 3
        ? pool.filter((o) => o[11] >= 2 === partnerProcessor)
        : [];
    const closest = (coordinated.length >= 6 ? coordinated : pool)
      .slice()
      .sort((a, b) => Math.abs(a[0] - strength) - Math.abs(b[0] - strength));
    const k = f.label[0] === "Q" ? 8 : 5;
    const draw = closest[floor(rand() * min(k, closest.length))];
    const [rating, score, auto, end, foul, mask, , ...parts] = draw;
    if (reef && !start)
      partnerProcessor = pool[pool.indexOf(draw) ^ 1]?.[11] >= 2;
    // Center on the selected observation, retaining zero-output breakdowns,
    // defensive matches and high-scoring outliers in the local distribution.
    const delta = 0.62 * (strength - rating) + adjusted - strength;
    a.foul = pool[floor(rand() * pool.length)][4];
    a.end = end;
    a.auto = auto;
    if (reef) {
      a.levels = parts.slice(0, 4);
      a.processor = parts[4];
      a.autoCoral = +(parts[5] > 0);
      a.left = clamp(round((auto - parts[5]) / 3), 0, 3);
      // An absent or disabled station can still satisfy all-enabled leave.
      a.bargeAward = !!(mask & 4) && end < 14;
      if (a.bargeAward) a.foul = foul;
      a.allLeft = !!(mask & 1);
      let points = score - foul;
      const steps = round(Math.abs(delta) / 4);
      for (let j = 0; j < steps; j++) {
        const dir = Math.sign(delta);
        const options = [0, 1, 2, 3].filter((i) =>
          dir > 0
            ? i === 0 || a.levels[i] < 12
            : a.levels[i] > 0 &&
              points - i - 2 >= a.auto + a.end + 6 * a.processor + parts[6],
        );
        if (!options.length) break;
        const level = options[floor(rand() * options.length)];
        a.levels[level] += dir;
        points += dir * (level + 2);
      }
      a.score = points + a.foul;
    } else {
      const autoTower = parts[0],
        active = score - foul - end;
      a.end = share === 1 ? end : round((end / 10) * share) * 10;
      a.fuel = max(0, round((active + delta) * share));
      a.auto =
        min(a.end, autoTower) +
        clamp(round(((auto - autoTower) * a.fuel) / max(1, active)), 0, a.fuel);
      a.score = a.fuel + a.end + a.foul;
    }
    // Attribute only earned points, using a shared denominator so there is
    // no rounding leak and the opponent's penalties never inflate team EPA.
    const weights = robots.map((t, i) =>
      i === design ? 0 : (t.weight + 0.15) * (0.7 + 0.6 * rand()),
    );
    let unassigned = a.score - a.foul;
    for (let j = 0; j < 3; j++) {
      const pts = round(
        (unassigned * weights[j]) /
          max(
            0.001,
            sum(weights.slice(j), (x) => x),
          ),
      );
      a.pts.push(pts);
      unassigned -= pts;
    }
    if (design >= 0) {
      const slot = f.slots[start + design];
      const pressure = mean(
        f.slots.slice(3 - start, 6 - start).map((s) => s.driver.skill ** 2),
      );
      const run = fuelRun(
        library[slot.id],
        slot.driver.skill,
        f.w,
        stream(f.seed ^ 0x51eafc),
        pressure,
      );
      a.design = run;
      a.pts[design] = run.points;
      a.score += run.points;
      a.auto += run.auto;
      a.fuel += run.fuel;
      a.end += run.end;
    }
    return a;
  });
}
function project(f, teams) {
  if (f.game === "rebuilt" || f.game === "reef") return empirical(f, teams);
  // Statistical preview only. The full runner always measures actual field scores.
  const rand = stream(f.seed),
    noise = () => rand() + rand() + rand() - 1.5;
  return [0, 3].map((i) => {
    const a = blank();
    for (const num of f.nums.slice(i, i + 3)) {
      const t = teams.get(num),
        m = library[t.id],
        p = t.profile[f.w - 1];
      const factor = clamp(
        0.42 + (0.29 * m.speed) / 4.7 + (0.29 * m.rate) / 3,
        0.45,
        1.24,
      );
      const perf = clamp(1 + 0.41 * noise(), 0.12, 1.62);
      const auto = round(
        p.opening * factor * clamp(1 + 0.45 * noise(), 0, 1.6),
      );
      const end =
        rand() < 0.14 + 0.78 * p.skill
          ? { heist: [5, 20, 35, 50], beforecore: [2, 10] }[f.game][m.climb] ||
            0
          : 0;
      const pts = max(auto, round(max(0, p.epa - p.end) * factor * perf));
      a.auto += auto;
      a.end += end;
      a.score += pts + end;
      a.pts.push(pts + end);
    }
    return a;
  });
}
export function season(c, cache = {}, upto = 6) {
  const teams = district(c),
    map = new Map(teams.map((t) => [t.num, t])),
    events = [];
  teams.forEach((t) => {
    t.dp = 0;
    t.played = [];
  });
  for (let w = 1; w <= upto; w++) {
    const entrants = (
      w === 6
        ? [...teams]
            .sort((a, b) => b.dp - a.dp || a.num - b.num)
            .slice(0, norms(c.game)[5].sample.length)
        : teams.filter((t) => t.weeks.includes(w))
    ).map((t) => t.num);
    if (c.game !== "rebuilt" && c.game !== "reef")
      stratify(c, map, w, entrants);
    const table = new Map(
      entrants.map((n) => [
        n,
        {
          n,
          won: 0,
          lost: 0,
          tied: 0,
          rp: 0,
          coop: 0,
          auto: 0,
          end: 0,
          score: 0,
          pts: [],
          bonus: [0, 0, 0],
        },
      ]),
    );
    const matches = [],
      alliances = [];
    function play(label, nums, pair) {
      const f = spec(c, map, w, label, nums);
      const measured = cache[f.key],
        result = measured || project(f, map);
      const sides = result.map((a, i) => ({
        ...a,
        ...ranking(c.game, w, a, result[1 - i]),
      }));
      const win =
        sides[0].score === sides[1].score
          ? -1
          : +(sides[1].score > sides[0].score);
      const surrogates = [];
      matches.push({ ...f, sides, win, pair, surrogates, physics: !!measured });
      if (!pair)
        nums.forEach((n, i) => {
          const row = table.get(n),
            side = floor(i / 3),
            a = sides[side];
          if (row.pts.length === 2 && substitutes.delete(n)) {
            surrogates.push(n);
            return;
          }
          row[win < 0 ? "tied" : win === side ? "won" : "lost"]++;
          row.rp += a.rp;
          row.auto += a.auto;
          row.end += a.end;
          row.score += a.score - (a.foul || 0);
          row.coop += +a.coop;
          row.pts.push(a.pts[i % 3]);
          a.tasks.forEach((x, k) => (row.bonus[k] += +x));
        });
      if (win >= 0) return win;
      for (const key of ["auto", "end"])
        if (sides[0][key] !== sides[1][key])
          return +(sides[1][key] > sides[0][key]);
      return f.seed % 2;
    }
    const draws = schedule(entrants, c.rounds, c.seed + w);
    const substitutes = new Set(
      entrants.filter(
        (n) => draws.filter((nums) => nums.includes(n)).length > c.rounds,
      ),
    );
    draws.forEach((nums, j) => play("Q" + (j + 1), nums));
    const ranks = [...table.values()].sort(
      (a, b) =>
        b.rp - a.rp ||
        b.coop - a.coop ||
        b.score - a.score ||
        b.auto - a.auto ||
        b.end - a.end ||
        a.n - b.n,
    );
    ranks.forEach((row, k) => {
      const t = map.get(row.n);
      row.rank = k + 1;
      row.avg = row.rp / c.rounds;
      row.epa = mean(row.pts);
      row.pick =
        0.66 * row.epa +
        0.24 * t.profile[w - 1].epa +
        (0.1 * row.auto) / c.rounds;
    });
    // Highest available captain chooses an uncommitted partner. The second
    // pass reverses the order. A picked seed yields its captaincy.
    const pool = ranks.slice();
    function draft(i) {
      const best = pool.slice().sort((a, b) => b.pick - a.pick)[0];
      alliances[i].push(pool.splice(pool.indexOf(best), 1)[0].n);
    }
    for (let i = 0; i < 8; i++) {
      alliances.push([pool.shift().n]);
      draft(i);
    }
    for (let i = 7; i >= 0; i--) draft(i);
    const wins = Array(8).fill(0);
    let game = 0;
    function duel(x, y, final = 0) {
      const win = play(
        final ? "F" + final : "P" + ++game,
        [...alliances[x], ...alliances[y]],
        [x + 1, y + 1],
      );
      const a = win ? y : x;
      wins[a]++;
      return [a, win ? x : y];
    }
    const [a, e] = duel(0, 7),
      [b, g] = duel(3, 4),
      [d, h] = duel(1, 6),
      [j, k] = duel(2, 5);
    const [l] = duel(e, g),
      [n] = duel(h, k),
      [o, p] = duel(a, b),
      [q, r] = duel(d, j);
    const [s] = duel(l, r),
      [u] = duel(n, p),
      [v, y] = duel(o, q),
      [z] = duel(s, u),
      [other] = duel(z, y);
    let champion,
      finalWins = 0;
    for (let i = 1; i <= 3; i++) {
      const [winner] = duel(v, other, i);
      if (winner === v) finalWins++;
      if (finalWins === 2 || i - finalWins === 2) {
        champion = winner;
        break;
      }
    }
    for (const row of ranks) {
      const t = map.get(row.n),
        idx = alliances.findIndex((a) => a.includes(row.n));
      row.alliance = idx + 1;
      row.dp =
        (round(22 - (18 * (row.rank - 1)) / (ranks.length - 1)) +
          (idx < 0 ? 0 : 16 - idx + min(30, 5 * wins[idx]))) *
        (w === 6 ? 3 : 1);
      t.dp += row.dp;
      t.played.push({ ...row, w });
    }
    events.push({
      w,
      entrants,
      matches,
      ranks,
      alliances,
      champion: champion + 1,
    });
  }
  return { teams, events };
}
