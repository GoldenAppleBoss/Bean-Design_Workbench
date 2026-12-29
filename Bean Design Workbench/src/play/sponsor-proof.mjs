// Run from the Workbench folder. SVG proofs and the skill's JSON audit
// consume the deployed mounts, contours and vector marks at native scale.
import fs from "node:fs";
import "../crystal/stickers.js";
import "../sponsor-panels.js";
import "../sponsor-biobean.js";
import "../sponsor-lowline.js";
const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const fmt = (n) => Number(n.toFixed(4));
const num = (x, y) => fmt(x) + " " + fmt(y);
function proof(p, id) {
  const xs = p.outline.map(([x]) => x),
    zs = p.outline.map(([, z]) => z);
  const left = Math.min(...xs),
    right = Math.max(...xs),
    top = Math.max(...zs);
  const width = right - left,
    height = top - Math.min(...zs);
  const project = ([x, z]) => num(p.side < 0 ? x - left : right - x, top - z);
  const line = (points) => "M" + points.map(project).join("L") + "Z";
  const holes = p.holes
    .map(
      ([x, z, r]) =>
        "M" +
        project([x - r, z]) +
        "a" +
        num(r, r) +
        " 0 1 0 " +
        num(-p.side * 2 * r, 0) +
        "a" +
        num(r, r) +
        " 0 1 0 " +
        num(p.side * 2 * r, 0) +
        "Z",
    )
    .join("");
  const art = BeanPanels.layout(p).map((m) => {
    const d = m.paths
      .map((ring) => line(ring.map(([u, v]) => [m.x + m.w * u, m.z + m.h * v])))
      .join("");
    return (
      '  <path d="' +
      d +
      '"><title>' +
      esc(m.name) +
      " · " +
      m.tier +
      "</title></path>"
    );
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}mm" height="${height}mm" viewBox="0 0 ${width} ${height}" fill-rule="evenodd">
 <title>${id} · ${p.side < 0 ? "right" : "left"} · outside face at 1:1</title>
 <desc>White vinyl on black polycarbonate. Hide the substrate group to isolate graphics. Verify scale against the kit before cutting.</desc>
 <g id="substrate" fill="#101318"><path d="${line(p.outline) + holes}"/></g>
 <g id="graphics" fill="#fff">
${art.join("\n")}
 </g>
</svg>
`;
}
function record(p) {
  const bio = p.printPlan === "bio";
  const anchors = bio
    ? p.hardware.filter((m) => m.label === "Land")
    : p.hardware.filter((m) => m.bore && m.len > 2);
  const lookup = new Map(BeanStickers.onyx(p.side).map((m) => [m.name, m]));
  return {
    side: p.side < 0 ? "R" : "L",
    outline: p.outline,
    holes: p.holes.map(([x, z, r]) => [x, z, Math.max(7, r)]),
    substrate: p.to - p.from,
    fields: BeanPanels.spaces(p),
    mounts: anchors.map(({ c: [x, , z] }) => [x, z]),
    carrier: p.mountId || (p.side < 0 ? "s158" : "s183"),
    method: bio ? "bonded" : "bolted",
    marks: BeanPanels.layout(p).map(({ name, tier, x, z, w, h }) => {
      const src = lookup.get(name);
      return {
        name,
        tier,
        aspect: Math.abs(src.w / src.h),
        rect: [Math.min(x, x + w), z + h, Math.abs(w), -h],
      };
    }),
  };
}
const assemblies = {
  BioBean: BeanBioPanels,
  "Lowline Summit H": BeanLowlinePanels,
};
if (process.argv.includes("--json")) {
  const data = Object.entries(assemblies).map(([robot, p]) => ({
    robot,
    units: "mm",
    panels: p.map(record),
  }));
  process.stdout.write(JSON.stringify(data, null, 2) + "\n");
} else {
  for (const [robot, panels] of Object.entries(assemblies))
    for (const p of panels) {
      const id = p.printPlan === "bio" ? "biobean" : "summit";
      const path = new URL(
        "../../dist/assets/robots/" +
          id +
          "-sponsors-" +
          (p.side < 0 ? "R" : "L") +
          ".svg",
        import.meta.url,
      );
      const body = proof(p, robot);
      if (process.argv.includes("--check")) {
        if (fs.readFileSync(path, "utf8").replaceAll("\r\n", "\n") !== body)
          throw Error("Stale sponsor proof " + path);
      } else fs.writeFileSync(path, body);
    }
}
