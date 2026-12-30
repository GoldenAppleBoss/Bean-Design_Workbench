// Film, ghost and review checks on made-up matches with known answers, then a
// short run of the taught pilot in the real engine.
import assert from "node:assert/strict";
import { defend } from "./defense.mjs";
import { Match, lineup } from "./engine.mjs";
import { Film, activeAt, check, cycles, heaps, piles, sideOf, stats, teleop } from "./film.mjs";
import { advance, choose, follow, learn, live, play, review, shadow, spawn, steer, teach } from "./ghost.mjs";

// A blue-side REBUILT robot that shuttles between midfield (x 0) and its hub
// zone (x 5.5) at 3 m/s. Load, rates and stops are all set here.
function film({ load = 20, stop = 0, marked = false, climb = true, y = 0, id = "a", fade = false } = {}) {
  const frames = [];
  let x = 5.5, carry = 8, pts = 0, phase = "score", wait = 0, still = stop;
  for (let n = 1; n <= 815; n++) {
    const secs = n / 5,
      t = Math.min(160, secs <= 20 ? secs : Math.max(20, secs - 3)),
      up = climb && t > 148;
    if (t > 20 && !up) {
      if (phase === "score" && activeAt("rebuilt", 0, 1, t) && carry) {
        carry -= Math.min(carry, 4);
        pts += fade && t > 90 ? 1 : 4;
        if (!carry) phase = "out";
      } else if (phase === "out") {
        if ((x -= 0.6) <= 0) phase = "collect";
      } else if (phase === "collect") {
        carry += 2;
        if (carry >= load) phase = still > 0 ? "stand" : "back";
      } else if (phase === "stand") {
        if ((wait += 0.2) >= still) (phase = "back"), (still = 0);
      } else if (phase === "back" && (x += 0.6) >= 5.5) phase = "score";
    }
    const me = [x * 100, y * 100, 0, carry, pts, up ? (t > 152 ? 6 : 2) : 0].map(Math.round),
      other = (k) => [-600 + 40 * k, 300, 0, 0, 0, 0],
      // Red 1 sits on the line at y 0 and marks Blue 1.
      foe = [250, 0, 0, 0, 0, marked ? (3 + 1) << 3 : 0];
    frames.push([+t.toFixed(2), ...foe, ...other(1), ...other(2), ...me, ...other(3), ...other(4)]);
  }
  const robot = (s, k) => ({
    id: k ? "other" : "mine", name: "Robot", type: k ? "coral" : "fuel", level: 2, role: "Cycle",
    cap: 40, speed: 4, s, hits: 90, tries: 100, earned: pts, end: !k && climb ? 20 : 0, dock: { x: 6.5 * s, y: 0 },
  });
  return check({
    v: 1, id: "film-0000-" + id, at: 1, source: "playground", game: "rebuilt", driver: "Test", seat: 3,
    first: 0, score: [10, 50], obstacles: [],
    robots: [robot(-1, 1), robot(-1, 1), robot(-1, 1), robot(1, 0), robot(1, 1), robot(1, 1)],
    frames,
  });
}

// Cycles and driver numbers.
{
  const rec = film({ stop: 6 }), all = cycles(rec, 3), s = stats(rec);
  assert(all.length >= 4, "cycles " + all.length);
  assert.equal(all[1].full, 20);
  assert.equal(all[1].pts, 20);
  assert(Math.abs(s.idle - 6) < 1.3, "idle " + s.idle);
  assert(s.climbAt > 11 && s.climbAt <= 12 && s.end === 20);
  assert.equal(s.won, 1);
  assert.equal(rec.frames[teleop(rec)][0] > 20, true);
  assert.equal(s.dead, 0, "shots waited for the hub");
  assert(all.some((c) => c.wait > 5 && c.waitLoad === 20), "waits for the hub are not idle time");
}
// Sides are named from behind the driver's own wall at either end.
assert.equal(sideOf(2, 1), "right");
assert.equal(sideOf(2, -1), "left");

// Pieces that lose value late are not paid at the average.
{
  const early = learn([{ rec: film({ fade: true }), i: 3 }]).stage;
  assert(early[0] > 2 * early[4], "stages " + early);
}
// The model must reproduce the driver it learned from.
const tracks = ["a", "b", "c", "d"].map((id, k) => ({ rec: film({ id, load: 18 + k }), i: 3 }));
const M = learn(tracks);
assert(Math.abs(M.pace - 3) < 0.1, "pace " + M.pace);
assert.deepEqual(M.climb, { pts: 20, secs: M.climb.secs });
assert(M.climb.secs > 3 && M.climb.secs < 5);
assert(M.stage.every((v) => Math.abs(v - 1) < 0.05), "steady value " + M.stage);
const L = await teach(tracks);
assert(L.held === 1 && L.error < 0.2 * L.actual, "model error " + L.error);
assert(L.scenes.film.ghost >= L.scenes.film.you, "worse than the driver");
assert(L.plan.fill * L.M.cap > 20, "a 40-piece robot should not leave with 20");

// A marker on the line costs points, and a plan can go around it.
{
  const wide = [film({ marked: true, id: "e" }), film({ y: 2.6, id: "f" })].map((rec) => ({ rec, i: 3 })),
    W = learn(wide), plan = { ...W.habit, climb: 10 };
  assert(W.score.length > 1, "two scoring spots");
  assert(play(wide[1], W, plan, "full").pts < play(wide[1], W, plan, "none").pts);
  const at0 = { x: 0, y: 0, load: 40, chase: [] };
  const w = { t: 25, left: 135, active: () => true, dock: { x: 6.5, y: 0 }, obstacles: [],
    others: [{ i: 0, x: 2.5, y: 0, foe: true, marks: true, speed: 4 }] };
  assert(Math.abs(choose(at0, w, W, { ...plan, avoid: 0 }).spot.y) < 1);
  assert(choose(at0, w, W, { ...plan, avoid: 6 }).spot.y > 2, "go around the marker");
  // A partner in the open spot sends the ghost back to the other one.
  const busy = { ...w, others: [{ i: 4, x: 5.5, y: 0, foe: false, speed: 4 }] };
  assert(choose(at0, busy, W, { ...plan, share: 6 }).spot.y > 2, "leave it to the partner");
  // Late in the match the climb wins.
  assert.equal(choose(at0, { ...w, left: 9 }, W, plan).kind, "climb");
  const g = spawn({ x: 0, y: 0, load: 0 });
  for (let i = 0; i < 600; i++) advance(g, w, W, plan, 0.2);
  assert([g.x, g.y, g.load, g.pts].every(Number.isFinite));
}
// The review finds the two mistakes that were put in, and names the time.
{
  const rec = film({ stop: 6, load: 8, climb: false, id: "g" }),
    found = review({ rec, i: 3 }, L).map((q) => q.kind);
  for (const kind of ["idle", "light", "wait", "climb"]) assert(found.includes(kind), kind + " missing");
}
// Contact means an opponent. The engine's bump also counts partners.
{
  const bots = [0, 1, 2, 3, 4, 5].map((i) => ({ x: i, y: 0, a: 0, bump: 0.14, lastContact: i === 1 ? 598 : i === 2 ? 400 : undefined }));
  const f = new Film();
  f.tick({ ticks: 600, t: 30, g: { auto: 20 }, bots }, 0);
  assert.deepEqual([0, 1, 2, 3].map((i) => f.frames[0][6 + 6 * i] & 1), [0, 1, 0, 0]);
}
// Beside a driver the ghost plays one action, waits, then restarts from them.
{
  const rec = film({ stop: 6 }), { trace, actions, first, saved } = shadow({ rec, i: 3 }, L.M, L.plan),
    from = teleop(rec), all = cycles(rec, 3).length;
  // Two actions for each cycle, give or take the ends of the match.
  assert(Math.abs(actions - 2 * all) <= 2, actions + " actions in " + all + " cycles");
  let kind = null;
  trace.forEach((g, n) => {
    const f = rec.frames[from + n];
    if (g.synced) assert(Math.hypot(g.x * 100 - f[19], g.y * 100 - f[20]) < 1, "restart at the driver");
    assert.equal(g.synced, g.kind !== kind, "changed action without the driver");
    if (g.kind === "score" && !g.synced) assert(g.load <= trace[n - 1].load, "collected during a score action");
    kind = g.kind;
  });
  assert(first > 0 && saved > 5, "never waited for a driver who stood still");
}
// Live piles decide where to collect, and what to do while the hub is off.
{
  const plan = { fill: 0.9, pressed: 0.9, avoid: 0, share: 0, climb: 0, ferry: 1, guard: 0 },
    N = { ...L.M, cap: 40, climb: null, sweep: 5, out: 15 },
    // The hub turns on at t 55. foe is far away unless it is moved.
    w = (t, list, foe = { x: -7, y: 3 }) => ({
      t, left: 160 - t, active: (s) => s >= 55, obstacles: [], piles: list,
      others: [{ i: 0, foe: true, marks: false, speed: 4, load: 30, cap: 40, ...foe }],
    }),
    at = (x, load) => ({ x, y: 0, load, chase: [] }),
    mid = { x: 0, y: 1, n: 40 }, thin = { x: 1, y: -1, n: 3 }, home = { x: 5, y: 2, n: 30 };
  assert.equal(choose(at(2, 0), w(60, [thin, mid]), N, plan).spot, mid, "a thin pile is not worth a stop");
  assert.equal(choose(at(5, 0), w(60, [mid, home]), N, plan).spot, home, "use the pile by the hub first");
  assert.equal(choose(at(0, 36), w(30, [mid]), N, plan).kind, "ferry", "25 s is enough to pass and refill");
  assert.equal(choose(at(0, 40), w(50, [mid]), N, plan).kind, "score", "5 s is not");
  assert.equal(choose(at(0, 40), w(30, [mid]), N, { ...plan, ferry: 0 }).kind, "score");
  assert.equal(choose(at(0, 5), w(30, [mid]), N, plan).kind, "collect", "fill up first");
  const near = w(30, [mid], { x: -1, y: 0 }), g = choose(at(0, 36), near, N, { ...plan, guard: 0.6 });
  assert.equal(g.kind, "guard");
  assert(g.spot.foe === 0 && g.spot.x < -1.5, "stand on the way to its hub");
  // Other games still search every number, and never tell a driver to do worse.
  for (const game of ["reef", "heist"]) {
    const other = await teach(tracks.map(({ rec, i }) => ({ rec: { ...rec, game }, i })));
    assert(!other.plan.ferry && !other.plan.guard);
    if (other.better) assert(other.plan.fill !== other.M.habit.fill);
    else assert.deepEqual(other.plan, other.M.habit);
    assert(other.scenes.film.ghost >= other.scenes.film.you * 0.98, JSON.stringify(other.scenes));
  }
  // Loads, ferrying and defense were tested in full physics, only the climb is searched.
  assert(L.plan.fill === 0.95 && L.plan.ferry && L.plan.guard && L.plan.climb > L.M.climb.secs);
  // A pile that others emptied is dropped, and an empty floor is no crash.
  const old = choose(at(2, 0), w(60, [mid]), N, plan);
  assert.equal(steer(old, at(2, 0), w(61, [{ ...mid, n: 2 }, { ...home, x: 3 }]), N, plan).spot.x, 3);
  assert.equal(steer(old, at(2, 0), w(61, [thin]), N, plan).spot, thin);
  assert.equal(choose(at(2, 0), w(60, []), N, plan).kind, "collect");
  assert.equal(choose(at(2, 4), w(60, []), N, plan).kind, "score", "score the last few");
  // Passed pieces are there to collect once the hub is on.
  const f = spawn(at(0, 36));
  for (let i = 0; i < 30; i++) advance(f, w(30, [mid]), N, plan, 0.2);
  assert(f.bank > 15 && f.pts === 0, "bank " + f.bank);
  // The ghost follows a driver who passes, then one who defends.
  const r = {}, me = (load, x = 0) => ({ x, y: 0, a: 0, load });
  follow(r, me(20), w(30, [mid]), N, plan, 0.2);
  follow(r, me(16), w(30.2, [mid]), N, plan, 0.2);
  assert.equal(r.kind, "ferry");
  follow(r, me(0), w(31, [mid]), N, plan, 0.2);
  assert.equal(r.kind, "collect");
  for (let i = 0; i < 8; i++) follow(r, me(0), w(32 + i / 5, [mid], { x: -1, y: 0 }), N, plan, 0.2);
  assert.equal(r.kind, "guard");
}
// Piles survive the trip through a film, and pieces inside the hub do not count.
{
  const n = piles([{ x: 0.1, y: 0.1, z: 0 }, { x: -0.2, y: 0, z: 0 }, { x: 7.9, y: -3.9, z: 0 }, { x: 2, y: 0, z: 1 }, { x: 2, y: 0, z: 0, fromHub: true }]);
  assert.deepEqual(heaps(n), [{ x: 0, y: 0, n: 2 }, { x: 8, y: -4, n: 1 }]);
  const rec = { ...film(), piles: [n.join("")] };
  assert.deepEqual(check(JSON.parse(JSON.stringify(rec))).piles, rec.piles);
  assert.throws(() => check({ ...rec, piles: ["<b>"] }));
}
// Files from other computers.
{
  const good = JSON.parse(JSON.stringify(film()));
  assert.deepEqual(check(good), good);
  for (const bad of [
    null, {}, { ...good, game: "constructor" }, { ...good, robots: [] }, { ...good, frames: [[1]] },
    { ...good, seat: 9 }, { ...good, id: '"><img src=x>' }, { ...good, score: ["<b>", 1] },
  ])
    assert.throws(() => check(bad));
  assert.equal(check({ v: 1, id: "frsim-0001", at: 1, source: "frsim", driver: "A", game: "REBUILT", us: 3, them: 2, cycles: 9 }).us, 3);
}
console.log("Cycles, model, plan, defense, partners, review and import OK");

// The Coach pilot must drive, fire and record in either mechanism mode.
for (const physics of [true, false]) {
  const slots = lineup("rebuilt");
  slots[3].coach = L;
  const m = new Match("rebuilt", slots, 1833, [], "random", { physics }),
    b = m.bots[3],
    rec = new Film();
  assert(b.pilot && !m.bots[0].pilot);
  for (const w of m.bots) if (w !== b) w.body.setEnabled(false);
  m.bots = [b, b, b, b, b, b].map((v, i) => (i === 3 ? b : { ...m.bots[i], x: 7 * (i < 3 ? -1 : 1), y: 3 }));
  m.ticks = 25 * 60 + 180 - 1; // The pile check below advances one tick.
  m.t = 25;
  b.live = false;
  assert.equal(live(m, 3).others.length, 5);
  // Fuel right under a hub outlet is left alone, or the robot draws G408.
  const all = m.pieces;
  m.ticks++; // piles are counted once a tick
  m.pieces = [2, 1].flatMap((x) => Array.from({ length: 9 }, () => ({ x, y: 0, z: 0.08 })));
  assert.deepEqual(live(m, 3).piles.map((p) => [Math.abs(p.x), p.y]), [[1, 0]]);
  m.pieces = all;
  for (let i = 0; i < 60 * 14; i++) {
    m.ticks++;
    m.t += 1 / 60;
    m.drive(b);
    b.intaking = b.action === "Intake" || b.action === "Stock up";
    m.physics.tick(false);
    rec.tick(m, 3);
  }
  assert.equal(m.animated, !physics);
  assert.equal(m.physics.steps, 840 * (physics ? 2 : 1));
  assert.equal(rec.frames.length, 70);
  assert.equal(rec.held[3], 840);
  assert(b.tries > 0, "pilot never fired, last action " + b.action);
  const saved = check(JSON.parse(JSON.stringify(rec.finish(m, "<b>Ann</b>"))));
  assert.equal(saved.seat, 3);
  assert.equal(saved.frames.at(-1)[1 + 18], Math.round(b.x * 100));
  // A traffic jam that holds an opponent ends before it is called as a pin.
  Object.assign(b, { x: 1, y: 0, guard: null, cooldown: 0, pinClock: 2 });
  Object.assign(m.bots[0], { x: 0, y: 0 });
  const away = defend(m, b);
  assert(away.release && away.x > 3 && b.cooldown > 4);
  console.log(physics ? "Physics" : "Animated", "pilot fired", b.tries, "in 14 s, film matches the engine");
  m.dispose();
}
