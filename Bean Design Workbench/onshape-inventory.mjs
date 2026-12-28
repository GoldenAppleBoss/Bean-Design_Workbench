// Catalog discovery only. A discussion link is a lead, never proof of an
// installed mechanism, export permission or the competition configuration.
import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";

const endpoint =
  /^\/(documents|publications)\/([0-9a-f]{24})(?:\/([wvm])\/([0-9a-f]{24}))?(?:\/e\/([0-9a-f]{24}))?\/?$/i;
const links =
  /https?:\/\/(?:[a-z0-9-]+\.)+onshape\.com\/(?:documents|publications)\/[^\s<>{}"'()[\]]+/gi;
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const unique = (items) => Array.from(new Set(items)).sort(cmp);
const pointer = (s) => s.replaceAll("~", "~0").replaceAll("/", "~1");
// Exclude the complete document even when a mirror has no team association
// or specifies another Onshape host, version, workspace or element.
const excludedRobot = "2024-1746";
const excludedDocument = "a6db8b72edf0991ef6907a18";
// The local assembly export predates this library index. Keep the locator
// portable to checkouts which do not include the external engineering files.
const epsilon = {
  robot: "2024-1678",
  title: "Citrus Circuits 2024 Epsilon assembly",
  source: "Dumper-F/Library/protect/v28/citrus/README.md",
  url: "https://cad.onshape.com/documents/05760c4d8b40fba37db8fa48/w/f31b499c519e8471cced93dc/e/b53dde24ab8b46d679af9944",
  evidence:
    "Original Epsilon.step parent export matched to the assembly cited in the Citrus intake notes. The modified Onyx installation is a separate design.",
};
function* references(value) {
  if (!/onshape|%[0-9a-f]{2}/i.test(value)) return;
  // Unwrap encoded URLs without decoding an already valid configuration.
  const strings = [value];
  for (let i = 0; i < 2; i++) {
    const text = strings.at(-1);
    if (!/%(?:25|3a|2f|68)/i.test(text)) break;
    const rest = text.replace(links, " ");
    const decoded = rest.replace(/(?:%[0-9a-f]{2})+/gi, (t) => {
      try {
        return decodeURIComponent(t);
      } catch {
        return t;
      }
    });
    if (decoded === rest) break;
    strings.push(decoded);
  }
  for (const text of strings)
    for (const [raw] of text.matchAll(links)) {
      const source = raw.replace(/[,.;:!?]+$/, "").replaceAll("&amp;", "&");
      let u;
      try {
        u = new URL(source);
      } catch {
        continue;
      }
      if (
        u.port ||
        u.username ||
        u.password ||
        !u.hostname.endsWith(".onshape.com")
      )
        continue;
      const match = endpoint.exec(u.pathname.toLowerCase());
      if (!match) continue;
      const [, type, document, mode, id, element = null] = match;
      const configuration = u.searchParams.get("configuration");
      const url = new URL(
        "https://" + u.hostname + u.pathname.replace(/\/$/, ""),
      );
      // Keep configuration identifiers, remove view-only state. Preserve every
      // original locator separately so an agent can inspect its exact context.
      if (configuration !== null)
        url.searchParams.set("configuration", configuration);
      yield {
        type,
        document,
        workspace: mode === "w" ? id : null,
        version: mode === "v" ? id : null,
        microversion: mode === "m" ? id : null,
        element,
        configuration,
        url: url.href,
        source,
      };
    }
}

// An observed default tab or redirect is scoped to one discovery URL.
// Keep the original locator and its configuration, even after a redirect.
const attributionFile = "CAD-sources.json";
const attributions = JSON.parse(
  fs.readFileSync(new URL(attributionFile, import.meta.url)),
);
for (const [url, entry] of Object.entries(attributions)) {
  const [ref] = references(url);
  const alias = entry?.exportedElement;
  if (
    !ref ||
    ref.url !== url ||
    ref.document === excludedDocument ||
    entry?.robot === excludedRobot ||
    (!ref.element && alias === undefined) ||
    (alias !== undefined &&
      (ref.type !== "documents" ||
        !ref.workspace ||
        typeof alias !== "string" ||
        !/^[a-f0-9]{24}$/.test(alias) ||
        alias === ref.element)) ||
    !/^\d{4}-\d+$/.test(entry?.robot) ||
    ![entry.title, entry.evidence].every(
      (v) => typeof v === "string" && v.trim(),
    )
  )
    throw Error(
      "Expected an exact source URL, a specific element, robot, title and evidence in " +
        attributionFile +
        ": " +
        url,
    );
}

export function inventory(DB) {
  const robots = new Set(DB.robots.map((r) => r.id));
  const bySource = new Map(),
    byURL = new Map();
  const note = (map, id, robot) => {
    if (!map.has(id)) map.set(id, new Set());
    map.get(id).add(robot);
  };
  for (const r of DB.robots) {
    for (const id of r.source_ids || []) note(bySource, id, r.id);
    for (const url of r.primary || []) note(byURL, url, r.id);
  }
  const rows = new Map();
  function walk(value, path, owners = [], post = null) {
    if (typeof value === "string") {
      if (owners.length === 1 && owners[0] === excludedRobot) return;
      for (const ref of references(value)) {
        if (ref.document === excludedDocument) continue;
        const { source, url, ...identity } = ref;
        const key = url;
        if (!rows.has(key))
          rows.set(key, {
            ...identity,
            url,
            sourceUrls: [],
            origins: [],
            associations: new Map(),
            posts: new Map(),
          });
        const row = rows.get(key);
        row.sourceUrls.push(source);
        row.origins.push(path);
        for (const owner of owners)
          if (owner !== excludedRobot) note(row.associations, owner, path);
        if (post)
          row.posts.set(post.id, {
            id: post.id,
            robot: post.robot_id,
            url: post.url,
            title: post.topic_title,
            author: post.author,
            number: post.post_number,
          });
      }
    } else if (Array.isArray(value)) {
      value.forEach((item, i) => walk(item, path + "/" + i, owners, post));
    } else if (value && typeof value === "object") {
      if (robots.has(value.robot_id)) owners = [value.robot_id];
      else if (robots.has(value.robot)) owners = [value.robot];
      else if (robots.has(value.id) && path.startsWith("/robots/"))
        owners = [value.id];
      else if (path.startsWith("/sources/") && value.id)
        owners = unique([
          ...(bySource.get(value.id) || []),
          ...(byURL.get(value.url) || []),
        ]);
      if (path.startsWith("/sourcePosts/") && value.id) post = value;
      for (const [k, v] of Object.entries(value))
        walk(v, path + "/" + pointer(k), owners, post);
    }
  }
  walk(DB, "");
  if (robots.has(epsilon.robot))
    walk(epsilon.url, "file:" + epsilon.source, [epsilon.robot]);
  const docTeams = new Map();
  for (const row of rows.values())
    for (const robot of row.associations.keys())
      note(docTeams, row.document, robot);
  const out = [];
  for (const row of rows.values()) {
    const { associations, posts, sourceUrls, origins, ...ref } = row;
    const candidates = unique(associations.keys());
    const discussions = [...posts.values()].sort((a, b) => cmp(a.id, b.id));
    const flags = [];
    const supplemental = origins.includes("file:" + epsilon.source);
    const reviewed =
      supplemental ||
      origins.some((s) =>
        /^\/(technicalNotes|architectureCases|dossierReviews|packaging)\//.test(
          s,
        ),
      );
    if (supplemental) flags.push("supplemental");
    const release = discussions.some(
      (s) => s.number === 1 && /\b(?:CAD|release|released)\b/i.test(s.title),
    );
    const relatedRobots = unique(docTeams.get(ref.document) || []);
    if (!candidates.length)
      flags.push(
        relatedRobots.length ? "same-document-only" : "no-robot-association",
      );
    if (docTeams.get(ref.document)?.size > 1) flags.push("multiple-robots");
    if (discussions.some((s) => /\beverybot\b/i.test(s.title)))
      flags.push("everybot");
    if (
      discussions.some((s) =>
        /\b(?:teams?|frc)\s*\d+\s*(?:and|&|\/)\s*(?:team\s*)?\d+\b/i.test(
          s.title,
        ),
      )
    )
      flags.push("multi-team-post");
    if (discussions.some((s) => /\bbuild (?:log|blog|thread)\b/i.test(s.title)))
      flags.push("build-thread");
    if (discussions.some((s) => /\boffseason\b/i.test(s.title)))
      flags.push("offseason");
    if (discussions.some((s) => /\bblock CAD\b/i.test(s.title)))
      flags.push("block-cad");
    if (discussions.length && !discussions.some((s) => s.number === 1))
      flags.push("reply-only");
    if (ref.type === "publications") flags.push("publication");
    if (!ref.element) flags.push("document-only");
    const ambiguous = flags.some((s) =>
      ["multiple-robots", "everybot", "multi-team-post"].includes(s),
    );
    const status = ambiguous
      ? "conflict"
      : !candidates.length
        ? "unassigned"
        : reviewed
          ? "reviewed"
          : release
            ? "release"
            : "lead";
    const result = {
      robot: ambiguous ? null : (candidates[0] ?? null),
      ...ref,
      status,
      flags,
      candidates,
      relatedRobots,
      ...(supplemental ? { supplemental: { ...epsilon } } : {}),
      origins: unique(origins),
      sourceUrls: unique(sourceUrls),
      posts: discussions,
    };
    const verified = attributions[ref.url];
    if (verified && robots.has(verified.robot)) {
      // Preserve the original discovery trail, including unresolved associations.
      // Deliberately leave docTeams untouched so other tabs keep their own status.
      result.discovery = {
        robot: result.robot,
        status,
        flags,
        candidates,
        relatedRobots,
      };
      result.robot = verified.robot;
      result.status = "reviewed";
      result.flags = [
        ...flags.filter(
          (f) => f !== "no-robot-association" && f !== "same-document-only",
        ),
        "verified-attribution",
      ];
      // The source discussion can be about another season's robot. Keep those
      // associations in discovery without assigning the model to that season.
      if (candidates.some((id) => id !== verified.robot))
        result.flags.push("corrected-attribution");
      result.candidates = [verified.robot];
      result.relatedRobots = [verified.robot];
      result.supplemental = {
        ...verified,
        source: attributionFile,
        url: ref.url,
      };
      if (verified.exportedElement) {
        const target = new URL(ref.url);
        target.pathname =
          target.pathname.replace(/\/e\/[0-9a-f]{24}$/i, "") +
          "/e/" +
          verified.exportedElement;
        result.exportedElement = verified.exportedElement;
        result.exportedUrl = target.href;
        result.flags.push(
          ref.element ? "verified-redirect" : "verified-default-tab",
        );
      }
    }
    out.push(result);
  }
  return out.sort(
    (a, b) => cmp(a.robot || "~", b.robot || "~") || cmp(a.url, b.url),
  );
}

export function summary(rows, DB) {
  const uniqueIds = (rows) => new Set(rows.map((r) => r.document)).size;
  const ids = (rows) => unique(rows.flatMap((r) => r.candidates));
  const seasons = unique([
    ...(DB?.games || []).map((g) => String(g.year)),
    ...ids(rows).map((x) => x.slice(0, 4)),
  ]);
  return {
    references: rows.length,
    documents: uniqueIds(rows.filter((r) => r.type === "documents")),
    publications: uniqueIds(rows.filter((r) => r.type === "publications")),
    candidateRobots: ids(rows).length,
    rawLocators: unique(rows.flatMap((r) => r.sourceUrls)).length,
    unassignedDocuments: uniqueIds(
      rows.filter(
        (r) =>
          r.type === "documents" && r.flags.includes("no-robot-association"),
      ),
    ),
    relatedVariants: rows.filter((r) => r.flags.includes("same-document-only"))
      .length,
    byStatus: Object.fromEntries(
      ["reviewed", "release", "lead", "conflict", "unassigned"].map((k) => [
        k,
        rows.filter((x) => x.status === k).length,
      ]),
    ),
    seasons: Object.fromEntries(
      seasons.map((y) => [y, ids(rows).filter((x) => x.startsWith(y + "-"))]),
    ),
  };
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const read = (p) => fs.readFileSync(new URL(p, import.meta.url));
  const assets = JSON.parse(read("src/assets.json"));
  const DB = JSON.parse(gunzipSync(read("dist/" + assets.database)));
  const rows = inventory(DB);
  const arg = process.argv[2];
  if (arg === "--help")
    console.log(
      "node onshape-inventory.mjs [--summary | YYYY-TEAM]   Default output is the full inventory JSON.",
    );
  else
    console.log(
      JSON.stringify(
        arg === "--summary"
          ? summary(rows, DB)
          : arg
            ? rows.filter((r) => r.relatedRobots.includes(arg))
            : rows,
        null,
        2,
      ),
    );
}
