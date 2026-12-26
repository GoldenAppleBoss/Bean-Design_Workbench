# Onyx v26 · wrist feed and lift

## Finding

The old T0245 feed sun had a 0.360 in round bore around a 0.31276 in major-diameter splined shaft. That left a 0.02362 in radial gap. Its input gear could rotate in the viewer with no physical torque path. H0830 also included the exposed shaft in the stationary housing.

## Changes

- Both H0830 and H0839 use the two solids in the WCP-0941 supplier model. The WCP-0941 STEP archived for R7 and the manufacturer download used for BioBean match byte for byte. The fixed motor and rear terminal insert share a mount transform. Dark charcoal cases and graphite terminal inserts distinguish the two surfaces. Each insert is counted with its motor.
- The exposed 15-tooth SplineXS output starts at the measured 0.21875 in shoulder. The feed rotor, retaining screw and sun share the H0830s0sun link, with four input revolutions per carrier revolution. The input link axis is reversed against the FeedGear axis. The lift shaft retains the LiftInput link and 9° clocking.
- T0245 preserves the 18 external teeth. A new one-piece steel sun has a shoulder boss, a bore cut with the actual supplier spline outline enlarged 1.1% radially, and a recessed 10-32 low head screw. The screw seats 1.094 in ahead of the pilot face, 0.002 in beyond the shaft end. Nominal thread engagement is 0.248 in.
- The stock 1.47075 in output would pass into the carrier. The two outputs are modified parts. Feed length is 1.092 in and lift is 1.180 in from the face. Both show a 0.159 in tap drill 0.300 in deep. Verify the supplier revision, shaft hardness, machining allowance, thread runout and actual engagement before cutting.

## Verification

OpenCascade reimported all five new STEP definitions as valid solids. The three pairwise common volumes among the feed shaft, sun and retaining screw were zero at the assembled pose. With the sun held fixed, 0.05° relative offset remained clear. At +0.5° and −0.5° offsets the common volumes were 2.29608 and 2.29617 mm³ respectively. These deliberately over-rotated cases locate flank contact on both sides. The front of the modified gear is 1.180 in from the face. The carrier starts at 1.192 in, giving 0.012 in nominal axial clearance.

The viewer uses a reduced mesh for speed. The STEP sources retain the B-rep geometry. The output screw uses the same root-diameter representation as the lift screw. This geometric fit check does not establish spline strength, fatigue life, clamp preload or tolerance-stack acceptance. The shoulder and recess require a specialist gear process. Confirm backlash, thrust clearance, screw seating and engagement on the actual assembly.
