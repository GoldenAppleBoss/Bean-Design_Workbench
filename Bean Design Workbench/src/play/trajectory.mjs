// Geometric path and backwards braking pass shared with the route preview.
// A curve never cuts across a score, a pickup reversal, or a turn-in-place.
const { hypot, min, max, sqrt, abs } = Math;
const length = (a, b) => hypot(b.x - a.x, b.y - a.y);
const lerp = (a, b, t) => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});
export function profile(points, bot) {
  const fuel = bot.m.game === "rebuilt",
    hh = bot.m.game === "heist";
  const path = [points[0]],
    maxA = (
      fuel
        ? [4.7, 5.8, 6.7, 7.6]
        : hh
          ? [4.05, 4.9, 5.5, 6]
          : [4.1, 5.05, 5.72, 6.32]
    )[bot.level || 0];
  for (let i = 1; i < points.length; i++) {
    let a = points[i - 1],
      p = points[i],
      b = points[i + 1];
    if (!b || !["drive", "collect"].includes(p.cmd)) {
      path.push(p);
      continue;
    }
    const l = length(a, p),
      r = length(p, b);
    const dot =
      ((p.x - a.x) * (b.x - p.x) + (p.y - a.y) * (b.y - p.y)) / (l * r || 1);
    if (dot < -0.38 || min(l, r) < 0.14) {
      path.push(p);
      continue;
    }
    let speed = min(3.86, sqrt(max(0.12, ((1 + dot) * 2.24) / (1.015 - dot))));
    if (dot > 0.982) {
      p.pass = speed;
      path.push(p);
      continue;
    }
    let cut = min(l * 0.34, r * 0.34, 0.48);
    let u = lerp(p, a, cut / l),
      v = lerp(p, b, cut / r);
    speed = min(speed, sqrt(maxA * cut * sqrt((1 + dot) / (1 - dot))));
    for (const t of [0, 0.33, 0.67, 1]) {
      const q = lerp(lerp(u, p, t), lerp(p, v, t), t);
      path.push({ ...p, ...q, pass: speed, curve: true });
    }
  }
  for (let i = path.length - 1; i > 0; i--) {
    const p = path[i],
      next = path[i + 1],
      prev = path[i - 1];
    p.ds = length(prev, p);
    p.v = 0;
    if (p.pass)
      p.v = min(p.pass, next.limit, sqrt(next.v ** 2 + 2 * maxA * next.ds));
    p.limit = min(
      bot.autoSpeed || bot.speed,
      p.cmd === "collect"
        ? fuel
          ? bot.pickSpeed || 3.31
          : hh
            ? 2.34
            : 2.48
        : p.trench
          ? 4.1
          : p.cmd === "station"
            ? 3.7
            : fuel
              ? 4.99
              : hh
                ? 3.91
                : 4.12,
    );
    p.decel = maxA;
    p.v = min(p.v, p.limit);
  }
  return path;
}
export function followSegment(b, node, r, dx, dy) {
  // Advancing on the tangent plane avoids stopping to chase a sampled point.
  const prev = b.plan[b.stage - 1];
  let prog = (dx * (node.x - prev.x) + dy * (node.y - prev.y)) / (node.ds || 1);
  if (node.v && (r < 0.073 || (prog < 0.013 && r < 0.34))) return true;
  const speed = min(
    node.limit,
    sqrt(
      node.v ** 2 + 2 * node.decel * max(0, r - 0.014) + min(0.014, r) * 0.17,
    ),
    node.v + r * 6.5,
  );
  let x = dx,
    y = dy;
  if (node.v) {
    const next = b.plan[b.stage + 1],
      lead = min(next.ds, 0.06 + speed * 0.066);
    const blend = min(1, max(0, 1 - prog / 0.38));
    x += ((next.x - node.x) * lead * blend) / (next.ds || 1);
    y += ((next.y - node.y) * lead * blend) / (next.ds || 1);
  }
  const n = hypot(x, y) || 1;
  b.requestX = (speed * x) / n;
  b.requestY = (speed * y) / n;
  return false;
}
