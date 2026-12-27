# Onyx • Citrus intake

![Deployed intake on Onyx](deployed.png)

The four rollers, roller motor, side belts and pulleys come from the [1678 Epsilon assembly](https://cad.onshape.com/documents/05760c4d8b40fba37db8fa48/w/f31b499c519e8471cced93dc/e/b53dde24ab8b46d679af9944). The Onyx installation uses a different pivot, bumper relief in the side plates, a deployment gear train and a fixed shaft with eight green transfer wheels. The green shaft is an Onyx part. Epsilon's indexer is outside the intake assembly.

## Measured geometry

Dimensions are in inches. The deployed center coordinates use the Onyx model frame with negative X toward the front. All four axes move together through 2.43 radians.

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

Using the −13.00 front frame edge, the nominal minimum front allowance is 0.09 in at the stationary mount. The moving pack reaches X = −12.81 when folded. The bumper face is farther out. Check the stop, backlash and tolerances on hardware. This is a CAD clearance check, not a certification of match legality.

## Pickup physics

The 2.75 in front center height leaves 1.75 in under the drum, requiring 0.25 in of compression for a flat ring before it even reaches the kicker. The kicker center sits 0.172 in above the center of a flat ring section. Its normal force initially has a downward component. A leading edge needs sufficient tangential grip to climb the kicker while the rest of the ring bends under the front drum.

The old solver applied an extra upward force based on ring position, and moved the ring out of upper rollers independently of the ground and lower contacts. Both paths are disabled for intake. The inspector now solves pickup at 360 Hz, with 12 solver iterations, one deployment axis, the 12-to-32 roller reduction and contact shear reflected back to the motor. The conservative approach and feed speeds are experimental. No hardware measurements of the foam bending stiffness or rolling traction are available.

## Reference measurements and assumptions

The [FIRST 2024 manual](https://firstfrc.blob.core.windows.net/frc2024/Manual/HTML/2024GameManual.htm) gives a NOTE outside diameter of 14 in, bore of 10 in, thickness of 2 in and nominal mass of 8.3 oz. Crystal Caverns specifies 11 in, 7 in and 3.851 lb. The two sections are alike. The simulated Crystal retains its own dimensions and mass, about 7.42 times the nominal NOTE mass.

[Team 3061's incline tests](https://www.chiefdelphi.com/t/frc-3061-huskie-robotics-2024-season-build-thread/447553/7) found initial slip at 13.9° on carpet and 50.5° on polycarbonate. The solver uses tan(angle), about 0.247 and 1.213 respectively, as Coulomb estimates. The four full-width surfaces are modeled as polycarbonate at the original diameters. [The 1678 release discussion](https://www.chiefdelphi.com/t/citrus-circuits-2024-code-cad-and-strategy-release/466792/114) mentions polycarbonate tubes. The installed finish, wear, dynamic friction and load dependence are unverified. The carpet and roller estimates are separate. The green wheel compound is unchanged.

[Team 2357](https://www.chiefdelphi.com/t/2357-system-meltdown-2024-open-alliance-build-thread/447112) reported 0.25 in lower roller ground clearance and 1.75 in belt spacing on a different prototype. A troubleshooting trial at that lower clearance did not complete pickup. Onyx retains its original deployed roller positions. Neither the reference gaps nor incline tests determine a foam force–deflection curve.

## Verification status

The sampled mesh check covers moving intake parts against nearby stationary parts and the mating deployment gear at 48 positions. It excludes pairs within the moving assembly. The rigid-body solver uses a separate set of contact shapes and a reduced drivetrain model. Legacy fold diagnostics do not describe a physical motor on this revision. The old idler tessellation and its new mating gear show a small projected overlap. Verify the native tooth profiles and backlash before cutting gears.

The early model wedged at the front pair. With revised surface friction the ring climbed the kicker but ran into the transfer shaft. The green wheels now sit below the receiving path, and retraction starts as the ring center passes X = −24 in. The long approach overlaps deployment. The controller chooses its closing speed from initial lateral error. Inside one section radius it commands 2.1 m/s. While lateral correction is below the strafe limit it commands 1.9 m/s, dropping to 1.45 m/s when lateral correction saturates. The acceptance timer still starts at first ground contact and requires 0.05 s of stable bilateral jaw contact. The separate completion animation takes longer.

| Start | Ground to confirmed handoff |
| --- | ---: |
| Default inspector, resting on carpet (floor) | 1.467 s |
| Chute (mine) | 1.317 s |
| Centered, 12° (0) | 1.300 s |
| Centered, flat (0/0) | 1.283 s |

The original controller commanded a stop just after first contact. In the +5.8 in, 19° trace, progress slowed near X = −13 in and the ring reached the jaws high. The new controller keeps the same entry and pivot motion. Once the center clears the rear roller axis by about 3 in, it requests 1 m/s forward between X = −17 and −6 in. This moves the chassis under the ring during transfer. At X = −5 in the index and feed targets drop from 85 to 60 in/s to reduce rebound. These commands use simulated ring position. Hardware needs a position estimate or equivalent sensors.

The default CAD inspector opens without field elements. The ring already rests on carpet 42 in ahead of center. The old controller waited for 94.9% deployment and requested 2.1 m/s. That run launched the ring to a center height of 32.42 in. For an initially centered ring already on carpet, the drive now starts at 60% deployment and requests 1.9 m/s. The robot closes the gap while deploying, touching the ring at 0.550 s. The timer starts at zero for this start only. The flat drop (0/0) starts 12 in up and still uses detected landing.

To check the browser path, open dist/play/Onyx-27.html without query parameters. Leave field elements off. Play the default pickup through completion and confirm the ring stays in the jaws. The same start runs first in the regression suite and can be isolated with `node src/onyx-intake/handoff.cjs floor`.

All [19 standard starts](pickup-results.json) reached sustained grip in 1.250–1.467 s. All 12 additional offset starts reached grip. Eight of those beat 1.600 s, and the other four took 1.600–1.750 s. The JSON includes both commands. The strict gate rejects a 96-frame handoff at 60 Hz.

The harness samples the rigid body after contact at 360 Hz. It fails on outward retreat over a ring radius, center travel beyond the front roller plus the two radii, lateral center offset beyond 12 in, or a center more than one radius above the 11 in handoff plane. No such escape occurred across 31 starts. Maximum outward retreat was 1.129 in or less. This envelope permits brief free flight between contacts. Simulated roller overlap reached 15.8 mm and is a numerical diagnostic, not a measured foam compression. The ring remains a rigid assembly of contact spheres. Verify flex, contact grip, deployment stops, welds and retention before building.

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
