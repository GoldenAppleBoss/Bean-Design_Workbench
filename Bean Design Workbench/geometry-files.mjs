// Extract only content-addressed library objects. Supply the destination file
// explicitly so STEP product names can never choose local filesystem paths.
import { createHash, randomUUID } from "node:crypto";
import { constants, createReadStream, createWriteStream } from "node:fs";
import {
  copyFile,
  link,
  lstat,
  mkdir,
  realpath,
  statfs,
  unlink,
} from "node:fs/promises";
import path from "node:path";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createGunzip } from "node:zlib";

function check(ok, message) {
  if (!ok) throw Error(message);
}
const MiB = 1024 * 1024;
export async function extract(root, asset, output) {
  const { sha256, bytes, compressedBytes } = asset;
  check(
    /^[0-9a-f]{64}$/.test(sha256) &&
      typeof sha256 === "string" &&
      asset.path === "objects/" + sha256 + ".step.gz",
    "Invalid content-addressed geometry path.",
  );
  check(
    [bytes, compressedBytes].every((n) => Number.isSafeInteger(n) && n > 0) &&
      bytes <= 4096 * MiB,
    "Invalid STEP size.",
  );
  check(
    typeof output === "string" &&
      /\.(step|stp)$/i.test(output) &&
      !output.slice(path.parse(output).root.length).includes(":"),
    "Supply a .step or .stp output file.",
  );
  const source = path.join(await realpath(root), asset.path);
  const info = await lstat(source);
  check(
    info.isFile() && path.relative(source, await realpath(source)) === "",
    "Geometry object must be a regular file inside the library.",
  );
  check(info.size === compressedBytes, "Stored gzip size mismatch.");
  output = path.resolve(output);
  const dir = path.dirname(output);
  await mkdir(dir, { recursive: true });
  try {
    await lstat(output);
    throw Error("Output already exists. Choose a new STEP filename.");
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  const space = await statfs(dir);
  check(
    space.bavail * space.bsize >= bytes + 32 * MiB,
    "Insufficient space to extract STEP.",
  );
  const tmp = path.join(dir, ".bean-" + randomUUID() + ".tmp");
  let written = 0,
    packed = 0;
  const digest = createHash("sha256");
  const count = new Transform({
    transform(chunk, encoding, cb) {
      packed += chunk.length;
      if (packed > compressedBytes)
        return cb(Error("Stored gzip size mismatch."));
      cb(null, chunk);
    },
  });
  const verify = new Transform({
    transform(chunk, encoding, cb) {
      written += chunk.length;
      if (written > bytes) return cb(Error("STEP exceeds declared size."));
      digest.update(chunk);
      cb(null, chunk);
    },
  });
  try {
    await pipeline(
      createReadStream(source),
      count,
      createGunzip({ chunkSize: 128 * 1024 }),
      verify,
      createWriteStream(tmp, { flags: "wx", flush: true }),
    );
    check(
      packed === compressedBytes &&
        written === bytes &&
        digest.digest("hex") === sha256,
      "STEP size or SHA-256 mismatch.",
    );
    // Same-directory hard link publishes the verified file in one step. Even if
    // another writer wins a race here, the existing destination is untouched.
    try {
      await link(tmp, output);
    } catch (e) {
      // Cloud folders, sandboxed Windows and some removable drives disallow
      // hard links. Retain exclusive creation semantics on these volumes.
      if (
        ![
          "EPERM",
          "ENOTSUP",
          "EOPNOTSUPP",
          "ENOSYS",
          "EXDEV",
          "EACCES",
        ].includes(e.code)
      )
        throw e;
      const free = await statfs(dir);
      check(
        free.bavail * free.bsize >= bytes + 32 * MiB,
        "Insufficient space for safe STEP copy.",
      );
      await copyFile(tmp, output, constants.COPYFILE_EXCL);
    }
    return { output, sha256, bytes };
  } finally {
    await unlink(tmp).catch((e) => {
      if (e.code !== "ENOENT") throw e;
    });
  }
}
