# 1833-26o-0000 · Onyx v24

## Solid CAD assembly

Export the stowed robot as an AP214 STEP with ten subsystem assemblies and 2,808 placed components. The 725 previously faceted placements now use solid definitions. The revised assembly includes four additional pivot sleeves and two split lock cartridges with four additional hub and sleeve components. It uses 20 Krakens.

The occurrence register maps 2,022 placements to R14 part references. The remaining 786 use new or revised solids, including machined profiles, turned parts, swept line and spring sections, vendor parts and fit revisions. Both the WCP 0724 and 1010 gears and the REV 11-1863 breaker use supplier geometry. The custom sections were rebuilt using drawings, scripted dimensions and recovered profile boundaries. Solid representation alone does not establish supplier accuracy. The keyed pulley retains a pitch envelope, and threaded interfaces use nominal diameters.

The rendered mesh and solid assembly use the same stowed placement table. The visible-pose export remains faceted. The 714,529,009-byte solid file passed a complete reference and checksum scan with zero faceted part definitions. OpenCascade reimported sample assemblies and individual revised solids. A full Onshape reimport and native mates remain unverified.

## Motor and bearing changes

The four pivot journal sleeves support the drive shafts. The 0.750 in X44 pilots locate in 0.753 in bores. Revised 0.875 in bushing seats follow the nominal BEAN aluminum press-bore convention. Both wrist bosses now reach their supporting cheeks and flanges, closing a measured 2.54 mm radial gap. The arm spars use the 1.60 in wrist jog.

WCP motor bodies retain their dimensions. The model includes application-specific shaft lengths, including 1.383 in on the swerve outputs, relieved side rails, revised hoist support and new spline interfaces. The four tested drive pairs have clearance when aligned and engage both opposing flanks within one degree of relative rotation.

## Simulated climbing

The dual-arm transfer uses 233.33∶1 pivots, 60∶1 winches and 45 A stator limits. Each spring-return lock has a torsion sleeve between its keyed hub and 36-tooth rim, with three interlocking mechanical stops. The model caps transfer payout speed to limit impact. The clock includes the approach, seating, transfer and settling.

| Test | Mass (kg) | Supply (V) | Finish (s) | Margin (s) | Peak pivot (N·m) |
|---|---:|---:|---:|---:|---:|
| Low rung | 69.00 | 12.00 | 3.27 | 11.73 | 57.21 |
| Traversal | 69.00 | 12.00 | 14.02 | 0.98 | 71.72 |
| Extra mass | 79.35 | 12.00 | 14.03 | 0.97 | 71.72 |
| Voltage sag | 69.00 | 10.50 | 14.20 | 0.80 | 71.72 |
| Combined | 79.35 | 10.50 | 14.22 | 0.78 | 71.72 |

Each of 19 simulated power cuts maintained support for the two-second observation window. The 10.85 s nominal cut reached 51.99 N·m, compared with 84.28 N·m in v23. The two releases run at different speeds, so this comparison alone does not quantify peak reduction. The largest sampled reaction reached 75.83 N·m and peak twist reached 17.72° against 27° of mechanical travel. The maximum drop was 0.694 in. Intentional rung misses and lateral slips both triggered loss of support.

## Contact regression

The 57 scenarios include 28 climb and fault tests, 22 field tests and seven open-floor tests. The solver uses 60 controller updates and 120 physics steps per simulated second. All 18 field pickups reached handoff in 1.17–1.43 s after ground contact. Flat-floor pickup took 1.42 s. L1, L2, Classifier and Gemstone completed with fixtures. Releases without scoring fixtures dropped to the floor. Normal tests registered no new self-collision stops against the 174 reference contacts. The seven line-routing samples showed no new interference. Playground uses the same robot geometry with its separate match solver.

## Engineering limits

This is a design preview. The planar climb uses constrained yaw and roll, idealized engagement and limited free-arm motion after power loss. The 69 kg baseline is a mass assumption. Verify elastomer stiffness, damping, bond strength, impact survival, lock release timing, chain load and wear under restraint. Measured bearing fits, shaft modifications, support welds and rail and bellypan fastener contacts still require engineering review. The simulation cannot establish safe load capacity, fabrication readiness or game legality.

Solid assembly SHA-256 0fb4acddf4877214acd81888ce76e5a3dfa533ea6bf4c61ab62a5aafa224d6e3
