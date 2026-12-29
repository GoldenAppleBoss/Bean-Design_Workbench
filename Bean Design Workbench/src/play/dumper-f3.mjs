// Dumper F3. SI units and radians, positive shaft magnitudes. Shared by
// match, inspector and review. The CAD and contact trials use inches.
import { rigData } from "./paths.mjs";
const { PI } = Math;
export const f3 = Object.freeze({
  bulk: {
    bank1: (4500 * PI) / 30,
    bank2: (4700 * PI) / 30,
    primer: (1500 * PI) / 30,
  },
  capacity: 52,
  reviewLoad: 36,
  rate: 13.73,
  speed: 4.572,
  stow: 0.338836,
  deploy: 0.633476,
  rim: 0.55499,
  stroke: 0.16637,
  fold: (108 * PI) / 180,
  close: (105 * PI) / 180,
  open: 3.39,
  pass: PI / 18,
  pickup: 382 / 1.375,
  bank1: (2050 * PI) / 30,
  bank2: (2250 * PI) / 30,
  primer: (1100 * PI) / 30,
  rpm: 1590,
  recovery: 0.105,
  drumRadius: 0.0508,
  transfer: rigData.compactor.handoff.time,
  feed: rigData.compactor.handoff.feed,
  // 4 in drum opposed by 1.5 in live rollers at twice the shaft speed.
  metresPerRpm: (PI / 30) * 0.0508 * 0.875,
});
// All pieces in a row see the same wheel speed. Charge their energy once
// against the 0.009 kg m² reflected inertia, including the 20% loss estimate.
export function afterRow(rpm, count, kg) {
  const omega = (rpm * PI) / 30,
    v = rpm * f3.metresPerRpm;
  return (
    (Math.sqrt(
      Math.max(0, omega * omega - (count * kg * v * v * 1.2) / 0.009),
    ) *
      30) /
    PI
  );
}
