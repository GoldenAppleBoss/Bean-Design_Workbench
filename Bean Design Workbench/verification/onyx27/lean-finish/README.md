# Onyx weight reduction after the intake reinforcement

The reference is the [reinforced intake release](https://github.com/GoldenAppleBoss/Bean-Design_Workbench/commit/61330eb609c092f0bf16e33573bc11420776deb1). Compare [dry mass by part](../lean/mass.csv), [native STEP evidence](../lean/evidence.json) and [the assembly procedure](../lean/README.md). The delta column in that CSV starts at the older 134.93 lb release. This table starts at 112.21 lb.

| Change from 61330eb | Dry lb added or removed |
| --- | ---: |
| [Both new bumper seats](../pivot/seat.json) | +0.0614 |
| [Four lift rails](sections.json) | −0.8439 |
| [Wrist transfer core and gear](wrist6.py) | −0.3349 |
| [Side cover stock, printed coating and sleeves](report.json) | −0.3134 |
| [Optical carriers](carriers.py) | −0.1949 |
| [Servo decks and Roll 2 webs](finish_webs.py) | −0.1467 |
| [Side cover and guide hardware](light_fasteners.py) | −0.1015 |
| [Compression sleeves and socket screws](extra.py) | −0.1975 |
| [Latch pins, washers and screws](fittings.py) | −0.1638 |
| Hardware and machining, net | −2.2352 |
| [Battery strap ledger correction](../lean/weight.py) | −0.0763 |
| **Revised model** | **109.8979** |

The eight strap segments were assigned aluminum density despite their polyester callout. They now use a solid 1,430 kg/m³ envelope. The geometry and strap stock did not change. Even retaining the old strap estimate gives 109.9742 lb. The ledger excludes battery and bumpers. Radio, main breaker, wiring and fabrication tolerances are still outside this model. Even small allowances can consume the remaining margin. For example, treating the 26 inherited stainless/nylon locknuts as solid stainless instead of solid nylon adds about 0.14 lb as an upper sensitivity. The actual inserts occupy only part of each nut. Weigh purchased parts and the complete wired machine before inspection.

## Machining and checks

- **Pivot.** Keep the five attachment holes per side, spindle broach, bearing towers, frame ties and deployment housing. The [deployed section](../pivot/seat.png) shows how the extra material seats on the bumper. Verify it on the finished cloth. The handoff rollers, drums, transfer guide faces and Citrus transmission remain in place.
- **Rails.** Alternate cuts on both sides of the captured channel. Each wall gets six blind recesses with a 0.100 in corner radius, 0.160 in webs and 0.057 in residual thickness. The [cutter check](pocket.py) compares removed volume against twelve complete pockets on each part. The 0.694 in belt passage, top caps, locking bores and follower features remain. The weaker local area moment of inertia drops as much as 28.4% at a recess. Check the [updated load results](../lean/loads.md), rail straightness and tracking with a payload.
- **Wrist.** Retain both gear faces and teeth on the WCP 72T blank. Machine six equal openings with 0.080 in corner radii, 0.270 in spokes and 0.475 in hub radius. Relieve both ends of the acetal core concentrically while keeping the OD, bore, 0.105 in rim and 0.420 in middle web. Verify runout, pinch deflection and gear fatigue. A 4.11 N·m input through 6:1 with zero losses puts about 121 lbf at the pitch line. One spoke carrying that load at a 1.325 in lever gives about 35 ksi nominal bending before stress concentrations.
- **Roll 2 and servo decks.** Open two 0.670 × 1.130 in pockets below each bearing. Keep the 0.150 in rib, full bearing seat and both bolt pads. Other cheek recesses retain 0.085 in floors. Machine the decks from below before welding. Leave 0.090 in under the tower strips and 0.070 in in other bays. Inspect flatness after welding and check jaw motion and shaft alignment under load.
- **Camera mounts.** Keep the eight bores, seal land, clamp and camera seats. The [seat test](land_check.py) checks the original and pocketed parts against the installed brace faces. New pockets come from the back. Inspect vibration and verify the camera alignment after tightening.
- **Covers.** Keep the two 0.009 in carbon faces per side. A 6.079 mm PMI core, two 30 g/m² bond coats, a direct printed graphic and edge sealing replace the prior core and PET overlay. Machine the crush sleeves to cured thickness. Test skin adhesion, local indentation and abrasion.
- **Hardware.** Specify certified Grade 5 titanium for the 148 listed positions. Preserve grips, shoulder dimensions, offsets, drive geometry and thread standards. Qualify each preload with the actual lubricant and mating alloy. Verify rear saddle slip, latch pin wear, galvanic isolation and locknut engagement. The CAD envelopes do not certify vendor availability or fastener strength.
