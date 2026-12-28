import { barnTrack, legacyBarnTrack } from "./bio-motion.mjs";

// Sample the measured-coordinate climb at the requested time. Crawler
// motion is along the inclined contact patch, not the horizontal travel
// of the frame. At full deployment the tread is 80 mm below the datum.
// The last term is the extra travel of that patch as the chassis tips.
const rad = Math.PI / 180;
function distances(barnTrack) {
  const travel = [0];
  for (let i = 1; i < barnTrack.length; i++) {
    const a = barnTrack[i - 1],
      b = barnTrack[i],
      pitch = ((a[3] + b[3]) * rad) / 2;
    const run =
      (a[1] - b[1]) * Math.cos(pitch) + (b[2] - a[2]) * Math.sin(pitch);
    travel.push(travel[i - 1] + 0.001 * (run + 80 * (b[3] - a[3]) * rad));
  }
  return travel;
}
const live = distances(barnTrack),
  legacy = distances(legacyBarnTrack);
export const climbDuration = barnTrack.at(-1)[0];
// 30 teeth on a 5 mm HTD loop and 24 teeth on each output ratchet.
// The original route stops between teeth. Creep to the next positive stop
// before switching off the motor. Archived revisions keep their brake pose.
const pitchLength = 0.15 / 24;
const stop = Math.round(live.at(-1) / pitchLength) * pitchLength;
export function dogStroke(tread, leg, travel) {
  const n = tread ? travel / pitchLength : leg * 6;
  const phase = n - Math.floor(n);
  return Math.min(phase, 1 - phase) < 1e-8 ? 0 : phase * (tread ? 2.2 : 3.8);
}
export function seatedLocks(leg, tread) {
  return (
    leg === 1 &&
    Math.abs(tread - stop) < 1e-10 &&
    dogStroke(true, leg, tread) === 0 &&
    dogStroke(false, leg, tread) === 0
  );
}
export function barnPose(seconds, mechanical = true) {
  const path = mechanical ? barnTrack : legacyBarnTrack,
    travel = mechanical ? live : legacy;
  const duration = path.at(-1)[0],
    t = Math.min(duration, Math.max(0, seconds));
  const i = Math.min(path.length - 1, Math.floor(100 * t + 1e-8));
  const a = path[i],
    b = path[i + 1] || a,
    u = Math.max(0, t * 100 - i);
  const at = (j) => a[j] + (b[j] - a[j]) * u;
  const offset = at(1) * 0.001,
    tread = travel[i] + ((travel[i + 1] ?? travel[i]) - travel[i]) * u;
  const locked = mechanical && a[5] === "Hold" && seatedLocks(at(4), tread);
  return {
    offset,
    forward: offset - path[0][1] * 0.001,
    rise: at(2) * 0.001,
    pitch: at(3) * rad,
    leg: at(4),
    step: a[5],
    done: t === duration && (!mechanical || locked),
    locked,
    tread,
  };
}
