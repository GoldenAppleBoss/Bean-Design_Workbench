const fs = require("node:fs");
function layout(name, rows) {
  return "export const " + name + " = " + JSON.stringify(rows) + "\n";
}
let reef = require("./reef-layout.json"),
  fuel = require("./rebuilt-layout.json");
let r = reef
  .filter(
    ([id, x, y, z]) =>
      /algae|coral/i.test(id) && z < 1.4 && (z < 0.3 || /algae/i.test(id)),
  )
  .map(([id, x, y, z]) => [x, y, z, /algae/i.test(id) ? "algae" : "coral"]);
let f = fuel
  .filter(([id, x]) => id.includes("Fuel") && Math.abs(x) < 8.26)
  .map(([id, x, y]) => [x, y]);
fs.writeFileSync(
  "layout.mjs",
  "// Starting game-piece centres extracted from the CAD, in metres.\n" +
    layout("reefStart", r) +
    layout("fuelStart", f),
);
console.log(r.length, f.length, r.slice(0, 3));
