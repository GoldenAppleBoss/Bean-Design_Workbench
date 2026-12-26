# Dumper F3 · powered intake and folding shoe

The front pickup pulls FUEL against two powered rear rollers. The ground roller pushes up on the ball. The lift roller carries it over the bumper and onto the apron. A smooth bridge between them keeps the bumper cover out of the contact path. Both kicker surfaces move counter to the pickup. The existing two pickup motors power all three rollers.

## Assembly datums

Dimensions below are inches in deployed CAD coordinates. X points forward, Z points up and the shaft axes run along Y. Left is positive Y. Datum tolerances, torque limits, wear and adhesion require a physical trial.

| Axis | X | Z | Contact OD | Motion |
| --- | ---: | ---: | ---: | --- |
| Arm | 12.00000 | 9.00000 | — | 0° to 108° |
| Pickup | 22.51938 | 6.05000 | 2.000 | Driven directly through equal 24T pulleys |
| Reverser | 21.97108 | 7.65915 | — | One 34T pair per side on 1.700 in centers |
| Lift roller | 16.57098 | 7.28000 | 1.125 nominal | Left reversing shaft drives a 70T belt |
| Shoe pivot | 17.57000 | 6.59646 | — | Right reversing shaft drives a 61T belt |
| Ground roller | 17.57000 | 3.25000 | 1.125 nominal | Live pivot drives a 49T belt |

Each 9 mm wide HTD 5M belt runs over two WCP-1420 15T pulleys. Belt pitch lengths are 350, 305 and 245 mm. Corresponding center distances are 137.5, 115 and 85 mm. The live trunnion keeps the final belt length constant as the shoe turns. All three shock-sensitive center distances are fixed. Check actual belt length, tension, tracking and shaft parallelism before committing the plate holes. The digital belts are backing envelopes. Stock availability and working loads are unverified.

## Assembly sequence

1. Set the [two fixed towers and main folding arms](coupling.md). The deployment stop shares its axis with the fixed link pin at X 12.640, Z 7.64988. Install the bored elastomer stop against the tower, then the thrust collar. The opposite arm uses the mirrored stack.
2. Insert the rounded hex stubs into the 24.770 in pickup tube hubs. Fit the segmented 2 in tread over the tube. At each end, fit the driving gear between the hub shoulder and bearing. Keep the timed hex broaches on the correct faces. Each custom 34T, 20 DP spur gear has a 20° pressure angle. Backlash and tooth-root finish require a sample check.
3. Assemble each reversing shaft between the main cheek and its inboard bridge. Install the turned spacers, pulley and reversing gear in the order shown by [the part generator](kicker.cjs). Seat the bearing rings against the outer cheek. Use the two matched 1.175 in threaded standoffs at each bridge. Check for unloaded free rotation and mesh across one full revolution.
4. Fit the left belt to the lift roller. Fit the right belt to the outboard pulley of the live trunnion. The adjacent trunnion pulley powers the ground roller. Trap the four tabs of the 1/8 in bare aluminum bridge in the blind pockets of the opposing shoe cheeks as the ground roller and its belt go in. The shield moves with this assembly. The 7/8 in inserts and the bonded tread wraps need retention tests.
5. Install the two 5.80664 in links on the same kinematic branch. When deployed, each moving pin is at X 18.42221, Z 8.18193. The 1.800 in crank turns another 76° relative to the main arm. Use the .250 in sleeves through the .253 in eyes, fit the thrust collars and tighten the slotted pins against the sleeves. Confirm the links can turn freely without side load. The pilot and thread envelopes in CAD are assembly references. Pilot drill and tap the mating threads for the actual pins.
6. Verify the [external guards and nose pieces](../fabrication/README.md). Sweep the entire stroke with drive power isolated and the mechanism supported. Inspect the trunnions, covers, side sheets and net for witness marks. Verify the measured stop positions and roller direction before a current-limited pickup trial.

## Design checks

The BEAN intake guidelines cite 5940's 2025 continuous-contact roller for minimizing exposed gaps. The 2025 2910 binder uses an eight-minute service target. This layout uses a continuous wrap on each kicker and exposes both reversing bridges for service under the covers. The custom tread fit, ball behavior and service time still require testing.

| Check | Finding |
| --- | --- |
| INT-1 · usable width | The three modeled tread spans are 24.75, 23.50 and 22.40 in. Test the actual edge capture width. |
| INT-2 · speed | The CAD benchmark runs at 2,653 rpm. The pickup surface travels at 23.15 ft/s and the two nominal 1.125 in surfaces at 13.02 ft/s. The BEAN calculator gives 40.5, 32.4 and 27.0 ft/s at 80% X60 FOC free speed for reductions of 1, 1.25 and 1.5. The equal ratio keeps the existing outer transmission and allows speed control. |
| INT-3 and INT-4 · grip and compliance | Nominal pickup-to-ground and pickup-to-lift gaps are 4.124 and 4.512 in. A 5.91 in diameter ball needs substantial deflection to pass. Measure force, slip and temperature with fresh and worn FUEL. The simulation's compliant-contact settings are estimates. |
| INT-5 and INT-6 · support | Ground impacts load the two bearing cheeks, trunnions and links, then the main cheeks and frame towers. The bridge shields the bumper. The existing nose beam remains above the pickup. Validate bending, shock load, link buckling and retention on hardware. |
| INT-7 · travel | The four-bar ties shoe travel to the primary arm and its stops. The modeled minimum effective lever arm is 0.963 in over 1,081 sampled poses. Verify stop compression and loaded travel. |
| INT-8 and INT-9 · service and capture | Time tread and belt replacement. Confirm capture on the transfer beams before folding. Do not close the mechanism on a trapped ball. |

With the BEAN X60 FOC motor model, a hypothetical 40 A stator limit gives approximately 0.70 N·m per motor. Assuming 90% transmission efficiency and assigning one motor entirely to one kicker gives about 44 N of tangential force at the roller or a 53 N belt tension difference on the 15T pulley. Shared pickup loading, preload, inertia, impact and asymmetric jams change those figures. Use these estimates only for preliminary sizing.

The [stock ledger](kicker_sources.json) supplements the existing [transfer parts](transfer_sources.json). The body IDs beginning with `kicker` or containing `.kick.` account for approximately 3.60 lb of gross modeled hardware, including 1.86 lb assigned to the folding shoe. These faceted-volume estimates use 0.0975 lb/in³ for aluminum, 0.1015 for 7075, 0.283 for steel, 0.041 for silicone, 0.044 for belts and 0.051 for acetal. They exclude any credit for the previous passive tube and the smaller pickup sleeves.

## Reproduction

Run `node Library/kicker-check.cjs 1` from the Dumper F3 source directory. The check reads the built model, evaluates the two involute pairs at 24 phases each, verifies the three belt lengths and samples linkage closure every 0.1°. The fold mesh check uses a 1° interval. It checks transverse triangle crossings on the local intake interfaces. Run the complete [robot sweep](../sweep.cjs) as well for the chain, other subsystems and full field of motion.

The 2,251-body build before splitting the roof cords into 18 additional spans passed the local check with zero reported crossings for 147 tracked intake bodies at 109 fold positions and 48 gear-pair poses. The nominal minimum ground-roller to bumper gap is 0.1325 in. The pickup and ground roller come within 0.1600 in of each other when stowing. The closure error across the sampled linkage positions stayed below 0.000001 in. These checks do not cover manufacturing variation, fully enclosed bodies, elastic deflection or every position between samples.
