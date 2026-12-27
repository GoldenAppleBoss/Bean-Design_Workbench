# Onyx intake

The only new purchased part is the AndyMark wheel from FRCDesignLib. The supplied Part Studio is linked in ../onyx.md. AM225-source.step is its unmodified export. The generator verifies the file digest before clocking the hex to the axle flats. The remaining new shapes are shop work. Keep the existing shafts, bearings, pulleys, fold links and belting.

To reproduce the CAD patch, start from d14e2bc in a disposable checkout with the 815e633 base objects available. Copy this directory into it. From this directory run the commands below with CadQuery, NumPy, fast-simplification and Node. The installer regenerates assets from the pinned base and will overwrite subsequent Onyx edits.

```
python intake.py
node install.cjs ../..
node guide.cjs ../..
python proxy.py ../..
cd ../..
node src/onyx-vision/verify.mjs --seal
node src/play/build.cjs
node build.mjs
node src/onyx-intake/screentray.cjs mine flat 0 5.5 -5.5 3 -3 0/0 7/20 -7/20 6.2/14 -6.2/14 4.5/10 -4.5/10 5.8/19 -5.8/19 1/5 -1/5 0/20 low high slot gem
```

Retain the 27banks asset version in the two view loaders. Update the STEP digest and test record on regeneration. The tray screen checks mesh triangles against guide regions with a 0.002 in inset at 50 ms intervals. It does not resolve fabrication tolerances or test every pair on the robot.
