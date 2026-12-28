import { stepSolids, stlSolids } from "./solids.mjs";
import { gunzipSync } from "three/addons/libs/fflate.module.js";
self.onmessage = async ({ data: { data, format, robot } }) => {
  try {
    const send = (parts) =>
      self.postMessage(
        parts,
        parts.map((p) => p.xyz.buffer),
      );
    if (format === "stl") return send(stlSolids(data));
    importScripts("occt.js");
    const response = await fetch("kernel.bin");
    let oc = await self.occtimportjs({
      wasmBinary: gunzipSync(new Uint8Array(await response.arrayBuffer())),
    });
    const load = format.startsWith("i") ? "ReadIgesFile" : "ReadStepFile";
    let result = oc[load](new Uint8Array(data), {
      linearUnit: "millimeter",
      linearDeflectionType: "bounding_box_ratio",
      linearDeflection: 0.004,
      angularDeflection: 0.56,
    });
    if (!result.success) throw Error("Could not read the CAD assembly.");
    if (robot) return send(stepSolids(result));
    self.postMessage(result.meshes);
  } catch (e) {
    self.postMessage({
      error: e.message || "Unable to convert this assembly.",
    });
  }
};
