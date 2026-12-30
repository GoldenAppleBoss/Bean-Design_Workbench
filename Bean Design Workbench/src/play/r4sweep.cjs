const { spawn } = require("node:child_process"),
  fs = require("node:fs");
// Run both the real six-slot Playground engine in lane mode and the CAD Inspector recorder.
const [folder = "r4-evidence", jobsArg = "4", alliance = "red"] =
  process.argv.slice(2);
if (!["red", "blue"].includes(alliance)) throw Error("Use red or blue");
const threads = Number(jobsArg),
  cfg = JSON.stringify({ inspector: true, slot: alliance === "blue" ? 3 : 0 }),
  stride = 1;
if (!Number.isInteger(threads) || threads < 1 || threads > 32)
  throw Error("Choose 1–32 workers");
fs.mkdirSync(folder, { recursive: false });
const jobs = [];
for (let j = 0; j < +threads; j++) {
  const f = folder + "/" + j;
  const out = fs.openSync(f + ".log", "w");
  const p = spawn(
    process.execPath,
    [
      require("node:path").join(__dirname, "r4pair-checks.mjs"),
      String(-180 + j * stride),
      "180",
      String(threads * stride),
      f + ".jsonl",
      cfg,
    ],
    { stdio: ["ignore", out, out], windowsHide: true },
  );
  jobs.push(new Promise((resolve) => p.on("exit", (code) => resolve(code))));
}
Promise.all(jobs).then((codes) => {
  if (codes.some((x) => x !== 0)) throw Error("Runner exited " + codes);
  const rows = jobs
    .flatMap((_, j) =>
      fs
        .readFileSync(folder + "/" + j + ".jsonl", "utf8")
        .trim()
        .split("\n")
        .map(JSON.parse),
    )
    .sort((a, b) => a.degrees - b.degrees);
  fs.writeFileSync(folder + "/all.json", JSON.stringify(rows));
  const bad = rows.filter((q) => !q.ok);
  if (
    rows.length !== 361 ||
    rows.some((r, i) => r.degrees !== i - 180) ||
    bad.length
  )
    process.exitCode = 1;
  console.log(rows.length, "runs", bad.length, "failures");
  console.log(bad.map((q) => [q.degrees, q.hits, q.reason]).slice(0, 22));
});
