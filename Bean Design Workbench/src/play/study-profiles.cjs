// Reuse the canonical Workbench CAD, including local coordinates on eccentric gears.
// A few sprockets share a datum with the drum in the master. Keep their off-axis
// tooth form while moving the origin to the actual spindle in the simulator.
const fs = require("node:fs"),
  z = require("node:zlib");
const dist = __dirname + "/../../dist/",
  key = require("../assets.json").database;
const master = JSON.parse(z.gunzipSync(fs.readFileSync(dist + key)))
  .designExample.master;
const list = JSON.parse(
  z.gunzipSync(fs.readFileSync(dist + "play/studies.bin")),
).dumper;
const byId = new Map(list.map((row) => [row[10], row]));
const result = {};
for (const p of master.parts) {
  const row = byId.get(p.id);
  if (!row) throw Error("Unmatched CAD part " + p.id);
  const delta = p.work_center.map((x, i) => x - row[2][i]);
  const tri = p.tri
    ? [
        p.tri[0].map((pt) =>
          pt.map((x, i) => Math.round((x + delta[i]) * 10000) / 10000),
        ),
        p.tri[1],
      ]
    : null;
  const belt = /primer_belt|Double_sided_5M/.test(p.id) ? p.profile[0] : null;
  result[p.id] = [p.label, p.role, p.opacity || 1, tri, belt];
}
if (list.length !== Object.keys(result).length)
  throw Error("Mismatch between study and rig");
fs.writeFileSync(
  dist + "play/dumper-profiles.bin",
  z.gzipSync(JSON.stringify(result), { level: 9 }),
);
