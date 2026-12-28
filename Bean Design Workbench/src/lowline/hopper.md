# Summit H hopper lid

[Cut profile, millimeters](hopper-lid.dxf) · [Installed geometry](hopper.cjs) · [Measurement and contact checks](hopper.test.cjs)

The six-ball hopper uses a removable clear polycarbonate keeper above the two conveyors. It stays fixed during intake travel and climbing. The sheet overlaps both rear throat leaves by 1.00 in along X. The front edge stops 1.15 in short of the metering sleeve. The moving bow, mock mesh strips, reel, telescoping side hardware and pinion-side web return from the earlier concept are omitted. Fit the keeper with three transverse ribs above the sheet. This keeps the ball side smooth.

## Cut list

Dimensions are inches unless marked mm. Confirm stock thickness and hardware against samples before cutting. The drawing has one closed OUTLINE polyline and six DRILL circles without tool compensation.

| Quantity | Material or hardware | Nominal dimensions | CAD ID |
| ---: | --- | --- | --- |
| 1 | Clear solid polycarbonate | 11.500 × 15.750 × 0.125 | H-roof |
| 3 | 6061-T6 square tube | 0.500 square × 0.0625 wall, 15.750 long | H-cross0 to H-cross2 |
| 6 | 6061-T6 round spacer | 0.500 OD × 1.250 long, through drill 13/64 | H-0R-riser and counterparts |
| 6 | 6061-T6 round crush sleeve | 5/16 OD × 0.500 long, through drill 13/64 | H-0R-sleeve and counterparts |
| 6 | Steel button-head socket screw | #10-32 × 2.500, 1/8 hex socket | H-0R-head and H-0R-screw form one purchased item |
| 6 | Steel washer | 7/16 OD × 13/64 ID × 0.032 | H-0R-washer and counterparts |
| 6 | Steel locking nut | #10-32, 3/8 across flats, 0.250 nominal height | H-0R-nut and counterparts |

The initial CAD volume estimate is 0.813 kg for the lid, ribs and fasteners before accounting for trimmed rails. The screw and nut use a shared major-diameter interface. Verify actual head diameter, locking feature, socket depth and usable thread.

## Drill and assembly

1. Look down on the lid with the aft starboard corner at the drawing origin. X increases toward pickup. Y increases to port. The cut rectangle is 292.100 × 400.050 mm, 3.175 mm thick. Use both Y stations in every row.

   | X from aft edge, mm | Y from starboard edge, mm | Hole diameter, mm |
   | ---: | --- | ---: |
   | 38.100 | 7.620 and 392.430 | 6.350 |
   | 158.115 | 7.620 and 392.430 | 5.55625 |
   | 278.130 | 7.620 and 392.430 | 6.350 |

2. Maintain the original outer edge of keeper rails Q1 and Q64 and entry bevels Q6 and Q69 at 7.940 in from center. Trim their inside edges to 7.250 in from center. Remove burrs along the ball path. Drill the two keeper rails 13/64 at robot X = −1.200, 3.525 and 8.250 in, Y = ±7.575 in. Keep the existing support flanges and throat leaves. The first design placed the rear spacers through both leaves. Verify the spacer edge clears the leaf by 0.250 in after the move.
3. Drill both walls of each tube 21/64 on its centerline at 0.300 in from each end. Deburr the openings. Push the crush sleeves through both walls. Fit their ends flush to the tube faces so tightening does not collapse the tube. Check against the actual stock dimension.
4. Insert the six screws from below, with the low heads against the keeper rails. Add the round spacers, then the sheet, then the sleeved ribs. Add one washer and locking nut on top per station. Nominal grip before the nut is 2.017 in. Confirm that the 0.233 in of nominal thread projection clears moving hardware and that the sheet is free of stress cracks. Use a test coupon to establish clamp load. The larger end holes allow for sheet growth.
5. Measure from belt top to sheet underside at both sides and center. Design height is 7.295 in before deflection. Check a 7.10 in gauge through each lane, sweep the intake with power isolated and check access for removal before powered tests.

## Evidence and limits

Run `node src/lowline/hopper.test.cjs dist/assets/lowline/summit-h.json` from the Workbench root. It compares the drawing to the current assembly, verifies every fastener stack and checks deliberate misalignment and missing-hole edits. The sweep covers 601 intake positions and compares lateral extents across climb travel. The solver uses the panel's six measured bounds for surface, edge and corner contacts. Lowering the sheet 0.75 in in a copy tests sensitivity to compression. The old flange clearance is measured against the same trajectories.

The adverse test combining 7.10 in balls and a 0.75 in lateral approach offset lost pickup upstream of storage. Repeat both signs at 0.50 in offset to check the realigned approach. These are separate runs. Validate on hardware with worn balls, braking and off-axis pickup. The solver treats the lid as rigid. Verify bow, clamp retention, repeated shock, temperature growth and loaded service access before fabrication release. Regenerate the DXF with the test's `--write-dxf` option only after reviewing any geometry change.
