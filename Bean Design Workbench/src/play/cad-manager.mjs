import bio from "../bio/joints.json" with { type: "json" };
import { center, fit, presets, channels } from "./articulate.mjs";
export function parseFile(file) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./step.js", import.meta.url));
    const done = (err, parts) => {
      clearTimeout(timer);
      worker.terminate();
      err ? reject(Error(err)) : resolve(parts);
    };
    const timer = setTimeout(
      () => done("CAD conversion timed out. Try a simplified STEP."),
      150000,
    );
    worker.onmessage = (e) => done(e.data.error, e.data);
    worker.onerror = () =>
      done("The CAD reader stopped. Try a smaller assembly.");
    file
      .arrayBuffer()
      .then((data) =>
        worker.postMessage(
          {
            data,
            format: file.name.split(".").pop().toLowerCase(),
            robot: true,
          },
          [data],
        ),
      )
      .catch((e) => done(e.message));
  });
}
const colors = [
  [0.36, 0.46, 0.54],
  [0.65, 0.71, 0.78],
  [0.13, 0.21, 0.28],
  [0.32, 0.47, 0.51],
  [0.61, 0.34, 0.23],
];
export async function importModel(files, progress, parse = parseFile) {
  if (!files.length || files.some((f) => !/[.](step|stp|stl)$/i.test(f.name)))
    throw Error("Choose STEP, STP or STL files.");
  if (files.reduce((n, f) => n + f.size, 0) > 120 * 1024 ** 2)
    throw Error("Use up to 120 MB per revision.");
  const model = {
    parts: [],
    files,
    fit: { up: "Z", turn: 0, width: 860, floor: 0 },
    joints: [],
  };
  let count = 0;
  for (const file of files) {
    progress("Reading " + file.name + "…");
    const parts = await parse(file);
    for (const [i, p] of parts.entries()) {
      count += p.xyz.length;
      if (count > 21600000 || model.parts.length >= 10000)
        throw Error(
          "Export fewer than 10,000 solids and 2.4 million triangles.",
        );
      if (!p.xyz.length || p.xyz.length % 9 || !p.xyz.every(Number.isFinite))
        throw Error("Invalid triangle data in " + file.name);
      model.parts.push({
        xyz: p.xyz,
        name:
          (p.name || file.name.replace(/\.[^.]+$/, "")).slice(0, 168) +
          (parts.length > 1 ? " · " + (i + 1) : ""),
        color: p.color || colors[model.parts.length % 5],
        joint: 0,
      });
    }
  }
  if (!count) throw Error("No visible solids were found.");
  const mat = fit(model);
  // Only apply measured transforms to the exact matching STEP. Generic
  // imports always keep editable estimates based on their own part labels.
  if (
    model.parts.length === bio.parts.length &&
    files.length === 1 &&
    files[0].arrayBuffer
  ) {
    const hash = Array.from(
      new Uint8Array(
        await crypto.subtle.digest("SHA-256", await files[0].arrayBuffer()),
      ),
      (v) => v.toString(16).padStart(2, "0"),
    ).join("");
    if (hash === bio.sha256) {
      model.traced = true;
      const map = { "": 0 };
      for (const [name, rows] of Object.entries(bio.transforms)) {
        map[name] = model.joints.push({
          name,
          rows,
          type: "path",
          channel: name === "Mouth" ? "intake" : "climb",
          parent: 0,
          pivot: [0, 0, 0],
          axis: "Y",
          amount: 1,
        });
      }
      map.Pitch = model.joints.push({
        name: "Rear launcher",
        type: "hinge",
        channel: "shooter",
        parent: 0,
        pivot: [-23.742, 0, 373.842],
        axis: "Y",
        amount: 33,
      });
      model.parts.forEach((p, i) => {
        const [name, joint, color] = bio.parts[i];
        p.name = name;
        p.joint = map[joint];
        p.color = [1, 3, 5].map((k) =>
          Math.pow(parseInt(color.slice(k, k + 2), 16) / 255, 2.2),
        );
      });
      return model;
    }
  }
  const matches = {};
  model.parts.forEach((p, i) => {
    const name = p.name;
    const k = /flywheel|shooter.?wheel|shooter.?roller/i.test(name)
      ? "wheel"
      : /intake.?roller|pickup.?roller/i.test(name)
        ? "roller"
        : /slap.?down|intake|pick.?up/i.test(name)
          ? "intake"
          : /carriage|elevator.?stage/i.test(name)
            ? "elevator"
            : /shooter|pitch.?arm|hood.?plate/i.test(name)
              ? "shooter"
              : /wrist/i.test(name)
                ? "wrist"
                : /climb.?arm|hook/i.test(name)
                  ? "climb"
                  : null;
    if (k) (matches[k] ??= []).push(i);
  });
  for (const k of [
    "intake",
    "elevator",
    "shooter",
    "wrist",
    "climb",
    "roller",
    "wheel",
  ]) {
    const ids = matches[k];
    if (!ids || ids.length === model.parts.length) continue;
    const [type, axis, amount] = presets[k];
    const parent =
      model.joints.findIndex(
        (j) =>
          j.channel ===
          { wheel: "shooter", roller: "intake", wrist: "elevator" }[k],
      ) + 1;
    model.joints.push({
      name: channels[k],
      channel: k,
      type,
      axis,
      amount,
      parent,
      pivot: center(
        model,
        ids.some((i) => /pivot|hinge|fulcrum/i.test(model.parts[i].name))
          ? ids.filter((i) => /pivot|hinge|fulcrum/i.test(model.parts[i].name))
          : ids,
        mat,
      ),
    });
    for (const i of ids) model.parts[i].joint = model.joints.length;
  }
  return model;
}
