import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { library } from "./engine.mjs";
import { interviews } from "./interviews.mjs";
import { readings } from "./readings.mjs";
import { sheet } from "./officials-ui.mjs";
globalThis.document = { querySelector: () => ({}) };
let links = new Set();
let views = 0;
function verifyView(id, pose) {
  const url = rosterView(id, pose);
  const bytes = fs.readFileSync(new URL("../../dist/" + url, import.meta.url));
  const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 12);
  assert.equal(url, "play/" + pose + "/" + id + ".webp?v=" + hash, id);
  assert.equal(bytes.toString("ascii", 8, 16), "WEBPVP8X", id);
  assert.deepEqual(
    [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1],
    [1152, 720],
    id,
  );
  assert(bytes[20] & 16, "Missing transparency on " + id);
  views++;
  return url;
}
for (const [id, m] of Object.entries(library)) {
  if (m.group === "BEAN studies") continue;
  const cover = verifyView(id, "looks");
  if (m.group.includes("Filler")) continue;
  const ref = interviews[id],
    run = readings[id];
  assert(referenceStrip(id).includes(cover), id);
  assert(referenceStrip(id).includes(verifyView(id, "parked")), id);
  assert(ref?.detail && run?.acc && run.ms, id);
  if (ref.btb) links.add(ref.btb);
  for (const url of [ref.btb, ref.extra, ref.source, ref.reveal].filter(
    Boolean,
  ))
    assert.equal(new URL(url).protocol, "https:");
  sheet({
    id,
    game: m.game,
    esc: (x) => x,
    menu: () => "",
    show: (title, html) => {
      assert(
        html.includes("video verification") &&
          html.includes("Simulator test") &&
          html.includes(ref.source),
      );
      if (ref.btb) assert(html.includes(ref.btb));
      if (m.teamModel && m.game === "rebuilt")
        assert(html.includes(run.bps + " <small>BPS"));
    },
  });
}
console.log(
  views,
  "versioned Playground renders with alpha and 1152 x 720 framing",
);
assert.equal(links.size, 19);
assert(readings.poofs26.burst >= 25 && readings.poofs26.burst <= 28);
assert(readings.reblitz.burst >= 30 && readings.reblitz.burst <= 34);
assert(readings.bear26.bps >= 23 && readings.bear26.bps <= 25);
console.log(
  "27 model cards and test readings, 19 interview links and three release-rate checks passed.",
);

import { comparisons, referenceStrip, rosterView } from "./comparisons.mjs";
const local = new URL("../../dist/", import.meta.url);
let count = 0;
for (const [id, [note, refs]] of Object.entries(comparisons)) {
  assert(library[id] && interviews[id] && note);
  const play = referenceStrip(id, "../"),
    work = referenceStrip(id);
  for (const [path, label] of refs) {
    assert(fs.statSync(new URL(path, local)).size > 256);
    assert(
      play.includes('src="../' + path + '"') &&
        work.includes('src="' + path + '"') &&
        play.includes(label),
    );
    count++;
  }
}
console.log(
  count,
  "local images linked across",
  Object.keys(comparisons).length,
  "robot comparisons",
);
