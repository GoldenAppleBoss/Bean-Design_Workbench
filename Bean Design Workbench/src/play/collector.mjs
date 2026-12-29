// Roller centers are in the same deployed frame as the pickup gate.
export function collector(b, root, updates, kit, tools) {
  const { group, attach, truss, belt, hub, motor, stars } = tools;
  const { shaft, shapes, steel, dark } = kit,
    t = b.m.teamModel,
    { id, width, style } = t;
  const a = t.assembly || {
    nose: 0.614,
    radius: 0.044,
    kind: "pivot",
    shell: steel,
    accent: t.tint,
  };
  const { nose, radius, shell, accent } = a,
    half = width / 2,
    slide = a.kind === "slide",
    fork = a.kind === "float";
  const pivot = slide ? 0.317 : 0.292,
    h = slide ? 0.21 : 0.194,
    d = nose - pivot,
    z = 0.124 - h;
  const sides = [-1, 1],
    arm = group(root, pivot, 0, h),
    front = group(arm, d, 0, z);
  arm.name = slide ? "Intake extension" : "Intake pivot";
  front.name = "Floating nose";
  const rod = (p, ...args) => shaft(p, updates, ...args);
  const cheap = id === "spectre" || id === "firefly";
  const direct = id === "poofs26" || id === "op26" || id === "undertow";
  const steelblue = 0x2568ac,
    rubber = 0x151b22;
  attach(root, (put, bar) => {
    for (const k of sides) {
      const y = k * (half + 0.012);
      if (slide) {
        put(0.168, y, 0.209, 0.338, 0.026, 0.039, shell);
        put(0.17, y + k * 0.015, 0.222, 0.31, 0.008, 0.009, steel);
        for (let j = 0; j < 4; j++)
          put(
            0.08 + 0.073 * j,
            y + 0.019 * k,
            0.209,
            0.018,
            0.009,
            0.018,
            dark,
            0,
            shapes.roller,
          );
      } else {
        truss(put, 0.136, y, 0.165, 0.294, 0.208, 0.082, 0.015, shell);
        hub(put, pivot, y + k * 0.012, h, 0.038, k, accent);
        motor(put, pivot - 0.083, y - k * 0.039, h + 0.011, k);
      }
    }
  });
  attach(arm, (put, bar) => {
    for (const k of sides) {
      const y = k * (half + 0.014);
      truss(
        put,
        -0.019,
        y,
        0,
        d,
        z,
        0.066,
        0.009,
        id === "poofs26" ? steelblue : shell,
        7,
      );
      truss(
        put,
        0.018,
        y - k * 0.024,
        0.032,
        d - 0.073,
        z + 0.083,
        0.032,
        0.007,
        accent,
        6,
      );
      bar(d - 0.073, y, z + 0.083, d, y, z, 0.017, shell);
      belt(bar, 0, y + 0.011 * k, 0, d, z, 0.023);
      belt(bar, d - 0.073, y - 0.011 * k, z + 0.083, d, z, 0.019);
      for (const [x, v] of [
        [0, 0],
        [d - 0.073, z + 0.083],
        [d, z],
      ])
        hub(put, x, y + 0.01 * k, v, 0.025, k);
      if (slide) {
        put(0.016, y, 0.005, 0.386, 0.018, 0.023, steel);
        bar(-0.157, y, 0.036, d - 0.092, y, z + 0.097, 0.012, shell);
      }
      if (cheap) truss(put, 0, y - 0.025 * k, 0, d, z, 0.093, 0.006, accent);
    }
    put(d - 0.057, 0, z + 0.119, 0.023, width + 0.042, 0.016, shell);
  });
  if (id === "undertow") {
    const link = group(root, pivot - 0.083, 0, h + 0.061);
    link.name = "Parallel intake link";
    attach(link, (put, bar) => {
      for (const k of sides) {
        truss(put, 0, k * (half + 0.022), 0, d, z, 0.045, 0.008, steel, 7);
        hub(put, d, k * (half + 0.022), z, 0.023, k, steel);
      }
    });
    updates.push((q) => {
      link.rotation.y = -1.67 * (1 - q.deploy);
      front.rotation.y = 1.67 * (1 - q.deploy);
    });
  }
  if (fork || id === "bread25") {
    stars(
      front,
      0,
      0,
      0,
      radius * 1.12,
      width,
      9,
      fork ? steelblue : accent,
      "y",
      "pickup",
    );
    stars(
      arm,
      d - 0.073,
      0,
      z + 0.083,
      0.049,
      width - 0.014,
      8,
      fork ? steelblue : rubber,
      "y",
      "pickup",
    );
  } else {
    const n = direct ? 3 : id === "daisy25" ? 12 : 8;
    const tint = {
      ripcurrent: 0xe34c1a,
      reblitz: 0xa26bd9,
      omega26: 0xc5a2e9,
      daisy25: 0x4abb68,
      bear26: 0x4ebb61,
      firefly: 0xffffff,
      undertow: 0x222429,
    }[id];
    for (let j = 0; j < n; j++)
      rod(
        front,
        0,
        width * ((j + 0.5) / n - 0.5),
        0,
        radius,
        (width / n) * (direct ? 0.964 : 0.78),
        "pickup",
        tint ?? (direct ? rubber : j % 2 ? rubber : accent),
      );
    if (id === "windup26")
      rod(arm, d - 0.148, 0, z + 0.106, 0.009525, width - 0.018, "feed", steel);
    rod(
      arm,
      d - 0.073,
      0,
      z + 0.083,
      id === "windup26" ? 0.01905 : 0.034,
      width - 0.018,
      "pickup",
      id === "op26" ? 0xe2cd4c : rubber,
    );
  }
  rod(
    arm,
    0.068,
    0,
    0.049,
    0.027,
    width - 0.022,
    "feed",
    id === "undertow" ? 0x54b9ed : rubber,
  );
  attach(front, (put, bar) => {
    put(0, 0, 0, 0.014, width + 0.057, 0.014, steel, 0, shapes.roller);
    if (id === "poofs26" || id === "op26") {
      put(
        0.016,
        0,
        0.066,
        0.026,
        width + 0.045,
        0.025,
        id === "poofs26" ? 0x12182a : steel,
      );
      for (let k of sides)
        bar(0.012, k * half, 0.066, 0, k * half, 0, 0.017, steel);
    }
  });
  updates.push((q) => {
    const folded = 1 - q.deploy;
    if (slide)
      arm.position.set(pivot - (nose - 0.33) * folded, 0, h + 0.124 * folded);
    else
      arm.rotation.y =
        -(id === "spectre"
          ? 1.22
          : fork
            ? 1.43
            : id === "reblitz"
              ? 1.93
              : 1.67) * folded;
    front.position.z =
      z +
      ((fork || id === "undertow") && q.acquire?.point[2] < 0.23
        ? 0.035 * Math.sin(Math.PI * Math.min(1, q.acquire.age / 0.27))
        : 0);
  });
}
