# Moving collision surfaces

Accelerating the drawing loop helps when the user inspects a part. Default pickup playback also spends considerable time in geometry checks. The previous inspector repeatedly sorted and split a moving part’s triangles to create a new bounding volume hierarchy each time the local transform changed.

The [refit patch](refit.py) keeps the triangle grouping for each moving part. It transforms the original vertices again, rebuilds every triangle’s bounds and updates parent bounds from the bottom up. Each refit returns a different root object so a cached overlap decision cannot survive a change in either participating surface. Tree traversal can now visit the triangles in a different order. The query is a Boolean test for any overlapping pair and uses the same leaf predicate. No contact forces, simulation times or solver settings change. Ray picking uses the drawing scene and does not use this tree. The separate proximity test used by the ring continues to construct its tree normally.

## Focused checks

Run the [verification script](verify-refit.py) with the folder containing Onyx-27.html, onyx-r9.bin and r9-parts.csv as its argument. It extracts six actual meshes and runs [the comparison](prove.cjs) under Node with a 128 MB heap limit. It includes both clear and interfering test positions, independently of the default pickup where the motion should be clear. On the revised CAD, 42 transformations covered 383,446 triangle leaves. All 336 Boolean results agreed, including 215 overlaps and 121 separations.

A diagnostic Chrome run evaluated both methods for each live default pickup query before the final packaging step. All 1,769 comparisons agreed. During the 1,745 repeated transforms, maintaining the tree cost 523.2 ms and rebuilding it cost 5,251.8 ms. These are cumulative times for that operation alone. The default handoff occurred at 1.267 simulated seconds and the run ended at 1.583 simulated seconds with no blocked or skipped steps.

To repeat that diagnostic, generate a separate test file, then run it in Chrome. The diagnostic adds overhead because it performs both queries. Do not deploy its output. Use refit.py for production after the renderer patch.

~~~sh
python "$V/verify-refit.py" "$CAD_FOLDER"
python "$V/dual.py" "$CAD_FOLDER/Onyx-27.html" dual.html
DUAL_ONLY=1 node "$V/default.cjs" dual.html
~~~
