// Refresh only the four recut solids, keeping all occurrence IDs and joint frames.
const fs = require("node:fs"),
  z = require("node:zlib"),
  crypto = require("node:crypto");
const path = require("node:path");
const root = process.argv[2],
  scratch = process.argv[3];
const cuts = JSON.parse(fs.readFileSync(path.join(scratch, "meshes.json")));
const step = path.join(root, "dist/step/Onyx-27.json");
const meta = JSON.parse(fs.readFileSync(step));
for (const file of ["src/play/onyx-match.bin", "src/crystal/onyx-r9.bin"]) {
  const target = path.join(root, file);
  const d = JSON.parse(z.gunzipSync(fs.readFileSync(target)));
  let count = 0;
  for (const [id, , link, k, , [x, y, z0], [rx, ry, rz]] of d.items) {
    if (!Object.hasOwn(cuts, id)) continue;
    if (
      link !== "Carriage" ||
      ry ||
      rz ||
      rx !== (id === "V21-RETURN" ? 0 : Math.PI / 2) ||
      d.items.filter((row) => row[3] === k).length !== 1 ||
      d.lod22?.[k]
    )
      throw Error(id);
    const { vertices, triangles } = cuts[id];
    // Convert inches in home frame back to local thousandths. Retain the
    // half-thousandth stock faces on these thin sheet parts.
    const v = vertices.flatMap(([a, b, c]) =>
      (rx ? [a - x, c - z0, y - b] : [a - x, b - y, c - z0]).map(
        (t) => Math.round(t * 1e6) / 1000,
      ),
    );
    d.mesh[k] = [v, triangles.flat()];
    if (d.contact21) {
      if (!rx) {
        const lo = [Infinity, Infinity, Infinity],
          hi = lo.map((n) => -n);
        v.forEach((t, j) => {
          const i = j % 3;
          lo[i] = Math.min(lo[i], t);
          hi[i] = Math.max(hi[i], t);
        });
        d.contact21[k] = [
          ...lo.map((n, i) => (hi[i] + n) / 2),
          ...lo.map((n, i) => (hi[i] - n) / 2),
        ];
      } else {
        // Preserve the original bins around bores. Limit their tops to the
        // highest point of the cut plane in each bin (conservative).
        const boxes = d.contact21[k];
        if (id === "V21-BRIDGE1") {
          const section = JSON.parse(
            fs.readFileSync(path.join(scratch, "web-section.json")),
          );
          d.webSection = [
            section.vertices.flatMap(([a, b, c]) =>
              [a - x, c - z0, y - b].map((t) => Math.round(t * 1e6) / 1000),
            ),
            section.triangles.flat(),
          ];
          if (!boxes.some((n, j) => j % 6 === 0 && n === -9612))
            boxes.push(-9612, 15750, 0, 100, 790, 62.5);
        }
        for (let i = 0; i < boxes.length; i += 6) {
          const [cx, cy, , hx, hy] = boxes.slice(i, i + 6);
          const top = Math.min(cy + hy, 22628.59 + 0.65 * (cx + hx)),
            bottom = cy - hy;
          if (top <= bottom) throw Error("Empty contact cell in " + id);
          boxes[i + 1] = (top + bottom) / 2;
          boxes[i + 4] = (top - bottom) / 2;
        }
      }
    }
    count++;
  }
  if (count !== 4) throw Error(file);
  const cad = z.gzipSync(JSON.stringify(d));
  fs.writeFileSync(target, cad);
  if (!d.contact21) continue;
  const html = path.join(root, "src/crystal/Onyx-27.html");
  const s = fs.readFileSync(html, "utf8"),
    tag = 'id="asset-onyx-r9">',
    i = s.indexOf(tag) + tag.length;
  if (i < tag.length) throw Error("Missing embedded CAD");
  const digest = (bytes) =>
    crypto.createHash("sha256").update(bytes).digest("hex");
  const previous = digest(Buffer.from(s.slice(i, s.indexOf("<", i)), "base64"));
  if (!s.includes(previous))
    throw Error("Assembly hash missing from STEP export guard");
  const hash = digest(cad);
  fs.writeFileSync(
    html,
    (
      s.slice(0, i) +
      cad.toString("base64") +
      s.slice(s.indexOf("<", i))
    ).replace(previous, hash),
  );
  meta.sha = hash;
  fs.writeFileSync(step, JSON.stringify(meta));
}
