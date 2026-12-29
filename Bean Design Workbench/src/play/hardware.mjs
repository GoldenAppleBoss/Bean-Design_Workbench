import * as T from "three";
// Dimensions in metres. Keep machined features in the rigid part's local
// frame so a pivot moves its fasteners, pulleys, belt and backing plate.
const alloy = 0xbcc4c9,
  carbon = 0x1a1e24,
  black = 0x0b0e12,
  brass = 0xc99540;
const plateCache = new Map();
export function webPlate(n = 4) {
  if (plateCache.has(n)) return plateCache.get(n);
  const shape = new T.Shape();
  shape.moveTo(-0.5, -0.5);
  shape.lineTo(0.5, -0.5);
  shape.lineTo(0.5, 0.5);
  shape.lineTo(-0.5, 0.5);
  shape.closePath();
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) / n - 0.5,
      w = 0.42 / n,
      h = i % 2 ? 0.34 : -0.34;
    const cut = new T.Path();
    cut.moveTo(x - w, h);
    cut.lineTo(x + w, h);
    cut.lineTo(x, -h);
    cut.closePath();
    shape.holes.push(cut);
  }
  const g = new T.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false })
    .translate(0, 0, -0.5)
    .rotateX(Math.PI / 2);
  plateCache.set(n, g);
  return g;
}
export function hardware(
  root,
  updates,
  { chassis, shapes, shaft, steel, dark },
) {
  const group = (p, x = 0, y = 0, z = 0) => {
    const g = new T.Group();
    p.add(g);
    g.position.set(x, y, z);
    return g;
  };
  function attach(parent, build) {
    const m = chassis(build);
    parent.add(m);
    return m;
  }
  function hub(put, x, y, z, r, side = 1, colour = alloy) {
    for (const [offset, size, d, c] of [
      [0, 2, 0.009, carbon],
      [0.006, 1.72, 0.006, colour],
      [0.011, 1.07, 0.005, black],
      [0.015, 0.53, 0.006, steel],
    ])
      put(x, y + side * offset, z, size * r, d, size * r, c, 0, shapes.roller);
    for (let j = 0; j < 4; j++) {
      const a = (j * Math.PI) / 2;
      put(
        x + 0.68 * r * Math.cos(a),
        y + 0.011 * side,
        z + 0.68 * r * Math.sin(a),
        0.004,
        0.004,
        0.004,
        black,
        0,
        shapes.roller,
      );
    }
  }
  function motor(put, x, y, z, side) {
    put(x, y, z, 0.058, 0.076, 0.058, carbon, 0, shapes.roller);
    for (let i = 0; i < 4; i++)
      put(
        x,
        y + side * (0.023 + 0.006 * i),
        z,
        0.061,
        0.003,
        0.061,
        0x475361,
        0,
        shapes.roller,
      );
    put(x, y + side * 0.045, z, 0.046, 0.01, 0.046, alloy, 0, shapes.roller);
    put(x, y - side * 0.039, z, 0.052, 0.006, 0.052, black, 0, shapes.roller);
    put(x + 0.017, y - side * 0.039, z + 0.019, 0.013, 0.015, 0.012, 0xd9542d);
  }
  function truss(put, x, y, z, u, v, h, w, c, n = 6) {
    put(
      (x + u) / 2,
      y,
      (z + v) / 2,
      Math.hypot(u - x, v - z),
      w,
      h,
      c,
      [0, -Math.atan2(v - z, u - x), 0],
      webPlate(n),
    );
  }
  function belt(bar, x, y, z, u, v, r, c = black) {
    const l = Math.hypot(u - x, v - z),
      dx = ((v - z) * r) / l,
      dz = ((x - u) * r) / l;
    for (const s of [-1, 1])
      bar(x + s * dx, y, z + s * dz, u + s * dx, y, v + s * dz, 0.0055, c, {
        belt: s,
        r,
      });
  }
  function stars(
    parent,
    x,
    y,
    z,
    r,
    w,
    count,
    tint,
    axis = "y",
    kind = "feed",
  ) {
    const rotor = attach(parent, (put, bar) => {
      if (axis === "z") put(0, 0, 0, 0.018, 0.018, w, steel, 0, shapes.post);
      else put(0, 0, 0, 0.018, w, 0.018, steel, 0, shapes.roller);
      for (let i = 0; i < count; i++) {
        const d = w * ((i + 0.5) / count - 0.5);
        const c = i % 2 ? carbon : tint;
        for (let j = 0; j < 10; j++) {
          const a = (j * Math.PI) / 5;
          const u = 0.55 * r * Math.cos(a),
            v = 0.55 * r * Math.sin(a);
          if (axis === "z") put(u, v, d, r * 0.87, 0.011, 0.012, c, a + 0.26);
          else put(u, d, v, r * 0.87, 0.014, 0.011, c, [0, -a - 0.26, 0]);
        }
        if (axis === "z")
          put(0, 0, d, 0.75 * r, 0.75 * r, 0.019, c, 0, shapes.post);
        else put(0, d, 0, 0.75 * r, 0.019, 0.75 * r, c, 0, shapes.roller);
      }
    });
    rotor.position.set(x, y, z);
    rotor.name = "Powered star wheels";
    updates.push(
      (b) =>
        (rotor.rotation[axis] =
          kind === "pickup"
            ? b.roller
            : axis === "z"
              ? Math.sign(y) * b.belt
              : -b.belt),
    );
  }
  function electronics(b) {
    attach(root, (put, bar) => {
      for (const s of [-1, 1]) {
        const y = s * (b.hy - 0.112);
        put(-0.064, y, 0.183, 0.32, 0.045, 0.024, carbon);
        for (let k = 0; k < 8; k++) {
          const x = -0.193 + 0.036 * k;
          put(x, y, 0.197, 0.022, 0.029, 0.007, 0x41484a);
          put(x, y, 0.202, 0.009, 0.011, 0.004, k % 3 ? 0x5afeb1 : 0xff9d31);
        }
        for (const k of [-1, 1]) {
          const x = 0.243 * k;
          put(x, y, 0.216, 0.048, 0.042, 0.045, black, [0, -0.2 * k, 0]);
          put(
            x + 0.027 * k,
            y,
            0.222,
            0.01,
            0.028,
            0.028,
            0x43546b,
            0,
            shapes.wheel,
          );
          put(
            x + 0.034 * k,
            y,
            0.222,
            0.008,
            0.016,
            0.016,
            0x101723,
            0,
            shapes.wheel,
          );
        }
        for (let k = 0; k < 3; k++)
          bar(
            -0.21,
            y - s * 0.011 * k,
            0.185,
            -0.29,
            y * 0.67,
            0.152 + 0.005 * k,
            0.006,
            [0xc63832, black, brass][k],
          );
      }
    });
  }
  return { group, attach, hub, motor, truss, belt, stars, electronics };
}
