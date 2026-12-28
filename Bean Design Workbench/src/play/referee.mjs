// One referee per match. Observe the solver at its substep rate, assess
// counts once per control tick, and keep score in a single event ledger.
import { gap } from "./referee-geometry.mjs";
import {
  atTower,
  rebuiltRobot,
  rebuiltPair,
  rebuiltTeam,
  markRelease,
  checkEntry,
  checkEjection,
} from "./rebuilt-rules.mjs";
import {
  seasonRobot,
  seasonPair,
  seasonTeam,
  seasonZone,
  seasonRelease,
} from "./season-rules.mjs";
const { hypot, max } = Math;
export const tariffs = {
  crystal: [5, 15],
  beforecore: [5, 11],
  heist: [25, 50],
  reef: [2, 6],
  rebuilt: [5, 15],
};
export const label = (m, major) =>
  m.key === "heist"
    ? major
      ? "Technical foul"
      : "Foul"
    : major
      ? "Major"
      : "Minor";
export const clearTicks = (key) => (key === "rebuilt" ? 90 : 181);
const feet6 = 1.8288;
export function officials(m) {
  m.penalties = [];
  m.foulPoints = [0, 0];
  m.protectedPoints = [0, 0];
  m.ref = {
    pairs: new Map(),
    pins: new Map(),
    blocked: new Set(),
    blocks: new Map(),
    shared: new Map(),
    returns: new Set(),
  };
}
export function tally(m) {
  m.foulPoints = [0, 0];
  m.protectedPoints = [0, 0];
  for (const b of m.bots) {
    b.infractions = 0;
    b.protectedEnd = 0;
  }
  for (const f of m.penalties) {
    m.foulPoints[f.credit] += f.points;
    for (const b of m.bots) {
      if (f.members ? f.members.includes(b.i) : b.i === f.i) b.infractions++;
      if (f.endFloor && b.i === f.victim)
        b.protectedEnd = max(b.protectedEnd, f.endFloor);
    }
  }
  for (const b of m.bots)
    m.protectedPoints[b.team] += max(0, b.protectedEnd - (b.end || 0));
  m.ref.retally = false;
}
function penalty(
  m,
  b,
  rule,
  reason,
  major = false,
  victim = null,
  endFloor = 0,
  options = {},
) {
  const f = {
    id: m.penalties.length + 1,
    i: b.i,
    team: b.team,
    credit: 1 - b.team,
    rule,
    reason,
    major,
    points: options.points ?? tariffs[m.key][+major],
    time: m.t,
    tick: m.ticks,
    auto: m.ticks <= m.g.auto * 60 && !m.done,
    victim: victim?.i,
    endFloor,
    ...options,
  };
  m.penalties.push(f);
  tally(m);
  m.log(
    b,
    rule +
      " · " +
      reason +
      (f.points ? " · " + (f.credit ? "Blue" : "Red") + " +" + f.points : "") +
      (f.card ? " · " + f.card + " card" : ""),
  );
  if (m.events?.[0]) m.events[0].penaltyId = f.id;
  return f;
}
export const judgeHubEntry = (m, f) => checkEntry(m, f, penalty);
export function judgeReefDislodgement(m, b, v) {
  if (!m.demo && !m.done)
    penalty(m, b, "G410", "Coral removed · Coral RP", true, v);
}
export const judgeEjection = (m, p) => checkEjection(m, p, penalty);
export function judgeRelease(m, f) {
  if (m.demo || m.done) return;
  if (m.key === "rebuilt") markRelease(m, f);
  else seasonRelease(m, f, penalty);
}
export function protectedZone(m, b) {
  if (m.key !== "rebuilt") return seasonZone(m, b);
  if (atTower(m, b)) return "Tower";
}

// The roller is gated against fresh returns. A direct catch still occurs
// if a returning ball rests on a chassis, or a driver deliberately parks
// a powered collector below the outlets and redirects a stream.
function judgeReturn(m, b, p) {
  if (!p.fromHub || p.z <= p.r + 0.01 || m.demo) return;
  const now = m.ticks;
  if (p.firstRobot != null && p.firstRobot !== b.i) {
    p.fromHub = false;
    return;
  }
  p.firstRobot = b.i;
  if (now - p.lastTouch > 1 || p.lastTouch == null) p.since = now;
  p.lastTouch = now;
  const held = now - p.since >= 180;
  const parked =
    hypot(b.vx, b.vy) < 0.25 &&
    b.intaking &&
    Math.abs(Math.abs(b.x) - 2.65) < 0.8 &&
    Math.abs(b.y) < 0.93;
  if (parked && p.redirector !== b.i) {
    p.redirector = b.i;
    if (now - (b.catchLast ?? -Infinity) > 60) b.catchCount = 0;
    b.catchCount++;
    b.catchLast = now;
  }
  if ((held || (parked && b.catchCount >= 3)) && !p.returnCalled) {
    p.returnCalled = true;
    if (now - (b.catchCall ?? -Infinity) > 60) {
      const repeat = !held && b.redirected;
      penalty(
        m,
        b,
        "G408",
        held
          ? "Caught hub return"
          : repeat
            ? "Repeated redirection"
            : "Redirected returns · warning",
        !held,
        null,
        0,
        repeat ? { card: "Yellow" } : {},
      );
      if (!held) b.redirected = true;
    }
    b.catchCall = now;
  }
}

// A floor bounce, loose ball or other field contact ends direct-return
// status. Inspect only fresh hub outputs, before assigning robot contact.
function checkReturns({ world, m }) {
  const returns = m.ref.returns;
  const inspect = (p) => {
    const col = p.body.collider(0);
    world.contactPairsWith(col, (other) => {
      const robot = m.bots.find(
        (b) =>
          b.col.handle === other.handle ||
          b.upper?.handle === other.handle ||
          b.extension?.handle === other.handle,
      );
      if (robot) return;
      world.contactPair(col, other, (mf) => {
        for (let i = 0; i < mf.numContacts(); i++)
          if (mf.contactDist(i) <= 0.001) {
            p.fromHub = false;
            p.aimed = false;
          }
      });
    });
  };
  for (const p of returns) {
    if (p.fromHub && p.body) inspect(p);
    if (!p.fromHub || !p.body) returns.delete(p);
  }
  for (const f of m.flights)
    if (f.aimed && !f.struck && f.body && f.age <= 0.55) inspect(f);
}

// Manual aim must repeatedly line up with and hit the same opponent.
// A single hit, an assisted shot, a ferry or a ricochet is insufficient.
function targetedShot(m, v, p) {
  const b = p.b;
  if (!p.aimed || p.struck || b.team === v.team || p.age > 0.55) return;
  p.struck = true;
  const [x, y] = p.origin,
    [vx, vy] = p.velocity,
    speed = hypot(vx, vy);
  const dx = v.x - x,
    dy = v.y - y;
  if (
    speed < 2 ||
    dx * vx + dy * vy <= 0 ||
    Math.abs(dx * vy - dy * vx) > 0.24 * speed
  )
    return;
  if (b.targeted !== v.i || m.ticks - b.targetTick > 60) {
    b.targeted = v.i;
    b.targetHits = 0;
  }
  b.targetTick = m.ticks;
  if (++b.targetHits === 3)
    penalty(m, b, "G404", "Targeting an opponent", true, v);
}

function restraint(m, b, v, nx, ny) {
  if (v.engaged || v.locked || hypot(v.vx, v.vy) > 0.51) return;
  const backed = v.barriers?.some((n) => n.x * nx + n.y * ny > 0.51);
  const drive = b.requestX * nx + b.requestY * ny;
  const stopped =
    hypot(v.vx, v.vy) < 0.22 && drive > 0.62 && hypot(b.vx, b.vy) < 0.35;
  // Distinguish a moving bump from a hold. The victim's steering command
  // is deliberately irrelevant. A parked robot can keep an existing hold.
  const key = b.i * 6 + v.i,
    pins = m.ref.pins;
  if (!backed && (m.key === "heist" || !stopped)) return;
  if (drive <= 0.16 && !(backed && pins.has(key))) return;
  let p = pins.get(key);
  if (!p) {
    p = {
      b,
      v,
      bx: b.x,
      by: b.y,
      vx: v.x,
      vy: v.y,
      ticks: 0,
      next: m.key === "beforecore" ? 901 : 181,
      separated: 0,
      moved: 0,
      absent: 0,
    };
    pins.set(key, p);
  }
  p.held = true;
}
function countPins(m) {
  const hh = m.key === "heist",
    bio = m.key === "beforecore";
  const pinned = new Set();
  if (!hh) for (const p of m.ref.pins.values()) if (p.held) pinned.add(p.v.i);
  for (const [id, p] of m.ref.pins) {
    const { b, v } = p;
    if (pinned.has(b.i)) {
      m.ref.pins.delete(id);
      continue;
    }
    const held = p.held;
    p.held = false;
    p.absent = held ? 0 : p.absent + 1;
    // A brief shove alone should never initiate a count through the clear.
    if (!held && (hh ? p.absent > 3 : p.ticks < 12)) {
      m.ref.pins.delete(id);
      continue;
    }
    if (!hh) {
      const apart = gap(b, v) >= feet6 - 1e-8;
      const moved =
        hypot(b.x - p.bx, b.y - p.by) >= feet6 - 1e-8 ||
        hypot(v.x - p.vx, v.y - p.vy) >= feet6 - 1e-8;
      p.separated = apart ? p.separated + 1 : 0;
      p.moved = moved ? p.moved + 1 : 0;
      const clear = max(p.separated, p.moved),
        limit = clearTicks(m.key);
      if (clear >= limit) {
        m.ref.pins.delete(id);
        continue;
      }
      if (clear) {
        b.pinClear = max(b.pinClear, (limit - clear) / 60);
        continue;
      }
    }
    if (!held && hh) continue;
    b.pinClock = max(b.pinClock, ++p.ticks / 60);
    if (p.ticks === p.next) {
      if (!bio)
        penalty(
          m,
          b,
          hh ? "G11" : m.key === "reef" ? "G425" : "G418",
          p.next === 181 ? "Pin over 3 s" : "Continued pin",
          hh || p.next > 181,
          v,
        );
      if (!hh && p.ticks === 901)
        penalty(m, b, "G211", "Pin over 15 s", false, v, 0, {
          card: "Yellow",
          points: 0,
        });
      p.next = hh || bio ? Infinity : p.next + 180;
    }
  }
}
function recordPair(m, b, v, nx, ny, s, pair) {
  if (m.key === "rebuilt") rebuiltPair(m, b, v, s, penalty, pair);
  else seasonPair(m, b, v, s, penalty, pair);
  if (!pair.indirect) restraint(m, b, v, nx, ny);
}
export function officiate(m, contacts) {
  if (m.demo || m.done) return;
  const r = m.ref,
    rebuilt = m.key === "rebuilt";
  for (const b of m.bots) {
    b.pinClock = b.pinClear = 0;
    if (rebuilt) rebuiltRobot(m, b, penalty);
    else seasonRobot(m, b, penalty);
  }
  for (const s of r.pairs.values()) s.gap++;
  for (const pair of contacts) {
    const { b, v, nx, ny } = pair;
    if (b.team === v.team) continue;
    const id = b.i * 6 + v.i;
    if (!r.pairs.has(id)) r.pairs.set(id, { forward: {}, reverse: {} });
    const s = r.pairs.get(id);
    s.gap = 0;
    recordPair(m, b, v, nx, ny, s.forward, pair);
    recordPair(m, v, b, -nx, -ny, s.reverse, pair);
  }
  for (const [id, p] of r.pairs) if (p.gap > 3) r.pairs.delete(id);
  countPins(m);
  for (const team of [0, 1]) {
    if (rebuilt) rebuiltTeam(m, team, penalty);
    else seasonTeam(m, team, penalty);
  }
  if (r.retally || m.protectedPoints[0] || m.protectedPoints[1]) tally(m);
}

// Only simultaneous contact with the same ball bridges a pair. Do not
// chain a row of loose fuel or combine contacts from different substeps.
function observePiece(physics, b, partCol, col, part) {
  const { m, world, pairs, ballBodies } = physics;
  const parent = col.parent(),
    p = parent && ballBodies.get(parent.handle);
  if (!p || (m.key === "rebuilt" && !p.fromHub && !p.aimed && m.left > 30))
    return;
  let touching = false;
  world.contactPair(partCol, col, (mf) => {
    for (let i = 0; i < mf.numContacts(); i++)
      if (mf.contactDist(i) <= 0.012) touching = true;
  });
  if (!touching) return;
  if (p.aimed && !m.demo) targetedShot(m, b, p);
  if (p.fromHub) judgeReturn(m, b, p);
  if (m.key === "rebuilt" && m.left > 30) return;
  const group = m.ref.shared.get(parent.handle) || [];
  for (const u of group) {
    if (b.team === u.team) continue;
    const [a, v] = b.i < u.i ? [b, u] : [u, b],
      id = a.i * 6 + v.i;
    if (!pairs.has(id))
      pairs.set(id, { b: a, v, nx: 0, ny: 0, indirect: true, part });
  }
  if (!group.includes(b)) group.push(b);
  m.ref.shared.set(parent.handle, group);
}
export function sampleContacts(physics, disabled, part, substeps) {
  const { world, vehicles, m, pairs } = physics;
  if (m.key === "rebuilt") checkReturns(physics);
  for (const b of m.bots) {
    if (!part) b.barriers = [];
    b.wallNormals = [];
    b.pressure = (b.pressure || []).filter(
      (p) => (p.missing += 1 / substeps) < 5,
    );
    if (disabled) b.pinClock = b.pinClear = 0;
  }
  if (disabled || (m.demo && m.key !== "rebuilt")) {
    if (disabled) {
      m.ref.pairs.clear();
      m.ref.pins.clear();
      m.ref.blocks.clear();
      m.ref.defenders = null;
    }
    return;
  }
  m.ref.shared.clear();
  const observe =
    !m.demo &&
    (m.key === "rebuilt" ||
      m.key === "reef" ||
      (m.key === "beforecore" && m.left <= 20));
  for (const b of m.bots) {
    const parts = [b.col];
    if (b.extension?.collisionGroups()) parts.push(b.extension);
    if (observe && b.upper) parts.push(b.upper);
    for (const partCol of parts)
      world.contactPairsWith(partCol, (col) => {
        const v = vehicles.get(col.handle);
        if (!v && col.parent()) {
          if (observe) observePiece(physics, b, partCol, col, part);
          return;
        }
        if (partCol === b.upper || (v && b.i >= v.i)) return;
        let best = Infinity,
          n,
          point;
        world.contactPair(partCol, col, (mf, flipped) => {
          if (!mf.numSolverContacts()) return;
          for (let i = 0; i < mf.numContacts(); i++)
            if (mf.contactDist(i) < best) {
              best = mf.contactDist(i);
              const u = mf.normal(),
                k = flipped ? -1 : 1;
              n = { x: k * u.x, y: k * u.y };
              if (v) point = mf.solverContactPoint(0);
            }
        });
        if (!n || best > 0.024) return;
        b.barriers.push(n);
        if (!v) {
          if (partCol === b.extension) n.depth = Math.max(0, -best);
          b.wallNormals.push(n);
          return;
        }
        if (m.demo) return;
        v.barriers.push({ x: -n.x, y: -n.y });
        const pairId = b.i * 6 + v.i,
          old = pairs.get(pairId);
        if (old?.part === part && !old.indirect) return;
        pairs.set(pairId, {
          b,
          v,
          nx: n.x,
          ny: n.y,
          x: point.x,
          y: point.y,
          part,
        });
        for (const [self, other, k] of [
          [b, v, 1],
          [v, b, -1],
        ]) {
          let p = self.pressure.find((x) => x.i === other.i);
          if (!p) {
            p = { i: other.i, age: 0 };
            self.pressure.push(p);
          }
          p.missing = 0;
          p.age += 1 / substeps;
          p.nx = n.x * k;
          p.ny = n.y * k;
        }
      });
  }
  if (!m.demo && part === substeps - 1) officiate(m, pairs.values());
}
