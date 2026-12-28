// Every robot has its own complete definition and is drawn by its own builder.
import assert from "node:assert/strict";
import { library, missing, robots } from "./robots/index.mjs";
import { dimensions } from "./physics.mjs";
for (const [id, r] of Object.entries(robots)) {
  const { game } = library[id];
  assert.deepEqual(missing(id, game, r), []);
  assert.equal(r.drive.length, 8, id);
  const d = dimensions(library[id]);
  for (const k in d) assert(Number.isFinite(d[k]), id + " " + k);
}
// The Downpour bug: a hopper without its own net ran on Dumper's.
const { net, ...downpour } = robots.downpour;
assert.deepEqual(missing("downpour", "rebuilt", downpour), ["net"]);
assert.deepEqual(missing("ghost", "heist", undefined).includes("drive"), true);
// An uploaded copy keeps the values of the robot it is based on.
assert.deepEqual(
  dimensions({ ...library.kit25, id: "local0", mechanism: "kit25" }),
  dimensions(library.kit25),
);
console.log(Object.keys(robots).length + " robot definitions are complete");
