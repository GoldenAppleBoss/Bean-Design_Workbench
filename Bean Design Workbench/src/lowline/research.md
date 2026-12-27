# Lowline Summit B • Ball path review (archive)

The observations below belong to the preceding design. See [Summit C](../../dist/assets/lowline/Lowline-review.md) for current geometry, controls, shots and remaining constraints.

## What changed the decision

The original Summit fold-flat intake leaves a **28.63 mm interval without powered contact** between the crest and the meter for an undeformed 177.8 mm ball. The projected roller-axis separation was 253.16 mm in the deployed configuration. Subtract the two radii (24.13 and 22.606 mm) and one diameter. I checked it both in the assembly coordinates and against the cylindrical faces of the 716-solid intake STEP. The legacy centerline also clears both drive surfaces at X 13.80, Z 12.58 in. A ballistic coast could bridge the interval, so this measurement alone does not predict a jam.

A powered bridge now sits between the shafts. Fixed bearing plates avoid swinging another full-width roller through the meter. The proposed X44 reduction uses 16 and 40 teeth at 20 DP, with matched 18T pulleys carrying power to the bridge. The two bearings on each side share a plate. Check the extension in stow, canopy interference, shaft retention and free movement around both end stops on the assembled robot.

## Controlled comparison

I toggled only the powered bridge in [the transport model](transport.js) for three centered two-ball approaches. The counter-roller and inclined belt remained enabled. The test used 7 in, 142 g spheres, a 1,800 Hz step, friction coefficient 0.92, 12.5 V open circuit and 17 mΩ battery resistance. These are model inputs. The symmetric lanes produce correlated shots.

| Chassis speed | Without bridge, exits by 8 s | With bridge, crossings of modeled opening | Time through opening | Peak combined contact deflection |
|---|---:|---:|---:|---:|
| 1.2 m/s | 0 of 2 | 2 of 2 | 2.58 s | 14.93 mm |
| 2.1 m/s | 0 of 2 | 2 of 2 | 2.72 s | 15.10 mm |
| 3.0 m/s | 0 of 2 | 2 of 2 | 2.86 s | 16.43 mm |

At 2.1 m/s release occurred at 2.19 s with 8.64 m/s exit speed, 29.07° elevation and a 10.66 V minimum bus. The largest deflection was at the nose. These paired trials isolate the bridge in an engineering model. They establish neither a measured scoring rate nor physical repeatability. Recheck one slow asymmetric arrival, two staggered arrivals, the last isolated ball, a blocked lane, a disabled shaft, reversal, braking, low voltage and repeated loaded shots. Reject this layout if slow, offset balls coast backwards or if required grip exceeds measured tread friction. Bench-test the force versus compression curve before setting a load limit.

Reproduce from this directory with Node. These numbers pin transport SHA-256 `1d2a7d92c3c9601e92fbd32ef58bab2ebddb7ad011f2c81b5bcaae794c096ec8`. Rerun after any geometry or controller change.

```js
require('./transport.js')
for (const bridge of [false, true]) for (const drive of [1.2, 2.1, 3.0]) {
  console.log(bridge, drive, LowFeed.run({bridge, drive, count: 2}).metrics)
}
```

## Design evidence

The three existing-design reviews used the Workbench agent's task, source, rival and whole-robot lesson checks. A passed review checks traceability only. Observations below summarize the linked library records.

| Decision and rule | Evidence and rejected alternative | What to measure |
|---|---|---|
| Floor capture, BP-124 | [4414, 2025](https://youtu.be/AK34whcAeC0) rebuilt for full-width collection. [176, 2022](https://youtu.be/rfqTnel-P8U) used a four-bar and flaps. Keep electric deployment and broad contact, avoid the additional pivot stack. | Measure slip and lateral capture at multiple approach speeds. Prefer less squeeze if grip holds. |
| Handoff, BP-303 | [9128, 2026](https://www.chiefdelphi.com/t/515730) allowed transfer compression adjustment. [125, 2026](https://www.youtube.com/watch?v=Kzn_t-LsDB8) added wheels at a rotary dish dead spot. Preserve independent lane metering and monitor receiver ownership before adding agitation. | Record time to clear a stopped transfer and the final piece. Verify a reverse route in hardware. |
| Fixed-angle launch, BP-284 | [1114, 2026](https://youtu.be/ksvuenS2gGY) linked a feeder to a rising path. [2910, 2022](https://youtu.be/hP9RhZaW5fA) adjusted a printed hood. Keep chassis aim and charge travel time to the fixed-angle option. | Log paired wheel recovery, standoff sensitivity and both lane exit speeds under sag. Reopen elevation choice if the usable range collapses. |

## STEP measurements

I used Open CASCADE to open both split definitions and the full robot for each study. Both placements were identity transforms within their parent. Workspace microversions are unknown. All listed distances are millimeters in the source coordinate system. A static STEP cannot establish motor direction, tread friction or which event used the assembly.

- [1678 Epsilon, 2024](https://cad.onshape.com/documents/05760c4d8b40fba37db8fa48/w/f31b499c519e8471cced93dc/e/b53dde24ab8b46d679af9944) has 1,454 solids. Definition 212338, occurrence 212341, contains 140. The four X-parallel cylinders measure Ø50.8, 31.75, 31.75 and 31.75. Successive axis distances are 91.63, 92.51 and 103.03. The first sleeve spans 619.35. Both face diameters and solid extents agree. Use the support arrangement and continuous width as a comparison. A NOTE profile does not set a sphere nip.
- [1114 S26-A000, 2026](https://cad.onshape.com/documents/7959d159451177786d52dd9a/w/535bc31b66b0cc442967f1d0/e/a263c1a625ed8cf2484ae82f) has 1,638 solids. Definition 232982, occurrence 232985, contains 777. Two X-parallel Ø31.75 tubes at Y 34.29 have Z centers 322.379 and 381.607, a 59.23 pitch. A Ø33.34 sleeve shares the first axis. Separate core size from working contact diameter and check the next contact before changing shot speed.
- Summit's original two Ø76.2 drive faces had 244.856 axis spacing. The 168.656 throat closes a nominal sphere by 9.144 mm in total. Recompute closure from the **current** centers before evaluating the replacement wheels. The foam and wheel share this displacement.

| SHA-256 | Snapshot |
|---|---|
| `8bd1fed6ec7c794d7d182d23633f644518a7079c035121986fbd0f8307be4d90` | Lowline original Summit master |
| `9ba3d5fa23bdf94709c3e3bff54f86601437d192d9661d9db448d323fce26ee2` | Original Summit deployed intake |
| `8288e833835733f3144f0169ca81e7c84acc66cf666d2b8b48684d5bd4accc85` | Epsilon root |
| `368f01d7de23a1e9c0b5783400f6b2dfdca37a0ad74a74af8174f5fe1bd1944d` | Epsilon intake |
| `3e1a2e2524c8472dc6508c540d748089865df7dee4a5b97ace35b12d8baf602d` | S26 root |
| `0acfab0337b0a8e131f1a1dd433415a16508dfa5d84af20eb8be2a77392421bc` | S26 shooter and belts |

## Open manufacturing checks

The WCP-2057 flanged bearings seat in nominal 0.875 in openings. I checked solid sections against the modeled 0.965 in flanges and moved the bearing centers outboard to clear the plates. The two 18T pulleys sit 122.67 mm apart. For a 5 mm pitch the ideal pitch length is 335.35 mm, so a nominal 67-tooth belt would require about 0.17 mm less shaft spacing before preload. Add adjustment and select the belt against measured force and tolerances.

The custom capture and rocker gear profiles use sampled involutes. The 4∶1 conveyor drive uses supplier gears. Confirm the motor spline, face screw pattern, fillets, backlash, bore fit, motor current and shock load. The belt spans omit tooth detail and wrap. Check pitch length, flange clearance and tension adjustment against a physical belt. The inlet cheeks and rivet blanks are study geometry. Verify the joint into the rest of the structure and the legal stowed envelope. The contact model cannot certify those interfaces.
