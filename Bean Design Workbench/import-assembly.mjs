// Import a root STEP plus the assembly definitions emitted by split-assembly.py.
// The original SHA-256 scopes STEP product-definition IDs, including repeated
// placements. Uncompressed source files and staging paths are never published.
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { stat, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createGunzip } from "node:zlib";
import { pipeline } from "node:stream/promises";
import { ingest, attachKernelChecks } from "./geometry-ingest.mjs";

const defaultRoot = fileURLToPath(new URL("dist/geometry", import.meta.url));

function check(ok, message) {
  if (!ok) throw Error(message);
}
async function json(file) {
  check((await stat(file)).size < 64 * 1024 * 1024, "Oversized JSON input.");
  return JSON.parse((await readFile(file, "utf8")).replace(/^\uFEFF/, ""));
}
function kernel(v) {
  if (!v) return undefined;
  const { solids, bounds_mm, ok, geometryKind, faces } = v;
  const surface =
    geometryKind === "surface" &&
    solids === 0 &&
    Number.isSafeInteger(faces) &&
    faces > 0;
  check(
    ok === true &&
      (surface || (Number.isSafeInteger(solids) && solids > 0)) &&
      bounds_mm?.length === 6 &&
      bounds_mm.every(Number.isFinite),
    "Assembly did not pass kernel checks.",
  );
  return surface
    ? { ok, solids, bounds_mm, geometryKind, faces }
    : { ok, solids, bounds_mm };
}
function engineeringName(name) {
  return name.replace(/^\d{3,5}-\d{4}-[A-Z]-\d+\s+/, "").trim() || name;
}
export async function mergeAssemblyChecks(index, robot, root = defaultRoot) {
  const { source, assemblies, root_details = [] } = await json(index);
  const checks = new Map();
  for (const { id, bytes, sha256, validation } of [
    ...root_details,
    ...assemblies,
  ]) {
    if (!validation) continue;
    const isRoot = root_details.some((a) => a.id === id);
    checks.set(id, {
      sha256: isRoot ? source.sha256 : sha256,
      bytes: isRoot ? source.bytes : bytes,
      kernel: kernel(validation),
    });
  }
  return attachKernelChecks(root, robot, source.sha256, checks);
}
export async function importAssembly(
  file,
  stage,
  metadata,
  root = defaultRoot,
  onVerifiedChild,
) {
  const data = await json(path.join(stage, "manifest.json"));
  const { source, roots, assemblies, root_details = [] } = data;
  check(roots.length === 1, "A single source assembly root is required.");
  const [id] = roots,
    top = root_details.find((d) => d.id === id);
  if (!assemblies.length) {
    const placed = top?.direct_placements;
    check(
      Array.isArray(placed) &&
        placed.length &&
        placed.length === top.leaf_occurrences &&
        top.children?.length === 0 &&
        top.parent_ids?.length === 0 &&
        new Set(placed.map((p) => p.id)).size === placed.length &&
        placed.every(
          (p) =>
            p.parent === id &&
            Number.isSafeInteger(p.id) &&
            p.id > 0 &&
            Number.isSafeInteger(p.child) &&
            p.child > 0 &&
            p.child !== id &&
            typeof p.name === "string",
        ),
      "Expected a source assembly with explicit direct placements.",
    );
  }
  const ids = new Set([id, ...assemblies.map((a) => a.id)]);
  check(
    ids.size === assemblies.length + 1 && [...ids].every(Number.isSafeInteger),
    "Duplicate or invalid assembly IDs.",
  );
  const main = {
    ...top,
    id,
    name: metadata.name || top?.name || path.parse(file).name,
    children:
      top?.children ||
      assemblies.filter((a) => a.parent_ids.includes(id)).map((a) => a.id),
    paths: [[id]],
    parent_ids: [],
    bytes: source.bytes,
    sha256: source.sha256,
  };
  const rows = [main, ...assemblies];
  for (const a of rows) {
    if (a !== main)
      check(
        a.file === path.basename(a.file) &&
          !/[\\/:]/.test(a.file) &&
          /\.(step|stp)(?:\.gz)?$/i.test(a.file),
        "Expected a staged STEP filename.",
      );
    check(
      typeof a.name === "string" && a.name.trim(),
      "Missing assembly name.",
    );
    check(
      [...a.parent_ids, ...a.children].every((k) => ids.has(k)) &&
        a.paths.length &&
        a.paths.every(
          (p) => p[0] === id && p.at(-1) === a.id && p.every((k) => ids.has(k)),
        ),
      "Invalid assembly ancestry.",
    );
    check(
      (a.occurrences || []).every(
        (o) =>
          Number.isSafeInteger(o.id) &&
          o.child === a.id &&
          a.parent_ids.includes(o.parent) &&
          typeof o.name === "string",
      ),
      "Invalid assembly placement.",
    );
    check(
      /^[a-f0-9]{64}$/.test(a.sha256) &&
        Number.isSafeInteger(a.bytes) &&
        a.bytes > 0,
      "Missing STEP fingerprint.",
    );
    kernel(a.validation);
  }
  const out = [];
  for (const a of rows) {
    const isRoot = a === main,
      src = isRoot ? file : path.join(stage, a.file);
    const meta = isRoot
      ? metadata
      : {
          ...metadata,
          name: a.name,
          subsystem: engineeringName(a.name),
          provenance:
            (metadata.provenance || "Local STEP file") +
            " Extracted assembly from the source STEP. Element URL refers to the source assembly.",
        };
    const assembly = {
      id: a.id,
      root: isRoot,
      source_sha256: source.sha256,
      parent_ids: a.parent_ids,
      children: a.children,
      paths: a.paths,
      leaf_occurrences: a.leaf_occurrences,
      occurrences: (a.occurrences || []).map(({ id, parent, child, name }) => ({
        id,
        parent,
        child,
        name,
      })),
    };
    if (isRoot && !assemblies.length)
      assembly.direct_placements = a.direct_placements.map(
        ({ id, parent, child, name }) => ({ id, parent, child, name }),
      );
    const [asset] = await ingest(root, src, meta, {
      assembly,
      kernel: kernel(a.validation),
      expected: a,
    });
    // Reopen the delivered compressed bytes and compare to the original splitter
    // digest, independently of the hash accumulated by the compression pipeline.
    const hash = createHash("sha256");
    await pipeline(
      createReadStream(path.join(root, asset.path)),
      createGunzip(),
      hash,
    );
    check(hash.digest("hex") === a.sha256, "Round-trip error on " + a.name);
    if (!isRoot && onVerifiedChild) await onVerifiedChild(src);
    out.push(asset);
  }
  return out;
}
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const [file, stage, meta, dir] = process.argv.slice(2);
    if (file === "--checks") {
      check(
        stage && meta,
        "Usage: node import-assembly.mjs --checks VALIDATED.json YEAR-TEAM [GEOMETRY_ROOT]",
      );
      console.log(
        JSON.stringify({
          robot: meta,
          kernelChecks: await mergeAssemblyChecks(stage, meta, dir),
        }),
      );
    } else {
      check(
        file && stage && meta,
        "Usage: node import-assembly.mjs ROOT_STEP STAGING_DIRECTORY METADATA.json [GEOMETRY_ROOT]",
      );
      const assets = await importAssembly(file, stage, await json(meta), dir);
      const total = (k) => assets.reduce((sum, r) => sum + r[k], 0);
      console.log(
        JSON.stringify({
          robot: assets[0].robot,
          source: assets[0].sha256,
          assemblies: assets.length - 1,
          roundTrips: assets.length,
          kernelChecks: assets.filter((r) => r.kernel?.ok).length,
          bytes: total("bytes"),
          compressedBytes: total("compressedBytes"),
        }),
      );
    }
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
