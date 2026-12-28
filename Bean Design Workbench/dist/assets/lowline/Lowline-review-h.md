# Lowline Summit H

[Assembly STEP, gzip](Lowline-Summit-H.step.gz) · [Part register](summit-h.json) · [Lid drawing, DXF](hopper-lid.dxf) · [Cut list and installation](../../../src/lowline/hopper.md) · [Independent packaging measurements](checks-h-packaging.json) · [STEP reimport](readback-h.json)

**Prototype for fit review.** Use SDS MK5n corners and the fixed clear lid for this iteration. Two release holds remain. Check the motor pair on hardware and test realignment with oversize balls before approving fabrication. The simulations describe the stated geometry and assumptions.

## Which corner fits?

![MK5n drive arrangement and frame interfaces](drive-h.png)

I compared the cached SDS Parasolid assemblies with installed motors at the same wheel centers. The MK5n uses an X60 drive motor and X44 steering motor. Both motor seats in the available MK5i assembly take X60 geometry. These results apply to those particular files and configurations.

| Candidate on the G chassis | Front left | Front right | Rear left | Rear right |
| --- | ---: | ---: | ---: | ---: |
| MK5n length along chassis | 11 | 6 | 6 | 6 |
| MK5i | 6 | 2 | 3 | 3 |
| MK5n length across chassis | 0 | 0 | 2 | 2 |
| MK5n across, with H gate supports | 0 | 0 | 0 | 0 |

Numbers count intersecting pairs in the [original screen](drive-options-h.json) and the [revised screen](drive-fit-h.json). The screen uses tessellated shapes for 111 surrounding parts. It omits frame rails, pivoting parts and internal motor pairs. The separate STEP review measures the rotating envelopes, rail seats, bores and motor surfaces. The counts describe packaging in the tested orientations, not a ranking of module performance.

- Fit B at front left and rear right, A at front right and rear left. Wheelbase and track are 20.50 in. Keep the long axis transverse. The rear drive cans cleared the relocated feet Q112 and Q52 by **2.78 mm** in the screen. The folded intake drive remains in place.
- Drill 0.205 in through the rails at ±6.875 and ±8.375 in along the rail from center. The 0.200 in corner relief faces inward on each end. Use the STEP for the machined rails. The lightweight viewer draws their stock profiles.
- The wheel and fork have at least **3.58 mm** of steering clearance to the rails after a 0.10 mm radial allowance. A reviewer displaced a rail by 10 mm. It blocked all four through fasteners and entered the steering envelope by 3.28 mm.
- Each seat includes a 0.127 mm stainless shim. The assembly represents the X60 shaft-side port relief and excludes tape. Confirm these installation details with the supplier. The two equal shims preserve the distance between motor axes.

**Motor fit hold.** STEP measurement puts the X60 fillet and X44 can 52.0482 mm apart on center with a **0.01098 mm nominal interference** and 0.002033 mm³ of common material. Each of 81 registered clock pairs per corner still encloses a shared point. The model retains the original casing radii. Check production motor revisions, pilots, shaft engagement, fasteners and hot clearances with the supplier. Gauge a fully seated unpowered pair. If interference persists, qualify another motor pair or redesign around the MK5i and repeat the checks.

## Removable hopper lid

![Clear keeper, supports and hole locations](hopper-h.png)

Cut one clear solid polycarbonate sheet **11.500 × 15.750 × 0.125 in** (292.100 × 400.050 × 3.175 mm). The drilled sheet alone is about 0.445 kg. Three 15.750 in long 6061-T6 square tubes, 0.500 in across with 0.0625 in walls, stiffen the top. Six #10-32 stacks use crush sleeves and standoffs. The ball side stays smooth. The [1:1 drawing](hopper-lid.dxf) uses millimeters. The [assembly notes](../../../src/lowline/hopper.md) give hole sizes, spacer lengths and the rail trims. A 3 mm shift of the sheet blocked all six mounts in the independent check.

The lid underside is **7.295 in** above the deck. That leaves 0.295 in above a nominal ball, with 1.15 in to the metering sleeve along the feed direction. In the [hopper checks](hopper-test-h.json), nominal travel cleared the revised rail and post by 4.50 mm where the old rail intruded 4.18 mm. The fixed lid cleared the folding envelope by 14.18 mm. Moving the lid down 19.05 mm in the test geometry increased predicted peak roof reaction from 5.58 N to 70.04 N. Halving the time step changed the unmodified peak to 4.07 N. Treat these force estimates as a sensitivity check only. Test flex, wear, fastener retention and impacts on a physical lid.

**Approach hold.** Automatic feed scored 18/18 with 7.00 in balls across three placements. At 7.10 in diameter and ±0.75 in lateral offset the pickup took four of six balls and none exited. Both ±0.50 in runs scored six of six. Recenter before pickup and test both directions with actual balls. These were separate starts. The simulation does not demonstrate automatic recovery from a jam.

## Retained intake and climb

[Summit G](Lowline-review-g.md) documents the original team references, plate layout and gearing. H keeps all five intake rollers on the shared side plates, two 4:1 cartridges and the 3:1 and 2:1 spur stages. The [independent drivetrain review](checks-h.json) recovered the **96:1** ratio, measured six internal loops and recomputed 3,252 contact samples. The half-ratio challenge lost the ability to return the intake. The kicker backing strip has only **0.298 mm** of nominal clearance. Check tracking, runout, tension, gearing and structure on hardware.

- [Motion screen](sweep-h.txt) covered 601 deployment and 1,231 lift poses with no outstanding overlap candidates among the screened pairs.
- [Transport and lift](results-h.json) cover 46 feed and 34 climb cases, including deliberate failures. The centered six-ball trial took 4.856 s. High and medium holds took 9.767 s and 9.172 s after alignment. See the [power-cut tests](arrest-h.json) for ratchet behavior.
- [Mass and balance](balance-h.json) estimate **95.56 lb** with a 1.4 kg reserve before battery and bumpers, and **112.85 lb** with both fitted before balls. The model budgets 5.90 lb per corner plus the shims. Weigh the actual assemblies. The register includes 20 actuators, with four drive and four steering motors.
- [Reimport](readback-h.json) recovered 1,342 solids in 1,053 occurrences, including 175 supplier placements, in one assembly. Every source definition passed the topology check. This check does not establish clearance between separate solids.
