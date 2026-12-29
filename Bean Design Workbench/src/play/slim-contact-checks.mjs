// node slim-contact-checks.mjs
// A nominal Seed must make it into both pockets using only the remaining
// strips. Launching from the center of the mouth alone misses edge faults.
import assert from "node:assert/strict";
import {
  meterFloor,
  meterLanes,
  diameter,
  roofBands,
  returnBand,
  beltOverlap,
  railContact,
  upper,
  lower,
} from "./bio-channel.mjs";
import {
  opening,
  rollerReach,
  rail,
  advancePickup,
  feedRPM,
  alignedSeed,
  sectionFits,
} from "./bio-pick.mjs";
import { startPassive, sharedTorque } from "./passive.mjs";

assert.deepEqual(meterLanes, [-23, 23]);
// Nearest restored strip starts at 87.5 mm. Compare the 4.408 mm
// center closure to the reduction in Seed half-height there.
const drop = (y) => (diameter / 2) * (1 - Math.sqrt(1 - (y / 127) ** 2));
const reach = diameter / 2 + 33.748 - 103;
for (let i = -284; i <= 284; i++) {
  const y = i / 10;
  assert(drop(87.5 - Math.abs(y)) > reach);
  assert(drop(Math.max(0, Math.abs(Math.abs(y) - 23) - 7.5)) < reach);
}
assert.equal(sharedTorque({ pretension: 0 }), 0);
assert.equal(startPassive({ belts: { friction: 0 } }).bandLimit, 0);
assert(startPassive().bandLimit >= 14);
assert(startPassive({ belts: { friction: 0.18 } }).bandLimit < 14);
assert.throws(() => sharedTorque({ share: 0.2 }), RangeError);

assert.deepEqual(
  roofBands.map((b) => [b.half, ...b.centers]),
  [
    [31, -115, 0, 115],
    [23, -57, 57],
    [7.5, -23, 19],
    [7.5, -23, 19],
  ],
);
assert.deepEqual(returnBand, { half: 7.5, centers: [-92, 0, 92] });
assert.deepEqual(meterFloor, { half: 7.5, centers: [-95, -23, 23, 95] });
for (const sign of [-1, 1]) {
  // The two outer lift strips engage directly. The old outboard index
  // strips remain absent, including at shallow and offset contact.
  // Off-axis load on the belt. Test both stages even past the rear
  // pocket. The restored lanes cannot provide a phantom upper reaction.
  assert(railContact(160, diameter, sign * 92).below > 6);
  for (const [s, y] of [
    [20, 92],
    [0, 92],
    [-85, 95],
    [-155, 95],
  ]) {
    const { above, below } = railContact(s, diameter, sign * y);
    assert(
      below > 0 && above < 0,
      "Expected lower-only support at " + [s, sign * y],
    );
  }
  assert.equal(beltOverlap(0, 1, sign * 115), 1);
  assert(beltOverlap(3, 1, sign * 95) < 0);
  assert.equal(beltOverlap(0, 1, sign * 31), 1);
  assert.equal(beltOverlap(1, 1, sign * 57), 1);
}

// Evaluate the full allowable lateral span up to the rear pocket.
// The unsupported length at -1 mm and excessive closure at +1 mm must
// remain visible to controls. Neither variant belongs in the pass set.
let least = Infinity;
for (let y = -142; y <= 142; y++) {
  for (let i = -1050; i <= 3040; i++) {
    const { above, below, pinch } = railContact(i / 10, diameter, y / 5);
    least = Math.min(least, above, below);
    assert(above > 0 && below > 0 && pinch <= 20);
  }
}
assert(sectionFits(diameter));
for (const offset of [-1, 1]) assert(!sectionFits(diameter + offset));

// The two rear strips transfer torque to the elbow. The lead drive
// and both lower driven rollers have 1:1 shaft-speed magnitudes.
// Sum absolute tangential moments as a contact-only upper bound.
// The two free idlers, bridge, independent index drive and carpet do
// not draw shaft power through these strips. No bearing loss, initial
// acceleration, belt stretch or jam torque is included in this estimate.
const driven = (p, runs) =>
  p.index < 2 && p.N > 0 ? (Math.abs(p.shear) * runs[p.index][2]) / 1000 : 0;
let entries = 0,
  seats = 0,
  peak = 0,
  latest = 0,
  ticks = 0,
  peakNm = 0,
  worst;
for (const speed of [0.35, 1, 2.25, 3.5, 4.511]) {
  for (let degrees = -90; degrees <= 90; degrees += 10) {
    const yaw = (degrees * Math.PI) / 180,
      forward = rollerReach(yaw);
    for (const f of [
      -0.995, -0.85, -0.7, -0.45, -0.25, -0.125, 0, 0.125, 0.25, 0.45, 0.7,
      0.85, 0.995,
    ]) {
      const side = f * opening(yaw),
        passive = startPassive({ speed, forward, yaw, side });
      const acquiring = {
        passive,
        age: 0,
        j: 0,
        side,
        forward,
        z: passive.z,
        yaw,
        size: diameter,
      };
      const base = {
        acquiring,
        rpm: feedRPM,
        load: 1,
        mouth: 1,
        deploy: 0,
        seedCenters: [NaN],
        seedSides: [side],
        seedYaws: [yaw],
      };
      const trial = [speed, degrees, f].join(" / ");
      let action = "contact";
      for (let i = 0; action === "contact" && i < 1440; i++) {
        action = advancePickup(base, 1 / 1200);
        // Only the deepest lower face receives a reaction in each step.
        // Other faces can still carry cached force values from earlier ticks.
        const bottom = passive.beds.reduce((a, b) => (b.g > a.g ? b : a));
        const Nm = driven(passive.top, upper) + driven(bottom, lower);
        if (Nm > peakNm) {
          peakNm = Nm;
          worst = {
            speed,
            degrees,
            f,
            seconds: passive.age,
            upper: passive.top.index,
            lower: bottom.index,
          };
        }
        ticks++;
      }
      assert.equal(action, "advance", trial + " " + (acquiring.fault || ""));
      assert(
        passive.indexContact &&
          passive.minimum > 0 &&
          !passive.freeTicks &&
          !passive.unopposed,
      );
      assert(passive.seedCompression < 0.02);
      peak = Math.max(peak, passive.seedCompression);
      latest = Math.max(latest, passive.age);
      entries++;
      // Replay the same measured exit state with the rear pocket either
      // empty or occupied. Keep velocity, sensor history, skew and offset.
      for (const j of [0, 1]) {
        const b = structuredClone(base);
        if (j) {
          b.load = 2;
          b.acquiring.j = 1;
          b.seedCenters.unshift(rail.rear);
          b.seedYaws.unshift(0);
          b.seedSides.unshift(0);
        }
        let result = "advance";
        for (let i = 0; result === "advance" && i < 60; i++)
          result = advancePickup(b, 1 / 60);
        assert.equal(
          result,
          "seated",
          [trial, j, b.acquiring.fault].join(" / "),
        );
        assert(alignedSeed(b, j));
        assert.equal(b.seedCenters[j], j ? rail.front : rail.rear);
        if (j) assert.equal(b.seedCenters[0], rail.rear);
        seats++;
      }
    }
  }
}
assert(Number.isFinite(peakNm) && peakNm > 0);
assert(peakNm * 1.5 <= sharedTorque());
console.log({
  dryNm: sharedTorque(),
  lowGripNm: sharedTorque({ friction: 0.18 }),
});
console.log({
  entries,
  seats,
  peakSeedMm: 1000 * peak,
  longestEntrySeconds: latest,
  minimumRailOverlapMm: least,
  ticks,
  peakContactNm: peakNm,
  worst,
});
