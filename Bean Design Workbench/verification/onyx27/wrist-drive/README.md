# Onyx v27 wrist drive and end effector audit

Historical baseline. See the [WCP jaw update](../jaw/README.md) for current installed parts, guide fit, tension and mass.

Engineering preview. The screenshot shows the A06 wrist leveling drive at its A05 carriage attachment. The A07 gripper has separate jaw timing belts. The replacement leaves those belts and the jaw geometry unchanged.

![Isolated right drive from installed geometry](wrist.png)

## Vendor coverage

A vendor majority is unsupported. The [occurrence ledger](gripper.csv) covers all 295 A07 entries. These are CAD occurrences. For instance, the end cap, shaft and housing of one motor occupy different rows. A stock material, a vendor family or a nominal screw size does not establish an unmodified supplier solid.

| Installed record | Count |
|---|---:|
| Explicit custom |147|
| Further machined or modified shapes |15|
| Component records including two split WCP-0941 motors, four REV-41-1558 adapters, two flanged bearings and a pinion |13|
| Modified REV SRS V2 servo bodies |4|
| Cut stock and blanks |16|
| Belt segments |4|
| Rigging geometry |10|
| Other hardware or unresolved source |86|

The 162 custom or machined occurrences alone exceed half the installed A07 rows. The component records include shortened motor outputs. Verify by supplier revision before purchasing. Prioritize matching the four flex tires and hubs, jaw pulleys, gears, bronze bearing seats and the telescoping hex interfaces before substituting components. The two mirrored chains belong to A06 and do not inflate gripper coverage.

## Repair

Four straight strips and 68 isolated pins ended at cylindrical disks. No chain returned around either shaft. The new drive uses two 90-pitch loops from [WCP-0764](../../../src/dumper-f3/Library/chain_sources.json) on the original 8.400 inch centers. The cached STEP SHA-256 was e180454bab6086122ac089ebe738485ee51ed55f0b251ec93d193987ab9013d1. The four plate profiles per inner and outer pair come from the supplier solid. Bores were opened and pins and bushings reconstructed to allow articulation. Each row has 45 inner links and 45 outer links. The two chain planes are at ±6.745 inches. The fixed and moving wheels now have roller seats and relieved tooth tips. Twin face dogs engage the carriage registers. The output retains the wrist drive flat.

A direct two-sprocket route would require about 88.7 pitches. The curved tracks machined into the arm flanges take up the remainder symmetrically. These are fixed guides. Wear, friction, contamination and take-up adjustment require bench review. The custom 21T and 22T geometry preserves the existing 1/22 pitch compensation. Substituting the available 12T and 18T models would alter that motion. The [replacement solids](parts) use millimeters in their local part coordinates.

## Verification limits

- Both static pitch loops close at 0.250 inch. Independent sampling over one tooth of travel measured up to 0.00734 mm interpolated pitch variation. Nominal 2D roller clearance was at least 0.0819 mm on the 21T and 0.0783 mm on the 22T. Pin float, tolerance stack and load were excluded.
- The arm angle drives chain phase. This is a kinematic model. It does not predict chain tension, stretch, derailing, or guide life. The self-contact approximation uses compound boxes sampled from the new solids. Playground uses simplified visual meshes.
- The [STEP check](step-check.json) verifies the assembled download, references, occurrence ledger and checksum. Each replacement solid was separately read back through Open Cascade. Both detailed and match rigs passed motion and return-to-datum checks. Cave L2 opened with the updated collider table and stepped in Chrome. These checks do not establish loaded operation or robot-wide collision clearance.
- Confirm the fixed register's torque reaction into the carriage, output retention, axial shimming, chain installation access and guide adjustment before fabrication.

## Mass change

The [prior ledger](../lean/mass.csv) totaled 109.8979 lb. The 82 replaced entries accounted for 0.58325 lb. Using the [solid volumes](volume-cm3.json), 90 of each link type at 7.85 g/cm³ and one of each listed aluminum part at 2.81 g/cm³ add 0.81423 lb. The estimated dry subtotal is **110.13 lb**, 0.13 lb over the internal 110 lb CAD target. Bumpers and battery remain excluded. Wiring, radio, main breaker and actual finished mass still require verification.
