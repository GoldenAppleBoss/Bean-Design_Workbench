import { inventory } from "./onshape-inventory.mjs";
import fs from "node:fs";
import vm from "node:vm";
import { createRequire } from "node:module";

// Compile from the exact same rules, IDs and backlinks as the interactive reader.
export function vault(DB, files, read) {
  const zip = createRequire(import.meta.url)("./dist/" + files.fflate);
  const code = ["matrix", "library", "precedents", "evidence"]
    .map((n) => read(n + ".js"))
    .join("\n");
  const { Library, Matrix, Evidence } = vm.runInNewContext(
    code + ";({Library,Matrix,Evidence})",
    {
      DB,
      ONSHAPE_LINKS: inventory(DB),
      BEAN_GUIDE: read("FRC_BEST_PRACTICES.md"),
      TextEncoder,
    },
  );
  const map = {},
    g = Library.write(map);
  const nameFor = (n) =>
    n.id === "home"
      ? "Start"
      : "notes/" + n.type + "-" + n.id.replace(/[^a-zA-Z0-9_-]/g, "-");
  const paths = new Map([...g.nodes].map(([id, n]) => [id, nameFor(n)]));
  const refs = (id) =>
    "[[" +
    paths.get(id) +
    "|" +
    g.nodes.get(id).title.replace(/[\[\]|\r\n]/g, " ") +
    "]]";
  const put = (path, text) => {
    if (map[path]) throw Error("Duplicate vault file " + path);
    map[path] = Buffer.from(text);
  };
  const originals = zip.unzipSync(fs.readFileSync("dist/" + files.corpus), {
    filter: (x) =>
      /^(agent\/robot_packets\/|docs\/[^/]+\.md$|team1833\/design_profile.json|agent\/design_workflow.json|workbench\/(ENGINEERING|CONCEPTS).md)/.test(
        x.name,
      ),
  });
  Object.assign(map, originals);
  for (const x of DB.contextDocs) put("context/" + x.id + ".md", x.body);
  const matrix = Matrix.manifest("reference");
  const guide =
    read("AGENT_MAP.md") +
    "\n\n## Decision matrix\n\n" +
    Matrix.principles.map((s) => "- " + s).join("\n") +
    "\n\n" +
    Matrix.gates
      .map(
        (x) =>
          "### Pass " +
          x.pass +
          " · " +
          x.title +
          "\n\n" +
          x.doThis +
          "\n\n**Library**  " +
          x.library +
          "\n\n**Decision**  " +
          x.exit,
      )
      .join("\n\n") +
    "\n\n### Selection order\n\n" +
    Matrix.order.map((s, i) => i + 1 + ". " + s).join("\n") +
    "\n\n### Decision sequence\n\n" +
    matrix.decisions
      .map(
        (d) =>
          "- Pass " +
          d.pass +
          " · " +
          refs("decision/" + d.id) +
          " · " +
          d.question,
      )
      .join("\n") +
    "\n\n### Archetypes\n\n" +
    matrix.archetypes
      .map((f) => "- " + refs("archetype/" + f.id) + " · " + f.when)
      .join("\n") +
    "\n\n### Lookup rules\n\n" +
    Matrix.rules
      .map(
        (r) =>
          "#### " +
          r.when +
          "\n\n" +
          r.why +
          " " +
          r.limit +
          "\n\n" +
          r.records
            .map((id) => "- " + g.nodes.get(id).title + " · `" + id + "`")
            .join("\n") +
          "\n\n**Test**  " +
          r.test,
      )
      .join("\n\n") +
    "\n";
  put("map/AGENT_MAP.md", guide);
  put("map/matrix.json", JSON.stringify(matrix, null, 2));
  put("research/guide.md", read("FRC_BEST_PRACTICES.md"));
  put(
    "research/catalog.jsonl",
    Evidence.records
      .map((x) => JSON.stringify([x.id, x.robot, x.title, x.version]))
      .join("\n"),
  );
  for (const [id, n] of g.nodes) {
    if (n.file && !map[n.file]) throw Error("Missing target " + n.file);
    const groups = new Map();
    for (const e of g.neighbors.get(id)) {
      const group = (e.back ? "Backlink · " : "") + e.rel;
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push("- " + refs(e.id));
    }
    const lines = ["# " + n.title, "`" + id + "`", n.detail];
    if (id === "home")
      lines.push(
        "Open [[map/AGENT_MAP|Agent map and decision matrix]] after human priority approval. These are research leads. Confirm fit, original context and limits.",
      );
    for (const f of n.facets || [])
      lines.push("**" + f.label + "**  " + f.text);
    if (n.version) lines.push("**Version**  " + n.version);
    if (n.limit) lines.push("**Limit**  " + n.limit);
    if (n.test) lines.push("**Check**  " + n.test);
    if (n.file)
      lines.push(
        "[Open packet or chapter](../" +
          n.file +
          ")" +
          (n.field ? " · " + n.field + " · `" + n.key + "`" : ""),
      );
    if (/^https?:\/\//.test(n.source))
      lines.push("[Original source](<" + n.source + ">)");
    for (const [key, rows] of groups)
      lines.push("## " + key + "\n\n" + rows.join("\n"));
    put(paths.get(id) + ".md", lines.filter(Boolean).join("\n\n") + "\n");
  }
  const set = new Set(Object.keys(map).map((s) => s.toLowerCase()));
  if (set.size !== Object.keys(map).length)
    throw Error("Case collision in vault");
  const sorted = Object.fromEntries(
    Object.keys(map)
      .sort()
      .map((k) => [k, map[k]]),
  );
  const data = zip.zipSync(sorted, { level: 4, mtime: new Date(2026, 0, 1) });
  console.log(
    "Vault",
    g.nodes.size,
    "nodes,",
    g.edges.length,
    "links,",
    data.length,
    "bytes",
  );
  return { data, guide };
}
