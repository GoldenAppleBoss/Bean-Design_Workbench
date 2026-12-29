import * as T from "three";

// Review-only motion. The CAD file carries the service path and the exact
// occurrence IDs, so archived assemblies never inherit a newer trajectory.
// Each track starts with seconds and uses absolute offsets from the installed
// pose. CAD lengths are millimetres and pivot rotations are in degrees.
export function serviceSample(frames, t) {
  let i = 0;
  while (i + 1 < frames.length && t >= frames[i + 1][0]) i++;
  const a = frames[i],
    b = frames[i + 1];
  if (!b || t <= a[0]) return a.slice(1);
  const f = (t - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((v, j) => v + (b[j + 1] - v) * f);
}

// This removable shop tool is outside the robot BOM. Its mesh exists
// only during the corresponding review interval, never during a match.
function servicePin(pin) {
  const tool = new T.Group();
  tool.name = "Launcher service pin";
  tool.position.fromArray(pin.center).multiplyScalar(0.001);
  const direction = new T.Vector3();
  direction[pin.axis] = 1;
  tool.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direction);
  function add(shape, y, color, z = 0) {
    const mesh = new T.Mesh(shape, new T.MeshStandardMaterial({ color }));
    mesh.position.set(0, 0.001 * y, 0.001 * z);
    mesh.userData.serviceTool = true;
    mesh.geometry.computeBoundingBox();
    tool.add(mesh);
  }
  for (const segment of pin.segments) {
    const [from, to, r] = segment;
    add(
      new T.CylinderGeometry(
        0.001 * r,
        0.001 * r,
        0.001 * Math.abs(to - from),
        64,
      ),
      (from + to) / 2,
      segment === pin.segments.at(-1) ? 0xff881e : 0xb9bec6,
    );
  }
  // Painted reference stripe on the outward face of the orange handwheel.
  const [from, to, r] = pin.segments.at(-1);
  add(
    new T.PlaneGeometry(0.002, r * 0.0008).rotateX(Math.PI / 2),
    Math.min(from, to) - 0.05,
    0x24272a,
    r * 0.45,
  );
  return tool;
}

export function serviceFrames(service, root, frame) {
  const parents = new Map();
  for (const group of service.groups) {
    const pivot = (group.pivot || [0, 0, 0]).map((x) => x * 0.001);
    const tool = group.pin ? servicePin(group.pin) : null;
    const layer = frame(group.name, root, pivot, (node, b) => {
      const t = b.serviceTime || 0;
      const [x, y, z, deg = 0] = serviceSample(group.frames, t);
      if (group.scaleZ) node.scale.z = serviceSample(group.scaleZ, t)[0];
      if (tool) {
        const visible = t >= group.show[0] && t < group.show[1];
        if (visible && !tool.parent) layer.add(tool);
        if (!visible && tool.parent) layer.remove(tool);
      }
      node.position.set(
        pivot[0] + 0.001 * x,
        pivot[1] + 0.001 * y,
        pivot[2] + 0.001 * z,
      );
      if (group.axis) node.rotation[group.axis] = (deg * Math.PI) / 180;
    });
    for (const id of group.ids) parents.set(String(id), layer);
  }
  return parents;
}

export function batteryReview(b, reset) {
  const service = b.bioService;
  const pack = service.groups.find((g) => g.battery) || service.groups[0];
  const times = service.groups.flatMap((g) =>
    [...g.frames, ...(g.scaleZ || [])].map((f) => f[0]),
  );
  return {
    id: "battery",
    title: "Battery swap",
    view: service.view || [-1, 0.47, 0.2],
    steps: service.steps.map(([title, duration, note]) => ({
      title,
      duration,
      note,
    })),
    times: [
      ...new Set([...times, ...(service.mechanisms || []).map((f) => f[0])]),
    ],
    readout(t) {
      const [x, , z, angle = 0] = serviceSample(pack.frames, t);
      return [
        ["Rearward", Math.round(-x) + " mm"],
        ["Lift", Math.round(z) + " mm"],
        ["Tilt", Math.round(angle) + "°"],
      ];
    },
    sample(t) {
      reset(b);
      b.serviceTime = t;
      if (service.mechanisms)
        [b.mouth, b.deploy, b.leg] = serviceSample(service.mechanisms, t);
      return [];
    },
  };
}
