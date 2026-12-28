# BioBean v6.5 shared drive

The Seed path uses ten working belts and three intake drive belts. The same path used 24 loops in v6.4. The four Barn treads, six Barn transmission loops and three launcher power belts are separate from this count. The intake still folds 155° and the two staging pockets still operate independently.

| Stage | v6.4 | v6.5 | What changed |
| --- | ---: | ---: | --- |
| Pickup, lift and bend | 9 | 6 | One 62 mm center lift, two 46 mm drive and transfer bands, three positive transmission loops |
| Magazine | 7 | 3 | Upper strips at −23 and +19 mm and a lower center strip |
| Rear meter | 8 | 4 | Upper and lower opposing strips at ±23 mm |
| Total for these stages | 24 | 13 | Eleven loops, eight rear pulleys and twelve other drive or return components removed |

The new assembly has 1,817 placements and 2,168 solids. Estimated running mass including battery and bumpers is 60.318 kg, down 1.120 kg. The motor count is unchanged. The original v6.4 BOM sums to 2,227 solids although the archive header reports 2,228.

## Why these lanes

The [knowledge tree review](precedents/lessons.json) links the evidence to the underlying team records. The three [drive](precedents/roller.json), [pickup](precedents/pickup.json) and [staging](precedents/meter.json) decisions include the other concepts considered. These records contain interviews and binder evidence. The tree returned no subsystem STEP for those searches.

| Robot | Observed mechanism | BioBean adaptation |
| --- | --- | --- |
| 2056 LOW-KEY, 2024 | One Kraken powers multiple rollers through belts and a reversing gearbox, binder pp. 4, 6, 8 | Keep the common drive and the mechanically reversed lower path. |
| 1577 Oasis, 2022 | Flat belt pickup with polycord, interview 1:37–3:34 | Use one broad central path. Rebuild the lead tire across both retired grooves. |
| 176 Aces High, 2022 | Two centering belts feed transport wheels, interview 3:45–6:12 | Keep the inner pair and a center return to support the Seed at the split. |
| 2056 Desperate Measures, 2026 | Paired coated belts on carryways feed a kicker, binder pp. 12–13 | Use a pair through the turn and opposed pairs at the meter. BioBean's short free spans and friction drive need their own validation. |

The first span is 210 mm between axes. Removing every working belt would leave a gap between bare rollers. At the rear meter the nearest edge of an outer lane was 87.5 mm from center. For a nominal aligned 254 × 147.32 mm ellipsoid at the maximum 28.4 mm lateral offset, the local half-height drops by more than the available 4.408 mm compression. The outer lane does no work in this static case. The inner lane maintains contact. This check assumes an aligned Seed, with no yaw or bounce.

## Power and assembly

1. Mount the rebuilt lead tire 4602 and keyed elbow roller 4606. Fit the center belt 4625 between them. The two 210 mm runs and pitch radius of 23.199 mm give 565.77 mm installed pitch length.
2. Fit the shouldered drums 4628 and 4630 on the powered hinge hex. Match the two bands 4627 and 4629 around the hinge and elbow. Their 185 mm centers give 515.77 mm installed pitch length. Each seat leaves 0.5 mm per side. These are installed lengths. Select relaxed lengths from the actual belt force versus extension curve.
3. Torque travels from hinge to elbow through the paired bands, from elbow to lead through 4058, then through the existing lift drive and reverser to the lower sleeve. The lower transfer follows on 4623 at 1:1. The 10.05 mm bore on 4622 leaves a nominal 0.025 mm radial bond line. Verify the joint and shaft retention under reversals.
4. Fit the magazine belts 5011, 5015 and 5025. Keep the meter on its independent drive with 6008, 6011, 6041 and 6044. Verify the index stops with a Seed in each pocket.

## Limits and checks

The dual use of the bend bands is specific to BioBean. The model uses a capstan traction ceiling with 180° wrap, 22.199 mm drive lands, 22 N pretension per band, a 60/40 load split and a one-third reserve for losses and spin-up. These are design assumptions. At friction 0.45 the predicted gross limit is 0.991 N·m. At 0.18 it falls to 0.448 N·m, below the 0.561 N·m peak contact demand in the nominal sweep. The solver limits available traction when grip falls. It does not solve elastic belt sag, tracking, transient motor inertia or hard jams.

| Check | Result |
| --- | --- |
| Pickup at 1,200 Hz | 1,235/1,235 nominal entries from 0.35 to 4.511 m/s, −90° to +90°, 13 lateral offsets |
| Pocket checks | 2,470/2,470 seats. Longest time from contact to index was 0.828 s |
| Dynamics | 562,276 steps. Peak modeled Seed deformation 18.882 mm |
| Match | Paired scoring, reverse, disabled release, Barn interlocks and 60-Seed conservation passed |
| CAD | Reimport of the 33 revised intake solids, selected contact and stow checks at 101 poses, all STEP occurrence IDs matched the BOM |
| Export | 497,145,583 uncompressed bytes. The manifest contains the SHA-256 and uses verified byte ranges from v6.4 |

The nominal static split has just 0.082 mm minimum modeled engagement. At −1 mm Seed diameter there is a 3.7 mm unsupported run at 4°. At +1 mm the peak squeeze is 20.632 mm, beyond the 20 mm model criterion. The pitched shot includes a short coast. This remains an engineering preview. Before building, measure belt force, span deflection and shaft loading, test under dust and reverse feed, then repeat with worn and oversized Seeds. If either band slips or walks, restore positive hinge drive before increasing preload.

## Repeat the checks

From the Workbench directory, run `python src/bio/slim.py` with Python 3.12 and cadquery-ocp 7.8.1.1 to regenerate the geometry. The generator depends on the v6.4 assets. Rebuild the cover and bundled pages after regeneration. From `src/play`, run the following with the Workbench dependencies installed.

```sh
node slim-checks.mjs
node slim-contact-checks.mjs
node passive-checks.mjs
node biobean-physics-checks.mjs
node biobean-checks.mjs
node biobean-step-check.mjs 6.5
node garage-checks.mjs
```
