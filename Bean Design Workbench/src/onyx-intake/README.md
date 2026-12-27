# Onyx • Citrus intake

![Deployed intake on Onyx](deployed.png)

The four rollers, roller motor, side belts and pulleys come from the [1678 Epsilon assembly](https://cad.onshape.com/documents/05760c4d8b40fba37db8fa48/w/f31b499c519e8471cced93dc/e/b53dde24ab8b46d679af9944). The Onyx installation uses a different pivot, bumper relief in the side plates, a deployment gear train and a fixed shaft with eight green transfer wheels. The green shaft is an Onyx part. Epsilon's indexer is outside the intake assembly.

## Measured geometry

Dimensions are in inches. The deployed center coordinates use the Onyx model frame with negative X toward the front. All four axes move together through 2.29 radians.

| Component | Onyx search ID | Diameter | X | Z |
| --- | --- | ---: | ---: | ---: |
| Front P-0815 | DR-SKIN-0 | 2.000 | −25.05555 | 2.75000 |
| Kicker P-0816 | DR-KICK-0 | 1.250 | −21.81163 | 1.17215 |
| Middle P-0817 | DR-MID-0 | 1.250 | −19.68055 | 4.12557 |
| Rear P-0814 | DR-UPPER-0 | 1.250 | −20.16609 | 8.15269 |

Onshape Measure gave front to kicker 3.60730, front to middle 5.54823 and middle to rear 4.05629. The nearest front-to-kicker surface gap is 1.98230. An 11 OD × 7 ID Crystal has a 2.000 section, giving nominal interference of 0.01770. This dimension alone cannot establish reliable pickup.

## Verification status

The sampled mesh check covers moving intake parts against nearby stationary parts and the mating deployment gear at 48 positions. It excludes pairs within the moving assembly. The rigid-body solver uses a separate set of contact shapes and a reduced drivetrain model. Legacy shoulder and fold diagnostics do not describe physical motors on this revision.

**Pickup remains unresolved.** The mine, centered and flat starts all made contact. None achieved confirmed grip in the 3.65 s test window. The ring can slip below the intake. The handoff test keeps the 1.60 s requirement and fails when grip is absent. Previous performance results do not apply. Confirm gear phasing, shaft retention, mount strength, actual roller grip and bumper clearance with hardware before fabrication or competition use.

## Reproduction

Use a disposable checkout with Git history through 57e9fa2. Copy the scripts to a scratch directory and provide the original unmodified Epsilon.step parent export there. The extraction depends on that export's occurrence order. Verify the E-0800 entries span 140–248 in data.json before continuing. Use an absolute path to the Workbench directory for WB. Install Python with CadQuery, NumPy and VTK, and use Node 22 or newer.

```sh
python extract.py
python intake.py
python mount.py
node --max-old-space-size=6200 install.cjs "$WB"
python proxy.py "$WB"
python motion.py "$WB"
node contacts.cjs "$WB"
python check.py "$WB"
cd "$WB"
node src/onyx-vision/verify.mjs --seal
node src/play/build.cjs
node build.mjs
node src/play/check-r9.mjs
node src/play/match-lite-checks.mjs
node src/onyx-intake/handoff.cjs mine 0 0/0
```
