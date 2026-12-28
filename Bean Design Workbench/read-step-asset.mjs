// Exercise the published STEP decoder in the archive checks.
import fs from "node:fs";
import { restore } from "./dist/step/decode.mjs";
const byPath = JSON.parse(fs.readFileSync("dist/step/catalog.json"));
export async function readAsset(url) {
  const entry = byPath[url];
  if (!entry) return fs.readFileSync("dist/" + url);
  const saved = globalThis.fetch;
  try {
    globalThis.fetch = async (path) =>
      new Response(fs.readFileSync(path), {
        headers: { "Content-Type": "application/wasm" },
      });
    return Buffer.from(
      await restore(fs.readFileSync("dist/step/" + entry.name), entry),
    );
  } finally {
    globalThis.fetch = saved;
  }
}
