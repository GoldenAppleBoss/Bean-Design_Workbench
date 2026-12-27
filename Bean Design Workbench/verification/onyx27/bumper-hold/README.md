# Onyx full-height parking locks

## Scope

These locks index one stationary Gem scoring pose. The target horizontal travel is 54.517092028 in, with 18.45 in of carriage travel, 23.285887416 in per moving stage and arm angle +0.024749219 rad (10.59757° above its home angle). The earlier peak extension during approach is outside this index. Never fire the locks while moving.

At source revision f476378 the 5g hold would depend on belt, reducer and motor margin. Two existing-design reviews passed the Workbench evidence preflight. Record `history-2018-2910-note-1:construction` describes a separate elevator lock and a belt failure at a carriage attachment. `review:2023-930:mechanism:1` supplies the continuous-belt alternative. The power-off requirement in BP-331 and the sensor sequence in `tech-fea3938f462d86d32d-121:construction` favor positive capture before transferring the load. The ratchet in `tech-ffe1c28c7bdb167b96-53:construction` informs the comparison. Onyx needs restraint in both directions. None of these examples proves these dimensions or impact limits.

## Build and check

Run the [STEP build instructions](../bumper-step/README.md) against the pinned source. The working directory for the following commands is the empty bumper-hold output directory. W is the absolute Workbench path, V its verification/onyx27 directory, and LOADS the result of loads.cjs on the assembled model.

```sh
python "$V/bumper-step/fetch.py" "$W" cache S0615 S0850 S0686 S0921 S0757 S0992 S0826 S1061 S1137 S1200 S0977 S1048 S0742 S0813
python "$V/bumper-hold/rails.py"
python "$V/bumper-hold/arm.py"
python "$V/bumper-hold/build.py"
python "$V/bumper-hold/fits.py"
```

The mast generator finishes the four outer and middle rail bodies. The hold manifest contains the two inner rails, two carrier webs, two arm hubs and twelve seven-part cartridges. A 0.067 in deep trim on the outboard edge of both original carriage belt seats clears the neighboring T guide by 0.015 in. Screw tips remain inside the trimmed seats.

After packaging and replaying the inspector, run the support model and force checks.

```sh
python "$V/bumper-hold/loads.py" "$LOADS" --bin "$W/src/crystal/onyx-r9.bin"
python "$V/bumper-hold/qualification.py" dog-loads.json
```

## Interfaces and assembly

The two telescoping interfaces each carry a pair of double-D sliding pins on each side. The straight flanks carry axial force directly into the extended shoulder while the T ways take normal and lateral thrust. Each carriage shoe also receives one round dog. At the arm, paired round pins at 1.285 in radius carry the moment from the integral hub ears to the fixed carriage webs. No credit is taken for the motor holding torque or belt traction in the pin checks.

Each 0.500 in barrel has a 1/2-32 front thread over 0.125 in and a 0.496 in rear pilot. Thread envelopes are nominal. Install from the rear of the rail or web before nesting the mast. Fit the two opposed windings, moving plunger and rear keeper, secure the keeper and magnets with a qualified retaining compound, and test the complete cartridge. Set depth with a gauge. Clock the face holes with a fixture so the double-D flats are normal to the rail axis. Retain the barrel threads against rotation, witness mark them and verify breakaway torque after curing. The matching pilot retains the plunger orientation throughout its 0.125 in stroke. The hard shoulders capture it axially. Verify insulation, strain relief, lead routing and end detection before fitting the adjacent stages. The STEP describes winding volumes and lead exits. Harnesses and drivers remain to be engineered and tested.

The 0.192 in double-D plunger runs in a 0.1925 in pilot and 0.193 in wide pocket. Reimported STEP checks measure 0.00025 in running clearance per flank, 0.00050 in nominal axial clearance in each pocket and a 0.020 in allowance for transverse guide motion. Offset by 0.00030 in, the nominal centered dog retains 0.00020 in. It contacts at 0.00050 in and interferes at 0.00051 in. The first 0.003 in of the nose is beveled for unloaded entry. The remaining flat bears over 0.076 in. The two round interfaces have 0.002 in nominal radial pocket clearance and 0.001 in pilot clearance. Arm engagement is 0.104 in and carriage engagement is 0.117 in.

**These are precision fits.** Use ground, matched parts after coating, with local registration at each side and a gauge for every seated and withdrawn position. A motor encoder alone cannot confirm alignment. For example an assumed 10 ppm/K expansion mismatch over 40 K shifts a 0.192 in fit by 0.000077 in across the flats. A 1 K differential between adjacent 23.29 in aluminum rails at 23 ppm/K changes the end position by 0.00054 in. Compensate locally and verify after warmup, deflection, guide wear and grit exposure. Exclude debris and check for burrs or binding on every service cycle.

## Engagement and release

Engage only after the drives have settled and each axis is registered. Maintain drive support until all twelve pins are seated. Three groups of four give a nominal budget of 15 ms each plus 30 ms for confirmation. An animation cannot verify a physical switch. Unload the flanks by restoring motor support and reversing the engagement load as needed. Confirm residual pin side force under 1 N, then withdraw in reverse order and verify every tip clear before allowing travel. Inhibit motion on failed indication or a sticking pin. Do not attempt withdrawal during the hit.

The cartridge uses a moving axial magnet and two opposed 72-turn AWG 30 windings in series. The keeper retains the plunger without holding current. The sizing script assumes 1.22 T remanence, 0.0509 mm² copper, 0.01724 Ω·mm²/m, 385 J/(kg·K) heat capacity and 7 A pulses. An ideal free-space solenoid estimate gives about 3.1–3.9 N over the stroke. The 20 °C pair requires about 11.2 V and heats by an estimated 1.4 K per 15 ms pulse. Four cartridges call for 28 A peak. The calculation omits iron saturation, leakage, detent hysteresis, inductive rise time, bus sag and sustained thermal cycling. It cannot establish actual force, legality or switching time.

**Fixture requirements.** Measure 1.25–1.60 N end retention and at least 2.60 N driven force over the full stroke under operating conditions. The release budget assumes up to 1.60 N detent, 0.20 N free drag, 0.30 friction coefficient at 1 N residual load, and the triangular motion of a 5.44 g plunger over 15 ms. Reject a cartridge that cannot reverse reliably, cannot stay seated without power, or does not signal both endpoints. Test the installed bank with the power system at minimum intended bus voltage. No physical test data are represented here.

## Stationary pulse screen

The coupled mast model applies gravity and 5g horizontal base acceleration over all azimuths with a retained 1.746784 kg ring. The arm torque comes from virtual work, using the wrist rate ratio of 1/22 and the acceleration of each modal load group. The table gives the greater side reaction when opposed lock rows carry all yaw. It does not assume the guide and dogs both carry the same moment at once.

| Case | Generalized arm torque (N·m) | Outer row (lbf) | Inner row (lbf) |
| --- | ---: | ---: | ---: |
| Static | 15.7 | 362 | 198 |
| 33 ms half sine | 46.9 | 194 | 117 |
| 50 ms | 53.3 | 267 | 158 |
| 67 ms | 63.6 | 344 | 203 |
| 100 ms | 76.3 | 466 | 271 |
| 150 ms | 74.9 | 571 | 330 |

These are separate peaks from model a1ce24ea. The governing single-pin sensitivities give nominal combined bending and shear of 72.4 ksi on a stage dog and 53.9 ksi on an arm dog. The [Alloy 718 material table](https://www.voestalpine.com/specialtymetals/en/products/718/) gives a 150 ksi yield reference for the specified aged condition. The highest nominal receiver bearing and tear-out stresses are 36.9 and 21.8 ksi. The carriage lock screen includes the bound on rail-normal force and axial force together. Actual surface conformity, fatigue, rim deformation, root concentrations and unequal reaction sharing require test data.

Subtracting a 0.010° flank-angle error and the 9.48g worst local withdrawal inertia from a 1.25 N detent leaves about 0.30 N reserve. Verify flank inclination under load as well as after machining. Any prying, misalignment or lash can change that result. The two-sided nominal reversal gap is 0.0015 in. A separate static 5g reversal over that gap, with equal pin sharing and trial contact stiffness of 50, 200 or 500 kip/in per pin, gives 27.5, 35.9 or 47.3 ksi projected bearing stress. In the last case a single pin taking the initial blow reaches 76.3 ksi. **Verify contact on both pins in each row before use.** Reject loss of contact, permanent set, barrel rotation, release or magnet movement. The 10g and 20g rows in the generated data are overload sensitivities. Neither this model nor the CAD inspection qualifies the assembly for a collision.
