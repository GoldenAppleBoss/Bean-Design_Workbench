import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { isDeepStrictEqual } from "node:util";
import { Match } from "./engine.mjs";
import { currentBio, selectBio } from "./bio-version.mjs";
import { loadBio } from "./bio-load.mjs";
import { serviceSample } from "./bio-service.mjs";
import { bioFiles } from "./bio-ui.mjs";
import { pivot, rail, seedPose, seated, passiveLimits } from "./bio-pick.mjs";
import { launchTrack } from "./bio-motion.mjs";
import { indexLanes } from "./bio-channel.mjs";
import { cad, robot, chassis } from "./models.mjs";
import { Box3, Vector3, Matrix4 } from "three";
import {
  applyPose,
  manualPose,
  prepare,
  profile,
  stageParts,
} from "./review.mjs";
const root = new URL(
  import.meta.url.includes("/Arena/")
    ? "../WB/.sites-checkout/dist/play/"
    : "../../dist/play/",
  import.meta.url,
);
const read = (n) => fs.readFileSync(new URL(n, root));
globalThis.fetch = async (url) => new Response(read(url));
for (const [file, mesh, n] of [
  ["BeforeCore.step", "beforecore", 604],
  ["BioBean-v1.step", "biobean", 1183],
]) {
  // The beforeCore source hash uses LF while the distributed field STEP uses CRLF.
  const raw = gunzipSync(read(file + ".gz"));
  const hash = createHash("sha256")
    .update(
      mesh === "beforecore"
        ? Buffer.from(raw.toString("latin1").replaceAll("\r\n", "\n"), "latin1")
        : raw,
    )
    .digest("hex");
  const pack = JSON.parse(gunzipSync(read(mesh + ".bin")));
  assert.equal(pack.sourceSha256 || pack.source, hash);
  assert.equal(pack.parts.length, n);
  if (mesh === "biobean") {
    assert.equal(pack.parts.filter(([joint]) => joint === "Pitch").length, 190);
    assert.equal(pack.parts.filter(([joint]) => joint === "Mouth").length, 99);
  }
}
const v3 = JSON.parse(gunzipSync(read("biobean3.bin")));
const index = JSON.parse(read("BioBean-v3.step.json"));
assert.equal(index.sha256, v3.source);
assert.equal(v3.parts.length, 992);
assert.equal(v3.solids, 1683);
assert.equal(new Set(v3.parts.map((p) => p[0])).size, 992);
assert(v3.parts.every((p) => v3.review[p[0]]));
assert.equal(v3.parts.filter((p) => v3.review[p[0]][2]).length, 689);
assert.equal(v3.parts.filter((p) => p[1].includes("Swerve X2i")).length, 4);
assert.equal(
  v3.parts.filter((p) => p[1].includes("Launch flex wheel")).length,
  18,
);
// One installed belt per Barn pod. No separately modeled cleats, lift keys or faux digit strokes.
for (const [name, n] of [
  ["Barn traction loop", 4],
  ["Barn traction 30T HTD", 12],
  ["Pod cross spacer", 20],
  ["Pod locking nut", 20],
  ["Pod BHCS", 20],
  ["Lift roller silicone", 1],
  ["Cleated tread", 0],
  ["Bias pad", 0],
  ["1833 sewn digit", 0],
]) {
  assert.equal(v3.parts.filter((p) => p[1] === name).length, n, name);
}
assert.equal(
  v3.parts.filter((p) => p[1].startsWith("BEAN 1833 numeral")).length,
  16,
);
assert(
  v3.parts
    .filter((p) => p[1] === "Bumper cover")
    .every((p) => p[4] === "#1253bb"),
);
assert(
  v3.parts.filter((p) => p[5] === "6061").every((p) => p[4] === "#b8bfc4"),
);
assert.equal(
  v3.parts.filter((p) => v3.review[p[0]][0].startsWith("Custom")).length,
  289,
);
for (const track of v3.tracks) {
  const length = track
    .slice(1)
    .reduce(
      (sum, [x, z], i) => sum + Math.hypot(x - track[i][0], z - track[i][1]),
      0,
    );
  assert(Math.abs(length - 550) < 0.02);
}
// Verify the current CAD independently of the archives. The generated
// shape metrics and occurrence table are the reference, not the viewer.
const v64 = JSON.parse(gunzipSync(read("biobean6.4.bin")));
const v65 = JSON.parse(gunzipSync(read("biobean6.5.bin")));
const v66 = JSON.parse(gunzipSync(read("biobean6.6.bin")));
const current = JSON.parse(gunzipSync(read("biobean6.7.bin")));
assert.equal(v66.source, JSON.parse(read("BioBean-v6.6.step.json")).sha256);
assert.notEqual(current.source, v66.source);
assert.equal(selectBio(6.6), 6.6);
assert.equal(v65.source, JSON.parse(read("BioBean-v6.5.step.json")).sha256);
assert.notEqual(current.source, v65.source);
assert.equal(selectBio(6.5), 6.5);
const counts = JSON.parse(
  fs.readFileSync(
    new URL("../bio/check-data/v5.4-counts.json", import.meta.url),
  ),
);
const metrics = JSON.parse(
  fs.readFileSync(
    new URL("../bio/check-data/v5.4-metrics.json", import.meta.url),
  ),
);
assert.equal(v64.source, JSON.parse(read("BioBean-v6.4.step.json")).sha256);
assert.equal(current.source, JSON.parse(read("BioBean-v6.7.step.json")).sha256);
assert.notEqual(current.source, v64.source);
assert.notEqual(current.source, v3.source);
assert.equal(currentBio, 6.7);
assert.equal(selectBio(6.4), 6.4);
assert.equal(selectBio(3.1), 3);
assert.equal(selectBio(0), 6.7);
assert.equal(selectBio(5.1), 5.1);
assert.equal(selectBio(5.2), 5.2);
for (const file of [
  "BioBean-v6.7.step.json",
  "biobean6.7.csv",
  "biobean6.7-custom.csv",
])
  assert(bioFiles.includes('href="' + file + '"'));
const v5 = JSON.parse(gunzipSync(read("biobean5.bin")));
assert.equal(v5.source, JSON.parse(read("BioBean-v5.step.json")).sha256);
assert.notEqual(current.source, v5.source);
assert.equal(v5.parts.length, 1477);
assert.equal(v5.solids, 1941);
assert.equal(v5.parts.filter((p) => p[1] === "Permanent deck clamp").length, 4);
const v51 = JSON.parse(gunzipSync(read("biobean5.1.bin")));
assert.equal(v51.source, JSON.parse(read("BioBean-v5.1.step.json")).sha256);
assert.notEqual(current.source, v51.source);
assert.equal(v51.parts.length, 1509);
assert.equal(v51.solids, 1973);
const v52 = JSON.parse(gunzipSync(read("biobean5.2.bin")));
assert.equal(v52.source, JSON.parse(read("BioBean-v5.2.step.json")).sha256);
assert.notEqual(current.source, v52.source);
assert.equal(v52.parts.length, 1656);
assert.equal(v52.solids, 2120);
assert.equal(
  v52.parts.filter((row) => row[1] === "Permanent deck clamp").length,
  40,
);
assert.equal(
  v52.parts.filter((row) => row[1].startsWith("Battery pad ")).length,
  0,
);
const v4 = JSON.parse(gunzipSync(read("biobean4.bin")));
assert.equal(v4.source, JSON.parse(read("BioBean-v4.step.json")).sha256);
assert.notEqual(current.source, v4.source);
const named = (key) => current.parts.filter((x) => x[1] === key);
const clamps = v51.parts.filter((p) => p[1] === "Permanent deck clamp");
assert.equal(clamps.length, 12);
assert.equal(
  v51.parts.filter((p) => p[1] === "Backer captive through bolt").length,
  16,
);
// The extra clamps sit farther out on the end rails to clear the side motors.
for (const sign of [-1, 1])
  for (const [axis, cross, span] of [
    [3, 7, 177.8],
    [7, 3, 152.4],
  ]) {
    const railBolts = clamps
      .map((p) => p[8])
      .filter((p) => Math.abs(p[axis] - sign * 296.6195) < 0.001);
    assert.deepEqual(
      railBolts.map((p) => p[cross]).sort((a, b) => a - b),
      [-span, 0, span],
    );
    assert(railBolts.every((p) => p[11] === 57.15));
  }
const pads = current.parts.filter((row) => row[1].startsWith("Battery pad "));
assert.equal(pads.length, 10);
for (const pad of pads) {
  assert.equal(pad[5], "PU foam");
  assert(
    pad[9] > 0 && !current.play[pad[3]],
    pad[1] + " must retain its CAD section",
  );
}
const keepers = current.service.groups.filter((g) =>
  g.name.startsWith("Keeper "),
);
assert.equal(keepers.length, 2);
for (const keeper of keepers) {
  assert.equal(
    pads.filter((row) => keeper.ids.includes(row[0])).length,
    2,
    keeper.name,
  );
  assert.equal(
    keeper.ids.filter((id) =>
      named("Battery swing keeper " + keeper.name.split(" ")[1]).some(
        (row) => row[0] === id,
      ),
    ).length,
    1,
  );
}
const mountedPads = pads.filter(
  (row) => !current.service.groups.some((g) => g.ids.includes(row[0])),
);
assert.equal(mountedPads.length, 6);
assert(mountedPads.every((row) => row[6] === "Base"));
// The battery, sling and keeper trajectories must still
// match the sampled 5.2 motion. Added contact pads ride on each keeper.
for (const group of v52.service.groups) {
  const next = current.service.groups.find((g) => g.name === group.name);
  assert(next, group.name);
  if (group.pin) {
    // A straight approach through the triangular guard opening clears the new roof.
    assert.deepEqual(next.pin, group.pin);
    assert.deepEqual(
      next.frames,
      group.frames.map((f) => (f[3] === 430 ? [f[0], 0, -380, 0, 0] : f)),
    );
    for (const k of ["axis", "pivot", "show"])
      assert.deepEqual(next[k], group[k]);
    continue;
  }
  for (const field of ["frames", "axis", "pivot", "scaleZ", "show"])
    assert.deepEqual(next[field], group[field], group.name + " " + field);
}
assert.deepEqual(current.service.mechanisms, v52.service.mechanisms);
// The sheet introduced in 5.2 must have exactly two Z levels. Mesh coordinates are
// hundredths of a millimetre and the top is flush with the tube bottoms.
const pans = named("Flat bellypan • 6061");
assert.equal(pans.length, 1);
assert.equal(pans[0][5], "6061");
const zLevels = new Set(
  current.mesh[pans[0][3]][0].filter((_, i) => i % 3 === 2),
);
assert.deepEqual(
  [...zLevels].sort((a, b) => a - b),
  [4286, 4445],
);
const deckBolts = named("Permanent deck clamp");
assert.equal(deckBolts.length, 40);
assert.equal(named("Backer captive through bolt").length, 16);
for (const sign of [-1, 1])
  for (const [axis, cross, n] of [
    [3, 7, 11],
    [7, 3, 9],
  ]) {
    const seats = deckBolts
      .map((p) => p[8])
      .filter((m) => Math.abs(m[axis] - 342.9 * sign) < 0.001);
    assert.equal(seats.length, n);
    assert(
      seats.every((m) => m[10] === 1),
      "Deck clamps must enter vertically",
    );
    const u = seats.map((m) => m[cross]).sort((a, b) => a - b);
    assert.equal(u[0], -u.at(-1));
    assert(
      u.every((v, j) => j === 0 || (v > u[j - 1] && v - u[j - 1] < 38.11)),
    );
  }
for (const name of [
  "LL4 window bracket",
  "Formed aluminum camera bridge",
  "Rear aim camera",
]) {
  const rows = named(name);
  assert.equal(rows.length, 1, name);
  assert.equal(rows[0][6], "Pitch", name);
  if (name !== "Rear aim camera") assert.equal(rows[0][5], "6061");
}
for (const name of ["Transmission guard face", "Idler guard face"]) {
  const [part] = named(name);
  assert.equal(part[6], "Lift");
  assert.equal(part[5], "PA6-CF");
}
assert.equal(named("LL4 through screw").length, 4);
assert.equal(named("Guard threaded standoff").length, 6);
const [liner] = named("Internal Seed liner");
assert.equal(liner[6], "Lift");
const numbers = JSON.parse(
  fs.readFileSync(
    new URL("../bio/check-data/v5.4-ground.json", import.meta.url),
  ),
);
assert(numbers.deployed.Kicker[0] >= 30 && numbers.deployed.Intake[0] >= 20);
const geometry = JSON.parse(
  fs.readFileSync(
    new URL("../bio/check-data/v5.4-as-built-channel.json", import.meta.url),
  ),
);
assert.deepEqual(
  geometry,
  JSON.parse(fs.readFileSync(new URL("./bio-channel.json", import.meta.url))),
);
// Report the remaining installation allowance separately from the base ledger.
assert.equal(
  current.parts.filter((p) => p[1] === "Lead full-width tread").length,
  1,
);
assert(!current.parts.some((p) => p[1] === "Upper roller section"));
const rollerKg = v64.parts
  .filter(([id]) => +id >= 4601 && +id <= 4611)
  .reduce((kg, p) => kg + p[9] * 0.001, 0);
assert(Math.abs(rollerKg - 0.192884) < 1e-6);
for (const id of ["4602", "4606"]) {
  const previous = v65.parts.find((p) => p[0] === id),
    tread = current.parts.find((p) => p[0] === id);
  assert.equal(tread[1], previous[1]);
  assert(
    tread[9] > 0 &&
      !isDeepStrictEqual(current.mesh[tread[3]], v65.mesh[previous[3]]),
    "Missing shoulder geometry on " + tread[1],
  );
}
const trimKg =
  2 * 0.016453 -
  JSON.parse(
    fs.readFileSync(new URL("./floor-mass.json", import.meta.url)),
  ).reduce((g, p) => g + p[0], 0) /
    1000;
assert(!current.parts.some(([id]) => +id >= 4301 && +id <= 4322));
{
  const rows = fs
    .readFileSync(
      new URL("../bio/check-data/v5.4-weigh-in.csv", import.meta.url),
      "utf8",
    )
    .trim()
    .split(/\r?\n/)
    .slice(1);
  const ledger = { counted: 0, excluded: 0 };
  for (const row of rows) {
    const [group, mass] = row.split(",").slice(-2);
    assert(Object.hasOwn(ledger, group) && Number(mass) > 0, row);
    if (group === "excluded")
      assert(/^(battery,battery|bumper,bumper),/.test(row));
    ledger[group] += Number(mass);
  }
  const modeled = current.parts.reduce((kg, p) => kg + p[9] / 1000, 0);
  assert(
    Math.abs(modeled - ledger.counted - ledger.excluded + trimKg) < 0.0002,
  );
  assert(ledger.counted + 2 <= 115 * 0.45359237, "v5.4 ledger mismatch");
  const reserve = 115 * 0.45359237 - ledger.counted + trimKg;
  assert(reserve >= 2, "Installation reserve");
  assert.equal(
    current.parts.filter((p) => p[1] === "Launch flex wheel").length,
    6,
  );
}
assert.equal(v64.parts.length, counts.occurrences - 28);
assert.equal(v64.solids, counts.solids - 88);
const floorDelta = JSON.parse(
  fs.readFileSync(new URL("./floor-delta.json", import.meta.url)),
);
assert.equal(floorDelta.source, current.source);
assert.equal(1876 - new Set(floorDelta.remove).size, 1796);
assert.equal(floorDelta.parts.length, 35);
assert.equal(floorDelta.mesh.length, 35);
assert.equal(current.parts.length, 1831);
assert.equal(current.mesh.length, 361);
assert.equal(current.solids, 2198);
const retiredIds = new Set(
  [
    4609, 4610, 4611, 5004, 5005, 5006, 5007, 5016, 5017, 5018, 5019, 6003,
    6004, 6005, 6012, 6013, 6014,
  ].map(String),
);
assert.deepEqual(
  new Set(current.parts.map((p) => p[0])),
  new Set(v64.parts.map((p) => p[0]).filter((id) => !retiredIds.has(id))),
);
assert.equal(named("Lift traction band").length, 3);
const installedSpan = ([, , , index, , , , , m]) => {
  const [vertices] = current.mesh[index];
  let lo = Infinity,
    hi = -Infinity;
  for (let i = 0; i < vertices.length; i += 3) {
    const y =
      (m[4] * vertices[i] + m[5] * vertices[i + 1] + m[6] * vertices[i + 2]) /
        100 +
      m[7];
    lo = Math.min(lo, y);
    hi = Math.max(hi, y);
  }
  return [lo, hi];
};
assert.deepEqual(
  named("Lift traction band")
    .map(installedSpan)
    .sort((a, b) => a[0] - b[0]),
  [
    [-146, -84],
    [-31, 31],
    [84, 146],
  ],
);
assert.deepEqual(
  named("Index transfer band")
    .map(installedSpan)
    .sort((a, b) => a[0] - b[0]),
  [
    [-80, -34],
    [34, 80],
  ],
);
// Verify both the working widths and the elevation of each meter run.
// A misplaced upper belt cannot stand in for support below the Seed.
const spans = (rows) => rows.map(installedSpan).sort((a, b) => a[0] - b[0]);
assert.deepEqual(spans(named("Lower index belt")), [
  [-99.5, -84.5],
  [-7.5, 7.5],
  [84.5, 99.5],
]);
const meter = named("Rear meter belt");
const lowerMeter = meter.filter((p) =>
  ["6038", "6041", "6044", "6047"].includes(p[0]),
);
const upperMeter = meter.filter((p) => !lowerMeter.includes(p));
assert.deepEqual(spans(lowerMeter), [
  [-102.5, -87.5],
  [-30.5, -15.5],
  [15.5, 30.5],
  [87.5, 102.5],
]);
assert.deepEqual(spans(upperMeter), [
  [-30.5, -15.5],
  [15.5, 30.5],
]);
for (const [rows, sign] of [
  [lowerMeter, -1],
  [upperMeter, 1],
]) {
  for (const [, , , k, , , , , m] of rows) {
    const [v] = current.mesh[k];
    for (let i = 0; i < v.length; i += 3) {
      const z =
        m[11] + (m[8] * v[i] + m[9] * v[i + 1] + m[10] * v[i + 2]) / 100;
      assert(sign * (z - 269) > 0);
    }
  }
}
assert.equal(named("Index transfer band").length, 2);
assert.equal(named("470-5M-09 side belt").length, 0);
// A broken direct mesh must recover the complete revision from the unchanged v5.6 asset.
for (const [id, source] of [
  ["biobean6.5", v65],
  ["biobean6.6", v66],
  ["biobean6.7", current],
]) {
  assert(
    isDeepStrictEqual(
      source,
      await loadBio(id, async (file) => {
        if (file === id) throw Error("Simulated missing mesh");
        assert.equal(file, "biobean5.6");
        return gunzipSync(read(file + ".bin"));
      }),
    ),
    "Recovered mesh and part register differ from the primary asset for " + id,
  );
}
assert.equal(
  new Set(current.parts.map((p) => p[0])).size,
  current.parts.length,
);
assert(
  current.parts.every(
    ([id, , , mesh, , , , , pose, mass]) =>
      current.review[id] &&
      current.mesh[mesh] &&
      pose.length === 12 &&
      pose.every(Number.isFinite) &&
      Number.isFinite(mass),
  ),
);
assert.equal(
  current.parts.filter((p) => p[1].includes("Swerve X2i")).length,
  0,
);
for (const variant of ["MK5nA", "MK5nB"]) {
  const parts = current.parts.filter((p) => p[1].includes(variant));
  for (const name of ["gearbox", "steering fork", "wheel and tread"])
    assert.equal(parts.filter((p) => p[1].includes(name)).length, 2);
}
for (const [name, n] of [
  ["Barn traction loop", 4],
  ["Barn traction 30T HTD", 12],
  ["Lift roller silicone", 1],
  ["Cleated tread", 0],
  ["Bias pad", 0],
  ["Flared Seed guide", 0],
  ["Internal Seed liner", 2],
  ["Hopper through tie", 2],
  ["Hopper rail anchor", 8],
  ["Magazine locating collar", 8],
  ["Cross pan • integral bent flanges", 0],
  ["Barn root screw", 8],
  ["Barn lift lock sliding dog", 2],
  ["Barn tread lock sliding dog", 2],
]) {
  assert.equal(current.parts.filter((p) => p[1] === name).length, n, name);
}
for (const track of current.tracks) {
  const length = track
    .slice(1)
    .reduce(
      (sum, [x, z], i) => sum + Math.hypot(x - track[i][0], z - track[i][1]),
      0,
    );
  assert(Math.abs(length - 550) < 0.02);
}
// A saved assembly with the old symmetric belt layout must not pass a
// simulation calibrated for the staggered strips in the new throat.
for (const [name, lanes] of [
  ["Rise belt", []],
  ["Bend belt", []],
  ["Upper index belt", indexLanes],
  ["Lower index belt", [-92, 0, 92]],
]) {
  const centers = current.parts
    .filter((row) => row[1] === name)
    .map((row) => row[8][7])
    .sort((a, b) => a - b);
  assert.deepEqual(centers, lanes, name + " lateral positions");
}
const bom = read("biobean6.7.csv").toString("utf8");
const custom = read("biobean6.7-custom.csv").toString("utf8");
assert(
  bom.includes("FRCDesign") &&
    bom.includes("MK5n") &&
    custom.includes("Custom"),
);
assert(current.parts.every(([id]) => bom.includes("-" + id + ",")));
assert([...retiredIds].every((id) => !bom.includes("-" + id + ",")));
const v2 = JSON.parse(gunzipSync(read("biobean2.bin")));
assert.equal(
  v2.source,
  createHash("sha256")
    .update(gunzipSync(read("BioBean-v2.step.gz")))
    .digest("hex"),
);
assert.equal(v2.parts.length, 2862);
assert.equal(new Set(v2.parts.map((p) => p[0])).size, 2862);
// The upper idler is the hinge. The front Seed and Door never follow the
// rear arc. Both free flights start exactly where the driven feed ends.
const radius = ([x, , z]) => Math.hypot(x - pivot[0], z - pivot[2]);
for (let i = 0; i <= 60; i++) {
  for (const u of [rail.front, rail.door])
    assert.deepEqual(seedPose(u, i / 60), seedPose(u, 0));
  for (const u of [rail.rear, rail.silo])
    assert(
      Math.abs(radius(seedPose(u, i / 60)) - radius(seedPose(u, 0))) < 1e-9,
    );
}
for (const door of [false, true]) {
  const kind = door ? "door" : "silo",
    exit = rail[kind],
    track = launchTrack[kind];
  const [x, , z] = seedPose(exit, door ? 0 : 1);
  assert(Math.abs(z - track[0][3] * 0.0254) < 1e-7);
  // Park one driver on target, hold the trigger and observe both releases.
  const game = new Match("beforecore"),
    b = game.bots[1],
    drive = game.drive.bind(game);
  game.ticks = 1080;
  game.t = 15;
  game.human = () => {};
  game.drive = (bot, u) => {
    if (bot === b) drive(b, u);
  };
  for (const other of game.bots) if (other !== b) other.body.setEnabled(false);
  game.supply[b.team]--;
  b.load = 2;
  b.seedCenters.push(rail.front);
  b.seedSides = [-0.011, 0.01];
  b.seedYaws = [0.035, -0.027];
  b.scoreDoor = door;
  const { p, aim, g } = game.goal(b, door, true);
  assert(
    Math.abs(
      Math.hypot(g.x - p.x, g.y - p.y) - Math.abs(x) - track.at(-1)[1] * 0.0254,
    ) < 1e-7,
  );
  b.x = p.x;
  b.y = p.y;
  b.a = aim;
  b.body.setTranslation({ x: p.x, y: p.y, z: 0.134 }, true);
  b.body.setRotation(
    { x: 0, y: 0, z: Math.sin(aim / 2), w: Math.cos(aim / 2) },
    true,
  );
  let crossed = 0,
    strokes = 0;
  // Two launches, one reload, up to three pitch strokes and flight.
  const budget =
    2 * rail.feedTime +
    rail.transferTime +
    3 * rail.pitchTime +
    track.at(-1)[0] +
    0.7;
  for (let i = 0; i < Math.ceil(60 * budget); i++) {
    const side = b.seedSides[door ? b.load - 1 : 0],
      yaw = b.seedYaws[door ? b.load - 1 : 0];
    const [s] = b.seedCenters,
      outgoing = b.seedCenters[door ? b.load - 1 : 0],
      previous = b.deploy,
      tries = b.tries;
    game.step(b.i, { score: true });
    assert.equal(game.inventory(), 60);
    assert.equal(b.mouth, 0);
    if (door) assert.equal(b.deploy, 0);
    else if (b.load === 2) assert.equal(b.seedCenters[1], rail.front);
    if (b.deploy === 1 && previous !== 1) strokes++;
    if (tries !== b.tries) {
      assert.equal(outgoing, exit);
      assert.equal(b.deploy, door ? 0 : 1);
      const f = game.flights.at(-1);
      assert.equal(f.kind, kind);
      assert.equal(f.yaw, yaw);
      assert(Math.abs(Math.sin(f.rotation - (aim - yaw))) < 1e-4);
      const dx = f.origin.x - p.x,
        dy = f.origin.y - p.y;
      assert(Math.abs(dx * Math.cos(aim) + dy * Math.sin(aim) - x) < 1e-4);
      assert(Math.abs(dy * Math.cos(aim) - dx * Math.sin(aim) - side) < 1e-4);
    } else if (s > rail.rear && s < rail.front) {
      assert.equal(previous, 0);
      assert.equal(b.deploy, 0);
      if (!crossed) {
        game.climb(b);
        assert(!b.engaged, "Cannot climb during transfer");
        const paused = b.seedCenters[0];
        game.updateSeeds(new Map(), true);
        assert.equal(
          b.seedCenters[0],
          paused,
          "Disabled transfer must hold position",
        );
      }
      crossed++;
    }
  }
  assert.equal(strokes, door ? 0 : 2);
  assert.equal(crossed, Math.round(60 * rail.transferTime) - 1);
  assert.equal(b.hits, 2);
  assert.equal(b.load, 0);
  game.dispose();
}
let m = new Match("beforecore", undefined, 1833, [], "1");
assert.equal(m.bots[0].m.name, "BioBean v6.7");
const stowHeight =
  333.5 +
  424 * Math.sin((160 * Math.PI) / 180) -
  279.5 * Math.cos((160 * Math.PI) / 180);
assert(Math.abs(m.bots[0].empty - metrics.stowed.kg + trimKg) < 0.001);
assert(Math.abs(m.bots[0].top - 0.693577) < 0.001);
assert(
  Math.abs(
    current.parts.reduce((v, row) => v + row[9], 0) / 1000 -
      metrics.stowed.kg +
      trimKg,
  ) < 0.01,
);
// Preserve both steering and independent rolling in batched and inspection rigs.
// The order here is the same four signed coordinates used by drive.mjs.
function checkSwerve(model) {
  const pods = Array.from({ length: 4 }, (_, k) => ({
    angle: 0.18 + 0.31 * k,
    roll: 1.05 - 0.42 * k,
  }));
  model.tick({ ...m.bots[0], pods });
  model.updateMatrixWorld(true);
  for (const [k, corner] of [
    "Rear R",
    "Rear L",
    "Front R",
    "Front L",
  ].entries()) {
    const pivot = model.getObjectByName("azimuth" + k);
    const wheel = pivot?.getObjectByName(corner + " wheel");
    assert(pivot && wheel, corner + " missing steering or roll");
    assert.equal(pivot.rotation.z, pods[k].angle);
    assert.equal(wheel.rotation.y, pods[k].roll);
    assert(
      pivot.position.distanceTo(
        new Vector3(
          k >= 2 ? 0.288925 : -0.288925,
          k % 2 ? 0.288925 : -0.288925,
          0.0508,
        ),
      ) < 1e-7,
    );
    assert(
      wheel.getWorldPosition(new Vector3()).distanceTo(pivot.position) < 1e-7,
    );
  }
  model.tick(m.bots[0]);
}
function checkEnvelope(model, version = currentBio) {
  const envelope =
    version >= 5.4
      ? metrics
      : JSON.parse(
          fs.readFileSync(
            new URL(
              `../bio/check-data/v${version}-metrics.json`,
              import.meta.url,
            ),
          ),
        );
  checkSwerve(model);
  for (const [leg, trackTravel, lift, tread] of [
    [1 / 12, 0.003125, 1.9, 1.1],
    [1, 0.8875, 0, 0],
  ]) {
    model.tick({ ...m.bots[0], leg, trackTravel });
    const theta = leg * Math.acos(1 - 258 / 218);
    for (const side of ["L", "R"])
      for (const [family, stroke] of [
        ["Lift", lift],
        ["Tread", tread],
      ]) {
        const dog = model.getObjectByName(family + "Dog" + side);
        const spring = model.getObjectByName(family + "Spring" + side);
        const dz = family === "Tread" ? 0.218 * (Math.cos(theta) - 1) : 0;
        assert(
          dog &&
            spring &&
            Math.abs(dog.position.z - dz - stroke * 0.001) < 1e-9,
        );
        assert(Math.abs(spring.scale.z - (1 - stroke / 18)) < 1e-9);
        assert(Math.abs(spring.position.y - dog.position.y) < 1e-9);
      }
  }
  for (const [name, pose] of Object.entries({
    stowed: {},
    pickup: { mouth: 1 },
    silo: { deploy: 1 },
    barn: { leg: 1 },
  })) {
    model.tick({ ...m.bots[0], ...pose });
    const box = new Box3().setFromObject(model, true);
    for (const [corner, key] of [
      [box.min, "lo"],
      [box.max, "hi"],
    ]) {
      const expected = new Vector3(...envelope[name][key]);
      // The base STEP omits the removable v6.7 sponsor kit. With the Barn
      // arms out, the outboard skin on each cassette sets the lateral extent.
      if (version === 6.7 && name === "barn") {
        const side = key === "lo" ? -1 : 1;
        const panel = globalThis.BeanBioPanels.find((p) => p.side === side);
        const travel = 218 * Math.sin(Math.acos(1 - 258 / 218));
        expected.y =
          side * (Math.max(Math.abs(panel.from), Math.abs(panel.to)) + travel);
      }
      // The transmission guard is now the highest point with the intake folded.
      if (version >= 5.6 && key === "hi" && name !== "pickup")
        expected.z =
          version >= 6.4
            ? 693.577
            : version >= 6.1
              ? 698.703
              : version >= 6
                ? 725.427
                : 686.923;
      if (version === 5.8 && key === "hi" && name === "pickup")
        expected.x = 679.301985 + 22.5;
      if (version >= 5.9 && key === "hi" && name === "pickup")
        expected.x = version >= 6.1 ? 656 : 680.522625 + 22.5;
      if (version === 5.5 && key === "hi") {
        if (name === "pickup") expected.x = 810;
        else expected.z = Math.max(expected.z, stowHeight);
      }
      if (version === 5.4 && key === "hi") {
        if (name === "pickup") expected.x = 769.643;
        else expected.z = Math.max(expected.z, 750.612);
      }
      const delta = corner.multiplyScalar(1000).distanceTo(expected);
      assert(
        delta < 0.1,
        name + " " + key + " diverged from CAD by " + delta.toFixed(4) + " mm",
      );
    }
  }
  model.tick(m.bots[0]);
}
function checkService(b, model, pack) {
  const runs = profile(b).runs,
    study = runs.find((r) => r.id === "battery");
  if (b.bioRevision < 5.2) {
    assert(!study, "Battery service cannot be replayed on an older frame");
    return;
  }
  assert(study);
  const plan = prepare(study, {}),
    nodes = new Map();
  model.traverse((o) => {
    for (const rec of o.userData.records || []) nodes.set(rec.studyId, o);
  });
  const tracks = b.bioService.groups,
    seen = new Set();
  for (const group of tracks) {
    for (const id of group.ids) {
      assert(
        nodes.has(String(id)) && !seen.has(String(id)),
        group.name + " occurrence " + id,
      );
      seen.add(String(id));
    }
    for (const [i, f] of group.frames.entries()) {
      assert(
        f.every(Number.isFinite) && f[0] >= 0 && f[0] <= plan.length + 1e-6,
      );
      assert(!i || f[0] > group.frames[i - 1][0]);
    }
  }
  const battery = nodes.get("3001");
  assert(battery?.name.startsWith("Battery • MK ES17-12") && seen.has("3001"));
  const fixed = pack.parts.filter(
    (p) =>
      p[2] === 2 ||
      p[1] === "Flat bellypan • 6061" ||
      p[1] === "Permanent deck clamp" ||
      p[1] === "Drilled 2 × 1 rail" ||
      (!seen.has(p[0]) && p[1].startsWith("Battery pad ")),
  );
  const sample = (t) => {
    assert.deepEqual(study.sample(t), []);
    applyPose(model, b);
  };
  sample(0);
  const home = new Map(
    fixed.map((row) => [row[0], nodes.get(row[0]).matrixWorld.clone()]),
  );
  let travel = 0;
  // Scrub out of order. The model must reproduce every keyed translation
  // and pivot without moving the bellypan, fasteners, rails or modules.
  for (const group of tracks)
    for (const [t, x, y, z, angle = 0] of [...group.frames].reverse()) {
      sample(t);
      const [px, py, pz] = (group.pivot || [0, 0, 0]).map((v) => v * 0.001);
      const expected = new Matrix4().makeTranslation(
        px + x * 0.001,
        py + y * 0.001,
        pz + z * 0.001,
      );
      if (angle) {
        const direction = new Vector3();
        direction[group.axis] = 1;
        expected.multiply(
          new Matrix4().makeRotationAxis(direction, (angle * Math.PI) / 180),
        );
      }
      if (group.scaleZ)
        expected.multiply(
          new Matrix4().makeScale(1, 1, serviceSample(group.scaleZ, t)[0]),
        );
      expected.multiply(new Matrix4().makeTranslation(-px, -py, -pz));
      for (const id of group.ids) {
        const actual = nodes.get(String(id)).matrixWorld.elements;
        assert(
          actual.every((v, i) => Math.abs(v - expected.elements[i]) < 1e-7),
          group.name + " at " + t,
        );
      }
      for (const [id, matrix] of home)
        assert(
          matrix.equals(nodes.get(id).matrixWorld),
          "Moved fixed structure " + id,
        );
      travel = Math.max(
        travel,
        new Vector3().setFromMatrixPosition(battery.matrixWorld).length(),
      );
    }
  assert(travel > 0.18, "Service motion must carry the battery clear");
  for (const group of tracks.filter((g) => g.scaleZ))
    for (const [t, scale] of group.scaleZ) {
      sample(t);
      for (const id of group.ids)
        assert(
          Math.abs(nodes.get(String(id)).matrixWorld.elements[10] - scale) <
            1e-7,
          "Spring compression",
        );
    }
  const pin = tracks.find((g) => g.pin);
  assert(pin && pin.show[1] > pin.show[0]);
  sample((pin.show[0] + pin.show[1]) / 2);
  const tool = model.getObjectByName("Launcher service pin");
  assert(
    tool &&
      tool.children.filter((o) => o.geometry.type === "CylinderGeometry")
        .length === pin.pin.segments.length,
  );
  assert(
    tool
      .getWorldPosition(new Vector3())
      .distanceTo(new Vector3(...pin.pin.center).multiplyScalar(0.001)) < 1e-7,
  );
  assert.equal(b.deploy, 1);
  sample(plan.length);
  assert(!model.getObjectByName("Launcher service pin"));
  const identity = new Matrix4();
  for (const id of seen)
    assert(
      nodes.get(id).matrixWorld.equals(identity),
      "Service part did not return to its seat " + id,
    );
  sample(plan.length * 0.5);
  manualPose(b, { intake: 0, drive: 0, pitch: 0, leg: 0 });
  applyPose(model, b);
  for (const id of seen)
    assert(nodes.get(id).matrixWorld.equals(identity), "Manual reset " + id);
}
// Both the inspector and six-robot render must carry every shield triangle
// on the same rigid links. Sample the loaded and unloaded portions of the
// four-bar sweep, including the lateral maximum before full extension.
function checkShields(model) {
  const rows = current.parts.filter((row) => row[1].startsWith("Barn shield"));
  const sides = new Set(rows.map((row) => row[6]));
  assert(sides.has("TruckL") && sides.has("TruckR"));
  const guards = [];
  model.traverse((obj) => {
    if (obj.isMesh && obj.name.startsWith("Barn shield")) guards.push(obj);
  });
  const vertices = rows.reduce(
    (sum, row) => sum + current.mesh[row[3]][0].length / 3,
    0,
  );
  assert.equal(
    guards.reduce((sum, g) => sum + g.geometry.attributes.position.count, 0),
    vertices,
  );
  const pose = (leg) => {
    model.tick({ ...m.bots[0], leg, trackTravel: 0.1 * leg });
    model.updateMatrixWorld(true);
  };
  pose(0);
  const points = guards.map((o) =>
    new Box3().setFromObject(o, true).getCenter(new Vector3()),
  );
  const sweep = Math.acos(1 - 258 / 218);
  for (const leg of [0, 0.25, 0.5, 0.75, (0.5 * Math.PI) / sweep, 1]) {
    pose(leg);
    for (const [i, guard] of guards.entries()) {
      const expected = new Vector3(
        0,
        Math.sign(points[i].y) * 0.218 * Math.sin(leg * sweep),
        0.218 * (Math.cos(leg * sweep) - 1),
      );
      const actual = new Vector3().setFromMatrixPosition(guard.matrixWorld);
      assert(actual.distanceTo(expected) < 1e-7, guard.name + " at " + leg);
    }
  }
  pose(0);
}
function checkTreadReview(bot, model) {
  const traces = [];
  model.traverse((o) => {
    const rec = o.userData.records?.[0];
    if (rec?.barnTrace) traces.push({ r: rec, body: o, mat: o.material });
  });
  const treads = traces.filter((p) => p.r.label === "Barn traction loop");
  assert.equal(treads.length, 4);
  assert.equal(traces.length, treads.length);
  for (const name of ["TruckL", "TruckR"]) {
    const rows = current.parts.filter((row) => row[6] === name);
    const pulleys = rows.filter((row) => row[1] === "Tandem • 36T HTD");
    assert.equal(pulleys.length, 3);
    assert(
      pulleys.every(
        (p) => current.axes[p[7]][2] === "track" && current.axes[p[7]][3] === 1,
      ),
    );
    const relays = rows.filter((row) => row[1] === "Barn relay • 24T HTD");
    assert.equal(relays.length, 4);
    assert(
      relays.every(
        (p) => current.axes[p[7]][2] === "track" && current.axes[p[7]][3] === 1,
      ),
    );
    // The two intermediate shafts share the corresponding relay and
    // common pulley axes. Both output shafts drive the 30T treads.
    const axes = relays.map((p) => p[7]);
    assert.equal(new Set(axes).size, 4);
    assert.equal(pulleys.filter((p) => axes.includes(p[7])).length, 2);
    assert.equal(
      rows.filter(
        (p) => p[1] === "Barn traction 30T HTD" && axes.includes(p[7]),
      ).length,
      2,
    );
    assert.equal(rows.filter((row) => row[1] === "Tandem belt").length, 1);
    assert.equal(rows.filter((row) => row[1] === "Barn relay belt").length, 2);
    assert.equal(rows.filter((row) => row[1] === "Track input belt").length, 0);
  }
  const climb = profile(bot).runs.find((run) => run.id === "climb");
  for (const t of [0, 1.5, 3, 5, 6.25]) {
    climb.sample(t);
    const readings = Object.fromEntries(climb.readout(t));
    const mm = (length) => (length * 1000).toFixed(1) + " mm";
    assert.equal(readings["Drive belt"], mm((bot.trackTravel * 36) / 30));
    assert.equal(readings["Relay belt"], mm((bot.trackTravel * 24) / 30));
    assert.equal(readings.Tread, (bot.trackTravel * 1000).toFixed(1) + " mm");
  }
  manualPose(bot, { intake: 0, drive: 0, pitch: 0, leg: 0, tread: 0 });
  applyPose(model, bot);
  model.traverse((obj) => {
    if (
      !["Barn traction loop", "Tandem belt", "Barn relay belt"].includes(
        obj.name,
      )
    )
      return;
    const box = new Box3().setFromObject(obj, true);
    assert(
      Math.max(box.max.y, -box.min.y) < 0.3556,
      obj.name + " outside rail when stowed",
    );
    if (obj.name !== "Barn relay belt")
      assert(
        Math.abs(box.max.y - box.min.y - 0.015) < 0.00002,
        obj.name + " width",
      );
    if (obj.name !== "Barn traction loop")
      assert(!obj.userData.records[0].beltPath);
  });
  const advance = stageParts(traces);
  const scrub = (tread) => {
    manualPose(bot, { intake: 0, drive: 0, pitch: 0, leg: 100, tread });
    applyPose(model, bot);
    advance(bot, true);
  };
  scrub(0);
  const checks = treads.map(({ body }) => {
    const floor = body.children.reduce((a, b) =>
      a.position.z < b.position.z ? a : b,
    );
    assert(floor.visible);
    return [floor, floor.position.x];
  });
  scrub(1);
  // A rear-first climb moves the lower face toward the front of the chassis.
  for (const [mark, x] of checks)
    assert(Math.abs(mark.position.x - x - 0.001) < 1e-6);
  scrub(37.5);
  for (const side of ["L", "R"])
    for (const end of [-1, 1])
      for (const k of [0, 1, 2]) {
        const pulley = model.getObjectByName("Pod " + side + end + "-" + k);
        assert(pulley && Math.abs(pulley.rotation.y + Math.PI / 2) < 1e-8);
      }
  for (const { body, r } of traces) {
    assert(
      body.children.every(
        (o) => o.scale.y * o.geometry.parameters.height < r.size[1],
      ),
    );
    body.clear();
  }
  manualPose(bot, { intake: 0, drive: 0, pitch: 0, leg: 0, tread: 0 });
  applyPose(model, bot);
}
chassis.inspect = true;
for (const [version, pack] of [
  [2, v2],
  [3, v3],
  [4, v4],
  [5, v5],
  [5.1, v51],
  [5.2, v52],
  [5.3, JSON.parse(gunzipSync(read("biobean5.3.bin")))],
  [5.4, JSON.parse(gunzipSync(read("biobean5.4.bin")))],
  [5.5, JSON.parse(gunzipSync(read("biobean5.5.bin")))],
  [5.6, JSON.parse(gunzipSync(read("biobean5.6.bin")))],
  [5.7, JSON.parse(gunzipSync(read("biobean5.7.bin")))],
  [5.8, JSON.parse(gunzipSync(read("biobean5.8.bin")))],
  [5.9, JSON.parse(gunzipSync(read("biobean5.9.bin")))],
  [6, JSON.parse(gunzipSync(read("biobean6.bin")))],
  [6.1, JSON.parse(gunzipSync(read("biobean6.1.bin")))],
  [6.2, JSON.parse(gunzipSync(read("biobean6.2.bin")))],
  [6.3, JSON.parse(gunzipSync(read("biobean6.3.bin")))],
  [6.4, v64],
  [6.5, v65],
  [6.6, v66],
  [6.7, current],
]) {
  const bot = { ...m.bots[0], bioRevision: version },
    preview = await robot(bot);
  checkService(bot, preview, pack);
  assert.equal(preview.userData.bio.version, version);
  assert.equal(preview.userData.bio.occurrences, pack.parts.length);
  if (version >= 5) checkEnvelope(preview, version);
  if (version === currentBio) {
    checkShields(preview);
    checkTreadReview(bot, preview);
  }
}
chassis.inspect = false;
const field = await cad("beforecore");
const body = await robot(m.bots[0]);
const size = () => new Box3().setFromObject(body, true).getSize(new Vector3());
checkEnvelope(body);
checkShields(body);
assert.equal(m.inventory(), 60);
assert.equal(m.pieces.length, 0);
assert(m.bots.every((b) => b.load === 1));
let double = false,
  spill = false,
  climb = false,
  returned = false;
while (!m.done) {
  m.step();
  assert.equal(m.inventory(), 60);
  if (m.ticks % 3 === 0) {
    for (const b of m.bots) {
      assert(b.load >= 0 && b.load <= 2 && b.seedCenters.length === b.load);
      assert(b.seedCenters.every(Number.isFinite));
      assert.equal(b.seedSides.length, b.load);
      assert(b.seedSides.every((y) => Number.isFinite(y)));
      assert.equal(b.seedYaws.length, b.load);
      assert(b.seedYaws.every(Number.isFinite));
      if (!b.acquiring) {
        assert(b.seedSides.every((y) => Math.abs(y) <= passiveLimits.feedY));
        assert(
          b.seedYaws.every(
            (a) => Math.abs(Math.atan(Math.tan(a))) <= passiveLimits.feedYaw,
          ),
        );
      }
      double ||= b.load === 2;
      assert(
        !(b.deploy > 0.001 && b.mouth > 0.001),
        "pitch and pickup are interlocked",
      );
      if (b.leg > 0.5) {
        assert(b.deploy === 0 && b.mouth === 0 && seated(b));
        climb = true;
      }
    }
    spill ||= m.pending.length > 0;
    returned ||= m.returns.some((v) => v > 0);
    if (m.ticks % 60 === 0) {
      body.tick(m.bots[0]);
      field.tick(m);
      assert(Number.isFinite(size().z));
    }
  }
}
assert(double && spill && climb);
assert(m.deposits.every((n) => n > 0));
assert(m.bots.every((b) => b.end === 10));
assert(m.goals.every((g) => g.count < g.limit));
for (let t of [0, 1]) {
  assert.equal(m.bank[t], m.deposits[t] - m.returns[t]);
  assert.equal(
    m.points[t],
    m.bots.filter((b) => b.team === t).reduce((s, b) => s + b.earned, 0),
  );
}
console.log(
  "beforeCore · " +
    current.solids +
    " v6.7 solids · 604 field color groups · full match, two-position transfer, deposit, release, climb and 60 Seeds conserved",
  m.points,
  { returned },
);
m.dispose();
for (let i of [0, 3]) {
  let preview = new Match("beforecore");
  preview.previewClimb(i);
  const mesh = await robot(preview.bots[i]);
  while (!preview.done) {
    preview.step();
    mesh.tick(preview.bots[i]);
  }
  assert.equal(preview.t, 6.25);
  assert.equal(preview.total(0) + preview.total(1), 0);
  assert.equal(preview.bots[i].leg, 1);
  assert(Math.abs(preview.bots[i].grade - Math.atan(0.75)) < 1e-5);
  preview.dispose();
}
