# Onyx v27 • WCP jaw update

Engineering preview. The release entry point is [the verification summary](../README.md). The [original wrist study](../wrist-drive/README.md) is the baseline, including its unrevised 110.13 lb subtotal.

## Installed gripper

The [row audit](audit.csv) maps every one of the previous 295 A07 occurrences and the two new thrust washers. The 162 previous custom or machined rows break down as follows.

| Treatment | Count | Result |
|---|---:|---|
| Supplier CAD | 4 | WCP-1296 2 × 1 inch straight flex 30A wheels |
| Removed by integration | 10 | Eight redundant hub and tire bodies and two slide extensions |
| Machined WCP stock | 10 | Four deck spacers, four redirect spacers and two fairlead supports cut from WCP-0910 |
| New custom | 2 | Continuous stepped hex mandrels with integral stops |
| Unchanged custom or machined | 136 | Includes fitted sleeves, pivot hardware, keys, deck and reduction parts |

Two WCP-1403 spacers were added below the wheels. A07 now has 287 occurrences, including **148 custom or machined** when cut and turned stock is counted. The 86 previously unresolved items remain unresolved. Do not assume the other items are all unmodified vendor parts. The 2469 “custom” entries in the STEP archive metadata denote non-base-file placements across the entire robot, including catalog solids.

The 0.502 inch wheel socket takes a nominal 0.500 inch hex. Two wheels seat axially between a 0.650 inch diameter integral shoulder and the 0.625 inch WCP spacer under the 5/16-18 jam nut. The old nut alone could pass through the hex socket. The shank returns to 0.370 inch across flats for the telescope. Ends are at Z 9.915 and 18.500 inches in the reference pose. The original half-inch WCP-0914 stock could not provide an integral shoulder. Machine from oversize 6061-T6, drill through 0.128 inch, use the counterbore for the line stop and control the root relief at the wheel seat. The thread in CAD is a major diameter envelope. Verify tap fit, retained nut, line wear and root strength before use.

Open Cascade [pair checks](fit.json) on the reimported solids found zero common volume at the five tested interfaces. The washer seats at the shaft step, both wheels touch, the upper wheel seats on the shoulder, and the lower bore has 0.0254 mm nominal radial clearance. This is a nominal fit check. It does not include manufacturing variation or flex.

The deck tube retains the 0.204 inch through clearance. The fairlead uses a 0.196 inch bore with a reduced 0.280 inch OD. Check bearing area and radial location at these changed faces. Substituting a 0.196 inch bore stock standoff at the cheek would lose the existing 0.163 inch fastener interface. The two different 0.500 and 0.156 inch radius jaw pulley bores and keyed interfaces also preclude assuming interchangeability by tooth count alone. The remaining fitted hex liners and collars depend on their mating parts. Replacing them requires a joint redesign.

### Supplier input fingerprints

WCP lists the [30A wheel](https://wcproducts.com/products/wcp-1296) and [SplineXS spacer](https://wcproducts.com/products/wcp-1403). The [spacer drawing](https://wcproducts.info/files/frc/drawings/Web-SplineXS%20Spacers.pdf) gives a 0.317 inch bore. It serves only as an axial washer here. Verify that the annular seat clears the thread runout.

These are SHA-256 hashes of the source STEP files in the local supplier library. The assembled download includes the transformed solids. Wheels and spacers were reoriented without scaling. Stock is machined.

| Part | Input SHA-256 |
|---|---|
| WCP-1296 | 6b8a42ee2c03932e65874e99e4257eaf2105fcece8e09070eabd3e8251efd714 |
| WCP-1403 | d89f04e4fd5828f705d61029abf3149b089f593f8257181b40e53f298c5ba4f1 |
| WCP-0910 | 49b50829d67f890bf68bbd1512066fa72bd23d2231672060fba33ecb17f9f42b |

## Mass

The [installed ledger](installed.csv) totals **109.8554 lb** for 3,697 occurrences. Difference from the last wrist build is −0.2735 lb. Battery and bumpers are excluded. The missing harness, breaker and radio can exceed the 0.145 lb remaining. This is a CAD mass target only.

Run `python audit.py` in this directory. It reads the release binary, inherited lean mass ledger, original wrist volumes and revised solid volumes in cm³. It assigns the existing WCP-1296 mass from S2397, 2.70 g/cm³ to the aluminum jaw parts, 2.81 to the 7075 guides and 7.85 to steel links. Purchased part weight, production variation and hardware omissions remain sources of uncertainty.

## Wrist tension and guide clearance

**Keep 90 pitches per side. Do not tighten from the image.** Each #25 loop has 571.5 mm nominal pitch length. A guide-free 21T to 22T path on the 8.4 inch centers is about 8.25 mm shorter. The four curved tracks consume the excess. Two fewer pitches would be short by about 4.45 mm even without the guide curvature. A one-pitch offset link would alter engagement and require different guides.

The old 0.066 inch vertical offset let the roller radius enter the guide on sloped segments. The new track follows the local normal at a 0.069 inch offset. The measured minimum nominal clearance is 0.1015 mm across the four profiles, including interpolated travel between stations. Transverse clearance is 0.775 mm per side. A real chain can settle onto the guides under load. The calculated gap is smaller than likely assembled tolerance variation. The guide feet retain the original cheek seat, with a 0.060 inch flange and lightening slots. Check deflection and wear under side loading.

Run `python tension.py` with NumPy. The [load sweep](tension.csv) uses mass-weighted mesh centroids on the wrist link tree. Two zero-volume liners use their part origins. Wrist mass is 3.410 kg, its COM is 26.66 mm forward and 62.78 mm above the pivot. The 1.74678 kg payload is at +6.65 and −3.35 inches. A level wrist needs 3.786 N·m at rest. The 22T pitch radius is 22.31 mm. The tight and slack strand force difference is torque divided by radius and number of sharing loops.

| Case | Difference per loop, equal share | One loop carries load |
|---|---:|---:|
| Empty at rest | 20.0 N | 40.0 N |
| Loaded at rest | 84.9 N | 169.7 N |
| Loaded, effective 2g vertical | 169.7 N | 339.4 N |
| Loaded ±1g horizontal with ±0.5g vertical | 137.7 N peak | 275.5 N peak |
| Empty ±5g horizontal with ±0.5g vertical | 256.1 N peak | 512.3 N peak |

The reversal study samples at 240 Hz for two seconds per case. It holds orientation fixed and imposes sinusoidal base acceleration. Signed forces reverse which run is tight. The symmetric minimum preload column is the mathematical boundary for positive tension on both strands in an ideal equal-stiffness model. It is **not** a recommended installation preload. The inspector advances the wrist links kinematically. This separate load calculation does not solve chain impact, wear, elasticity or tooth skipping. The six dynamic chain checks are other drives.

Before fabrication approval, measure both loops under the same seating force, then measure backlash at the wrist through the full stroke under load in both directions. The 0.0254 mm nominal pin radial play can accumulate roughly 0.91 mm across 36 pitches. Moving both tracks out 1 mm adds about 1.03 mm to the path. That sensitivity is why an unmeasured fixed increase risks binding. If reversal produces unacceptable motion, trial a shimmed or slotted wear shoe on the slack path, check the tightest pose for binding, and verify chain rating, guide stress and bearing load before committing. No absolute tension or supplier load rating was measured.

## Simulation

A one-inch grip radius replaces 1.06 inches in jaw kinematics, release, contact compression, torque conversion and visual strain. The commanded closed gap parameter drops from 6.08 to 6.02 inches. The contact model now supplies zero spring force at zero overlap. The 3500 N/m spring assumption still needs bench calibration. The installed solver uses sampled collision geometry and motor limits. Gemstone capture includes a controller proximity condition. Neither the solver nor the STEP integrity check certifies an as-built robot.

### Loaded results

The [solver results](results.json) include the model, source inspector, deployed page and STEP hashes. Run the commands in the parent README, using Node 22. The scoring and pickup batches were recorded separately. The combined process was stopped after the four scoring records to avoid duplicating the dedicated pickup queue. The mechanism harness runs the embedded inspector solver without rendering at 120 Hz. The [six other chain cases](chains.json) reported zero skips.

- All 18 pickup starts retained the 1.74678 kg ring. Scenario times ranged from 1.583 to 1.833 s, with the latest recorded handoff at 1.25 s. The largest sampled internal overlap was 16.848 mm. The solver permits compliant contact, and this is not a measured wheel deflection.
- L1 scored at 4.417 s, L2 at 4.833 s and Classifier at 4.533 s. Gemstone completed at 5.55 s. The 22 runs logged 5,200 self-contact sweeps and three blocked steps, one on L2 and two on Classifier. No final hard-stop hit persisted. Gemstone required nearly seven minutes of wall time under concurrent CPU load. Real-time performance remains unverified.
- The 30 climb cases include five loaded runs, two unloaded runs, two intentional losses and 21 power cuts. Summit finished in 12.8 s at 69 kg and 12 V, and 13.2 s at 79.35 kg and 10.5 V. Both injected losses registered. All cut cases held, with up to 0.589 inch drop at the 5.5 s cutoff. The loaded simulation masses are test inputs, separate from the CAD dry estimate.
- The [reconstructed STEP](step-check.json) passed reference and occurrence checks. The full and lightweight rigs passed transform checks. Offline headless Chrome loaded all 3,697 bodies, stepped the L2 timeline and returned to Inspect. The browser smoke test covered loading and controls. The numerical runs supplied the completion times.
