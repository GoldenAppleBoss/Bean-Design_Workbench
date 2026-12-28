// Reproduce the qualification study from the actual browser model.
import fs from "node:fs";
const code = (n) => fs.readFileSync("src/" + n + ".js", "utf8");
const S = Function(code("heist") + code("squad") + ";return Squad")();
const cases = S.defaults.cycle.map((seconds, role) => [role, seconds]),
  results = [];
for (const [role, seconds] of cases) {
  const v = structuredClone(S.defaults);
  v.cycle[role] = seconds;
  const totals = { role, seconds },
    N = 128;
  for (const mode of ["normal", "weak", "solo"]) {
    const arr = [];
    for (const pair of mode === "solo"
      ? ["MC"]
      : ["MC", "GG", "GM", "GC", "MM", "CC"]) {
      for (const opponent of S.presets) {
        const x = S.batch(
          { ...v, partners: S.classes(pair), enemy: S.classes(opponent) },
          role,
          N,
          mode,
        );
        arr.push({ pair, opponent, rp: x.rp, win: x.win, control: x.control });
      }
    }
    const mean = (k) => arr.reduce((s, x) => s + x[k], 0) / arr.length;
    totals[mode] = {
      rp: mean("rp"),
      win: mean("win"),
      control: mean("control"),
      min: Math.min(...arr.map((x) => x.rp)),
    };
  }
  console.log(JSON.stringify(totals));
  results.push(totals);
}
if (process.argv.includes("--save"))
  fs.writeFileSync(
    "src/squad-study.json",
    JSON.stringify(results, null, 2) + "\n",
  );
