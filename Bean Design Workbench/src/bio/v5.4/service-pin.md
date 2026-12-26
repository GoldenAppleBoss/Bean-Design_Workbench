# Launcher service pin

[Removable shop tool in its engaged position](BioBean-service-pin.step) · [Checks](service-pin-check.txt)

The service opening is under the rear launcher. In the 33° service pose, the hole in the idle pitch cheek aligns with a fixed receiver on the right tower. The pin enters horizontally from the right through the open center of the triangular guard, slides toward the centerline and threads into the receiver. Its smooth 3/8 in end crosses the rotating cheek. The receiver carries transverse load close to that cheek and the threads retain the pin axially. Only the receiver, screws and washers travel in play. Keep the pin with the pit tools.

The animation illustrates assembly order. Its timing does not predict a pit crew's swap time. Empty the mechanism of game pieces first. Isolate the drives and independently support and restrain the launcher throughout service. Never reach into the bay while the mechanism is energized or supported by motor torque. With the launcher restrained at 33°, check hole alignment, seat the pin by hand and verify full engagement before accessing the battery. Withdraw the tool with the mechanism restrained and the pin unloaded. Remove the service tool and account for it before enabling motion.

## Nominal dimensions

- Frame axis X −45, Z 336 mm. Tool enters in +Y. The fixed tower has a 12.7 mm clearance bore. The moving cheek has a 10.3 mm bore, centered at X −20.96034, Z 330.52706 in the zero-pitch pose.
- Bore the fixed aluminum receiver to 10.1 mm. Tap M12 × 1.75 from its outer end, 10 mm nominal full thread. The stepped steel tool has a 9.525 mm nose, 12.25 mm long M12 shoulder and a 28 mm grip. At its stop, the shoulder passes through the 3.175 mm tower and occupies 9.075 mm of the receiver. Neutral files show nominal thread envelopes without helices or machining allowances. Specify lead-ins, thread runout, tolerances and a grip finish before machining.
- Two WCP-0266 screws with WCP-0197 washers attach the receiver to the tower. Their 10-32 taps are at (−31, 345) and (−51, 320) in X, Z mm. The 24 mm diameter guide ends 7.91 mm short of the rotating cheek.
- Run `python service_pin.py --step` after `python build.py` to regenerate the separate tool. Its coordinates are the model's internal forward, left and up axes. Rotate −90° about Z to align it with the exported robot STEP.

The previous top-down approach strikes the new cover. The straight approach starts 380 mm out from engagement. The fit check reserves a 36 mm diameter coaxial driver around the 28 mm knob, out past the bumper. Use a positive tool grip. Glove fit and tool retention still need a physical check.

The load calculation uses gravity and the empty launcher's estimated mass distribution in the service pose. It ignores dynamic loads and assumes a rigid assembly. The pin, shoulder, receiver, tower attachment and cheek require physical load, wear and alignment checks on a restrained fixture before use. Do not rely on this prototype as a rated support.
