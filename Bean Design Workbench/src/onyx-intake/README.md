# Onyx open intake

![Deployed intake and wheel handoff](deployed.png)

## Follow the ring

1. Find DR-KICK at the lower leading edge. The live shaft passes through both bearing webs. End plugs transfer its torque into the 16.74 in barrel.
2. DR-SKIN-0 above the kicker and DR-SKIN-1 by the bumper are the two 19 in upper bars. Both use the [pinned WCP round tube](../onyx.md) cut from FRCDesignLib stock.
3. DR-MID is the fourth bar. Its 3 in foam sleeve carries the ring toward the bumper. The space between the bars is open. There is no transfer plate, hidden contact floor or center belt.
4. Eight green urethane wheels on **one** driven shaft (DR-ROOT) hand off to the existing receiver. The wheels have a modeled 1 in OD, ten relief holes and bonded hubs for a 3/8 in shaft. These are design envelopes. The [FRCDesignLib compliant wheel family](https://cad.onshape.com/documents/8293a9c30ec90f3f3078fde2/v/f080f573743e308adfbe756d/e/8e274a735cb1225bea5338ee) is a sourcing reference. No matching catalog configuration has been verified. Determine actual radial stiffness and bond strength before release.

## Mounts and service

The kicker and lower bar share continuous bearing webs. Guard spacers tie those webs into the pivot cheeks. DR-YOKEL joins the geared hinge backplate to the shoulder mount. DR-YOKER joins the opposite hinge foot to its shoulder mount. These are fixed weld lands that let the upper and lower arms fold independently. The side guards on the upper arms extend down beside the lower assembly. The redirection shafts by the bumper are short side shafts that leave the mouth open.

The inboard drive feeds the two pickup spindles. The first two pairs of side belts drive the wheel shaft and jackshafts. The next pair drives the lower foam bar. A single final span takes power to the kicker. All seven belts run between dedicated flanged pulleys at 8.95 or 9.36 in from center, behind the outboard cheeks.

A volume estimate for the changed parts gives about 10.2 lb versus 10.6 lb for the preceding design. This excludes unchanged upper rollers. Assumed densities in lb/in³ are 0.0975 aluminum, 0.284 steel, 0.315 bronze and 0.042 for all elastomers including foam. Verify actual foam density, full robot weight, rotating inertia, pulley retention, belt installation and tension, weld distortion and impact loads on a fixture. Nominal kicker clearance is only 0.11 in. Check the loaded robot on carpet.

## Verification

The [test record](../../onyx27-tests.json) distinguishes the current inspector from historical tests. The track in the Workbench preview is a retimed flat pickup. Use the inspector to evaluate contact. It approximates the compliant wheel treads as rotating cylinders and treats the ring as rigid. The steering controller assumes a ring position estimate. Validate that assumption on the robot.

The controller starts correcting lateral error during deployment. It selects a steering gain from the initial absolute offset and caps strafe at 1 m/s. The 5, 6 and 6.5 in thresholds and gains were tuned against the 18 test starts. The lower drive requests 85 in/s at the index. The upper drums request 155 rad/s. The handoff test treats exactly 96 frames at 60 Hz as a miss.

Eight additional starts tested nearby offsets after tuning. Six reached grip, four in under 1.60 s. The +5.7 in / 19° and −6.1 in / 14° captures took 1.65 and 2.27 s. The −5.7 in / 19° and +6.9 in / 20° cases missed. Treat edge pickup as unresolved. The results do not establish a continuous capture width or a field cycle time.

## Rebuild

Use a disposable checkout with Git objects 3de4c5b and 82e7958. The installer overwrites generated files. Start in this directory with Node, Python, CadQuery, NumPy and fast-simplification installed.

```
python intake.py
python check.py
node install.cjs ../..
node motion.cjs ../..
python proxy.py ../..
cd ../..
node src/onyx-vision/verify.mjs --seal
node src/play/build.cjs
node build.mjs
node src/onyx-intake/handoff.cjs
node verification/onyx27/mechanisms.cjs 2/8 -2/8 5.7/19 -5.7/19 6.1/14 -6.1/14 6.9/20 -6.9/20
node src/onyx-vision/sweep.cjs mine 0 low high slot gem
node src/play/check-r9.mjs
node src/play/match-lite-checks.mjs
```

Refresh the STEP hash, deployed image and test record after regeneration. The solid intersection check covers new lower parts at nominal alignment.
