// Metres. Project the full, oriented bumper footprint onto a field axis.
const { abs, cos, sin, PI, max, hypot } = Math;
export const reach = (b, a) =>
  abs(cos(b.a - a)) * b.hx + abs(sin(b.a - a)) * b.hy;
export function rect(b, x, y, hx, hy) {
  const dx = b.x - x,
    dy = b.y - y;
  return [0, PI / 2, b.a, b.a + PI / 2].every(
    (a) =>
      abs(dx * cos(a) + dy * sin(a)) <=
      hx * abs(cos(a)) + hy * abs(sin(a)) + reach(b, a),
  );
}
// Closest bumper-to-bumper distance. Centre distance minus projected
// radii is inaccurate for a robot approaching the end of a long edge.
function cornerGap(a, b) {
  const c = cos(a.a),
    s = sin(a.a),
    u = cos(b.a),
    v = sin(b.a);
  let d = Infinity;
  for (const x of [-a.hx, a.hx])
    for (const y of [-a.hy, a.hy]) {
      const dx = a.x + x * c - y * s - b.x,
        dy = a.y + x * s + y * c - b.y;
      d = Math.min(
        d,
        hypot(
          max(0, abs(dx * u + dy * v) - b.hx),
          max(0, abs(dy * u - dx * v) - b.hy),
        ),
      );
    }
  return d;
}
export const gap = (a, b) => Math.min(cornerGap(a, b), cornerGap(b, a));

// Confirm sustained closure, then issue ONE alliance call per incident
// and repeat interval. Swapping a blocker doesn't buy a new grace period.
export function trackBlockade(
  m,
  team,
  group,
  rule,
  reason,
  penalty,
  repeat = 180,
  confirm = 45,
) {
  const blocks = m.ref.blocks,
    key = team + ":" + rule;
  if (group.length < 2) {
    blocks.delete(key);
    return;
  }
  const state = blocks.get(key) || { ticks: 0, next: confirm, team };
  blocks.set(key, state);
  state.members = group.map((b) => b.i);
  state.reason = reason;
  if (++state.ticks >= state.next) {
    penalty(m, group[0], rule, reason, true, null, 0, {
      members: state.members,
    });
    state.next += repeat;
  }
}
