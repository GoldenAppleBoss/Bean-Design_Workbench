# Onyx full-width drums and kicker

![Deployed intake in the Onyx assembly](deployed.png)

The native FRCDesignLib tube blank is the only new vendor import. Its pinned Part Studio is linked in [Onyx](../onyx.md). The generator checks its SHA-256 before cutting both tubes. The hubs, bonded sleeve geometry, kicker and belt paths, side plates, bushings, shaft, stops and UHMW runners are shop designs or material envelopes. Reuse the existing hex drive shafts, end spacers, pulleys, bearings, outboard fold hardware and friction transfer. Confirm adhesives and fits with coupons before assembly. The kicker bearing seats show nominal diameters. Set the interference for the selected bushings and check the shaft after pressing.

The reference target was the earlier 1.60 s maximum handoff for a 3.851 lb ring. A 103 rad/s commanded shaft speed gives 2.94 m/s unloaded at the 2.25 in tread. The belts turn the common kicker and the receiver handles the final transfer. See the intake section of onyx27-tests.json for measured times and the slow default approach.

## Rebuild

Use a disposable worktree with the 3de4c5b objects available. The installer reads that revision and overwrites generated Onyx files. Use Node, Python and CadQuery. Start here with the current source tree.

```
python intake.py
node install.cjs ../..
node motion.cjs ../..
cd ../..
node src/onyx-vision/verify.mjs --seal
node src/play/build.cjs
node build.mjs
node src/play/check-r9.mjs
node src/play/match-lite-checks.mjs
node verification/onyx27/mechanisms.cjs mine 0 5.5 -5.5 3 -3 0/0 7/20 -7/20 6.2/14 -6.2/14 4.5/10 -4.5/10 5.8/19 -5.8/19 1/5 -1/5 0/20 low high slot gem
```

Refresh the STEP hash, preview and verification record after regeneration. The deployed image shows the intake at full travel with the chassis cropped.
