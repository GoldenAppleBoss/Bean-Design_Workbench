import fs from "node:fs";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("./dist/", import.meta.url));
const html = fs.readFileSync(root + "play/Onyx-27.html", "utf8");
const cut = html.lastIndexOf("</body>");
if (cut < 0) throw Error("Inspector is incomplete");
const inputs = [
  "brotli_wasm_bg.wasm",
  "onyx14.json",
  ...JSON.parse(fs.readFileSync(root + "step/onyx14.json")).map((x) => x.name),
  "Onyx-27.json",
  "Onyx-27.delta.bin",
];
const out = fs.openSync("Onyx-27.html", "wx");
try {
  fs.writeSync(out, html.slice(0, cut));
  for (const name of inputs) {
    if (!/^[a-z0-9_.-]+$/i.test(name)) throw Error("Invalid asset path");
    fs.writeSync(
      out,
      '<script type="application/octet-stream" id="native27-' +
        name +
        '">' +
        fs.readFileSync(root + "step/" + name).toString("base64") +
        "</script>\n",
    );
  }
  fs.writeSync(out, html.slice(cut));
} finally {
  fs.closeSync(out);
}
console.log("Created Onyx-27.html");
