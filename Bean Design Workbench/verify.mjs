// One repeatable release gate. No credentials, external services or live documents.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
const suites = [
  "build.mjs",
  ...fs
    .readdirSync(".")
    .filter((n) => /^test-[a-z-]+\.(mjs|py)$/.test(n))
    .sort(),
  "verify-onyx.mjs",
  "src/play/test.mjs",
];
const failed = [],
  start = Date.now();
for (const f of suites) {
  const t = Date.now();
  console.log("\n--- " + f + " ---");
  const proc = spawnSync(
    f.endsWith(".py") ? process.env.BEAN_PYTHON || "python3" : process.execPath,
    [f],
    { stdio: "inherit", timeout: f === "src/play/test.mjs" ? 3600000 : 900000 },
  );
  if (proc.status !== 0) {
    failed.push(f);
    console.error("FAIL", f, proc.error || proc.signal || proc.status);
    if (f === "build.mjs") break;
  } else console.log("PASS", f, ((Date.now() - t) / 1000).toFixed(1) + "s");
}
if (failed.length) {
  console.error("Release blocked by", failed.join(", "));
  process.exitCode = 1;
} else
  console.log(
    "\nAll",
    suites.length,
    "release checks passed in",
    Math.round((Date.now() - start) / 1000),
    "s",
  );
