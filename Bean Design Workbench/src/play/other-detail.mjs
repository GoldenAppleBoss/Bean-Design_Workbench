import { bioStep } from "./bio-version.mjs";
import { hardware } from "./hardware.mjs";
import { interviews } from "./interviews.mjs";

const rules = "https://wcproducts.com/pages/cadathon";
export const otherProof = {
  chopshop: [
    interviews.chopshop.reveal,
    "Reconstructed from Team 254’s CADathon render and design packet. The intake swing, telescoping reach, roller compression and vacuum seal are modeled. No physical test video was located.",
  ],
  captain: [
    rules,
    "Commander concept. The magazine, lift and gripper follow the simulated panel sizes and district insertion poses.",
  ],
  hybrid: [
    rules,
    "Gadgeteer concept. The panel stage shares its base with a twin-lane bubble conveyor. Packaging and timing are estimates.",
  ],
  mystic: [
    rules,
    "Mystic concept. A dedicated twin-lane feed follows the simulated bubble travel and shot tangent.",
  ],
  strata: [
    "https://www.youtube.com/watch?v=yemH1sbKSQ4",
    "BEAN Onyx v27 engineering preview. Transmission load ratings remain unverified. The linked reveal is a packaging reference only. Open Ring pickup to inspect tread flex and tube tension.",
  ],
  sounder: [
    "https://www.youtube.com/watch?v=yemH1sbKSQ4",
    "BEAN Sounder uses its own sloped lift, shoulder and wrist model. The linked video shows a related lift layout, not this concept.",
  ],
  biobean: [
    bioStep,
    "See the bill of materials for individual part references and estimated masses. Pickup and flywheel axes use the CAD centers. The witness marks show simulated shaft rotation.",
  ],
};

// The three fictional WCP machines use the same panelLift carried by the live
// renderer. Only the inspector adds it here. No second lift in a match.
export function otherDetail(root, b, updates, kit) {
  if (!["captain", "hybrid", "mystic"].includes(b.m.id)) return;
  const { chassis, shaft, shapes, colors, steel, panelLift } = kit;
  const { group, attach, motor, truss, belt, hub } = hardware(
    root,
    updates,
    kit,
  );
  const panels = b.m.id !== "mystic",
    bubbles = b.m.id !== "captain";
  const ink = 0x192633,
    al = 0xbecad4,
    black = 0x131a21,
    sides = [-1, 1];
  const accent = { captain: 0x127f85, hybrid: 0x8847ae, mystic: 0xe39828 }[
    b.m.id
  ];
  const X = b.hx,
    Y = b.hy,
    shell = group(root);
  shell.name = "Drive modules and bumpers";
  const rod = (parent, ...a) => shaft(parent, updates, ...a);
  attach(shell, (put, bar) => {
    put(0, 0, 0.072, 2 * X - 0.24, 2 * Y - 0.24, 0.007, ink);
    for (const s of sides) {
      put(s * (X - 0.04), 0, 0.113, 0.08, 2 * Y - 0.16, 0.127, colors[b.team]);
      put(0, s * (Y - 0.04), 0.113, 2 * X, 0.08, 0.127, colors[b.team]);
      put(s * (X - 0.095), 0, 0.116, 0.027, 2 * Y - 0.185, 0.049, steel);
      put(0, s * (Y - 0.095), 0.116, 2 * X - 0.21, 0.027, 0.049, steel);
      for (const t of sides) {
        const x = s * b.axleX,
          y = t * b.axleY;
        put(x, y, 0.102, 0.118, 0.118, 0.019, al, 0, shapes.post);
        put(x, y, 0.119, 0.098, 0.098, 0.017, ink, 0, shapes.post);
        for (const d of sides) {
          put(
            x * 0.89 + d * 0.031,
            y * 0.9,
            0.154,
            0.054,
            0.054,
            0.086,
            black,
            0,
            shapes.post,
          );
          put(
            x * 0.89 + d * 0.031,
            y * 0.9,
            0.2,
            0.05,
            0.05,
            0.005,
            accent,
            0,
            shapes.post,
          );
        }
      }
      put(-0.043, 0.232 * s, 0.097, 0.244, 0.084, 0.041, ink);
      for (let i = 0; i < 8; i++)
        put(
          -0.134 + i * 0.027,
          0.241 * s,
          0.121,
          0.016,
          0.041,
          0.012,
          i % 4 ? al : accent,
        );
      bar(
        -0.198,
        0.225 * s,
        0.116,
        -0.146,
        0.08 * s,
        0.119,
        0.007,
        s === 1 ? 0xa02e3d : black,
      );
    }
  }).userData.frame = true;
  for (const s of sides)
    for (const t of sides)
      rod(shell, s * b.axleX, t * b.axleY, 0.05, 0.05, 0.041, "wheel", black);
  if (panels) {
    const tower = group(root);
    tower.name = "Panel lift and magazine";
    attach(tower, (put, bar) => {
      for (const s of sides) {
        const y = 0.34 * s;
        put(-0.296, y, 0.762, 0.043, 0.034, 1.24, ink);
        put(-0.263, y, 0.761, 0.018, 0.029, 1.21, steel);
        truss(put, -0.298, y, 0.892, 0.27, 0.161, 0.038, 0.008, accent, 11);
        belt(bar, -0.296, y + s * 0.025, 0.214, -0.296, 1.326, 0.026);
        for (const z of [0.214, 1.326])
          hub(put, -0.296, y + s * 0.025, z, 0.027, s, al);
        motor(put, -0.296, 0.281 * s, 0.224, s);
        for (const t of sides) {
          put(0.205 * t, y, 0.345, 0.025, 0.022, 0.407, ink);
          put(0.205 * t, y, 0.555, 0.03, 0.031, 0.022, accent);
        }
        if (!bubbles)
          for (let i = 0; i < 3; i++) {
            const z = 0.236 + i * 0.092;
            put(0.01, 0.275 * s, z, 0.258, 0.091, 0.009, al);
            bar(-0.126, 0.334 * s, z, 0.149, 0.334 * s, z, 0.011, accent);
            for (const x of [-0.093, 0.092])
              hub(put, x, 0.323 * s, z + 0.013, 0.011, s, black);
          }
        for (let i = 0; i < 11; i++)
          put(
            -0.297,
            0.358 * s,
            0.34 + 0.084 * i,
            0.006,
            0.006,
            0.006,
            al,
            0,
            shapes.roller,
          );
      }
      put(-0.296, 0, 1.367, 0.044, 0.717, 0.034, accent);
    });
    if (chassis.inspect) {
      const lift = panelLift(b.team);
      lift.root.name = "Panel carriage";
      root.add(lift.root);
      updates.push((q) =>
        lift.set(
          0.76 * q.deploy,
          0,
          0.254 + 0.682 * q.deploy,
          -0.35 * Math.sin(Math.PI * q.deploy),
        ),
      );
    }
  }
  if (!bubbles) return;
  const pickup = group(root, 0.318, 0, 0.238),
    feed = group(root),
    launch = group(root);
  pickup.name = "Pivoting intake";
  feed.name = "Twin bubble channels";
  launch.name = "Bubble launcher";
  attach(pickup, (put, bar) => {
    for (const s of sides) {
      truss(put, 0, 0.302 * s, 0, 0.272, -0.001, 0.052, 0.009, accent, 5);
      belt(bar, 0, 0.314 * s, 0, 0.272, -0.001, 0.021);
      for (const x of [0, 0.272]) hub(put, x, 0.31 * s, 0, 0.024, s, al);
      motor(put, 0, 0.249 * s, 0, s);
    }
  });
  rod(pickup, 0.272, 0, -0.001, 0.048, 0.58, "pickup", 0x158073);
  updates.push(
    (q) => (pickup.rotation.y = -(1 - q.deploy) * 1.51 - (q.skid || 0) / 0.272),
  );
  attach(feed, (put, bar) => {
    for (const s of sides) {
      truss(put, -0.184, 0.251 * s, 0.21, 0.216, 0.21, 0.062, 0.012, ink, 7);
      truss(put, 0.216, 0.251 * s, 0.21, 0.321, 0.145, 0.049, 0.012, accent, 3);
      truss(put, -0.218, 0.251 * s, 0.219, -0.221, 0.426, 0.047, 0.012, al, 5);
      put(0.091, 0.222 * s, 0.36, 0.456, 0.014, 0.026, accent);
      bar(0.318, 0.222 * s, 0.368, 0.287, 0.222 * s, 0.199, 0.015, steel);
      belt(bar, -0.14, 0.266 * s, 0.226, 0.22, 0.226, 0.019);
      for (let i = 0; i < 6; i++)
        hub(put, -0.14 + 0.072 * i, 0.259 * s, 0.226, 0.018, s, ink);
    }
    put(0.063, 0, 0.287, 0.417, 0.009, 0.121, al);
  });
  for (let i = 0; i < 6; i++)
    rod(
      feed,
      -0.14 + 0.072 * i,
      0,
      0.226,
      0.031,
      0.482,
      (q) => (-q.belt * 0.036) / 0.031,
      i % 2 ? ink : accent,
    );
  rod(feed, 0.323, 0, 0.173, 0.031, 0.48, "feed", ink);
  for (const s of sides) {
    const x = -0.225 + (0.146 * s) / Math.SQRT2,
      z = 0.425 + (0.146 * s) / Math.SQRT2;
    rod(launch, x, 0, z, 0.06, 0.46, (q) => s * q.rotor, black);
    attach(launch, (put, bar) => {
      for (const y of sides) {
        truss(put, -0.22, 0.246 * y, 0.42, x, z, 0.062, 0.009, accent, 3);
        hub(put, x, 0.254 * y, z, 0.032, y, al);
        motor(put, x, 0.304 * y, z, y);
        bar(-0.332, 0.24 * y, 0.164, -0.22, 0.24 * y, 0.42, 0.019, ink);
      }
    });
  }
}
