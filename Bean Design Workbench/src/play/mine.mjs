// Crystal Caverns STEP solids 235 and 364. Inner face of each station,
// expressed as a signed distance in metres. Extend through the guardrail
// seams so the thin panel ends cannot catch or pass a sliding ring.
export const mineFace = 6.754,
  mineY = -Math.sqrt(0.75),
  mineX = 0.5;
export const mineGap = (x, y) => mineFace - Math.abs(x) * mineX - y * mineY;

// The ordinary collider handles impact and bounce. During prolonged contact
// a bumper can squeeze a thin disc through a finite wall. Resolve residual
// penetration every substep without killing motion along the station.
export function containMine(p) {
  const body = p.body;
  if (!body || body.isSleeping()) return;
  const q = body.translation();
  if (q.y > -2.75) return;
  const depth = p.r - mineGap(q.x, q.y);
  if (depth <= 0) return;
  const nx = q.x < 0 ? -mineX : mineX;
  q.x -= depth * nx;
  q.y -= depth * mineY;
  body.setTranslation(q, true);
  const v = body.linvel(),
    out = v.x * nx + v.y * mineY;
  if (out > 0) {
    v.x -= out * nx;
    v.y -= out * mineY;
    body.setLinvel(v, true);
  }
}
