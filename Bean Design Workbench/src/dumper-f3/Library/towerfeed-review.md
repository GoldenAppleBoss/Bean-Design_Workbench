# Dumper F3 tower feed review

## Feed path

The driven row sits between the floor riser and the first opposing tower roller. The riser and throat stay in place. The passive idler at X −4.83, Z 7.70 and all its hardware are retired. The new shaft center is X −5.470, Z 8.832565535 inches. Thirteen 2.25 × 1 inch AndyMark 35A wheels span Y −11.78 to +11.78 on 1.88 inch centers.

| Measurement | Nominal |
| --- | ---: |
| Riser to primer surface gap | 0.765 in |
| Gap between adjacent primer wheels | 0.880 in |
| Tower entrance gap on the roller centerline | 5.652 in |
| Compression of a 5.910 in ball on that centerline | 0.258 in |
| Clearance from wheels to the rear web | 0.863 in |
| Primer surface speed at 1,100 rpm | 129.6 in/s |

The powered face moves upward and toward the drum. The space below the row cannot pass a nominal ball. The listed compression is geometric at the center of a wheel. A ball bridging two wheels sees a different patch and may slip. Confirm staging and handoff with worn balls at all lateral positions.

## Mechanical interfaces

- Two retained X60s drive 20T to 20T pulleys through separate 65T HTD 5M belts, 9 mm wide. Each 325 mm loop fits the nominal 112.5 mm shaft spacing. The CAD shows the fitted backing. Check tension, flange tracking and motor synchronization on hardware.
- Cut new left and right 3/16 inch WCP-1316 support plates from blanks. Each has a 1.125 inch flanged bearing seat and two #10-32 tapped guard holes. The earlier hole pattern would leave an interrupted bearing seat.
- Each WCP-0783 is one purchased bearing. The STEP supplies a single solid. Separate the inner race at its visible 0.380 inch radius shoulder so its hex bore follows the shaft while the exterior stays fixed. The rendered race radius is reduced by 0.00045 inch at the seam to clear the 70-sided tessellation. This is a motion model allowance only. The bearing seat and hex fit remain unchanged.
- Form a 1/16 inch WCP-1313 aluminum rear web with 0.25 inch inside bend radii and inward side returns. Install the four WCP-0034 low-profile screws from the inside before inserting the shaft and wheels. The clearance holes are 0.201 inch. The tapped plate features show thread envelopes. Use a test bend and check actual springback before cutting the blank to final dimensions.

## Geometry checks

The installed assembly was checked against the F3 model used for this change. The 75 affected occurrences produced 170 static candidate pairs. The 16 moving shaft, bearing, pulley and retainer pairs with nearby stationary geometry were checked every six degrees, giving 944 additional positions beyond the initial pose. All 13 wheel rows were also checked as full cylinders against adjacent geometry. None of these checks returned a positive intersection above 0.00000001 cubic inch. These checks cover the primer and its mounting interfaces. They do not model bearing internals, belt teeth under load, fatigue, or the response of a physical ball.

## Design references

[Team 254’s technical binder, feeder section](https://media.team254.com/2026/12/c0cb3d22-2026-technical-binder.pdf#page=16) describes a low-compression path using three silicone-covered rollers and two drive motors. [Team 2910’s BLITZ discussion](https://www.chiefdelphi.com/t/2910-robot-reveal-2026-blitz/516325?page=5) describes the coordinated floor and tower speeds, and roughly 0.4 inch compression into the tower. These informed the placement and speed targets. F3 retains its own compliant wheel shaft, independent dual drive, and lower nominal squeeze. [WCP’s belt reference](https://docs.wcproducts.com/welcome/frc-build-system/belts-chain-and-gears/belts-and-pulleys) lists the 65T option and equal-pulley spacing relationship.
