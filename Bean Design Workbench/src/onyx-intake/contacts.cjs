const fs = require("fs"),
  z = require("zlib"),
  crypto = require("crypto"),
  p = process.argv[2] + "/";
const step = p + "dist/step/Onyx-27.json",
  meta = JSON.parse(fs.readFileSync(step));
for (const file of ["src/play/onyx-match.bin", "src/crystal/onyx-r9.bin"]) {
  const d = JSON.parse(z.gunzipSync(fs.readFileSync(p + file)));
  const { Roll0, Roll1, ...links } = d.links;
  d.links = { ...links, Roll0, Roll1 };
  if (file.includes("crystal"))
    for (const [id, , , m] of d.items) {
      if (!/^DR-(E248B(4|14|21|32)|LINK[LR])-/.test(id)) continue;
      const mesh = d.mesh[m];
      const boxes = [],
        v = mesh[0],
        box = d.contact21[m],
        h = box[5];
      for (let x = Math.floor(box[0] - box[3]); x < box[0] + box[3]; x += 45) {
        const end = Math.min(x + 45, box[0] + box[3]),
          ys = [];
        for (let j = 0; j < mesh[1].length; j += 3)
          for (let k = 0; k < 3; k++) {
            const i = mesh[1][j + k] * 3,
              l = mesh[1][j + ((k + 1) % 3)] * 3;
            if (v[i] >= x && v[i] <= end) ys.push(v[i + 1]);
            for (let b of [x, end])
              if ((v[i] - b) * (v[l] - b) < 0)
                ys.push(
                  v[i + 1] +
                    ((v[l + 1] - v[i + 1]) * (b - v[i])) / (v[l] - v[i]),
                );
          }
        const lo = Math.min(...ys),
          hi = Math.max(...ys);
        if (ys.length)
          boxes.push(
            (x + end) / 2,
            (hi + lo) / 2,
            0,
            (end - x) / 2,
            (hi - lo) / 2,
            h,
          );
      }
      d.contact21[m] = boxes;
    }
  const cad = z.gzipSync(JSON.stringify(d));
  fs.writeFileSync(p + file, cad);
  if (file.startsWith("src/play")) continue;
  const html = p + "src/crystal/Onyx-27.html",
    s = fs.readFileSync(html, "utf8"),
    tag = 'id="asset-onyx-r9">',
    i = s.indexOf(tag) + tag.length;
  const hash = crypto.createHash("sha256").update(cad).digest("hex");
  fs.writeFileSync(
    html,
    (
      s.slice(0, i) +
      cad.toString("base64") +
      s.slice(s.indexOf("<", i))
    ).replace(meta.sha, hash),
  );
  meta.sha = hash;
  fs.writeFileSync(step, JSON.stringify(meta));
}
