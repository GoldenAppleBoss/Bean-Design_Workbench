#!/usr/bin/env node
// Process one authorized browser download at a time. Only intermediate STEP
// definitions are temporary. The user's source file is opened read-only.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { createGunzip } from "node:zlib";
import { ingest } from "./geometry-ingest.mjs";
import { importAssembly } from "./import-assembly.mjs";

const usage =
  'node import-release.mjs ROBOT.step ONSHAPE_URL YYYY-TEAM "Assembly Title" [--gzip-stage] [--validate]';
const splitter = fileURLToPath(new URL("split-assembly.py", import.meta.url));
const defaultRoot = fileURLToPath(new URL("dist/geometry", import.meta.url));
function check(ok, message) {
  if (!ok) throw Error(message);
}

function metadata(source, robot, name) {
  check(
    /^\d{4}-\d+$/.test(robot) && name.trim() && name.length <= 1024,
    "Expected YYYY-TEAM and a nonempty assembly title.",
  );
  const url = new URL(source);
  const match =
    /^\/(documents|publications)\/([0-9a-f]{24})(?:\/([wvm])\/([0-9a-f]{24}))?(?:\/e\/([0-9a-f]{24}))?\/?$/i.exec(
      url.pathname,
    );
  check(
    match &&
      url.protocol === "https:" &&
      url.hostname.endsWith(".onshape.com") &&
      !url.port &&
      !url.username &&
      !url.password,
    "Provide an HTTPS Onshape document or publication URL.",
  );
  const [, type, document, kind, ref, element = null] = match.map((s) =>
    s?.toLowerCase(),
  );
  check(
    robot !== "2024-1746" && document !== "a6db8b72edf0991ef6907a18",
    "This robot and document are excluded from the geometry library.",
  );
  const configuration = url.searchParams.get("configuration");
  // Discard share tokens, transient view state and fragments.
  url.hash = "";
  url.search = "";
  if (configuration !== null)
    url.searchParams.set("configuration", configuration);
  check(url.href.length <= 4096, "Onshape locator is too long.");
  const context = { w: "workspace", v: "version", m: "microversion" }[kind];
  return {
    robot,
    name: name.trim(),
    subsystem: "Source assembly",
    url: url.href,
    document,
    element,
    configuration,
    workspace: kind === "w" ? ref : null,
    version: kind === "v" ? ref : null,
    revision: context
      ? "Onshape " +
        context +
        " " +
        ref +
        (kind === "w" ? " (exact microversion unknown)" : "")
      : "Unversioned Onshape " + type.slice(0, -1),
    provenance:
      "Browser STEP download. Source attribution and assembly title supplied at import. Verify configuration and match use separately.",
  };
}

function split(file, dir, validate, gzipStage) {
  return new Promise((resolve, reject) => {
    const args = ["-B", "-u", splitter, file, dir, "--compact"];
    if (gzipStage) args.push("--gzip-stage");
    if (validate) args.push("--validate");
    const child = spawn(process.env.BEAN_PYTHON || "python", args, {
      windowsHide: true,
      stdio: ["ignore", process.stderr, "pipe"],
    });
    let tail = "";
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (s) => {
      process.stderr.write(s);
      tail = (tail + s).slice(-1600);
    });
    child.on("error", reject);
    child.on("close", (code, signal) => {
      if (code === 0) return resolve();
      const detail = tail.trim().split(/\r?\n/).at(-1);
      reject(
        Error(
          "STEP splitter stopped (" +
            (signal || code) +
            ")" +
            (detail ? " " + detail : ""),
        ),
      );
    });
  });
}

async function originalOnly(file, meta, root) {
  const [asset] = await ingest(root, file, meta);
  const hash = createHash("sha256");
  await pipeline(
    createReadStream(path.join(root, asset.path)),
    createGunzip(),
    hash,
  );
  check(
    hash.digest("hex") === asset.sha256,
    "Original STEP gzip round-trip failed.",
  );
  return [asset];
}

export async function importRelease(
  file,
  source,
  robot,
  title,
  { validate = false, gzipStage = false, root = defaultRoot } = {},
) {
  const meta = metadata(source, robot, title);
  file = path.resolve(file);
  const info = await stat(file);
  check(
    info.isFile() &&
      /\.(step|stp)$/i.test(file) &&
      info.size > 0 &&
      info.size <= 4096 * 1024 * 1024,
    "Expected a nonempty .step or .stp up to 4 GiB.",
  );
  const stage = await mkdtemp(path.join(tmpdir(), "bean-release-"));
  let issue, assets;
  try {
    try {
      await split(file, stage, validate, gzipStage);
      const index = path.join(stage, "manifest.json");
      check(
        (await stat(index)).size < 64 * 1024 * 1024,
        "Oversized staged assembly index.",
      );
      const data = JSON.parse(await readFile(index, "utf8"));
      check(data.roots.length === 1, "Multiple roots in the source STEP.");
      const definitions = data.assemblies.length
        ? data.assemblies
        : data.root_details;
      check(
        data.assemblies.length ||
          (definitions?.length === 1 &&
            definitions[0].id === data.roots[0] &&
            definitions[0].direct_placements?.length > 0),
        "No explicit assembly placements in this export.",
      );
      if (validate)
        check(
          definitions.every((a) => a.validation?.ok === true),
          "Incomplete kernel validation.",
        );
    } catch (e) {
      issue = e.message;
    }
    // If the split was incomplete, release disk space before storing the source.
    // Do not mask a digest mismatch, storage error or partial publication.
    // This invocation owns only its temporary splits. Reclaim each after the
    // final gzip has passed verification, keeping manual staging folders intact.
    const release = gzipStage
      ? async (child) => {
          check(
            path.dirname(child) === stage && child.endsWith(".step.gz"),
            "Unexpected temporary file.",
          );
          await rm(child, { force: true });
        }
      : undefined;
    if (!issue) assets = await importAssembly(file, stage, meta, root, release);
  } finally {
    await rm(stage, { recursive: true, force: true, maxRetries: 3 });
  }
  if (issue) assets = await originalOnly(file, meta, root);
  const total = (key) => assets.reduce((n, a) => n + a[key], 0);
  return {
    status: issue ? "partial" : "complete",
    issue,
    robot,
    url: meta.url,
    name: meta.name,
    source: assets[0].sha256,
    original: assets[0].id,
    assemblies: assets.length - 1,
    roundTrips: assets.length,
    kernelChecks: assets.filter((a) => a.kernel?.ok).length,
    directPlacements: !issue
      ? assets[0].assembly?.direct_placements?.length
      : undefined,
    bytes: total("bytes"),
    compressedBytes: total("compressedBytes"),
  };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const args = process.argv.slice(2);
    if (args.length === 1 && args[0] === "--help")
      console.log(
        usage +
          "\nSet BEAN_PYTHON to the Python 3 executable. --gzip-stage compresses temporary splits. --validate checks split definitions with cadquery-ocp and needs space for one uncompressed split at a time. Exit 2 means the original only was verified.",
      );
    else {
      const options = args.splice(4);
      check(
        args.length === 4 &&
          options.every((s) => s === "--validate" || s === "--gzip-stage"),
        usage,
      );
      const result = await importRelease(...args, {
        validate: options.includes("--validate"),
        gzipStage: options.includes("--gzip-stage"),
      });
      console.log(JSON.stringify(result));
      if (result.status === "partial") process.exitCode = 2;
    }
  } catch (e) {
    console.error("BEAN release import · " + e.message);
    process.exitCode = 1;
  }
}
