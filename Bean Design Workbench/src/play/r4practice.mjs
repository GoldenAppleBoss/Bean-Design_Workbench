// A repeatable practice lane on the real field. The setup owns initial poses
// only. From the first tick onward these are ordinary drive and button inputs.
import { syncPayload } from "./drive.mjs";
const { PI, cos, sin, hypot } = Math;
export function lane(
  m,
  {
    degrees = 0,
    slot = 0,
    spacing = 0.86,
    first = 1.04,
    speed = 0.62,
    forward = 0.88,
    dx = 0.82,
    dy = 0.7,
    yaw = 0,
    offset = 0,
  } = {},
) {
  const b = m.bots[slot],
    r = b.r4;
  if (!r || m.ticks)
    throw Error("Choose a fresh R4F match for the two-Seed practice lane");
  const blue = b.team === 1,
    side = blue ? -1 : 1;
  const a = (degrees * PI) / 180,
    c = cos(a),
    s = sin(a);
  // Each alliance owns a different aperture. Center the same crossing
  // relative to that aperture, including the 1.0414 m offset on Blue.
  const north = m.goals.find((g) => g.team === 0 && g.side === 1);
  const port = m.goals.find((g) => g.team === b.team && g.side === side);
  const run = first + spacing - 0.66,
    X = port.x + side * (dx - north.x) + (0.194 - run) * c,
    Y = side * dy + (0.194 - run) * s;
  // Bench isolation. Return the preload and debit both floor pieces.
  m.ticks = 1080;
  m.t = 15;
  m.human = () => {};
  const drive = m.drive.bind(m);
  m.drive = (o, u) => {
    if (o === b) drive(o, u);
  };
  for (const o of m.bots) if (o !== b) o.body.setEnabled(false);
  m.supply[b.team] += b.load;
  r.pickup.seeds.length = 0;
  r.pickup.events.length = 0;
  r.seeds.length = 0;
  b.load = 0;
  syncPayload(b);
  b.body.setTranslation({ x: X, y: Y, z: 0.134 }, true);
  b.body.setRotation({ x: 0, y: 0, z: sin(a / 2), w: cos(a / 2) }, true);
  Object.assign(b, { x: X, y: Y, a });
  const ids = [first, first + spacing].map((d) => {
    m.supply[b.team]--;
    const p = m.drop(
      X + c * d - s * offset,
      Y + s * d + c * offset,
      0.07366,
      0,
      0,
      0,
      b.team,
    );
    p.q = { x: 0, y: 0, z: sin((a + yaw) / 2), w: cos((a + yaw) / 2) };
    p.body.setRotation(p.q, true);
    return p.id;
  });
  let count = 0;
  function control() {
    const cross = r.events.some((p) => p.what === "mouth" && p.id === ids[1]);
    const v = b.mouth === 1 ? forward : 0;
    return {
      intake: !cross,
      x: (cross ? side * speed : c * v) / b.m.speed,
      y: cross ? 0 : (s * v) / b.m.speed,
      hood: cross,
      score: cross,
      special: count++ === 0 || (blue && count === 2),
    };
  }
  return { b, r, ids, control };
}

// A driver trace for the half-speed test, separate from live controls.
// Only the initial lane setup places bodies. Feed stays pressed through
// both shots. The optional lane change rotates the stick at constant throw.
export function crossing(m, slot = 0, weave = false) {
  const b = m.bots[slot],
    side = b.team === 1 ? -1 : 1;
  const run = lane(m, {
    slot,
    speed: b.m.speed / 2,
    degrees: side === 1 ? 17 : -163,
    dx: -3.94,
    dy: -1.24,
  });
  let start;
  function control() {
    const u = run.control();
    if (!u.score) return u;
    const clock = run.r.h.clock;
    start ??= clock;
    const t = (clock - start - 1.965) / 0.635;
    const steer = weave && t >= 0 && t <= 1 ? -45 * sin(t * 2 * PI) : 0;
    const angle = ((20 + steer) * PI) / 180;
    u.x = side * 0.5 * cos(angle);
    u.y = side * 0.5 * sin(angle);
    return u;
  }
  return { ...run, control };
}

// Independent full-stick intake run. Initial conditions only. No body is moved
// after the first input. The driver releases the stick five ticks past entry
// or after the 1.65 s straight, even on a failed pickup.
export function sprint(m, slot = 0, yaw = 0, offset = 0) {
  const dir = m.bots[slot].team === 1 ? -1 : 1;
  const run = lane(m, {
    degrees: dir === 1 ? 0 : 180,
    slot,
    first: 3.85,
    spacing: 1.58,
    dy: 0.52,
    dx: -0.95,
    offset,
    yaw,
  });
  const { b, r, ids } = run;
  let ticks = 0,
    last;
  const mouths = () => r.events.filter((e) => e.what === "mouth");
  function control() {
    if (mouths().length >= 2) last ??= ticks;
    const forward = ticks < 99 && (last === undefined || ticks - last < 5);
    ticks++;
    return { intake: true, x: forward ? dir : 0, y: 0, speed: 1 };
  }
  function result() {
    const incoming = mouths();
    const staged = r.pickup.seeds[0];
    const held =
      b.load === 2 &&
      r.h.p?.fieldId === ids[0] &&
      staged?.fieldId === ids[1] &&
      staged.x < 0.28;
    const ok =
      !!held &&
      r.h.phase !== "Fault" &&
      incoming.length === 2 &&
      incoming.every(
        (e, i) => e.id === ids[i] && e.speed >= b.m.speed - 0.01,
      ) &&
      !r.events.some((e) => e.what === "return");
    const text =
      (ok
        ? "2/2 queued"
        : r.h.phase === "Fault"
          ? r.h.reason
          : "Queue incomplete") +
      " · " +
      incoming.map((e) => e.speed.toFixed(3) + " m/s").join(" and ");
    return {
      ok,
      text,
      done: r.h.phase === "Fault" || ticks >= 340 || (ok && ticks - last > 65),
    };
  }
  return { ...run, control, result };
}
