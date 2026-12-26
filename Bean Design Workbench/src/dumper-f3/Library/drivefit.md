# Dumper F3 • roller and fold drives

Dimensions below are in inches. Shaft stations use absolute Y on the mirrored systems. A motor face is the plane at the base of its 0.750 in pilot. Six individual Kraken X60s drive the floor, primer and collector without reduction. A separate X60 folds the arm through a two-stage gearbox.

## Torque paths and service

| Location | Fixed joint | Rotating joint | Axial stack |
| --- | --- | --- | --- |
| Pickup, both sides | Three 7/8 in screws through the recessed tower, cut posts and 1/4 in register plate | WCP-1118 SplineXS to rounded hex. The powered shaft passes through the fixed and swinging bearings independently of the fold sprocket. | Face 12.14237, 1/4 and 1/16 in spacers, adapter 12.675–13.675, outboard washer and #10-32 screw |
| Floor, both sides | Three 7/8 in screws from a continuous 1/4 in bracket to the pilot plate and motor. Two 1/2 in screws tie the bracket to its lower foot. | WCP-2253 15T SplineXS input and 15T bank driven pulley | Face 11.84862, three 1/4 in spacers, pulley centered at 13.100, washer and screw |
| Primer, both sides | Three recessed 1 in screws through the 3/16 in feed plate and standoffs | WCP-2254 20T SplineXS input and 20T driven pulley | Face 11.52862, three 1/4 in spacers, pulley centered at 12.780, washer and screw |

Each register plate locates on a factory pilot and uses three existing #10-32 ports on the 2 in bolt circle. The floor motor heights come directly from the two different belt axes. No new machining of the Kraken is required. In the display meshes only, the engaged female thread is opened to .197 in to accept a nominal external thread without modeling helices. Use factory threads on real parts. On the new plate and foot threads, use a #10-32 tap and its specified pilot drill, never the display clearance. Verify shaft shoulder, thread depth, fastener length, tension and rotating clearance on the physical stack. The 1/4 in floor foot is tapped for four WCP-0257 bolts through the existing .196 in side-rail bores at X 4 and 6, Z 2.25 and 3.25. Each sits on a .270 in WCP-0202 standoff between rail and foot. Each screw has .230 in of nominal engagement. Install from outside before fitting the bumper. The .101 in high heads leave .029 in nominal clearance to its backing. Verify that clearance under load, along with thin-wall rail compression and thread preload.

The X60 STEP split station is .22013. The full motor shaft extends to 1.470965. Each of the six hubs overhangs the shaft by .061665 in, leaving .282085 in engagement of a .375 in retainer with a .03125 in washer. Clamp the inner stack against the shoulder without placing preload across the arm pivot. See [WCP SplineXS accessories](https://docs.wcproducts.com/welcome/electronics/kraken-x60/accessories/splinexs-bore) and [WCP installation notes](https://docs.wcproducts.com/welcome/electronics/kraken-x60/kraken-x60-motor/how-to-articles/installing-items-on-splinexs).

## Fold

The [PlanetaryX](https://docs.wcproducts.com/welcome/gearboxes/planetaryx) uses the WCP-1476 base kit, WCP-1474 4:1 cartridge next to the motor and WCP-1475 5:1 cartridge next to the output. Two ultra-low heads mount the input plate to the existing ports of the X60, clocked 30°. Four WCP-0269 2 in cap screws clamp the stage stack. The supplied gearbox assembly STEP contains three stages. Only the two end assemblies and the input and output hardware are used from that file. Both selected cartridges have their own WCP STEP. The complete stack spans Y 1.25–4.25 with a 1/2 in hex socket from 3.750 to 4.240.

The vendor cartridge is a single solid. Only the exposed input and output splines are split for animation. The inaccessible interstage mesh stays inside the stationary cartridges. The WCP input coupler is keyed to the X60 and the visible input teeth at 20 times socket speed. The output socket follows the pulley and jackshaft through the 1:1 belt. With the 12T to 18T fold chain the nominal motor to arm ratio is 30:1. At the same approximate 40 A stator condition as below, ideal arm torque before losses is about 22 Nm. At 5,800 rpm free speed the theoretical arm speed is 193 rpm. Both are limits for initial sizing. Use bounded position and acceleration profiles, check gearbox torque ratings and measure loaded arm torque and holding current before operation.

Fitted display meshes are simplified by up to .0015 in on the housings. Bearing seats, retaining ring, tapped threads the coupler bore (.0005 in radial allowance) and the two animated spline interfaces have display relief to avoid interpenetration of polygonal surfaces. Keep the actual manufacturer bearing fits and retaining grooves.

## Motion and load check

The 2 in pickup runs at about 2,653 rpm for 278 in/s unloaded. The reversing gear and unity belt stages run the 1.125 in kickers at the same rpm in the opposite direction, giving 156 in/s. The floor banks command 2,050 and 2,250 rpm and the primer uses 1,100 rpm. Paired primer drives must agree on common-shaft speed, with inversion for opposed mounting. Compensate the pivot drive for arm angle if commanding pickup speed relative to the arm.

Using the [WCP X60 field-oriented control data](https://docs.wcproducts.com/welcome/electronics/kraken-x60/kraken-x60-motor/overview-and-features/motor-performance) as a reference, 5,800 rpm free speed covers the largest command by 2.19×. A 40 A stator-current estimate from the 9.37 Nm and 483 A stall point, minus 2 A free current, gives roughly 0.74 Nm per motor before losses. At a 1.375 in radius this corresponds to about 42 N combined ideal pickup force. The 15T and 20T 5 mm pitch pulleys produce about 62 N and 46 N of ideal belt force difference per motor. These are sizing estimates. The animations use prescribed speeds and do not predict available torque under voltage sag, continuous thermal limits, jam recovery, belt skip or ball compression. Start with current limits and test thermal behavior and speed recovery under representative load.

## Regeneration

`drivefit.cjs` reads the checked-in occurrence patch and shared meshes. The patch applies after `coupling.cjs` and `retain.cjs`, before compaction. Use a scratch directory for regeneration.

1. Capture the model directly before the patch as gzipped JSON named `base-dfit.gz`. Add the source Library directory to `PYTHONPATH`. The conversion uses OCP, NumPy and manifold3d 4.
2. Supply WCP STEP files listed in `drivefit_sources.json`, including the full assembly as `PlanetaryX.step`, and the FRCDesignLib `X60.step` from `sources.json`. Preserve each checksum. Run `motors.py X60` to generate the untrimmed shaft input.
3. Run `hardware_step.py 0034 0202 0253 0308 0523 1316 1317 1463` for shared WCP blanks and bolts. Run `drivefit.py --vendor` to convert the remaining supplier STEP inputs and fit them. Cached tessellations allow further runs with `drivefit.py` alone. Copy the resulting `drivefit.json` into the Library directory.
4. Reassemble, inspect the shaft and seat interfaces at all fold positions and run the project STEP/OCCT checks before shipping.
