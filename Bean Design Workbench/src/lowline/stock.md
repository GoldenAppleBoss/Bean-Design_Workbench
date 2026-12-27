# Summit C supplier and fit notes

The browser pack contains 33 geometry keys. Use the occurrence list in the current model for purchasing counts. The pack includes spare definitions. The source URL, STEP SHA-256 and placement are in `LowVendor.spec`. The browser meshes are for display. STEP export reads the original B-reps and applies the same registrations. Rebuilding these assets requires the private supplier cache.

## Drive

Each [WCP X2i corner](https://docs.wcproducts.com/welcome/gearboxes/wcp-swerve-x2/general-info/kit-contents/complete-kits) contains one [X60](https://docs.wcproducts.com/welcome/electronics/kraken-x60/kraken-x60-motor/overview-and-features/physical-specifications) on the 12-tooth drive pinion and one [X44](https://docs.wcproducts.com/welcome/electronics/kraken-x44/kraken-x44-motor/overview-and-features/physical-specifications) on the 10-tooth steering pinion. The four corners account for eight of the 20 actuators. Eight additional Krakens and four REV servos bring the totals to seven X60s, nine X44s and four servos.

The X44 uses the [factory 1.375-inch bolt circle](https://wcproducts.com/pages/introducing-swerve-x2). The motor shafts are separated at round shoulders and clocked into the original SplineXS bores. Both pinions have zero common volume with their shafts in the checked pose. The steering path runs through the 38-tooth idler and 22/16 double gear to the 88-tooth ring. It retains [12.1 to 1 steering](https://docs.wcproducts.com/welcome/gearboxes/wcp-swerve-x2/general-info/ratio-options).

The [X2i aluminum gear allowance](https://docs.wcproducts.com/welcome/gearboxes/wcp-swerve-x2/overview-and-features/general-specs) is 3.398 lb. Add 0.295 lb for the WCP-1706 bottom support, 1.20 lb for drive and 0.75 lb for steering. Total per corner is 5.643 lb. The WCP-1705 plate already belongs to KIT-0097. WCP-1711 and two WCP-1724 parts replace the steel rotation double and idlers per corner. Select the matching aluminum double and second-stage gear for the [ordered ratio](https://docs.wcproducts.com/welcome/gearboxes/wcp-swerve-x2/general-info/kit-contents/ratio-kits). The supplied kit profiles are retained. Budget another 3.072 lb overall if keeping the complete steel sets.

## Rollers and controls

- [WCP-1284](https://wcproducts.com/products/wcp-1284) is a 0.039 lb, 2 × 0.5 inch stretch wheel. Its 1/2-inch installed hex boundary represents elastic fit. Leave the physical wheel bore untouched. [WCP-1299](https://wcproducts.com/products/wcp-1299) is a 0.188 lb, 3 × 1 inch solid-core wheel. [WCP-2144](https://wcproducts.info/files/frc/drawings/Web-WCP-2144.pdf) is 0.510 lb per 36 inches. The 0.314-inch through bore needs external retention.
- [REV-41-3336](https://www.revrobotics.com/Smart-servo-v2) servos are 60 g each. The [REV-11-1855](https://www.revrobotics.com/rev-11-1855/) hub is 44 g. Four simultaneous stalls demand 14.8 A at 7.4 V against 15 A shared. Stagger starts and limit sustained load. The [REV range sensors](https://www.revrobotics.com/rev-31-1505/) require separate I2C buses. Verify beam alignment through the guide apertures before driving the gates.
- [Limelight 4](https://docs.limelightvision.io/docs/docs-limelight/getting-started/limelight-4) includes its lens and weighs 0.30 lb. The [MK ES17-12](https://documents.andymark.com/cacc1eb873bfa1d6bda7b8a738560a16992dd936cd4f6e119a512326d85e2759/am-0844%20ES17-12%20User%20Guide.pdf) is budgeted at 5.9 kg. Reserve another 0.1 kg for a 6.0 kg unit. Verify actual cable, fastener and sensor masses on the scale.

## Winch

The motor face moves 1.52 inches inboard to Y 1.80. The [PlanetaryX base kit](https://store.ctr-electronics.com/products/planetaryx-base-kit-1-2-hex-socket) contributes the input and output housings, bearings, spline coupling and hex socket. Order WCP-1476 once. Two [WCP-1474 cartridges](https://wcproducts.info/files/frc/cad/WCP-1474.STEP) make the reduction 16 to 1. The cartridge CAD is a single solid per stage. This model does not expose individual planet teeth.

The housing stack spans 76.2 mm and keeps the chain at Y 5.24 inches. The socket, coupling and motor shaft use independent angular registration to line up their teeth. Sampled transverse sections cleared at the three spline interfaces. The four [WCP-0269 tie screws](https://store.ctr-electronics.com/products/planetaryx-1-3-stage-bolt-kit) correspond to the two-stage length in WCP-1483. The base and stages weigh 1.226 lb before external hardware.

Verify actual thread engagement, dowel locations, output shaft retention and access to the mounting screws. The [22-tooth GT2 stock](https://www.ondrivesus.com/documents/pages/pulley-stock-gt2.pdf) needs a custom REV broach on one pulley and a cross-pinned bore on its mate. The external tooth form is simplified. Verify belt rating, pulley retention and spring sizing. This fit review does not qualify loads, fatigue or manufacturing tolerances.
