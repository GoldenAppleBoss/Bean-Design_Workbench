# BioBean V5.4 battery exchange

The battery exits over the rear bumper. The four MK5n modules, bumpers, frame, runners and bellypan stay bolted in place. Only the pack and its sling leave the bay. Each spare needs a fitted sling and insulated terminals.

![Battery moving through the rear opening](exchange.png)

| Seated, both keepers engaged | Open, both keepers indexed out |
| --- | --- |
| ![Both rear keepers seated](bay-locked.png) | ![Both arms swung clear](bay-open.png) |

## Pit sequence for prototype review

1. Empty both Seed pockets and secure the chassis. With everyone clear, bring the launcher to its 33° service position. Isolate power, restrain stored energy and support the launcher independently before reaching in. With the launcher supported, hand-seat the [service pin](service-pin.md) through the right tower into the aligned cheek. Verify engagement. The pin stays with the pit tools.
2. Disconnect the battery by its connector. Secure the insulated leads outside the removal path. Use the sling for the pull and support the case during the lift. Never pull the cables.
3. Pinch each keeper low on the upright, keeping the back of your hand below the rear meter belts. Lift the captive keeper 7 mm to free its locating lug. Rotate it outward 132° and seat it in its open detent. Neither keeper comes off.
4. Draw the pack straight back 35 mm on the runners to clear the fixed front lips. Raise the handle end first, supporting the case as it tips about 23° and comes over the bumper. Keep fingers out of the runners and pinch points.
5. Lower a prepared pack front edge first. Set it on both runners, then slide forward to the stops under both lips. Lift and turn both keepers back. Confirm both lugs have dropped fully and tug the handle to check retention. Check terminal protection, lead routing and polarity before reconnecting with the breaker off.
6. With the launcher still independently supported, unload and remove the service pin. Account for the pin, tools and temporary supports. Clear all hands and personnel before returning the mechanism to service.

In the served Workbench choose **BioBean → Battery swap**, or open `play/inspect.html?inspect=biobean&rev=5.4&run=battery`. Scrub to 5.6 seconds for the extracted position. The 12-second sequence shows the order of operations. It omits isolation, wiring, the independent support and the crew's handling time. The returning model represents the next pack.

## How the battery stays put

Two low-friction runners support the pack. Side guides resist lateral motion. The forward lips and the two rear keeper shoes capture the case vertically and longitudinally. The springs seat the index lugs. The lugs and stops carry the restraint load. A continuous webbing sling stays on each battery. The breaker and inertial sensor sit outside the exchange path.

Ten [adhesive polyurethane pads](battery-pads.md) cushion the forward hooks and rear swing keepers. Check that the pad edges are secure and that both lugs drop into their detents.

The nominal pack is the MK ES17-12 (WCP-1492). Allowances in the CAD are about 1.56 mm per side, 0.61 mm at each padded end and 0.664 mm under the padded retaining faces. The two keepers have 5.5 mm locating lugs. Each return spring has an estimated 5.1 N seated preload and a 16.9 N force at full lift. Measure the largest dressed pack and shortest available clearance before setting the final stops.

## What the checks cover

- [Exchange motion](service.json) and [collision report](exchange-check.txt) cover both keeper sweeps and 524 samples of the pack, handle and sling. Installation retraces the removal path. These are discrete checks on the nominal geometry.
- [Grip and support estimates](bay-review.txt) use a 58 × 96 × 58 mm hand and a 66 mm diameter forearm envelope. The simplified reach check excludes the held assembly. Check actual gloved access, two-handed lifting and keeper operation with the crew.
- [Keeper access](keeper-access.txt) checks 293 positions on each side. A simplified 52 × 72 × 38 mm hand with two 17 mm wide fingers cleared the swing with the palm centered 31.8 mm above the top of the upright at Z 161 mm before lifting. Raising the grip another 17 mm intersected the rear meter belts on both sides. These are two tested examples. Actual wrist motion, glove sizes and the path to the keeper still need a crew trial. If access is tight, stop and revise the release before using it in the pits.
- [Launcher pin check](service-pin-check.txt) covers insertion in both intake positions. The [shop pin STEP](BioBean-service-pin.step) is separate from the robot. Validate the pin, receiver and supporting structure on a restrained fixture.
- [Sheet and supports](structure.md) show the direct load path to the rails. Verify sling stitching, guide wear, retention under shock and inversion, spring fatigue, lead strain relief and clearance with the real harness installed. Trial the swap with an inert weighted dummy first. No physical swap time or retention rating has been established.

Review [FIRST safety guidance](https://www.firstinspires.org/hubfs/web/volunteer/frc/safety-managers-training.pdf?hsLang=en#page=3) and the team's energy isolation procedure before testing.
