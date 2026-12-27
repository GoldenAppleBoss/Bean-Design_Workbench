# Onyx inspector rendering

Selecting a part, hiding a fastener, measuring or using a section plane previously bypassed the inspectorâ€™s indexed rendering. Each visible component then submitted its expanded triangle array individually. The revised WebGL path keeps the linkâ€™s indexed mesh and draws contiguous ranges of matching appearance. It retains hidden gaps, the highlight material and each separate transparent object in inspection mode. Camera close-ups also skip parts whose bounds fall completely outside the camera frustum. Bounds come from the deformed vertices when the position buffer changes.

The original scene is restored after each draw. Picking, measurement and export still see the individual bodies. Edge, ghost, exploded and software fallback views retain their previous behavior. Playback keeps the existing mesh resolution policy. The patch changes the viewerâ€™s drawing code only.

## Running the checks

Run these commands in an empty scratch directory with the path to this folder in V. Use Node 22, Chrome and Python with Pillow. If necessary point CHROME_PATH at the browser executable. Use the same unmodified CAD revision for before and after to isolate the rendererâ€™s contribution.

~~~sh
cp "$UNPATCHED_HTML" before.html
cp before.html after.html
python "$V/optimize.py" after.html
node "$V/bench.cjs" before.html before > before.jsonl
CHECK_BATCHES=1 node "$V/bench.cjs" after.html after > after.jsonl
python "$V/compare.py" before after
~~~

The benchmark pauses via the inspectorâ€™s own Play button on frame zero. It exercises the same wheel gestures on seven consecutive views in headless Chrome, in a 1280 Ã— 800 window. Each view has two warm-up gestures and five measured gestures. The reported median covers the input event to the next animation-frame callback with a one-pixel WebGL readback. Times depend on machine load, graphics hardware and browser scheduling. Draw counts make a more repeatable regression check. This test does not measure solver throughput or loading time. Omit the second argument to bench.cjs to skip screenshot capture.

## Isolated benchmark

The benchmark used the identical geometry from 7ed078e before and after applying the renderer patch. Each successive view keeps the previous actions in effect. Measurements are descriptive, with no fixed frame-rate guarantee.

| View | Calls before | Calls after | Before, ms | After, ms |
| --- | ---: | ---: | ---: | ---: |
| Full | 279 | 279 | 18.0 | 17.2 |
| Selected | 3,698 | 314 | 52.9 | 32.0 |
| Hidden | 3,697 | 313 | 67.1 | 33.6 |
| Cut | 3,697 | 313 | 69.4 | 31.7 |
| Measure | 3,697 | 313 | 70.0 | 29.7 |
| Coloured | 3,697 | 313 | 50.3 | 24.1 |
| Zoom | 2,176 | 375 | 36.7 | 20.6 |

The selected view submitted 6,807,628 triangles in both runs. The zoomed view submitted 4,463,921 instead of 4,573,395 after offscreen bounds rejection. Six of the seven 709 × 650 viewport captures matched pixel for pixel. The measurement view differed by at most one intensity level per 8-bit channel. The comparison script reports that maximum and rejects larger differences.
