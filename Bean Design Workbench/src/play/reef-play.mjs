// REEFSCAPE. Manual `5.7, 5.6 and 6.5.1. Metres, seconds, world Z up.
// Chute exit velocity, spin, capture windows, rebound and wrist offsets
// are simulation estimates. The receiving robot is never the projectile target.
import { judgeReefDislodgement } from "./referee.mjs";
const { abs, sin, cos, hypot, PI } = Math;
export const pipeR = 0.05715,
  pipeHalf = 0.1508125,
  ballR = 0.206375;
const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
export function mouthSign(b) {
  return b.manta || ["op25", "undertow", "baja25", "kit25"].includes(b.m.id)
    ? -1
    : 1;
}
export function stationRequest(m, b) {
  if (b.load || b.acquire || b.mode !== "coral" || !m.supply[b.team])
    return false;
  const s = b.s,
    k = Math.sign(b.y) || 1,
    nx = 0.614 * s,
    ny = 0.7893187 * k;
  const dx = 7.92 * s - b.x,
    dy = 3.39 * k - b.y;
  const d = dx * nx + dy * ny,
    l = dx * ny - dy * nx;
  if (d < 0.3 || d > 1.91 || abs(l) > 1.25) return false;
  const key = s + ":" + k,
    clock = (m.stationClock ??= {});
  const ground = b.ground || d > 1.16;
  if ((clock[key] ?? 0) > m.t) {
    b.action = "Station · reloading";
    return true;
  }
  // Project the chosen lane onto the 76-inch opening. The floor pass
  // clears the receiving bumper along a neighbouring lane at close range.
  const slip = ground && d < 1.35 ? (l > 0 ? -0.68 : 0.68) : 0;
  const t = clamp(l + slip, -0.76, 0.76),
    v = ground ? 2.82 : 1.37;
  const x = 7.92 * s - 0.177 * nx + t * ny,
    y = 3.39 * k - 0.177 * ny - t * nx;
  const p = m.drop(
    x,
    y,
    "coral",
    b.team,
    -nx * v,
    -ny * v,
    1.047,
    ground ? 0.24 : -0.57,
  );
  p.chute = { start: m.t, ground, key };
  p.body.setRotation(
    {
      x: 0,
      y: 0,
      z: sin(Math.atan2(ny, nx) / 2),
      w: cos(Math.atan2(ny, nx) / 2),
    },
    true,
  );
  p.body.setAngvel({ x: -ny * 3, y: nx * 3, z: (m.rand() - 0.5) * 1.1 }, true);
  m.physics.read(p);
  clock[key] = m.t + 1.14;
  m.supply[b.team]--;
  b.action = ground ? "Station · floor pass" : "Station · chute";
  m.log(b, b.action);
  return true;
}
export function receive(m) {
  for (const p of [...m.pieces]) {
    if (!p.chute || !p.body) continue;
    if (p.z < 0.34 || m.t - p.chute.start > 1.1) {
      delete p.chute;
      continue;
    }
    if (p.chute.ground || p.z > 1.03) continue;
    for (const b of m.bots) {
      if (
        b.load ||
        b.team !== p.team ||
        !b.intaking ||
        b.mode !== "coral" ||
        b.ground ||
        b.fold ||
        b.placing ||
        b.engaged
      )
        continue;
      const dx = p.x - b.x,
        dy = p.y - b.y,
        side = dy * cos(b.a) - dx * sin(b.a);
      const along = mouthSign(b) * (dx * cos(b.a) + dy * sin(b.a));
      if (along < 0.17 || along > b.hx + 0.082 || abs(side) > 0.245) continue;
      if (mouthSign(b) * (p.vx * cos(b.a) + p.vy * sin(b.a)) > -0.36) continue;
      p.caught = true;
      m.takePiece(b, p);
      if (!p.body) {
        b.action = "Station · caught";
        break;
      }
      p.caught = false;
    }
  }
}
// Continuous tangent coordinate on a reef face. The L1 approach can
// slide across the whole face independently of the L2–4 branch indices.
export function troughPoint(b, p) {
  const c = cos(p.a),
    s = sin(p.a),
    x = b.s * 4.28;
  const u = clamp(b.y * c - (b.x - x) * s, -0.286, 0.286);
  return { x: x + 0.711 * c - u * s, y: 0.711 * s + u * c, u };
}
export function dispense(m, b, f) {
  const { p } = f,
    c = cos(p.a),
    s = sin(p.a),
    spot = troughPoint(b, p);
  // Release over the bumper and let the tube fall against the lip.
  // No snap to an end pose, reservation slot or conversion into a decal.
  const d = Math.max(
    0.936,
    Math.min(1.31, (b.x - b.s * 4.28) * c + b.y * s - 0.51),
  );
  const x = spot.x + (d - 0.711) * c,
    y = spot.y + (d - 0.711) * s;
  const z = Math.max(0.599, Math.min(0.765, f.z0 + 0.035));
  const t = (0.39 + Math.sqrt(0.39 ** 2 + 19.62 * (z - 0.428))) / 9.81;
  const speed = (d - 0.7) / t;
  const q = m.drop(
    x,
    y,
    "coral",
    b.team,
    b.vx - c * speed,
    b.vy - s * speed,
    z,
    0.39,
  );
  const a = b.a;
  q.body.setRotation({ x: 0, y: 0, z: sin(a / 2), w: cos(a / 2) }, true);
  q.body.setAngvel({ x: 1.9 * s, y: -1.9 * c, z: b.omega }, true);
  q.pending = f;
  q.settle = 0;
  q.birth = m.t;
  m.physics.read(q);
  f.handoff = 0.135;
}
// Only actual trough contact, or support by a tube touching the trough,
// counts. Keep scored bodies in the solver to prevent subsequent overlap.
export function judgeTroughs(physics) {
  const m = physics.m,
    all = m.pieces.filter((p) => p.type === "coral" && p.body && p.pending);
  if (!all.length) return;
  const direct = new Set(),
    onRobot = new Set(),
    touch = new Map();
  for (const p of all) {
    if (p.z < 0.27 || p.z > 0.86) continue;
    const set = new Set();
    touch.set(p, set);
    for (let j = 0; j < p.body.numColliders(); j++) {
      const col = p.body.collider(j);
      physics.world.contactPairsWith(col, (other) => {
        const fixed = physics.troughs.get(other.handle),
          body = other.parent();
        const tube = body && physics.ballBodies.get(body.handle);
        const bot =
          physics.vehicles.get(other.handle) ||
          (!tube &&
            body &&
            m.bots.find((b) => b.upper?.handle === other.handle));
        if (fixed !== p.team && !bot && !tube?.pending) return;
        let supported = false;
        physics.world.contactPair(col, other, (manifold) => {
          for (let i = 0; i < manifold.numContacts(); i++)
            if (manifold.contactDist(i) < 0.003) supported = true;
        });
        if (!supported) return;
        if (fixed === p.team) direct.add(p);
        if (bot?.team === p.team) onRobot.add(p);
        else if (bot && p.counted && !p.dislodged)
          p.opponentTouch = { bot, tick: m.ticks };
        if (tube?.pending && tube !== p && tube.z < p.z) set.add(tube);
      });
    }
  }
  for (const p of all) {
    const f = p.pending,
      b = f.b;
    const ok =
      !onRobot.has(p) &&
      (direct.has(p) || [...(touch.get(p) || [])].some((q) => direct.has(q)));
    if (ok && hypot(p.vx, p.vy, p.vz) < 0.38) p.settle++;
    else if (!ok) p.settle = 0;
    if (!p.counted && p.settle >= 5) {
      p.counted = true;
      f.hit = true;
      f.body = p.body;
      f.liveTube = p;
      f.guided = false;
      f.value = m.t <= m.g.auto ? 3 : 2;
      m.land(f);
    }
    if (p.counted) {
      Object.assign(f, { x: p.x, y: p.y, z: p.z, q: p.q });
      p.dislodged = ok ? 0 : (p.dislodged || 0) + 1;
      if (p.dislodged < 9) continue;
      // Credit G410 only where solver contact immediately preceded the
      // nine-frame loss of support. Never blame a nearby defender by distance.
      if (p.opponentTouch && m.ticks - p.opponentTouch.tick <= 12)
        judgeReefDislodgement(m, p.opponentTouch.bot, b);
      delete p.opponentTouch;
      p.counted = false;
      b.hits--;
      m.placed.splice(m.placed.indexOf(f), 1);
      m.award(b, -f.value, "L1 dislodged");
    }
    if (!p.counted && p.z < 0.235) {
      delete p.pending;
      b.misses++;
      m.log(b, "Trough miss");
    }
  }
}
