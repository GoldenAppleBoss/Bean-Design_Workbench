# Onyx full-width drums and protected side drives

![Deployed intake in the Onyx assembly](deployed.png)

Follow power from the inboard drive through the existing return friction pickup to DR-ROOT. Nine lower stations share eight short belts. Each belt runs between a pair of dedicated 0.60 in diameter pulley surfaces. Successive spans alternate sides at ±9.095 in. The 0.25 in belts sit between the inner bearing webs and outer guards. No belt rides on the kicker or crosses the ring path. The two 19 in upper drums retain their hex drive. The 16.74 in lower kicker has a continuous tread over a 0.90 in OD hollow spine.

The [pinned FRCDesignLib WCP tube](../onyx.md) supplies the upper drum cores, two lower crossmembers and upper brace. The generator checks the blank hash. New pulleys, belts, sleeves, journals, inserts, shafts, collars and structure represent shop designs or material envelopes. The existing drive and fold hardware stay in place.

## Impact paths and limits

Front loads pass from the kicker through its end plugs and live shaft to the bronze journals and 0.20 in webs. Two transverse tubes and two box ties connect the webs. Side impacts first meet the 0.16 in cheeks. Bridge blocks between the belt spans carry load into the webs. The takeoff lands connect to the folding brackets. Upper 3/16 in cheek doublers and a tube tie stiffen the upper frame.

For a comparative static screen, assume an isolated simply supported tube with a 100 lbf center load and E = 10 Mpsi. Use I = π(D⁴ − d⁴)/64, stress = FLD/(8I) and deflection = FL³/(48EI).

| Member | Span (in) | Bending stress (ksi) | Deflection (in) |
| --- | ---: | ---: | ---: |
| Upper brace | 23.028 | 8.73 | 0.062 |
| Each lower tube | 16.8 | 6.37 | 0.024 |
| Kicker spine | 17 | 12.08 | 0.065 |

These idealized sections exclude joints, shell buckling and dynamic impacts. Before fabrication release, verify bushing fits, bonded collar retention, pulley torque, belt installation and pretension, weld distortion, service access and clearance under deflection. Test front and side strikes on a fixture, then check alignment, belt tracking and floor clearance through the fold.

## Pickup

The 155 rad/s command corresponds to 4.43 m/s unloaded at the 2.25 in tread. The index slows from 104 to 85 in/s near the receiver. The approach requests 2.7 m/s and brakes as the ring comes in. Lower rollers use rotating contact surfaces. The inspector approximates upper compliance and drive inertia. Verify compression, friction, current, deployment and off-axis captures on hardware. The [results](../../onyx27-tests.json) record simulated floor-to-grip times. Workbench and match previews retime a flat pickup trace for playback.

## Rebuild

Use a disposable checkout with Git objects 3de4c5b and 82e7958. The installer overwrites generated files. Start in this directory with Node, Python, CadQuery, NumPy and fast-simplification installed.

```
python intake.py
python check.py
node install.cjs ../..
node motion.cjs ../..
python proxy.py ../..
cd ../..
node src/onyx-vision/verify.mjs --seal
node src/play/build.cjs
node build.mjs
node src/onyx-intake/handoff.cjs
node src/onyx-vision/sweep.cjs mine 0 low high slot gem
node src/play/check-r9.mjs
node src/play/match-lite-checks.mjs
```

Refresh the STEP hash, deployed image and test record after regeneration. The solid intersection check covers new lower parts at nominal alignment.
