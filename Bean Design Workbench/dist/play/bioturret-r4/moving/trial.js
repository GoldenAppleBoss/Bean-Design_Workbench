(() => {
  // ../../R4/play/bio-layout.json
  var bio_layout_default = { name: "Before Core \u2022 contact geometry from original AP242", units: "mm", source: "Before Core.step", sourceSha256: "fd0e7aceae5a53f2440c0d12bbedccd1c89c7336adee36f71520ab1560096220", axes: "X from red to blue, Y toward north, Z up from carpet. World xyz = source (x,\u2212z,y). Unit normals face into play.", size: [17548.225, 8051.8], halfExtents: [8774.1125, 4025.9], tapeWidth: 50.8, carpetBounds: [[-11277.6, -4572, -4.7752], [11277.6, 4572, 0]], rails: [{ side: "south", endpoints: [[-7050.70662, -4025.9], [7050.70662, -4025.9]], height: 508, gates: [[-4299.56912, -4025.9], [4299.56912, -4025.9]], gateOccurrences: [422, 408], panelSpan: 1143, clearWidthOpen: 965.2, closedInPlay: true }, { side: "north", endpoints: [[-7050.70662, 4025.9], [7050.70662, 4025.9]], height: 508, gates: [[-4299.56912, 4025.9], [4299.56912, 4025.9]], gateOccurrences: [241, 221], panelSpan: 1143, clearWidthOpen: 965.2, closedInPlay: true }], stations: [{ alliance: "red", endpoints: [[-8774.12467, -2736.85], [-8774.12467, 2736.85]], centers: [[-8774.12467, -1822.45], [-8774.12467, 0], [-8774.12467, 1822.45]], baseHeight: 914.4, clearHeight: 1066.8 }, { alliance: "blue", endpoints: [[8774.1125, -2749.55], [8774.1125, 2724.15]], centers: [[8774.1125, -1835.15], [8774.1125, -12.7], [8774.1125, 1809.75]], baseHeight: 914.4, clearHeight: 1066.8 }], lines: [{ alliance: "red", polyline: [[-5520.35662, -4025.9], [-5520.35662, 2298.7], [-3615.35662, 2298.7], [-3615.35662, 4025.9]], startProxy: true, occurrence: 589, topZ: 3.175 }, { alliance: "blue", polyline: [[5520.35662, 4025.9], [5520.35662, -2298.7], [3615.35662, -2298.7], [3615.35662, -4025.9]], startProxy: true, occurrence: 589, topZ: 5.715 }], barns: [{ alliance: "red", occurrence: 5, toeCenter: [-7707.32467, 0, 0], crestCenter: [-8723.32467, 0, 762], uphill: [-1, 0, 0], surface: [[-7707.32467, -1930.4, 0], [-7707.32467, 1930.4, 0], [-8723.32467, 1930.4, 762], [-8723.32467, -1930.4, 762]], wings: [[[-8723.32467, -1930.4, 762], [-7707.32467, -1930.4, 0], [-8723.32467, -2540, 0]], [[-8723.32467, 1930.4, 762], [-8723.32467, 2540, 0], [-7707.32467, 1930.4, 0]]], gradeDeg: 36.8698976, halfClearWidth: 1930.4, wallGap: 50.8 }, { alliance: "blue", occurrence: 1, toeCenter: [7707.3125, -12.7, 1.5875], crestCenter: [8723.3125, -12.7, 763.5875], uphill: [1, 0, 0], surface: [[7707.3125, -1943.1, 1.5875], [7707.3125, 1917.7, 1.5875], [8723.3125, 1917.7, 763.5875], [8723.3125, -1943.1, 763.5875]], wings: [[[8723.3125, -1943.1, 763.5875], [8723.3125, -2552.7, 1.5875], [7707.3125, -1943.1, 1.5875]], [[8723.3125, 1917.7, 763.5875], [7707.3125, 1917.7, 1.5875], [8723.3125, 2527.3, 1.5875]]], gradeDeg: 36.8698976, halfClearWidth: 1930.4, wallGap: 50.8 }], doors: [{ id: "red-south", occurrence: 9, alliance: "red", endpoints: [[-8762.89692, -2726.26865], [-7079.21353, -3995.01508]], center: [-7921.05522, -3360.64186], inward: [0.601815023, 0.79863551], tangent: [0.79863551, -0.601815023], baseZ: 0, height: 1219.2, span: 2108.2, deposits: [[-8428.18877, -2978.48932, 228.6], [-7413.92168, -3742.7944, 228.6]], depositSize: [330.2, 304.8], return: [-7921.05522, -3360.64186, 736.6], returnSize: [2006.6, 304.8], throatDepth: 127, returnSlideDeg: 23.7533349 }, { id: "red-north", occurrence: 11, alliance: "red", endpoints: [[-8762.89692, 2726.26865], [-7079.21353, 3995.01508]], center: [-7921.05522, 3360.64186], inward: [0.601815023, -0.79863551], tangent: [0.79863551, 0.601815023], baseZ: 0, height: 1219.2, span: 2108.2, deposits: [[-8428.18877, 2978.48932, 228.6], [-7413.92168, 3742.7944, 228.6]], depositSize: [330.2, 304.8], return: [-7921.05522, 3360.64186, 736.6], returnSize: [2006.6, 304.8], throatDepth: 127, returnSlideDeg: 23.7533349 }, { id: "blue-south", occurrence: 10, alliance: "blue", endpoints: [[8762.88475, -2738.96865], [7079.20136, -4007.71508]], center: [7921.04305, -3373.34186], inward: [-0.601815023, 0.79863551], tangent: [-0.79863551, -0.601815023], baseZ: 1.5875, height: 1219.2, span: 2108.2, deposits: [[8428.1766, -2991.18932, 230.1875], [7413.90951, -3755.4944, 230.1875]], depositSize: [330.2, 304.8], return: [7921.04305, -3373.34186, 738.1875], returnSize: [2006.6, 304.8], throatDepth: 127, returnSlideDeg: 23.7533349 }, { id: "blue-north", occurrence: 0, alliance: "blue", endpoints: [[8762.0055, 2714.24332], [7100.72123, 4012.18084]], center: [7931.36336, 3363.21208], inward: [-0.615661475, -0.788010754], tangent: [-0.788010754, 0.615661475], baseZ: 1.5875, height: 1219.2, span: 2108.2, deposits: [[8431.75019, 2972.26704, 230.1875], [7430.97653, 3754.15712, 230.1875]], depositSize: [330.2, 304.8], return: [7931.36336, 3363.21208, 738.1875], returnSize: [2006.6, 304.8], throatDepth: 127, returnSlideDeg: 23.7533349 }], silos: [{ id: "south", occurrence: 7, center: [-2157.63287, -3159.8468, 939.8], size: [2032, 914.4, 1879.6], face: [-2157.63287, -2702.6468, 0], inward: [0, 1, 0], ports: [{ alliance: "blue", center: [-1636.93287, -2701.3768, 1447.8], exit: [-1548.03287, -2702.6468, 177.8], floorOccurrence: 6, hinge: [-1192.43287, -3158.5768, 990.6], axis: [0, -1, 0], initialSlopeToFreeEdgeDeg: -0.479263, openDegrees: 28.520737 }, { alliance: "red", center: [-2678.33287, -2701.3768, 1447.8], exit: [-2767.23287, -2702.6468, 177.8], floorOccurrence: 8, hinge: [-3122.83287, -3158.5768, 990.6], axis: [0, -1, 0], initialSlopeToFreeEdgeDeg: -0.114879, openDegrees: -28.885121 }], portRadius: 304.8, exitSize: [508, 355.6], thresholdRange: [10, 12], railGap: 408.8532, boreDepth: 52.07 }, { id: "north", occurrence: 4, center: [2157.63287, 3159.8468, 939.8], size: [2032, 914.4, 1879.6], face: [2157.63287, 2702.6468, 0], inward: [0, -1, 0], ports: [{ alliance: "blue", center: [1636.93287, 2701.3768, 1447.8], exit: [1548.03287, 2702.6468, 177.8], floorOccurrence: 3, hinge: [1192.43287, 3158.5768, 990.6], axis: [0, 1, 0], initialSlopeToFreeEdgeDeg: 2.467686, openDegrees: 31.467686 }, { alliance: "red", center: [2678.33287, 2701.3768, 1447.8], exit: [2767.23287, 2702.6468, 177.8], floorOccurrence: 2, hinge: [3122.83287, 3158.5768, 990.6], axis: [0, 1, 0], initialSlopeToFreeEdgeDeg: -6.180191, openDegrees: -22.819809 }], portRadius: 304.8, exitSize: [508, 355.6], thresholdRange: [10, 12], railGap: 408.8532, boreDepth: 52.07 }], perimeter: [[-8762.89692, -2726.26865], [-7079.21353, -3995.01508], [7079.20136, -4007.71508], [8762.88475, -2738.96865], [8762.0055, 2714.24332], [7100.72123, 4012.18084], [-7079.21353, 3995.01508], [-8762.89692, 2726.26865]], game: { phasesSeconds: [15, 3, 135], seedCount: 60, looseAtStart: 0, preloadLimit: 1, possessionLimit: 2, exampleStocks: "Six robots with one preload leave 27 per alliance behind Doors. Split 13+14 within each alliance.", points: { leave: 2, deposit: 1, reissueBanked: -1, initialFeed: 0, floorAuto: 22, floorTeleop: 11, park: 2, climb: 10 }, rpThresholds: { auto: 25, doorReleases: 5, doorPoints: 30, barnPoints: 14 }, cautions: ["G303H controls over \xA76.3.4.1. G408 allows two once playing. G402 permits HP feeds during AUTO. G430 requires human introduction through Doors.", "Silo score only on floor release. Separate side bins. Resolve tied releases randomly. G409\u2013411 prohibit opponent de-scoring, inserting in opponent exits and direct HP Silo score.", "\xA74 and \xA76.1 imply banked value is lost on reissue. Teleop table shows +1. Fresh feed treated as neutral. RP definitions and counting of feeds are uncertain.", "G404/G416 keep off opposing Barn, zone unmarked. G424 protects endgame. Require contact for park and support solely by own ramp for climb. \xA76.5 checks at rest or 3 s, \xA76.1 requests 5 s hold."] }, assumptions: ["Positions and colors follow the supplied AP242, including offsets. Size gives the nominal playable envelope from \xA75.1. Perimeter connects the actual Door endpoints. Use the separate station and rail planes for exact side contacts.", "Alliance L tape centerlines stand in for ROBOT STARTING LINE. This usage is unconfirmed. The STEP objects named tape_startingLine are behind the drivers, outside play. \xA75.2 setbacks are approximate.", "The 24 in ports in the STEP are 20.5 in either side of each Silo center, differing from the \xA75.3 text. Exit width and sill are measured. The assigned exit routing, floor hinge along the outboard edge and 29\xB0 final drop are animation assumptions.", "\xA75.4 run confirmed horizontal in CAD. Wing points reach full width at the crest. Blue ramp and Doors sit 1.5875 mm above carpet in this export. Barn zone boundary undefined.", "Both corners at both ends have working Door geometry despite \xA75.1 singular copy. Deposit order runs from driver wall toward sideline. Use both planes of the 5 in deep opening to test passage.", "Closed guardrail panels are transparent by \xA75.1. The STEP supplies colors only. Treat the empty upper driver frames as closed to Seeds per \xA75.6.1. No AprilTags per \xA75.8."] };

  // ../../R4/play/bioturret-flight.mjs
  var { cos, sin, sqrt, abs, min, max, atan2, hypot } = Math;
  var A = 0.127;
  var B = 0.07366;
  var core = A - B;
  var Ip = (A * A + B * B) / 5;
  var Ia = 0.4 * B * B;
  var bore = bio_layout_default.silos[0].boreDepth / 1e3;
  var R = bio_layout_default.silos[0].portRadius / 1e3;
  var seedAir = Object.freeze({
    rho: 1.225,
    gravity: 9.81,
    axialCd: 0.32,
    crossCd: 0.54,
    liftSlope: 0.5,
    liftCap: 0.3,
    cpFraction: 0.06,
    rotDamping: 0.06
  });
  var axisFor = (bearing, pitch) => [cos(bearing) * cos(pitch), sin(bearing) * cos(pitch), sin(pitch)];
  var norm = (x, y2, z) => sqrt(x * x + y2 * y2 + z * z);
  var y = new Float64Array(12);
  var mid = new Float64Array(12);
  var d = new Float64Array(12);
  function pack(f) {
    const { axis: axis2, mass } = f;
    if (!axis2 || !(mass > 0 && isFinite(mass))) throw Error("Need measured exit axis and scenario mass in kg");
    y[0] = f.x;
    y[1] = f.y;
    y[2] = f.z;
    y[3] = f.vx;
    y[4] = f.vy;
    y[5] = f.vz;
    const length = norm(...axis2);
    if (!(length > 0)) throw Error("Invalid long axis");
    for (let i = 0; i < 3; i++) y[i + 6] = axis2[i] / length;
    if (f.L) {
      for (let i = 0; i < 3; i++) y[i + 9] = f.L[i];
    } else {
      const b = atan2(y[7], y[6]), { spin = 0, omega = 0, axialSpin = 0 } = f;
      const w2 = f.angularVelocity ?? [spin * sin(b), -spin * cos(b), omega];
      const wn = w2[0] * y[6] + w2[1] * y[7] + w2[2] * y[8];
      for (let i = 0; i < 3; i++)
        y[i + 9] = mass * (Ip * w2[i] + ((Ia - Ip) * wn + Ia * axialSpin) * y[i + 6]);
    }
    if (!y.every(Number.isFinite)) throw Error("Invalid launch state");
    f.age ??= 0;
    f.tumble ??= 0;
  }
  function unpack(f) {
    f.x = y[0];
    f.y = y[1];
    f.z = y[2];
    f.vx = y[3];
    f.vy = y[4];
    f.vz = y[5];
    const nx = y[6], ny = y[7], nz = y[8];
    f.axis = [nx, ny, nz];
    f.L = [y[9], y[10], y[11]];
    const dot = nx * y[9] + ny * y[10] + nz * y[11], k = dot * (1 / Ia - 1 / Ip) / f.mass;
    f.angularVelocity = [y[9] / (Ip * f.mass) + k * nx, y[10] / (Ip * f.mass) + k * ny, y[11] / (Ip * f.mass) + k * nz];
    f.rotation = atan2(-nx, ny);
    f.pitch = atan2(nz, sqrt(nx * nx + ny * ny));
    f.spin = f.angularVelocity[0] * cos(f.rotation) + f.angularVelocity[1] * sin(f.rotation);
    f.omega = f.angularVelocity[2];
    return f;
  }
  function rhs(q, mass, a, wind) {
    const nx = q[6], ny = q[7], nz = q[8], lx = q[9], ly = q[10], lz2 = q[11];
    const z = 1 / (mass * Ip), k = (lx * nx + ly * ny + lz2 * nz) * (1 / Ia - 1 / Ip) / mass;
    const wx = z * lx + k * nx, wy = z * ly + k * ny, wz = z * lz2 + k * nz;
    d[0] = q[3];
    d[1] = q[4];
    d[2] = q[5];
    d[6] = (ly * nz - lz2 * ny) * z;
    d[7] = (lz2 * nx - lx * nz) * z;
    d[8] = (lx * ny - ly * nx) * z;
    const u = q[3] - (wind?.[0] ?? 0), v = q[4] - (wind?.[1] ?? 0), w2 = q[5] - (wind?.[2] ?? 0);
    const speed = max(1e-12, norm(u, v, w2)), c = (nx * u + ny * v + nz * w2) / speed, cs = min(1, c * c);
    const area = Math.PI * B * sqrt(A * A + (B * B - A * A) * cs);
    const cd = a.crossCd + (a.axialCd - a.crossCd) * cs;
    const pressureArea = 0.5 * a.rho * area * speed, drag = -pressureArea * cd;
    const mx = wy * w2 - wz * v, my = wz * u - wx * w2, mz = wx * v - wy * u;
    const lift = pressureArea * min(a.liftSlope * B / speed, a.liftCap * speed / max(1e-12, norm(mx, my, mz)));
    d[3] = (drag * u + lift * mx) / mass;
    d[4] = (drag * v + lift * my) / mass;
    d[5] = (drag * w2 + lift * mz) / mass - a.gravity;
    const moment = drag * a.cpFraction * A * c, decay = -pressureArea * a.rotDamping * B * B;
    d[9] = moment * (ny * w2 - nz * v) + decay * wx;
    d[10] = moment * (nz * u - nx * w2) + decay * wy;
    d[11] = moment * (nx * v - ny * u) + decay * wz;
  }
  function unit(q) {
    const k = 1 / norm(q[6], q[7], q[8]);
    q[6] *= k;
    q[7] *= k;
    q[8] *= k;
  }
  function advance(f, h, a) {
    rhs(y, f.mass, a, f.wind);
    for (let i = 0; i < 12; i++) mid[i] = y[i] + d[i] * h * 0.5;
    unit(mid);
    rhs(mid, f.mass, a, f.wind);
    for (let i = 0; i < 12; i++) y[i] += d[i] * h;
    unit(y);
    f.tumble += norm(d[6], d[7], d[8]) * h;
    f.age += h;
  }
  function predict(f, normalDistance, normal = 0) {
    pack(f);
    const a = f.air ? { ...seedAir, ...f.air } : seedAir, c = cos(normal), s = sin(normal);
    const tx = y[0] * c + y[1] * s - normalDistance;
    for (let i = 0; i < 80; i++) {
      const dist = y[0] * c + y[1] * s - tx, u = -y[3] * c - y[4] * s;
      if (abs(dist) < 1e-6) return unpack(f);
      if (u <= 0.1 || dist < 0 || f.age > 1.5) return null;
      const w2 = norm(y[9], y[10], y[11]) / (Ip * f.mass);
      const h = min(0.05, 0.22 / (w2 || 1), dist / (u * max(1, 16 - i)));
      advance(f, h, a);
    }
    return null;
  }
  function marginAtBore(f, g) {
    const c = cos(g.normal), s = sin(g.normal), v = f.vx * c + f.vy * s;
    if (v >= 0) return -Infinity;
    const l = (f.vy * c - f.vx * s) / v, h = f.vz / v;
    const [x, y2, z] = f.axis, normal = x * c + y2 * s;
    const dx = core * (y2 * c - x * s - l * normal), dz = core * (z - h * normal);
    const across = (f.y - g.y) * c - (f.x - g.x) * s, up = f.z - g.z;
    return R - max(hypot(across + dx, up + dz), hypot(across - dx, up - dz)) - B * hypot(1, l, h) - 0.5 * bore * hypot(l, h);
  }
  function bounce(f, c, s) {
    const v = y[3] * c + y[4] * s;
    if (v < 0) {
      y[3] -= 1.33 * v * c;
      y[4] -= 1.33 * v * s;
    }
    unpack(f);
    return "miss";
  }
  function stepShot(f, dt, obstacles = []) {
    const { g } = f, c = cos(g.normal), s = sin(g.normal);
    const air = f.air ? { ...seedAir, ...f.air } : seedAir;
    pack(f);
    f.frontSeen ??= (y[0] - g.x) * c + (y[1] - g.y) * s > A;
    for (let left = dt; left > 1e-10; ) {
      const nearBore = (y[0] - g.x) * c + (y[1] - g.y) * s < 0.41;
      const h = min(left, nearBore ? 1 / 1200 : 1 / 600);
      left -= h;
      const speed = norm(y[3], y[4], y[5]);
      advance(f, h, air);
      const nx = y[6], ny = y[7], nz = y[8];
      if (y[2] <= B + core * abs(nz) || f.age > 1.5) {
        unpack(f);
        return "miss";
      }
      for (const o of obstacles) {
        if (y[2] > 0.5 + A) continue;
        const x = y[0] - o.x, dy2 = y[1] - o.y;
        if (x * x + dy2 * dy2 > (o.r + A) ** 2) continue;
        const along = max(-core, min(core, (nx * x + ny * dy2) / max(1e-10, nx * nx + ny * ny)));
        const ax = x - along * nx, ay = dy2 - along * ny, r2 = hypot(ax, ay);
        if (r2 < o.r + B) return bounce(f, ax / (r2 || 1), ay / (r2 || 1));
      }
      const distance = (y[0] - g.x) * c + (y[1] - g.y) * s;
      const pad = (speed + 9.81 * h + core * norm(y[9], y[10], y[11]) / (Ip * f.mass)) * h * 0.5;
      if (distance > A + pad) {
        f.frontSeen = true;
        continue;
      }
      if (!f.frontSeen) {
        unpack(f);
        return "miss";
      }
      const dx = c * nx + s * ny, dy = c * ny - s * nx;
      const lateral = (y[1] - g.y) * c - (y[0] - g.x) * s, vertical = y[2] - g.z;
      const step2 = core / 16, r = B + step2 / 2 + pad;
      for (let i = -16; i <= 16; i++) {
        const offset = i * step2, q = distance + dx * offset;
        const wall = max(0, q, -q - bore);
        if (wall >= r) continue;
        const rim = max(0, R - hypot(lateral + dy * offset, vertical + nz * offset));
        const reserve = hypot(wall, rim) - r;
        f.margin = min(f.margin ?? Infinity, reserve);
        if (reserve <= 0) {
          const back = max(0, B + abs(dx) * core - distance);
          y[0] += back * c;
          y[1] += back * s;
          return bounce(f, c, s);
        }
      }
      if (distance < -(bore + abs(dx) * core + B + pad)) {
        unpack(f);
        return "hit";
      }
    }
    unpack(f);
    return "flight";
  }

  // trajectory.mjs
  var { cos: cos2, sin: sin2, min: min2, max: max2, abs: abs2, hypot: hypot2, PI, atan2: atan22, sqrt: sqrt2 } = Math;
  var goals = bio_layout_default.silos.flatMap((s) => s.ports.map((p) => ({
    team: p.alliance,
    silo: s.id,
    x: p.center[0] * 1e-3,
    y: p.center[1] * 1e-3,
    z: p.center[2] * 1e-3,
    normal: atan22(s.inward[1], s.inward[0]),
    depth: s.boreDepth * 1e-3,
    r: s.portRadius * 1e-3
  })));
  var wrap = (a) => atan22(sin2(a), cos2(a));
  var pivot = -0.194;
  function advance2(b, t2) {
    const ax = b.ax || 0, ay = b.ay || 0;
    return {
      ...b,
      x: b.x + t2 * (b.vx + 0.5 * ax * t2),
      y: b.y + t2 * (b.vy + 0.5 * ay * t2),
      vx: b.vx + t2 * ax,
      vy: b.vy + t2 * ay,
      a: b.a + t2 * b.omega
    };
  }
  function hub(b) {
    const x = pivot * cos2(b.a), y2 = pivot * sin2(b.a);
    return { x: b.x + x, y: b.y + y2, vx: b.vx - y2 * b.omega, vy: b.vy + x * b.omega };
  }
  function seedAtExit(b, direction, k) {
    const h = hub(b), a = b.a + PI + direction, s = sin2(a), c = cos2(a);
    const rx = c * k.x - s * k.y, ry = s * k.x + c * k.y;
    return {
      x: h.x + rx,
      y: h.y + ry,
      z: k.z,
      vx: h.vx + c * k.v - s * k.w - b.omega * ry,
      vy: h.vy + s * k.v + c * k.w + b.omega * rx,
      vz: k.vz,
      mass: k.m,
      spin: k.spin,
      axis: axisFor(a + k.yaw, k.pitch),
      omega: b.omega + k.omega,
      axialSpin: k.roll - k.omega * sin2(k.pitch)
    };
  }
  function assess(f, g) {
    const c = cos2(g.normal), s = sin2(g.normal), start2 = (f.x - g.x) * c + (f.y - g.y) * s;
    if (start2 <= 0.127 || !predict(f, start2 + 0.5 * g.depth, g.normal)) return -Infinity;
    return marginAtBore(f, g);
  }
  function aimed(b, g, wait, k, direction) {
    const f = seedAtExit(advance2(b, wait + k.t), direction, k);
    return assess(f, g);
  }
  function direct(b, g, k) {
    const pose = advance2(b, k.t), h = hub(pose);
    return wrap(atan22(g.y - h.y, g.x - h.x) - pose.a - PI);
  }
  function intercept(b, g, k) {
    const pose = advance2(b, k.t), h = hub(pose);
    const dx = g.x - h.x - 0.5 * g.depth * cos2(g.normal), dy = g.y - h.y - 0.5 * g.depth * sin2(g.normal);
    const u = k.v - pose.omega * k.y, v = k.w + pose.omega * k.x;
    const A3 = u * u + v * v - h.vx * h.vx - h.vy * h.vy, B3 = k.x * u + k.y * v + dx * h.vx + dy * h.vy;
    const C2 = k.x * k.x + k.y * k.y - dx * dx - dy * dy, D = B3 * B3 - A3 * C2;
    if (D <= 0 || A3 <= 0) return NaN;
    const t2 = -C2 / (B3 + sqrt2(D));
    if (!(t2 > 0 && t2 <= 1.5)) return NaN;
    return wrap(atan22(dy - t2 * h.vy, dx - t2 * h.vx) - atan22(k.y + t2 * v, k.x + t2 * u) - pose.a - PI);
  }

  // ../../R4/play/bioturret-contact.json
  var bioturret_contact_default = {
    units: "m",
    step: "b437c0d75fa61e179ec850febaa92e248816c96ac6c8b5cc0008d74baec3e5cd",
    occurrences: {
      BT053: "Pickup floor",
      BT054: "Lower elbow",
      BT055: "Lift lower axle",
      BT062: "Lift crown axle",
      BT072: "Lift wrap",
      BT073: "Lift run",
      BT086: "Follower lower axle",
      BT092: "Follower crown axle",
      BT112: "Take-in axle",
      BT184: "Shuttle flange",
      BT272: "Shuttle in axle",
      BT284: "Shuttle wrap",
      BT285: "Shuttle run",
      BT286: "Shuttle wrap",
      BT289: "Shuttle run",
      BT300: "Shuttle in axle",
      BT306: "Shuttle out axle",
      BT041: "Transfer rib R",
      BT050: "Transfer rib L",
      BT123: "18T transfer pulley",
      BT125: "24T transfer pulley",
      BT389: "X44 yaw motor plate",
      BT402: "X44 yaw motor plate",
      BT378: "Shuttle yaw X44 187",
      BT391: "Launcher yaw X44 187"
    },
    pivot: -0.18400000000000002,
    lift: [
      -0.09185585000000002,
      0.366
    ],
    top: [
      -0.09185585000000002,
      0.436
    ],
    follower: [
      -0.2754,
      0.366
    ],
    backTop: [
      -0.2754,
      0.436
    ],
    nose: [
      -0.013999999999999999,
      0.36
    ],
    r: 0.025399999999999978,
    shuttle: [
      [
        -0.2754,
        0.496
      ],
      [
        -0.09259999999999999,
        0.496
      ]
    ],
    upper: 0.613,
    lanes: [
      [
        -0.028,
        -4e-3
      ],
      [
        4e-3,
        0.028
      ]
    ],
    wr: 0.050799999999999984,
    elbow: [
      -0.09259999999999999,
      0.366,
      0.15739999999999998,
      0.10372763253782463
    ],
    floor: [
      -0.09259999999999999,
      0.2086,
      -6e-3,
      0.2025
    ],
    index: [
      [
        0.05544272065162659,
        0.35996106266975403
      ],
      [
        0.027900000219233334,
        0.1662999987602234
      ]
    ],
    indexR: [
      0.03373667597770691,
      0.03374999761581421
    ],
    web: [
      [
        [
          -0.233,
          0.455
        ],
        [
          -0.253,
          0.482
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.2850608827312061,
          0.37469869788266513
        ],
        [
          -0.28452337273749184,
          0.3752608892603675
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.28395320343721625,
          0.3757899290580469
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.28452337273749184,
          0.3752608892603675
        ]
      ],
      [
        [
          -0.28556380927208436,
          0.37410536742416356
        ],
        [
          -0.2850608827312061,
          0.37469869788266513
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.283352415888495,
          0.3762839234505324
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.28395320343721625,
          0.3757899290580469
        ]
      ],
      [
        [
          -0.2860303520136376,
          0.3734830218539138
        ],
        [
          -0.28556380927208436,
          0.37410536742416356
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.28272316075482706,
          0.37674110406610795
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.283352415888495,
          0.3762839234505324
        ]
      ],
      [
        [
          -0.28645884085393536,
          0.37283388900753656
        ],
        [
          -0.2860303520136376,
          0.3734830218539138
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.28206769060627673,
          0.3771598343168242
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.28272316075482706,
          0.37674110406610795
        ]
      ],
      [
        [
          -0.28684774191413753,
          0.372160292612149
        ],
        [
          -0.28645884085393536,
          0.37283388900753656
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.2813883518558582,
          0.3775386152570592
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.28206769060627673,
          0.3771598343168242
        ]
      ],
      [
        [
          -0.2871956630293822,
          0.37146464396802437
        ],
        [
          -0.28684774191413753,
          0.372160292612149
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.2806875763599854,
          0.3778760909493538
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.2813883518558582,
          0.3775386152570592
        ]
      ],
      [
        [
          -0.28750135873237465,
          0.37074943331676313
        ],
        [
          -0.2871956630293822,
          0.37146464396802437
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.27996787271305745,
          0.3781710533183166
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.2806875763599854,
          0.3778760909493538
        ]
      ],
      [
        [
          -0.28776373471183697,
          0.37001722092687434
        ],
        [
          -0.28750135873237465,
          0.37074943331676313
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.27923181726734175,
          0.37842244647521983
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.27996787271305745,
          0.3781710533183166
        ]
      ],
      [
        [
          -0.28798185172985863,
          0.36927062792867865
        ],
        [
          -0.28776373471183697,
          0.37001722092687434
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.27848204491030143,
          0.37862937049780726
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.27923181726734175,
          0.37842244647521983
        ]
      ],
      [
        [
          -0.28815492898412426,
          0.3685123269313422
        ],
        [
          -0.28798185172985863,
          0.36927062792867865
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.27772123963238227,
          0.3787910846517822
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.27848204491030143,
          0.37862937049780726
        ]
      ],
      [
        [
          -0.28828234690298316,
          0.36774503245562956
        ],
        [
          -0.28815492898412426,
          0.3685123269313422
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.2769521249190232,
          0.37890701004244387
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.27772123963238227,
          0.3787910846517822
        ]
      ],
      [
        [
          -0.2883636493633553,
          0.3669714912166236
        ],
        [
          -0.28828234690298316,
          0.36774503245562956
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.27617745400128546,
          0.37897673168698054
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.2769521249190232,
          0.37890701004244387
        ]
      ],
      [
        [
          -0.28839854532353354,
          0.36619447229119845
        ],
        [
          -0.2883636493633553,
          0.3669714912166236
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.2754,
          0.379
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.27617745400128546,
          0.37897673168698054
        ]
      ],
      [
        [
          -0.28838690986503707,
          0.36541675720544337
        ],
        [
          -0.28839854532353354,
          0.36619447229119845
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.27462254599871455,
          0.37897673168698054
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.2754,
          0.379
        ]
      ],
      [
        [
          -0.28832878463978756,
          0.3646411299775206
        ],
        [
          -0.28838690986503707,
          0.36541675720544337
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.2738478750809768,
          0.37890701004244387
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.27462254599871455,
          0.37897673168698054
        ]
      ],
      [
        [
          -0.2730787603676177,
          0.3787910846517822
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.2738478750809768,
          0.37890701004244387
        ]
      ],
      [
        [
          -0.2723179550896985,
          0.37862937049780726
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.2730787603676177,
          0.3787910846517822
        ]
      ],
      [
        [
          -0.2715681827326582,
          0.37842244647521983
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.2723179550896985,
          0.37862937049780726
        ]
      ],
      [
        [
          -0.2895439553863448,
          0.335567227413293
        ],
        [
          -0.286249452298377,
          0.35883833924112274
        ],
        [
          -0.28665833024919773,
          0.35950000000000004
        ]
      ],
      [
        [
          -0.28963491861605023,
          0.3354720873339895
        ],
        [
          -0.2895439553863448,
          0.335567227413293
        ],
        [
          -0.28665833024919773,
          0.35950000000000004
        ]
      ],
      [
        [
          -0.28963491861605023,
          0.3354720873339895
        ],
        [
          -0.28665833024919773,
          0.35950000000000004
        ],
        [
          -0.28702690629966243,
          0.36018492907189686
        ]
      ],
      [
        [
          -0.2894474651970673,
          0.335656757225208
        ],
        [
          -0.286249452298377,
          0.35883833924112274
        ],
        [
          -0.2895439553863448,
          0.335567227413293
        ]
      ],
      [
        [
          -0.28972002926142965,
          0.3353716775640892
        ],
        [
          -0.28963491861605023,
          0.3354720873339895
        ],
        [
          -0.28702690629966243,
          0.36018492907189686
        ]
      ],
      [
        [
          -0.28934579345805306,
          0.335740356276244
        ],
        [
          -0.28580173612414567,
          0.3582023153690572
        ],
        [
          -0.286249452298377,
          0.35883833924112274
        ]
      ],
      [
        [
          -0.28934579345805306,
          0.335740356276244
        ],
        [
          -0.286249452298377,
          0.35883833924112274
        ],
        [
          -0.2894474651970673,
          0.335656757225208
        ]
      ],
      [
        [
          -0.2897989826484617,
          0.33526635754450845
        ],
        [
          -0.28702690629966243,
          0.36018492907189686
        ],
        [
          -0.2873538610431689,
          0.36089067458849905
        ]
      ],
      [
        [
          -0.2897989826484617,
          0.33526635754450845
        ],
        [
          -0.28972002926142965,
          0.3353716775640892
        ],
        [
          -0.28702690629966243,
          0.36018492907189686
        ]
      ],
      [
        [
          -0.28923930412773996,
          0.3358177253034952
        ],
        [
          -0.28580173612414567,
          0.3582023153690572
        ],
        [
          -0.28934579345805306,
          0.335740356276244
        ]
      ],
      [
        [
          -0.28923930412773996,
          0.3358177253034952
        ],
        [
          -0.28531678443420955,
          0.35759420518419466
        ],
        [
          -0.28580173612414567,
          0.3582023153690572
        ]
      ],
      [
        [
          -0.28987149614451213,
          0.3351565042935831
        ],
        [
          -0.2897989826484617,
          0.33526635754450845
        ],
        [
          -0.2873538610431689,
          0.36089067458849905
        ]
      ],
      [
        [
          -0.28987149614451213,
          0.3351565042935831
        ],
        [
          -0.2873538610431689,
          0.36089067458849905
        ],
        [
          -0.2876380240665918,
          0.3616147101640233
        ]
      ],
      [
        [
          -0.289128378410293,
          0.33588858734592414
        ],
        [
          -0.28531678443420955,
          0.35759420518419466
        ],
        [
          -0.28923930412773996,
          0.3358177253034952
        ]
      ],
      [
        [
          -0.2899373101700848,
          0.3350425110574406
        ],
        [
          -0.28987149614451213,
          0.3351565042935831
        ],
        [
          -0.2876380240665918,
          0.3616147101640233
        ]
      ],
      [
        [
          -0.2899373101700848,
          0.3350425110574406
        ],
        [
          -0.2876380240665918,
          0.3616147101640233
        ],
        [
          -0.28787837814005757,
          0.362354443939022
        ]
      ],
      [
        [
          -0.2890134133909914,
          0.33595268873581
        ],
        [
          -0.28479633322975617,
          0.35701618556317083
        ],
        [
          -0.28531678443420955,
          0.35759420518419466
        ]
      ],
      [
        [
          -0.2890134133909914,
          0.33595268873581
        ],
        [
          -0.28531678443420955,
          0.35759420518419466
        ],
        [
          -0.289128378410293,
          0.33588858734592414
        ]
      ],
      [
        [
          -0.2899961891280493,
          0.33492478590228103
        ],
        [
          -0.2899373101700848,
          0.3350425110574406
        ],
        [
          -0.28787837814005757,
          0.362354443939022
        ]
      ],
      [
        [
          -0.2888948206147668,
          0.33600980000681374
        ],
        [
          -0.28479633322975617,
          0.35701618556317083
        ],
        [
          -0.2890134133909914,
          0.33595268873581
        ]
      ],
      [
        [
          -0.29004792224701725,
          0.3348037502536061
        ],
        [
          -0.2899961891280493,
          0.33492478590228103
        ],
        [
          -0.28787837814005757,
          0.362354443939022
        ]
      ],
      [
        [
          -0.29004792224701725,
          0.3348037502536061
        ],
        [
          -0.28787837814005757,
          0.362354443939022
        ],
        [
          -0.2880740628583637,
          0.36310722785856797
        ]
      ],
      [
        [
          -0.288773024612979,
          0.3360597167154074
        ],
        [
          -0.28479633322975617,
          0.35701618556317083
        ],
        [
          -0.2888948206147668,
          0.33600980000681374
        ]
      ],
      [
        [
          -0.288773024612979,
          0.3360597167154074
        ],
        [
          -0.284242245591022,
          0.35647032566621234
        ],
        [
          -0.28479633322975617,
          0.35701618556317083
        ]
      ],
      [
        [
          -0.29009232433584936,
          0.3346798373876249
        ],
        [
          -0.29004792224701725,
          0.3348037502536061
        ],
        [
          -0.2880740628583637,
          0.36310722785856797
        ]
      ],
      [
        [
          -0.29009232433584936,
          0.3346798373876249
        ],
        [
          -0.2880740628583637,
          0.36310722785856797
        ],
        [
          -0.2882243777210058,
          0.36387036715160326
        ]
      ],
      [
        [
          -0.288648461383704,
          0.33610226017272954
        ],
        [
          -0.284242245591022,
          0.35647032566621234
        ],
        [
          -0.288773024612979,
          0.3360597167154074
        ]
      ],
      [
        [
          -0.29012923644659144,
          0.3345534908802379
        ],
        [
          -0.29009232433584936,
          0.3346798373876249
        ],
        [
          -0.2882243777210058,
          0.36387036715160326
        ]
      ],
      [
        [
          -0.29012923644659144,
          0.3345534908802379
        ],
        [
          -0.2882243777210058,
          0.36387036715160326
        ],
        [
          -0.28832878463978756,
          0.3646411299775206
        ]
      ],
      [
        [
          -0.28852157683097407,
          0.3361372780842443
        ],
        [
          -0.284242245591022,
          0.35647032566621234
        ],
        [
          -0.288648461383704,
          0.33610226017272954
        ]
      ],
      [
        [
          -0.28852157683097407,
          0.3361372780842443
        ],
        [
          -0.2836565050079484,
          0.35595857953008025
        ],
        [
          -0.284242245591022,
          0.35647032566621234
        ]
      ],
      [
        [
          -0.2901585264434672,
          0.3344251630191502
        ],
        [
          -0.28832878463978756,
          0.3646411299775206
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.2901585264434672,
          0.3344251630191502
        ],
        [
          -0.29012923644659144,
          0.3345534908802379
        ],
        [
          -0.28832878463978756,
          0.3646411299775206
        ]
      ],
      [
        [
          -0.288392825168557,
          0.336164645094917
        ],
        [
          -0.2836565050079484,
          0.35595857953008025
        ],
        [
          -0.28852157683097407,
          0.3361372780842443
        ]
      ],
      [
        [
          -0.288392825168557,
          0.336164645094917
        ],
        [
          -0.2830412082798022,
          0.35548277907312575
        ],
        [
          -0.2836565050079484,
          0.35595857953008025
        ]
      ],
      [
        [
          -0.29018008947588947,
          0.3342953131847988
        ],
        [
          -0.2901585264434672,
          0.3344251630191502
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.2882626672939886,
          0.33618426323795203
        ],
        [
          -0.2830412082798022,
          0.35548277907312575
        ],
        [
          -0.288392825168557,
          0.336164645094917
        ]
      ],
      [
        [
          -0.29019384835379863,
          0.33416440620589016
        ],
        [
          -0.29018008947588947,
          0.3342953131847988
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.2881315691386791,
          0.336196062285489
        ],
        [
          -0.28239855800917896,
          0.35504462753749755
        ],
        [
          -0.2830412082798022,
          0.35548277907312575
        ]
      ],
      [
        [
          -0.2881315691386791,
          0.336196062285489
        ],
        [
          -0.2830412082798022,
          0.35548277907312575
        ],
        [
          -0.2882626672939886,
          0.33618426323795203
        ]
      ],
      [
        [
          -0.29019975382398255,
          0.3340329106954336
        ],
        [
          -0.29019384835379863,
          0.33416440620589016
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.288,
          0.3362
        ],
        [
          -0.28239855800917896,
          0.35504462753749755
        ],
        [
          -0.2881315691386791,
          0.336196062285489
        ]
      ],
      [
        [
          -0.2878684308613209,
          0.336196062285489
        ],
        [
          -0.28239855800917896,
          0.35504462753749755
        ],
        [
          -0.288,
          0.3362
        ]
      ],
      [
        [
          -0.2878684308613209,
          0.336196062285489
        ],
        [
          -0.28173085471725684,
          0.3546456933919774
        ],
        [
          -0.28239855800917896,
          0.35504462753749755
        ]
      ],
      [
        [
          -0.28773733270601143,
          0.33618426323795203
        ],
        [
          -0.28173085471725684,
          0.3546456933919774
        ],
        [
          -0.2878684308613209,
          0.336196062285489
        ]
      ],
      [
        [
          -0.287607174831443,
          0.336164645094917
        ],
        [
          -0.28173085471725684,
          0.3546456933919774
        ],
        [
          -0.28773733270601143,
          0.33618426323795203
        ]
      ],
      [
        [
          -0.287607174831443,
          0.336164645094917
        ],
        [
          -0.2810404886085283,
          0.3542874047172686
        ],
        [
          -0.28173085471725684,
          0.3546456933919774
        ]
      ],
      [
        [
          -0.28747842316902594,
          0.3361372780842443
        ],
        [
          -0.2810404886085283,
          0.3542874047172686
        ],
        [
          -0.287607174831443,
          0.336164645094917
        ]
      ],
      [
        [
          -0.28735153861629603,
          0.33610226017272954
        ],
        [
          -0.2810404886085283,
          0.3542874047172686
        ],
        [
          -0.28747842316902594,
          0.3361372780842443
        ]
      ],
      [
        [
          -0.28735153861629603,
          0.33610226017272954
        ],
        [
          -0.2803299310144881,
          0.35397104409383806
        ],
        [
          -0.2810404886085283,
          0.3542874047172686
        ]
      ],
      [
        [
          -0.2872269753870211,
          0.3360597167154074
        ],
        [
          -0.2803299310144881,
          0.35397104409383806
        ],
        [
          -0.28735153861629603,
          0.33610226017272954
        ]
      ],
      [
        [
          -0.2871051793852332,
          0.33600980000681374
        ],
        [
          -0.27960172554690804,
          0.3536977440106109
        ],
        [
          -0.2803299310144881,
          0.35397104409383806
        ]
      ],
      [
        [
          -0.2871051793852332,
          0.33600980000681374
        ],
        [
          -0.2803299310144881,
          0.35397104409383806
        ],
        [
          -0.2872269753870211,
          0.3360597167154074
        ]
      ],
      [
        [
          -0.2869865866090086,
          0.33595268873581
        ],
        [
          -0.27960172554690804,
          0.3536977440106109
        ],
        [
          -0.2871051793852332,
          0.33600980000681374
        ]
      ],
      [
        [
          -0.28687162158970697,
          0.33588858734592414
        ],
        [
          -0.27960172554690804,
          0.3536977440106109
        ],
        [
          -0.2869865866090086,
          0.33595268873581
        ]
      ],
      [
        [
          -0.28687162158970697,
          0.33588858734592414
        ],
        [
          -0.2788584789923668,
          0.3534684828109539
        ],
        [
          -0.27960172554690804,
          0.3536977440106109
        ]
      ],
      [
        [
          -0.28676069587226005,
          0.3358177253034952
        ],
        [
          -0.2788584789923668,
          0.3534684828109539
        ],
        [
          -0.28687162158970697,
          0.33588858734592414
        ]
      ],
      [
        [
          -0.28665420654194695,
          0.335740356276244
        ],
        [
          -0.2788584789923668,
          0.3534684828109539
        ],
        [
          -0.28676069587226005,
          0.3358177253034952
        ]
      ],
      [
        [
          -0.28665420654194695,
          0.335740356276244
        ],
        [
          -0.27810285198063095,
          0.35328408119046056
        ],
        [
          -0.2788584789923668,
          0.3534684828109539
        ]
      ],
      [
        [
          -0.28655253480293263,
          0.335656757225208
        ],
        [
          -0.27810285198063095,
          0.35328408119046056
        ],
        [
          -0.28665420654194695,
          0.335740356276244
        ]
      ],
      [
        [
          -0.28655253480293263,
          0.335656757225208
        ],
        [
          -0.2773375494602903,
          0.35314519925907334
        ],
        [
          -0.27810285198063095,
          0.35328408119046056
        ]
      ],
      [
        [
          -0.2864560446136552,
          0.335567227413293
        ],
        [
          -0.2773375494602903,
          0.35314519925907334
        ],
        [
          -0.28655253480293263,
          0.335656757225208
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.296,
          0.397
        ],
        [
          -0.2715681827326582,
          0.37842244647521983
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2715681827326582,
          0.37842244647521983
        ],
        [
          -0.2708321272869425,
          0.3781710533183166
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2708321272869425,
          0.3781710533183166
        ],
        [
          -0.2701124236400146,
          0.3778760909493538
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2701124236400146,
          0.3778760909493538
        ],
        [
          -0.26941164814414176,
          0.3775386152570592
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.26941164814414176,
          0.3775386152570592
        ],
        [
          -0.2687323093937232,
          0.3771598343168242
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2687323093937232,
          0.3771598343168242
        ],
        [
          -0.2680768392451729,
          0.37674110406610795
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2680768392451729,
          0.37674110406610795
        ],
        [
          -0.26744758411150493,
          0.3762839234505324
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.26744758411150493,
          0.3762839234505324
        ],
        [
          -0.2668467965627837,
          0.3757899290580469
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2668467965627837,
          0.3757899290580469
        ],
        [
          -0.2662766272625081,
          0.3752608892603675
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2662766272625081,
          0.3752608892603675
        ],
        [
          -0.26573911726879385,
          0.37469869788266513
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.26573911726879385,
          0.37469869788266513
        ],
        [
          -0.2652361907279156,
          0.37410536742416356
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2652361907279156,
          0.37410536742416356
        ],
        [
          -0.2647696479863624,
          0.37348302185391374
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2647696479863624,
          0.37348302185391374
        ],
        [
          -0.2643411591460646,
          0.3728338890075365
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2643411591460646,
          0.3728338890075365
        ],
        [
          -0.26395225808586237,
          0.37216029261214895
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.26395225808586237,
          0.37216029261214895
        ],
        [
          -0.26360433697061775,
          0.37146464396802437
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.26360433697061775,
          0.37146464396802437
        ],
        [
          -0.2632986412676253,
          0.37074943331676313
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2632986412676253,
          0.37074943331676313
        ],
        [
          -0.26303626528816293,
          0.3700172209268743
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.26303626528816293,
          0.3700172209268743
        ],
        [
          -0.2628181482701413,
          0.3692706279286786
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2628181482701413,
          0.3692706279286786
        ],
        [
          -0.2626450710158757,
          0.36851232693134217
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2626450710158757,
          0.36851232693134217
        ],
        [
          -0.2625176530970168,
          0.3677450324556295
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2625176530970168,
          0.3677450324556295
        ],
        [
          -0.26243635063664467,
          0.36697149121662354
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.26243635063664467,
          0.36697149121662354
        ],
        [
          -0.2624014546764664,
          0.3661944722911984
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2624014546764664,
          0.3661944722911984
        ],
        [
          -0.2624130901349629,
          0.36541675720544325
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2624130901349629,
          0.36541675720544325
        ],
        [
          -0.26247121536021245,
          0.36464112997752046
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.26247121536021245,
          0.36464112997752046
        ],
        [
          -0.2625756222789942,
          0.3638703671516032
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2625756222789942,
          0.3638703671516032
        ],
        [
          -0.2627259371416363,
          0.36310722785856786
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.2627259371416363,
          0.36310722785856786
        ],
        [
          -0.26292162185994244,
          0.3623544439390219
        ]
      ],
      [
        [
          -0.233,
          0.387
        ],
        [
          -0.233,
          0.455
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.2715439553863448,
          0.335567227413293
        ],
        [
          -0.2773375494602903,
          0.35314519925907334
        ],
        [
          -0.2864560446136552,
          0.335567227413293
        ]
      ],
      [
        [
          -0.27163491861605027,
          0.3354720873339895
        ],
        [
          -0.2864560446136552,
          0.335567227413293
        ],
        [
          -0.2863650813839498,
          0.3354720873339895
        ]
      ],
      [
        [
          -0.27163491861605027,
          0.3354720873339895
        ],
        [
          -0.2715439553863448,
          0.335567227413293
        ],
        [
          -0.2864560446136552,
          0.335567227413293
        ]
      ],
      [
        [
          -0.27144746519706736,
          0.335656757225208
        ],
        [
          -0.2773375494602903,
          0.35314519925907334
        ],
        [
          -0.2715439553863448,
          0.335567227413293
        ]
      ],
      [
        [
          -0.27144746519706736,
          0.335656757225208
        ],
        [
          -0.27656531101574466,
          0.3530523341780619
        ],
        [
          -0.2773375494602903,
          0.35314519925907334
        ]
      ],
      [
        [
          -0.2717200292614297,
          0.3353716775640892
        ],
        [
          -0.2863650813839498,
          0.3354720873339895
        ],
        [
          -0.28627997073857037,
          0.3353716775640892
        ]
      ],
      [
        [
          -0.2717200292614297,
          0.3353716775640892
        ],
        [
          -0.28627997073857037,
          0.3353716775640892
        ],
        [
          -0.28620101735153824,
          0.33526635754450845
        ]
      ],
      [
        [
          -0.2717200292614297,
          0.3353716775640892
        ],
        [
          -0.27163491861605027,
          0.3354720873339895
        ],
        [
          -0.2863650813839498,
          0.3354720873339895
        ]
      ],
      [
        [
          -0.27134579345805304,
          0.335740356276244
        ],
        [
          -0.27656531101574466,
          0.3530523341780619
        ],
        [
          -0.27144746519706736,
          0.335656757225208
        ]
      ],
      [
        [
          -0.27179898264846175,
          0.33526635754450845
        ],
        [
          -0.2717200292614297,
          0.3353716775640892
        ],
        [
          -0.28620101735153824,
          0.33526635754450845
        ]
      ],
      [
        [
          -0.27123930412773994,
          0.3358177253034952
        ],
        [
          -0.27578890106020226,
          0.3530058183803145
        ],
        [
          -0.27656531101574466,
          0.3530523341780619
        ]
      ],
      [
        [
          -0.27123930412773994,
          0.3358177253034952
        ],
        [
          -0.27656531101574466,
          0.3530523341780619
        ],
        [
          -0.27134579345805304,
          0.335740356276244
        ]
      ],
      [
        [
          -0.27187149614451217,
          0.3351565042935831
        ],
        [
          -0.28620101735153824,
          0.33526635754450845
        ],
        [
          -0.2861285038554878,
          0.3351565042935831
        ]
      ],
      [
        [
          -0.27187149614451217,
          0.3351565042935831
        ],
        [
          -0.27179898264846175,
          0.33526635754450845
        ],
        [
          -0.28620101735153824,
          0.33526635754450845
        ]
      ],
      [
        [
          -0.271128378410293,
          0.33588858734592414
        ],
        [
          -0.27578890106020226,
          0.3530058183803145
        ],
        [
          -0.27123930412773994,
          0.3358177253034952
        ]
      ],
      [
        [
          -0.2719373101700848,
          0.3350425110574406
        ],
        [
          -0.2861285038554878,
          0.3351565042935831
        ],
        [
          -0.2860626898299152,
          0.3350425110574406
        ]
      ],
      [
        [
          -0.2719373101700848,
          0.3350425110574406
        ],
        [
          -0.27187149614451217,
          0.3351565042935831
        ],
        [
          -0.2861285038554878,
          0.3351565042935831
        ]
      ],
      [
        [
          -0.2710134133909914,
          0.33595268873581
        ],
        [
          -0.27501109893979786,
          0.3530058183803145
        ],
        [
          -0.27578890106020226,
          0.3530058183803145
        ]
      ],
      [
        [
          -0.2710134133909914,
          0.33595268873581
        ],
        [
          -0.27578890106020226,
          0.3530058183803145
        ],
        [
          -0.271128378410293,
          0.33588858734592414
        ]
      ],
      [
        [
          -0.2719961891280493,
          0.33492478590228103
        ],
        [
          -0.2860626898299152,
          0.3350425110574406
        ],
        [
          -0.2860038108719507,
          0.33492478590228103
        ]
      ],
      [
        [
          -0.2719961891280493,
          0.33492478590228103
        ],
        [
          -0.2860038108719507,
          0.33492478590228103
        ],
        [
          -0.28595207775298276,
          0.33480375025360604
        ]
      ],
      [
        [
          -0.2719961891280493,
          0.33492478590228103
        ],
        [
          -0.2719373101700848,
          0.3350425110574406
        ],
        [
          -0.2860626898299152,
          0.3350425110574406
        ]
      ],
      [
        [
          -0.2708948206147668,
          0.33600980000681374
        ],
        [
          -0.27501109893979786,
          0.3530058183803145
        ],
        [
          -0.2710134133909914,
          0.33595268873581
        ]
      ],
      [
        [
          -0.27204792224701724,
          0.3348037502536061
        ],
        [
          -0.2719961891280493,
          0.33492478590228103
        ],
        [
          -0.28595207775298276,
          0.33480375025360604
        ]
      ],
      [
        [
          -0.270773024612979,
          0.3360597167154074
        ],
        [
          -0.2742346889842554,
          0.35305233417806187
        ],
        [
          -0.27501109893979786,
          0.3530058183803145
        ]
      ],
      [
        [
          -0.270773024612979,
          0.3360597167154074
        ],
        [
          -0.27501109893979786,
          0.3530058183803145
        ],
        [
          -0.2708948206147668,
          0.33600980000681374
        ]
      ],
      [
        [
          -0.27209232433584934,
          0.3346798373876249
        ],
        [
          -0.28595207775298276,
          0.33480375025360604
        ],
        [
          -0.28590767566415065,
          0.3346798373876249
        ]
      ],
      [
        [
          -0.27209232433584934,
          0.3346798373876249
        ],
        [
          -0.28590767566415065,
          0.3346798373876249
        ],
        [
          -0.28587076355340857,
          0.3345534908802379
        ]
      ],
      [
        [
          -0.27209232433584934,
          0.3346798373876249
        ],
        [
          -0.27204792224701724,
          0.3348037502536061
        ],
        [
          -0.28595207775298276,
          0.33480375025360604
        ]
      ],
      [
        [
          -0.27064846138370396,
          0.33610226017272954
        ],
        [
          -0.2742346889842554,
          0.35305233417806187
        ],
        [
          -0.270773024612979,
          0.3360597167154074
        ]
      ],
      [
        [
          -0.2721292364465914,
          0.3345534908802379
        ],
        [
          -0.27209232433584934,
          0.3346798373876249
        ],
        [
          -0.28587076355340857,
          0.3345534908802379
        ]
      ],
      [
        [
          -0.2705215768309741,
          0.3361372780842443
        ],
        [
          -0.2742346889842554,
          0.35305233417806187
        ],
        [
          -0.27064846138370396,
          0.33610226017272954
        ]
      ],
      [
        [
          -0.2705215768309741,
          0.3361372780842443
        ],
        [
          -0.2734624505397098,
          0.3531451992590733
        ],
        [
          -0.2742346889842554,
          0.35305233417806187
        ]
      ],
      [
        [
          -0.27215852644346716,
          0.3344251630191502
        ],
        [
          -0.28587076355340857,
          0.3345534908802379
        ],
        [
          -0.28584147355653283,
          0.3344251630191502
        ]
      ],
      [
        [
          -0.27215852644346716,
          0.3344251630191502
        ],
        [
          -0.2721292364465914,
          0.3345534908802379
        ],
        [
          -0.28587076355340857,
          0.3345534908802379
        ]
      ],
      [
        [
          -0.270392825168557,
          0.336164645094917
        ],
        [
          -0.2734624505397098,
          0.3531451992590733
        ],
        [
          -0.2705215768309741,
          0.3361372780842443
        ]
      ],
      [
        [
          -0.27218008947588945,
          0.3342953131847988
        ],
        [
          -0.27215852644346716,
          0.3344251630191502
        ],
        [
          -0.28584147355653283,
          0.3344251630191502
        ]
      ],
      [
        [
          -0.27218008947588945,
          0.3342953131847988
        ],
        [
          -0.28584147355653283,
          0.3344251630191502
        ],
        [
          -0.28581991052411054,
          0.3342953131847988
        ]
      ],
      [
        [
          -0.27026266729398857,
          0.33618426323795203
        ],
        [
          -0.2734624505397098,
          0.3531451992590733
        ],
        [
          -0.270392825168557,
          0.336164645094917
        ]
      ],
      [
        [
          -0.27026266729398857,
          0.33618426323795203
        ],
        [
          -0.2726971480193692,
          0.3532840811904605
        ],
        [
          -0.2734624505397098,
          0.3531451992590733
        ]
      ],
      [
        [
          -0.2721938483537986,
          0.33416440620589016
        ],
        [
          -0.27218008947588945,
          0.3342953131847988
        ],
        [
          -0.28581991052411054,
          0.3342953131847988
        ]
      ],
      [
        [
          -0.2721938483537986,
          0.33416440620589016
        ],
        [
          -0.28581991052411054,
          0.3342953131847988
        ],
        [
          -0.2858061516462014,
          0.33416440620589016
        ]
      ],
      [
        [
          -0.2721938483537986,
          0.33416440620589016
        ],
        [
          -0.2858061516462014,
          0.33416440620589016
        ],
        [
          -0.2858002461760174,
          0.3340329106954336
        ]
      ],
      [
        [
          -0.2701315691386791,
          0.336196062285489
        ],
        [
          -0.2726971480193692,
          0.3532840811904605
        ],
        [
          -0.27026266729398857,
          0.33618426323795203
        ]
      ],
      [
        [
          -0.2721997538239826,
          0.3340329106954336
        ],
        [
          -0.2721938483537986,
          0.33416440620589016
        ],
        [
          -0.2858002461760174,
          0.3340329106954336
        ]
      ],
      [
        [
          -0.27,
          0.3362
        ],
        [
          -0.2726971480193692,
          0.3532840811904605
        ],
        [
          -0.2701315691386791,
          0.336196062285489
        ]
      ],
      [
        [
          -0.27,
          0.3362
        ],
        [
          -0.27194152100763325,
          0.3534684828109539
        ],
        [
          -0.2726971480193692,
          0.3532840811904605
        ]
      ],
      [
        [
          -0.2721977847463909,
          0.3339012973732289
        ],
        [
          -0.2721997538239826,
          0.3340329106954336
        ],
        [
          -0.2858002461760174,
          0.3340329106954336
        ]
      ],
      [
        [
          -0.2721977847463909,
          0.3339012973732289
        ],
        [
          -0.2858002461760174,
          0.3340329106954336
        ],
        [
          -0.2858022152536091,
          0.3339012973732289
        ]
      ],
      [
        [
          -0.2721977847463909,
          0.3339012973732289
        ],
        [
          -0.2858022152536091,
          0.3339012973732289
        ],
        [
          -0.28581205183018976,
          0.3337700373808112
        ]
      ],
      [
        [
          -0.2698684308613209,
          0.336196062285489
        ],
        [
          -0.27194152100763325,
          0.3534684828109539
        ],
        [
          -0.27,
          0.3362
        ]
      ],
      [
        [
          -0.27218794816981023,
          0.3337700373808112
        ],
        [
          -0.2721977847463909,
          0.3339012973732289
        ],
        [
          -0.28581205183018976,
          0.3337700373808112
        ]
      ],
      [
        [
          -0.26973733270601147,
          0.33618426323795203
        ],
        [
          -0.27194152100763325,
          0.3534684828109539
        ],
        [
          -0.2698684308613209,
          0.336196062285489
        ]
      ],
      [
        [
          -0.26973733270601147,
          0.33618426323795203
        ],
        [
          -0.271198274453092,
          0.3536977440106108
        ],
        [
          -0.27194152100763325,
          0.3534684828109539
        ]
      ],
      [
        [
          -0.27217027930663173,
          0.3336396005948867
        ],
        [
          -0.27218794816981023,
          0.3337700373808112
        ],
        [
          -0.28581205183018976,
          0.3337700373808112
        ]
      ],
      [
        [
          -0.27217027930663173,
          0.3336396005948867
        ],
        [
          -0.28581205183018976,
          0.3337700373808112
        ],
        [
          -0.28582972069336826,
          0.3336396005948867
        ]
      ],
      [
        [
          -0.269607174831443,
          0.336164645094917
        ],
        [
          -0.271198274453092,
          0.3536977440106108
        ],
        [
          -0.26973733270601147,
          0.33618426323795203
        ]
      ],
      [
        [
          -0.2721448414068,
          0.3335104539452961
        ],
        [
          -0.27217027930663173,
          0.3336396005948867
        ],
        [
          -0.28582972069336826,
          0.3336396005948867
        ]
      ],
      [
        [
          -0.2721448414068,
          0.3335104539452961
        ],
        [
          -0.28582972069336826,
          0.3336396005948867
        ],
        [
          -0.2858551585932,
          0.3335104539452961
        ]
      ],
      [
        [
          -0.2694784231690259,
          0.3361372780842443
        ],
        [
          -0.27047006898551196,
          0.353971044093838
        ],
        [
          -0.271198274453092,
          0.3536977440106108
        ]
      ],
      [
        [
          -0.2694784231690259,
          0.3361372780842443
        ],
        [
          -0.271198274453092,
          0.3536977440106108
        ],
        [
          -0.269607174831443,
          0.336164645094917
        ]
      ],
      [
        [
          -0.27211172553139434,
          0.33338305974352683
        ],
        [
          -0.2721448414068,
          0.3335104539452961
        ],
        [
          -0.2858551585932,
          0.3335104539452961
        ]
      ],
      [
        [
          -0.27211172553139434,
          0.33338305974352683
        ],
        [
          -0.2858551585932,
          0.3335104539452961
        ],
        [
          -0.28588827446860565,
          0.33338305974352683
        ]
      ],
      [
        [
          -0.27211172553139434,
          0.33338305974352683
        ],
        [
          -0.28588827446860565,
          0.33338305974352683
        ],
        [
          -0.285928949773346,
          0.3332578740277578
        ]
      ],
      [
        [
          -0.269351538616296,
          0.33610226017272954
        ],
        [
          -0.27047006898551196,
          0.353971044093838
        ],
        [
          -0.2694784231690259,
          0.3361372780842443
        ]
      ],
      [
        [
          -0.269351538616296,
          0.33610226017272954
        ],
        [
          -0.2697595113914718,
          0.35428740471726855
        ],
        [
          -0.27047006898551196,
          0.353971044093838
        ]
      ],
      [
        [
          -0.272071050226654,
          0.3332578740277578
        ],
        [
          -0.27211172553139434,
          0.33338305974352683
        ],
        [
          -0.285928949773346,
          0.3332578740277578
        ]
      ],
      [
        [
          -0.26922697538702106,
          0.3360597167154074
        ],
        [
          -0.2697595113914718,
          0.35428740471726855
        ],
        [
          -0.269351538616296,
          0.33610226017272954
        ]
      ],
      [
        [
          -0.2720229610996132,
          0.3331353449303614
        ],
        [
          -0.285928949773346,
          0.3332578740277578
        ],
        [
          -0.2859770389003868,
          0.3331353449303614
        ]
      ],
      [
        [
          -0.2720229610996132,
          0.3331353449303614
        ],
        [
          -0.272071050226654,
          0.3332578740277578
        ],
        [
          -0.285928949773346,
          0.3332578740277578
        ]
      ],
      [
        [
          -0.2691051793852332,
          0.33600980000681374
        ],
        [
          -0.2697595113914718,
          0.35428740471726855
        ],
        [
          -0.26922697538702106,
          0.3360597167154074
        ]
      ],
      [
        [
          -0.2691051793852332,
          0.33600980000681374
        ],
        [
          -0.2690691452827432,
          0.35464569339197727
        ],
        [
          -0.2697595113914718,
          0.35428740471726855
        ]
      ],
      [
        [
          -0.27196763029686594,
          0.33301591107370565
        ],
        [
          -0.2720229610996132,
          0.3331353449303614
        ],
        [
          -0.2859770389003868,
          0.3331353449303614
        ]
      ],
      [
        [
          -0.27196763029686594,
          0.33301591107370565
        ],
        [
          -0.2859770389003868,
          0.3331353449303614
        ],
        [
          -0.28603236970313406,
          0.3330159110737056
        ]
      ],
      [
        [
          -0.27196763029686594,
          0.33301591107370565
        ],
        [
          -0.28603236970313406,
          0.3330159110737056
        ],
        [
          -0.28609474411167424,
          0.3329
        ]
      ],
      [
        [
          -0.2689865866090086,
          0.33595268873581
        ],
        [
          -0.2690691452827432,
          0.35464569339197727
        ],
        [
          -0.2691051793852332,
          0.33600980000681374
        ]
      ],
      [
        [
          -0.27190525588832576,
          0.33290000000000003
        ],
        [
          -0.27196763029686594,
          0.33301591107370565
        ],
        [
          -0.28609474411167424,
          0.3329
        ]
      ],
      [
        [
          -0.268871621589707,
          0.33588858734592414
        ],
        [
          -0.26840144199082117,
          0.35504462753749744
        ],
        [
          -0.2690691452827432,
          0.35464569339197727
        ]
      ],
      [
        [
          -0.268871621589707,
          0.33588858734592414
        ],
        [
          -0.2690691452827432,
          0.35464569339197727
        ],
        [
          -0.2689865866090086,
          0.33595268873581
        ]
      ],
      [
        [
          -0.26876069587226004,
          0.3358177253034952
        ],
        [
          -0.26840144199082117,
          0.35504462753749744
        ],
        [
          -0.268871621589707,
          0.33588858734592414
        ]
      ],
      [
        [
          -0.26865420654194694,
          0.335740356276244
        ],
        [
          -0.26775879172019784,
          0.35548277907312564
        ],
        [
          -0.26840144199082117,
          0.35504462753749744
        ]
      ],
      [
        [
          -0.26865420654194694,
          0.335740356276244
        ],
        [
          -0.26840144199082117,
          0.35504462753749744
        ],
        [
          -0.26876069587226004,
          0.3358177253034952
        ]
      ],
      [
        [
          -0.2685525348029327,
          0.335656757225208
        ],
        [
          -0.26775879172019784,
          0.35548277907312564
        ],
        [
          -0.26865420654194694,
          0.335740356276244
        ]
      ],
      [
        [
          -0.2684560446136552,
          0.335567227413293
        ],
        [
          -0.26714349499205164,
          0.35595857953008014
        ],
        [
          -0.26775879172019784,
          0.35548277907312564
        ]
      ],
      [
        [
          -0.2684560446136552,
          0.335567227413293
        ],
        [
          -0.26775879172019784,
          0.35548277907312564
        ],
        [
          -0.2685525348029327,
          0.335656757225208
        ]
      ],
      [
        [
          -0.26836508138394977,
          0.3354720873339895
        ],
        [
          -0.26714349499205164,
          0.35595857953008014
        ],
        [
          -0.2684560446136552,
          0.335567227413293
        ]
      ],
      [
        [
          -0.26836508138394977,
          0.3354720873339895
        ],
        [
          -0.26655775440897805,
          0.35647032566621223
        ],
        [
          -0.26714349499205164,
          0.35595857953008014
        ]
      ],
      [
        [
          -0.26827997073857035,
          0.3353716775640892
        ],
        [
          -0.26655775440897805,
          0.35647032566621223
        ],
        [
          -0.26836508138394977,
          0.3354720873339895
        ]
      ],
      [
        [
          -0.2682010173515383,
          0.33526635754450845
        ],
        [
          -0.2660036667702439,
          0.3570161855631707
        ],
        [
          -0.26655775440897805,
          0.35647032566621223
        ]
      ],
      [
        [
          -0.2682010173515383,
          0.33526635754450845
        ],
        [
          -0.26655775440897805,
          0.35647032566621223
        ],
        [
          -0.26827997073857035,
          0.3353716775640892
        ]
      ],
      [
        [
          -0.26812850385548787,
          0.3351565042935831
        ],
        [
          -0.2660036667702439,
          0.3570161855631707
        ],
        [
          -0.2682010173515383,
          0.33526635754450845
        ]
      ],
      [
        [
          -0.2680626898299152,
          0.3350425110574406
        ],
        [
          -0.2654832155657905,
          0.35759420518419455
        ],
        [
          -0.2660036667702439,
          0.3570161855631707
        ]
      ],
      [
        [
          -0.2680626898299152,
          0.3350425110574406
        ],
        [
          -0.2660036667702439,
          0.3570161855631707
        ],
        [
          -0.26812850385548787,
          0.3351565042935831
        ]
      ],
      [
        [
          -0.2680038108719507,
          0.33492478590228103
        ],
        [
          -0.2654832155657905,
          0.35759420518419455
        ],
        [
          -0.2680626898299152,
          0.3350425110574406
        ]
      ],
      [
        [
          -0.2680038108719507,
          0.33492478590228103
        ],
        [
          -0.26499826387585435,
          0.3582023153690571
        ],
        [
          -0.2654832155657905,
          0.35759420518419455
        ]
      ],
      [
        [
          -0.26795207775298274,
          0.33480375025360604
        ],
        [
          -0.26499826387585435,
          0.3582023153690571
        ],
        [
          -0.2680038108719507,
          0.33492478590228103
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.27190525588832576,
          0.33290000000000003
        ],
        [
          -0.28609474411167424,
          0.3329
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.28609474411167424,
          0.3329
        ],
        [
          -0.2861639388418131,
          0.33278802664080537
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2861639388418131,
          0.33278802664080537
        ],
        [
          -0.28623970619437533,
          0.3326803918316866
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.28623970619437533,
          0.3326803918316866
        ],
        [
          -0.28632177494190303,
          0.33257748087732525
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.28632177494190303,
          0.33257748087732525
        ],
        [
          -0.28640985129957974,
          0.33247966217222885
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.28640985129957974,
          0.33247966217222885
        ],
        [
          -0.286503619976904,
          0.33238728588197436
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.286503619976904,
          0.33238728588197436
        ],
        [
          -0.2866027453063472,
          0.33230068268970586
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2866027453063472,
          0.33230068268970586
        ],
        [
          -0.2867068724449566,
          0.33222016261237514
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2867068724449566,
          0.33222016261237514
        ],
        [
          -0.28681562864460053,
          0.3321460138909611
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.28681562864460053,
          0.3321460138909611
        ],
        [
          -0.28692862458631035,
          0.33207850195864236
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.28692862458631035,
          0.33207850195864236
        ],
        [
          -0.2870454557739414,
          0.33201786849061465
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2870454557739414,
          0.33201786849061465
        ],
        [
          -0.28716570398216357,
          0.3319643305389572
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.28716570398216357,
          0.3319643305389572
        ],
        [
          -0.2872889387536002,
          0.3319180797556418
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2872889387536002,
          0.3319180797556418
        ],
        [
          -0.2874147189397533,
          0.3318792817064691
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2688156286446005,
          0.3321460138909611
        ],
        [
          -0.2689286245863104,
          0.33207850195864236
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2874147189397533,
          0.3318792817064691
        ],
        [
          -0.28754259428020096,
          0.3318480752783856
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2689286245863104,
          0.33207850195864236
        ],
        [
          -0.2690454557739414,
          0.33201786849061465
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.28754259428020096,
          0.3318480752783856
        ],
        [
          -0.2876721070144124,
          0.3318245721823047
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2690454557739414,
          0.33201786849061465
        ],
        [
          -0.26916570398216355,
          0.3319643305389572
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2876721070144124,
          0.3318245721823047
        ],
        [
          -0.2878027935204125,
          0.33180885655321046
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.26916570398216355,
          0.3319643305389572
        ],
        [
          -0.26928893875360016,
          0.3319180797556418
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2878027935204125,
          0.33180885655321046
        ],
        [
          -0.2879341859744273,
          0.3318009846489763
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.26928893875360016,
          0.3319180797556418
        ],
        [
          -0.2694147189397533,
          0.3318792817064691
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2879341859744273,
          0.3318009846489763
        ],
        [
          -0.2880658140255727,
          0.3318009846489763
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2694147189397533,
          0.3318792817064691
        ],
        [
          -0.26954259428020094,
          0.3318480752783856
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2880658140255727,
          0.3318009846489763
        ],
        [
          -0.2881972064795876,
          0.33180885655321046
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.26954259428020094,
          0.3318480752783856
        ],
        [
          -0.2696721070144124,
          0.3318245721823047
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2881972064795876,
          0.33180885655321046
        ],
        [
          -0.2883278929855876,
          0.3318245721823047
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2696721070144124,
          0.3318245721823047
        ],
        [
          -0.2698027935204125,
          0.33180885655321046
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2883278929855876,
          0.3318245721823047
        ],
        [
          -0.2884574057197991,
          0.3318480752783856
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2698027935204125,
          0.33180885655321046
        ],
        [
          -0.26993418597442737,
          0.3318009846489763
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2884574057197991,
          0.3318480752783856
        ],
        [
          -0.2885852810602467,
          0.3318792817064691
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.26993418597442737,
          0.3318009846489763
        ],
        [
          -0.2700658140255727,
          0.3318009846489763
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2885852810602467,
          0.3318792817064691
        ],
        [
          -0.28871106124639984,
          0.3319180797556418
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2700658140255727,
          0.3318009846489763
        ],
        [
          -0.27019720647958756,
          0.33180885655321046
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.28871106124639984,
          0.3319180797556418
        ],
        [
          -0.28883429601783644,
          0.3319643305389572
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.27019720647958756,
          0.33180885655321046
        ],
        [
          -0.27032789298558757,
          0.3318245721823047
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.28883429601783644,
          0.3319643305389572
        ],
        [
          -0.28895454422605865,
          0.33201786849061465
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.27032789298558757,
          0.3318245721823047
        ],
        [
          -0.2704574057197991,
          0.3318480752783856
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.28895454422605865,
          0.33201786849061465
        ],
        [
          -0.2890713754136896,
          0.33207850195864236
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2704574057197991,
          0.3318480752783856
        ],
        [
          -0.2705852810602467,
          0.3318792817064691
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2705852810602467,
          0.3318792817064691
        ],
        [
          -0.2707110612463998,
          0.3319180797556418
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2707110612463998,
          0.3319180797556418
        ],
        [
          -0.27083429601783643,
          0.3319643305389572
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.27083429601783643,
          0.3319643305389572
        ],
        [
          -0.27095454422605864,
          0.33201786849061465
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.27095454422605864,
          0.33201786849061465
        ],
        [
          -0.27107137541368964,
          0.33207850195864236
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.27107137541368964,
          0.33207850195864236
        ],
        [
          -0.27118437135539947,
          0.3321460138909611
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.27118437135539947,
          0.3321460138909611
        ],
        [
          -0.2712931275550434,
          0.33222016261237514
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2712931275550434,
          0.33222016261237514
        ],
        [
          -0.27139725469365283,
          0.33230068268970586
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.27139725469365283,
          0.33230068268970586
        ],
        [
          -0.27149638002309606,
          0.33238728588197436
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.27149638002309606,
          0.33238728588197436
        ],
        [
          -0.2715901487004203,
          0.3324796621722289
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.2715901487004203,
          0.3324796621722289
        ],
        [
          -0.27167822505809697,
          0.33257748087732525
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.27167822505809697,
          0.33257748087732525
        ],
        [
          -0.27176029380562466,
          0.33268039183168663
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.27176029380562466,
          0.33268039183168663
        ],
        [
          -0.27183606115818687,
          0.3327880266408054
        ]
      ],
      [
        [
          -0.278,
          0.321
        ],
        [
          -0.27183606115818687,
          0.3327880266408054
        ],
        [
          -0.27190525588832576,
          0.33290000000000003
        ]
      ],
      [
        [
          -0.14,
          0.455
        ],
        [
          -0.253,
          0.482
        ],
        [
          -0.233,
          0.455
        ]
      ],
      [
        [
          -0.107,
          0.482
        ],
        [
          -0.253,
          0.482
        ],
        [
          -0.14,
          0.455
        ]
      ],
      [
        [
          -0.278,
          0.288
        ],
        [
          -0.278,
          0.321
        ],
        [
          -0.2890713754136896,
          0.33207850195864236
        ]
      ],
      [
        [
          -0.278,
          0.288
        ],
        [
          -0.2890713754136896,
          0.33207850195864236
        ],
        [
          -0.2891843713553995,
          0.3321460138909611
        ]
      ],
      [
        [
          -0.278,
          0.288
        ],
        [
          -0.2891843713553995,
          0.3321460138909611
        ],
        [
          -0.28929312755504344,
          0.33222016261237514
        ]
      ],
      [
        [
          -0.278,
          0.288
        ],
        [
          -0.28929312755504344,
          0.33222016261237514
        ],
        [
          -0.28939725469365285,
          0.33230068268970586
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.278,
          0.288
        ],
        [
          -0.28939725469365285,
          0.33230068268970586
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.28939725469365285,
          0.33230068268970586
        ],
        [
          -0.289496380023096,
          0.33238728588197436
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.289496380023096,
          0.33238728588197436
        ],
        [
          -0.28959014870042027,
          0.3324796621722289
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.28959014870042027,
          0.3324796621722289
        ],
        [
          -0.289678225058097,
          0.33257748087732525
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.289678225058097,
          0.33257748087732525
        ],
        [
          -0.2897602938056247,
          0.33268039183168663
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.2897602938056247,
          0.33268039183168663
        ],
        [
          -0.28983606115818683,
          0.3327880266408054
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.28983606115818683,
          0.3327880266408054
        ],
        [
          -0.2899052558883258,
          0.33290000000000003
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.2899052558883258,
          0.33290000000000003
        ],
        [
          -0.28996763029686595,
          0.33301591107370565
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.29019975382398255,
          0.3340329106954336
        ],
        [
          -0.296,
          0.397
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.28996763029686595,
          0.33301591107370565
        ],
        [
          -0.29002296109961323,
          0.3331353449303614
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.29002296109961323,
          0.3331353449303614
        ],
        [
          -0.29007105022665397,
          0.3332578740277578
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.29007105022665397,
          0.3332578740277578
        ],
        [
          -0.29011172553139436,
          0.33338305974352683
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.29011172553139436,
          0.33338305974352683
        ],
        [
          -0.2901448414068,
          0.3335104539452961
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.2901448414068,
          0.3335104539452961
        ],
        [
          -0.29017027930663175,
          0.3336396005948867
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.29017027930663175,
          0.3336396005948867
        ],
        [
          -0.29018794816981025,
          0.3337700373808112
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.29018794816981025,
          0.3337700373808112
        ],
        [
          -0.2901977847463909,
          0.3339012973732289
        ]
      ],
      [
        [
          -0.296,
          0.267
        ],
        [
          -0.2901977847463909,
          0.3339012973732289
        ],
        [
          -0.29019975382398255,
          0.3340329106954336
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.2688156286446005,
          0.3321460138909611
        ],
        [
          -0.278,
          0.321
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.233,
          0.387
        ],
        [
          -0.26292162185994244,
          0.3623544439390219
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26292162185994244,
          0.3623544439390219
        ],
        [
          -0.26316197593340823,
          0.3616147101640232
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26316197593340823,
          0.3616147101640232
        ],
        [
          -0.2634461389568311,
          0.36089067458849894
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26795207775298274,
          0.33480375025360604
        ],
        [
          -0.26790767566415064,
          0.3346798373876249
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26790767566415064,
          0.3346798373876249
        ],
        [
          -0.26787076355340855,
          0.3345534908802379
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.2634461389568311,
          0.36089067458849894
        ],
        [
          -0.2637730937003376,
          0.36018492907189675
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26787076355340855,
          0.3345534908802379
        ],
        [
          -0.2678414735565328,
          0.3344251630191502
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.2637730937003376,
          0.36018492907189675
        ],
        [
          -0.2641416697508023,
          0.35949999999999993
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.2641416697508023,
          0.35949999999999993
        ],
        [
          -0.26455054770162306,
          0.35883833924112263
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.2678414735565328,
          0.3344251630191502
        ],
        [
          -0.2678199105241105,
          0.3342953131847988
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26455054770162306,
          0.35883833924112263
        ],
        [
          -0.26499826387585435,
          0.3582023153690571
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.2678199105241105,
          0.3342953131847988
        ],
        [
          -0.26780615164620136,
          0.33416440620589016
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26780615164620136,
          0.33416440620589016
        ],
        [
          -0.26780024617601744,
          0.3340329106954336
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26780024617601744,
          0.3340329106954336
        ],
        [
          -0.26780221525360914,
          0.3339012973732289
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26780221525360914,
          0.3339012973732289
        ],
        [
          -0.26781205183018975,
          0.3337700373808112
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26781205183018975,
          0.3337700373808112
        ],
        [
          -0.26782972069336825,
          0.3336396005948867
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26782972069336825,
          0.3336396005948867
        ],
        [
          -0.26785515859319997,
          0.3335104539452961
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26785515859319997,
          0.3335104539452961
        ],
        [
          -0.26788827446860564,
          0.33338305974352683
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26788827446860564,
          0.33338305974352683
        ],
        [
          -0.267928949773346,
          0.3332578740277578
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.267928949773346,
          0.3332578740277578
        ],
        [
          -0.26797703890038677,
          0.3331353449303614
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26797703890038677,
          0.3331353449303614
        ],
        [
          -0.26803236970313404,
          0.3330159110737056
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26803236970313404,
          0.3330159110737056
        ],
        [
          -0.2680947441116742,
          0.3329
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.2680947441116742,
          0.3329
        ],
        [
          -0.26816393884181317,
          0.33278802664080537
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26816393884181317,
          0.33278802664080537
        ],
        [
          -0.26823970619437537,
          0.3326803918316866
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26823970619437537,
          0.3326803918316866
        ],
        [
          -0.268321774941903,
          0.33257748087732525
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.268321774941903,
          0.33257748087732525
        ],
        [
          -0.2684098512995798,
          0.33247966217222885
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.2684098512995798,
          0.33247966217222885
        ],
        [
          -0.268503619976904,
          0.33238728588197436
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.268503619976904,
          0.33238728588197436
        ],
        [
          -0.26860274530634726,
          0.33230068268970586
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26860274530634726,
          0.33230068268970586
        ],
        [
          -0.26870687244495656,
          0.33222016261237514
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26870687244495656,
          0.33222016261237514
        ],
        [
          -0.2688156286446005,
          0.3321460138909611
        ]
      ],
      [
        [
          -0.232,
          0.321
        ],
        [
          -0.26499826387585435,
          0.3582023153690571
        ],
        [
          -0.26795207775298274,
          0.33480375025360604
        ]
      ],
      [
        [
          -0.208,
          0.321
        ],
        [
          -0.233,
          0.387
        ],
        [
          -0.232,
          0.321
        ]
      ],
      [
        [
          -0.183,
          0.321
        ],
        [
          -0.14,
          0.387
        ],
        [
          -0.233,
          0.387
        ]
      ],
      [
        [
          -0.183,
          0.321
        ],
        [
          -0.233,
          0.387
        ],
        [
          -0.208,
          0.321
        ]
      ],
      [
        [
          -0.168,
          0.321
        ],
        [
          -0.14,
          0.387
        ],
        [
          -0.183,
          0.321
        ]
      ],
      [
        [
          -0.10151673273120614,
          0.37469869788266513
        ],
        [
          -0.1009792227374919,
          0.3752608892603675
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.10040905343721628,
          0.3757899290580469
        ],
        [
          -0.14,
          0.387
        ],
        [
          -0.1009792227374919,
          0.3752608892603675
        ]
      ],
      [
        [
          -0.10201965927208438,
          0.37410536742416356
        ],
        [
          -0.10151673273120614,
          0.37469869788266513
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.09980826588849509,
          0.3762839234505324
        ],
        [
          -0.14,
          0.387
        ],
        [
          -0.10040905343721628,
          0.3757899290580469
        ]
      ],
      [
        [
          -0.1024862020136376,
          0.3734830218539138
        ],
        [
          -0.10201965927208438,
          0.37410536742416356
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.0991790107548271,
          0.37674110406610795
        ],
        [
          -0.14,
          0.387
        ],
        [
          -0.09980826588849509,
          0.3762839234505324
        ]
      ],
      [
        [
          -0.10291469085393541,
          0.37283388900753656
        ],
        [
          -0.1024862020136376,
          0.3734830218539138
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.0985235406062768,
          0.3771598343168242
        ],
        [
          -0.14,
          0.387
        ],
        [
          -0.0991790107548271,
          0.37674110406610795
        ]
      ],
      [
        [
          -0.10330359191413759,
          0.372160292612149
        ],
        [
          -0.10291469085393541,
          0.37283388900753656
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.09784420185585825,
          0.3775386152570592
        ],
        [
          -0.14,
          0.387
        ],
        [
          -0.0985235406062768,
          0.3771598343168242
        ]
      ],
      [
        [
          -0.10365151302938225,
          0.37146464396802437
        ],
        [
          -0.10330359191413759,
          0.372160292612149
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.09714342635998542,
          0.3778760909493538
        ],
        [
          -0.14,
          0.387
        ],
        [
          -0.09784420185585825,
          0.3775386152570592
        ]
      ],
      [
        [
          -0.10395720873237466,
          0.37074943331676313
        ],
        [
          -0.10365151302938225,
          0.37146464396802437
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.09642372271305749,
          0.3781710533183166
        ],
        [
          -0.14,
          0.387
        ],
        [
          -0.09714342635998542,
          0.3778760909493538
        ]
      ],
      [
        [
          -0.10421958471183698,
          0.37001722092687434
        ],
        [
          -0.10395720873237466,
          0.37074943331676313
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.09568766726734179,
          0.37842244647521983
        ],
        [
          -0.14,
          0.387
        ],
        [
          -0.09642372271305749,
          0.3781710533183166
        ]
      ],
      [
        [
          -0.09568766726734179,
          0.37842244647521983
        ],
        [
          -0.14,
          0.455
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.10443770172985865,
          0.36927062792867865
        ],
        [
          -0.10421958471183698,
          0.37001722092687434
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.09493789491030151,
          0.37862937049780726
        ],
        [
          -0.14,
          0.455
        ],
        [
          -0.09568766726734179,
          0.37842244647521983
        ]
      ],
      [
        [
          -0.10461077898412424,
          0.3685123269313422
        ],
        [
          -0.10443770172985865,
          0.36927062792867865
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.09417708963238232,
          0.3787910846517822
        ],
        [
          -0.14,
          0.455
        ],
        [
          -0.09493789491030151,
          0.37862937049780726
        ]
      ],
      [
        [
          -0.10473819690298315,
          0.36774503245562956
        ],
        [
          -0.10461077898412424,
          0.3685123269313422
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.09340797491902322,
          0.37890701004244387
        ],
        [
          -0.14,
          0.455
        ],
        [
          -0.09417708963238232,
          0.3787910846517822
        ]
      ],
      [
        [
          -0.10481949936335534,
          0.3669714912166236
        ],
        [
          -0.10473819690298315,
          0.36774503245562956
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.0926333040012855,
          0.37897673168698054
        ],
        [
          -0.14,
          0.455
        ],
        [
          -0.09340797491902322,
          0.37890701004244387
        ]
      ],
      [
        [
          -0.10485439532353355,
          0.36619447229119845
        ],
        [
          -0.10481949936335534,
          0.3669714912166236
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.09185585,
          0.379
        ],
        [
          -0.14,
          0.455
        ],
        [
          -0.0926333040012855,
          0.37897673168698054
        ]
      ],
      [
        [
          -0.09185585,
          0.379
        ],
        [
          -0.107,
          0.482
        ],
        [
          -0.14,
          0.455
        ]
      ],
      [
        [
          -0.10484275986503709,
          0.36541675720544337
        ],
        [
          -0.10485439532353355,
          0.36619447229119845
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.09107839599871456,
          0.37897673168698054
        ],
        [
          -0.107,
          0.482
        ],
        [
          -0.09185585,
          0.379
        ]
      ],
      [
        [
          -0.10478463463978757,
          0.3646411299775206
        ],
        [
          -0.10484275986503709,
          0.36541675720544337
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.09030372508097684,
          0.37890701004244387
        ],
        [
          -0.107,
          0.482
        ],
        [
          -0.09107839599871456,
          0.37897673168698054
        ]
      ],
      [
        [
          -0.1046802277210058,
          0.36387036715160326
        ],
        [
          -0.10478463463978757,
          0.3646411299775206
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.08953461036761773,
          0.3787910846517822
        ],
        [
          -0.107,
          0.482
        ],
        [
          -0.09030372508097684,
          0.37890701004244387
        ]
      ],
      [
        [
          -0.10452991285836373,
          0.36310722785856797
        ],
        [
          -0.1046802277210058,
          0.36387036715160326
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.08877380508969852,
          0.37862937049780726
        ],
        [
          -0.107,
          0.482
        ],
        [
          -0.08953461036761773,
          0.3787910846517822
        ]
      ],
      [
        [
          -0.10433422814005758,
          0.362354443939022
        ],
        [
          -0.10452991285836373,
          0.36310722785856797
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.08802403273265824,
          0.37842244647521983
        ],
        [
          -0.107,
          0.482
        ],
        [
          -0.08877380508969852,
          0.37862937049780726
        ]
      ],
      [
        [
          -0.10409387406659176,
          0.3616147101640233
        ],
        [
          -0.10433422814005758,
          0.362354443939022
        ],
        [
          -0.14,
          0.387
        ]
      ],
      [
        [
          -0.10409387406659176,
          0.3616147101640233
        ],
        [
          -0.14,
          0.387
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.08728797728694256,
          0.3781710533183166
        ],
        [
          -0.107,
          0.482
        ],
        [
          -0.08802403273265824,
          0.37842244647521983
        ]
      ],
      [
        [
          -0.10380971104316888,
          0.36089067458849905
        ],
        [
          -0.10409387406659176,
          0.3616147101640233
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.0865682736400146,
          0.3778760909493538
        ],
        [
          -0.107,
          0.482
        ],
        [
          -0.08728797728694256,
          0.3781710533183166
        ]
      ],
      [
        [
          -0.10348275629966242,
          0.36018492907189686
        ],
        [
          -0.10380971104316888,
          0.36089067458849905
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.08586749814414178,
          0.3775386152570592
        ],
        [
          -0.107,
          0.482
        ],
        [
          -0.0865682736400146,
          0.3778760909493538
        ]
      ],
      [
        [
          -0.10311418024919775,
          0.35950000000000004
        ],
        [
          -0.10348275629966242,
          0.36018492907189686
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.10270530229837699,
          0.35883833924112274
        ],
        [
          -0.10311418024919775,
          0.35950000000000004
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.218,
          0.243
        ],
        [
          -0.208,
          0.321
        ],
        [
          -0.232,
          0.321
        ]
      ],
      [
        [
          -0.218,
          0.243
        ],
        [
          -0.278,
          0.288
        ],
        [
          -0.296,
          0.267
        ]
      ],
      [
        [
          -0.10225758612414575,
          0.3582023153690572
        ],
        [
          -0.10270530229837699,
          0.35883833924112274
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.10177263443420953,
          0.35759420518419466
        ],
        [
          -0.10225758612414575,
          0.3582023153690572
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.10125218322975615,
          0.35701618556317083
        ],
        [
          -0.10177263443420953,
          0.35759420518419466
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.10069809559102202,
          0.35647032566621234
        ],
        [
          -0.10125218322975615,
          0.35701618556317083
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.10011235500794839,
          0.35595857953008025
        ],
        [
          -0.10069809559102202,
          0.35647032566621234
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.09949705827980224,
          0.35548277907312575
        ],
        [
          -0.10011235500794839,
          0.35595857953008025
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.09885440800917895,
          0.35504462753749755
        ],
        [
          -0.09949705827980224,
          0.35548277907312575
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.09818670471725686,
          0.3546456933919774
        ],
        [
          -0.09885440800917895,
          0.35504462753749755
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.09749633860852834,
          0.3542874047172686
        ],
        [
          -0.09818670471725686,
          0.3546456933919774
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.09678578101448815,
          0.35397104409383806
        ],
        [
          -0.09749633860852834,
          0.3542874047172686
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.09605757554690807,
          0.3536977440106109
        ],
        [
          -0.09678578101448815,
          0.35397104409383806
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.09531432899236687,
          0.3534684828109539
        ],
        [
          -0.09605757554690807,
          0.3536977440106109
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.192,
          0.244
        ],
        [
          -0.208,
          0.321
        ],
        [
          -0.218,
          0.243
        ]
      ],
      [
        [
          -0.183,
          0.244
        ],
        [
          -0.168,
          0.321
        ],
        [
          -0.183,
          0.321
        ]
      ],
      [
        [
          -0.209,
          0.207
        ],
        [
          -0.183,
          0.244
        ],
        [
          -0.192,
          0.244
        ]
      ],
      [
        [
          -0.209,
          0.207
        ],
        [
          -0.192,
          0.244
        ],
        [
          -0.218,
          0.243
        ]
      ],
      [
        [
          -0.209,
          0.207
        ],
        [
          -0.218,
          0.243
        ],
        [
          -0.296,
          0.267
        ]
      ],
      [
        [
          -0.168,
          0.244
        ],
        [
          -0.183,
          0.244
        ],
        [
          -0.209,
          0.207
        ]
      ],
      [
        [
          -0.168,
          0.244
        ],
        [
          -0.168,
          0.321
        ],
        [
          -0.183,
          0.244
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.08586749814414178,
          0.3775386152570592
        ],
        [
          -0.08518815939372322,
          0.3771598343168242
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.08518815939372322,
          0.3771598343168242
        ],
        [
          -0.08453268924517292,
          0.37674110406610795
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.08453268924517292,
          0.37674110406610795
        ],
        [
          -0.08390343411150492,
          0.3762839234505324
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.08390343411150492,
          0.3762839234505324
        ],
        [
          -0.08330264656278373,
          0.3757899290580469
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.08330264656278373,
          0.3757899290580469
        ],
        [
          -0.08273247726250811,
          0.3752608892603675
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.08273247726250811,
          0.3752608892603675
        ],
        [
          -0.08219496726879387,
          0.37469869788266513
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.08219496726879387,
          0.37469869788266513
        ],
        [
          -0.08169204072791561,
          0.37410536742416356
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.08169204072791561,
          0.37410536742416356
        ],
        [
          -0.0812254979863624,
          0.37348302185391374
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.0812254979863624,
          0.37348302185391374
        ],
        [
          -0.08079700914606458,
          0.3728338890075365
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.08079700914606458,
          0.3728338890075365
        ],
        [
          -0.0804081080858624,
          0.37216029261214895
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.0804081080858624,
          0.37216029261214895
        ],
        [
          -0.08006018697061776,
          0.37146464396802437
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.08006018697061776,
          0.37146464396802437
        ],
        [
          -0.07975449126762534,
          0.37074943331676313
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.07975449126762534,
          0.37074943331676313
        ],
        [
          -0.07949211528816301,
          0.3700172209268743
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.07949211528816301,
          0.3700172209268743
        ],
        [
          -0.07927399827014134,
          0.3692706279286786
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.07927399827014134,
          0.3692706279286786
        ],
        [
          -0.07910092101587575,
          0.36851232693134217
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.07910092101587575,
          0.36851232693134217
        ],
        [
          -0.07897350309701684,
          0.3677450324556295
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.07897350309701684,
          0.3677450324556295
        ],
        [
          -0.07889220063664466,
          0.36697149121662354
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.07889220063664466,
          0.36697149121662354
        ],
        [
          -0.07885730467646644,
          0.3661944722911984
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.07885730467646644,
          0.3661944722911984
        ],
        [
          -0.07886894013496291,
          0.36541675720544325
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.07886894013496291,
          0.36541675720544325
        ],
        [
          -0.07892706536021245,
          0.36464112997752046
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.07892706536021245,
          0.36464112997752046
        ],
        [
          -0.07903147227899424,
          0.3638703671516032
        ]
      ],
      [
        [
          -0.014,
          0.386
        ],
        [
          -0.107,
          0.482
        ],
        [
          -0.08586749814414178,
          0.3775386152570592
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.09531432899236687,
          0.3534684828109539
        ],
        [
          -0.168,
          0.321
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.014,
          0.386
        ],
        [
          -0.07903147227899424,
          0.3638703671516032
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.07903147227899424,
          0.3638703671516032
        ],
        [
          -0.0791817871416363,
          0.36310722785856786
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.0791817871416363,
          0.36310722785856786
        ],
        [
          -0.07937747185994246,
          0.3623544439390219
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.07937747185994246,
          0.3623544439390219
        ],
        [
          -0.07961782593340827,
          0.3616147101640232
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.07961782593340827,
          0.3616147101640232
        ],
        [
          -0.07990198895683116,
          0.36089067458849894
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.07990198895683116,
          0.36089067458849894
        ],
        [
          -0.08022894370033763,
          0.36018492907189675
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.08022894370033763,
          0.36018492907189675
        ],
        [
          -0.08059751975080232,
          0.35949999999999993
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.08059751975080232,
          0.35949999999999993
        ],
        [
          -0.08100639770162309,
          0.35883833924112263
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.08100639770162309,
          0.35883833924112263
        ],
        [
          -0.08145411387585434,
          0.3582023153690571
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.08145411387585434,
          0.3582023153690571
        ],
        [
          -0.08193906556579057,
          0.35759420518419455
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.08193906556579057,
          0.35759420518419455
        ],
        [
          -0.08245951677024395,
          0.3570161855631707
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.08245951677024395,
          0.3570161855631707
        ],
        [
          -0.08301360440897809,
          0.35647032566621223
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.08301360440897809,
          0.35647032566621223
        ],
        [
          -0.08359934499205172,
          0.35595857953008014
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.08359934499205172,
          0.35595857953008014
        ],
        [
          -0.08421464172019791,
          0.35548277907312564
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.08421464172019791,
          0.35548277907312564
        ],
        [
          -0.08485729199082118,
          0.35504462753749744
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.08485729199082118,
          0.35504462753749744
        ],
        [
          -0.08552499528274328,
          0.35464569339197727
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.08552499528274328,
          0.35464569339197727
        ],
        [
          -0.0862153613914718,
          0.35428740471726855
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.0862153613914718,
          0.35428740471726855
        ],
        [
          -0.086925918985512,
          0.353971044093838
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.086925918985512,
          0.353971044093838
        ],
        [
          -0.08765412445309208,
          0.3536977440106108
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.08765412445309208,
          0.3536977440106108
        ],
        [
          -0.0883973710076333,
          0.3534684828109539
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.0883973710076333,
          0.3534684828109539
        ],
        [
          -0.08915299801936921,
          0.3532840811904605
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.08915299801936921,
          0.3532840811904605
        ],
        [
          -0.08991830053970981,
          0.3531451992590733
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.08991830053970981,
          0.3531451992590733
        ],
        [
          -0.09069053898425544,
          0.35305233417806187
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.09069053898425544,
          0.35305233417806187
        ],
        [
          -0.0914669489397979,
          0.3530058183803145
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.0914669489397979,
          0.3530058183803145
        ],
        [
          -0.09224475106020226,
          0.3530058183803145
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.09224475106020226,
          0.3530058183803145
        ],
        [
          -0.09302116101574473,
          0.3530523341780619
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.09302116101574473,
          0.3530523341780619
        ],
        [
          -0.09379339946029035,
          0.35314519925907334
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.09379339946029035,
          0.35314519925907334
        ],
        [
          -0.09455870198063096,
          0.35328408119046056
        ]
      ],
      [
        [
          -0.054,
          0.321
        ],
        [
          -0.09455870198063096,
          0.35328408119046056
        ],
        [
          -0.09531432899236687,
          0.3534684828109539
        ]
      ],
      [
        [
          -0.014,
          0.207
        ],
        [
          -0.014,
          0.386
        ],
        [
          -0.054,
          0.321
        ]
      ],
      [
        [
          -0.014,
          0.207
        ],
        [
          -0.054,
          0.244
        ],
        [
          -0.168,
          0.244
        ]
      ],
      [
        [
          -0.014,
          0.207
        ],
        [
          -0.054,
          0.321
        ],
        [
          -0.054,
          0.244
        ]
      ],
      [
        [
          -0.014,
          0.207
        ],
        [
          -0.168,
          0.244
        ],
        [
          -0.209,
          0.207
        ]
      ]
    ],
    webY: 0.146,
    liners: [
      [
        -0.014,
        0.144,
        -0.037,
        0.144,
        0.25,
        0.3
      ],
      [
        -0.037,
        0.144,
        -0.146,
        0.128,
        0.25,
        0.3
      ],
      [
        -0.146,
        0.128,
        -0.214,
        0.128,
        0.269,
        0.438
      ],
      [
        -0.146,
        0.128,
        -0.17,
        0.128,
        0.25,
        0.269
      ]
    ],
    commandRpm: 1500,
    idlerMass: 0.144417,
    shuttleMass: 0.32,
    fixedStep: "d41fa6efd7d335016c90e016da86299c827ed9cafde07a96d81c865c8e027e40",
    deck: [
      0.51865,
      0.57635
    ],
    hold: 0.552,
    handoff: 0.481,
    taper: 0.466,
    stopRpm: {
      "0": 1500
    },
    barrel: {
      basePitchDeg: 36,
      axisHeightAtPivot: 0.676,
      wheelPlane: 0.235,
      radiusToWheelAxes: 0.112,
      wheelRadius: 0.0508,
      contactAnglesDeg: [
        0,
        -135,
        135
      ],
      wheelInertia: 240225e-9,
      transferPitchDeg: 58,
      transferZ: 0.684,
      beltSpacing: 0.132,
      servoDemand: 0.32,
      ratio: 1.2,
      rpm: 1500
    }
  };

  // contact.mjs
  var { sin: sin3, cos: cos3, abs: abs3, hypot: hypot3, min: min3, max: max3, sqrt: sqrt3, PI: PI2, atan2: atan23, asin } = Math;
  var clamp = (x, l, h) => min3(h, max3(x, l));
  var A2 = 0.127;
  var C = -0.194;
  var bank = { angle: 36 * PI2 / 180, z: 0.58, station: 0.145, stationR: 0.112, upper: 1.2, entry: 0.054, tilt: 81, beltz: 0.501, r: 0.101 };
  function axial(s, p, h, ctl) {
    const a = s.turretYaw + PI2, c = cos3(a), d2 = sin3(a), b = s.b, m = s.mass;
    const ca = cos3(p.yaw - a), sa = sin3(p.yaw - a), cp = cos3(p.pitch), sp = sin3(p.pitch);
    let ux = ca * cp, uy = sa * cp, uz = sp;
    let X = c * (p.x - C) + d2 * p.y, Y2 = c * p.y - d2 * (p.x - C), Z = p.z;
    const v = c * p.vx + d2 * p.vy, w2 = c * p.vy - d2 * p.vx, r = p.vz;
    let fx = -m * (c * (ctl.ax || 0) + d2 * (ctl.ay || 0)), fy = -m * (c * (ctl.ay || 0) - d2 * (ctl.ax || 0)), fz = -m * 9.81;
    const it = m * (A2 * A2 + b * b) / 5, il = m * 2 * b * b / 5;
    const wx = p.rollRate * ux + p.spin * sa - p.omega * ca * sp * cp;
    const wy = p.rollRate * uy - p.spin * ca - p.omega * sa * sp * cp, wz = p.rollRate * uz + p.omega * cp * cp;
    let tx = 0, ty = 0, tz = 0;
    const K = s.layout ?? bank, S = sin3(K.angle), L = cos3(K.angle), e = A2 * A2 - b * b, lim = e / A2;
    p.station = X * cos3(K.tilt * PI2 / 180) + (Z - K.beltz) * sin3(K.tilt * PI2 / 180);
    let x0 = 0, y0 = 0, z0 = 0, t0 = 0, g = 0;
    function gap(t2, x, y2, z, dx, dy, dz, len, rad, span = 0) {
      let i = X + t2 * ux - x, j = Y2 + t2 * uy - y2, k = Z + t2 * uz - z;
      const signed = i * dx + j * dy + k * dz, f = clamp(signed, 0, len);
      if (span < 0) {
        j -= clamp(j, span, -span);
      }
      if (span > 0) {
        const coord = k * dx - i * dz, u = clamp(abs3(coord), 4e-3, span) * (coord < 0 ? -1 : 1);
        k -= u * dx;
        i += u * dz;
      }
      i -= f * dx;
      j -= f * dy;
      k -= f * dz;
      const side = signed - f, dist = sqrt3(max3(1e-15, i * i + j * j + k * k - side * side));
      if (abs3(side) > 0) {
        const c2 = min3(1, rad / dist);
        i -= c2 * (i - side * dx);
        j -= c2 * (j - side * dy);
        k -= c2 * (k - side * dz);
        rad = 0;
      }
      const n = sqrt3(i * i + j * j + k * k) || 1e-10;
      x0 = i / n;
      y0 = j / n;
      z0 = k / n;
      t0 = t2;
      g = b * sqrt3(1 - t2 * t2 / e) + rad - n;
      return ux * x0 + uy * y0 + uz * z0 + b * t2 / (e * sqrt3(1 - t2 * t2 / e));
    }
    function patch(x, y2, z, dx, dy, dz, len, rad, span, tag, U, V, W, speed, mu, scale = 1) {
      let lo = -lim, hi = lim;
      for (let i = 0; i < 13; i++) {
        const mid2 = (lo + hi) * 0.5;
        if (gap(mid2, x, y2, z, dx, dy, dz, len, rad, span) < 0) lo = mid2;
        else hi = mid2;
      }
      if (tag >= 16 && tag <= 18 && s.priming && s.state !== "fire")
        p.minHeldWheelGap = min3(p.minHeldWheelGap ?? Infinity, -g);
      if (g <= 0) return;
      const rr = b * sqrt3(1 - t0 * t0 / e) - 0.5 * g;
      const lx = t0 * ux - x0 * rr, ly = t0 * uy - y0 * rr, lz2 = t0 * uz - z0 * rr;
      const vx = v + wy * lz2 - wz * ly + s.headRate * (Y2 + ly), vy = w2 + wz * lx - wx * lz2 - s.headRate * (X + lx), vz = r + wx * ly - wy * lx;
      const vn = x0 * vx + y0 * vy + z0 * vz - (tag === 10 ? (x0 * U + z0 * W) * speed : 0);
      const n = max3(0, scale * (s.stiffness * g - 2 * sqrt3(m * s.stiffness) * vn));
      if (tag === 10) {
        s.tipP = max3(s.tipP, n * abs3(vn - x0 * vx - y0 * vy - z0 * vz));
        s.peakTip = max3(s.peakTip, n);
        s.tipWork = max3(s.tipWork, 0.5 * scale * s.stiffness * g * g);
      }
      if (!n) return;
      if (tag >= 16 && tag <= 18 || tag === 8 || tag === 9 || tag === 11 || tag === 12) {
        const uu = dy * z0 - dz * y0, vv = dz * x0 - dx * z0, ww = dx * y0 - dy * x0;
        const sign = tag === 11 ? 1 : tag === 12 ? -1 : tag < 16 ? -Math.sign(y2) : -1;
        U = uu * sign;
        V = vv * sign;
        W = ww * sign;
      }
      const uv = x0 * U + y0 * V + z0 * W;
      const sx = (U - uv * x0) * speed - (vx - vn * x0), sy = (V - uv * y0) * speed - (vy - vn * y0), sz = (W - uv * z0) * speed - (vz - vn * z0);
      const f = n * mu * s.mu / max3(s.creep ?? 0.12, sqrt3(sx * sx + sy * sy + sz * sz));
      const j = f * (sx * U + sy * V + sz * W);
      const q = n * x0 + f * sx, l = n * y0 + f * sy, o = n * z0 + f * sz;
      fx += q;
      fy += l;
      fz += o;
      tx += ly * o - lz2 * l;
      ty += lz2 * q - lx * o;
      tz += lx * l - ly * q;
      if (s.priming) {
        const load = (X + lx) * l - (Y2 + ly) * q;
        if (tag === 8 || tag === 10) s.reaction += load;
        else s.upperReaction += load;
      }
      p.peak = max3(p.peak, g);
      s.peak = max3(s.peak, g);
      s.peakLoad = max3(s.peakLoad, n);
      if (tag === 8 || tag === 9) {
        s.M[(tag - 8) * 2 + (y2 > 0 ? 1 : 0)].force += j;
        p.mask |= tag === 8 ? 8 : 1024;
      }
      if (tag === 9) {
        s.transportLoad += j;
        p.entry = true;
        p.mask |= 1024;
      }
      if (tag === 10) {
        p.mask |= 64;
      }
      if (tag === 11 || tag === 12) {
        s.shaftImpulse[tag - 11] += j * h;
        p.mask |= 128;
      }
      if (tag >= 16 && tag <= 18) {
        s.motors[tag - 16].force += j;
        p.contactBits |= 1 << tag - 16;
        p.wheel = true;
        p.boost = p.contactBits === 7;
        p.mask |= 16;
      }
    }
    const D = K.station;
    if (s.early && Z < 0.419) {
      for (const [tag, y2, z] of [[11, -0.079905665, 0.32544], [12, 0.079905665, 0.32544], [12, 0.07208, 0.27605]]) {
        if (abs3(Z - z) > 0.09 && abs3(p.pitch) < 0.026) continue;
        for (let i = -3; i <= 3; i++) patch((i - 0.5) * 0.0254, y2, z, 1, 0, 0, 0.0254, 0.0127, 0, tag, 0, 0, 1, s.bankSpeed[tag - 11], 0.6, s.scale);
      }
    }
    for (const side of [-1, 1]) {
      const k = side > 0 ? 1 : 0;
      if (s.guide) {
        const reach = s.open - 0.1365, arm = sqrt3(0.025 ** 2 - reach ** 2);
        const z = 0.38 - arm + sqrt3(0.025 ** 2 - 95e-4 ** 2);
        patch(side * s.open, 0, z, 0, 0, 1, 0.05, 0, -0.053, 10, -side, 0, -reach / arm, s.closeSpeed, s.wallMu, s.tipK / s.stiffness);
      }
      for (let j = -s.pairs; j <= s.pairs; j++)
        patch(-0.0127 + j * 0.0254, side * 0.101, 0.384, 1, 0, 0, 0.0254, 0.0381, 0, 8, 0, 0, 1, s.M[k].v, 0.6, s.recvK ?? 1);
      if (s.gripOnly) continue;
      const u = cos3(K.tilt * PI2 / 180), v2 = sin3(K.tilt * PI2 / 180);
      patch(K.entry - v2 * 0.0127, side * K.r, K.beltz + u * 0.0127, v2, 0, -u, 0.0254, 0.0381, 0, 9, u, 0, v2, s.M[k + 2].v, 0.6);
    }
    if (!s.gripOnly) {
      for (let j = -12; j <= 12; j++) {
        const t2 = lim * j / 12, rr = b * b * (1 - t2 * t2 / e);
        const station = L * (X + t2 * ux) + S * (Z - K.z + t2 * uz), ds = max3(0, D - 0.06435 - station, station - D + 0.058);
        if (ds * ds < rr) {
          const bound = hypot3(Y2 + t2 * uy, -S * (X + t2 * ux) + L * (Z - K.z + t2 * uz)) + sqrt3(rr - ds * ds);
          p.bore = min3(p.bore ?? 1, 0.114 - bound);
        }
      }
      for (let i = 0; i < 3; i++) {
        const y2 = i === 0 ? 0 : (i === 1 ? 1 : -1) * Math.SQRT1_2, z = i === 0 ? 1 : -Math.SQRT1_2;
        const dx = y2 * S, dy = z, dz = -y2 * L;
        patch(
          L * D - K.stationR * S * z - dx * 0.0127,
          K.stationR * y2 - dy * 0.0127,
          K.z + S * D + K.stationR * L * z - dz * 0.0127,
          dx,
          dy,
          dz,
          0.0254,
          bioturret_contact_default.wr,
          0,
          16 + i,
          L,
          0,
          S,
          s.motors[i].w * bioturret_contact_default.wr,
          0.6
        );
      }
    }
    const Xw = wx + h * tx / it, Yw = wy + h * ty / it, Zw = wz + h * tz / it;
    const roll = Xw * ux + Yw * uy + Zw * uz;
    const nx = ux + h * (Yw * uz - Zw * uy), ny = uy + h * (Zw * ux - Xw * uz), nz = uz + h * (Xw * uy - Yw * ux);
    const length = sqrt3(nx * nx + ny * ny + nz * nz);
    const hx = it * Xw + (il - it) * p.rollRate * ux, hy = it * Yw + (il - it) * p.rollRate * uy, hz2 = it * Zw + (il - it) * p.rollRate * uz;
    ux = nx / length;
    uy = ny / length;
    uz = nz / length;
    const hor = max3(1e-3, hypot3(ux, uy));
    p.rollRate = (hx * ux + hy * uy + hz2 * uz) / il;
    p.omega = (hz2 - uz * p.rollRate * il) / (it * hor * hor);
    p.spin = (hx * uy - hy * ux) / (it * hor);
    p.pitch = asin(clamp(uz, -1, 1));
    p.yaw = atan23(uy, ux) + a;
    p.theta += h * p.rollRate;
    p.vx += (fx * c - fy * d2) * h / m;
    p.vy += (fx * d2 + fy * c) * h / m;
    p.vz += fz * h / m;
    p.x += p.vx * h;
    p.y += p.vy * h;
    p.z += p.vz * h;
    if (p.wheel && p.stage === "shuttle") {
      p.stage = "wheel";
      s.events.push({ what: "wheel", id: p.id, t: s.time });
    }
    p.out = p.wheel && X * L + (Z - K.z) * S > D && !(p.mask & 16);
    p.maxPitch = max3(p.maxPitch || 0, abs3(p.pitch));
    p.minPitch = min3(p.minPitch || 0, p.pitch);
    p.u = X;
    p.d = (Z - K.z) * L - X * S;
    if (!Number.isFinite(p.x + p.z + p.omega + p.spin)) throw Error("Nonfinite R3 contact");
  }

  // hardware.mjs
  var rev = { stall: 0.549, stallA: 2.9, free: 24.35, V: 6, eff: 0.9 };
  var gear = (i) => i < 2 ? 2 : 6;
  var rollerRadius = 0.0381;
  var ratio = 0.15875 / 0.0381;
  var feed = (i, v, t2, hold, target) => rev.stall * rev.eff / gear(i) * Math.min(1, Math.max(0, 1 - Math.sign(target - v) * v / (rev.free * rollerRadius * gear(i))));
  var yaw = (w2) => ratio * rev.stall * rev.eff * Math.max(0, 1 - Math.abs(w2) * ratio / rev.free);
  function amps(t2) {
    return Math.abs(t2) * rev.stallA / rev.stall;
  }

  // calibration.json
  var calibration_default = { inputs: { "../feed/spec.mjs": "d3ceb1e471749d9f3ed12d143142555b2bf8d09895fb0db5dcd55a53b49dde15", "../feed/barrel-test.mjs": "55486ae5296b607e6a01475e8429f88515345782a1788eaf522379d2f750c4bb", "../feed/rotate.mjs": "c880885fe4c248cf34096bf8558a0fa2c1f35076500c8ad6880a421d2398b2b9", "hardware.mjs": "319330fd6765cf2985aa0b3e09e07c70031c10259047b71902084ba4ca196585", "../feed/capture-drive-nominal-170-1.csv": "30063ef7027d79b2c7ca5646a60e60915afde868d9d230d4607685bf7c87fd35", "../feed/capture-drive-nominal-170-5.csv": "9f3bbedf94fa28fe07520ad139aa50c66b76bd7ea52ceec5d990f65f66f1fead", "../feed/capture-drive-nominal-200-1.csv": "3880b96d81956715927188fe4424392eaac1ddcc5abc2d057dfcd1fb7f289610", "../feed/capture-drive-nominal-200-5.csv": "c5b4427c82108e86fe63aa0df2e8ce7ed3fdab301ccddcc4f4d526fa1109992f" }, setup: { variant: "drive", ref: 0.398, seconds: 1.1, layout: { angle: 0.6283185307179586, z: 0.58, station: 0.145, stationR: 0.112, upper: 1.2, entry: 0.043, tilt: 81, beltz: 0.492, r: 0.103 }, inertiaL: 55e-6, inertiaU: 15e-5, dur: 0.5, pairs: 0, recvK: 0.65, low: 1.6, high: 4.8, draw: 1e-3, span: 0.155, guide: 0.127, wallMu: 0.3, tipK: 2500, creep: 0.12 }, init: { "170-1": [1.3500000000000076, -0.1939999999999997, 0.40523378126695464, -19385466337131764e-30, 0.0012718455844832608, -6206502368075237e-29, -17763568394002505e-31, 0.0010262630807991169, -5551115123125783e-32, 1.0962113360742798, 0.9902940581963262, 0.02400000000000255, 0, 0.9803687828530508, 0.06400000000000323, 0, -0.02852605308373631, -0.0285260530837368, -0.08637594237486883, -0.0863759423748686, -0.07877414107175457, -0.07877414107175422, 0.405, -0.21999956949264662], "170-5": [1.3500000000000076, -0.1939999999999997, 0.4051909575121036, -1937707466005148e-29, 0.0010735305079284025, -6178176619837629e-29, -17763568394002505e-31, 8064783520367325e-19, 0, 1.0962113360742798, 0.9902940581963262, 0.02400000000000255, 0, 0.9803687828530508, 0.06400000000000323, 0, -0.028651475392669663, -0.028651475392670156, -0.08631657192055799, -0.08631657192055778, -0.0786801480339688, -0.07868014803396843, 0.405, -0.21999301575662655], "200-1": [1.3500000000000076, -0.19399999999999967, 0.4046911324978132, -1936451156474171e-29, 9043315158535473e-19, -6077154336570308e-29, 24868995751603507e-30, 6431628564855796e-19, -2220446049250313e-31, 1.0962113360742798, 0.9902940581963262, 0.02400000000000255, 0, 0.9803687828530508, 0.06400000000000323, 0, -0.025848737745349504, -0.025848737745349952, -0.0785530060204623, -0.07855300602046207, -0.07166261346875606, -0.07166261346875585, 0.4045, -0.19998014288633315], "200-5": [1.3500000000000076, -0.19399999999999967, 0.40469713758228415, -19421639404482657e-30, 9339236590541853e-19, -607020150785659e-28, 0, 6717526204154112e-19, 5551115123125783e-32, 1.0962113360742798, 0.9902940581963262, 0.02400000000000255, 0, 0.9803687828530508, 0.06400000000000323, 0, -0.025829116839782562, -0.025829116839783055, -0.07856183952112289, -0.07856183952112265, -0.0716768044314501, -0.07167680443144973, 0.4045, -0.19998014259970937] }, rows: [{ rpm: 1550, ratio: 1.2, ks: [{ m: 0.17, t: 0.23833333333333329, x: 0.14200918809543095, y: 19996615881653095e-33, z: 0.6861041117562494, v: 5.046297621187467, w: 5639658007177777e-31, vz: 3.6871848420275337, pitch: 0.6470000391573152, yaw: 4537037831412754e-31, spin: 6.667787988172904, omega: 15938040562673174e-30, roll: -10543456507291108e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29500000000000015, x: 0.14134592972717397, y: 33415570864150165e-33, z: 0.6853117011723479, v: 4.7198199060975625, w: 13568856014005857e-31, vz: 3.489941091977144, pitch: 0.6819881170739625, yaw: 544763251686331e-30, spin: -6.797444892159088, omega: 8845602439199109e-30, roll: 19921223376923205e-30, bore: 0.0071303193074883225 }] }, { rpm: 1600, ratio: 1.2, ks: [{ m: 0.17, t: 0.23791666666666678, x: 0.14100499782010756, y: 1990640695834846e-32, z: 0.6853587371179128, v: 5.175771111298194, w: 5625950337580689e-31, vz: 3.783943329421607, pitch: 0.6466738768699124, yaw: 43131933854641654e-32, spin: 6.562383496097116, omega: 35389037680932203e-31, roll: -980166933645874e-29, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29500000000000015, x: 0.14221363524538275, y: 3220678843251924e-32, z: 0.6862508672974423, v: 4.834635323816184, w: 1238176893490394e-30, vz: 3.5832360183085648, pitch: 0.6801590005633691, yaw: 541570322531595e-30, spin: -6.83171201844398, omega: 31875701748733407e-31, roll: 19935986831667996e-30, bore: 0.0071303193074883225 }] }, { rpm: 1650, ratio: 1.2, ks: [{ m: 0.17, t: 0.23750000000000004, x: 0.13981139909484558, y: 19917045041588098e-33, z: 0.6844803742263486, v: 5.304490165893024, w: 4893869481803715e-31, vz: 3.881841974495838, pitch: 0.6467340441151996, yaw: 4771858887077052e-31, spin: 6.468301899825329, omega: 7215963334351376e-30, roll: -768233770872192e-29, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2945833333333334, x: 0.14092943831373145, y: 31729822105062656e-33, z: 0.6855843450194495, v: 4.94928468487854, w: 11520183473829433e-31, vz: 3.6838368827770145, pitch: 0.6804284970581151, yaw: 5392764892060454e-31, spin: -6.929826952606086, omega: -19725620378761434e-31, roll: 20343112219746223e-30, bore: 0.0071303193074883225 }] }, { rpm: 1700, ratio: 1.2, ks: [{ m: 0.17, t: 0.23750000000000004, x: 0.14069131614594266, y: 2173347888042437e-32, z: 0.6851302073660666, v: 5.43410562233469, w: 7744168499783448e-31, vz: 3.980398693157532, pitch: 0.6500446879123793, yaw: 556578826194624e-30, spin: 6.378516299315644, omega: 263632137624854e-28, roll: -8903438071650967e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2945833333333334, x: 0.14153997648329558, y: 32055833002218584e-33, z: 0.6862919896021314, v: 5.055801200231237, w: 7996121114609526e-31, vz: 3.7765973591604762, pitch: 0.6766649823178924, yaw: 496680732928479e-30, spin: -7.208779043381718, omega: -7496116327278488e-30, roll: 1576790470329529e-29, bore: 0.0071303193074883225 }] }, { rpm: 1750, ratio: 1.2, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.13914674438215444, y: 20878655364023028e-33, z: 0.6840238472161989, v: 5.562111170283597, w: 5046078832944957e-31, vz: 4.085991244774016, pitch: 0.6514728120136462, yaw: 35409883281037835e-32, spin: 6.297753673729405, omega: -5868183962521964e-30, roll: -4936873443747159e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29500000000000015, x: 0.144138777947443, y: 29468364841820545e-33, z: 0.6884142688374909, v: 5.138242058838531, w: 7895584079445789e-31, vz: 3.8394495973464418, pitch: 0.6675111583026796, yaw: 4859288124187478e-31, spin: -8.003937207979703, omega: 3034501118970483e-30, roll: 13689631429106613e-30, bore: 0.0071303193074883225 }] }, { rpm: 1800, ratio: 1.2, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.1396774766628547, y: 21866575166893612e-33, z: 0.6844746278189727, v: 5.649702937372921, w: 9492333595205207e-31, vz: 4.18054977467012, pitch: 0.6580907359065806, yaw: 4681237049762149e-31, spin: 7.045832676230108, omega: 6810869431464099e-30, roll: -13432005993321334e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29500000000000015, x: 0.1445241663979328, y: 3128912119273046e-32, z: 0.6887879719795814, v: 5.205247331735924, w: 6416656895394102e-31, vz: 3.8788459409700917, pitch: 0.6600293022713433, yaw: 5431468177997754e-31, spin: -9.200687799510199, omega: 15326561307249622e-31, roll: 12789685536318211e-30, bore: 0.0071303193074883225 }] }, { rpm: 1850, ratio: 1.2, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14011698975198392, y: 22928562147635932e-33, z: 0.6848584348644471, v: 5.706548316476583, w: 11263717220565281e-31, vz: 4.257120441103635, pitch: 0.6653790846913842, yaw: 5091873852297603e-31, spin: 8.436277872921355, omega: 1091840313665272e-29, roll: -13553413741609972e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29500000000000015, x: 0.14485960970502912, y: 3058412375246733e-32, z: 0.6890766733627883, v: 5.269155224155944, w: 739450539296844e-30, vz: 3.9108896114401475, pitch: 0.6527469149241907, yaw: 5068268007293144e-31, spin: -10.485971478951184, omega: 22305254275364643e-31, roll: 14208307673588833e-30, bore: 0.0071303193074883225 }] }, { rpm: 1900, ratio: 1.2, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14051654230863364, y: 2450022222065758e-32, z: 0.685201361567645, v: 5.7680101870884455, w: 11848690116516604e-31, vz: 4.332204491989992, pitch: 0.6719673986496523, yaw: 5123316972486605e-31, spin: 9.79332010203988, omega: 9422887722113014e-30, roll: -1679208620284142e-29, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.14738429010975637, y: 3246895624417107e-32, z: 0.6909624783529729, v: 5.33346290116038, w: 6077150785736815e-31, vz: 3.9377771424097627, pitch: 0.6411471319408496, yaw: 4726311871719703e-31, spin: -11.782570261504, omega: -32979047931477315e-31, roll: 13752076956233015e-30, bore: 0.0071303193074883225 }] }, { rpm: 1950, ratio: 1.2, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14087900191648295, y: 24975970269800866e-33, z: 0.6855043592715181, v: 5.831726884107619, w: 14556151953661605e-31, vz: 4.4060327777527775, pitch: 0.6779185130512587, yaw: 5395423063928447e-31, spin: 11.138132438639015, omega: 1842311823279384e-29, roll: -14572090166446676e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.1476717472352484, y: 3232829524573224e-32, z: 0.691187834070134, v: 5.39904391560381, w: 5718120657752143e-31, vz: 3.9710579873750835, pitch: 0.634852757085426, yaw: 5064702124210158e-31, spin: -13.059379723652214, omega: 9241591537421469e-31, roll: 12846858037744152e-30, bore: 0.0071303193074883225 }] }, { rpm: 2e3, ratio: 1.2, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14119912345175362, y: 2513121441060239e-32, z: 0.6857584008925921, v: 5.896460781200911, w: 1287170557636066e-30, vz: 4.479636295554338, pitch: 0.6831545524397415, yaw: 4596964597174589e-31, spin: 12.480211290386176, omega: 7006546720196409e-30, roll: -18065336568361363e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.15017767823895284, y: 33581185627479135e-33, z: 0.6930597817778626, v: 5.4658293880314845, w: 6447325812854692e-31, vz: 4.00871024426289, pitch: 0.6241013138914016, yaw: 5026401645461011e-31, spin: -14.276376796101449, omega: -7527940577674395e-31, roll: 1465286265271599e-29, bore: 0.0071303193074883225 }] }, { rpm: 2050, ratio: 1.2, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14147410990183132, y: 25401674619704195e-33, z: 0.6859513520147785, v: 5.965135552580527, w: 12414494218265948e-31, vz: 4.550409366749224, pitch: 0.6875068920725276, yaw: 5011052617911699e-31, spin: 13.814365473028325, omega: 8207388950020091e-30, roll: -20204286645430837e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.15024293108025316, y: 33158164843116264e-33, z: 0.6931337430958586, v: 5.490432339944331, w: 564691304284989e-30, vz: 4.024358290537206, pitch: 0.622401209724133, yaw: 5081800251176105e-31, spin: -14.758925231598141, omega: -9431295782722898e-31, roll: 12681816567391047e-30, bore: 0.0071303193074883225 }] }, { rpm: 2100, ratio: 1.2, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14167527819243933, y: 25418748932319633e-33, z: 0.6860211926608702, v: 6.037354204060162, w: 13557313120512348e-31, vz: 4.594679177399415, pitch: 0.6903838495831573, yaw: 5248536767029815e-31, spin: 14.998491845732483, omega: 25674200498645094e-30, roll: -3358816650828059e-29, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.1502492842540025, y: 3474390893106297e-32, z: 0.6931599571249193, v: 5.4926158961638025, w: 7834767704716404e-31, vz: 4.024743510615547, pitch: 0.6219162757328304, yaw: 4893802976940768e-31, spin: -14.83325959099207, omega: -14492855504330266e-31, roll: 1318424400024344e-29, bore: 0.0071303193074883225 }] }, { rpm: 1550, ratio: 1.35, ks: [{ m: 0.17, t: 0.23791666666666678, x: 0.14122756969846112, y: 20512573896227268e-33, z: 0.6851614054359791, v: 5.329819762936389, w: 23097128807909155e-32, vz: 3.7466976295123318, pitch: 0.6179031543309075, yaw: 33716187299208975e-32, spin: 1.408579430612591, omega: -5482112495943471e-30, roll: -230339126628e-26, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.14518986402345527, y: 3557122730329471e-32, z: 0.6878090576323963, v: 4.970575058007553, w: 1217405816844336e-30, vz: 3.558221734551862, pitch: 0.6392278018642148, yaw: 4666620463592496e-31, spin: -11.907233191511056, omega: -7707513638624486e-30, roll: 23742853461971022e-30, bore: 0.0071303193074883225 }] }, { rpm: 1600, ratio: 1.35, ks: [{ m: 0.17, t: 0.23791666666666678, x: 0.14208830543461834, y: 21148158026826422e-33, z: 0.6858630678216012, v: 5.449818258967561, w: 3557773546125114e-31, vz: 3.8638452268189103, pitch: 0.6250279332120761, yaw: 32150423255457633e-32, spin: 1.3204068334514905, omega: -15324144354390252e-30, roll: -2111970239367126e-31, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.14602803296612382, y: 34621088573466467e-33, z: 0.6887494814126435, v: 5.088750627505038, w: 11702417896833995e-31, vz: 3.6644296472091993, pitch: 0.6386730590162304, yaw: 4948182004033899e-31, spin: -12.13370813657169, omega: -1736109202373096e-30, roll: 21790123377061605e-30, bore: 0.0071303193074883225 }] }, { rpm: 1650, ratio: 1.35, ks: [{ m: 0.17, t: 0.23750000000000004, x: 0.14042676403472715, y: 2413297527818807e-32, z: 0.6847832334403534, v: 5.493799089623407, w: 12007853467344844e-31, vz: 3.944645881589872, pitch: 0.6343610490494483, yaw: 5543690808030029e-31, spin: 2.7876003378993475, omega: 27645913704787775e-30, roll: -4945758800336585e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.1467595432310117, y: 34485611322310475e-33, z: 0.689611091740689, v: 5.207138835452564, w: 10672509021864889e-31, vz: 3.7725476845616295, pitch: 0.6377847745312828, yaw: 4470790785429196e-31, spin: -12.419336981106738, omega: -12877188791995527e-30, roll: 2245985393563289e-29, bore: 0.0071303193074883225 }] }, { rpm: 1700, ratio: 1.35, ks: [{ m: 0.17, t: 0.23750000000000004, x: 0.14099961560079327, y: 24879147798700413e-33, z: 0.6852916773440839, v: 5.542385788006488, w: 13157221826119297e-31, vz: 4.02286773397592, pitch: 0.6438042303595617, yaw: 631747208641057e-30, spin: 4.228882946770006, omega: 32623322618479425e-30, roll: -14578315972193918e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.1473499458791156, y: 36396008480247104e-33, z: 0.690346525696215, v: 5.319493759086797, w: 13216969062915904e-31, vz: 3.87723337341177, pitch: 0.6361679008388326, yaw: 4764832157626025e-31, spin: -12.858193868562832, omega: -55498368548788665e-31, roll: 25358663471397e-27, bore: 0.0071303193074883225 }] }, { rpm: 1750, ratio: 1.35, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.13920310860439522, y: 24215363552605297e-33, z: 0.6840604047555017, v: 5.593919456855313, w: 12417315598789216e-31, vz: 4.103884603182785, pitch: 0.6503196741052782, yaw: 36746424194300315e-32, spin: 5.649299250267427, omega: -9901206513887453e-31, roll: -16235185037549995e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.14774735121697694, y: 30127465974338605e-33, z: 0.690887299289359, v: 5.415882993291155, w: 43713390466808337e-32, vz: 3.9663571692936235, pitch: 0.6333484446010365, yaw: 5201284225330225e-31, spin: -13.673227063916125, omega: 6802476773353707e-30, roll: 9553959737176018e-30, bore: 0.0071303193074883225 }] }, { rpm: 1800, ratio: 1.35, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.1396774766628547, y: 2280693286211505e-32, z: 0.6844746278189727, v: 5.649702937372921, w: 12120641619215183e-31, vz: 4.18054977467012, pitch: 0.6580907359065808, yaw: 41485264467958565e-32, spin: 7.0458326762301215, omega: -5720508758512845e-30, roll: -18123763292970398e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.14787724278094722, y: 3286879852376999e-32, z: 0.6911410266099808, v: 5.458230790901897, w: 664294799510705e-30, vz: 4.006995516958613, pitch: 0.6319224299338818, yaw: 5317646164404113e-31, spin: -14.15906330915018, omega: 8620696396364299e-31, roll: 12838843224110964e-30, bore: 0.0071303193074883225 }] }, { rpm: 1850, ratio: 1.35, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14011698975198392, y: 246082201418826e-31, z: 0.6848584348644471, v: 5.706548316476583, w: 15356004585645775e-31, vz: 4.257120441103634, pitch: 0.6653790846913842, yaw: 5787210046044785e-31, spin: 8.436277872921364, omega: 320278260439533e-28, roll: -15663205684074552e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.1479061731431875, y: 32354107361903814e-33, z: 0.691257946892335, v: 5.468853092105062, w: 7798424446898613e-31, vz: 4.018157648621617, pitch: 0.6311902621292403, yaw: 5096936992945766e-31, spin: -14.30315456046385, omega: 5080438956584897e-31, roll: 11801129855134455e-30, bore: 0.0071303193074883225 }] }, { rpm: 1900, ratio: 1.35, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14051654230863364, y: 2526722158538231e-32, z: 0.685201361567645, v: 5.7680101870884455, w: 1259126875206443e-30, vz: 4.33220449198999, pitch: 0.6719673986496519, yaw: 506210322212194e-30, spin: 9.793320102039845, omega: 86597684104281e-28, roll: -15899537064926306e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.150207770435048, y: 35500595439667757e-33, z: 0.693010839936601, v: 5.477066582647385, w: 9439883962761212e-31, vz: 4.019854198547494, pitch: 0.6244229151239495, yaw: 4818375734101942e-31, spin: -14.442450599801877, omega: -13314286110683598e-32, roll: 11419566868958447e-30, bore: 0.0071303193074883225 }] }, { rpm: 1950, ratio: 1.35, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14087900191648295, y: 25648916048173003e-33, z: 0.6855043592715181, v: 5.831726884107619, w: 16169501579971296e-31, vz: 4.4060327777527775, pitch: 0.6779185130512587, yaw: 5522810790074157e-31, spin: 11.138132438639015, omega: 20020153845077068e-30, roll: -17781896238770643e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.15022423172646301, y: 33160602726399174e-33, z: 0.6930647954592554, v: 5.483030054717151, w: 769720159598182e-30, vz: 4.0224112159853105, pitch: 0.6236233517902521, yaw: 4873282224910105e-31, spin: -14.568609982135992, omega: -7410791608069668e-31, roll: 6522518850487166e-30, bore: 0.0071303193074883225 }] }, { rpm: 2e3, ratio: 1.35, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14119912345175362, y: 25825071767933584e-33, z: 0.6857584008925921, v: 5.896460781200912, w: 14177574379923494e-31, vz: 4.479636295554338, pitch: 0.6831545524397415, yaw: 4672492913212169e-31, spin: 12.480211290386169, omega: 8964800264825752e-30, roll: -22947432163431423e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.150234458364093, y: 35563811749110843e-33, z: 0.6931052662869132, v: 5.487128936664794, w: 8909483342007436e-31, vz: 4.024070412690408, pitch: 0.6229913111628131, yaw: 5265000490142613e-31, spin: -14.668988421412406, omega: 14128998968495413e-32, roll: 9286074606751994e-30, bore: 0.0071303193074883225 }] }, { rpm: 2050, ratio: 1.35, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14147410990183132, y: 25088305536595293e-33, z: 0.6859513520147785, v: 5.965135552580528, w: 13094509035655157e-31, vz: 4.550409366749224, pitch: 0.6875068920725276, yaw: 4841134626832177e-31, spin: 13.814365473028325, omega: 15467459718508835e-31, roll: -21987595843286123e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.15024293108025316, y: 3607415209427035e-32, z: 0.6931337430958586, v: 5.490432339944328, w: 9224299407125776e-31, vz: 4.024358290537204, pitch: 0.622401209724132, yaw: 5126004765998523e-31, spin: -14.758925231598107, omega: -18549272788344293e-31, roll: 9781108358887043e-30, bore: 0.0071303193074883225 }] }, { rpm: 2100, ratio: 1.35, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14167527819243933, y: 2561971895391345e-32, z: 0.6860211926608702, v: 6.037354204060162, w: 14114883546852205e-31, vz: 4.594679177399415, pitch: 0.6903838495831573, yaw: 5203890027648466e-31, spin: 14.998491845732483, omega: 2515406805522242e-29, roll: -34422575180492275e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.1502492842540025, y: 3662973746405197e-32, z: 0.6931599571249193, v: 5.4926158961638025, w: 9872318180079658e-31, vz: 4.024743510615547, pitch: 0.6219162757328304, yaw: 4820861757167742e-31, spin: -14.83325959099207, omega: -138545890779204e-29, roll: 811129204196361e-29, bore: 0.0071303193074883225 }] }, { rpm: 1550, ratio: 1.5, ks: [{ m: 0.17, t: 0.23833333333333329, x: 0.14367524973060333, y: 24592464405990708e-33, z: 0.6868502115608458, v: 5.4093481726737265, w: 10721686341065686e-31, vz: 3.7829415650222917, pitch: 0.6139391345132043, yaw: 4681194137687916e-31, spin: -0.16763895755825348, omega: 1590673251451269e-30, roll: -14611820678648707e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2962500000000001, x: 0.15058087832391354, y: 3360916607139085e-32, z: 0.691492611144555, v: 5.203849651491209, w: 9744022147225223e-31, vz: 3.6526992615150196, pitch: 0.6027041714841869, yaw: 4754301117560684e-31, spin: -16.486575707051987, omega: -1979922741101141e-30, roll: 19496035677816865e-30, bore: 0.0071303193074883225 }] }, { rpm: 1600, ratio: 1.5, ks: [{ m: 0.17, t: 0.23791666666666678, x: 0.14208830543461834, y: 22147672502503758e-33, z: 0.6858630678216012, v: 5.44981825896756, w: 9479222095539617e-31, vz: 3.8638452268189094, pitch: 0.6250279332120765, yaw: 4557266542726349e-31, spin: 1.3204068334514674, omega: -10282882932875136e-31, roll: -9456253591592728e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.1489834505167544, y: 3601812058860695e-32, z: 0.6907917940023344, v: 5.266964752182877, w: 10247936510618912e-31, vz: 3.748966606191347, pitch: 0.6158754280337968, yaw: 4488865275497945e-31, spin: -15.65158034883222, omega: -8289187115852565e-30, roll: 201870989379313e-28, bore: 0.0071303193074883225 }] }, { rpm: 1650, ratio: 1.5, ks: [{ m: 0.17, t: 0.23750000000000004, x: 0.14042676403472715, y: 2324024326713245e-32, z: 0.6847832334403534, v: 5.493799089623407, w: 12103079643203901e-31, vz: 3.9446458815898717, pitch: 0.6343610490494483, yaw: 5402017175785053e-31, spin: 2.7876003378993546, omega: 22274383268407218e-30, roll: -8706954175598517e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.14947541591376806, y: 33529411369557966e-33, z: 0.6915390840614806, v: 5.332263161641341, w: 916428331287271e-30, vz: 3.83881318313362, pitch: 0.621250807551692, yaw: 3828888949537647e-31, spin: -14.878601269054041, omega: -10553636036875762e-30, roll: 18459644222486343e-30, bore: 0.0071303193074883225 }] }, { rpm: 1700, ratio: 1.5, ks: [{ m: 0.17, t: 0.23750000000000004, x: 0.14099961560079327, y: 26413210042511972e-33, z: 0.6852916773440839, v: 5.542385788006488, w: 14421819881820548e-31, vz: 4.022867733975919, pitch: 0.6438042303595617, yaw: 4568010178033522e-31, spin: 4.2288829467700095, omega: 35010662080875103e-31, roll: -188014143181302e-28, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.1476083123517789, y: 36826331015749055e-33, z: 0.6905353069111408, v: 5.395066451215643, w: 1075353727399326e-30, vz: 3.926319073100328, pitch: 0.6310209614213741, yaw: 50713823762942655e-32, spin: -14.275510976868524, omega: -5349881516937799e-30, roll: 1641748376782108e-29, bore: 0.0071303193074883225 }] }, { rpm: 1750, ratio: 1.5, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.13920310860439522, y: 24639531608416998e-33, z: 0.6840604047555017, v: 5.593919456855313, w: 14221175475837407e-31, vz: 4.103884603182785, pitch: 0.6503196741052782, yaw: 3681839518002805e-31, spin: 5.649299250267427, omega: -3276437219496591e-30, roll: -1874716139101396e-29, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.14780222822878225, y: 33235420908611375e-33, z: 0.6909310363563875, v: 5.437047327897775, w: 8822213134067794e-31, vz: 3.9819155688042347, pitch: 0.6322748425449992, yaw: 4994518357077818e-31, spin: -14.069558411269785, omega: 3886116610536926e-30, roll: 30960896439512116e-31, bore: 0.0071303193074883225 }] }, { rpm: 1800, ratio: 1.5, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.13967747666285468, y: 23993974765513615e-33, z: 0.6844746278189727, v: 5.64970293737292, w: 14169410975330666e-31, vz: 4.180549774670119, pitch: 0.6580907359065806, yaw: 4346686640398383e-31, spin: 7.0458326762301144, omega: -30013109420685204e-32, roll: -1710760672403846e-29, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.14787724278094727, y: 33943854068079994e-33, z: 0.6911410266099808, v: 5.4582307909018954, w: 8109439711415279e-31, vz: 4.006995516958614, pitch: 0.6319224299338819, yaw: 5257139289543946e-31, spin: -14.15906330915019, omega: -10769348311552324e-31, roll: 6917066028875735e-30, bore: 0.0071303193074883225 }] }, { rpm: 1850, ratio: 1.5, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14011698975198383, y: 23833029898061872e-33, z: 0.6848584348644471, v: 5.706548316476589, w: 13870026673220911e-31, vz: 4.257120441103635, pitch: 0.6653790846913842, yaw: 4365722416015107e-31, spin: 8.436277872921258, omega: -11702939126524537e-30, roll: -2084702784408618e-29, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.1479061731431875, y: 3530222662199958e-32, z: 0.691257946892335, v: 5.4688530921050615, w: 10188468131991133e-31, vz: 4.018157648621617, pitch: 0.6311902621292403, yaw: 4638914638613624e-31, spin: -14.303154560463874, omega: -33431917421627374e-31, roll: 974665399979591e-29, bore: 0.0071303193074883225 }] }, { rpm: 1900, ratio: 1.5, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14051654230863364, y: 2609198892200091e-32, z: 0.685201361567645, v: 5.7680101870884455, w: 12993764970204448e-31, vz: 4.33220449198999, pitch: 0.671967398649652, yaw: 5565889896438518e-31, spin: 9.793320102039855, omega: 1943818780659055e-29, roll: -11983027970022919e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.1502077704350479, y: 3556822309930708e-32, z: 0.693010839936601, v: 5.47706658264739, w: 1116256061823963e-30, vz: 4.019854198547489, pitch: 0.6244229151239481, yaw: 5055340743038525e-31, spin: -14.44245059980192, omega: -12958388666841776e-33, roll: 7984212915346981e-30, bore: 0.0071303193074883225 }] }, { rpm: 1950, ratio: 1.5, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14087900191648295, y: 24965195545813952e-33, z: 0.6855043592715181, v: 5.831726884107618, w: 13619572651473567e-31, vz: 4.4060327777527775, pitch: 0.6779185130512587, yaw: 5290690666700491e-31, spin: 11.138132438639019, omega: 15755808329365875e-30, roll: -12915940393782797e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.15022423172646304, y: 3420630315044817e-32, z: 0.6930647954592554, v: 5.48303005471715, w: 8371130890238012e-31, vz: 4.02241121598531, pitch: 0.6236233517902523, yaw: 5032886514981692e-31, spin: -14.568609982136016, omega: -1304445956369585e-30, roll: 5120392875818269e-30, bore: 0.0071303193074883225 }] }, { rpm: 2e3, ratio: 1.5, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14119912345175362, y: 2562541226011875e-32, z: 0.6857584008925921, v: 5.896460781200911, w: 13235842011974748e-31, vz: 4.479636295554337, pitch: 0.6831545524397415, yaw: 4979045748242748e-31, spin: 12.480211290386164, omega: 2324225432164168e-29, roll: -15102131851683318e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.150234458364093, y: 3610574129525951e-32, z: 0.6931052662869132, v: 5.487128936664793, w: 991317432943197e-30, vz: 4.024070412690408, pitch: 0.6229913111628131, yaw: 5021661372281851e-31, spin: -14.668988421412406, omega: -9782493435645796e-31, roll: 61359607887760826e-31, bore: 0.0071303193074883225 }] }, { rpm: 2050, ratio: 1.5, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.1414741099018313, y: 2570547713905825e-32, z: 0.6859513520147785, v: 5.965135552580526, w: 1410111478628132e-30, vz: 4.550409366749224, pitch: 0.6875068920725276, yaw: 4443880778526169e-31, spin: 13.814365473028321, omega: -55205402126849326e-31, roll: -2406477380528764e-29, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.15024293108025316, y: 3424261595477271e-32, z: 0.6931337430958586, v: 5.490432339944327, w: 7913988357547638e-31, vz: 4.0243582905372035, pitch: 0.6224012097241323, yaw: 4947407242860682e-31, spin: -14.75892523159814, omega: -2883869252764626e-30, roll: 4435324026737794e-30, bore: 0.0071303193074883225 }] }, { rpm: 2100, ratio: 1.5, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14167527819243933, y: 24852321710961802e-33, z: 0.6860211926608702, v: 6.037354204060162, w: 13532351815225025e-31, vz: 4.594679177399415, pitch: 0.6903838495831572, yaw: 5063970801563245e-31, spin: 14.998491845732477, omega: 21721707550211763e-30, roll: -3998578468485014e-29, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.15024928425400258, y: 33832348831046813e-33, z: 0.6931599571249193, v: 5.492615896163791, w: 9841105329408252e-31, vz: 4.0247435106155445, pitch: 0.6219162757328296, yaw: 4690047835163288e-31, spin: -14.833259590991986, omega: -33505289093518406e-31, roll: 48379343135040114e-31, bore: 0.0071303193074883225 }] }, { rpm: 1550, ratio: 1.6, ks: [{ m: 0.17, t: 0.23833333333333329, x: 0.14367524973060333, y: 2584608509795068e-32, z: 0.6868502115608458, v: 5.409348172673726, w: 12991352346041862e-31, vz: 3.782941565022291, pitch: 0.6139391345132041, yaw: 42168486511555697e-32, spin: -0.16763895755827038, omega: 11743773355861071e-31, roll: -15919450844925434e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2962500000000001, x: 0.15058087832391356, y: 3321786658213858e-32, z: 0.6914926111445551, v: 5.203849651491206, w: 604281802803991e-30, vz: 3.6526992615150187, pitch: 0.6027041714841869, yaw: 541007255457272e-30, spin: -16.48657570705198, omega: 2092172635145846e-30, roll: 10138506819047618e-30, bore: 0.0071303193074883225 }] }, { rpm: 1600, ratio: 1.6, ks: [{ m: 0.17, t: 0.23791666666666678, x: 0.14208830543461834, y: 2384430270457244e-32, z: 0.6858630678216012, v: 5.44981825896756, w: 1088426993839969e-30, vz: 3.8638452268189094, pitch: 0.6250279332120765, yaw: 42552735324572453e-32, spin: 1.3204068334514634, omega: 12164088304274815e-31, roll: -10154068193734356e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.14898345051675443, y: 3357904540348779e-32, z: 0.6907917940023344, v: 5.266964752182875, w: 8818636727436973e-31, vz: 3.7489666061913502, pitch: 0.6158754280337981, yaw: 5379281122407093e-31, spin: -15.651580348832203, omega: 37217704448079964e-31, roll: 9685949711136119e-30, bore: 0.0071303193074883225 }] }, { rpm: 1650, ratio: 1.6, ks: [{ m: 0.17, t: 0.23750000000000004, x: 0.14042676403472715, y: 24921791583822754e-33, z: 0.6847832334403534, v: 5.4937990896234075, w: 14626696726197252e-31, vz: 3.944645881589873, pitch: 0.6343610490494482, yaw: 4615495644547366e-31, spin: 2.787600337899346, omega: 2965465322017303e-30, roll: -1662896131447859e-29, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.149475415913768, y: 3603017355405091e-32, z: 0.6915390840614805, v: 5.332263161641347, w: 949237838222601e-30, vz: 3.8388131831336167, pitch: 0.6212508075516915, yaw: 44281872830597204e-32, spin: -14.878601269054062, omega: -11737571433695407e-30, roll: 1575263176147308e-29, bore: 0.0071303193074883225 }] }, { rpm: 1700, ratio: 1.6, ks: [{ m: 0.17, t: 0.23750000000000004, x: 0.14099961560079327, y: 24164753485124367e-33, z: 0.6852916773440839, v: 5.542385788006488, w: 12036071365418343e-31, vz: 4.022867733975919, pitch: 0.6438042303595617, yaw: 3332259841355489e-31, spin: 4.228882946770018, omega: -8515683522760419e-30, roll: -19443268673612033e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.1476083123517789, y: 38119425304541456e-33, z: 0.6905353069111408, v: 5.3950664512156425, w: 12831032072765598e-31, vz: 3.926319073100326, pitch: 0.6310209614213741, yaw: 4878099997235775e-31, spin: -14.275510976868544, omega: -84294858012741e-28, roll: 2128519671614584e-29, bore: 0.0071303193074883225 }] }, { rpm: 1750, ratio: 1.6, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.13920310860439525, y: 24195493309177064e-33, z: 0.6840604047555017, v: 5.5939194568553114, w: 13562519333141801e-31, vz: 4.103884603182785, pitch: 0.6503196741052786, yaw: 41446813584082554e-32, spin: 5.6492992502674575, omega: -24879698194825152e-31, roll: -1440891913082523e-29, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.14780222822878228, y: 3109063704757221e-32, z: 0.6909310363563875, v: 5.4370473278977745, w: 6137894630282876e-31, vz: 3.981915568804236, pitch: 0.6322748425449987, yaw: 4627562313030543e-31, spin: -14.06955841126979, omega: 34793888367902223e-32, roll: -26219804599987204e-31, bore: 0.0071303193074883225 }] }, { rpm: 1800, ratio: 1.6, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.1396774766628547, y: 2435541969689642e-32, z: 0.6844746278189727, v: 5.64970293737292, w: 13080819611309542e-31, vz: 4.18054977467012, pitch: 0.6580907359065806, yaw: 5408080000735147e-31, spin: 7.045832676230132, omega: 17220834140954976e-30, roll: -11431817883830272e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.14787724278094727, y: 3518958792918899e-32, z: 0.6911410266099808, v: 5.4582307909018954, w: 8551716100964273e-31, vz: 4.006995516958614, pitch: 0.6319224299338819, yaw: 4973239540628652e-31, spin: -14.15906330915019, omega: -23485177822888146e-31, roll: 4806855361835139e-30, bore: 0.0071303193074883225 }] }, { rpm: 1850, ratio: 1.6, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14011698975198392, y: 24949275372384232e-33, z: 0.6848584348644471, v: 5.706548316476583, w: 1397057509970368e-30, vz: 4.257120441103634, pitch: 0.6653790846913842, yaw: 4791459025310212e-31, spin: 8.436277872921355, omega: 23986811628967276e-31, roll: -1764413232019348e-29, bore: 0.004985656549515258 }, { m: 0.2, t: 0.29541666666666666, x: 0.1479061731431875, y: 3447986744088819e-32, z: 0.691257946892335, v: 5.468853092105062, w: 1044822369251564e-30, vz: 4.018157648621617, pitch: 0.6311902621292403, yaw: 4910068855006224e-31, spin: -14.30315456046385, omega: -10737209488560423e-31, roll: 5850736093909317e-30, bore: 0.0071303193074883225 }] }, { rpm: 1900, ratio: 1.6, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14051654230863364, y: 26186245832653272e-33, z: 0.685201361567645, v: 5.7680101870884455, w: 1387528274464016e-30, vz: 4.332204491989991, pitch: 0.6719673986496523, yaw: 4816098525146804e-31, spin: 9.79332010203987, omega: 33531843697244053e-31, roll: -19474497756220967e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.150207770435048, y: 36469715154690607e-33, z: 0.693010839936601, v: 5.477066582647385, w: 11527222013398102e-31, vz: 4.019854198547494, pitch: 0.6244229151239495, yaw: 4903919999947843e-31, spin: -14.442450599801873, omega: -6246365688928074e-31, roll: 66159400402137955e-31, bore: 0.0071303193074883225 }] }, { rpm: 1950, ratio: 1.6, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14087900191648295, y: 25649054711003537e-33, z: 0.6855043592715181, v: 5.831726884107618, w: 16258946994588095e-31, vz: 4.4060327777527775, pitch: 0.6779185130512587, yaw: 5469689440940594e-31, spin: 11.138132438639019, omega: 18643760569008364e-30, roll: -19333399095399977e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.15022423172646304, y: 3479492167557302e-32, z: 0.6930647954592554, v: 5.48303005471715, w: 9132486781744148e-31, vz: 4.02241121598531, pitch: 0.6236233517902523, yaw: 4831120459733981e-31, spin: -14.568609982136016, omega: -21410308583797576e-31, roll: 31481953993657178e-31, bore: 0.0071303193074883225 }] }, { rpm: 2e3, ratio: 1.6, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14119912345175362, y: 26257251553150947e-33, z: 0.6857584008925921, v: 5.896460781200912, w: 14819419294058848e-31, vz: 4.479636295554338, pitch: 0.6831545524397415, yaw: 4716107528927446e-31, spin: 12.480211290386169, omega: 9982373389449108e-30, roll: -20813573847791007e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.150234458364093, y: 36578340518313475e-33, z: 0.6931052662869132, v: 5.487128936664794, w: 10211592130671756e-31, vz: 4.024070412690409, pitch: 0.6229913111628131, yaw: 5035861223549797e-31, spin: -14.668988421412426, omega: -14695009348430456e-31, roll: 4637342267272186e-30, bore: 0.0071303193074883225 }] }, { rpm: 2050, ratio: 1.6, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14147410990183132, y: 25388568132316657e-33, z: 0.6859513520147785, v: 5.965135552580527, w: 11875106358530609e-31, vz: 4.550409366749224, pitch: 0.6875068920725276, yaw: 4958501185795019e-31, spin: 13.814365473028325, omega: 4909632218759248e-30, roll: -20966726016883738e-30, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.15024293108025316, y: 35310919273671046e-33, z: 0.6931337430958586, v: 5.49043233994433, w: 8182823607343596e-31, vz: 4.024358290537206, pitch: 0.622401209724133, yaw: 5037891356471789e-31, spin: -14.758925231598141, omega: -3483355199191822e-30, roll: 5950868067925516e-30, bore: 0.0071303193074883225 }] }, { rpm: 2100, ratio: 1.6, ks: [{ m: 0.17, t: 0.2370833333333333, x: 0.14167527819243933, y: 2597151132576982e-32, z: 0.6860211926608702, v: 6.037354204060163, w: 15864247231621067e-31, vz: 4.594679177399416, pitch: 0.6903838495831572, yaw: 4948692596738763e-31, spin: 14.998491845732477, omega: 22446922075025888e-30, roll: -317820700822792e-28, bore: 0.004985656549515258 }, { m: 0.2, t: 0.2958333333333334, x: 0.15024928425400258, y: 34340532491952587e-33, z: 0.6931599571249193, v: 5.492615896163791, w: 975449207321287e-30, vz: 4.0247435106155445, pitch: 0.6219162757328298, yaw: 4664681493113735e-31, spin: -14.833259590991965, omega: -39571443968073744e-31, roll: 3584258806284055e-30, bore: 0.0071303193074883225 }] }], rejected: [] };

  // lead.mjs
  var { sin: sin4, cos: cos4, min: min4, max: max4, hypot: hypot4, abs: abs4, atan2: atan24, PI: PI3, sqrt: sqrt4 } = Math;
  var defaults = { reserve: 0.04, releaseMargin: 0.022, maxOmega: 0.01, maxAccel: 0.06, age: 0.05 };
  var finite = Number.isFinite;
  function blocked(b, g, c = defaults) {
    if (!g || ![g.x, g.y, g.normal, g.z, g.depth, b.x, b.y, b.a, b.vx, b.vy, b.omega, b.ax ?? 0, b.ay ?? 0, b.age ?? 0].every(finite)) return "Telemetry";
    if (b.disabled || b.age > c.age) return "Pose stale";
    if (abs4(b.omega) > c.maxOmega || hypot4(b.ax || 0, b.ay || 0) > c.maxAccel) return "Steady speed";
    return null;
  }
  function track(b, g) {
    const h = hub(b);
    return wrap(atan24(g.y - h.y, g.x - h.x) - b.a - PI3);
  }
  function confirm(b, g, k, heading) {
    let margin = Infinity;
    for (const s of k.ks) {
      const reserve = aimed(b, g, 0, s, heading);
      if (!finite(reserve)) return -Infinity;
      margin = min4(margin, reserve);
    }
    return margin;
  }
  function solve(b, g, rows, { reserve = 0.04, lock = null, refine = true } = {}) {
    let best = null;
    const c = cos4(g.normal), s = sin4(g.normal), h = hub(b);
    if ((h.x - g.x) * c + (h.y - g.y) * s < 0.4) return null;
    for (const row of rows) {
      const k = row.ks;
      const near = intercept(b, g, k[0]), far = intercept(b, g, k[1]);
      if (!finite(near + far)) continue;
      const diff = wrap(far - near);
      const center = wrap(near + 0.5 * diff);
      if (abs4(diff) > 0.25) continue;
      const density = refine ? [0, -0.25, 0.25] : [0];
      for (const t2 of lock == null ? density : [0]) {
        const heading = lock ?? wrap(center + t2 * diff), room = confirm(b, g, row, heading);
        if (room >= reserve && (!best || room > best.reserve)) {
          best = { rpm: row.rpm, ratio: row.ratio, heading, reserve: room, lead: wrap(heading - direct(b, g, k[0])), row };
        }
      }
    }
    return best;
  }
  function search(b, g, rows, feasible, { start: start2 = 0, end = 1.5, step: step2 = 0.05, lock = null, reserve = 0.04 } = {}) {
    if (blocked(b, g)) return null;
    for (let t2 = start2; t2 <= end + 1e-8; t2 += step2) {
      const at = advance2(b, t2);
      const k = solve(at, g, rows, { lock, reserve });
      if (k && feasible(k, t2)) return { ...k, wait: t2 };
      if (k && lock == null && abs4(k.heading) > PI3 - 0.16) {
        for (const sign of [-1, 1]) {
          const bound = solve(at, g, rows, { lock: sign * (PI3 - 0.015), reserve });
          if (bound && feasible(bound, t2)) return { ...bound, wait: t2 };
        }
      }
    }
    return null;
  }
  function gripTarget(yaw2, current) {
    let best = Infinity, target;
    for (let n = -2; n <= 2; n++) {
      const a = yaw2 + PI3 * 0.5 + n * PI3;
      const cost = abs4(current - a) + 2 * abs4(yaw2 - PI3 / 2 - a);
      if (abs4(a) > PI3 - 0.015 || abs4(yaw2 - a) > PI3 || cost >= best) continue;
      target = a;
      best = cost;
    }
    return target;
  }
  function travel(delta, limit, accel, v = 0) {
    const r = abs4(delta - 0.5 * v * abs4(v) / accel);
    return abs4(v) / accel + (r <= limit * limit / accel ? 2 * sqrt4(r / accel) : r / limit + limit / accel);
  }

  // launcher.mjs
  var { sin: sin5, cos: cos5, hypot: hypot5, min: min5, max: max5, PI: PI4, abs: abs5, sqrt: sqrt5 } = Math;
  var cap = (v, m) => min5(m, max5(-m, v));
  var R2 = 0.0381;
  var step = 1 / 2400;
  var shotTimeStep = 1 / 120;
  var inertia = { head: 0.12, grip: 0.045 };
  var limits = { head: { a: 10, w: 3.5 }, grip: { a: 15, w: 3 } };
  var touchdown = 0.04;
  var traction = 0.15875 * 20 * 0.55;
  function servo(name, target, dt, alpha) {
    const a = limits[name.kind].a, w2 = limits[name.kind].w;
    const e = target - name.q;
    const v = Math.sign(e) * min5(w2, sqrt5(2 * a * 0.85 * abs5(e)), 38 * abs5(e));
    const acc = cap((v - name.v) * 120, a);
    const damping = 0.06 * cap(name.v / 0.06, 1), J = inertia[name.kind];
    const requested = J * (acc + alpha) + damping;
    name.torque = cap(requested, min5(traction, yaw(name.v)));
    if (abs5(requested) > abs5(name.torque) + 1e-9) name.commandLimited += dt;
    name.v += dt * ((name.torque - damping) / J - alpha);
    name.q += dt * name.v;
    name.need = max5(name.need, abs5(name.torque));
    name.amps = amps(name.torque / (rev.eff * ratio));
    name.speed = max5(name.speed, abs5(name.v * ratio));
  }
  function axis(kind, value) {
    return { kind, q: value, v: 0, torque: 0, amps: 0, speed: 0, need: 0, peakReaction: 0, impulse: 0, overload: 0, burst: 0, longest: 0, excess: 0, commandLimited: 0, drift: 0 };
  }
  var travelTime = (q, target) => travel(target - q.q, limits[q.kind].w, limits[q.kind].a, q.v);
  function nearest(k, b, h) {
    const safe = abs5(k.heading) <= PI4 - 0.01;
    return safe && Number.isFinite(gripTarget(k.heading, h.grip.q));
  }
  function setPosition(h, b, m, delta, layer, mu) {
    const line = calibration_default.init[Math.round(m * 1e3) + "-" + layer];
    const yaw2 = b.a + PI4 / 2, c = cos5(yaw2), d2 = sin5(yaw2);
    const s = h.s = {
      ...calibration_default.setup,
      peakTip: 0,
      tipP: 0,
      tipWork: 0,
      turretYaw: yaw2 - PI4,
      headRate: 0,
      mu,
      peak: 0,
      peakLoad: 0,
      transportLoad: 0,
      b: 0.07366,
      mass: m,
      stiffness: 2500,
      motors: [0, 0, 0].map(() => ({ w: 0, force: 0 })),
      M: [line[16], line[17], 0, 0].map((v) => ({ v, force: 0 })),
      time: 0,
      events: [],
      state: "hold",
      priming: true,
      early: false
    };
    h.p = {
      x: pivot + c * delta + d2 * (line[1] - pivot),
      y: d2 * delta - c * (line[1] - pivot),
      z: line[2],
      vx: d2 * line[3] - delta * d2 * b.omega,
      vy: -c * line[3] + delta * c * b.omega,
      vz: line[4],
      rollRate: line[5],
      omega: b.omega,
      spin: 0,
      axial: true,
      yaw: yaw2,
      pitch: 0,
      contactBits: 0,
      theta: 0,
      peak: 0
    };
    h.ctrl = { prev: line[22], next: line[22], vobs: 0, I: -0.04, req: line[23] };
  }
  function mount(b, { mass = 0.17, delta = 0, layer = 1, mu = 1, park = 94.8 * PI4 / 180, manual = false } = {}) {
    const h = {
      manual,
      t: 0,
      n: 0,
      phase: "Idle",
      head: axis("head", park),
      grip: axis("grip", 0),
      headTarget: park,
      gripGoal: 0,
      twist: [0, 0, 0],
      upperGap: 1,
      lowerGap: 1,
      peakTilt: 0,
      peakOff: 0,
      peakCurrent: 0,
      draws: Array(6).fill(0),
      row: calibration_default.rows[0],
      plan: null,
      fire: null,
      primed: false,
      reason: "Press Z to prepare",
      ready: false,
      attempt: 0,
      worstError: 0,
      free: 0,
      coast: 0
    };
    setPosition(h, b, mass, delta, layer, mu);
    return h;
  }
  function invalidate(h, reason) {
    h.plan = null;
    h.ready = false;
    h.reason = reason;
  }
  var capSpeed = (s, k) => max5(...s.motors.map((o, i) => abs5(o.w * 30 / PI4 - k.rpm * (i ? 1 : k.ratio))));
  function recommend(h, b, g, command) {
    const { s, p, head, grip, t: t2 } = h;
    if (h.phase === "Feeding" || h.phase === "Released" || h.phase === "Fault") return;
    if (!!command.prime !== h.primed) {
      h.primed = !!command.prime;
      h.since = t2;
      h.attempt = t2;
      invalidate(h, "Preparing");
    }
    const interrupted = blocked(b, g);
    const passive = () => {
      if (g && Number.isFinite(track(b, g))) h.headTarget = cap(track(b, g), PI4 - 0.01);
    };
    if (t2 < calibration_default.setup.dur) {
      h.ready = false;
      h.reason = "Seating preload";
      return;
    }
    if (!h.primed) {
      passive();
      return invalidate(h, "Press Z to prepare");
    }
    if (interrupted) {
      passive();
      return invalidate(h, interrupted);
    }
    if (h.plan?.g !== g) h.plan = null;
    if (!h.plan && t2 + 1e-7 >= h.attempt) {
      h.attempt = t2 + 0.05;
      let preferExtraSettle = true;
      const feasible = (k3, d2) => {
        if (!nearest(k3, b, h)) return false;
        const gripFinal = gripTarget(k3.heading, grip.q);
        const delay = max5(travelTime(head, k3.heading), travelTime(grip, gripFinal) + max5(0, calibration_default.setup.dur - t2), capSpeed(s, k3) / 13e3);
        const settle = abs5(sin5(gripFinal)) > 0.84 ? s.dur + (preferExtraSettle && abs5(sin5(gripFinal)) > 0.95 ? 1.55 : 1.2) : 0;
        return d2 + 1e-7 >= max5(delay + 0.15, settle - t2);
      };
      const cfg = { start: max5(0.16, h.since + 0.8 - t2), end: 2.15, step: 0.05, reserve: 0.06 };
      let k2 = search(b, g, calibration_default.rows, feasible, cfg);
      if (!k2 && t2 < s.dur + 1.55) {
        preferExtraSettle = false;
        k2 = search(b, g, calibration_default.rows, feasible, cfg);
      }
      if (k2) {
        if (h.manual) {
          k2.heading = track(advance2(b, k2.wait + k2.row.ks[0].t), g);
          k2.lead = 0;
        }
        h.plan = { ...k2, g, at: t2 + k2.wait };
        h.row = k2.row;
        h.headTarget = k2.heading;
        h.gripGoal = gripTarget(k2.heading, grip.q);
      }
    }
    if (!h.plan) {
      passive();
      return invalidate(h, "No window");
    }
    const k = h.plan, remain = max5(0, k.at - t2);
    const reserve = confirm(advance2(b, remain), g, h.row, k.heading);
    h.reserve = reserve;
    if (!h.manual && reserve < touchdown) {
      h.attempt = t2;
      return invalidate(h, "Reacquiring");
    }
    const yawError = max5(abs5(k.heading - head.q), abs5(h.gripGoal - grip.q));
    const aligned = yawError < 1e-3 && abs5(head.v) < 0.01 && abs5(grip.v) < 0.01;
    const sat = capSpeed(s, h.row) < 10 && s.M.slice(2).every((v) => abs5(v.v - calibration_default.setup.high) < 0.035);
    const stable = p.mask & 8 && abs5(p.vz) < 0.04 && p.z > 0.396 && p.z < 0.412;
    h.ready = remain < 1e-7 && aligned && sat && !!stable;
    if (!h.ready) {
      h.reason = aligned ? "Preparing" : "Leading";
      return;
    }
    h.reason = "Ready";
    if (!command.trigger) return;
    h.fire = {
      rollers: s.M.map((o) => o.v),
      feed: t2,
      heading: head.q,
      pose: { ...b },
      g,
      lead: k.lead,
      reserve,
      rpm: k.rpm,
      ratio: k.ratio,
      yawError,
      rate: [head.v, grip.v],
      velocities: s.motors.map((o) => o.w),
      z: p.z
    };
    h.phase = "Feeding";
    h.ready = false;
    h.reason = "Feeding";
  }
  function fail(h, why) {
    h.phase = "Fault";
    h.reason = why;
    h.ready = false;
  }
  var hr = cos5(62 * PI4 / 180);
  var hz = sin5(62 * PI4 / 180);
  var lr = cos5(67 * PI4 / 180);
  var lz = -sin5(67 * PI4 / 180);
  function envelope(h, b) {
    const { p, s } = h, K = s.layout;
    const ax = cos5(p.yaw) * cos5(p.pitch), ay = sin5(p.yaw) * cos5(p.pitch), az = sin5(p.pitch);
    const support = (x, y2, z) => sqrt5(s.b * s.b + (0.127 * 0.127 - s.b * s.b) * (x * ax + y2 * ay + z * az) ** 2);
    const F = b.a + PI4 + h.head.q, c = cos5(F), d2 = sin5(F), r = hypot5(K.entry, K.r);
    const tireHalf = 0.0127 * abs5(hr * K.entry / r * sin5(K.tilt * PI4 / 180) - hz * cos5(K.tilt * PI4 / 180));
    const dx = p.x - pivot, dy = p.y;
    for (const side of [-1, 1]) {
      const x = lr * side * cos5(b.a), y2 = lr * side * sin5(b.a);
      let innerGap = lr * 0.079905665 + lz * (0.32544 - p.z) - x * dx - y2 * dy - 0.0127 - support(x, y2, lz);
      if (innerGap < 15e-4) {
        for (let j = 25; j <= 105; j++) {
          const angle = j * PI4 / 180;
          const a = cos5(angle), z = -sin5(angle), X = side * a * cos5(b.a), Y2 = side * a * sin5(b.a);
          const g = a * 0.079905665 + z * (0.32544 - p.z) - X * dx - Y2 * dy - 0.0127 - support(X, Y2, z);
          innerGap = max5(innerGap, g);
        }
      }
      if (h.lowerGap > innerGap) {
        h.lowWhen = h.t;
        h.lowZ = h.p.z;
        h.lowPitch = h.p.pitch;
      }
      h.lowerGap = min5(h.lowerGap, innerGap);
      if (h.fire) continue;
      const u = hr * (K.entry * c - side * K.r * d2) / r, v = hr * (K.entry * d2 + side * K.r * c) / r;
      let outerGap = hr * r + hz * (K.beltz - p.z) - u * dx - v * dy - 0.0381 - tireHalf - support(u, v, hz);
      if (outerGap < 2e-3) {
        const phi = K.tilt * PI4 / 180, X = K.entry * c - side * K.r * d2 - dx, Y2 = K.entry * d2 + side * K.r * c - dy, Z = K.beltz - p.z;
        const ux = sin5(phi) * c, uy = sin5(phi) * d2, uz = -cos5(phi);
        let a = Math.atan2(v, u), e = 62 * PI4 / 180;
        for (let angle = 0.3; angle > 1e-3; angle *= 0.5) {
          const aa = a, ee = e;
          for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
            const A3 = aa + j * angle, E = ee + k * angle, x2 = cos5(A3) * cos5(E), y3 = sin5(A3) * cos5(E), z = sin5(E);
            const h2 = x2 * ux + y3 * uy + z * uz;
            const gap = x2 * X + y3 * Y2 + z * Z - 0.0381 * sqrt5(max5(0, 1 - h2 * h2)) - 0.0127 * abs5(h2) - support(x2, y3, z);
            if (gap > outerGap) {
              outerGap = gap;
              a = A3;
              e = E;
            }
          }
        }
      }
      h.upperGap = min5(h.upperGap, outerGap);
    }
  }
  function tick(h, b, dt) {
    const { s, p, ctrl, head, grip, t: t2 } = h;
    const crossing = h.headTarget < -PI4 / 2 + 0.015;
    servo(head, h.headTarget, dt, b.alpha ?? 0);
    servo(grip, t2 < calibration_default.setup.dur || crossing && head.q > -0.45 ? 0 : h.gripGoal, dt, b.alpha ?? 0);
    h.twist[0] = max5(h.twist[0], abs5(head.q));
    h.twist[1] = max5(h.twist[1], abs5(grip.q));
    h.twist[2] = max5(h.twist[2], abs5(head.q - grip.q));
    if (max5(...h.twist) > PI4 + 1e-6) return fail(h, "Cable stop");
    const held = !h.fire;
    const a = b.a + (held ? grip.q + PI4 / 2 : head.q + PI4);
    s.time = t2;
    s.turretYaw = a - PI4;
    s.headRate = b.omega + (held ? grip.v : head.v);
    s.gripOnly = held;
    s.state = held ? "hold" : "fire";
    s.reaction = 0;
    s.upperReaction = 0;
    if (held && !(h.n % 12)) {
      const z = ctrl.next;
      ctrl.next = Math.round(p.z * 2e3) / 2e3;
      const draw2 = h.plan && h.plan.at - t2 <= calibration_default.setup.span;
      const raise = !draw2 && h.plan && t2 >= s.dur ? crossing && head.q - grip.q > -0.58 ? -35e-4 : 25e-4 : 0;
      const err = calibration_default.setup.ref + raise - (draw2 ? calibration_default.setup.draw : 0) - z;
      ctrl.vobs += (z - ctrl.prev - 5e-3 * ctrl.vobs) / 0.017;
      ctrl.prev = z;
      if (abs5(err) < 9e-3) ctrl.I = cap(ctrl.I + 20 * err * 5e-3, 0.04);
      ctrl.req = cap(48 * err + ctrl.I - 0.32 * ctrl.vobs, 1);
    }
    const alpha = b.alpha ?? 0;
    const cx = pivot * cos5(b.a), cy = pivot * sin5(b.a);
    const travel2 = 0.146 - s.guide, frac = max5(0, min5(1, t2 / s.dur));
    s.open = s.guide + travel2 * 0.5 * (1 + cos5(PI4 * frac));
    s.closeSpeed = travel2 * 0.5 * PI4 * sin5(PI4 * frac) / s.dur;
    p.mask = 0;
    axial(s, p, dt, { ax: (b.ax || 0) - cx * b.omega ** 2 - cy * alpha, ay: (b.ay || 0) - cy * b.omega ** 2 + cx * alpha });
    if (held) h.registrationPeak = max5(h.registrationPeak ?? 0, s.peakTip);
    if (!Number.isFinite(s.tipP + s.peakTip) || s.tipP > 0.55 || s.peakTip > 15) return fail(h, "Centering limit");
    if (held && !(p.mask & 8)) return fail(h, "Grip lost");
    if (held) {
      h.peakOff = max5(h.peakOff, hypot5(p.x - pivot, p.y));
      h.peakTilt = max5(h.peakTilt, abs5(p.pitch));
      envelope(h, b);
      if (h.lowerGap <= 0 || h.upperGap <= 0) return fail(h, "Envelope limit");
    }
    if (!held && p.z < 0.48) {
      envelope(h, b);
      if (h.lowerGap <= 0) return fail(h, "Lower bank");
    }
    for (const q of [head, grip]) {
      const load = q === head ? s.upperReaction : s.reaction;
      q.v -= dt * load / inertia[q.kind];
      q.peakReaction = max5(q.peakReaction, abs5(load));
      q.impulse += abs5(load) * dt;
      if (abs5(load) > traction) {
        q.overload += dt;
        q.burst += dt;
        q.longest = max5(q.longest, q.burst);
        q.excess += dt * (abs5(load) - traction);
      } else q.burst = 0;
      if (!held) q.drift = max5(q.drift, abs5(q.q - (q === head ? h.fire.heading : h.gripGoal)));
    }
    if (!Number.isFinite(head.need + grip.need + head.v + grip.v)) return fail(h, "Nonfinite yaw");
    if (!held) {
      const mismatch = abs5(sin5(head.q - grip.q + PI4 / 2));
      h.worstError = max5(h.worstError, mismatch);
      if (h.worstError > 2e-3) return fail(h, "Receiver skew");
    }
    const currents = [head.amps, grip.amps];
    const { rpm, ratio: ratio2 } = h.row;
    s.M.forEach((o, i) => {
      const J = i < 2 ? calibration_default.setup.inertiaL : calibration_default.setup.inertiaU, target = i < 2 ? held ? ctrl.req : calibration_default.setup.low : calibration_default.setup.high;
      const tau = cap(J * (target - o.v) / ((i < 2 ? 32e-4 : 8e-3) * R2), feed(i, o.v, t2, held, target));
      currents.push(amps(tau * gear(i) / rev.eff));
      o.v += dt * (tau - 8e-3 * cap(o.v / 0.03, 1) - o.force * R2) * R2 / J;
      o.force = 0;
    });
    h.peakCurrent = max5(h.peakCurrent, currents.reduce((a2, b2) => a2 + b2, 0));
    currents.forEach((a2, i) => h.draws[i] = max5(h.draws[i], a2));
    s.motors.forEach((o, i) => {
      const target = h.primed ? rpm * (i ? 1 : ratio2) * PI4 / 30 : 0;
      o.w += dt * (cap(0.08 * (target - o.w), 0.48) - o.force * 0.0508 - 5e-5 * o.w) / 240225e-9;
      o.force = 0;
    });
    h.free = p.mask ? 0 : h.free + dt;
    h.coast = max5(h.coast, h.free);
    h.n++;
    h.t = h.n * dt;
    if (p.bore <= 0) return fail(h, "Bore collision");
    if (p.out) {
      if (p.contactBits !== 7 || !h.fire) return fail(h, "Incomplete wheel contact");
      const pose = advance2(b, dt), origin = hub(pose), f = h.exit = {
        x: origin.x + p.x - pivot,
        y: origin.y + p.y,
        z: p.z,
        vx: origin.vx + p.vx,
        vy: origin.vy + p.vy,
        vz: p.vz,
        axis: axisFor(p.yaw, p.pitch),
        spin: p.spin,
        omega: p.omega,
        axialSpin: p.rollRate - p.omega * sin5(p.pitch),
        mass: s.mass,
        g: h.fire.g
      };
      h.phase = "Released";
      h.reason = "In flight";
      h.delay = h.t - h.fire.feed;
      return;
    }
    if (p.z < 0.33 || p.z > 0.88 || hypot5(p.x - pivot, p.y) > 0.5 || h.fire && h.t - h.fire.feed > 0.8) return fail(h, "Feed failure");
  }
  function update(h, b, g, command) {
    if (h.phase === "Fault" || h.phase === "Released") return;
    if (h.n % 40 === 0) recommend(h, b, g, command);
    for (let i = 0; i < 20; i++) {
      tick(h, advance2(b, i * step), step);
      if (h.phase === "Fault" || h.phase === "Released") return;
    }
  }

  // arena.mjs
  var { PI: PI5, sin: sin6, cos: cos6, min: min6, max: max6, abs: abs6, hypot: hypot6 } = Math;
  var cap2 = (x, r) => max6(-r, min6(r, x));
  var radius = 0.57;
  var walls = bio_layout_default.perimeter.map(([x, y2]) => [x * 1e-3, y2 * 1e-3]);
  var silos = bio_layout_default.silos.map((f) => ({ x: f.center[0] * 1e-3, y: f.center[1] * 1e-3, w: f.size[0] * 1e-3, h: f.size[1] * 1e-3 }));
  function allowed(x, y2) {
    for (let i = 0; i < walls.length; i++) {
      const [ax, ay] = walls[i], [bx, by] = walls[(i + 1) % walls.length];
      const dx = bx - ax, dy = by - ay;
      if (dx * (y2 - ay) - dy * (x - ax) < radius * hypot6(dx, dy)) return false;
    }
    for (const q of silos) if (hypot6(max6(0, abs6(x - q.x) - 0.5 * q.w), max6(0, abs6(y2 - q.y) - 0.5 * q.h)) < radius) return false;
    if (abs6(x) > 7.707 - radius && abs6(y2) < 1.93 + radius) return false;
    return true;
  }
  function reset({ mass = 0.17, manual = false, preload = true } = {}) {
    const b = { x: 0, y: 0, a: -PI5 / 2, vx: 0, vy: 0, ax: 0, ay: 0, alpha: 0, omega: 0, age: 1 / 60 };
    const h = mount(b, { mass, manual });
    if (preload) for (let n = 0; n < Math.round(h.s.dur / shotTimeStep); n++) update(h, b, goals[3], { prime: false, trigger: false });
    return { b, h, g: goals[3], time: 0, prime: false, flight: null, result: null, tail: [], path: [], mass, manual };
  }
  function control(w2, { x = 0, y: y2 = 0, yaw: yaw2 = 0, prime = false, trigger: trigger2 = false, accel = 4.2, fast = false } = {}) {
    const b = w2.b, h = w2.h;
    const top = fast ? 3 : 1.8, l = max6(1, hypot6(x, y2));
    const dx = top * x / l - b.vx, dy = top * y2 / l - b.vy;
    const gain = min6(1 / shotTimeStep, accel / max6(1e-8, hypot6(dx, dy)));
    b.ax = gain * dx;
    b.ay = gain * dy;
    b.alpha = cap2((1.2 * yaw2 - b.omega) / shotTimeStep, 3);
    const next = advance2(b, shotTimeStep);
    next.a = wrap(next.a + 0.5 * b.alpha * shotTimeStep * shotTimeStep);
    next.omega += b.alpha * shotTimeStep;
    const wall = !allowed(next.x, next.y);
    if (!w2.flight && !w2.result) {
      if (wall && h.phase !== "Fault") {
        h.phase = "Fault";
        h.reason = "Chassis impact \xB7 reset";
      } else update(h, b, w2.g, { prime, trigger: trigger2 });
      if (h.exit) w2.flight = { ...h.exit };
    }
    if (wall) {
      b.vx = b.vy = b.ax = b.ay = 0;
    } else Object.assign(b, next);
    w2.time += shotTimeStep;
    if (!w2.path.length || hypot6(b.x - w2.path.at(-1)[0], b.y - w2.path.at(-1)[1]) > 0.03) {
      w2.path.push([b.x, b.y]);
      if (w2.path.length > 96) w2.path.shift();
    }
    if (w2.flight && !w2.result) {
      const f = w2.flight;
      w2.tail.push([f.x, f.y, f.z]);
      const status = stepShot(f, shotTimeStep);
      if (status !== "flight") {
        w2.result = status;
        h.reason = status === "hit" ? "Scored" : "Miss";
        h.ready = false;
      }
    }
  }

  // view.mjs
  var { cos: cos7, sin: sin7, PI: PI6, max: max7, min: min7, hypot: hypot7, atan2: atan25, abs: abs7 } = Math;
  var el = (k) => document.getElementById(k);
  var canvas = el("map");
  var ctx = canvas.getContext("2d");
  var pressed = /* @__PURE__ */ new Set();
  var w;
  var primed = false;
  var trigger = false;
  var B2 = false;
  var Y = false;
  var t = 0;
  var then = performance.now();
  function start() {
    w = reset({ mass: +el("mass").value, manual: el("assist").value === "direct" });
    w.g = goals[+el("goal").value];
    primed = false;
    trigger = false;
    t = 0;
  }
  function lost() {
    pressed.clear();
    trigger = false;
    primed = false;
  }
  start();
  el("reset").onclick = start;
  for (const key2 of ["mass", "goal", "assist"]) el(key2).onchange = start;
  el("arm").onclick = () => primed = !primed;
  el("feed").onpointerdown = (e) => {
    trigger = true;
    e.target.setPointerCapture(e.pointerId);
  };
  el("feed").onlostpointercapture = () => trigger = false;
  el("feed").onpointerup = () => trigger = false;
  el("feed").onpointercancel = () => trigger = false;
  window.addEventListener("keydown", (e) => {
    if (e.target instanceof HTMLSelectElement || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === "Space") e.preventDefault();
    if (e.repeat) return;
    pressed.add(e.code);
    if (e.code === "KeyZ") primed = !primed;
    if (e.code === "KeyR") start();
  });
  window.addEventListener("keyup", (e) => pressed.delete(e.code));
  window.addEventListener("blur", lost);
  document.addEventListener("visibilitychange", () => {
    lost();
    then = performance.now();
  });
  var key = (k) => Number(pressed.has(k));
  function input() {
    let pad;
    try {
      pad = Array.from(navigator.getGamepads?.() ?? []).find((p) => p && p.mapping === "standard");
    } catch {
    }
    const hit = (k) => !!pad?.buttons?.[k]?.pressed;
    const axis2 = (k) => {
      const a = pad?.axes?.[k] ?? 0;
      return abs7(a) < 0.14 ? 0 : a;
    };
    if (hit(1) && !B2) primed = !primed;
    if (hit(3) && !Y) start();
    B2 = hit(1);
    Y = hit(3);
    return {
      x: key("KeyD") - key("KeyA") + axis2(0),
      y: key("KeyW") - key("KeyS") - axis2(1),
      yaw: key("KeyJ") - key("KeyL") - axis2(2),
      fast: key("ShiftLeft") || key("ShiftRight"),
      prime: primed,
      trigger: trigger || !!key("Space") || hit(7)
    };
  }
  var red = "#ff7480";
  var blue = "#5fabff";
  var mint = "#62f3cd";
  var amber = "#ffd35e";
  var round = (x, y2, r, color, stroke2) => {
    ctx.beginPath();
    ctx.arc(x, y2, r, 0, 2 * PI6);
    if (color) {
      ctx.fillStyle = color;
      ctx.fill();
    }
    if (stroke2) {
      ctx.strokeStyle = stroke2;
      ctx.stroke();
    }
  };
  function rect(x, y2, a, b, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x - a / 2, y2 - b / 2, a, b);
  }
  function stroke(points, color, weight = 0.018, dash = []) {
    ctx.lineWidth = weight;
    ctx.strokeStyle = color;
    ctx.setLineDash(dash);
    ctx.beginPath();
    points.forEach(([x, y2], i) => i ? ctx.lineTo(x, y2) : ctx.moveTo(x, y2));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function caption(x, y2, text, color = "#9cb8ca", size = 0.23) {
    ctx.save();
    ctx.translate(x, y2);
    ctx.scale(1, -1);
    ctx.fillStyle = color;
    ctx.font = "600 " + size + "px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
  function draw() {
    const W = canvas.clientWidth, H = canvas.clientHeight, d2 = min7(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(W * d2) || canvas.height !== Math.round(H * d2)) {
      canvas.width = Math.round(W * d2);
      canvas.height = Math.round(H * d2);
    }
    const k = min7(W / 18.2, H / 8.7);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(k * d2, 0, 0, -k * d2, W * d2 / 2, H * d2 / 2);
    stroke([...walls, walls[0]], "#52728b", 0.06);
    ctx.fillStyle = "#192f45";
    ctx.fill();
    for (let i = -7; i <= 7; i++) stroke([[i, -4], [i, 4]], i === 0 ? "#3e576b" : "#233d52", 0.014);
    for (let i = -3; i <= 3; i++) stroke([[-7.9, i], [7.9, i]], "#233d52", 0.014);
    for (const a2 of bio_layout_default.lines) stroke(a2.polyline.map(([x, y2]) => [x / 1e3, y2 / 1e3]), a2.alliance === "red" ? "#ac515c" : "#478bc5", 0.035);
    for (const dir of [-1, 1]) {
      rect(dir * 8.2, 0, 0.95, 3.86, dir < 0 ? "#633945" : "#294e76");
      caption(dir * 8.2, 0, "Barn", "#c0d0de", 0.224);
    }
    for (const q of silos) rect(q.x, q.y, q.w, q.h, "#365568");
    for (const g of goals) {
      const color = g.team === "blue" ? blue : red, sign = Math.sign(g.y);
      stroke([[g.x - 0.305, g.y], [g.x + 0.305, g.y]], color, 0.08);
      if (g === w.g) {
        round(g.x, g.y, 0.33, null, amber);
        round(g.x, g.y, 0.08, amber);
      }
      caption(g.x, g.y + 0.4 * sign, g.team === "red" ? "Red" : "Blue", g === w.g ? amber : color);
    }
    const b = w.b, h = w.h, p = hub(b), a = b.a + PI6 + h.head.q;
    stroke(w.path, "#a6b7c87f", 0.032);
    stroke([[p.x, p.y], [w.g.x, w.g.y]], "#cedcee", 0.02, [0.1, 0.095]);
    const reach = hypot7(w.g.x - p.x, w.g.y - p.y);
    stroke([[p.x, p.y], [p.x + reach * cos7(a), p.y + reach * sin7(a)]], mint, 0.026);
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.a);
    rect(0, 0, 0.89, 0.84, "#b84b5c");
    rect(0, 0, 0.745, 0.685, "#d7e2ed");
    rect(0.49, 0, 0.28, 0.51, "#71899b");
    rect(0.625, 0, 0.052, 0.51, "#0c1b28");
    for (const x of [-1, 1]) for (const y2 of [-1, 1]) rect(x * 0.32, y2 * 0.286, 0.12, 0.105, "#1c2f43");
    rect(0.17, 0, 0.15, 0.6, "#6e8599");
    rect(0.346, 0, 0.048, 0.14, "#f7f8f9");
    ctx.restore();
    round(p.x, p.y, 0.22, "#092432", mint);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(a);
    rect(0.2, 0, 0.43, 0.128, mint);
    rect(0.42, 0, 0.11, 0.245, "#29a99b");
    ctx.restore();
    if (!w.flight) {
      round(p.x + h.p.x - pivot, p.y + h.p.y, 0.088, amber);
    }
    if (w.tail.length) {
      stroke(w.tail, amber, 0.05);
      const f = w.flight;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(atan25(f.axis[1], f.axis[0]));
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.145, 0.086, 0, 0, 2 * PI6);
      ctx.fillStyle = amber;
      ctx.fill();
      ctx.restore();
    }
    const set = (id, str) => {
      if (el(id).textContent !== str) el(id).textContent = str;
    };
    const degrees = (x) => (x * 180 / PI6).toFixed(1) + "\xB0";
    set("drive", hypot7(b.vx, b.vy).toFixed(2) + " m/s");
    set("head", degrees(h.head.q));
    set("lead", h.fire || h.plan ? degrees((h.fire || h.plan).lead) : "\u2014");
    set("delay", h.delay ? Math.round(1e3 * h.delay) + " ms" : "\u2014");
    set("margin", Number.isFinite(w.flight?.margin) ? Math.floor(w.flight.margin * 1e3) + " mm" : "\u2014");
    set("rpm", [1, 0].map((i) => Math.round(h.s.motors[i].w * 30 / PI6)).join(" / "));
    set("msg", h.reason);
    set("flight", w.flight ? "Fed at " + hypot7(h.fire.pose.vx, h.fire.pose.vy).toFixed(2) + " m/s \xB7 Flight " + Math.round(w.flight.age * 1e3) + " ms \xB7 " + w.flight.z.toFixed(2) + " m high" : "Hub to port " + reach.toFixed(2) + " m \xB7 " + Math.round(1e3 * w.mass) + " g");
    el("arm").classList.toggle("on", primed);
    el("led").classList.toggle("ready", h.ready || w.result === "hit");
  }
  function animate(now) {
    const command = input();
    el("feed").classList.toggle("on", command.trigger);
    if (!document.hidden) t += min7(0.075, (now - then) / 1e3);
    then = now;
    while (t >= shotTimeStep) {
      control(w, command);
      t -= shotTimeStep;
    }
    draw();
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
})();
