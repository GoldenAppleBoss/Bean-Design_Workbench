# Dumper F3 assembly and service

Dimensions below are inches unless noted. Apply the machining operations to the purchased parts in the source registers. The guard files are individual OpenCascade STEP solids. The full robot export uses faceted geometry and simplified threads. Drill and tap from the specified thread callouts. A displayed clearance cylinder is unsuitable as a tap drill reference.

## Intake protection

| Item | Robot quantity | Material and work |
| --- | ---: | --- |
| [Left outer cover](intake-guard-left.step) | 1 | WCP-1314 3/32 in 6061-T6. Counterbores face left, toward positive Y. |
| [Right outer cover](intake-guard-right.step) | 1 | Same blank, opposite hand. Counterbores face right. |
| [Nose lamination](nose-lamination.step) | 6 | WCP-1317. Face each to .225 and cut the wrap. Three per side fill the .675 gap. |
| Guard posts | 8 | WCP-0230. Cut to .675, deburr and chase both #10-32 ends. Cut two posts per 2 in blank. |
| Recessed screws | 16 | WCP-0034, #10-32 × 3/8 ultra-low head. Eight anchor the posts and eight release the covers. |
| [Pickup belt](https://www.zoro.com/bb-manufacturing-curvilinear-timing-belt-135-teeth-neoprene-675-mm-wide-5-mm-pitch-675-5m-06-675-5m-06/i/G205359085/) | 2 | HTD 675-5M-06, 135 pitches, 6 mm width. Use the modified 24T pulley stack. |

The flat-web covers occupy absolute Y 13.825 to 13.91875. Leave both faces full thickness outside the counterbores. This gives .0475 of nominal clearance to the sliding polycarbonate sheet. The two front posts locate the curved laminations. The nominal pulley flange gap to the inside of the cover is .035. Hold the post length and the three-piece stack together as a matched set. Check both ends for rocking and burrs before tightening. The narrowest edge near the toe requires inspection after any hard contact.

### Drill pattern

With the arm deployed, use the pivot bearing as the origin. X is forward and Z is up. The coordinates are identical on the two cheeks. Drill .196 through at each station. Counterbore .350 diameter by .068 deep on the **inboard** side of the cheek. Use .350 diameter by .067 deep on the **outboard** side of the cover. The cover has a .02675 web at the screw seat, so check bearing stress and screw pull-through on a sample.

| Station | X from pivot | Z from pivot |
| --- | ---: | ---: |
| Rear | 2.000 | +0.675 |
| Center | 5.170 | −0.130 |
| Front upper | 9.200 | −1.325 |
| Front lower | 11.310 | −3.800 |

1. Install the cheek screws from inside and seat the threaded posts before fitting the cover. The nominal thread engagements are .193 inboard and .34825 outboard.
2. Install the [fold sprocket stack](../Library/coupling.md) before the outer pickup pulleys. Face and reseat the 24T flanges for 6 mm. The new nose center is X +10.519383 and Z −2.950 from the pivot, or 277.5 mm between shafts. An equal 24T pair needs 120 mm of belt on the pulleys and 555 mm in the straight runs. Check the actual tension and tracking before committing the bearing locations to production.
3. Slide the three nose laminations over the two front posts. Place the cover with counterbores facing out. Install the four service screws. Check head recession and rotate the rollers by hand through a complete belt revolution.
4. To service the belt, isolate power and support the arm. Support the pressure wall, release the travelling guide studs, and slide the runner and its bonded sidewall off as a unit. Remove the four outboard guard screws. Lift the cover and nose stack. Keep the inboard anchor screws and cheek bearings seated. Recheck belt tracking, cover clearance and screw security before returning to operation.

### Overhead guides

Each upper slide carries a one-piece 1/16 in 6061-T6 tip and upright. The rail center is Z 21.595. The leading aluminum return now stops at Z 10.20 to clear the deployed intake cover at Z 9.97 during the pressure wall's independent sweep. Keep the clear leaf full depth. The lower fixed supports form short cross ties.

Cut the .146 slots with rounded ends and test the fit of the .134 running shoulders. Turn the low-profile studs from WCP-0912 7075-T6 stock. Tap the fixed rail and intermediate carrier #4-40. The base studs have a .107 shoulder and .077 threaded tail. The intermediate studs have a .116 shoulder and .060 tail. The .204 heads sit outside the slots. Insert the studs through the running stage into the respective carrier before installing the next stage. Verify the short threads, locking method, loaded deflection and resistance to racking on a sample assembly.

### Captive cargo net

The fixed crossmember at X 1.52 seats on the rear bulkhead and meets the two upper guide extensions. The moving crossmember rests on the pressure wall and its two screwed retainers at X 13.34–24.94. Model the end joints as rigid. Confirm joint details and bending under load before fabrication.

Both crossmembers use the same keyed head. Fourteen half-inch acetal shoes per end capture the outer cross cord at Z 21.85. Each shoe's .100 service slot faces away from the hopper. Retain the .173 cord in the .188 bore and align the shoe shoulders under the rail head. The original loose hooks are removed. Check pullout, wear, retaining stops and service access on a physical sample.

The two side hems span the corner attachments at Y ±13.16. The solver assumes taut hems with no vertical motion at the perimeter and 49 individually loaded interior knots. The 144 spans describe a gathered pocket using nominal PowerTye 50152 cord dimensions. The edge returns represent slack drawn out under load. Their displayed length change includes gathering. Measure the required skirt allowance, slack during retraction, tension, side deflection and contact with 5.91 in fuel before cutting stock. The 6.55 in crown is a simulation limit.

Use `node load-check.cjs` to test knot registration, mounting datums and the static 36-ball packing case. Run `node sweep.cjs --ram` to check both independent orders. Keep the intake down for a wall-first sweep, then reopen the wall before lifting. Once the intake rises, follow the clearance profile in `motion.js`.

### Sliding sidewalls

Each side has a stationary fence above the roller bank and a lighter leaf that travels with the pressure wall. The two overlap by .58 at full extension and by 12.18 at full fold along their straight edges. Both sides use the same coordinate pattern with mirrored Y.

1. Route the stationary fence from 1/16 in WCP-0856 and the 11.50 × .48 lower rib from 1/16 in WCP-1313. Relieve the trim spindle at X 1.028588, Z 14.798216 with a .645 radius. Surface-grind the positive Y WCP-0523 washer to .012, keep the full .625 OD and deburr the faces. Check the tapped depth before seating the original WCP-0034 screw. Its head clears the travelling leaf by .01675 at nominal dimensions.
2. Locate the rib at Z 16.45 and install eight WCP-0445 rivets from the outside. First hole X −2.50, then 1.50 pitch. For the upper attachment, drill .163 through the sheet and rail at X 2.37, 3.71, 5.44 and 7.43, Z 17.88. Turn WCP-0308 spacers to .0675. Use WCP-0447 rivets with the heads outside. The total grip stack is .210. Check rivet set on a scrap coupon and support the sheet during installation.
3. Cut each moving leaf from [Johnston Industrial Plastics 8010 0030 clear sheet](https://www.johnstonplastics.com/wp-content/uploads/2023/07/General-Purpose.pdf#page=1) at .030 thickness. The deployed outline spans X 8.62 to 25.03 and Z 8.30 to 21.59. Remove burrs and radius exposed edges. Keep the runner slot free and below the head path of the guide studs.
4. Dry-fit the runner against the inside of the travelling leaf. Use [3M 5925](https://multimedia.3m.com/mws/media/2366505O/3M-VHB-Tape-5925.pdf) .025 acrylic foam tape on clean, compatible bare surfaces. The horizontal bond is .220 × 15.68 centered on X 16.97, Z 21.455. The upright bond is .210 × 11.03 centered on X 24.895, Z 15.765. Follow the manufacturer's application instructions and verify peel strength and sustained load on material samples. Keep tape clear of the running slot.
5. Check the complete stroke with both sidewalls installed. Measure actual sheet thickness, tape build and bow. The nominal outside surface is Y ±13.99625 with only .00375 remaining per side inside the 28 in envelope. Verify the envelope on the physical assembly before use. Apply lateral load to each lower free edge, check the guard and trim cap for rub marks, then test repeated fold cycles, loaded impacts and retention. The geometric sweep treats both leaves as rigid.

To regenerate the two guard STEP files, nose lamination and mesh cache, run Library/sidewall_guard.py in a scratch directory with the Library directory on PYTHONPATH and supplier STEP inputs WCP-1314, WCP-1317 and WCP-0230. Copy the resulting STEP files here and sidewall_armor.json into Library. This operation supersedes the initial guard geometry from armor.py.

## Drive commissioning

Follow the [motor mounts and ratios](../Library/drivefit.md), [fold drive assembly](../Library/coupling.md) and [shaft stack assembly](../Library/retain.md). The [WCP SplineXS guide](https://docs.wcproducts.com/welcome/electronics/kraken-x60/accessories/splinexs-bore) identifies the motor interface. The two [PlanetaryX stages](https://wcproducts.com/collections/gearboxes/products/wcp-planetaryx) are 4:1 and 5:1. Index both parallel 30T belt runs at the same tooth phase. Both use matched 15T pulleys. The final 12T to 18T chain pair sets the overall ratio to 30:1. Keep the WCP-0799 collar tight to the spacer stack and mark it for movement inspection.

A preliminary BEAN calculator run assumed one X60 FOC, 60 A stator limit, 14 lb at an 8.42 in radius, 1,500 lb·in² inertia and a −16° to +92° stroke. Ideal travel estimates were .525 s at 24:1, .435 s at 30:1 and .387 s at 36:1. The corresponding holding estimates were 31, 24.4 and 20.1 A. These are sizing estimates. The 30:1 hardware preserves common 4:1 and 5:1 stages. Verify the load of the wall, payload, bearing drag, belt preload and transient current on the bench. Do not rely on motor braking to hold an unsupported arm.

### Checks before fabrication and operation

- Dry-fit both pivots and measure runout, chain alignment and end float. The closest nominal gaps are .00784 at the driven ring, .012 from a chain pin to the pickup pulley, and .029 from the floor attachment heads to the bumper backing. Stop if the tolerance stack consumes the gap.
- Check the planetary torque limits, belt ratings, tension and load sharing before full-current operation. The pulley spacing is fixed. Fit-check both belts and account for any saddle shims at the center bearing.
- Verify the guide pull and return, net tension and compression at the urethane stops. The viewer prescribes wall travel and belt envelopes. Loaded follower action, tension and elastic deflection need physical checks.
- Verify hood and drum balance, retention torque, thread engagement and any bonded joints. Check the double-sided hood drive with the actual belt and 40T input. Hand-cycle, then test unloaded at limited current before progressing to loaded cycles.
- Inspect the first article for guard deformation and loose fasteners. Measure replacement time, inspect cable service loops, and weigh the machine with its actual battery and bumpers. The simulation cannot establish field compliance or physical durability.
