# BioBean v6.2 four-roller intake

This revision adds a powered lower transfer roller to the three-roller layout in triangle.md. The original lift shaft drives the new shaft on the left through a 231 mm pitch length, 6 mm wide 3M belt. Two 24T pulleys give 1:1 rotation at 79.5 mm centers. The drive pulley replaces the left lift shaft collar. Both lower shafts rotate opposite the upper shafts.

The added 37 mm diameter tread spans 360 mm and protrudes through a 38 by 363 mm window cut in the inclined polycarbonate sheet. Its center in deployed robot coordinates is X 454 mm, Z 110.888 mm. The two side plates support the shaft in 10 × 19 × 5 mm bearing envelopes. At the nominal 2.25 m/s lead surface speed the new roller runs at about 1.72 m/s.

Playground resolves contact against the moving lower tread and the edges of the window. The deck resists sliding. The Seed can coast briefly between contacts. The test in biobean-physics-checks.mjs repeats full-speed entries with zero deck friction. wing-live-checks.mjs requires positive work by the fourth roller and seating in either pocket.

Use four.py --publish with the v5.6 source assets and the Open Cascade environment described in the script. Run four-checks.mjs and biobean-step-check.mjs 6.2 in src/play. The STEP and display model represent a design study. The checks cover changed B-reps, STEP digest, mesh reconstruction and sampled motion. Verify belt pretension, tooth profiles, axial retention, bearing fits, bonded joints, motor load and actual grip on hardware before fabrication.
