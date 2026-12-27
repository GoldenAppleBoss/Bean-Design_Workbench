# Onyx pivot chain adjustment

The lower and upper climbing pivots each use two parallel RS25 chains. Each 16-tooth pair has fixed centres and shares a cross-shaft. Sliding a single bridge bearing would disturb both the shaft and its gear mesh. Two independent rollers now run on each side, one below the low loop and one above the high loop. They adjust without moving a shaft or changing a gear centre. This follows the final-drive tensioning principle in the 2025 Team 1323 arm review, Chief Delphi post 50, as summarized in the BEAN arm guidance. The slotted bracket and dimensions are specific to Onyx.

## Hardware

Two 1/8 in 7075 plates share the existing upper tie holes in S1534 and S1726. The four longer 1/8 in rivets on each side clamp the .125 plate, .072 tower and .0625 backing strip. The old .1345 in grip is too short. The native model represents the installed grip and head envelope. Confirm the selected structural rivet's actual grip range, shear, pull-through and setting clearance before release.

Each .261 by .733 in slot is perpendicular to its span. A 1/4-28 screw clamps a ground steel sleeve against the carrier. The acetal roller turns on the .375 in shoulder, with .004 in diametral clearance and .018 in total axial float. The nut clamps the metal stack. The roller remains free. The two sleeves have different offsets to match the two chain planes. Both chains are protected behind the side shield. The new hardware including the eight replacement rivets weighs an estimated .54935 lb before credit for the old rivets.

## Setting and limits

1. Support the climber mechanically and isolate power. Fit the carrier before installing the chains and side guard. Start with both rollers backed off. Install matched chain pairs, keeping the same tooth indexing at both ends. Check master link clearance.
2. Check both sides through a complete rotation by hand in both directions. Find the tightest spot. Each straight span in the ideal CAD model is already at pitch. Start with a small running gap there. The home geometry measures .0140 in low and .0120 in high to the nearest link. The two slots have .040 in outward and .432 in inward movement from home.
3. Adjust the rollers into **measured slack only**. Never drive them to the end of the slot on a new, pitch-perfect chain. Keep both sides phased and check load sharing. Counterhold the 7/16 in nut from inboard and use a 3/16 in hex key from outboard. Set clamp load using the selected fastener and joint specification. Recheck roller freedom and apply witness marks. Reinstall the shield.
4. Check under guarded low-speed reversal, then remeasure after initial bedding. Verify clamp slip, runout, chain walk, connecting link clearance, temperature, wear and bracket flex. Replace stretched chains as matched pairs when this fine adjustment is insufficient. A mismatch between parallel strands can put most of the load onto one side.

| Loop identification | Centre distance | Pitches | Maximum span deflection after gap | Estimated extra path | Roller reaction at 140 lbf chain pull |
|---|---:|---:|---:|---:|---:|
| T0018, T0023 low | 15.25 in | 138 | .420 in | .0292 in | 86.8 N |
| T0029, T0035 high | 13.25 in | 122 | .420 in | .0334 in | 99.3 N |

The [range calculation](range.py) uses smooth tangencies to a .64073 in pitch radius and a .625 in roller radius plus .115 in for half the link height. Roller travel differs from added chain length. The roller reaction uses the change in direction on both sides of the roller. These values bound the planned adjustment under ideal geometry. They omit polygonal action, impacts, chain elasticity and tolerances. Resolve those on hardware. Both spans can be loaded on reversal. This is a fixed adjustment, with no spring pushing against the loaded span.

The [climber load study](../lean-climb/A08.md) estimates 495.5 N per chain at nominal peak torque with equal sharing. The [Tsubaki RS25 catalog](https://www.ustsubaki.com/wp-content/uploads/general-catalog.pdf#page=9) lists 140 lbf, about 623 N. An additional 127 N would consume the nominal margin. Do not rely on that as a permissible preload. The prior sustained 45 A stall case still exceeds the working load. Verify overload protection, current limits, load sharing and arrest separately. These rollers address the four pivot loops only. The intake tray and index drives retain their fixed centres.

## Reproduction

Use the existing Python CAD environment with python-fcl and SciPy. Substitute the paths to the generated climb solids, public Workbench root and lean-step helper folder. Use the generated manifest alongside the other inputs to the native packer.

~~~sh
python takeup.py out
python "$HELPERS/fetch.py" "$ROOT" backers H0057 H0058 H0059 H0060
python anchors.py "$CLIMB" backers out/manifest.json
python check.py "$ROOT/src/crystal/onyx-r9.bin" out/manifest.json
python range.py
~~~

The [anchor test](anchors.py) uses reimported STEP solids to check the two webs, four backing strips, rivet seats and all four roller stacks at four positions. The [mesh test](check.py) checks nearby installed parts at home, sweeps the slots against adjacent hardware and measures the neutral running gaps. The same chain cannot remain straight when the roller moves into it. Only neutral clearance is measured for each roller's own chain. The unchanged inspector kinematics show the neutral installation. They do not calculate friction, link articulation or dynamic tension.

## Moving clearance

After repacking, run the following checks with the assembled robot.

~~~sh
node angles.cjs "$ROOT/src/crystal"
python travel.py "$ROOT/src/crystal/onyx-r9.bin" out/manifest.json
~~~

The [command samples](angles.cjs) at 1 ms intervals span -52.89 to +33.52 degrees with at most .825 in retraction per low stage. The [mesh envelope check](travel.py) allows ±70 degrees, up to 1 in retraction per low stage, the tray's entire forward half-turn and the entire slot range. Other nearby hinges use full rotations. Where bounding boxes overlap, the test uses projected separation including a radius-based allowance between angle samples. The assembled revision clears all 38,430 moving pairs checked across the elevator, climber, tray and handoff. The smallest rigid bound is .034 in between the low-stage idlers and the ends of the upper roller screws. This assumes the specified screw length. Check axial play, thread projection, tolerances and loaded deflection before service.
