# Onyx v27 · forward AprilTag cameras

![Left camera and split clamp mounted on the forward brace](installed.png)

Download [the interactive review](Onyx-Vision.html) and open it locally. It includes both assemblies and 131 neighboring v27 parts. Drag to orbit and scroll to zoom. Choose **Clamp** to see the connector window. Import the [paired STEP assembly](vision-kit.step) in millimeters at Onyx's origin with no additional transform. This is an optional fit study. The full v27 STEP, its ten assemblies, mass budget and match solver remain unchanged.

## Placement

Crystal Caverns manual V2, pages 5–7, identifies tags at the Cave, Cave Exit and Mine. The design assumes forward approach tracking, with one independent view on each side of the carried object. The manual references do not specify this camera count. A single center camera would look through the scoring path. The two outboard cameras can maintain calibration while the elevator travels and leave the rear pickup clear. They do not provide continuous rear coverage.

| CAD datum, inches | Left | Right |
| --- | ---: | ---: |
| Fixed brace | S0845 | S0610 |
| Board rear X | 17.2375 | 17.2375 |
| Center Y | +12.72 | −12.72 |
| Center Z | 14.65 | 14.65 |
| Optical axis | +X, level | +X, level |

These are Onyx model coordinates. Measure the entrance pupil and transform each calibrated camera into the drivetrain coordinate system before using poses. With a **planning** half-angle of 35° horizontally, a centered point at lens height enters both views at about 18.2 inches ahead of the cameras (12.72 / tan 35°). A whole tag needs more distance. Staggered targets, game pieces and the raised wrist can still occlude one or both views. Confirm tag corners at the intended scoring and pickup distances. The level axis and fixed aim assume long-range acquisition before final approach. Use odometry for a short final approach with no valid tag and retain manual alignment.

## Hardware per robot

- Two [Arducam B0332 USB OV9281 global shutter boards](https://www.arducam.com/arducam-100fps-global-shutter-usb-camera-board-1mp-720p-ov9281-uvc-webcam-module-with-low-distortion-m12-lens-without-microphones-for-computer-laptop-android-device-and-raspberry-pi.html). Use the 38 mm square board with the 28 mm square mounting pattern. Stock unknown. The PCB, screw clearances, 1.6 mm thickness and Ø18 × 15.4 mm lens projection are fit assumptions. Check the received revision, rear components and USB exit before cutting.
- Machine two [rear carriers](carrier.step) and two [front caps](cap.step) in 6061-T6. Reuse the same parts on both sides by turning them over about X. Net aluminum at 2.70 g/cm³ is 45.15 g per carrier and 22.10 g per cap, 134.5 g fixed total before electronics, leads and hardware. No added elevator load.
- Eight M3 × 0.5 × 30 mm flat head screws with 90° seats and 6 mm heads. Eight M2 × 0.4 × 10 mm pan heads and eight 4 mm long insulating nylon spacers (4.5 OD, 2.2 ID). Check the actual heads against the seats. Screw threads are represented at major diameter and overlap tap drills intentionally. The carrier needs four Ø2.5 through holes tapped M3 and four Ø1.6 through holes tapped M2. Finish the cap at Ø3.4 through with Ø6 countersinks. Deburr the window and tie slots. Allow corner relief for the chosen cutter.
- Two short, restrained USB leads to a compatible fixed vision processor. Processor location, power, USB bandwidth and full wire routing require a separate electrical fit check.

## Install and inspect

1. Confirm a 0.760 × 0.550 in brace section. Check the rear saddle's 0.570 in channel. Seat the cap on the front and the saddle behind the tube. Fit the carrier with its window outboard. Center at Z 14.65 in. No structural holes or panel cutouts are required.
2. Tighten the four countersunk screws evenly. The nominal engagement is 4.6 mm. Check for tube wall distortion, thread stripping and slipping under shock. Set torque from a representative sample, use compatible thread locking and witness mark. Verify the cap stays flush. The screw tips project about 0.8 mm through the carrier.
3. Isolate the board with four spacers. M2 engagement is nominally 4.4 mm. Fit the board upright on both sides. Route the lead through the 20 × 30 mm window and restrain it at the tie slots. Keep the fixed service loop outboard of the hoist belt. Confirm plug access before reinstalling panels. Check nylon compliance and return to zero after a bump.
4. With power isolated, cycle the mast, wrist and climber with the leads and actual pieces present. Verify the nominal 0.165 in carrier-to-panel gap under panel flex. Reference lens front X is 17.907 in, inside the panel nose at 18.03 in. No front impact rating is implied.
5. BEAN ELE-2, ELE-3 and ELE-11 remain open until cable retention, shock and full-load tests pass. For ELE-8 gate measurements on distance, ambiguity and tag count. Reject duplicate or stale frames. Check both transforms against known field poses after service and test manual fallback (ELE-10).

## Verification and regeneration

The 34-solid STEP kit and both part files reimported as valid solids. Static testing used the 3,821 original v27 placements. Triangle-to-box checks found just the two intended braces inside the kit envelopes and no contact with the reserved connector boxes (X 15.4–17.08, ±0.36 about each Y and ±0.52 about each Z). The reference geometry placed no robot triangles inside either forward pyramid with horizontal and vertical slopes 0.71 and 0.46. That check excludes carried pieces and uses an assumed field of view.

The v27 inspector ran Mine, floor intake, low, high, slot, gem, climb and summit. Transformed bounding boxes of 1,764 moving bodies cleared the reserved volumes at 781 sampled poses. This checks the rigid link transforms at solver snapshots. It omits deformation, nonrigid graphics, intersample contacts, fastener preload, loaded cable motion and live image quality.

Run from the Workbench directory using Python with CadQuery and NumPy and the repository's Node runtime.

```sh
python src/onyx-vision/mount.py
python src/onyx-vision/check.py src/crystal/onyx-r9.bin --preview
node src/onyx-vision/sweep.cjs mine 0 low high slot gem climb summit
```

The intermediate vision.json is generated by mount.py. The offline preview embeds the repository's MIT-licensed Three.js build and the selected context geometry.
