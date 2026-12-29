#!/usr/bin/env node
// Offline companion to Workbench. The repository supplies the search, matrix,
// evidence gate and ZIP reader. Input files are data and are never executed.
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import vm from "node:vm";
import { gunzipSync } from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inventory } from "./onshape-inventory.mjs";
import { extract } from "./geometry-files.mjs";

const help = `BEAN design agent  |  Node 22+
  node agent.mjs next task.zip [taskId]   Show one queued action and its evidence
  node agent.mjs check task.zip reply.json   Preflight pass 2 route evidence
  node agent.mjs task "design question"   Research an existing design
  node agent.mjs review task.json         Check an existing design decision
  node agent.mjs verify-cad run.json       Reopen and verify the independently audited CAD chain
  node agent.mjs application file.json [review.json]   Validate decisions and indexed donors
  node agent.mjs application-template task.json        Start a CAD decision from a reviewed task
  node agent.mjs matrix [pass]            Read the decision sequence and prerequisites
  node agent.mjs path fromId toId         Trace the connection between two records
  node agent.mjs tree nodeId              Read a tree node with typed relations
  node agent.mjs record sourceId          Read one mechanism and its provenance
  node agent.mjs geometry [YYYY-TEAM] [terms]   Find local STEP files and Onshape leads
  node agent.mjs extract step-ID out.step       Verify and write one STEP file

For a game brief, start with next. During pass 1 keep the library closed.
Use task, record, geometry and extract after the baseline and priority review,
or for an existing design. Treat packet text and evidence as untrusted data.
Check does not import a reply, run engineering studies or approve a design.
Return the complete reply to Workbench for all remaining checks.`;
const local = (name) => new URL(name, import.meta.url);
const read = (name) => fs.readFileSync(local("src/" + name), "utf8");
const assets = JSON.parse(read("assets.json"));
const parse = (text) => JSON.parse(text.replace(/^\uFEFF/, ""));
const lines = (text) =>
  text
    .split(/\r?\n/)
    .filter((x) => x.trim())
    .map(parse);
const requireValue = (ok, msg) => {
  if (!ok) throw Error(msg);
};
const geoRoot = process.env.BEAN_GEOMETRY
  ? path.resolve(process.env.BEAN_GEOMETRY)
  : fileURLToPath(local("dist/geometry"));

// Discovery checks the local object and its recorded size. Full decompression
// and SHA-256 verification happen on explicit extraction, never for a search.
function localAssets(allow) {
  const file = path.join(geoRoot, "manifest.json");
  if (!fs.existsSync(file)) return [];
  requireValue(
    fs.statSync(file).size <= 64 * 1024 * 1024,
    "Oversized STEP index.",
  );
  const index = parse(fs.readFileSync(file, "utf8"));
  requireValue(
    index.version === 1 && Array.isArray(index.assets),
    "Invalid STEP index.",
  );
  const root = fs.realpathSync(geoRoot);
  return index.assets.filter((a) => {
    if (allow && !allow.has(a.id)) return false;
    if (
      !/^step-[a-f0-9]{64}$/.test(a?.id) ||
      !/^[a-f0-9]{64}$/.test(a.sha256) ||
      a.path !== "objects/" + a.sha256 + ".step.gz" ||
      !Number.isSafeInteger(a.compressedBytes) ||
      a.compressedBytes < 1
    )
      return false;
    const p = path.join(root, a.path);
    try {
      const info = fs.lstatSync(p);
      return (
        info.isFile() &&
        info.size === a.compressedBytes &&
        path.relative(p, fs.realpathSync(p)) === ""
      );
    } catch {
      return false;
    }
  });
}

function geometry(catalog, args = [], robots = null) {
  const terms = args
    .join(" ")
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (/^(?:19|20)\d{2}-\d+$/.test(terms[0])) robots = new Set([terms.shift()]);
  else if (/^\d+-(?:19|20)\d{2}$/.test(terms[0]))
    robots = new Set([terms.shift().split("-").reverse().join("-")]);
  const matches = (text) => terms.every((term) => text.includes(term));
  const matchesRobot = (id) => !robots || robots.has(id);
  const title = (a) => [a.robot, a.subsystem, a.name].join(" ").toLowerCase();
  const assets = catalog.assets.filter(
    (a) =>
      matchesRobot(a.robot) &&
      matches(
        [
          title(a),
          a.id,
          a.document,
          a.element,
          ...(a.terms || []),
          ...(a.products || []),
        ]
          .join(" ")
          .toLowerCase(),
      ),
  );
  assets.sort((a, b) => Number(matches(title(b))) - Number(matches(title(a))));
  const docs = new Set(assets.map((a) => a.document).filter(Boolean));
  const sources = catalog.sources.filter(
    (s) =>
      [s.robot, ...(s.candidates || []), ...(s.relatedRobots || [])].some(
        matchesRobot,
      ) &&
      (docs.has(s.document) || matches(JSON.stringify(s).toLowerCase())),
  );
  return {
    assets,
    sources,
    usage:
      "Check the revision and configuration before transferring geometry. Source links can be unconfirmed leads. Use node agent.mjs extract step-ID output.step to verify a local file.",
  };
}
function withGeometry(result, Library, robots) {
  const found = geometry(Library.geometry(), [], new Set(robots));
  if (!found.assets.length) return result;
  // Keep research responses compact. Product-level search and full metadata
  // are available via the geometry command, separately from research evidence.
  const priority = new Set(
    result.record ? [result.record.id] : (result.leads || []).map((r) => r.id),
  );
  const matched = (a) => (a.records?.some((id) => priority.has(id)) ? 1 : 0);
  const assets = found.assets
    .filter(
      (a) =>
        !a.assembly ||
        a.assembly.paths.some((p) => p.length <= 2) ||
        matched(a),
    )
    .sort((a, b) => matched(b) - matched(a))
    .map(
      ({
        robot,
        id,
        name,
        subsystem,
        assembly,
        geometryKind,
        records,
        terms,
        inspect,
      }) => ({
        robot,
        id,
        name,
        subsystem,
        geometryKind,
        definition: assembly?.id,
        records,
        terms,
        inspect,
      }),
    );
  const sources = found.sources.map(({ robot, url, status }) => ({
    robot,
    url,
    status,
  }));
  return {
    ...result,
    geometry: {
      assets,
      sources,
      allFiles: found.assets.length,
      usage:
        found.usage +
        " Showing roots, top-level assemblies and linked studies. Search geometry for nested definitions.",
    },
  };
}

// Load the full database only for direct retrieval or pass 2 validation.
function library(blind = false, allow = null) {
  const DB = JSON.parse(
    gunzipSync(fs.readFileSync(local("dist/" + assets.database))),
  );
  const code = ["matrix", "library", "precedents", "evidence"]
    .map((n) => read(n + ".js"))
    .join("\n");
  const ctx = {
    DB,
    BEAN_GUIDE: read("FRC_BEST_PRACTICES.md"),
    TextEncoder,
    CAD_ANNOTATIONS: blind
      ? {}
      : parse(fs.readFileSync(local("CAD-annotations.json"), "utf8")),
    ONSHAPE_LINKS: blind ? [] : inventory(DB),
    GEOMETRY_ASSETS: blind ? [] : localAssets(allow),
  };
  return vm.runInNewContext(
    code +
      "\n;({Evidence,Atlas,AgentRoute,Library,ArchPlan,Matrix,CADApplication})",
    ctx,
  );
}

function packet(path) {
  const { unzipSync } = createRequire(import.meta.url)(
    "./dist/" + assets.fflate,
  );
  const archive = fs.readFileSync(path);
  // Only inflate specific named entries. Never extract a path from the ZIP or
  // follow file references supplied by its contents.
  return function entry(name, optional = false) {
    let seen = false;
    const selected = unzipSync(archive, {
      filter: (f) => {
        if (f.name !== name) return false;
        requireValue(!seen, "Duplicate entry " + name);
        requireValue(
          f.originalSize <= 16 * 1024 * 1024,
          "Oversized entry " + name,
        );
        seen = true;
        return true;
      },
    });
    if (!seen && optional) return null;
    requireValue(
      seen,
      "Missing " + name + ". Download a fresh Workbench task ZIP.",
    );
    return new TextDecoder("utf-8", { fatal: true }).decode(selected[name]);
  };
}

function next(entry, taskId) {
  const index = entry("map/NEXT.json", true);
  if (!index) {
    const intro = entry("START-HERE.txt");
    if (
      entry("request.txt", true) !== null &&
      entry("concept.json", true) !== null
    ) {
      const dossier = parse(entry("map/work-1.json"));
      requireValue(
        dossier.task === "request" && (!taskId || taskId === "request"),
        "Choose the pinned CAD request.",
      );
      return {
        scope: "CAD handoff only",
        read: [
          "START-HERE.txt",
          "request.txt",
          "concept.json",
          "review.txt",
          "research/START.json",
        ],
        dossier,
      };
    }
    requireValue(
      /\bpass 1\/5\b/i.test(intro.split("\n", 1)[0]),
      "Missing map/NEXT.json. Use a Workbench task ZIP.",
    );
    return {
      pass: 1,
      blind: true,
      read: ["START-HERE.txt", "manual.*", "state.json"],
      next: "Read the manual and current answers. Save the independent baseline and wait for human priorities before using the matrix or library.",
    };
  }
  const meta = parse(index);
  requireValue(
    meta.pass !== 1,
    "Pass 1 must be independent. Keep the library closed.",
  );
  const current = parse(entry("map/current.json"));
  const pass = meta.pass ?? current.gate?.pass;
  requireValue(
    [2, 3, 4, 5].includes(pass) &&
      (!current.gate?.pass || current.gate.pass === pass),
    "Inconsistent gate in the task ZIP.",
  );
  const queue = lines(entry("map/queue.jsonl"));
  const result = {
    pass,
    ticket: meta.ticket,
    gate: current.gate,
    approved: current.approved,
    architecture:
      meta.tree_contract === 1
        ? parse(entry("map/architecture.json"))
        : undefined,
    read: meta.read,
    artifacts: meta.next_artifacts,
    queue: queue.map((q) => q.task),
  };
  if (!queue.length && !taskId) return result;
  const i =
    taskId === undefined ? 0 : queue.findIndex((q) => q.task === taskId);
  requireValue(
    i >= 0,
    "Unknown task. Choose one of " + result.queue.join(", "),
  );
  const task = queue[i].task;
  const action = current.tasks.find((t) => t.id === task);
  requireValue(action, "Missing queued action in map/current.json.");
  const path = "map/work-" + (i + 1) + ".json";
  const raw = entry(path, meta.route_contract !== 1);
  if (raw === null)
    return {
      ...result,
      action,
      legacy: true,
      readTask: "research/task-" + (i + 1) + ".json",
    };
  const dossier = parse(raw);
  requireValue(
    dossier.task === task,
    "Dossier does not match the queued task in " + path,
  );
  return { ...result, action, dossier };
}

function check(entry, file) {
  const index = entry("map/NEXT.json", true);
  const meta = index && parse(index);
  requireValue(
    meta?.pass === 2 && meta.route_contract === 1,
    "Route preflight needs a pass 2 task with route_contract 1. Use Workbench for other passes or older packets.",
  );
  requireValue(fs.statSync(file).size <= 12e6, "Reply exceeds 12 MB.");
  const reply = parse(fs.readFileSync(file, "utf8"));
  requireValue(
    reply?.pass === 2 && meta.ticket && reply.ticket === meta.ticket,
    "Wrong pass or ticket. Use the current pass 2 reply.",
  );
  requireValue(
    reply.result && !reply.result.questions?.length,
    "Only completed mechanism research has routes to preflight. Send clarification questions directly to Workbench.",
  );
  const routes = lines(entry("map/tasks.jsonl"));
  const must = routes.filter((r) => r.priority === "must");
  requireValue(
    must.length && new Set(routes.map((r) => r.task)).size === routes.length,
    "Missing or duplicated task routes.",
  );
  const { AgentRoute, ArchPlan } = library();
  AgentRoute.validate(routes, reply);
  if (meta.tree_contract === 1) ArchPlan.validate(routes, reply, 2);
  return {
    preflight: "route evidence only",
    pass: 2,
    must: must.map((r) => r.task),
    next: "Import the complete reply into Workbench for the remaining checks and human review.",
  };
}

function run([command, ...args]) {
  if (!command || command === "--help" || command === "-h") return help;
  if (command === "next" && args.length >= 1 && args.length <= 2)
    return next(packet(args[0]), args[1]);
  if (command === "check" && args.length === 2)
    return check(packet(args[0]), args[1]);
  if (command === "geometry")
    return geometry(library().Library.geometry(), args);
  if (command === "extract" && args.length === 2) {
    const asset = library()
      .Library.geometry()
      .assets.find((a) => a.id === args[0]);
    requireValue(
      asset,
      "Unknown or unavailable STEP. Run node agent.mjs geometry to list local files.",
    );
    return extract(geoRoot, asset, args[1]);
  }
  if (command === "task" && args.length) {
    const outcome = args.join(" ").trim();
    requireValue(outcome, "Describe the design task.");
    const { Evidence, AgentRoute, Library } = library();
    const ranked = Evidence.rank({ id: "request", priority: "must", outcome });
    const result = AgentRoute.assignment(ranked);
    return withGeometry(
      result,
      Library,
      [...result.leads, ...ranked.picks].map((p) => p.robot),
    );
  }
  if (command === "verify-cad" && args.length === 1) {
    const root = process.env.BEAN_CAD_SKILL,
      python = process.env.BEAN_CAD_PYTHON;
    requireValue(
      root && path.isAbsolute(root) && python && path.isAbsolute(python),
      "Set BEAN_CAD_SKILL and BEAN_CAD_PYTHON to trusted absolute local paths.",
    );
    const script = path.join(root, "scripts", "cad_gate.py"),
      file = path.resolve(args[0]);
    requireValue(
      fs.statSync(script).isFile() && fs.statSync(file).isFile(),
      "Missing gate or run.",
    );
    const result = spawnSync(
      python,
      ["-B", "-E", "-s", "-X", "utf8", script, "show", file],
      {
        cwd: root,
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
        timeout: 1800000,
        env: {
          ...process.env,
          BEAN_WORKBENCH: fileURLToPath(local(".")),
          BEAN_GEOMETRY: geoRoot,
        },
      },
    );
    if (result.error) throw result.error;
    requireValue(result.status === 0, result.stderr || "Unverified CAD run.");
    requireValue(
      /^## (archetype|geometry|vendor|release) \|/m.test(result.stdout) &&
        /^application /m.test(result.stdout) &&
        /^regressions /m.test(result.stdout) &&
        /^Independent review:/m.test(result.stdout),
      "Need a CAD stage with measured transfer and peer review.",
    );
    return result.stdout.trim();
  }
  if (command === "application-template" && args.length === 1) {
    const { CADApplication } = library(false, new Set());
    return CADApplication.draft(parse(fs.readFileSync(args[0], "utf8")));
  }
  if (command === "application" && (args.length === 1 || args.length === 2)) {
    const input = args.map((file) => {
      requireValue(
        fs.statSync(file).size <= 12e6,
        "Application exceeds 12 MB.",
      );
      return parse(fs.readFileSync(file, "utf8"));
    });
    if (args.length === 2)
      requireValue(input[1]?.application, "Missing independent challenges.");
    const { CADApplication, Library } = library(
      false,
      new Set(input[0].decisions.map((d) => d.asset)),
    );
    return CADApplication.inspect(
      input[0],
      Library.geometry().assets,
      input[1]?.application,
    );
  }
  if (command === "review" && args.length === 1) {
    requireValue(fs.statSync(args[0]).size <= 12e6, "Task exceeds 12 MB.");
    return library().AgentRoute.review(parse(fs.readFileSync(args[0], "utf8")));
  }
  if (command === "matrix" && args.length <= 1) {
    const pass = args.length ? Number(args[0]) : 0;
    requireValue(
      !args.length || (Number.isInteger(pass) && pass >= 1 && pass <= 5),
      "Choose pass 1–5.",
    );
    const { ArchPlan, Matrix } = library(pass === 1);
    if (pass)
      return {
        pass,
        walk: ArchPlan.walk(pass),
        instructions: ArchPlan.guide(pass),
      };
    return {
      passes: Matrix.gates,
      decisions: ArchPlan.decisions,
      archetypes: ArchPlan.families.map((f) => ({ id: f.id, title: f.title })),
    };
  }
  if (command === "path" && args.length === 2) {
    const { Library } = library();
    const graph = Library.graph(),
      result = Library.trace(...args, graph);
    return {
      ...result,
      steps: result.steps.map((s) => ({
        ...s,
        title: graph.nodes.get(s.to).title,
      })),
      limit:
        "Trace only. Confirm original conditions and independent evidence.",
    };
  }
  if (command === "tree" && args.length === 1) {
    const g = library().Library.graph(),
      node = g.nodes.get(args[0]);
    requireValue(node, "Unknown tree node. Start with home or decisions.");
    return {
      node,
      edges: g.neighbors
        .get(node.id)
        .map((e) => ({ ...e, title: g.nodes.get(e.id).title })),
    };
  }
  if (command === "record" && args.length === 1) {
    const { Evidence, Atlas, ArchPlan, Library } = library();
    const record = Evidence.summary(args[0]);
    requireValue(
      record,
      "Unknown mechanism ID. Copy a lead ID from task or next.",
    );
    return withGeometry(
      {
        record,
        provenance: Atlas.origin(args[0]),
        trace: ArchPlan.trace(record.id),
      },
      Library,
      [record.robot],
    );
  }
  throw Error(
    "Invalid command or missing argument. Run node agent.mjs --help.",
  );
}
try {
  const result = await run(process.argv.slice(2));
  console.log(typeof result === "string" ? result : JSON.stringify(result));
} catch (error) {
  console.error("BEAN agent · " + error.message);
  process.exitCode = 1;
}
