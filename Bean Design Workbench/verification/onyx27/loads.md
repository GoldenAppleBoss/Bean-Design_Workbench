# Onyx at f476378 under a 5g horizontal load

This is the earlier stowed carriage study. The [stationary extension study](bumper/README.md) covers the new rails, lock seats and bumper contact. The earlier actuator-only results describe the unlocked case.

**The supported carriage clears the stowed intake in the equivalent-static calculation. Full-speed collision survival remains unverified.** The worst case leaves **0.0499 in (1.27 mm)** after estimated allowances. The more serious uncertainty is the extended mast. Its lateral displacement is large enough to put the small-deflection model outside its reliable range.

## Closest approach

The [packed CAD sweep](impact-load/clearance.txt) examined 100,168 pairs. It found 0.124452 in between the integrated carriage web and the upper Citrus drum. The right-hand web, return and reducer plate are one part, S1061. No weld is required at either former seam. A pair of fixed towers seats against the existing intake straps to take inward stow load. The four Citrus bars, rollers, side drive, deployment axes and commanded stroke are unchanged.

The [plate and beam calculation](impact-load/impact.md) uses one common horizontal acceleration direction for the carriage and intake plus normal gravity. It combines the guide, carriage, reducer return, pivot and stop responses. It assumes the joints seat, the frame supports hold, the belts stay engaged and the stop shoulders carry load. It carries the inspector’s 1.747 kg ring as a design assumption. A physical sample has not been weighed here.

| At the closest pass | Closure | Gap after journal play | Remaining after allowances |
| --- | ---: | ---: | ---: |
| 5g, one stop takes load | 0.0171 in | 0.0999 in | 0.0499 in |
| 5g, paired stops | 0.0085 in | 0.1084 in | 0.0607 in |
| Twice the horizontal response, one stop | 0.0335 in | 0.0834 in | 0.0236 in |
| Twice the horizontal response, paired stops | 0.0199 in | 0.0970 in | 0.0409 in |

The governing single-stop result occurs 1.852 in into horizontal carriage travel at an azimuth of 176.3°. The doubled response rows are sensitivities for the near-roller clearance only. See [full numerical output](deflection.json) for the actual support cases, allowance budget and mesh refinements.

## Drive and retention

- Both 3.50 in shoes are captured. Interlocking T guides retain 2.342 in minimum interstage engagement. The [guide checks](impact-guide/guide.md) cover travel, pressure bars, eight pitches of belt engagement per side, stop support and the bonded rail skins.
- The [four case bolts and integral spindle](impact-reducer/README.md) replace the unsupported reducer and discontinuous quill. The [native fit checks](impact-reducer/fixture.txt) include 0.220 in nominal bolt engagement and 0.105 in static clearance between the nearest bolt head and arm.
- A near-home horizontal hit can backdrive the lift. The [pose replay](load-inputs.json) retains the same 55 A hoist and 50 A arm caps. At home the hold demand reaches about 78 A and 56 A respectively. At full height with a raised arm, the actuator limits cannot hold every pose.
- A 4.8 m/s stop at constant 5g would last 97.9 ms over 235 mm. Another robot's speed alone gives neither the force history nor the acceleration of this chassis. Treat that pulse as a sensitivity. The modeled home stop needs approximately 1.615 J across the pair, 0.0241 in compression and 5.27 kN combined reaction **if** the assumed force curve holds. The 2.50 J capacity at 0.030 in is a design target. It is unmeasured.

## Limits and hardware tests

The fixed rail reaches approximately 56.6 ksi nominal bending at full travel. The linear model predicts about 6.18 in lateral motion there. It does not resolve large-displacement contact, dynamic amplification, buckling, fatigue or joint slip. The [belt and guide screen](impact-guide/strength.txt) also finds about 55.5 ksi at the first guide lip. Strength of the actual heat-treated parts, adhesive joints, supports and purchased belt must be checked before accepting the assembly.

Use an instrumented fixture to measure force and displacement of the assembled sliders and seated stops in both directions. Verify preload, tooth retention, bearing fit, bolt movement, hex contact and residual set. Confirm the installed end-pad force curve absorbs the target energy before the 0.034 in backup and check rebound. Measure the full mast at several heights under controlled incremental loading before any collision qualification. A transient analysis needs the real bumper pulse, support stiffness, damping, actuator response and belt compliance.

The 43 [inspector simulations](scoring-results.json) test mechanisms, pickup timing, scoring and climbing. They do not include a physical impact test. Reproduce the structural inputs with `node verification/onyx27/loads.cjs <output>`, then `python verification/onyx27/deflection.py <output>`. See the [build sequence](impact-reducer/README.md) for the CAD and the independent contact checks.
