// Robot-specific fittings in local assembly frames. Moving parts stay on the
// joint that carries them. No overlay textures, external fonts or network calls.
const steel = 0xbecbd1,
  black = 0x191d21,
  blue = 0x1963be,
  white = 0xeff2f0;
const two = [-1, 1],
  pi = Math.PI;
export function reefDetails(
  t,
  root,
  rail,
  carriage,
  wrist,
  updates,
  kit,
  tools,
) {
  const { id, assembly: a } = t;
  if (!a) return;
  const { attach, hub, truss, belt, motor, stars } = tools,
    { shapes, shaft } = kit;
  const rod = (p, ...args) => shaft(p, updates, ...args);
  if (id === "op25") {
    attach(root, (put, bar) => {
      for (const s of two) {
        for (let i = 0; i < 4; i++)
          put(
            0.247 - i * 0.055,
            s * (0.112 - 0.011 * i),
            0.234 + 0.025 * i,
            0.053,
            0.021,
            0.025,
            steel,
          );
        const y = s * 0.318;
        truss(put, -0.307, y, 0.201, -0.058, 0.672, 0.099, 0.013, steel, 8);
        put(-0.143, y, 0.372, 0.306, 0.006, 0.17, white);
        bar(
          -0.06,
          y + s * 0.006,
          0.449,
          -0.157,
          y + s * 0.006,
          0.376,
          0.017,
          blue,
        );
        bar(
          -0.157,
          y + s * 0.006,
          0.376,
          -0.102,
          y + s * 0.006,
          0.376,
          0.017,
          blue,
        );
        bar(
          -0.102,
          y + s * 0.006,
          0.376,
          -0.2,
          y + s * 0.006,
          0.301,
          0.017,
          blue,
        );
        motor(put, 0.194, s * 0.167, 0.224, s);
      }
    });
    for (const s of two)
      stars(wrist, 0.105, s * 0.096, -0.031, 0.047, 0.069, 3, blue, "z");
  } else if (id === "spectre") {
    attach(rail, (put, bar) => {
      for (const k of two) {
        for (let i = 0; i < 3; i++)
          motor(put, -0.053 + i * 0.062, k * 0.163, 0.068, k);
        put(0, k * 0.126, 0.315, 0.01, 0.009, 0.532, 0x4dff96);
        belt(bar, -0.03, k * 0.118, 0.028, -0.03, 0.663, 0.016, 0xe6d7a4);
      }
    });
    for (const s of two)
      stars(wrist, 0.057, s * 0.108, 0, 0.042, 0.173, 4, blue, "z");
  } else if (id === "aurelia") {
    attach(carriage, (put, bar) => {
      for (const k of two) {
        motor(put, -0.139, 0.061 * k, 0.041, k);
        hub(put, -0.018, 0.156 * k, 0.01, 0.052, k, steel);
        belt(bar, -0.139, 0.148 * k, 0.041, -0.018, 0.01, 0.029);
      }
    });
    rod(root, 0.308, 0, 0.274, 0.038, 0.545, "feed", blue);
    for (const s of two)
      stars(root, 0.24, 0.22 * s, 0.275, 0.061, 0.106, 3, 0x32c284, "z");
  } else if (id === "firefly") {
    // Counterweights and four crossing belt runs at the base.
    for (const k of two) {
      const weight = attach(rail, (put) =>
        put(-0.05, k * 0.13, 0.569, 0.043, 0.032, 0.17, steel),
      );
      updates.push(
        (q) => (weight.position.z = -0.32 * ((q.elevator ?? 0.49) - 0.49)),
      );
      attach(root, (put, bar) => {
        for (const l of two)
          bar(
            0.337,
            k * 0.194,
            0.242 + l * 0.024,
            0.076,
            k * 0.048,
            0.313 - l * 0.024,
            0.022,
            black,
          );
        truss(
          put,
          0.288,
          k * 0.268,
          0.22,
          0.025,
          0.386,
          0.094,
          0.008,
          white,
          5,
        );
        hub(put, 0.041, k * 0.273, 0.365, 0.041, k, 0xedab2b);
      });
      rod(
        wrist,
        0.048,
        0.117 * k,
        -0.086,
        0.047,
        0.035,
        "gripBottom",
        0xdaac54,
      );
    }
  } else if (id === "bread25") {
    for (const k of two) {
      stars(
        root,
        k > 0 ? 0.251 : 0.208,
        0.157 * k,
        0.327,
        0.065,
        0.14,
        3,
        0xf4923d,
        "z",
      );
      attach(rail, (put) =>
        hub(put, -0.041, 0.242 * k, 0.614, 0.051, k, steel),
      );
      const spring = attach(rail, (put) =>
        put(-0.042, k * 0.244, 0.5, 0.002, 0.026, 1, steel),
      );
      updates.push((q) => {
        const z = (q.elevator ?? 0.49) - 0.181;
        spring.position.z = Math.min(0.614, z);
        spring.scale.z = Math.max(0.01, Math.abs(0.614 - z));
      });
    }
  } else if (id === "undertow") {
    attach(root, (put, bar) => {
      for (const k of two) {
        const y = k * 0.287;
        truss(put, -0.295, y, 0.916, 0.003, 0.561, 0.051, 0.01, steel, 9);
        for (let j = 0; j < 6; j++) {
          const u = j / 6;
          bar(
            -0.295 + 0.298 * u,
            y * (1 - 0.66 * u),
            0.916 - 0.355 * u,
            -0.266 + 0.298 * u,
            y * (1 - 0.66 * u),
            0.942 - 0.355 * u,
            0.033,
            steel,
          );
        }
      }
      put(-0.294, 0, 0.928, 0.023, 0.594, 0.018, black);
    });
  } else if (id === "daisy25") {
    rod(root, -0.244, 0, 0.251, 0.046, 0.23, "feed", 0xc1c6ce);
    for (let i = 0; i < 16; i++) {
      const link = attach(root, (put) =>
        put(0, 0.255, 0, 0.029, 0.023, 0.036, i % 2 ? black : 0x45494a),
      );
      updates.push((q) => {
        const h = (q.elevator ?? 0.49) - 0.2,
          arc = (i * pi) / 15;
        link.position.set(
          -0.14 - 0.073 * Math.sin(arc),
          0,
          0.2 + h * (1 - Math.cos(arc)) * 0.5,
        );
        link.rotation.y = arc - pi * 0.5;
      });
    }
  } else if (id === "vortex25") {
    for (const s of two) {
      stars(root, 0.21, s * 0.128, 0.287, 0.064, 0.14, 3, 0x92d53f, "z");
      attach(root, (put, bar) =>
        bar(-0.312, 0.31 * s, 0.166, -0.177, 0.234 * s, 0.53, 0.028, 0xec7826),
      );
    }
    attach(wrist, (put, bar) => {
      for (let i = 0; i < 8; i++) {
        const a = (i * pi) / 7;
        put(
          0.041,
          0.094 * Math.cos(a),
          -0.094 * Math.sin(a),
          0.15,
          0.039,
          0.009,
          steel,
          [a, 0, 0],
        );
      }
    });
  }
}
export function fuelDetails(
  t,
  root,
  body,
  front,
  side,
  deck,
  hood,
  updates,
  kit,
  tools,
) {
  const { id, assembly: a } = t,
    { attach, truss, hub, group, stars } = tools,
    { shaft, shapes } = kit;
  const rod = (p, ...args) => shaft(p, updates, ...args);
  if (id === "windup26") {
    for (let j = 0; j < 3; j++)
      stars(
        body,
        -0.104 + 0.205 * j,
        0,
        0.185 + 0.021 * j,
        0.035,
        0.57,
        9,
        a.accent,
      );
    for (let j = 0; j < 9; j++)
      rod(
        body,
        -0.157,
        (j - 4) * 0.064,
        0.351,
        0.038,
        0.051,
        "feed",
        j % 2 ? a.accent : black,
      );
    for (const s of two)
      attach(front, (put) => {
        for (let i = 0; i < 24; i++)
          put(-0.011 * i, s * 0.337, 0.231, 0.006, 0.008, 0.012, steel);
      });
  } else if (id === "ripcurrent" || id === "cyclone") {
    const hook = group(body, t.x + 0.068, 0, 0.284);
    hook.name = id === "ripcurrent" ? "Dolphin tail" : "Hook feeder";
    attach(hook, (put, bar) => {
      for (const s of two) {
        truss(put, 0, s * 0.068, 0, 0.073, 0.036, 0.041, 0.01, a.accent, 4);
        bar(0.063, s * 0.068, 0.033, 0.091, s * 0.068, 0.021, 0.018, a.accent);
        hub(put, 0, s * 0.067, 0, 0.029, s, steel);
      }
    });
    updates.push((q) => (hook.rotation.y = -q.belt * 0.37));
    if (id === "ripcurrent")
      attach(body, (put, bar) => {
        for (const s of two) {
          bar(
            -0.366,
            s * 0.163,
            0.16,
            -0.239,
            s * 0.308,
            0.16,
            0.041,
            a.accent,
          );
          bar(
            -0.366,
            s * 0.163,
            0.16,
            -0.239,
            s * 0.308,
            0.36,
            0.021,
            a.accent,
          );
          bar(-0.239, s * 0.308, 0.36, -0.239, s * 0.308, 0.16, 0.029, black);
        }
      });
  } else if (id === "reblitz") {
    attach(side, (put, bar) => {
      for (let k of two) {
        put(0.5, k * 0.335, 0.421, 0.98, 0.005, 0.236, black);
        for (let i = 0; i < 3; i++)
          bar(
            0.13 + i * 0.22,
            k * 0.34,
            0.344,
            0.32 + i * 0.22,
            k * 0.34,
            0.477,
            0.009,
            white,
          );
      }
    });
    attach(body, (put, bar) => {
      for (let i = -1; i <= 1; i++) {
        put(-0.237, i * 0.239, 0.562, 0.047, 0.048, 0.096, black);
        put(
          -0.262,
          i * 0.239,
          0.577,
          0.006,
          0.028,
          0.028,
          0x556f90,
          0,
          shapes.wheel,
        );
      }
    });
  } else if (id === "omega26") {
    for (const x of [-0.042, 0.065, 0.185])
      stars(body, x, 0, 0.216 + x * 0.142, 0.036, 0.55, 8, 0xb996f2);
  } else if (id === "op26") {
    attach(side, (put, bar) => {
      for (let k of two) {
        for (let j = 0; j < 9; j++)
          put(
            0.055 + j * 0.11,
            k * 0.338,
            0.397,
            0.053,
            0.008,
            0.19,
            white,
            [0, 0.076, 0],
          );
      }
    });
  } else if (id === "bear26") {
    for (const x of [-0.1, 0.067, 0.23])
      stars(body, x, 0, 0.216 + x * 0.096, 0.036, 0.56, 9, 0x3eab65);
    attach(side, (put, bar) => {
      for (let k of two)
        for (let i = 0; i < 4; i++)
          bar(
            0.073 + 0.205 * i,
            k * 0.344,
            0.341,
            0.21 + 0.205 * i,
            k * 0.344,
            0.48,
            0.015,
            0xebbf36,
          );
    });
  } else if (id === "downpour") {
    for (const s of two) {
      attach(side, (put, bar) => {
        for (let i = 0; i < 3; i++) {
          const x = 0.26 + i * 0.052,
            y = 0.334 * s;
          bar(x, y, 0.501, 0.51, y, 0.321 + i * 0.024, 0.012, a.accent);
          bar(0.51, y, 0.321 + i * 0.024, 1 - x, y, 0.501, 0.012, a.accent);
        }
      });
    }
  } else if (id === "poofs26") {
    attach(front, (put, bar) => {
      truss(put, 0, 0, 0.267, 0.001, 0.313, 0.019, 0.61, blue, 3);
      for (const s of two)
        for (let i = 0; i < 5; i++)
          bar(
            0,
            0.061 * i * s,
            0.261,
            0,
            (0.061 * i + 0.031) * s,
            0.319,
            0.008,
            blue,
          );
    });
  }
}
