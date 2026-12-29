import fs from "node:fs";
import zlib from "node:zlib";
import { facets } from "./dist/step/facets.mjs";
const d = JSON.parse(
  zlib.gunzipSync(fs.readFileSync("dist/assets/robots/onyx-r9.bin")),
);
const model = d,
  placements = JSON.parse(fs.readFileSync("dist/step/onyx-stowed.json"));
for (const [i, p, a] of placements) {
  model.items[i][5] = p;
  model.items[i][6] = a;
}
let bytes = 0,
  refs = 0;
console.log(
  await facets(d, (b) => {
    bytes += b.length;
    refs += (
      Buffer.from(b)
        .toString()
        .match(/NEXT_ASSEMBLY_USAGE_OCCURRENCE/g) || []
    ).length;
  }),
);
console.log({ bytes, refs });

if (refs !== 3697) throw Error("Component count");
