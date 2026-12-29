import floor from "./floor-delta.json" with { type: "json" };
import coverage from "./coverage-delta.json" with { type: "json" };
import slim from "./slim-delta.json" with { type: "json" };
import pinch from "./pinch-delta.json" with { type: "json" };
import relay from "./relay-delta.json" with { type: "json" };
import four from "./four-delta.json" with { type: "json" };
import triangle from "./triangle-delta.json" with { type: "json" };
import rollers from "./rollers-delta.json" with { type: "json" };
import side from "./side-delta.json" with { type: "json" };
import delta from "./continuous-delta.json" with { type: "json" };

const recovery = new Map([
  ["biobean6.7", floor],
  ["biobean6.6", coverage],
  ["biobean6.5", slim],
  ["biobean6.4", pinch],
  ["biobean6.3", relay],
  ["biobean6.2", four],
  ["biobean6.1", triangle],
  ["biobean6", rollers],
  ["biobean5.9", side],
  ["biobean5.8", delta],
]);
// These releases retain the v5.6 slots, including empty slots for retired parts.
function verifyIntake(model, file) {
  const check =
    file === "biobean6.7"
      ? [floor.source, 2198, 1831, 361]
      : file === "biobean6.6"
        ? [coverage.source, 2170, 1819, 361]
        : file === "biobean6.5"
          ? [slim.source, 2168, 1817, 359]
          : null;
  if (!check) return;
  const [source, solids, parts, slots] = check;
  if (
    model.source !== source ||
    model.solids !== solids ||
    model.parts.length !== parts ||
    model.mesh.length !== slots ||
    model.parts.some(
      ([id, , , index]) => !model.mesh[index] || !model.review[id],
    )
  )
    throw Error("Unexpected BioBean v" + file.slice(7) + " model");
}

// v5.8 retains every v5.6 part and appends the continuous drum assembly.
// Parse a private copy so loading the archive still shows the original model.
export async function loadBio(file, bin) {
  async function read(id) {
    const model = JSON.parse(new TextDecoder().decode(await bin(id)));
    if (!model.parts?.length || !model.mesh?.length)
      throw Error("Incomplete model " + id);
    return model;
  }
  try {
    const model = await read(file);
    verifyIntake(model, file);
    if (
      file === "biobean5.8" &&
      (model.source !== delta.source ||
        model.parts.length !== 1890 ||
        model.mesh.length !== 340)
    )
      throw Error("Unexpected BioBean v5.8 model");
    if (
      file === "biobean6.4" &&
      (model.source !== pinch.source ||
        model.parts.length !== 1848 ||
        model.mesh.length !== 364)
    )
      throw Error("Unexpected BioBean v6.4 model");
    if (
      file === "biobean6.3" &&
      (model.source !== relay.source ||
        model.parts.length !== 1833 ||
        model.mesh.length !== 349)
    )
      throw Error("Unexpected BioBean v6.3 model");
    if (
      file === "biobean6.2" &&
      (model.source !== four.source ||
        model.parts.length !== 1851 ||
        model.mesh.length !== 349)
    )
      throw Error("Unexpected BioBean v6.2 model");
    if (
      file === "biobean6.1" &&
      (model.source !== triangle.source ||
        model.parts.length !== 1840 ||
        model.mesh.length !== 337)
    )
      throw Error("Unexpected BioBean v6.1 model");
    if (
      file === "biobean6" &&
      (model.source !== rollers.source ||
        model.parts.length !== 1915 ||
        model.mesh.length !== 413)
    )
      throw Error("Unexpected BioBean v6 model");
    if (
      file === "biobean5.9" &&
      (model.source !== side.source ||
        model.parts.length !== 1892 ||
        model.mesh.length !== 343)
    )
      throw Error("Unexpected BioBean v5.9 model");
    return model;
  } catch (primary) {
    const revision = recovery.get(file);
    if (!revision) throw primary;
    try {
      const model = await read("biobean5.6");
      if (
        model.source !== revision.base ||
        model.parts.length !== 1876 ||
        model.mesh.length !== 326
      )
        throw Error("Unexpected BioBean v5.6 base");
      if (revision !== delta) {
        const retired = new Set(revision.remove || ["4105"]);
        model.parts = model.parts
          .filter((p) => !retired.has(p[0]))
          .map((p) => revision.changed.find((q) => q[0] === p[0]) || p);
        for (const id of retired) delete model.review[id];
        for (const k of revision.empty || []) {
          model.mesh[k] = null;
          delete model.play[k];
        }
        for (const [k, mesh] of Object.entries(revision.plates)) {
          model.mesh[k] = mesh;
          delete model.play[k];
        }
      }
      model.parts.push(...revision.parts);
      model.mesh.push(...revision.mesh);
      if (revision.axes) Object.assign(model.axes, revision.axes);
      else model.axes.Drum = revision.axis;
      Object.assign(model.review, revision.review);
      model.solids = revision.solids;
      model.source = revision.source;
      verifyIntake(model, file);
      return model;
    } catch (secondary) {
      throw Error(
        "BioBean v" +
          file.slice(7) +
          " download failed (" +
          String(primary) +
          "). Recovery failed (" +
          String(secondary) +
          "). Refresh to retry.",
      );
    }
  }
}
