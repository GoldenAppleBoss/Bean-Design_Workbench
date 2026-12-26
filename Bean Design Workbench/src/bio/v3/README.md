# BioBean v3.1 | BEAN 1833 | beforeCore

This review assembly keeps the two independently served Seed pockets, folding intake, tilting launcher and four Barn pods. It fits the existing v3 asset path. Eight subsystems contain 992 selectable occurrences and 1,683 solid instances. The [test report](validation.md) covers the model limits and remaining work.

## What changed

The design now uses **289 custom occurrences**, down from 902. That is a 68% reduction in placed custom components. Repeated parts count once per placement. The 14 reserved spaces remain separate. See the [exception register](exceptions.csv) for a breakdown by subsystem.

| Interface | Part choice | Design consequence |
|---|---|---|
| Barn traction | Four [WCP-2291 coated belts](https://wcproducts.info/files/frc/drawings/Web-Rubber%20Coated%20HTD%20Timing%20Belts.pdf) on twelve [WCP-0993 pulleys](https://wcproducts.info/files/frc/cad/WCP-0993.step) | Replaces the four carcasses, 384 tread blocks and twelve made-to-order drums. Three equal 30T pulleys give a 150 mm wrapped pitch length. The straight center distances sum to 400 mm, closing the 110T loop at 550 mm. |
| Pod plates | 20 WCP-0226 through spacers, 20 WCP-0326 nuts, 12 WCP-0258 and 8 WCP-0259 button heads | Two longer bolts at each pod clamp the carrier. The 28.575 mm spacer fixes the plate separation. Concentric relief clears the axle and flanged bearing. |
| Lift | One 374 mm length of [ZUSA-HT-2438 silicone tube](https://www.fixsupply.com/zusa-ht-2438-3a-fda-silicone-tubing-1-id-x-1-1-4-od-x-25-ft-long) on the WCP-1270 tube | Replaces five sleeves and 120 bonded pads. The passive side guides now provide the alignment. Nominal ID equals roller OD. Validate the bond and grip on foam. |
| Finish | Unpainted aluminum, black wheels and belts, clear guards, blue bumpers with white forward-slanted numbers | Each numeral is a closed outline, including the counters in the 8. All four sides read 1833. In matches the bumper color follows the alliance. The review view keeps blue. |

The [product index](product-index.csv) covers 44 products and the [BOM](../../../dist/play/biobean3.csv) lists all occurrences. Exactly 689 are linked to supplier CAD or dimensions. FRCDesign family URLs are provided only when matched. The WCP spacer, thin nut and silicone tube have direct manufacturer or catalog links without an asserted FRCDesign family. The silicone model is dimensioned stock. Uncoated metal and elastomer colors are rendered finish approximations.

| Treatment | Records |
|---|---:|
| Supplier STEP | 577 |
| Supplier X2i motion groups | 12 |
| Repaired models | 4 |
| REV PDH exterior subset | 1 |
| Drilled or cut stock | 46 |
| Cut silicone tube | 1 |
| Installed timing belt profiles | 48 |
| Custom | 289 |
| Reserved space | 14 |

The X2i groups retain the supplier solids, with invalid nested X60 cavities removed in import1702.py before export. The three other X60s retain the exterior and five leads. The repaired breaker omits two open nut/washer pairs. The PDH retains four exterior solids. Installed belts follow pitch geometry with an allowance for coating and omit individual teeth. The compressed STEP contains the corrected shapes directly.

## Rebuild

Use a clean Python 3.12 directory and UTF-8 mode on Windows. Keep a few GB free for intermediate files. The pinned supplier fetch fails if a changed file does not match its recorded SHA-256. Use the original sources or review a new revision before updating a digest.

```sh
python -m pip install -r requirements.txt
python -X utf8 restore.py
python -X utf8 build.py
python -X utf8 release.py stowed pack
python -X utf8 step_audit.py BioBean-v3.step
python -X utf8 review.py
python -X utf8 audit.py
python -X utf8 check.py
python -X utf8 check.py all
python -X utf8 lod.py
python -X utf8 render.py
python -X utf8 thumbnails.py
python -X utf8 publish_assets.py . ../../../dist/play
```

The last command writes the Workbench assets. Use a staging directory instead for an isolated build. The image exports are biobean.png, biobean-stowed.png, biobean-barn.png, biobean-launch.png and thumb.png. The cover goes in src/covers/biobean.png. Run the Playground build after the model or drive constants change. Coordinates are millimeters with forward X, left Y and up Z before a −90° rotation about Z for STEP.
