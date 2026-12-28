import R from "@dimforge/rapier3d-compat";
import { yawQuat } from "../math.mjs";
import {
  startExitTrial,
  exitDock,
  initCavern,
  cavernDrive,
  caveTick,
  caveDemo,
} from "../cavern.mjs";
import { mineFace, mineGap, mineX, mineY } from "../mine.mjs";
import { ballGroup } from "../physics.mjs";
import crystal from "../crystal-layout.json" with { type: "json" };
const C = R.ColliderDesc,
  { abs, cos, sin, hypot } = Math;
export const spec = {
  name: "Crystal Caverns",
  year: "Cadathon",
  x: crystal.halfExtents[0] / 1000,
  y: crystal.halfExtents[1] / 1000,
  line: crystal.line / 1000,
  auto: 15,
  time: 150,
  end: 15,
  piece: "crystal",
  info: "15 s autonomous · 135 s teleop. Leave earns 2. Place one Crystal at a time. L1 / L2 pay 2 / 3, plus one for matching color and one in auto. Four rings fit per pole. Classifiers pay 1 and recycle to the receiving Mine. Cave Exit awards 20. Drivers can practice cone moves throughout teleop. Only the alliance with access can earn 30 for a legal endgame delivery.",
};
export const lineup = Array(6).fill("strata");
export const side = 1,
  supply = 24,
  autoPace = [0.73, 0.139],
  leave = 2;
// Cavern robots plan, drive and handle pieces in cavern.mjs.
export const mines = true,
  ownMechanisms = true,
  ownTraffic = true;
// initCavern replaces these starting marks.
export { place } from "./rebuilt.mjs";
export const preload = () => 0;
export const plan = initCavern;
export const drive = cavernDrive;
export function afterPhysics(m) {
  caveTick(m);
  for (const b of m.bots) b.cadTick = m.ticks;
}
export const demo = caveDemo;
// Returns true if the demo needs no further setup.
export function startDemo(m, b, high) {
  if (high === "trio") {
    startExitTrial(m, b, b.dock.rung);
    return true;
  }
  if (high) b.dock = exitDock(b.s, b.dock.rung, b, high);
}
export function colliders(physics, s, box) {
  // Project only STEP solids intersecting the bumper layer. Overhead bars stay passable.
  if (physics.mines) {
    // Retain the original robot footprint and give rings the complete
    // 924 mm station panel with its thickness on the spectator side.
    const x = s * 7.35,
      y = (mineFace - 7.35 * mineX) / mineY;
    box(
      x + s * 0.09 * mineX,
      y + 0.09 * mineY,
      0.462,
      2.6,
      0.18,
      0.924,
      (s * Math.PI) / 6,
      true,
      0.12,
    );
  }
  if (s === 1 && physics.mines)
    for (const { id, polygon } of crystal.walls) {
      const coords = polygon.flatMap(([x, y]) => [
        x / 1000,
        y / 1000,
        0,
        x / 1000,
        y / 1000,
        0.26,
      ]);
      const wall = C.convexHull(Float32Array.from(coords));
      if (!wall) continue;
      const boundary = physics.fixed(wall, 0, 0, 0);
      if (id === 235 || id === 364) boundary.setCollisionGroups(0x00020001);
    }
}
export function settlePieces(physics) {
  const m = physics.m,
    w = physics.world;
  // A sleeping ring can be embedded by a reset or a pin against the rails.
  // Recover the same body on the nearest open bumper face. Never credit
  // a pickup or create a second game piece during contact recovery.
  for (const p of m.pieces) {
    if (p.z > 0.247 || !p.body) continue;
    for (const b of m.bots) {
      const c = cos(b.a),
        s = sin(b.a),
        dx = p.x - b.x,
        dy = p.y - b.y;
      const x = c * dx + s * dy,
        y = c * dy - s * dx;
      if (
        abs(x) > b.hx + 0.08 ||
        abs(y) > b.hy + 0.08 ||
        hypot(Math.max(0, abs(x) - b.hx), Math.max(0, abs(y) - b.hy)) >
          p.r * 0.52
      )
        continue;
      const a = b.hx + p.r + 0.012,
        h = b.hy + p.r + 0.012;
      const faces = [
        [a, y],
        [-a, y],
        [x, h],
        [x, -h],
      ].sort(([u, v], [U, V]) => hypot(x - u, y - v) - hypot(x - U, y - V));
      for (const [u, v] of faces) {
        const X = b.x + u * c - v * s,
          Y = b.y + u * s + v * c;
        if (
          abs(X) > m.g.x - p.r ||
          abs(Y) > m.g.y - p.r ||
          (physics.mines && mineGap(X, Y) < p.r + 0.005)
        )
          continue;
        if (
          m.bots.some(
            (w) => w !== b && hypot(X - w.x, Y - w.y) < w.hx * 1.415 + p.r,
          )
        )
          continue;
        if (
          m.pieces.some((w) => w !== p && hypot(X - w.x, Y - w.y) < p.r + w.r)
        )
          continue;
        const pos = { x: X, y: Y, z: 0.026 };
        if (
          w.intersectionWithShape(
            pos,
            yawQuat(0),
            new R.Ball(p.r),
            undefined,
            ballGroup,
            undefined,
            p.body,
            (k) => !k.parent() && k.translation().z > 0,
          )
        )
          continue;
        p.body.setTranslation(pos, true);
        physics.read(p);
        break;
      }
    }
  }
}
export function retired(m, p) {
  m.mine[p.source ?? +(p.x > 0)][p.color]++;
}
