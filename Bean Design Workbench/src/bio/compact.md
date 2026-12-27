# BioBean v5.6 compact intake

Use **Export STEP** in the BioBean inspector or **BioBean v5.6 full assembly STEP** in beforeCore. Both reconstruct the [full stowed assembly](../../dist/play/BioBean-v5.6.step.json) from 43 volumes. The [parts list](../../dist/play/biobean5.6.csv) contains 1,876 occurrences.

The intake uses the original v5.4 belts, truss and three inserts per side. Only black PA6-CF plates 4131 and 4137 change shape. In deployed robot coordinates (mm), keep material at X ≤ 600 and Z ≥ 33 + 0.83 × (X − 500). This follows the lower truss chord. The plate tips end 29.30 mm behind the lead roller axis. Each plate loses 16.453 g. The v5.5 drum, support arms and vanes remain available in the archive only.

In Playground, deploy around 4 m before a full-speed pickup. The straight-line test covers both pocket states, 13 Seed angles and seven lateral offsets through ±74 mm at 4.511 m/s. The narrower intake no longer supports the previous ±150 mm target. The intake and shooter pivot times remain 0.74 s and 0.34 s.

Run `python compact.py --publish` with Python 3.12 and cadquery-ocp-novtk 7.9.3.1.1 to rebuild from the v5.4 volumes. The generator verifies the original digest, reimports each trimmed STEP solid and preserves the assembly placements. In src/play run `node compact-checks.mjs`, `node biobean-step-check.mjs 5.6` and `node wing-live-checks.mjs` for containment, download integrity and match-engine pickup checks. These are digital tests. Physical fit and handling remain unverified.
