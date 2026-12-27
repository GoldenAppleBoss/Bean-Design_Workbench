# Summit C intake and impact guard

The bridge folds 64.8° about the live meter. The kicker link travels 232.8° relative to its carrier, for 168° net. This retains the pickup datums and a constant 1.100 in pitch spacing for the opposing 22T, 20 DP gears. The proposed 18T pulleys use a 144T, 720 mm belt. The sweep prescribes these angles. The deployment coupling, drive phasing under load, belt availability and tension adjustment remain engineering work.

## Installed geometry

- The stowed intake reaches X +12.7612 in, |Y| 12.7400 in and Z 25.5534 in. The ±12.875 in frame leaves 0.1138 in forward and 0.1350 in laterally before tolerances. This measures the intake only.
- The left and right 0.125 in 7075-T6 cheeks each weigh about 0.285 kg from their profiles and holes. The 0.710 × 0.035 in wall torque tie is hollow with tapped end inserts. The Ø0.765 holes in the two rocker links leave 0.2075 in rails to each side.
- Guard-tube is a 23.255 in long 6061-T6 tube, 1.25 × 1.00 × 0.063 in wall. Each end has a 0.50 in plug with a nominal 0.002 in bond gap per face. Two #10-32 fasteners on 0.70 in centers retain each cheek. A 0.5 in screw through a 0.0315 in washer and 0.125 in plate nominally engages 0.3435 in of plug. Qualify the bonded joints and provide corner relief for actual extrusion radii.
- Guard reaction passes through the plugs and cheek bolts, side plates, deployed stops and pivot supports to the chassis. The roller shaft is outside this load path. The guard stays attached during folding. An open 7.73 in high mouth clears a 7 in rolling piece.

## 400 N screening case

The check in `swing.cjs` assumes a simply supported tube, E = 69 GPa, a horizontal point load and rigid supports. At midspan the reactions are 200 N per side. Predicted stress is 37.97 MPa, deflection 1.008 mm and elastic energy 0.202 J. The 0.3125 in nominal rotating gap falls to 0.2728 in. Each deployed side sees about 7.21 N·m around its pivot. With a 1.031 in stop arm that is roughly 275 N at each stop. A quarter-span hit raises the nearer reaction to 300 N and its stop load to about 413 N. Local indentation, joint compliance and twisting are excluded.

This is a static comparison. An assumed 400 N is not a measured peak strike. For perspective, a 20 kg effective mass approaching at 1 m/s carries 10 J. A real impact needs bumper compliance, transient loading and attachment tests. Check bond strength, plate buckling, stop bending, pin fit, drive torque and repeated asymmetric strikes before release.

At 0.25 in lateral increments, an opposing corner with top at 7.75 or 8.50 in reaches the guard or cheek before a nose tread. A low 6.55 in corner can still reach the center roller below the crossmember. Lowering a fixed full-width tube into that opening would block the ball. Pitch, roll, glancing contact, blocked returns, production stock, gear fit, reimported STEP clearances and loaded pickup remain unverified.

Run `node src/lowline/swing.cjs --strict` against the generated C assembly. The sweep samples intake travel and deployed-lift motion. It separates nonconvex rolled edges from narrow tab contacts, checks the contact stops and runs a full tooth phase. It omits same-link contacts, treats several vendor components as envelopes and checks nominal rather than worst-case dimensions.
