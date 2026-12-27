# Robot CAD in the BEAN library

Run these commands from `Bean Design Workbench/` with Node 22.12 or later. A new game’s first pass stays blind. Use the library after priorities are approved or when reviewing an existing design.

## Find a source

```sh
node onshape-inventory.mjs --summary
node onshape-inventory.mjs 2024-1678
node agent.mjs geometry 2024-1678 intake
```

The inventory traces Onshape links to library records, discussion posts and supplemental engineering notes. The geometry search separates **sources** (leads) from **assets** (indexed local STEP files). A CAD release post can link to multiple robots, test rigs or components. Confirm team, season, assembly and configuration in the document before assigning a file. Leave conflicting or unidentified links unassigned.

## Import one assembly

1. Open the source in your signed-in browser. Select the intended version, configuration and complete robot assembly tab. Prefer a named version. A workspace can change, so record its date and any unknown revision details. Copy the actual tab URL.
2. Right-click the assembly tab, choose **Export**, select **STEP** and **Download**, and preserve the assembly hierarchy in one file. Check the actual configuration shown in the browser after loading. Include hidden instances when a saved visibility state omits mechanisms. Flag hidden alternatives, duplicates, mock-ups and field geometry before assessing installed components or mass. Follow [Onshape’s export guide](https://cad.onshape.com/help/Content/File/exporting_files.htm). If export is disabled, leave the source as a lead. Do not copy cookies, sign-in URLs or keys into the library.
3. Check free space for the download, temporary subassemblies and compressed library. Keep the original in a private folder outside the checkout. Unzip a packaged download first. Run one import per verified assembly. This example assumes the original Epsilon STEP is in the indicated folder.

```sh
node import-release.mjs "../../private-cad/Epsilon.step" "https://cad.onshape.com/documents/05760c4d8b40fba37db8fa48/w/f31b499c519e8471cced93dc/e/b53dde24ab8b46d679af9944" 2024-1678 "1678 Epsilon" --gzip-stage
```

The splitter uses Python 3 via `python` or the executable set in `BEAN_PYTHON`. Append `--validate` for CAD kernel checks with `cadquery-ocp` installed in that interpreter. A successful import keeps the original STEP and compressed copies of its assembly definitions. Exit code 2 means only the original was retained. Check the split report and export missing mechanisms individually from their own tabs. A flattened file cannot supply missing assembly relationships. Exit code 1 indicates an error. Check the local index before retrying.

## Check what the STEP contains

`node geometry-ingest.mjs --backfill dist/geometry --all` streams each stored gzip, verifies its length and SHA-256, and checks the geometry declarations. Omit `--all` to scan only older files missing classification. A surface-only part has no solid volume. Use it for visual or interface reference only. Mixed assemblies need a check for missing volumes before mass calculations. A structural scan alone does not validate fits or motion.

The tree uses `CAD-sources.json` to attach reviewed Onshape tabs to specific team-seasons. Keep the URL from the source and the actual exported configuration distinct. For a new mechanism annotation in `CAD-annotations.json`, use the SHA-256 of the original STEP and its product definition number. Link only records for the same team and season. Record conflicting interview evidence or unconfirmed installed variants in the inspection notes. Run `node test-geometry-graph.mjs` with the local files present to verify parent and child links.

## Inspect and share privately

Refresh **Robot library → Knowledge tree** on localhost after import. If needed, run `python -m http.server 8183 --bind 127.0.0.1 --directory dist` and open [the local tree](http://127.0.0.1:8183/#tree). A STEP node offers the compressed file. For a verified uncompressed copy, replace `step-ID` with the full asset ID from the geometry search.

```sh
node agent.mjs extract step-ID "../../private-cad/inspection/intake.step"
node agent.mjs geometry 2024-1678
```

Extraction checks size and SHA-256 and requires a new destination. Use the complete robot with the same `assembly.source_sha256` and follow `parent_ids` and `paths`. An extracted definition uses its local coordinates. Measure mounting points and clearances in the parent or root STEP for the intended occurrence. Repeated placements can use one definition. Record the source, revision, hash, dimensions and adaptation in the engineering review. A static export cannot establish actuation or loaded performance.

BEAN agents can use `map/geometry.json` in later-pass packets to locate evidence. The packet carries references. Agents need the matching local library or an authorized copy of the specific STEP to measure it. Back up `dist/geometry/manifest.json` and `dist/geometry/objects/` together before replacing the checkout. To give authorized teammates the same library, copy both privately into a fresh checkout. Preserve an existing library by importing new releases individually.

The browser requests local CAD only on loopback hosts. Anyone with server access could still request files directly. Keep the server bound to loopback, exclude `dist/geometry/` from public deployments and shared site archives, and review packet metadata before sharing. A public checkout alone provides source links.
