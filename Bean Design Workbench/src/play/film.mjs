// Match film. Five samples a second of all six robots, saved in this browser,
// and the driver numbers read from it. ghost.mjs learns from the same films.
import { fields, games } from "./fields/index.mjs";
import { clamp } from "./math.mjs";
const { hypot, round, max, min, cos, sin } = Math;
export const every = 12,
  frameTime = every / 60;
// One frame is the field time followed by six robots of `width` numbers:
// x and y in cm, heading in degrees, load, points without the climb, flags.
const width = 6,
  length = 1 + 6 * width;
export const mean = (a) =>
  a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0;
export const median = (a) =>
  a.length ? a.toSorted((p, q) => p - q)[a.length >> 1] : 0;

// Loose floor pieces, counted in squares of 1 m. A film keeps one count a second
// as text, a character for each square, in the games where bots plan with it.
const long = 17,
  wide = 9,
  digits = "0123456789abcdefghijklmnopqrstuvwxyz";
export const pilesEvery = 5; // frames
export function piles(pieces) {
  const n = Array(long * wide).fill(0);
  for (const p of pieces) {
    if (p.fromHub || p.z > 0.34) continue;
    const x = Math.floor(p.x + long / 2),
      y = Math.floor(p.y + wide / 2);
    if (x >= 0 && x < long && y >= 0 && y < wide) n[x * wide + y]++;
  }
  return n;
}
export const unpack = (row) => [...row].map((c) => digits.indexOf(c));
// Squares as points with their count.
export const heaps = (n) =>
  n.flatMap((n, k) =>
    n
      ? [{ x: Math.floor(k / wide) + 0.5 - long / 2, y: (k % wide) + 0.5 - wide / 2, n }]
      : [],
  );

export class Film {
  constructor() {
    this.frames = [];
    this.piles = [];
    this.held = Array(6).fill(0);
  }
  tick(m, player) {
    if (player >= 0 && m.t >= m.g.auto) this.held[player]++;
    if (m.ticks % every) return;
    if (m.field?.tactics && this.frames.length % pilesEvery === 0)
      this.piles.push(
        piles(m.pieces)
          .map((n) => digits[min(n, 35)])
          .join(""),
      );
    const row = [+m.t.toFixed(2)];
    for (const b of m.bots)
      row.push(
        round(b.x * 100),
        round(b.y * 100),
        round((b.a * 180) / Math.PI),
        b.load || 0,
        (b.earned || 0) - (b.end || 0),
        // 1 opponent contact, 2 climbing, 4 climb scored, then who it is marking.
        // bump would also count partners and lastContact does not.
        +(m.ticks - b.lastContact < every) |
          (b.engaged || b.lift ? 2 : 0) |
          (b.end ? 4 : 0) |
          ((b.guard == null ? 0 : b.guard + 1) << 3),
      );
    this.frames.push(row);
  }
  // The seat driven for longest is the driver's, or -1 when AI drove all six.
  finish(m, driver) {
    const most = max(...this.held);
    return {
      v: 1,
      id: crypto.randomUUID(),
      at: Date.now(),
      source: "playground",
      game: m.key,
      driver: most ? driver : "AI",
      seat: most ? this.held.indexOf(most) : -1,
      first: m.first || 0,
      score: [m.total(0), m.total(1)],
      obstacles: (m.obstacles || []).map(({ x, y, r }) => ({ x, y, r })),
      robots: m.bots.map((b) => ({
        id: b.m.id,
        name: b.m.name,
        type: b.m.type || "",
        level: b.level,
        role: b.role || "Cycle",
        cap: b.m.cap || 1,
        speed: b.m.speed,
        s: b.s,
        hits: b.hits || 0,
        tries: b.tries || 0,
        earned: b.earned || 0,
        end: b.end || 0,
        dock: b.dock ? { x: b.dock.x, y: b.dock.y } : null,
      })),
      frames: this.frames,
      ...(this.piles.length && { piles: this.piles }),
    };
  }
}

// Read one robot at one frame, in metres.
export function at(rec, n, i) {
  const f = rec.frames[n],
    k = 1 + i * width;
  return {
    x: f[k] / 100,
    y: f[k + 1] / 100,
    a: (f[k + 2] * Math.PI) / 180,
    load: f[k + 3],
    pts: f[k + 4],
    hit: !!(f[k + 5] & 1),
    up: !!(f[k + 5] & 2),
    hung: !!(f[k + 5] & 4),
    marks: (f[k + 5] >> 3) - 1,
  };
}
export const teleop = (rec) => {
  const n = rec.frames.findIndex((f) => f[0] > games[rec.game].auto);
  return n < 0 ? rec.frames.length : n;
};
// Hubs switch on and off in REBUILT. Every other game scores all match.
export const activeAt = (game, first, team, t) => {
  const g = games[game];
  return (
    fields[game].active?.({ t, left: max(0, g.time - t), first, g }, team) ??
    true
  );
};
// Two of the fields are mirrored end to end. The others are rotated.
export const flipY = (game, s) =>
  game === "heist" || game === "crystal" ? 1 : s;
// Elsewhere a release outside a zone can still score, so it is never a pass.
export const inZone = (game, p) =>
  !fields[game].tactics ||
  fields[game].zone(null, { a: 0, hx: 0.4, hy: 0.4, ...p });
// Which side of the field a point is on for a driver standing behind s.
export const sideOf = (y, s) =>
  Math.abs(y) < 0.7 ? "center" : y * s < 0 ? "left" : "right";

// Split one robot's teleop into collect, travel and score cycles. A new cycle
// opens at the first pickup at least a second after the last release.
export function cycles(rec, i) {
  const out = [],
    from = teleop(rec),
    team = +(i > 2);
  let c = null,
    prev = from < rec.frames.length ? at(rec, from, i) : null;
  const open = (n) => ({
    start: n,
    pick: null,
    leave: null,
    shot: null,
    done: null,
    in: 0,
    out: 0,
    idle: 0,
    wait: 0,
    contact: 0,
    dead: 0,
    passed: 0,
    pts: 0,
    full: 0,
    markers: new Set(),
    still: 0,
  });
  for (let n = from + 1; n < rec.frames.length; n++) {
    const p = at(rec, n, i),
      d = p.load - prev.load,
      gained = p.pts - prev.pts,
      last = rec.frames[n][0] >= games[rec.game].time;
    if (p.up || last) break;
    c ??= open(n - 1);
    if (d > 0 && c.done != null && (c.passed || (n - c.done) * frameTime >= 1)) {
      out.push(c);
      // Travel back to the pickup belongs to the cycle it feeds.
      c = open(c.done);
    }
    if (d > 0) {
      c.pick ??= n;
      if (c.shot == null) c.leave = n;
      c.in += d;
    }
    if (d < 0) {
      c.shot ??= n;
      c.done = n;
      c.out -= d;
      c.full ||= prev.load;
      // A pass from midfield is useful while the hub is off. A shot is not.
      if (!inZone(rec.game, { ...p, s: rec.robots[i].s })) c.passed -= d;
      else if (!activeAt(rec.game, rec.first, team, rec.frames[n][0]))
        c.dead -= d;
    }
    // Points can arrive after the release, so credit the latest open cycle.
    if (gained > 0) (c.done == null && out.length ? out.at(-1) : c).pts += gained;
    const moving = hypot(p.x - prev.x, p.y - prev.y) / frameTime;
    // With the hub off, contact is this robot's own defense or costs it little.
    if (p.hit && activeAt(rec.game, rec.first, team, rec.frames[n][0])) {
      c.contact += frameTime;
      for (let w = 0; w < 6; w++) {
        if (+(w > 2) === team) continue;
        const q = at(rec, n, w);
        if (hypot(q.x - p.x, q.y - p.y) < 1.4) c.markers.add(w);
      }
    }
    // Parked with nothing entering or leaving, and nobody holding it there.
    if (moving < 0.25 && !d && !gained && !p.hit) {
      // Waiting with pieces for the hub to turn on is a choice, not a mistake.
      const kind =
        p.load && !activeAt(rec.game, rec.first, team, rec.frames[n][0])
          ? "wait"
          : "idle";
      if (++c.still * frameTime > 1) {
        c[kind] += c[kind] ? frameTime : 1;
        c[kind + "At"] ??= n - 5;
        c[kind + "Load"] = p.load;
      }
    } else c.still = 0;
    prev = p;
  }
  if (c?.shot != null) out.push(c);
  return out.map((c) => ({
    ...c,
    pick: c.pick ?? c.start,
    leave: c.leave ?? c.pick ?? c.start,
    markers: [...c.markers],
    seconds: (c.done - c.start) * frameTime,
  }));
}

export function stats(rec, i = rec.seat) {
  const all = cycles(rec, i),
    r = rec.robots[i],
    from = teleop(rec),
    end = rec.frames.length - 1,
    minutes = ((end - from) * frameTime) / 60 || 1,
    points =
      end > from ? at(rec, end, i).pts - at(rec, from, i).pts : 0;
  let climbAt = null;
  for (let n = from; n <= end && climbAt == null; n++)
    if (at(rec, n, i).up) climbAt = games[rec.game].time - rec.frames[n][0];
  return {
    cycles: all.length,
    seconds: mean(all.map((c) => c.seconds)),
    // Judge a defended cycle on its own, so traffic does not hide a slow habit.
    open: mean(all.filter((c) => c.contact < 0.6).map((c) => c.seconds)),
    marked: mean(all.filter((c) => c.contact >= 0.6).map((c) => c.seconds)),
    points,
    perMinute: points / minutes,
    accuracy: r.tries ? min(1, r.hits / r.tries) : 0,
    idle: all.reduce((s, c) => s + c.idle, 0),
    contact: all.reduce((s, c) => s + c.contact, 0),
    fill: mean(all.map((c) => clamp(c.full / r.cap))),
    dead: all.reduce((s, c) => s + c.dead, 0),
    passed: all.reduce((s, c) => s + c.passed, 0),
    climbAt,
    end: r.end,
    won: i < 0 ? null : Math.sign(rec.score[+(i > 2)] - rec.score[+(i < 3)]),
  };
}

// Films are large, so they stay out of localStorage.
let db;
function open() {
  return (db ??= new Promise((resolve, reject) => {
    const req = indexedDB.open("bean.film.1", 1);
    req.onupgradeneeded = () =>
      req.result.createObjectStore("film", { keyPath: "id" });
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  }).catch((e) => {
    db = null;
    throw e;
  }));
}
async function request(mode, run) {
  const conn = await open();
  return new Promise((resolve, reject) => {
    const tx = conn.transaction("film", mode),
      req = run(tx.objectStore("film"));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = tx.onabort = () =>
      reject(
        Error(
          tx.error?.name === "QuotaExceededError"
            ? "Browser storage is full. Export and delete some matches."
            : "Could not open saved matches. Check browser storage.",
        ),
      );
  });
}
// shortcut: reads every film at once, page by driver past a few hundred matches.
export const films = async () =>
  (await request("readonly", (s) => s.getAll())).sort((a, b) => b.at - a.at);
export const keep = (rec) => request("readwrite", (s) => s.put(rec));
export const discard = (id) => request("readwrite", (s) => s.delete(id));

// A shared file comes from another computer. Rebuild each match from checked
// values so nothing else in the file reaches the page.
const text = (v, n = 40) => String(v ?? "").slice(0, n);
const num = (v, lo, hi) => {
  if (!Number.isFinite(v) || v < lo || v > hi)
    throw Error("This file has a value outside the expected range.");
  return v;
};
export function check(r) {
  if (r?.v !== 1 || !/^[\w-]{8,64}$/.test(r.id))
    throw Error("This is not a BEAN match file.");
  const base = {
    v: 1,
    id: r.id,
    at: num(r.at, 0, 1e14),
    driver: text(r.driver) || "Unknown",
  };
  if (r.source === "frsim")
    return {
      ...base,
      source: "frsim",
      game: text(r.game),
      us: num(r.us, 0, 5000),
      them: num(r.them, 0, 5000),
      cycles: num(r.cycles, 0, 500),
      defended: !!r.defended,
    };
  if (
    !Object.hasOwn(fields, r.game) ||
    r.robots?.length !== 6 ||
    !Array.isArray(r.frames) ||
    !r.frames.length ||
    r.frames.length > 5000
  )
    throw Error("This match file is incomplete.");
  const point = (p) => ({ x: num(p.x, -20, 20), y: num(p.y, -20, 20) });
  return {
    ...base,
    source: "playground",
    game: r.game,
    seat: num(Math.trunc(r.seat), -1, 5),
    first: num(r.first, 0, 1),
    score: [0, 1].map((t) => num(r.score?.[t], -5000, 5000)),
    obstacles: (r.obstacles || [])
      .slice(0, 200)
      .map((o) => ({ ...point(o), r: num(o.r, 0, 5) })),
    robots: r.robots.map((b) => ({
      id: text(b.id),
      name: text(b.name, 80),
      type: text(b.type, 12),
      level: num(b.level, 0, 3),
      role: text(b.role, 12),
      cap: num(b.cap, 1, 1000),
      speed: num(b.speed, 0.1, 20),
      s: b.s < 0 ? -1 : 1,
      hits: num(b.hits, 0, 5000),
      tries: num(b.tries, 0, 5000),
      earned: num(b.earned, -5000, 5000),
      end: num(b.end, 0, 500),
      dock: b.dock ? point(b.dock) : null,
    })),
    frames: r.frames.map((f) => {
      if (f?.length !== length)
        throw Error("This match file has a damaged frame.");
      return f.map((v) => num(v, -5000, 5000));
    }),
    ...(r.piles && {
      piles: Array.from(r.piles, (row) => {
        if (typeof row !== "string" || !/^[0-9a-z]{153}$/.test(row))
          throw Error("This match file has a damaged frame.");
        return row;
      }).slice(0, r.frames.length),
    }),
  };
}
