# Onyx • Citrus intake

The [current pivot and bumper seat](../../verification/onyx27/pivot/README.md) supersedes the original deployment stop and stow margins. See the [current dry weight and machining notes](../../verification/onyx27/lean-finish/README.md).

The [carriage build](../../verification/onyx27/impact-reducer/README.md) starts from the published Citrus revision. Use it for the reinforced guides, fixed stops, output spindle and inspector. The older intake scripts below reproduce their respective historical revisions.

![Deployed intake on Onyx](deployed.png)

The four rollers, roller motor, side belts and pulleys come from the [1678 Epsilon assembly](https://cad.onshape.com/documents/05760c4d8b40fba37db8fa48/w/f31b499c519e8471cced93dc/e/b53dde24ab8b46d679af9944). The Onyx installation uses a different pivot, bumper relief in the side plates, a deployment gear train and a fixed shaft with eight green transfer wheels. The green shaft is an Onyx part. Epsilon's indexer is outside the intake assembly.

## Carriage update

The earlier carriage clearance change left all four roller centers, side drive, pivot and deployment travel unchanged. The original 31-start report remains the timing baseline. See the [current regression results](../../verification/onyx27/scoring-results.json) and [carriage regeneration procedure](../../verification/onyx27/README.md#stowed-intake). The elevator no longer requests an intake movement during a score.

## Measured geometry

Dimensions are in inches. The deployed center coordinates use the Onyx model frame with negative X toward the front. The table gives the nominal 2.430 rad pickup target. All four axes move together. The new [mechanical limit](../../verification/onyx27/pivot/seat.json) is 2.445 rad. At this limit the contoured pivot arms bear on the bumper hem. Contact can open during a pickup.

| Component | Onyx search ID | Diameter | X | Z |
| --- | --- | ---: | ---: | ---: |
| Front P-0815 | DR-SKIN-0 | 2.000 | −25.05555 | 2.75000 |
| Kicker P-0816 | DR-KICK-0 | 1.250 | −21.81163 | 1.17215 |
| Middle P-0817 | DR-MID-0 | 1.250 | −19.68055 | 4.12557 |
| Rear P-0814 | DR-UPPER-0 | 1.250 | −20.16609 | 8.15269 |

Onshape Measure gave front to kicker 3.60730, front to middle 5.54823 and middle to rear 4.05629. The nearest front-to-kicker surface gap is 1.98230. An 11 OD × 7 ID Crystal has a 2.000 section, giving nominal interference of 0.01770. This dimension alone cannot establish reliable pickup.

## Stowed frame clearance

![Stowed position](stowed.png)

The tray axis moved from (−14.90, 8.0989) to (−12.36, 10.94) in the X–Z plane. The green wheels now share the lower index return axis. The shaft extension joins the two existing journals. This clears the opening below the roof guide. The deployment gears and supports sit inboard. The new cheek straps connect the original mounting holes to the pivot.

At the −13.00 in front frame edge, the revised arms reach X = −12.96 in when folded. This leaves 0.04 in nominal clearance in the detailed model. Check the stop, backlash and tolerances on hardware before relying on this clearance.

## Pickup physics

The 2.75 in front center height leaves 1.75 in under the drum, requiring 0.25 in of compression for a flat ring before it even reaches the kicker. The kicker center sits 0.172 in above the center of a flat ring section. Its normal force initially has a downward component. A leading edge needs sufficient tangential grip to climb the kicker while the rest of the ring bends under the front drum.

The old solver applied an extra upward force based on ring position, and moved the ring out of upper rollers independently of the ground and lower contacts. Both paths are disabled for intake. The inspector now solves pickup at 360 Hz, with 12 solver iterations, one deployment axis, the 12-to-32 roller reduction and contact shear reflected back to the motor. The conservative approach and feed speeds are experimental. No hardware measurements of the foam bending stiffness or rolling traction are available.

## Reference measurements and assumptions

The [FIRST 2024 manual](https://firstfrc.blob.core.windows.net/frc2024/Manual/HTML/2024GameManual.htm) gives a NOTE outside diameter of 14 in, bore of 10 in, thickness of 2 in and nominal mass of 8.3 oz. Crystal Caverns specifies 11 in, 7 in and 3.851 lb. The two sections are alike. The simulated Crystal retains its own dimensions and mass, about 7.42 times the nominal NOTE mass.

[Team 3061's incline tests](https://www.chiefdelphi.com/t/frc-3061-huskie-robotics-2024-season-build-thread/447553/7) found initial slip at 13.9° on carpet and 50.5° on polycarbonate. The solver uses tan(angle), about 0.247 and 1.213 respectively, as Coulomb estimates. The four full-width surfaces are modeled as polycarbonate at the original diameters. [The 1678 release discussion](https://www.chiefdelphi.com/t/citrus-circuits-2024-code-cad-and-strategy-release/466792/114) mentions polycarbonate tubes. The installed finish, wear, dynamic friction and load dependence are unverified. The carpet and roller estimates are separate. The green wheel compound is unchanged.

[Team 2357](https://www.chiefdelphi.com/t/2357-system-meltdown-2024-open-alliance-build-thread/447112) reported 0.25 in lower roller ground clearance and 1.75 in belt spacing on a different prototype. A troubleshooting trial at that lower clearance did not complete pickup. Onyx retains its original deployed roller positions. Neither the reference gaps nor incline tests determine a foam force–deflection curve.

## Verification status

The sampled mesh check covers moving intake parts against nearby stationary parts and the mating deployment gear at 48 positions. It excludes pairs within the moving assembly. The rigid-body solver uses a separate set of contact shapes and a reduced drivetrain model. Legacy fold diagnostics do not describe a physical motor on this revision. The old idler tessellation and its new mating gear show a small projected overlap. Verify the native tooth profiles and backlash before cutting gears.

### Entry and transfer

On the previous open-floor run the ring stayed near carpet height as Onyx braked at the front pair. The center took 0.300 s after first roller contact to rise to 3 in, one foam section above its resting center. With the new commands it takes 0.100 s. This measures pickup progress. It does not establish that the motor itself stopped turning.

- At 55% deployment begin closing the gap. The distant chute approach can still start sooner. Request 1.9 m/s for a centered ring already on carpet, 2.1 m/s for a centered drop and 1.8 m/s when lateral error is at least one inch.
- Spin up to 130 rad/s for entry. Request zero chassis velocity at contact and start folding at X = −25 in, near the front shaft center. Reduce the intake shaft target to 115 rad/s at X = −24 in.
- Drive through at 1 m/s between X = −17 and −6 in. Slow the transfer command from 105 to 50 in/s at X = −5 in to limit rebound at the jaws. The simulation uses ring position for these transitions. A physical build requires sensors or a position estimate.

### Inspector checks

The [31 starts](pickup-results.json) use the default open floor, field chute and 29 offset or tilted drops. The clock starts at first carpet contact and stops after 0.050 s of stable bilateral jaw grip. At 60 Hz the limit is 77 frames. Frame 78 is exactly 1.300 s and fails. The retraction animation finishes later. Entry must rise to 3 in in less than 0.250 s after roller contact.

| Start | Ground to confirmed grip |
| --- | ---: |
| Default floor | 1.267 s |
| Chute | 1.050 s |
| Centered, 12° | 1.083 s |
| Centered, flat drop | 1.033 s |

Open dist/play/Onyx-27.html without parameters to reproduce the resting start. The ring is already on carpet 42 in ahead of center and timing starts at zero. The flat drop instead starts 12 in above the ground. For field tests use ?run=intake&field=1. The Chrome checks use the inspector's dropOffCenter function before its first tick for repeatable offsets. Each page runs its own Play loop. The harness observes body positions at each 360 Hz substep.

An escape means outward retreat over a ring radius, center travel past the front roller plus both radii, lateral center offset beyond 12 in, or a center more than one radius above the 11 in handoff plane. Brief free flight between contacts is possible. The model still treats the ring as a rigid body with spherical contacts. Reported overlaps are solver diagnostics, not measured foam compression. Maximum observed overlap was 16.85 mm. Physical tests must verify grip, bending, traction, stops and retention.

Run `node verification/onyx27/inspector.cjs` from the Workbench root with Node 22 and Chrome installed. Set CHROME_PATH if Chrome is outside the default Windows location. The test opens a temporary Chrome profile. This also runs the scoring and Gemstone checks. For a shorter check append start names such as `floor mine -5.5 7/10`. Both harnesses read starts.json. The browser script monitors the live controller and fails on escape, late grip, stalled entry, a blocked mechanism or skipped teeth.

## Reproduction

Use a disposable checkout with Git history through 57e9fa2. Copy the scripts to a scratch directory and provide the original unmodified Epsilon.step parent export there. The extraction depends on that export's occurrence order. Verify the E-0800 entries span 140–248 in data.json before continuing. Use an absolute path to the Workbench directory for WB. Install Python with CadQuery, NumPy and VTK, and use Node 22 or newer.

```sh
python extract.py
python intake.py
python mount.py
node --max-old-space-size=6200 install.cjs "$WB"
python proxy.py "$WB"
python motion.py "$WB"
python inboard.py "$WB"
node contacts.cjs "$WB"
python check.py "$WB"
cd "$WB"
node src/onyx-vision/verify.mjs --seal
node src/play/build.cjs
node build.mjs
node src/play/check-r9.mjs
node src/play/match-lite-checks.mjs
node src/onyx-intake/handoff.cjs
```
