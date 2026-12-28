import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { gunzipSync } from "node:zlib";
import { inventory, summary } from "./onshape-inventory.mjs";

const read = (p) => fs.readFileSync(new URL(p, import.meta.url));
const files = JSON.parse(read("src/assets.json"));
const DB = JSON.parse(gunzipSync(read("dist/" + files.database)));
const rows = inventory(DB),
  stats = summary(rows, DB);
const attributions = JSON.parse(read("CAD-sources.json"));
const excluded = "a6db8b72edf0991ef6907a18";
assert.deepEqual(rows, inventory(DB));
assert.equal(stats.documents, 99);
assert.equal(stats.publications, 1);
assert.equal(stats.rawLocators, 124);
// Preserve baseline counts from the original discovery data independently
// from the exact elements reviewed since that release.
const found = summary(
  rows.map((r) => ({ ...r, ...r.discovery })),
  DB,
);
assert.equal(found.candidateRobots, 47);
assert.equal(found.unassignedDocuments, 11);
assert.equal(found.relatedVariants, 11);
assert.equal(
  stats.unassignedDocuments,
  found.unassignedDocuments -
    rows.filter((r) => r.discovery?.flags.includes("no-robot-association"))
      .length,
);
assert.equal(
  stats.relatedVariants,
  found.relatedVariants -
    rows.filter((r) => r.discovery?.flags.includes("same-document-only"))
      .length,
);
assert.deepEqual(found.seasons[2018], []);
assert.ok(stats.seasons[2018].includes("2018-1678"));
const lemon = rows.find((r) => r.robot === "2018-1678");
assert.equal(lemon.status, "reviewed");
assert.equal(
  lemon.supplemental.title,
  "TCA FRC 1678 2018 - LEMON ZEST | 1678-18-A-0000",
);
assert.ok(lemon.flags.includes("corrected-attribution"));
assert.equal(lemon.discovery.robot, "2023-1678");
assert.deepEqual(lemon.discovery.candidates, ["2023-1678"]);
assert.deepEqual(lemon.relatedRobots, ["2018-1678"]);
assert.ok(lemon.posts.some((p) => p.id === "2023-1678-437632-200"));
assert.deepEqual(stats.seasons[2019], []);
assert.equal(new Set(rows.map((r) => r.url)).size, rows.length);
for (const r of rows) {
  assert.match(r.document, /^[a-f0-9]{24}$/);
  assert.ok(r.sourceUrls.length && r.origins.length);
  for (const path of r.origins) {
    if (path.startsWith("file:")) {
      assert.equal(path, "file:" + r.supplemental.source);
      assert.equal(r.url, r.supplemental.url);
      assert.equal(r.robot, r.supplemental.robot);
      continue;
    }
    const ref = path
      .split("/")
      .slice(1)
      .reduce((v, s) => v[s.replaceAll("~1", "/").replaceAll("~0", "~")], DB);
    assert.equal(typeof ref, "string");
    assert.ok(ref.includes(r.document), path);
  }
  assert.equal(
    new URL(r.url).searchParams.get("configuration"),
    r.configuration,
  );
  if (r.status === "conflict" || r.status === "unassigned")
    assert.equal(r.robot, null);
  else assert.ok(DB.robots.some((bot) => bot.id === r.robot));
}
assert.ok(
  rows.every(
    (r) => r.document !== excluded && !r.relatedRobots.includes("2024-1746"),
  ),
);
const citrus = rows.find(
  (r) => r.robot === "2024-1678" && r.status === "reviewed",
);
assert.equal(citrus.document, "05760c4d8b40fba37db8fa48");
assert.equal(citrus.element, "b53dde24ab8b46d679af9944");
assert.equal(
  citrus.supplemental.source,
  "Dumper-F/Library/protect/v28/citrus/README.md",
);
assert.ok(citrus.flags.includes("supplemental"));
assert.equal(citrus.posts.length, 0);
for (const [url, evidence] of Object.entries(attributions)) {
  const r = rows.find((row) => row.url === url);
  assert.ok(
    r?.element || r?.exportedElement,
    "No inventory element for " + url,
  );
  assert.equal(r.robot, evidence.robot);
  assert.equal(r.status, "reviewed");
  assert.ok(r.flags.includes("verified-attribution"));
  assert.ok(
    r.candidates.includes(r.robot) && r.relatedRobots.includes(r.robot),
  );
  assert.deepEqual(r.candidates, [evidence.robot]);
  assert.deepEqual(r.supplemental, {
    ...evidence,
    source: "CAD-sources.json",
    url,
  });
  if (evidence.exportedElement) {
    assert.equal(r.exportedElement, evidence.exportedElement);
    assert.ok(r.workspace && r.exportedElement !== r.element);
    assert.ok(
      r.flags.includes(
        r.element ? "verified-redirect" : "verified-default-tab",
      ),
    );
    const target = new URL(r.exportedUrl);
    assert.equal(target.origin, new URL(url).origin);
    assert.equal(
      target.pathname,
      "/documents/" +
        r.document +
        "/w/" +
        r.workspace +
        "/e/" +
        r.exportedElement,
    );
    assert.equal(target.search, new URL(url).search);
  } else {
    assert.equal(r.exportedElement, undefined);
    assert.equal(r.exportedUrl, undefined);
  }
}
for (const [robot, original, exported] of [
  ["2023-1727", null, "20d17b214b6c8394e42de979"],
  ["2025-111", "7ef5d3d77b01fa800eb213c4", "5c6733d88b92de2ba2b15f49"],
]) {
  const r = rows.find(
    (row) => row.robot === robot && row.exportedElement === exported,
  );
  assert.equal(r.element, original);
  assert.equal(r.flags.includes("document-only"), !original);
  assert.ok(r.sourceUrls.some((u) => u.startsWith(r.url)));
  assert.ok(!r.sourceUrls.includes(r.exportedUrl));
  const isolated = inventory({
    robots: [{ id: robot }],
    notes: [r.url, r.exportedUrl, r.url + "?configuration=default"],
  });
  assert.equal(isolated.length, 3);
  assert.equal(isolated.filter((s) => s.status === "reviewed").length, 1);
  assert.equal(isolated.find((s) => s.status === "reviewed").url, r.url);
}
assert.equal(
  rows.filter((r) => r.flags.includes("verified-attribution")).length,
  Object.keys(attributions).length,
);
for (const [robot, title] of [
  ["2023-1678", "1678-2023-B-0000 CAD Release"],
  ["2025-1678", "1678-2025-O-0000 CAD Release"],
  ["2026-1678", "1678-26c-0000 CAD Release"],
  ["2024-3847", "0. 2024 Ultraviolet"],
]) {
  const row = rows.find(
    (r) => r.robot === robot && r.supplemental?.title === title,
  );
  assert.equal(row?.discovery?.status, "unassigned");
  assert.deepEqual(row.discovery.candidates, []);
}
const verified = rows.find(
  (r) => r.supplemental?.title === "0. 2024 Ultraviolet",
);
const alternatives = [
  verified.url + "?configuration=default",
  verified.url.replace("/w/", "/v/"),
  verified.url.replace(verified.workspace, "f".repeat(24)),
  verified.url.replace(verified.element, "a".repeat(24)),
  verified.url.replace("cad.onshape.com", "mirror.onshape.com"),
];
const probe = inventory({
  robots: [{ id: verified.robot }, { id: "2024-12" }],
  sourcePosts: [
    {
      id: "test-post",
      robot_id: "2024-12",
      post_number: 17,
      topic_title: "Fixture",
      outbound_links: [verified.url + "?uiState=transient"],
    },
  ],
  notes: alternatives,
});
const linked = probe.find((r) => r.url === verified.url);
assert.equal(linked.robot, verified.robot);
assert.equal(linked.posts[0].id, "test-post");
assert.equal(linked.discovery.robot, "2024-12");
assert.deepEqual(linked.discovery.candidates, ["2024-12"]);
assert.deepEqual(linked.candidates, [verified.robot]);
for (const url of alternatives) {
  const sibling = probe.find((r) => r.url === url);
  assert.equal(sibling?.status, "unassigned");
  assert.equal(sibling.robot, null);
  assert.ok(!sibling.supplemental);
}
assert.deepEqual(inventory({ robots: [{ id: verified.robot }] }), []);
assert.ok(
  rows.some(
    (r) =>
      r.flags.includes("multiple-robots") && r.candidates.includes("2025-1323"),
  ),
);
assert.ok(
  rows.some(
    (r) => r.flags.includes("everybot") && r.candidates.includes("2025-118"),
  ),
);
assert.ok(
  rows.some(
    (r) =>
      r.flags.includes("multi-team-post") && r.candidates.includes("2023-111"),
  ),
);
assert.ok(
  rows.some(
    (r) => r.type === "publications" && r.candidates.includes("2023-2075"),
  ),
);
assert.ok(
  rows.some(
    (r) =>
      r.robot === "2026-2910" && r.configuration?.endsWith("=Max_Hood_Angle"),
  ),
);

// Independently verify that all in-scope IDs in the original research ZIP
// survive DB indexing, including references in non-CAD source records.
const zip = createRequire(import.meta.url)("./dist/" + files.fflate);
const index = new Set(rows.map((r) => r.document));
const archive = zip.unzipSync(read("dist/" + files.corpus), {
  filter: (f) => /\.(txt|md|jsonl|json|csv)$/.test(f.name),
});
let matches = 0;
for (const [file, bytes] of Object.entries(archive)) {
  const text = Buffer.from(bytes).toString();
  for (const hit of text.matchAll(
    /onshape\.com\/(?:documents|publications)\/([0-9a-f]{24})/gi,
  )) {
    if (hit[1].toLowerCase() === excluded) continue;
    assert.ok(index.has(hit[1]), file);
    matches++;
  }
}
assert.ok(matches > 0);
const id = "a".repeat(24),
  version = "b".repeat(24),
  element = "c".repeat(24);
const href =
  "https://example.onshape.com/documents/" +
  id +
  "/v/" +
  version +
  "/e/" +
  element +
  "?configuration=Drive%3DFast%26Offset%3D0.5";
const mirror = href.replace(id, excluded.toUpperCase());
assert.deepEqual(
  inventory({
    robots: [
      { id: "2024-1746", primary: [href] },
      { id: "2024-12", primary: [mirror] },
    ],
    notes: [
      encodeURIComponent(mirror),
      mirror.replace("/v/", "/w/"),
      mirror.replace("/documents/", "/publications/"),
    ],
  }),
  [],
);
const example = inventory({
  robots: [{ id: "2024-12", source_ids: ["source-id"] }],
  sources: [
    { id: "source-id", url: encodeURIComponent(encodeURIComponent(href)) },
  ],
  contextDocs: [
    { robot_id: "2024-12", body: "[Mechanism](" + href + "&uiState=example)" },
  ],
  notes: [
    href.replace("example.onshape.com", "example.onshape.com.invalid"),
    href.replace(id, "not-an-id"),
    href.replace("Fast", "Slow"),
    href.replace("/v/", "/m/"),
    "https://cad.onshape.com/help/Content/index.htm",
  ],
});
assert.equal(example.length, 3);
const main = example.find((r) => r.robot === "2024-12");
assert.equal(main.origins.length, 2);
assert.equal(main.configuration, "Drive=Fast&Offset=0.5");
assert.ok(
  example.some((r) => r.microversion === version && r.version === null),
);
assert.ok(
  example
    .filter((r) => !r.robot)
    .every((r) => r.flags.includes("same-document-only")),
);
console.log(
  "Verified",
  matches,
  "research references,",
  stats.documents,
  "Onshape documents and",
  stats.publications,
  "publication across",
  stats.candidateRobots,
  "candidate team-seasons. No assembly verification inferred.",
);
