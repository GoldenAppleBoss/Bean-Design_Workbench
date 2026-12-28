// Derive cache keys from the actual PNGs. A partial CAD refresh invalidates
// just its own references in the gallery, project pages and animation reels.
import { readdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { currentBio } from "./play/bio-version.mjs";

const covers = new URL("./covers/", import.meta.url);
export const coverRevisions = Object.fromEntries(
  readdirSync(covers)
    .filter((name) => name.endsWith(".png"))
    .sort()
    .map((name) => [
      name.slice(0, -4),
      createHash("sha256")
        .update(readFileSync(new URL(name, covers)))
        .digest("hex")
        .slice(0, 12),
    ]),
);
export function bioSolids() {
  const model = JSON.parse(
    gunzipSync(
      readFileSync(
        new URL("../dist/play/biobean" + currentBio + ".bin", import.meta.url),
      ),
    ),
  );
  if (!Number.isInteger(model.solids) || model.solids <= 0)
    throw Error("Missing BioBean v" + currentBio + " solid count");
  return model.solids;
}
