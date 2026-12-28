// Run every playground check, several at a time. New *-checks.mjs and
// *.test.mjs files are picked up by name. Pass text to run matching checks only.
import { spawn } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
const cwd = import.meta.dirname,
  only = process.argv.slice(2);
const named = (dir) =>
  readdirSync(new URL(dir, import.meta.url))
    .filter((f) => /(-checks|\.test)\.mjs$/.test(f))
    .map((f) => [dir + f]);
const jobs = [
  ["check-import.mjs"],
  ["check-r9.mjs"],
  ["biobean-step-check.mjs"],
  ["autocheck.mjs"],
  ["bio-retention.mjs"],
  ["../dumper-f3/fuel-check.cjs", "../dumper-f3/model.json.gz"],
  ["../lowline/transport-2910.test.cjs", "--sweep"],
  // Split the full matches by game and seed so none holds up the rest.
  ...["beforecore", "crystal", "heist", "rebuilt", "reef"].flatMap((game) =>
    [1833, 1834, 1835, 1836, 1837].map((seed) => [
      "checks.mjs",
      game,
      "--seed=" + seed,
    ]),
  ),
  // Results recorded before a refactor, see golden.mjs.
  ...Object.keys(
    JSON.parse(readFileSync(new URL("golden.json", import.meta.url), "utf8")),
  ).map((name) => ["golden.mjs", name]),
  ...named("./"),
  ...named("../"),
].filter((job) => !only.length || only.some((s) => job.join(" ").includes(s)));
if (!jobs.length) throw Error("No playground check matches " + only.join(" "));
const failed = [],
  total = jobs.length,
  start = Date.now();
function run(job) {
  return new Promise((done) => {
    const t = Date.now(),
      proc = spawn(process.execPath, job, { cwd, timeout: 1800000 }),
      out = [];
    proc.stdout.on("data", (v) => out.push(v));
    proc.stderr.on("data", (v) => out.push(v));
    proc.on("error", (e) => out.push(Buffer.from(String(e))));
    proc.on("close", (code) => {
      const name = job.join(" "),
        seconds = ((Date.now() - t) / 1000).toFixed(1) + "s";
      if (code === 0) console.log("PASS", name, seconds);
      else {
        failed.push(name);
        console.error(
          "FAIL",
          name,
          seconds + "\n" + Buffer.concat(out).toString().slice(-2500),
        );
      }
      done();
    });
  });
}
await Promise.all(
  Array.from({ length: Math.max(1, availableParallelism() - 2) }, async () => {
    while (jobs.length) await run(jobs.shift());
  }),
);
console.log(
  total -
    failed.length +
    " of " +
    total +
    " playground checks passed in " +
    Math.round((Date.now() - start) / 1000) +
    "s",
);
if (failed.length) {
  console.error("Failed: " + failed.join(", "));
  process.exitCode = 1;
}
