# Onyx 25 fastener review

## Scope

On the v24 reference, a triangle screen around fasteners, side rails and the pan identified 636 candidate pairs. OpenCascade solid intersections confirmed 188 pairs with positive volume, including tapped joints represented by overlapping nominal diameters. The largest measured pair was a carrier stud crossing its undrilled carrier at 131.04 mm³. The mesh screen alone would overcount interference at touching surfaces.

The hardware revision changes 171 placements, including 39 new STEP definitions. All 39 pass the OpenCascade single-solid validity check. Their display meshes have two incident triangles on each undirected edge. The part count remains unchanged.

The repeat check covers all 188 original positive-volume pairs. It also checks adjacent material at the changed placements. All 514 frame and hardware pairs and 168 stowed carrier and riser pairs report 0.000000 mm³ at six-decimal precision. [Pair register](hardware25-intersections.csv) lists the 188 original positive pairs by ID. 
A second check used the integrated v25 stowed geometry. It tested 210 changed or additional pairs around the helical screws, bearing and tower revisions, transfer motor, pilot and drive parts. These revisited 48 pairs from the earlier checks and added 162. The last tower revision received a further 24-pair check. All returned zero common volume at seven decimal places in mm³, including both H0682 and H0683 against R0015 and T0220.

The [combined ledger](hardware25-ledger.csv) identifies 844 distinct tested pairs across these checks and records which checks used the merged model. Values are nominal static CAD intersections. The tests cannot establish a physical load rating, a toolpath or full-range clearance for every component.

## Frame and panel

- The 0.032 in pan retains the original outer contour and local swerve reliefs. Drill 28 holes at 0.131 in for the installed 1/8 in blind rivets and 16 holes at 0.180 in for #8 screws. The 0.0945 in clamped rivet stack includes one 1/16 in tube wall. The 5/16 in #8 screws seat on the underside and clear the ends of the tapped holes.
- Cut the 2 × 1 × 1/16 in punched end rails to 19.850 in, leaving 0.175 in to the first punch. The 0.500 in pitch aligns with the MK5n screw axes. Match-drill the latch and panel holes separately. The four endmost latch rivets move inboard of the captive latches. Both side rails now accept the frame ties with 3/16 in blind rivets at a 0.1875 in installed grip.
- Use 0.196 in #10 holes in the saddle bridges. Chase cut 10-32 screws to 2-9/16 in for 0.155 in nominal tapped engagement. The MK5n head and housing datums are retained. Nominal supplier thread engagement is represented at minor diameter. The #8 seat screws, drive clamp and sheave feet also clear their neighbors.

## Transfer and carriage

- The two Roll 2 plates have shorter ends to clear the towers, feed bearings and cable path. They bolt to offset hanger tabs and tower return cleats. Seat the washers against the lap and the locknuts against the washers. The plates retain the shaft axis, use a nominal 0.875 in bearing seat and include a 0.039 in entry break for the flange fillet.
- The carrier restores material under each 10-32 threaded land. The pocket accepts the 1/8 in web. Each 5/16 in screw has an 82° seat below the guide plane. The head and shank remain separate occurrences of one screw for continuity with prior assembly IDs. Install the screws before the liner. The web has separate spotfaces for the bearing flange and shield.

Confirm end-rail edge distance, screw thread engagement, rivet selection and grip, real bearing insertion force, pocket depth, weld fixture alignment, heat effects and fastener access before release. The shop has no dedicated mill. Specify router finish passes and inspect coupons or outsource the close tolerance pockets.
