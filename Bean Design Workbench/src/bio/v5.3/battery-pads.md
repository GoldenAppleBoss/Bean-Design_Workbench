# BioBean V5.3 battery cushions

[Ten-pad DXF in millimetres](BioBean-v5.3-pads.dxf) · [Contour check](pad-export.txt) · [Installed fit](pad-check.txt) · [Battery exchange](battery.md)

Ten replaceable pads sit on the aluminum faces that limit end play and upward travel. Each stationary hook carries three. Each moving keeper carries two. The locating lugs, shoulder screws and return springs stay metal-to-metal so compression of the cushions cannot change the depth of engagement. No adhesive contacts the battery. The case still slides on the two acetal strips.

![Battery retainers from below, pack and sling hidden](battery-liners.png)

Orange highlights the liners on the contact faces. The physical pads are black.

## Reference and material

The Workbench [2025 OP Robotics drawing register](../../play/op25.json) lists Lightning's wrist hard-stop shaft OPR25-P308 on page 153 and its polyurethane bumper OPR25-P330, McMaster 5234K82, on page 176. The [2056 release](https://www.chiefdelphi.com/t/502550) links the original documents. BioBean borrows the compliant contact surface backed by a rigid mechanical stop. The flat pads here are a BEAN adaptation for the battery.

The FRCDesignLib search returned full-size bumper foam profiles. For the thin faces, cut [3M Bumpon SJ5916 black polyurethane foam with pressure-sensitive adhesive](https://www.3m.com/3M/en_US/p/dc/v000185306/). The [3M rollstock brochure](https://multimedia.3m.com/mws/media/175691O/3m-tm-bumpon-tm-protective-products.pdf#page=4) gives 1.59 mm thickness. The [3M technical data sheet](https://multimedia.3m.com/mws/media/120317O/3m-bumpon-protective-products-resilient-rollstock-sj-52-58-59-60-62-series-tds.pdf) gives approximate density 0.64 g/cm³. Each pad appears as a custom cut in the BOM. Estimated combined mass is 3.63 g. Check the finished installed thickness of the actual stock.

## Cutting and assembly

Each row of the DXF makes one side in the order below. Cut the two rows from a flat sheet at 1:1 scale. The files use closed paths, 1.5 mm corner radii and no tool compensation. Leave the release liner on until bonding. Check one cut against the actual hardware before cutting the set.

| Station | Left / right occurrence | Width × length (mm) | Aluminum seat |
| --- | --- | ---: | --- |
| Front lower | 3070 / 3075 | 20 × 14 | Below the hook window |
| Front upper | 3071 / 3076 | 20 × 10 | Above the hook window |
| Front lip | 3072 / 3077 | 20 × 16 | Underside of the fixed lip |
| Rear upright | 3073 / 3078 | 16 × 42 | Inward face of the swing keeper |
| Rear lip | 3074 / 3079 | 16 × 20 | Underside of the moving lip |

The aluminum contact planes move back 1.20 mm to accommodate the adhesive stock. Both top lips remain 4 mm thick. Fit the revised parts before applying pads. Adding full-thickness pads directly to V5.2 would obstruct the pack.

The MK ES17-12 case has a step near Y +62.36 mm in model coordinates. Both keeper jaws move 14 mm toward the robot centerline, placing their pads at |Y| = 44–60 mm. The front cuts occupy |Y| = 41–61 mm. The pivots and index lugs stay at their existing positions. Deburr the metal, prepare the aluminum according to the manufacturer's instructions and apply each cut on its flat seat. Keep adhesive and foam out of the latch and guide paths. Inspect for torn edges or permanent compression at every pack swap.

## Clearance and impact checks

[The fit script](pad_check.py) verifies each pad against the supplier case solid and the full adhesive footprint against its aluminum seat. It also checks the assigned rigid groups. The [exchange sweep](exchange-check.txt) moves each keeper together with both pads. There is no preload in the nominal seated position. Clearance lets the keeper drop completely into its detent without relying on the foam to hold the pack.

| Direction from the centered, seated position | V5.2 free travel | V5.3 free travel | Estimated kinetic energy at first contact under 1 g net relative acceleration |
| --- | ---: | ---: | ---: |
| Toward either end | 1.000 mm | 0.610 mm | 57.49 → 35.07 mJ |
| Upward | 1.054 mm | 0.664 mm | 60.60 → 38.18 mJ |

This comparison starts a 5.86 kg pack and sling at rest relative to the chassis. Under constant net relative acceleration, the kinetic energy gained across the free gap is mass × acceleration × distance. The decrease comes from shorter travel before contact. The model excludes initial speed, foam compression and rebound. Peak force, impact energy dissipated by the foam and bond durability remain unknown. A 0.61 mm nominal end gap leaves little room for case variation and assembly error. Check the largest prepared pack and test the latch with an inert weighted dummy through repeated swaps, shocks and restrained inversion. Confirm both index lugs seat fully.

Run `python pad_export.py` and `python pad_check.py` after `python build.py` to regenerate the template and verify the installed cuts.
