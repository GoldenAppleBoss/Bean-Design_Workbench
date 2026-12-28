// Small shared helpers. Match results depend on their exact arithmetic.
const { max, min, hypot, atan2, sin, cos } = Math;
// The lower limit wins if the limits cross.
export const clamp = (x, lo = 0, hi = 1) => max(lo, min(hi, x));
export const dist = (a, b) => hypot(a.x - b.x, a.y - b.y);
// Wrap an angle to ±π.
export const wrap = (a) => atan2(sin(a), cos(a));
export const yawQuat = (a) => ({ x: 0, y: 0, z: sin(a / 2), w: cos(a / 2) });
