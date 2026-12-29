// The ghost player. It learns spots, pace and handling times from a driver's
// films, searches for a better plan on a fast match model, then uses the same
// choices in three places: beside the driver one action at a time, in the
// driver's seat under full physics, and in the review of each recorded cycle.
import { best, clamp } from "./math.mjs";
import {
  activeAt,
  at,
  cycles,
  flipY,
  frameTime,
  heaps,
  inZone,
  mean,
  median,
  piles,
  pilesEvery,
  stats,
  teleop,
  unpack,
} from "./film.mjs";
import { fields, games } from "./fields/index.mjs";
import { landing, sweep } from "./fields/rebuilt.mjs";
const { max, min, exp, round, sqrt } = Math;
// Called millions of times in a search, where Math.hypot is several times slower.
const dist = (a, b) => sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
const reach = 0.95; // bumper to bumper, centre distance in metres
// AI markers let go after a pin. The same limits as defense.mjs.
const pinned = 1.65,
  released = 4.2;

// Everything below works in the robot's own frame, with its wall at +x.
const local = (rec, n, i) => {
  const p = at(rec, n, i),
    s = rec.robots[i].s;
  return { ...p, x: p.x * s, y: p.y * flipY(rec.game, s) };
};
// Pieces can lose value during a match, such as when the best REEF branches fill
// up. Track that in fifths of teleop, as a multiple of the average piece.
// shortcut: goes by the clock, use open slots once a ghost is much faster.
const fifth = (game, t) => {
  const { auto, time } = games[game];
  return clamp(Math.floor((5 * (t - auto)) / (time - auto)), 0, 4);
};
const worth = (M, t) => M.stage[fifth(M.game, t)];
// Group places within 1.1 m. Other robots show where a spot is, and only the
// driver's own visits say how well it goes. A place that handled few pieces next
// to the busiest one is a dropped piece picked up again, not a plan.
function spots(points, others, value, share) {
  const sum = (a, k) => a.reduce((s, p) => s + p[k], 0),
    // Two typical visits, added to every spot. One lucky visit is weak evidence.
    typical = (2 * sum(points, "pieces")) / points.length,
    pause = (2 * sum(points, "secs")) / points.length,
    list = [];
  for (const p of [...points, ...others]) {
    let c = best(list, (q) => (dist(p, q) < 1.1 ? dist(p, q) : Infinity));
    if (!c)
      list.push((c = { x: p.x, y: p.y, seen: 0, n: 0, got: 0, secs: 0, pts: 0 }));
    c.seen += p.pieces;
    c.x += ((p.x - c.x) * p.pieces) / c.seen;
    c.y += ((p.y - c.y) * p.pieces) / c.seen;
    if (p.secs == null) continue;
    // Totals, because averaging the rate of short bursts flatters a spot.
    c.n++;
    c.got += p.pieces;
    c.secs += p.secs;
    c.pts += p.value * p.pieces;
  }
  const top = max(...list.map((c) => c.seen));
  return list
    .sort((a, b) => b.seen - a.seen)
    .filter((c) => c.seen >= share * top)
    .slice(0, 8)
    .map((c) => ({
      x: c.x,
      y: c.y,
      n: c.n,
      rate: (c.got + typical) / (c.secs + pause),
      value: (c.pts + typical * value) / (c.got + typical),
    }));
}
// tracks is a list of { rec, i }, one robot in one film.
export function learn(tracks) {
  const { game } = tracks[0].rec,
    robot = tracks[0].rec.robots[tracks[0].i],
    legs = [],
    fast = [],
    slow = [];
  // Where a cycle collected and scored. A sweep can cross the field, so use
  // the place where half of its pieces were aboard.
  const places = (rec, i, c) => {
    let n = c.pick;
    for (let got = 0; n < c.leave; n++) {
      got += max(0, at(rec, n, i).load - at(rec, n - 1, i).load);
      if (got * 2 >= c.in) break;
    }
    return {
      collect: { ...local(rec, n, i), pieces: max(1, c.in) },
      score: { ...local(rec, c.shot, i), pieces: c.out },
    };
  };
  for (const { rec, i } of tracks) {
    for (let n = teleop(rec) + 1; n < rec.frames.length; n++) {
      const p = local(rec, n, i),
        v = dist(p, local(rec, n - 1, i)) / frameTime;
      if (p.up) break;
      if (p.hit) slow.push(v);
      else if (v > 0.5) fast.push(v);
    }
    // A load passed to the own zone says nothing about a scoring cycle.
    for (const c of cycles(rec, i)) {
      if (c.passed) continue;
      const [start, pick, leave, shot] = [c.start, c.pick, c.leave, c.shot].map(
        (n) => local(rec, n, i),
      );
      legs.push({
        ...c,
        stage: fifth(game, rec.frames[c.shot][0]),
        toPick: dist(start, pick),
        toShot: dist(leave, shot),
        ...places(rec, i, c),
      });
    }
  }
  if (!legs.length)
    throw Error("No completed scoring cycles in these matches yet.");
  fast.sort((a, b) => a - b);
  const pace = fast[Math.floor(fast.length * 0.7)] || robot.speed * 0.6;
  const clean = legs.filter((c) => c.contact < 0.6),
    use = clean.length ? clean : legs,
    shot = (c, v) => ({
      ...c.score,
      secs: (c.done - c.shot + 1) * frameTime,
      value: v,
    });
  const value =
    legs.reduce((s, c) => s + c.pts, 0) /
    max(1, legs.reduce((s, c) => s + c.out - c.dead, 0));
  // Four average pieces stand in for a stage with little evidence.
  const stage = [0, 1, 2, 3, 4].map((k) => {
    const now = legs.filter((c) => c.stage === k),
      n = now.reduce((s, c) => s + c.out - c.dead, 0);
    return value
      ? (now.reduce((s, c) => s + c.pts, 0) + 4 * value) / ((n + 4) * value)
      : 1;
  });
  // The same robot's climbs count as evidence whoever drove it.
  const climbs = [],
    supply = [],
    shots = [];
  for (const rec of new Set(tracks.map((t) => t.rec)))
    rec.robots.forEach((r, i) => {
      if (r.type === robot.type && !tracks.some((t) => t.rec === rec && t.i === i))
        for (const c of cycles(rec, i)) {
          if (c.passed) continue;
          const p = places(rec, i, c);
          supply.push(p.collect);
          if (r.id === robot.id) shots.push(p.score);
        }
      if (r.id !== robot.id || !r.end || !r.dock) return;
      const up = rec.frames.findIndex((_, n) => at(rec, n, i).up),
        hung = rec.frames.findIndex((_, n) => at(rec, n, i).hung);
      if (up >= 0 && hung > up)
        climbs.push({ pts: r.end, secs: (hung - up) * frameTime });
    });
  const own = tracks.map(({ rec, i }) => stats(rec, i)),
    // Seconds spent sweeping or shooting, for each piece.
    per = (list, n, from, to) =>
      list.reduce((s, c) => s + c[n], 0) /
      (list.reduce((s, c) => s + c[to] - c[from] + 1, 0) * frameTime),
    full = legs.filter((c) => c.in >= robot.cap * 0.3);
  return {
    game,
    robot: robot.id,
    cap: robot.cap,
    pace,
    drag: slow.length ? clamp(mean(slow) / pace, 0.15, 0.8) : 0.35,
    collectWait: max(
      0,
      median(use.map((c) => (c.pick - c.start) * frameTime - c.toPick / pace)),
    ),
    scoreWait: max(
      0,
      median(use.map((c) => (c.shot - c.leave) * frameTime - c.toShot / pace)),
    ),
    cycle: mean(legs.map((c) => c.seconds)),
    sweep: full.length ? max(1, per(full, "in", "pick", "leave")) : 3,
    out: max(1, per(legs, "out", "shot", "done")),
    value,
    stage,
    collect: spots(
      legs.map((c) => ({
        ...c.collect,
        secs: (c.leave - c.pick + 1) * frameTime,
        value: 0,
      })),
      supply,
      0,
      0.25,
    ),
    score: spots(
      legs
        .filter((c) => !c.dead)
        .map((c) => shot(c, c.pts / c.out / (stage[c.stage] || 1)))
        .concat(
          legs.every((c) => c.dead)
            ? legs.map((c) => shot(c, value))
            : [],
        ),
      shots,
      value,
      0.1,
    ),
    climb: climbs.length
      ? { pts: median(climbs.map((c) => c.pts)), secs: median(climbs.map((c) => c.secs)) }
      : null,
    // What the driver does now. The search starts here.
    habit: {
      fill: clamp(mean(own.map((s) => s.fill)), 0.05, 1),
      pressed: clamp(mean(own.map((s) => s.fill)), 0.05, 1),
      avoid: 0,
      share: 0,
      climb: median(own.filter((s) => s.climbAt).map((s) => s.climbAt)),
      ferry: +(mean(own.map((s) => s.passed)) > robot.cap / 2),
      guard: 0,
    },
    scale: 1,
  };
}

// What the ghost can see at one moment, from a film or from a live match.
function seen(game, seat, s, robots, base) {
  const fy = flipY(game, s),
    team = +(seat > 2);
  return {
    ...base,
    others: robots
      .map((b, i) => ({
        i,
        x: b.x * s,
        y: b.y * fy,
        foe: +(i > 2) !== team,
        marks: b.marks === seat,
        guards: b.marks != null && b.marks >= 0,
        speed: b.speed,
        load: b.load,
        cap: b.cap,
        aim: b.aim && placed(game, s, b.aim),
      }))
      .filter((b) => b.i !== seat),
  };
}
// Waiting under a hub outlet and catching its returns is a foul (G408).
const outlet = (p) =>
  Math.abs(p.x) > 1.7 && Math.abs(p.x) < 3.5 && Math.abs(p.y) < 1;
// The piles worth a trip, in the robot's own frame. A square counts half of its
// neighbours, because a robot sweeps through several.
function rich(list, game, s) {
  const all = list
    .filter((p) => !outlet(p))
    .map((p) => ({
      ...placed(game, s, p),
      n: list.reduce(
        (n, q) => n + (q === p ? 1 : dist(p, q) < 1.5 ? 0.5 : 0) * q.n,
        0,
      ),
    }));
  all.sort((a, b) => b.n - a.n);
  // The own zone matters even when midfield holds far more.
  const home = all.filter((p) => p.x > 3.6 && p.x < 7.4);
  return [...new Set([...all.filter((p) => p.x > -3.6 && p.x < 3).slice(0, 12), ...home.slice(0, 5)])];
}
const placed = (game, s, p) => p && { x: p.x * s, y: p.y * flipY(game, s) };
const around = (game, s, list) =>
  list.map((o) => ({ ...placed(game, s, o), r: o.r }));
const worlds = new WeakMap();
function replay(rec, seat, mark = "film") {
  let saved = worlds.get(rec);
  if (!saved) worlds.set(rec, (saved = {}));
  const key = seat + mark;
  if (saved[key]) return saved[key];
  if (mark !== "film") {
    // The opponent nearest at the start of teleop marks the whole match.
    const base = replay(rec, seat),
      from = min(teleop(rec), base.length - 1),
      me = local(rec, from, seat),
      foe =
        mark === "full" &&
        best(base[from].others, (o) => (o.foe ? dist(o, me) : Infinity)).i;
    return (saved[key] = base.map((w) => ({
      ...w,
      others: w.others.map((o) => ({ ...o, marks: o.i === foe })),
    })));
  }
  const { game, first } = rec,
    s = rec.robots[seat].s,
    team = +(seat > 2),
    base = {
      dock: placed(game, s, rec.robots[seat].dock),
      obstacles: around(game, s, rec.obstacles),
      active: (t) => activeAt(game, first, team, t),
    },
    loose = rec.piles?.map((row) => rich(heaps(unpack(row)), game, s));
  return (saved[key] = rec.frames.map((f, n) =>
    seen(
      game,
      seat,
      s,
      rec.robots.map((r, i) => ({ ...at(rec, n, i), speed: r.speed, cap: r.cap })),
      {
        ...base,
        piles: loose?.[min(loose.length - 1, Math.floor(n / pilesEvery))],
        t: f[0],
        left: max(0, games[game].time - f[0]),
      },
    ),
  ));
}
// All six robots plan from one count, taken once a tick.
const counted = new WeakMap();
function looseNow(m) {
  let c = counted.get(m);
  if (c?.tick !== m.ticks)
    counted.set(m, (c = { tick: m.ticks, list: heaps(piles(m.pieces)) }));
  return c.list;
}
export function live(m, seat) {
  const b = m.bots[seat];
  return seen(
    m.key,
    seat,
    b.s,
    m.bots.map((w) => ({
      x: w.x,
      y: w.y,
      marks: w.guard,
      speed: w.m.speed,
      load: w.load,
      cap: w.m.cap,
      aim: w.seek,
    })),
    {
      piles: m.field.tactics && rich(looseNow(m), m.key, b.s),
      dock: placed(m.key, b.s, b.dock),
      obstacles: around(m.key, b.s, m.obstacles || []),
      active: (t) => activeAt(m.key, m.first, b.team, t),
      t: m.t,
      left: m.left,
    },
  );
}

const travel = (g, p, M) => dist(g, p) / M.pace;
// 0 to 1. How much a marker can reach the straight line to this spot.
function risk(g, p, w) {
  const dx = p.x - g.x,
    dy = p.y - g.y,
    len = dx * dx + dy * dy || 1;
  let worst = 0;
  for (const o of w.others) {
    // Skip the arithmetic for robots that cannot matter.
    if (!o.foe || (!o.marks && worst > 0.25)) continue;
    const q = g.chase?.[o.i] || o,
      u = clamp(((q.x - g.x) * dx + (q.y - g.y) * dy) / len),
      d = sqrt((g.x + u * dx - q.x) ** 2 + (g.y + u * dy - q.y) ** 2);
    worst = max(worst, (o.marks ? 1 : 0.25) * exp((-d * d) / 2.9));
  }
  return worst;
}
const crowd = (p, w) =>
  +w.others.some(
    (o) => !o.foe && (dist(o, p) < 1.3 || (o.aim && dist(o.aim, p) < 1.3)),
  );
export const price = (g, p, w, M, plan) =>
  travel(g, p, M) +
  (plan.avoid && plan.avoid * risk(g, p, w)) +
  (plan.share && plan.share * crowd(p, w)) +
  // A spot that misses more has to earn the trip.
  (M.value ? clamp((M.value - p.value) / M.value) * M.cycle * 0.5 : 0);
// How full to leave. A marked robot has its own number.
const fillOf = (w, plan) =>
  w.others.some((o) => o.marks) ? plan.pressed : plan.fill;
// Seconds until the hub turns on, or 0 while it is on.
function opens(w) {
  if (w.opens == null) {
    w.opens = 0;
    while (w.opens < w.left && !w.active(w.t + w.opens)) w.opens += 0.5;
  }
  return w.opens;
}
// Seconds to sweep up a number of pieces here. A thin pile fills slowly, and
// what it lacks has to come from the next one.
function gather(p, need, M) {
  const got = min(need, p.n);
  return (got * (1 + 6 / p.n) + (need - got) * 2) / M.sweep;
}
const wanted = (g, w, M, plan) => max(1, fillOf(w, plan) * M.cap - g.load);
function collectPrice(g, p, w, M, plan) {
  const trip = price(g, { ...p, value: M.value }, w, M, plan);
  if (p.n == null) return trip + min(12, (fillOf(w, plan) * M.cap) / p.rate);
  return (
    trip +
    gather(p, wanted(g, w, M, plan), M) +
    // A pile near the hub saves the way back, unless the load gets passed.
    (plan.ferry && opens(w) > 8 ? 0 : min(...M.score.map((q) => travel(p, q, M))))
  );
}
// Learned spots, or the piles that are really there. What the ghost passed to
// its zone is not in a film, so it keeps its own count.
const supplies = (g, w, M) =>
  !w.piles
    ? M.collect
    : g.bank > 3
      ? [...w.piles, { ...g.drop, n: g.bank, bank: true }]
      : w.piles;
// Where to pass from: here, if this is midfield.
const passFrom = (g) => ({ x: clamp(g.x, -1.6, 2.3), y: clamp(g.y, -3.2, 3.2) });
// Stand between the most dangerous opponent and where it is going.
function block(g, w) {
  const o = best(
    w.others.filter((o) => o.foe && o.x > -4),
    (o) => dist(g, o) - (3 * o.load) / o.cap,
  );
  if (!o) return null;
  const to =
      o.load > o.cap * 0.3 ? { x: -5.7, y: o.y * 0.7 } : w.piles?.[0] || { x: 0, y: 0 },
    d = dist(o, to) || 1;
  return {
    x: o.x + (to.x - o.x) / d,
    y: o.y + (to.y - o.y) / d,
    foe: o.i,
  };
}
// Time to stop collecting and go score.
function ready(g, w, M, plan) {
  if (g.load < 1) return false;
  const p = best(M.score, (p) => price(g, p, w, M, plan)),
    trip = travel(g, p, M) + M.scoreWait,
    arrive = w.t + trip,
    on = w.active(arrive),
    left = w.left - (M.climb ? plan.climb : 0);
  if (left < trip + g.load / p.rate + M.collectWait + 2) return true;
  if (!on) return g.load >= M.cap * 0.98;
  if (
    g.load >= max(1, fillOf(w, plan) * M.cap) - 0.01 ||
    (g.load >= M.cap * 0.25 && !w.active(arrive + 4))
  )
    return true;
  if (!w.piles) return false;
  if (!w.piles.length) return true;
  if (g.load < M.cap * 0.3) return false;
  // Go once the rest would come in slower than this load can be scored.
  const need = wanted(g, w, M, plan),
    more = min(...supplies(g, w, M).map((q) => travel(g, q, M) + gather(q, need, M)));
  return need / more < g.load / (trip + g.load / p.rate + 3);
}
// With the hub off there is time to fill up, pass that load to the own zone and
// fill up again. A robot that may defend does so once it has a load aboard.
function spare(g, w, M, plan) {
  const off = w.piles && !w.active(w.t) ? opens(w) : 0;
  if (!off || !(plan.ferry || plan.guard)) return null;
  if (g.goal?.kind === "ferry" && g.load >= 1) return "ferry";
  const back = travel(g, M.score[0], M) + M.scoreWait,
    // One defender is enough, and the smallest hopper has the least to lose.
    mine =
      plan.flex || !w.others.some((o) => !o.foe && (o.guards || o.cap < M.cap));
  if (plan.guard && mine && g.load >= M.cap * plan.guard && off > back + 2 && block(g, w))
    return "guard";
  const again =
    1.5 +
    g.load / M.out +
    min(...w.piles.map((p) => travel(g, p, M) + gather(p, M.cap * 0.8, M)));
  return plan.ferry && g.load >= M.cap * 0.6 && g.x < 3.4 && off > again
    ? "ferry"
    : null;
}
// only limits the choice to one kind of action, the one the driver is doing.
export function choose(g, w, M, plan, only) {
  if (
    M.climb &&
    w.dock &&
    plan.climb > 0 &&
    w.left <= plan.climb + travel(g, w.dock, M)
  )
    return { kind: "climb", spot: w.dock, cost: 0 };
  // Once shooting starts, finish the load before leaving.
  const unloading = g.goal?.kind === "score" && g.load >= 1 && w.active(w.t),
    kind =
      only ||
      spare(g, w, M, plan) ||
      (unloading || ready(g, w, M, plan) ? "score" : "collect");
  if (kind === "ferry") return { kind, spot: passFrom(g), cost: 0 };
  if (kind === "guard") return { kind, spot: block(g, w) || passFrom(g), cost: 0 };
  const cost = kind === "score" ? price : collectPrice,
    spot = best(kind === "score" ? M.score : supplies(g, w, M), (p) =>
      cost(g, p, w, M, plan),
    );
  // Nothing left on the floor. Stay near midfield, where hubs return pieces.
  if (!spot) return { kind, spot: passFrom(g), cost: 0 };
  return { kind, spot, cost: cost(g, spot, w, M, plan) };
}
// Hold a course unless another is clearly quicker.
export function steer(goal, g, w, M, plan, only) {
  const next = choose({ ...g, goal }, w, M, plan, only);
  if (goal?.kind !== next.kind || next.kind === "guard") return next;
  if (next.kind === "ferry" || next.kind === "climb") return goal;
  let { spot } = goal;
  if (spot.n || next.spot.n) {
    // Others may have emptied this pile since it was chosen.
    spot = supplies(g, w, M).find((p) => p.x === spot.x && p.y === spot.y);
    if (!spot) return next;
    goal.spot = spot;
  }
  const cost = goal.kind === "score" ? price : collectPrice;
  return next.cost < cost(g, spot, w, M, plan) - 0.8 ? next : goal;
}
// Markers follow the ghost at their own pace, starting where the film or the
// live match has them. The recorded marker was following the driver instead.
function chase(g, w, dt) {
  let held = false;
  for (const o of w.others) {
    if (!o.foe || !o.marks) {
      if (g.chase[o.i]) g.chase[o.i] = null;
      continue;
    }
    const q = (g.chase[o.i] ??= { x: o.x, y: o.y, pin: 0, rest: 0 }),
      d = dist(q, g);
    if (q.rest > 0) {
      q.rest -= dt;
      continue;
    }
    if (d > reach) {
      const step = min(d - reach + 0.05, o.speed * 0.85 * dt);
      q.x += ((g.x - q.x) / d) * step;
      q.y += ((g.y - q.y) / d) * step;
      q.pin = max(0, q.pin - dt);
    } else {
      held = true;
      if ((q.pin += dt) > pinned) {
        q.pin = 0;
        q.rest = released;
      }
    }
  }
  return held;
}
function move(g, p, w, dist0) {
  let to = p;
  const d = dist(g, p) || 1,
    ux = (p.x - g.x) / d,
    uy = (p.y - g.y) / d;
  for (const o of w.obstacles) {
    const along = (o.x - g.x) * ux + (o.y - g.y) * uy,
      cross = (o.x - g.x) * uy - (o.y - g.y) * ux,
      r = o.r + 0.42;
    if (along < 0 || along > d || Math.abs(cross) > r || dist(p, o) < r) continue;
    const k = cross >= 0 ? 1 : -1;
    to = { x: o.x - uy * k * (r + 0.1), y: o.y + ux * k * (r + 0.1) };
    break;
  }
  const e = dist(g, to) || 1,
    step = min(e, dist0);
  if (e > 0.05) g.a = Math.atan2(to.y - g.y, to.x - g.x);
  g.x += ((to.x - g.x) / e) * step;
  g.y += ((to.y - g.y) / e) * step;
}
export const spawn = ({ x, y, a, load }) => ({
  x,
  y,
  a: a || 0,
  load,
  pts: 0,
  bank: 0, // passed to the own zone and not collected yet
  goal: null,
  think: 0,
  chase: Array(6).fill(null),
});
// Advance the ghost by dt seconds. With only, it stops at the end of that action.
// shortcut: its own pickups do not thin the recorded piles, count them once a
// ghost collects several times faster than the robots in the film.
export function advance(g, w, M, plan, dt, only) {
  if (g.hung || g.done || w.left <= 0) return;
  const held = chase(g, w, dt),
    pace = held ? M.drag : 1;
  if ((g.think -= dt) <= 0 && g.goal?.kind !== "climb") {
    g.think = 1;
    const next = steer(g.goal, g, w, M, plan, only);
    // Finish handling pieces before moving to a better spot.
    if (g.goal?.wait === undefined || g.goal.kind !== next.kind) g.goal = next;
  }
  const { kind, spot } = g.goal;
  if (dist(g, spot) > (kind === "guard" ? 0.1 : spot.n ? 0.6 : 0.25)) {
    const near = w.others.some(
      (o) => !o.marks && dist(o, g) < reach && dist(o, spot) < dist(g, spot),
    );
    move(g, spot, w, M.pace * pace * (near ? 0.6 : 1) * dt);
    return;
  }
  if (kind === "guard") return;
  g.goal.wait ??=
    kind === "collect"
      ? g.load < 1 || !spot.n
        ? M.collectWait
        : 0
      : kind === "climb"
        ? M.climb.secs
        : kind === "ferry"
          ? 1
          : M.scoreWait;
  if (g.goal.wait > 0) {
    g.goal.wait -= dt * pace;
    return;
  }
  if (kind === "climb") {
    g.hung = true;
    g.pts += M.climb.pts;
  } else if (kind === "ferry") {
    const n = min(g.load, M.out * dt * pace);
    g.load -= n;
    // Some of them roll away or feed a partner.
    g.bank += 0.6 * n;
    g.drop = { x: 5.4, y: spot.y < 0 ? -2 : 2 };
    if (g.load < 1e-6) {
      g.load = 0;
      g.goal = null;
    }
  } else if (kind === "collect") {
    const n = min(
      M.cap - g.load,
      (spot.n ? (M.sweep * spot.n) / (spot.n + 6) : spot.rate) * dt * pace,
    );
    g.load += n;
    if (spot.bank) g.bank = max(0, g.bank - n);
    g.goal.got = (g.goal.got || 0) + n;
    if (
      (spot.n && g.goal.got > spot.n) ||
      ready(g, w, M, plan) ||
      (!only && spare(g, w, M, plan))
    )
      g.goal = null;
  } else if (w.active(w.t)) {
    const n = min(g.load, spot.rate * dt * pace);
    g.load -= n;
    g.pts += n * spot.value * worth(M, w.t);
    if (g.load < 1e-6) {
      g.load = 0;
      g.goal = null;
    }
  } else if (!only && g.load < M.cap * 0.9) g.goal = null;
  if (!g.goal) {
    g.think = 0;
    // An exhausted pile ends the trip, not the action.
    g.done = !!only && (kind !== "collect" || g.load >= M.cap - 0.01 || ready(g, w, M, plan));
  }
}

// Which action the driver is on, from their position and load alone. Turning
// back takes 1.2 m, so a wiggle or a sweep is not a new action.
function phase(r, me, w, M, dt) {
  const d = min(...M.score.map((p) => dist(me, p))),
    got = me.load - (r.load ?? me.load);
  r.load = me.load;
  if (w.piles) {
    // Staying on an opponent with the hub off is defense.
    const on = w.others.some(
      (o) => o.foe && dist(o, me) < (r.kind === "guard" ? 2.4 : 1.4),
    );
    r.near = on && !got && !w.active(w.t) ? (r.near || 0) + dt : 0;
    if (r.near > 1.2) {
      r.edge = d;
      return "guard";
    }
    // Pieces released outside the scoring zone are a pass.
    if (got < 0 && me.load >= 1 && !inZone(M.game, { ...me, s: 1 })) {
      r.edge = d;
      return "ferry";
    }
    if (r.kind === "ferry" || r.kind === "guard") {
      if (r.kind === "ferry" && me.load >= 1 && got <= 0 && r.edge - d < 1.2)
        return "ferry";
      r.edge = d;
      r.shot = false;
      return me.load >= 1 && got <= 0 ? "score" : "collect";
    }
  }
  if (!r.kind) {
    r.edge = d;
    return me.load >= 1 ? "score" : "collect";
  }
  if (r.kind === "collect") {
    if (got > 0 || d > r.edge) r.edge = d;
    if (got >= 0 && (me.load < 1 || r.edge - d < 1.2)) return "collect";
    r.edge = d;
    r.shot = got < 0;
    // One quick release can empty the robot before it counts as scoring.
    r.again = me.load < 1;
    return me.load < 1 ? "collect" : "score";
  }
  if (got < 0) r.shot = true;
  if (got < 0 || d < r.edge) r.edge = d;
  // Leaving with the load untouched may only be a way around a defender.
  if (me.load >= 1 && d - r.edge < (r.shot ? 1.2 : 2.5)) return "score";
  r.edge = d;
  return "collect";
}
// The ghost beside a driver. It starts every action where the driver does, plays
// that one action its own way, then waits for the driver to begin the next.
// me and the result are in the robot's own frame. Keep r between calls.
export function follow(r, me, w, M, plan, dt) {
  const kind = phase(r, me, w, M, dt);
  r.synced = kind !== r.kind || !!r.again;
  if (r.synced) {
    if (r.ghost) {
      r.actions = (r.actions || 0) + 1;
      if (r.ghost.done) r.first = (r.first || 0) + 1;
      r.saved = (r.saved || 0) + (r.waited || 0);
    }
    r.kind = kind;
    r.again = false;
    r.waited = 0;
    r.spot = null;
    r.ghost = spawn({ ...me, load: min(me.load, M.cap) });
    return r;
  }
  const g = r.ghost,
    a = g.a;
  if (g.done && choose(g, w, M, plan).kind === "climb") g.done = false;
  advance(g, w, M, plan, dt, kind);
  // The model turns on the spot. Show a turn a robot could make.
  const turn = Math.atan2(Math.sin(g.a - a), Math.cos(g.a - a));
  g.a = a + clamp(turn, -7 * dt, 7 * dt);
  if (g.goal) r.spot = g.goal.spot;
  if (g.done || g.hung) r.waited += dt;
  return r;
}
// The same ghost over a recorded match, one entry for each frame of teleop.
export function shadow({ rec, i }, M, plan) {
  const world = replay(rec, i),
    r = {},
    trace = [];
  for (let n = teleop(rec); n < world.length; n++) {
    const me = local(rec, n, i);
    follow(r, { ...me, a: 0 }, world[n], M, plan, frameTime);
    const { x, y, load, done } = r.ghost;
    trace.push({ x, y, load, done, kind: r.kind, waited: r.waited, synced: r.synced });
  }
  return { trace, actions: r.actions || 0, first: r.first || 0, saved: r.saved || 0 };
}

// Play one plan through a recorded match against its own robots.
// mark is "film", "none" or "full" for one opponent marking all match.
export const scenes = ["film", "none", "full"];
export function play({ rec, i }, M, plan, mark = "film", trace) {
  const world = replay(rec, i, mark),
    from = teleop(rec);
  if (from >= world.length) return { pts: 0 };
  const me = local(rec, from, i),
    g = spawn({ ...me, load: min(me.load, M.cap) });
  for (let n = from; n < world.length; n++) {
    advance(g, world[n], M, plan, frameTime);
    trace?.push({
      x: g.x,
      y: g.y,
      a: g.a,
      load: g.load,
      pts: g.pts,
      kind: g.goal?.kind,
      spot: g.goal?.spot,
    });
  }
  return { pts: g.pts };
}
const weights = { film: 0.7, full: 0.3 };
// How full to leave, how far to go around others, and what to do while the hub
// is off. Picked in full-physics REBUILT matches between whole alliances. The
// fast model leaves out crowding and partners, so it ranks these wrongly.
const proven = {
  fill: 0.95,
  pressed: 0.7,
  avoid: 2,
  share: 2,
  ferry: 1,
  guard: 0.6,
};
// The same matches seen from the other five stations. A plan that only works
// from one seat in a few matches is luck, so the search needs variety.
const seats = (tracks) =>
  [0, 1, 2, 3, 4, 5].flatMap((k) =>
    tracks.map(({ rec, i }) => ({ rec, i: (i + k) % 6 })),
  );

// Learn a model, then search for the plan with the best average with the
// recorded defense and with a full-time marker. The newest quarter of the
// matches stays out of both. A plan that does not beat the driver's habits on
// matches or seats it never saw is thrown away. In REBUILT only the climb is
// searched, and the rest comes from proven.
export async function teach(tracks, pause = () => {}) {
  const hold = tracks.length > 3 ? tracks.length >> 2 : 0,
    train = tracks.slice(hold, hold + 8),
    own = hold ? tracks.slice(0, hold) : train,
    M = learn(train),
    known = fields[M.game].tactics && proven,
    habit = M.habit,
    all = seats(train),
    fit = (hold ? all : all.filter((_, k) => k % 2 === 0)).slice(0, 10),
    test = hold
      ? seats(own).slice(0, 12)
      : all.filter((_, k) => k % 2).slice(0, 12);
  const real = (t) => stats(t.rec, t.i).points + t.rec.robots[t.i].end,
    score = (list, plan, mark) =>
      mean(list.map((t) => play(t, M, plan, mark).pts)),
    value = (list, plan) =>
      Object.entries(weights).reduce(
        (v, [mark, k]) => v + k * score(list, plan, mark),
        0,
      );
  // Match the model to the points this driver really scored.
  const raw = score(train, habit, "film");
  M.scale = raw ? clamp(mean(train.map(real)) / raw, 0.4, 2) : 1;
  let seed = 1833;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const near = (p, k) => ({
    fill: clamp(p.fill + (rand() - 0.5) * k, 1 / M.cap, 1),
    pressed: clamp(p.pressed + (rand() - 0.5) * k, 1 / M.cap, 1),
    avoid: clamp(p.avoid + (rand() - 0.5) * 8 * k, 0, 8),
    share: clamp(p.share + (rand() - 0.5) * 6 * k, 0, 6),
    ferry: 0,
    guard: 0,
    ...known,
    // Lining up is not in the model, so always arrive with time to spare.
    climb:
      M.climb && p.climb
        ? clamp(
            p.climb + (rand() - 0.5) * 24 * k,
            M.climb.secs + 3,
            games[M.game].end,
          )
        : 0,
  });
  const start = {
      ...habit,
      ...known,
      climb: M.climb ? max(habit.climb, M.climb.secs + 4) : 0,
    },
    // Skipping the climb has to win on points to be worth telling a driver.
    stay = { ...start, climb: 0 };
  let pool = [],
    done = 0;
  const attempt = async (plan) => {
    pool.push({ plan, v: value(fit, plan) });
    if (++done % 3 === 0) await pause(min(1, done / 110));
  };
  for (const plan of [habit, start, stay]) await attempt(plan);
  if (!known || M.climb)
    for (let j = 0; j < 27; j++) await attempt(near(start, 1.6));
  for (let round = 0; round < (known ? 0 : 4); round++) {
    pool.sort((a, b) => b.v - a.v);
    pool = pool.slice(0, 5);
    for (const { plan } of pool.slice())
      for (let j = 0; j < 4; j++) await attempt(near(plan, 0.5 / (round + 1)));
  }
  if (known) pool = pool.filter((p) => p.plan !== habit);
  pool.sort((a, b) => b.v - a.v);
  const better = !!known || value(test, pool[0].plan) > value(test, habit),
    plan = better ? pool[0].plan : habit,
    k = M.scale;
  return {
    M,
    plan,
    better,
    matches: tracks.length,
    held: hold,
    actual: mean(own.map(real)),
    // How far the model of the driver is from the driver.
    error: mean(
      own.map((t) => Math.abs(k * play(t, M, habit).pts - real(t))),
    ),
    scenes: Object.fromEntries(
      scenes.map((s) => [
        s,
        { you: k * score(test, habit, s), ghost: k * score(test, plan, s) },
      ]),
    ),
  };
}

// Compare every recorded choice with the ghost's at the same moment. Each
// entry has its time, the seconds or points it cost and what to do instead.
export function review({ rec, i }, { M, plan }) {
  const world = replay(rec, i),
    all = cycles(rec, i),
    seconds = max(1, all.reduce((s, c) => s + c.seconds, 0)),
    rate = all.reduce((s, c) => s + c.pts, 0) / seconds,
    out = [];
  const add = (n, kind, secs, more) => {
    const t = rec.frames[n][0];
    out.push({ n, t, kind, secs, pts: secs * rate * worth(M, t), ...more });
  };
  for (const c of all) {
    if (c.passed) continue;
    const leave = { ...local(rec, c.leave, i), chase: {} },
      w = world[c.leave],
      shot = local(rec, c.shot, i),
      used = best(M.score, (p) => dist(p, shot)),
      pick = best(M.score, (p) => price(leave, p, w, M, plan));
    const saved =
      price(leave, used, w, M, plan) - price(leave, pick, w, M, plan);
    if (pick !== used && saved > 0.8)
      add(c.leave, "spot", saved, {
        from: used,
        to: pick,
        marked: risk(leave, used, w) > 0.5,
        partner: !!crowd(used, w),
      });
    // A light load repeats the whole trip for fewer pieces.
    const goal = max(1, round(fillOf(w, plan) * M.cap)),
      hurry =
        w.left < plan.climb + 8 || !w.active(w.t + M.scoreWait + M.cycle * 0.4);
    // The ghost also leaves early when what is left would come in slowly.
    if (c.full < goal * 0.75 && !hurry && !ready(leave, w, M, plan))
      add(
        c.leave,
        "light",
        (M.collectWait + M.scoreWait + (c.shot - c.leave) * frameTime) *
          (1 - c.full / goal),
        { load: c.full, goal },
      );
    if (c.idle > 1.5) add(c.idleAt, "idle", c.idle, {});
    const off = opens(world[c.waitAt ?? 0]);
    if (
      plan.ferry &&
      c.wait > 1.5 &&
      c.waitLoad >= M.cap * 0.3 &&
      off > 2 * (M.collectWait + M.cap / M.sweep)
    ) {
      // In full physics each passed piece was worth about 0.2 of a scored one.
      const n = round(c.waitLoad);
      out.push({
        n: c.waitAt,
        t: rec.frames[c.waitAt][0],
        kind: "ferry",
        secs: c.wait,
        pts: 0.2 * n * M.value * worth(M, rec.frames[c.shot][0]),
        load: n,
        off,
      });
    } else if (c.wait > 1.5) {
      // Pieces there was time to fetch before the hub turned on.
      const here = { ...local(rec, c.waitAt, i), chase: [] },
        from = best(M.collect, (p) => travel(here, p, M) * 2 + M.cap / p.rate),
        spare = c.wait - 2 * travel(here, from, M) - M.collectWait - M.scoreWait,
        extra = round(clamp(spare * from.rate, 0, M.cap - c.waitLoad));
      if (extra >= 1)
        out.push({
          n: c.waitAt,
          t: rec.frames[c.waitAt][0],
          kind: "wait",
          secs: c.wait,
          pts: extra * M.value * worth(M, rec.frames[c.shot][0]),
          load: c.waitLoad,
          extra,
        });
    }
    if (c.contact > 1.2)
      add(c.start, "marked", c.contact * (1 - M.drag), {
        by: c.markers,
        contact: c.contact,
      });
    if (c.dead)
      out.push({
        n: c.shot,
        t: rec.frames[c.shot][0],
        kind: "dead",
        secs: 0,
        pts: c.dead * M.value * worth(M, rec.frames[c.shot][0]),
        count: c.dead,
      });
  }
  if (M.climb && plan.climb && rec.robots[i].end < M.climb.pts) {
    const n = world.findIndex((w) => w.left <= plan.climb + 3);
    if (n >= 0)
      out.push({
        n,
        t: rec.frames[n][0],
        kind: "climb",
        secs: 0,
        pts: M.climb.pts - rec.robots[i].end,
        left: round(plan.climb),
      });
  }
  return out.sort((a, b) => b.pts - a.pts);
}

// Let a taught plan steer an engine robot. It sets the same goal, seek and
// action fields as Match.botPlan, so motors, contacts and rules stay the same.
export function pilot({ M, plan }) {
  let goal = null,
    look = 0,
    last; // the kind of action drive() last set up
  const pick = (m, b) => {
    const w = live(m, b.i),
      g = { x: b.x * b.s, y: b.y * flipY(m.key, b.s), load: b.load };
    // After a pin the rules need distance, so do something else for a while.
    return (goal = steer(goal, g, w, M, b.cooldown > 0 ? { ...plan, guard: 0 } : plan));
  };
  const drive = (m, b) => {
    b.think = 0.2;
    const fy = flipY(m.key, b.s),
      same = pick(m, b).kind === last;
    last = goal.kind;
    if (goal.kind === "climb") {
      b.action = b.m.climb ? "Climb" : "Park";
      b.seek = b.dock;
      b.goal = null;
      return;
    }
    const spot = { x: goal.spot.x * b.s, y: goal.spot.y * fy };
    if (goal.kind === "ferry") {
      // One landing side for the whole load, or the aim swings at midfield.
      if (!same || !b.goal?.ferry) b.goal = landing(b, spot.y < 0 ? -1 : 1);
      b.seek = spot;
      b.action = "Ferry";
      return;
    }
    if (goal.kind === "score") {
      // Keep a target until it is used, blocked or timed out.
      if (
        same &&
        b.goal &&
        b.seek &&
        !b.goal.slots?.[b.set] &&
        m.t - b.targetSince < 9
      )
        return;
      const from = Object.assign(Object.create(b), spot);
      b.goal = m.target(from);
      if (Object.hasOwn(from, "set")) b.set = from.set;
      b.targetSince = m.t;
      b.settle = 0;
      b.action = "Align";
      if (b.goal)
        b.seek = m.field.driveAndShoot ? spot : m.approach(b, b.goal);
      return;
    }
    // Cleared first, or collectGoal treats this robot as a rival for its piece.
    b.goal = b.seek = null;
    b.action = m.active(b.team) ? "Intake" : "Stock up";
    if (goal.spot.n) {
      // Drive to the pile, then through the thickest part of it.
      b.seek =
        (dist(b, spot) < 1.6 &&
          sweep(
            m,
            b,
            (p) => dist(p, spot) < 1.8 && Math.abs(p.y) < 3.76 && !outlet(p),
          )) ||
        spot;
      return;
    }
    // Head for the spot, then sweep whatever is closest.
    b.seek = m.collectGoal(
      dist(b, spot) < 1.5
        ? b
        : Object.assign(Object.create(b), spot, {
            lane: Math.sign(spot.y) || b.lane,
          }),
    );
  };
  // defense.mjs asks every tick and does the driving.
  drive.guards = (m, b) => {
    if (m.t >= look) {
      look = m.t + 0.25;
      pick(m, b);
    }
    return goal?.kind === "guard";
  };
  return drive;
}
// The same choices for an AI robot nobody has taught. Pace and handling are
// typical of the films, and cap and rate come from the robot.
export const house = (b, guard) =>
  pilot({
    M: {
      game: b.m.game,
      cap: b.m.cap,
      pace: b.speed * 0.6,
      drag: 0.35,
      collectWait: 0.5,
      scoreWait: 1.5,
      cycle: 12,
      sweep: b.inlet ? 5 : 2.5,
      out: b.m.rate,
      value: 1,
      stage: [1, 1, 1, 1, 1],
      collect: [],
      score: [0, -1, 1].map((k) => ({
        x: 5.6 + 0.3 * Math.abs(k),
        y: 1.9 * k,
        rate: b.m.rate,
        value: 1,
      })),
      climb: null,
    },
    plan: {
      ...proven,
      climb: 0, // botPlan handles endgame
      ferry: +(b.level > 0),
      guard,
      flex: true, // a role already said who may defend
    },
  });
