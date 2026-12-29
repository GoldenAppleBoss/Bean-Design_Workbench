# R4B follow-up on B-yaw and trace2

**Prototype only. Fabrication remains on hold.** Reviewed the revision identified by B-yaw STEP manifest prefix `1620bac6a8da`. Ledger hashes and local checks are in `followup.txt` and `followup.py`.

| Check | Independent finding |
|---|---|
| Booster shaft | The revised 6.865 mm corner radius clears the supplier bearing by 0.010 mm and wheel by 0.025 mm in the local fixture. The original interference was 13.963 mm³ per shaft. The 7.95 mm shoulder sits inside the 8.00 mm inner land radius. Verify fit and axial retention in the installed export. |
| Launch yaw | At 20 N, estimated bending falls to 0.090 mm for the 9.525 mm riser, plus 0.073 mm for the 7.9375 mm return and 0.045 mm for a solid upper rail. With 69 GPa aluminum and ideal joints this leaves 0.442 mm of the 0.650 mm interference. The wheel, servo, cutouts and joints together must provide at least 45.2 N/mm. Measure preload and slip under load. The revised return clears the U0 belt envelope by about 20.9 mm. |
| Feed and aim | The 15-to-36 drive with 33.74 and 12.7 mm radii gives 1.107 times the bend tread speed, matching the revised model. All trace2 input hashes match. All 1,444 records report hits over 361 chassis headings, two masses and two layers at 1.2 m/s from a held Seed. Actual release yaw spans −170.32° to +179.14°. The adverse set includes three bore collisions and one miss. |
| Load sensitivity | Thirteen crossing records exceed the 1.746 N·m traction cap for one integration step. Across 20 convergence cases, peak reaction falls from 2.939 N·m at 2,400 Hz to 0.234 and 0.233 N·m at 4,800 and 9,600 Hz. All 20 report hits at each rate. Treat the coarse peak as numerically sensitive. |
| Weight and power | 50,684.918 g modeled plus 1,300 g allowance and 88 g for two planned REV-11-1855 modules gives **114.801 lb**, leaving **90.205 g**. Fifteen retained channels plus two bend and three shooter motors use 20/20. Each planned servo module serves three UltraSpeed units and one Balanced unit. The 9.480 A crossing peak covers six UltraSpeed units only. Verify both supply branches, both tip loads, concurrent current, wire mass and actual scale weight. |

This targeted review used vendor BREP fixtures, source dimensions and recorded trials. The full assembly, installed cable sweep, physical traction, continuous handoff, loaded Barn and electrical protection remain unverified here. The original fixed race shoe clearance of 0.206 mm still warrants a runout and bond check.
