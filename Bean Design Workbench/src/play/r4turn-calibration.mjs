import fs from "node:fs";
import { bench } from "./bioturret-r4/R4B/feed/rotate.mjs";
import C from "./r4/calibration.json" with { type: "json" };
import { launch } from "./r4/trajectory.mjs";
import { feed } from "./r4/hardware.mjs";
const table = C.rows.map(({ rpm, ratio }) => {
  const row = bench({
    ...C.setup,
    rpm,
    ratio,
    m: 0.178,
    motor: feed,
    layer: 1,
    deg: 0,
  });
  const k = launch(row);
  if (!k || !(row.bore > 0 && row.contactBits === 7))
    throw Error("Invalid 178 g calibration row");
  return k;
});
fs.writeFileSync(
  new URL("./r4/turn-calibration.json", import.meta.url),
  JSON.stringify(table) + "\n",
);
