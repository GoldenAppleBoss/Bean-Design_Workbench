import { robotSpec } from "./robots/index.mjs";
export const reefHeight = (b) => [0, 0.49, 0.81, 1.21, 1.81][b.set] || 0.49;
// Same wheel centerline, pitch and pinch offset as the uploaded design study.
export function lightningPose(b) {
  const angle = -(b.wristAngle ?? (82 * Math.PI) / 180);
  const ball = b.type === "algae";
  const radius =
    18.2565 + (ball ? Math.sqrt(9.625 ** 2 - 3.4523 ** 2) + 0.4 : 0);
  const z = 24.766 + radius * Math.sin(angle);
  const target = ((b.elevator ?? 0.49) + 0.11) / 0.0254;
  const pocket =
    !ball && (b.acquire || (!b.goal && !b.manualHeight && !b.placing));
  const minLift = angle < -0.57 && angle > -1.41 ? 3 : 0;
  const lift = Math.max(minLift, Math.min(49, pocket ? 0 : target - z));
  return {
    angle,
    lift,
    point: [(6.56 + radius * Math.cos(angle)) * 0.0254, 0, (z + lift) * 0.0254],
  };
}
export function grip(b) {
  const t = b.m.teamModel;
  const z = b.elevator ?? 0.49;
  if (!t) return [0.225, 0, z + 0.11];
  const x =
    t.x +
    ({ tilt: 0.12, boom: 0.13, arm: 0.1, shoulder: 0.09 }[t.style] || 0.045) *
      Math.min(1, (z - 0.38) / 1.3);
  if (t.id === "op25") {
    return lightningPose(b).point;
  }
  if (b.type === "algae") {
    const w = b.wristAngle ?? -0.15,
      { swing, reach } = robotSpec(b.m).algaeGrip;
    return swing
      ? [x + swing * Math.cos(w), 0, z + 0.11 - swing * Math.sin(w)]
      : [x + reach, 0, z + 0.11];
  }
  return [x, 0, z + 0.11];
}
export function carried(b) {
  const p = grip(b),
    q = b.acquire;
  if (!q) return p;
  const t = b.m.teamModel,
    layout = t?.assembly;
  const u = Math.min(1, q.age / (layout?.handoff || 0.34));
  if (t?.id === "op25" && b.type === "coral") {
    const path = [
      q.point,
      [-0.56, q.point[1] * 0.72, 0.19],
      [-0.267, q.point[1] * 0.38, 0.258],
      [-0.025, 0, 0.222],
      [0.14, 0, 0.192],
      [0.212, 0, 0.175],
      p,
    ];
    const n = Math.min(5, Math.floor(6 * u));
    return path[n].map((v, i) => v + (6 * u - n) * (path[n + 1][i] - v));
  }
  if (
    t?.id === "undertow" &&
    b.type === "coral" &&
    (q.source || q.point[2] <= 0.22)
  ) {
    // Both entries are behind the mast. Converge in the same roller channel
    // and pass the tube through the elevator to the scoring wrist.
    const y = Math.min(0.216, Math.max(-0.216, q.point[1]));
    const entry = q.source
      ? [
          [-0.269, y, 1.147],
          [-0.251, y * 0.63, 0.827],
          [-0.173, y * 0.18, 0.577],
        ]
      : [q.point, [-0.524, y * 0.78, 0.216], [-0.342, y * 0.45, 0.292]];
    const path = [
      ...entry,
      [-0.105, 0, 0.334],
      [0.057, 0, 0.346],
      [0.158, 0, 0.412],
      p,
    ];
    const n = Math.min(5, Math.floor(6 * u));
    return path[n].map((v, i) => v + (6 * u - n) * (path[n + 1][i] - v));
  }
  if (q.source && t?.id === "baja25") {
    const path = [
      [-0.322, q.point[1] * 0.46, 0.947],
      [-0.23, 0, 0.764],
      [-0.11, 0, 0.558],
      [0.038, 0, 0.391],
      p,
    ];
    const n = Math.min(3, Math.floor(4 * u));
    return path[n].map((v, i) => v + (4 * u - n) * (path[n + 1][i] - v));
  }
  if (q.point[2] > 0.22)
    return p.map(
      (v, i) =>
        q.point[i] +
        u * (v - q.point[i]) +
        (i === 2 ? 0.12 * Math.sin(u * Math.PI) : 0),
    );
  // Lead the tube over the bumper, center it in the powered tunnel, then lift it.
  const align =
    t?.style === "fork" || t?.style === "funnel" || t?.id === "bread25";
  const path = [
    q.point,
    [(layout?.nose || 0.614) - 0.113, q.point[1] * 0.6, 0.241],
    [align ? 0.157 : 0.318, 0, align ? 0.343 : 0.32],
    p,
  ];
  const j = Math.min(2, Math.floor(3 * u)),
    a = 3 * u - j;
  return path[j].map((v, i) => v + a * (path[j + 1][i] - v));
}
