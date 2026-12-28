// Node 22.12+. Import an authorized STEP download into the local CAD library.
// Geometry is kept byte-for-byte. Scanning STEP declarations is a structural
// check only. Use a CAD kernel to verify shape validity, fit and dimensions.
import fs from "node:fs";
import f from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash, randomUUID } from "node:crypto";
import { createGzip, createGunzip, createInflateRaw, crc32 } from "node:zlib";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { setTimeout as wait } from "node:timers/promises";

const MiB = 1024 * 1024,
  maxPart = 4096 * MiB,
  maxRun = 32768 * MiB,
  maxIndex = 64 * MiB;
const requireOK = (ok, msg) => {
  if (!ok) throw new Error(msg);
};
const step = /\.(?:step|stp)(?:\.gz)?$/i;
const leaf = (s) => path.posix.basename(s.replaceAll("\\", "/"));
const hash = () => createHash("sha256");
const monitor = (fn) =>
  new Transform({
    transform(b, _, cb) {
      try {
        fn(b);
        cb(null, b);
      } catch (e) {
        cb(e);
      }
    },
  });
// Antivirus and cloud sync filters may briefly retain a just-closed file on
// Windows. Retry only transient access errors. Never unlink a destination.
async function retryBusy(action) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await action();
    } catch (e) {
      if (attempt >= 8 || !["EPERM", "EBUSY", "EACCES"].includes(e.code))
        throw e;
      await wait(Math.min(1000, 50 * 2 ** attempt));
    }
  }
}

// Read only the central directory. Never extract member paths to disk.
async function entries(file) {
  const { size } = await f.stat(file);
  const filename = path.basename(file);
  if (step.test(filename)) return [{ name: filename, start: 0, end: size - 1 }];
  requireOK(
    /\.zip$/i.test(file),
    "Expected STEP, STP, STEP.GZ, STP.GZ or a ZIP of STEP files.",
  );
  const handle = await f.open(file, "r");
  const read = async (pos, len) => {
    requireOK(pos >= 0 && pos + len <= size, "Invalid ZIP bounds.");
    const buffer = Buffer.alloc(len);
    const r = await handle.read(buffer, 0, len, pos);
    requireOK(r.bytesRead === len, "Truncated ZIP entry.");
    return buffer;
  };
  try {
    const n = Math.min(size, 65557),
      tail = await read(size - n, n);
    let end = tail.lastIndexOf(Buffer.from([80, 75, 5, 6]));
    while (
      end >= 0 &&
      (end + 22 > n || end + 22 + tail.readUInt16LE(end + 20) !== n)
    )
      end =
        end === 0 ? -1 : tail.lastIndexOf(Buffer.from([80, 75, 5, 6]), end - 1);
    requireOK(
      end >= 0 && tail.readUInt32LE(end + 4) === 0,
      "Invalid or split ZIP.",
    );
    const count = tail.readUInt16LE(end + 10),
      length = tail.readUInt32LE(end + 12),
      offset = tail.readUInt32LE(end + 16);
    requireOK(
      length <= 16 * MiB && count <= 20000 && offset !== 0xffffffff,
      "Oversized or ZIP64 archive. Split into smaller assembly exports.",
    );
    const index = await read(offset, length),
      files = [];
    let pos = 0,
      total = 0;
    for (let i = 0; i < count; i++) {
      const h = index.subarray(pos);
      requireOK(
        h.length >= 46 && h.readUInt32LE(0) === 0x02014b50,
        "Invalid ZIP directory.",
      );
      const flags = h.readUInt16LE(8),
        method = h.readUInt16LE(10),
        crc = h.readUInt32LE(16);
      const packed = h.readUInt32LE(20),
        raw = h.readUInt32LE(24),
        len = h.readUInt16LE(28);
      const name = h.toString("utf8", 46, 46 + len),
        head = h.readUInt32LE(42);
      pos += 46 + len + h.readUInt16LE(30) + h.readUInt16LE(32);
      requireOK(pos <= length, "Invalid ZIP name or extras.");
      if (!step.test(name) || /^(__MACOSX\/|.*\/\._)/.test(name)) continue;
      requireOK(
        !(flags & 1) &&
          [0, 8].includes(method) &&
          packed > 0 &&
          packed < 0xffffffff &&
          raw < 0xffffffff,
        "Unsupported encrypted, ZIP64 or empty member.",
      );
      requireOK(
        !name.includes("\0") && len <= 4096 && (total += raw) <= maxRun,
        "ZIP member name or total size exceeds limit.",
      );
      const local = await read(head, 30);
      requireOK(
        local.readUInt32LE(0) === 0x04034b50 &&
          local.readUInt16LE(8) === method &&
          local.readUInt16LE(26) === len &&
          (await read(head + 30, len)).equals(h.subarray(46, 46 + len)),
        "Inconsistent ZIP entry.",
      );
      const start = head + 30 + len + local.readUInt16LE(28);
      requireOK(start + packed <= offset, "ZIP member outside data bounds.");
      files.push({ name, start, end: start + packed - 1, method, raw, crc });
    }
    requireOK(files.length, "No STEP members in ZIP.");
    return files;
  } finally {
    await handle.close();
  }
}

function stepScan(collectProducts = true) {
  let bytes = 0,
    header = "",
    tail = "",
    overlap = "",
    solids = 0,
    shells = 0,
    faces = 0,
    faceted = 0;
  let openShells = 0,
    surfaceModels = 0,
    voidBreps = 0;
  const digest = hash(),
    products = new Set();
  function feed(b) {
    bytes += b.length;
    requireOK(bytes <= maxPart, "STEP exceeds 4 GiB per assembly.");
    digest.update(b);
    const chunk = b.toString("latin1");
    if (header.length < 65536) header += chunk.slice(0, 65536 - header.length);
    const text = overlap + chunk;
    // Process names with chunk overlap, count entity declarations just once.
    const decl =
      /#\s*\d+\s*=\s*(MANIFOLD_SOLID_BREP|BREP_WITH_VOIDS|FACETED_BREP|CLOSED_SHELL|OPEN_SHELL|SHELL_BASED_SURFACE_MODEL|ADVANCED_FACE|FACE_SURFACE|PRODUCT|NEXT_ASSEMBLY_USAGE_OCCURRENCE)\s*\(/gi;
    for (const match of text.matchAll(decl)) {
      const type = match[1].toUpperCase(),
        after = match.index + match[0].length;
      if (type === "PRODUCT" || type === "NEXT_ASSEMBLY_USAGE_OCCURRENCE") {
        if (!collectProducts || products.size >= 20000) continue;
        const args = /^\s*'((?:[^']|'')*)'\s*,\s*'((?:[^']|'')*)'\s*,/.exec(
          text.slice(after, after + 4096),
        );
        if (args) {
          const title = (args[2].trim() || args[1].trim())
            .replaceAll("''", "'")
            .replace(/\s*<\d+>$/, "")
            .slice(0, 256);
          if (title && title !== "0") products.add(title);
        }
      } else if (after > overlap.length) {
        if (type === "CLOSED_SHELL") shells++;
        else if (type === "OPEN_SHELL") openShells++;
        else if (type === "SHELL_BASED_SURFACE_MODEL") surfaceModels++;
        else if (type === "ADVANCED_FACE" || type === "FACE_SURFACE") faces++;
        else {
          solids++;
          if (type === "FACETED_BREP") faceted++;
          if (type === "BREP_WITH_VOIDS") voidBreps++;
        }
      }
    }
    overlap = text.slice(-8192);
    tail = text.slice(-1024);
  }
  function finish() {
    requireOK(
      /^(?:\xef\xbb\xbf)?\s*ISO-10303-21\s*;\s*HEADER\s*;/i.test(header) &&
        /FILE_SCHEMA\s*\(/i.test(header) &&
        /ENDSEC\s*;\s*DATA\s*(?:\([^;]*\))?\s*;/i.test(header) &&
        /ENDSEC\s*;\s*END-ISO-10303-21\s*;\s*$/i.test(tail),
      "Invalid or incomplete ISO 10303-21 STEP file.",
    );
    // Some vendor assemblies use only shell-based surfaces. Keep the original
    // geometry without treating an open shell, face or empty product as a solid.
    // BREP_WITH_VOIDS is a declared solid with an outer shell and internal voids.
    const surface = surfaceModels > 0 && openShells + shells > 0;
    requireOK(
      faces && (solids ? shells : surface),
      "No STEP solid or shell-based surface model with faces. Inspect the export.",
    );
    const geometryKind = solids ? (surface ? "mixed" : "solid") : "surface";
    const validation =
      geometryKind === "surface"
        ? "STEP structural scan · surface only, no declared solids"
        : geometryKind === "mixed"
          ? "STEP structural scan · mixed solids and surfaces"
          : "STEP structural scan";
    const schema =
      /FILE_SCHEMA\s*\(\s*\(\s*'([^']+)/i.exec(header)?.[1]?.slice(0, 160) ||
      null;
    return {
      sha256: digest.digest("hex"),
      bytes,
      schema,
      solids,
      shells,
      faces,
      faceted,
      geometryKind,
      openShells,
      surfaceModels,
      voidBreps,
      products: [...products],
      productLimitReached: products.size === 20000,
      validation,
    };
  }
  return { feed, finish };
}

async function editIndex(root, mutate) {
  const index = path.join(root, "manifest.json"),
    temp = index + "." + randomUUID() + ".tmp",
    lock = index + ".lock";
  let guard;
  for (let i = 0; !guard; i++) {
    try {
      guard = await f.open(lock, "wx");
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
      requireOK(
        i < 100,
        "Geometry library is locked by " +
          lock +
          ". If no import is running, delete that file and retry.",
      );
      await wait(50);
    }
  }
  try {
    let manifest = { version: 1, assets: [] };
    try {
      requireOK(
        (await f.stat(index)).size <= maxIndex,
        "Geometry manifest exceeds 64 MiB.",
      );
      manifest = JSON.parse(await f.readFile(index, "utf8"));
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    requireOK(
      manifest.version === 1 && Array.isArray(manifest.assets),
      "Unsupported geometry manifest.",
    );
    if (mutate(manifest.assets) === false) return;
    const data = JSON.stringify(manifest) + "\n";
    requireOK(
      Buffer.byteLength(data) <= maxIndex,
      "Geometry manifest exceeds 64 MiB.",
    );
    await f.writeFile(temp, data, { flag: "wx", flush: true });
    await retryBusy(() => f.rename(temp, index));
  } finally {
    await guard.close();
    await retryBusy(() => f.unlink(lock));
    await retryBusy(() => f.rm(temp, { force: true }));
  }
}

// Backfill only the new structural observations. Stored objects stay read-only.
// Each verified object can back several records with distinct provenance.
const observations = [
  "geometryKind",
  "openShells",
  "surfaceModels",
  "voidBreps",
];
async function inspectStored(root, a) {
  requireOK(
    /^[a-f0-9]{64}$/.test(a.sha256) &&
      a.path === "objects/" + a.sha256 + ".step.gz",
    "Invalid object path.",
  );
  requireOK(
    Number.isSafeInteger(a.bytes) &&
      a.bytes > 0 &&
      a.bytes <= maxPart &&
      Number.isSafeInteger(a.compressedBytes) &&
      a.compressedBytes > 0,
    "Invalid recorded size.",
  );
  const file = path.join(root, a.path),
    info = await f.lstat(file);
  requireOK(
    info.isFile() && !path.relative(file, await f.realpath(file)),
    "Object must be a regular file in the library.",
  );
  requireOK(info.size === a.compressedBytes, "Stored gzip size mismatch.");
  const scan = stepScan(false);
  let bytes = 0,
    packed = 0;
  await pipeline(
    fs.createReadStream(file, { highWaterMark: 128 * 1024 }),
    monitor((b) => {
      packed += b.length;
      requireOK(packed <= a.compressedBytes, "Stored gzip size mismatch.");
    }),
    createGunzip({ chunkSize: 128 * 1024 }),
    async (stream) => {
      for await (const chunk of stream) {
        bytes += chunk.length;
        requireOK(bytes <= a.bytes, "STEP exceeds recorded size.");
        scan.feed(chunk);
      }
    },
  );
  const result = scan.finish();
  requireOK(
    packed === a.compressedBytes &&
      result.bytes === a.bytes &&
      result.sha256 === a.sha256,
    "STEP size or SHA-256 mismatch.",
  );
  return Object.fromEntries(observations.map((k) => [k, result[k]]));
}

export async function backfill(root, { all = false, onProgress } = {}) {
  root = await f.realpath(root);
  const index = path.join(root, "manifest.json");
  requireOK(
    (await f.stat(index)).size <= maxIndex,
    "Geometry manifest exceeds 64 MiB.",
  );
  const snapshot = JSON.parse(await f.readFile(index, "utf8"));
  requireOK(
    snapshot.version === 1 && Array.isArray(snapshot.assets),
    "Unsupported geometry manifest.",
  );
  const groups = new Map(),
    ids = new Set(),
    pending = new Map();
  const report = {
    records: snapshot.assets.length,
    skipped: 0,
    verifiedObjects: 0,
    updated: 0,
    unchanged: 0,
    conflicts: [],
    errors: [],
  };
  for (const a of snapshot.assets) {
    requireOK(
      /^step-[a-f0-9]{64}$/.test(a?.id) && !ids.has(a.id),
      "Missing or duplicate STEP ID.",
    );
    ids.add(a.id);
    if (!all && observations.every((k) => a[k] != null)) {
      report.skipped++;
      continue;
    }
    const key = JSON.stringify([a.path, a.sha256, a.bytes, a.compressedBytes]);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(a);
  }
  async function publish() {
    if (!pending.size) return;
    // Scan without holding the lock. Re-read the latest catalog under lock,
    // merge only matching observations and never replace a record wholesale.
    await editIndex(root, (assets) => {
      let changed = false;
      for (const current of assets) {
        const next = pending.get(current.id);
        if (!next) continue;
        pending.delete(current.id);
        const { before, fields } = next;
        if (
          ["sha256", "bytes", "compressedBytes", "path"].some(
            (k) => before[k] !== current[k],
          )
        ) {
          report.conflicts.push(current.id);
        } else if (observations.every((k) => current[k] === fields[k]))
          report.unchanged++;
        else if (observations.some((k) => current[k] !== before[k]))
          report.conflicts.push(current.id);
        else {
          Object.assign(current, fields);
          report.updated++;
          changed = true;
        }
      }
      return changed;
    });
    report.conflicts.push(...pending.keys());
    pending.clear();
  }
  for (const entries of groups.values()) {
    try {
      const fields = await inspectStored(root, entries[0]);
      report.verifiedObjects++;
      for (const before of entries) pending.set(before.id, { before, fields });
    } catch (e) {
      report.errors.push({ ids: entries.map((a) => a.id), message: e.message });
    }
    if (onProgress)
      await onProgress(
        report.verifiedObjects + report.errors.length,
        groups.size,
      );
    if (pending.size >= 32) await publish();
  }
  await publish();
  return report;
}

// Merge deferred CAD-kernel results without recompressing the STEP library or
// losing unrelated exports. Match both the source digest and individual STEP.
export async function attachKernelChecks(root, robot, source, checks) {
  let count = 0;
  await editIndex(root, (assets) => {
    for (const asset of assets) {
      if (asset.robot !== robot || asset.assembly?.source_sha256 !== source)
        continue;
      const check = checks.get(asset.assembly.id);
      if (!check) continue;
      requireOK(
        asset.sha256 === check.sha256 && asset.bytes === check.bytes,
        "Kernel input does not match imported STEP.",
      );
      asset.kernel = check.kernel;
      count++;
    }
    requireOK(
      count > 0,
      "No matching imported geometry for these kernel checks.",
    );
  });
  return count;
}

function metadataFor(meta, entry) {
  const data = {
    ...meta,
    ...(meta.members && Object.hasOwn(meta.members, entry.name)
      ? meta.members[entry.name]
      : {}),
  };
  const basename = leaf(entry.name).replace(step, "");
  const {
    robot,
    document = null,
    url = null,
    element = null,
    revision = null,
    workspace = null,
    version = null,
    configuration = null,
    provenance = "Local STEP file",
  } = data;
  const name = data.name || basename,
    subsystem = data.subsystem || name;
  requireOK(
    typeof robot === "string" && /^\d{4}-\d+$/.test(robot),
    "Specify a season and team in robot, e.g. 2024-1678.",
  );
  requireOK(
    [
      document,
      url,
      element,
      revision,
      workspace,
      version,
      configuration,
      name,
      subsystem,
      provenance,
    ].every((v) => v == null || (typeof v === "string" && v.length <= 4096)),
    "Invalid STEP metadata.",
  );
  if (url) {
    const u = new URL(url);
    requireOK(
      u.protocol === "https:" && !u.username && !u.password,
      "Invalid source URL.",
    );
  }
  return {
    robot,
    document,
    url,
    element,
    revision,
    workspace,
    version,
    configuration,
    name,
    subsystem,
    provenance,
  };
}

export async function ingest(
  root,
  file,
  metadata,
  { assembly, kernel, expected } = {},
) {
  const dir = path.join(root, "objects");
  const members = await entries(file),
    assets = [];
  await f.mkdir(dir, { recursive: true });
  let total = 0;
  for (const entry of members) {
    const data = metadataFor(metadata, entry),
      scan = stepScan(),
      temp = path.join(dir, randomUUID() + ".tmp");
    const stages = [];
    let crc = 0,
      count = 0;
    if (entry.method === 8)
      stages.push(createInflateRaw({ chunkSize: 128 * 1024 }));
    if (entry.raw !== undefined)
      stages.push(
        monitor((b) => {
          count += b.length;
          requireOK(count <= entry.raw, "ZIP member exceeds declared size.");
          crc = crc32(b, crc);
        }),
      );
    if (/\.gz$/i.test(entry.name))
      stages.push(createGunzip({ chunkSize: 128 * 1024 }));
    const space = await f.statfs(dir);
    const budget = space.bavail * space.bsize - 32 * MiB;
    let compressedBytes = 0;
    try {
      requireOK(entry.end >= entry.start, "Empty STEP file.");
      await pipeline(
        fs.createReadStream(file, {
          start: entry.start,
          end: entry.end,
          highWaterMark: 128 * 1024,
        }),
        ...stages,
        monitor((b) => {
          total += b.length;
          requireOK(total <= maxRun, "STEP archive exceeds 32 GiB.");
          scan.feed(b);
        }),
        createGzip({ level: 6 }),
        monitor((b) => {
          compressedBytes += b.length;
          requireOK(
            compressedBytes <= budget,
            "Insufficient disk space for compressed STEP.",
          );
        }),
        fs.createWriteStream(temp, { flags: "wx", flush: true }),
      );
      if (entry.raw !== undefined)
        requireOK(
          count === entry.raw && crc === entry.crc,
          "ZIP member CRC or length mismatch.",
        );
      const scanData = scan.finish(),
        rel = "objects/" + scanData.sha256 + ".step.gz",
        dest = path.join(root, rel);
      if (expected)
        requireOK(
          scanData.sha256 === expected.sha256 &&
            scanData.bytes === expected.bytes,
          "STEP digest or length does not match assembly index.",
        );
      // Standalone exports could already be cataloged as original-only. Keep
      // that object in place after independently verifying its stored bytes.
      const prior = assembly?.direct_placements?.length
        ? await f.lstat(dest).catch((e) => {
            if (e.code !== "ENOENT") throw e;
          })
        : null;
      if (prior) {
        await inspectStored(await f.realpath(root), {
          ...scanData,
          path: rel,
          compressedBytes: prior.size,
        });
        compressedBytes = prior.size;
      } else await retryBusy(() => f.rename(temp, dest));
      const member = entry.raw === undefined ? null : entry.name;
      const id =
        "step-" +
        hash()
          .update(
            JSON.stringify([
              data.robot,
              data.document,
              data.url,
              data.element,
              data.revision,
              data.workspace,
              data.version,
              data.configuration,
              data.subsystem,
              data.name,
              member,
              scanData.sha256,
            ]),
          )
          .digest("hex");
      const asset = {
        id,
        ...data,
        ...scanData,
        path: rel,
        compressedBytes,
        member,
        assembly,
        kernel,
      };
      await editIndex(root, (assets) => {
        const i = assets.findIndex((a) => a.id === asset.id);
        if (i < 0) assets.push(asset);
        else {
          asset.assembly ??= assets[i].assembly;
          asset.kernel ??= assets[i].kernel;
          assets[i] = assembly?.direct_placements
            ? { ...assets[i], ...asset }
            : asset;
        }
      });
      assets.push(asset);
    } catch (e) {
      throw new Error(leaf(entry.name) + ": " + e.message, { cause: e });
    } finally {
      await retryBusy(() => f.rm(temp, { force: true }));
    }
  }
  return assets;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const [root, file, meta] = process.argv.slice(2);
    if (root === "--backfill") {
      requireOK(
        file && (!meta || meta === "--all") && process.argv.length <= 5,
        "Usage: node geometry-ingest.mjs --backfill ROOT [--all]",
      );
      const result = await backfill(file, {
        all: meta === "--all",
        onProgress: (done, total) => {
          if (done % 32 === 0 || done === total)
            console.error(
              "Scanned " + done + " / " + total + " stored STEP objects",
            );
        },
      });
      console.log(JSON.stringify(result));
      if (result.errors.length || result.conflicts.length) process.exitCode = 1;
    } else {
      requireOK(
        root && file && meta,
        "Usage: node geometry-ingest.mjs ROOT FILE METADATA.json or --backfill ROOT [--all]",
      );
      requireOK(
        (await f.stat(meta)).size <= 4 * MiB,
        "Metadata file exceeds 4 MiB.",
      );
      const metadata = JSON.parse(
        (await f.readFile(meta, "utf8")).replace(/^\uFEFF/, ""),
      );
      console.log(JSON.stringify(await ingest(root, file, metadata)));
    }
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
