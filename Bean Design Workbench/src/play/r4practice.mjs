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
    throw Error("Choose a fresh R4B match for the two-Seed practice lane");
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
