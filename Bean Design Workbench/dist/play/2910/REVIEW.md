# BioBean and Lowline intake review

All five BioBean CAD Inspector studies reached their final frame on the recessed intake revision. The three Lowline results are from its unchanged release. Both intake exports passed the geometry and inventory checks below. **These are simulation results. Fabrication and loaded operation still require physical validation.**

| Robot | Deployed subassembly | Inventory | Host integration |
|---|---|---|---|
| BioBean | [STEP, gzip](biobean.step.gz) | [445 solids](biobean.csv) | Rigid pickup, guides, frame receiver and deployment drive |
| Lowline | [STEP, gzip](lowline.step.gz) | [388 solids](lowline.csv) | Pickup, side drives, guides, divider and keepers |

Decompress the STEP before opening it. In the STEP, X points left, Y rearward and Z up. Dimensions are millimeters. For motion and pickup data below, the coordinates are **forward, left, up**. The host supplies the rest of the robot, including Lowline's fold gearbox and receiver belts. The viewer adapts the mounting interfaces on the host. Use the installed assembly to check those interfaces. The downloads alone do not describe every host modification.

CSV order starts at one. The STEP digest in each row covers the uncompressed file. A numbered 2910 body identifies a retained or adapted source solid. Motion groups identify the carrier. A shaft can spin on a fixed carrier. Drive envelopes and simplified hardware make this inventory unsuitable for purchase quantities or scale weight.

## Choosing the geometry

The local Robot Library snapshot `eb56fde7f9da` contains 9,310 nodes and 30,973 edges. The search covered 809 mechanism records across 144 robots. Pickup and orientation searches identified 135 leads across 85 robots, chain and drive searches 70 across 49, and metering searches 63 across 48. These sets overlap. The review compared the failure modes, followed the mechanism records to their robots and reopened six CAD assemblies against their manifest digests. The source identifies the donor design. Its exact competition revision is unconfirmed.

| Evidence in the knowledge tree | Design decision |
|---|---|
| 2026 Team 2910, intake assemblies 41 and 42 R2, assets 1568 and 1502, and hopper 62 R2, asset 1501 | Keep the two-sided pivot and protected counter-rollers. R2 measures 129.54 and 128.27 mm clear at the two pickup gaps. The hopper spans about 697 mm between walls. The two games require different compression and storage layouts. |
| 2026 Team 1768, intake and spindexer, assets 2192 and 2233, and Team 7769 intake, asset 2473 | The 1768 intake uses 54 mm tubes between side plates. The 7769 sleeve measures 77.8 mm OD over 565.1 mm. Both support a long roller from its ends. The spindexer adds a rotating storage stage where BioBean only needs two indexed positions. |
| 2022 Teams 4499 and 2046, two-item feeding and indexing | Detect entry and hold each Seed separately. Stations at −105 and +160 mm give 265 mm spacing for the 254 mm major axis. |
| 2025 Teams 2481 and 3005, and 2023 Team 118, centering | Use a formed guide against powered rollers. For BioBean, delay steering until the kicker has gripped the Seed. Powered flaps remain an alternative if actual foam cannot turn against the fixed guide. |
| 2022 Teams 179 and 254, collection, powered centering and release control, and 2026 Team 6369, transfer floor | Lowline already has a driven divider. Keep two lanes for paired shots and meter uneven loads individually. A second moving floor would compete with the climb package. |
| 2025 Team 2056, X44 chain drive, and the arms guide on Teams 254 and 6328 | Check the effective output torque, strand load, wear adjustment and shock clearance separately. Other successful arms do not establish a working load for this chain. |

A 150.114 mm reference ball occupies about 1.77 L. BioBean's 170 g Seed is modeled as a 254 × 147.32 mm ellipsoid, about 2.89 L. Its thickness is close to the ball, but yaw changes the width presented to the guide. Lowline's 142 g Bubble is a 177.8 mm sphere, about 2.94 L. A direct copy of the donor throat would compress it by 48–50 mm. The installed Lowline openings of 161.823 and 160.750 mm reduce nominal combined squeeze to 15.977 and 17.050 mm.

## BioBean pickup

The Seed arrives flat on the carpet. Its **outer edge** may align with either end of the 385.85 mm kicker tread, at −192.10 or +193.75 mm. The intake width, pivot, 101.5° stroke, fixed receiver and two magazine positions remain unchanged.

The original low funnel plates, their eight horizontal support posts and their screws are gone. The replacement cheeks ride above the kicker on saddles welded to the continuous 15 mm tie tube. The cheeks start at 205 mm above the floor and occupy 401–510 mm forward. The opening tapers from 304 mm to 276 mm as the Seed rises. The shortened rear edge clears the fixed receiver through stow. Check the saddle welds, tube reaction, end restraint and sheet edge finish before manufacture.

The side drive needs separate protection. Without it, an 85° end-on entry could intersect the moving belt. The integral guards extend from 485 to 585 mm forward, with the low edges outboard at ±196 mm and 108 mm up. They follow the outside of the incoming foam section before turning up inside the transmission. During intake the rollers establish a pinch before the Seed touches these faces. The clearance criterion applies to a flat incoming Seed. A loose Seed perched above the kicker at every offset is outside this test.

The kicker now has a 35 mm OD tread sleeve on the existing core. The seven pickup belts use 3.95 mm tread. The 25.95 and 17.5 mm working radii produce about 18.1 mm centered compression at the nip. The drive rolls, center distances and axle supports remain in place. The frame-mounted receiver uses a 24T index sheave driving a 14T receiver sheave. Verify sleeve bonding and axial retention, belt stock, tracking and preload under load.

### Drive and clearance

The controller uses forward drive speed. It commands 2.10 m/s tread through 1.50 m/s approach and ramps down to 1.95 m/s tread at 2.30 m/s approach. The existing head-load recovery remains active for fast entries. This addresses a stall at 32.5° yaw and 52.5 mm lateral offset without reading the Seed pose.

The 15T to 45T drive retains its 142-link, 6.35 mm pitch chain. The right cheek now has a reinforced relief along the tangent. The pedestal has an annular relief behind the 45T wheel. Four 5.30 × 8.30 mm slots follow the 354.303 mm centerline. Move the reducer and plate together to set tension. The ±1.5 mm travel is an assembly adjustment.

| Chain interface | Earlier solid gap | New solid gap at stow | Minimum sampled mesh gap |
|---|---:|---:|---:|
| Moving cheek | 0.784 mm | 2.678 mm | 2.633 mm |
| Fixed pedestal | 0.500 mm | 4.079 mm | 4.045 mm |

The 1,016-position check sampled every 0.1°. With 3 mm one-sided bow and 0.5 mm radial and lateral allowances at three plate settings, the smallest cheek gap was 1.095 mm. At 5 and 7 mm excursion the strand can strike hardware. The 3 mm limit describes packaging. Set tension from the supplier's procedure and verify runout under reversing load.

The deployment stroke takes **0.80 s**, previously 0.64 s. A triangular velocity estimate for the X44, 75:1 overall reduction and 78% assumed efficiency predicts 64.1 A nominal and 75.5 A with 15% added mass and inertia. The shorter stroke predicted 97.3 A at the added load against an 80 A stator budget. Peak modeled strand tension difference is 1,155 N at the added load. This is not a preload specification. Confirm the actual chain rating, fastener clamp load, shock margin and hub fits.

### Pickup checks and limitations

| Trial | Outcome |
|---|---|
| Original nine stalled starts, each with both pocket states | 18/18 seated with original fixed tread commands and recovery disabled |
| Commanded tread at nine approach speeds | 16,434/16,434 seated |
| Fixed 2.05 and 2.10 m/s tread at 1.15, 1.275 and 1.40 m/s approach | 10,956/10,956 seated without recovery |
| Seed edge at either tread end, 37 yaw angles, three approach speeds | 222/222 reached the receiver with roller contact before guide contact |

### From kicker to shooter

The retention test starts 870 mm ahead of the origin. It uses nine lateral positions across the tread, 37 yaw angles and three approach speeds. A finite-face contact calculation resolves contact against the inclined guard, the parallel section and both guide faces, including their ends. In 999 trials the first side contact followed the initial pinch by at least 14.16 ms when contact occurred. All 999 reached the rear pocket. The largest lateral offset at receiver entry was 12.55 mm.

From the receiver onward, the simulation uses a constrained magazine path. The separate check samples 193,197 station and offset combinations, extending to ±18 mm from center at 0.1 mm increments along the path. It checks for opposed support and excessive compression up to the last contact on the actual meter lanes. A nominal center-plane calculation alone overestimates how long the meter holds the foam.

There is a short free-flight transition to the shooter. The release check integrates gravity along and across the 37° launch path at 24,000 Hz. It tests 37 offsets, 80%, 100% and 120% of the modeled 0.834 m/s feed, and vertical disturbances of −0.05, 0 and +0.05 m/s. All 333 reached a tire. The longest coast was 16.71 ms and the greatest normal displacement was 1.25 mm. A 0.10 m/s negative control rolled back. A Seed starting at +18 mm with 0.10 m/s outward velocity reached the side web. Tire contact ends this screen. Launcher acceleration and flight use the existing estimated shot model.

The extended grids begin at roller contact. They include 900 commanded and 600 fixed-speed stress starts beyond the field admission window. Playground still rejects starts outside it and limits collection to 3.30 m/s. Test grip, real foam compression, belt tracking and the meter-to-wheel transition before relying on these results. The simulations do not establish containment for arbitrary roll, damaged foam, impact, power loss or tire slip.

## Lowline transport

The 124.8° head retains two inboard drive stacks, separate powered counter-rollers, a keyed fold shaft with axial retention and the driven divider. The 125-pitch 5 mm fold belt uses a slotted idler. Side routes have eccentric adjustment. Check the 0.20 mm belt allowance per edge and approximately 735 N peak modeled strand difference under load.

Five-ball automatic runs previously scored 3/5. The first two launches used the paired speed before switching to single releases. The controller now uses regulated singles from the first release for an odd captured count. Even queues retain paired delivery. The solver runs at 7,200 Hz in the worker, playback at 60 Hz. Playground uses regenerated 120 Hz entry samples for both lanes.

All 284 single-ball approaches scored at each of 1,800, 3,600, 7,200 and 14,400 Hz. Between 7,200 and 14,400 Hz, 13 completion times differed by over 100 ms, with a maximum difference of 2.838 s. Off-axis timing remains sensitive to contact resolution. The nominal shots use fixed 30° banks at a 12 ft station. Aim, foam behavior and belt tracking need physical tests.

## Export and Inspector checks

BioBean's motor detail 188 previously lost 0.367 mm³ on export. The STEP now retains the original vendor surfaces at the installed transform. The reopened volume is 2,516.120839 mm³ and the area is 3,713.170595 mm². All 445 solids reopened within the original volume tolerance. All 445 appear on the 2,171-body host at deployment, mid-stroke and stow. The 204-position sweep found only intended moving contacts. The finer host sweep found no unintended contact.

Lowline's 388 STEP occurrences include four keeper parts supplied by the host and 384 in the intake pack. H bearings 217 and 237 measure 10 × 22 × 6 mm. The inventory and viewer now identify the 6900 size. The underlying STEP geometry is unchanged.

| CAD Inspector study | Final result | Duration |
|---|---|---:|
| BioBean · Seed to Silo | Released | 3.584 s |
| BioBean · Two Seed pickup | Both held | 3.538 s |
| BioBean · Barn Door | One retained | 1.820 s |
| BioBean · Barn ascent | Complete | 6.250 s |
| BioBean · Battery exchange | Complete | 12.000 s |
| Lowline · Pickup and shot | 6/6 through, queues 1–6 also verified | 4.644 s |
| Lowline · High climb | Held | 10.865 s |
| Lowline · Medium climb | Held | 10.254 s |

Run `npm run test:2910` from `src/play` for inventory binding, the nine pickup regressions, magazine control, climb and fault checks. Run `node bio-rigid-sweep.mjs` there for the extended seating grid and `node bio-retention.mjs` for the pickup, magazine and launch entry tests. In CAD Inspector, run the five BioBean and three Lowline studies to Replay. In Lowline pickup, repeat automatic release for each queue size from one to six.
