import { robot, heist } from "./models.mjs";
import { f3 } from "./dumper-f3.mjs";
import { library, lineup, Match } from "./engine.mjs";
import { readFileSync } from "node:fs";
import { Box3 } from "three";
import assert from "node:assert/strict";
const root = new URL(
  import.meta.url.includes("/Arena/")
    ? "../WB/.sites-checkout/dist/play/"
    : "../../dist/play/",
  import.meta.url,
);
globalThis.fetch = async (url) =>
  new Response(
    readFileSync(new URL(url.startsWith("/") ? ".." + url : url, root)),
  );
let bad = 0,
  n = 0;
function verify(mesh, id) {
  mesh.updateMatrixWorld(true);
  mesh.traverse((o) => {
    if (
      !o.matrixWorld.elements.every(Number.isFinite) ||
      o.geometry?.attributes.position.array.some((v) => !Number.isFinite(v))
    ) {
      if (bad < 10)
        console.log(
          "Bad",
          id,
          o.type,
          o.geometry?.attributes.position.count,
          o.position,
        );
      bad++;
    }
  });
}
for (let m of Object.values(library)) {
  let slots = lineup(m.game);
  slots[0].id = m.id;
  let match = new Match(m.game, slots),
    b = match.bots[0];
  const obj = await robot(b);
  verify(obj, m.id);
  const a = new Box3().setFromObject(obj, true);
  b.deploy = 1;
  b.roller = 1.33;
  b.rotor = 2.1;
  b.belt = 3.14159;
  if (b.hopper) {
    b.hopper.angle = 0;
    b.hopper.front = b.f3 ? f3.deploy : 0.643636;
  }
  obj.tick(b);
  verify(obj, m.id);
  const z = new Box3().setFromObject(obj, true);
  if (m.group.startsWith("BEAN"))
    console.log(
      m.id,
      ...[a.min.x, a.max.x, a.max.z, z.max.x, z.max.z].map((v) => v.toFixed(3)),
    );
  if (m.game === "heist" && !n) verify(heist(match), "heist");
  n++;
  match.dispose();
}
assert.equal(bad, 0);
console.log(n, "articulated rigs checked");
