// Six clocks, one ownership ledger. All times in seconds from the start of auto.
// The queue at each feeder is shared. Only actual arrivals change the score.
const Squad = (() => {
  const names = ["Gadgeteer", "Mystic", "Commander"],
    endNames = [
      "Keep scoring",
      "Park",
      "Low climb",
      "Medium climb",
      "High climb",
    ];
  const presets = [
    "GMC",
    "CCC",
    "MMM",
    "GGG",
    "CCM",
    "CCG",
    "CMM",
    "CGG",
    "MMG",
    "MGG",
  ];
  const classes = (s) => Array.from(s, (c) => "GMC".indexOf(c));
  const levels = [
    ["Offline", 0, 0, 0],
    ["Developing", 1.55, 0.7, 0.72],
    ["Average", 1.24, 0.82, 0.9],
    ["Elite", 1, 0.92, 0.98],
  ];
  const defaults = {
    partners: [1, 2],
    enemy: [0, 1, 2],
    ally: 2,
    partner2: -1,
    foe: 2,
    auto: 2,
    cycle: [12, 12, 12],
    accuracy: 92,
    delay: 4,
    traffic: 0.75,
    end: 1,
    opEnd: 1,
    allyEnd: 1,
    end2: -1,
    park: 100,
    climb: 85,
    penalty: 1,
    policy: 1,
    panels: 6,
    access: 12,
    order: 0,
    field: true,
    queue: true,
  };
  const openings = ["BBBP", "BBPB", "BPBB", "PBBB"];
  const rp = (exits, partial, full, tower, margin) => ({
    win: margin > 0 ? 3 : margin === 0 ? 1 : 0,
    exit: +(exits === 3),
    ownership: +(partial >= 8 || full >= 5),
    tower: +(tower >= 60),
  });
  const score = (sum) => sum.win + sum.exit + sum.ownership + sum.tower;
  const count = (s, p) => s.split(p).length - 1;
  const mix = (arr) => arr.map((i) => "GMC"[i]).join("");
  function draw(seed, id, trip, k) {
    let h =
      Math.imul(seed + 1, 0x9e3779b1) ^
      Math.imul(id + 1, 0x85ebca6b) ^
      Math.imul(trip + 3, 0xc2b2ae35) ^
      Math.imul(k + 1, 0x27d4eb2d);
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const paid = [0, 5, 20, 35, 50],
    reserve = [0, 5, 10, 15, 20],
    ownership = (x) =>
      x === 4 ? 25 : x >= 2 ? 10 : x === -4 ? -25 : x <= -2 ? -10 : 0;
  // Score a candidate chunk on the current board, before travel and missed attempts.
  function value(x, s) {
    const initial = x;
    let bank = 0,
      partial = false;
    for (let k = 0; k < s.length; k++) {
      if (s[k] === "P") {
        if (x === -1) return null;
        x = x <= -2 ? 0 : Math.min(4, x + 2);
      } else {
        if (x >= 2) bank += 3;
        else {
          if (x >= -1) bank++;
          x++;
        }
      }
      partial ||= x === 2 || x === 3;
    }
    return {
      gain: bank + ownership(x) - ownership(initial),
      partial,
      full: x === 4,
    };
  }
  const limits = {
    ally: [0, 3],
    partner2: [-1, 3],
    foe: [0, 3],
    auto: [0, 2],
    accuracy: [0, 100],
    delay: [0, 40, 0.5],
    traffic: [0, 8, 0.25],
    end: [0, 4],
    opEnd: [0, 4],
    allyEnd: [0, 4],
    end2: [-1, 4],
    park: [0, 100],
    climb: [0, 100],
    penalty: [0, 5, 0.1],
    policy: [0, 3],
    order: [0, 3],
  };
  const roleOK = (n) => Number.isInteger(n) && n >= 0 && n < 3;
  const inRange = (n, min, max, step = 1) =>
    Number.isFinite(n) &&
    n >= min &&
    n <= max &&
    Math.abs(n / step - Math.round(n / step)) < 1e-7;
  function validate(v, role = 0, mode = "normal") {
    const reject = (k) => {
      throw RangeError("Invalid 3v3 setting · " + k);
    };
    if (!v || typeof v !== "object" || Array.isArray(v)) reject("settings");
    if (!roleOK(role) || !["normal", "weak", "solo", "absent"].includes(mode))
      reject("class or mode");
    for (const [key, size] of [
      ["partners", 2],
      ["enemy", 3],
      ["cycle", 3],
    ]) {
      const a = v[key];
      if (
        !Array.isArray(a) ||
        a.length !== size ||
        ![...a].every(key === "cycle" ? (n) => inRange(n, 9, 30, 0.1) : roleOK)
      )
        reject(key);
    }
    for (const key in limits) if (!inRange(v[key], ...limits[key])) reject(key);
    if (![6, 12].includes(v.panels) || ![6, 12, 20].includes(v.access))
      reject("field reach");
    if (typeof v.field !== "boolean" || typeof v.queue !== "boolean")
      reject("floor or queue");
    return v;
  }
  function trial(q, role, seed = 0, mode = "normal", trace = false) {
    validate(q, role, mode);
    if (!inRange(seed, 0, 0xffffffff)) throw RangeError("Invalid seed");
    return simulate(q, role, seed, mode, trace);
  }
  function simulate(q, role, seed, mode, trace) {
    const m = Heist.fresh(20),
      slots = [role, ...q.partners, ...q.enemy],
      events = [],
      log = [];
    const depot = () => ({
      P: 7,
      B: 15,
      floor: q.field ? 15 : 0,
      pc: [0, 0, 0],
      bc: 0,
      returned: { P: 0, B: 0 },
      used: { P: 0, B: 0 },
      minP: 7,
      minB: 15,
    });
    const stock = [depot(), depot()],
      claim = [Array(20).fill(0), Array(20).fill(0)];
    const bots = slots.map((c, id) => {
      const side = +(id >= 3),
        tier =
          id === 0
            ? 3
            : side
              ? q.foe
              : mode === "solo"
                ? 0
                : mode === "weak"
                  ? 1
                  : id === 2 && q.partner2 >= 0
                    ? q.partner2
                    : q.ally;
      const [, pace, rate, exit] = levels[tier],
        active = tier > 0 && !(mode === "absent" && id === 0);
      const end =
        id === 0
          ? q.end
          : side
            ? q.opEnd
            : id === 2 && q.end2 >= 0
              ? q.end2
              : q.allyEnd;
      return {
        id,
        c,
        side,
        pace,
        active,
        end,
        exit: active && draw(seed, id, -1, 1) < exit,
        accuracy: id === 0 ? q.accuracy / 100 : rate,
        held: 0,
        trip: 0,
        wait: 0,
        scored: 0,
        hits: 0,
        attempts: 0,
        blocked: 0,
        bank: 0,
        tower: 0,
        denied: 0,
        full: new Set(),
        partial: new Set(),
        deadline: 135 - reserve[end],
      };
    });
    function schedule(t, id, type, data) {
      if (t > 135.000001) return;
      // Resolve simultaneous arrivals deterministically without perturbing physical time.
      const key = draw(seed, id, 0, 20);
      let n = events.length;
      while (
        n &&
        (events[n - 1].t > t ||
          (events[n - 1].t === t && events[n - 1].key > key))
      )
        n--;
      events.splice(n, 0, { t, key, id, type, data });
    }
    function take(s, p, n) {
      s[p] -= n;
      s.used[p] += n;
      s.minP = Math.min(s.minP, s.P);
      s.minB = Math.min(s.minB, s.B);
      if (s[p] < 0) throw Error("Overcommitted inventory");
    }
    function deliver(b, d, p, t, auto, serial) {
      const i = b.side,
        prior = m.bonus[i],
        turn = b.trip;
      const before = (i ? -1 : 1) * m.level[d],
        skip = p === "P" && before === -1;
      const hit = !skip && draw(seed, b.id, turn, serial) < b.accuracy;
      b.attempts++;
      if (hit) {
        const r = Heist.play(m, i, d, p, auto);
        b.hits++;
        b.bank += r.bank + (m.bonus[i] - prior);
        b.denied +=
          Math.max(0, -ownership(before)) - Math.max(0, -ownership(r.to));
        if (r.to === 4) b.full.add(d);
        if (r.to === 2 || r.to === 3) b.partial.add(d);
        schedule(t + q.delay, b.id, "return", p);
      } else if (p === "P") b.held++;
      if (skip) b.blocked++;
      if (trace)
        log.push({
          t,
          id: b.id,
          d,
          p,
          hit,
          skip,
          auto,
          trip: turn,
          level: m.level[d],
          score: [Heist.total(m, 0), Heist.total(m, 1)],
        });
    }
    function target(b, s, t) {
      const i = b.side,
        hasPanel = s.includes("P"),
        limit = hasPanel
          ? s.includes("B")
            ? Math.min(q.panels, q.access)
            : q.panels
          : q.access;
      let best = -Infinity,
        d = -1;
      const hunting = m.partial[i].size < 8 && m.full[i].size < 5;
      for (let k = 0; k < limit; k++) {
        const x = (i ? -1 : 1) * m.level[k],
          r = value(x, s);
        if (!r) continue;
        const gainFull = r.full && !m.full[i].has(k),
          gainPartial = r.partial && !m.partial[i].has(k);
        const priority =
          (b.id !== 0 || q.policy !== 0) && hunting
            ? (gainFull ? 18 : 0) + (gainPartial ? (s === "BB" ? 34 : 10) : 0)
            : 0;
        const contest = claim[i][k] > t ? 40 : 0;
        const deny = i && q.policy === 2 && x < 0 ? 13 : 0;
        const v =
          r.gain +
          priority +
          deny -
          contest -
          (k >= 12 ? 3 : k >= 6 ? (hasPanel ? 2 : 1) : 0) +
          draw(seed, b.id, b.trip, k + 45) * 0.2;
        if (v > best) {
          d = k;
          best = v;
        }
      }
      return d;
    }
    function spacing(s, k) {
      if (!k) return 0;
      return s[k] === "P"
        ? s[k - 1] === "P"
          ? 0.8
          : 2.3
        : s[k - 1] === "P"
          ? 1.6
          : 0.4;
    }
    function scheduleVisit(b, t, s, auto = false, d = -1) {
      if (!auto) {
        // Lock order only for the 'fixed route' control. Decide before the first release.
        if (s === "BBBP" && (b.id !== 0 || q.policy !== 0)) {
          const sign = b.side ? -1 : 1,
            local = m.level
              .slice(0, Math.min(q.panels, q.access))
              .map((x) => sign * x);
          if (
            b.id === 0 &&
            q.policy === 3 &&
            local.some((x) => x <= -2) &&
            m.level.slice(0, q.access).some((x) => x >= 2) &&
            (m.full[0].size >= 5 || m.partial[0].size >= 8 || t > 92)
          ) {
            s = "BBB";
            b.route.push("P");
            b.retarget = 2.3;
          } else if (
            local.some((x) => x <= -3) &&
            !local.some((x, k) => x >= 0 && x < 2 && !m.full[b.side].has(k))
          ) {
            s = "PBBB";
            t += 0.9;
          }
        }
        d = target(b, s, t);
      }
      if (d < 0) {
        b.wait += Math.min(0.5, Math.max(0, b.deadline - t));
        schedule(t + 0.5, b.id, "retry", s);
        return;
      }
      const entry =
        t + (auto ? 0 : d >= 12 ? 2 : d >= 6 ? (s.includes("P") ? 2 : 1) : 0);
      let next = entry,
        last = null;
      for (let k = 0; k < s.length; k++) {
        next += spacing(s, k);
        if (next > (auto ? 15 : b.deadline) + 0.000001) break;
        last = next;
        schedule(next, b.id, "piece", { s, k, d, auto });
      }
      // A late arrival that cannot release a piece must not block a teammate.
      if (last !== null)
        claim[b.side][d] = Math.max(claim[b.side][d], last + 0.12);
    }
    // Every class starts with a legal preload deducted from its own station.
    for (const b of bots) {
      if (!b.active) continue;
      const s = [openings[b.id === 0 ? q.order : 0], "BBB", "P"][b.c],
        pool = stock[b.side];
      if (!Heist.legal(b.c, s, true)) throw Error("Bad preload");
      take(pool, "P", count(s, "P"));
      take(pool, "B", count(s, "B"));
      if (b.exit)
        scheduleVisit(
          b,
          4.6 * b.pace + draw(seed, b.id, 0, 10),
          s,
          true,
          b.side
            ? (5 -
                b.id +
                (q.auto === 1
                  ? 3
                  : q.auto === 2
                    ? Math.floor(draw(seed, 3, 0, 40) * 6)
                    : 0)) %
                6
            : b.id,
        );
      else {
        b.held = count(s, "P");
        b.carry = count(s, "B");
      }
      schedule(15 + draw(seed, b.id, 0, 11) * 0.4, b.id, "load");
      if (b.end) {
        const success =
          draw(seed, b.id, -1, 2) <
          (b.end === 1 ? q.park / 100 : q.climb / 100);
        b.tower = success ? paid[b.end] : 0;
      }
    }
    while (events.length) {
      const { t, id, type, data } = events.shift(),
        b = bots[id],
        pool = stock[b.side];
      if (type === "return") {
        pool[data]++;
        pool.returned[data]++;
        continue;
      }
      if (t > b.deadline + 0.000001) continue;
      if (type === "load") {
        const order = b.id === 0 ? q.order : 0,
          s = [openings[order], "BBBBBB", "PPP"][b.c];
        const P = count(s, "P") - b.held,
          B = count(s, "B") - (b.carry || 0),
          floor = b.c === 1 ? Math.min(B, pool.floor) : 0;
        const chute = B - floor;
        const lane = pool.pc.indexOf(Math.min(...pool.pc)),
          turn = P && chute ? 2 * b.pace : 0;
        if (
          pool.P < P ||
          pool.B < chute ||
          (q.queue && ((P && pool.pc[lane] > t) || (chute && pool.bc > t)))
        ) {
          b.wait += Math.min(0.25, Math.max(0, b.deadline - t));
          schedule(t + 0.25, id, "load");
          continue;
        }
        take(pool, "P", P);
        take(pool, "B", chute);
        pool.floor -= floor;
        if (P) pool.pc[lane] = t + (0.6 + 0.65 * P) * b.pace;
        if (chute) pool.bc = t + turn + (0.55 + 0.45 * chute) * b.pace;
        b.held = 0;
        b.carry = 0;
        b.trip++;
        const pace = b.pace,
          loop = (id === 0 ? q.cycle[b.c] : defaults.cycle[b.c]) * pace;
        const overhead =
          q.traffic * 2 * draw(seed, id, b.trip, 30) +
          (id === 0 && b.end > 1 ? q.penalty : 0);
        // Reference loops include a single delivery visit and the return. Retargeting is additional.
        const span = b.c === 1 ? 2 : b.c === 2 ? 1.6 : 3.1;
        const service = Math.max(
          P ? (0.6 + 0.65 * P) * pace : 0,
          chute ? turn + (0.55 + 0.45 * chute) * pace : 0,
        );
        const first =
          t +
          Math.max(service + 1.1 * pace, loop - 1.7 * pace - span) +
          overhead;
        const side = b.side,
          sign = side ? -1 : 1,
          shared = Math.min(q.panels, q.access);
        const split =
          b.c === 0 &&
          s === "BBBP" &&
          (id || q.policy !== 0) &&
          m.level
            .slice(0, shared)
            .some((x, d) => x * sign === 0 && !m.full[side].has(d)) &&
          m.level.slice(0, q.access).some((x) => x * sign === -4) &&
          !(id === 0 && q.policy === 3 && t > 85);
        const chasePartial =
          (id || q.policy !== 0) &&
          b.c === 0 &&
          s === "BBBP" &&
          q.access >= 8 &&
          m.partial[side].size < 8 &&
          m.full[side].size < 4 &&
          m.level
            .slice(0, q.access)
            .some(
              (x, k) =>
                x * sign >= 0 && x * sign < 2 && !m.partial[side].has(k),
            ) &&
          m.level
            .slice(0, shared)
            .filter(
              (x, k) => x * sign >= 0 && x * sign < 2 && !m.full[side].has(k),
            ).length === 0;
        const route =
          b.c === 1
            ? ["BB", "BB", "BB"]
            : b.c === 2
              ? ["PP", "P"]
              : chasePartial
                ? ["BB", "BP"]
                : split
                  ? ["B", "BBP"]
                  : [s];
        schedule(first, id, "visit", { route, serial: 0 });
      } else if (type === "retry") scheduleVisit(b, t, data);
      else if (type === "visit") {
        b.route = data.route;
        b.serial = data.serial;
        scheduleVisit(b, t, b.route.shift());
      } else {
        const { s, k, d, auto } = data;
        deliver(b, d, s[k], t, auto, auto ? k : b.serial++);
        if (auto || k < s.length - 1) continue;
        if (b.route.length) {
          schedule(t + (b.retarget || (b.c === 2 ? 1.6 : 1.05)), id, "visit", {
            route: b.route,
            serial: b.serial,
          });
          b.retarget = 0;
        } else {
          b.scored++;
          schedule(t + 1.7 * b.pace + (b.held ? 0.8 : 0), id, "load");
        }
      }
    }
    function side(i) {
      const a = bots.filter((b) => b.side === i),
        tower = a.reduce((n, b) => n + b.tower, 0),
        exits = a.filter((b) => b.exit).length;
      return {
        points: Heist.total(m, i) + tower,
        tower,
        exits,
        partial: m.partial[i].size,
        full: m.full[i].size,
        bank: m.earned[i] + m.bonus[i],
      };
    }
    const teams = [side(0), side(1)],
      margin = teams[0].points - teams[1].points;
    teams.forEach((a, i) => {
      a.rp = rp(a.exits, a.partial, a.full, a.tower, i ? -margin : margin);
      a.total = score(a.rp);
    });
    return { teams, margin, bots, m, stock, log };
  }

  function batch(q, role, N = 64, mode = "normal", record = false) {
    validate(q, role, mode);
    if (!inRange(N, 1, 100000)) throw RangeError("Choose 1–100000 trials.");
    const runs = [];
    const a = {
      rp: 0,
      win: 0,
      control: 0,
      tower: 0,
      exit: 0,
      margin: 0,
      full: 0,
      partial: 0,
      wait: 0,
      visits: 0,
      bank: 0,
      denied: 0,
      score: 0,
      opp: 0,
      climb: 0,
    };
    for (let seed = 0; seed < N; seed++) {
      const r = simulate(q, role, seed, mode, false),
        team = r.teams[0],
        b = r.bots[0];
      if (record) runs.push({ seed, rp: team.total, margin: r.margin });
      a.rp += team.total;
      a.win += +(r.margin > 0);
      a.control += team.rp.ownership;
      a.tower += team.rp.tower;
      a.exit += team.rp.exit;
      a.margin += r.margin;
      a.full += team.full;
      a.partial += team.partial;
      a.wait += b.wait;
      a.visits += b.scored;
      a.bank += b.bank;
      a.denied += b.denied;
      a.score += team.points;
      a.opp += r.teams[1].points;
      a.climb += team.tower;
    }
    for (const k of Object.keys(a)) a[k] /= N;
    if (record) {
      const sorted = runs.slice().sort((x, y) => x.margin - y.margin),
        at = (f) => sorted[Math.floor(f * N)];
      a.runs = runs;
      a.spread = {
        p10: at(0.1).margin,
        p50: at(0.5).margin,
        p90: at(0.9).margin,
        lowSeed: at(0).seed,
        highSeed: sorted.at(-1).seed,
        ties: runs.filter((x) => x.margin === 0).length / N,
        histogram: Array.from(
          { length: 7 },
          (_, k) => runs.filter((x) => x.rp === k).length,
        ),
      };
    }
    return a;
  }
  // Pair the same seed in both branches. The interval estimates finite-sampling
  // noise in the mean difference only. It says nothing about model misspecification.
  function contrast(a, b) {
    const n = a.runs.length;
    if (!n || n !== b.runs.length) throw Error("Unmatched trials");
    const values = a.runs.map((x, i) => {
      if (x.seed !== b.runs[i].seed) throw Error("Unmatched seeds");
      return x.rp - b.runs[i].rp;
    });
    const delta = values.reduce((sum, x) => sum + x, 0) / n;
    const sq = values.reduce((sum, x) => sum + (x - delta) ** 2, 0);
    const width = n > 1 ? 1.96 * Math.sqrt(sq / (n * (n - 1))) : null;
    return {
      n,
      delta,
      lo: width === null ? null : delta - width,
      hi: width === null ? null : delta + width,
      better: values.filter((x) => x > 0).length / n,
      equal: values.filter((x) => x === 0).length / n,
    };
  }
  function compare(absent, rows) {
    for (const r of rows) {
      r.scoreAdded = r.selected.margin - absent.margin;
      r.paired = [
        ...rows.map((other) => contrast(r.selected, other.selected)),
        contrast(r.selected, absent),
      ];
      r.added = r.paired.at(-1).delta;
    }
    return { rows, absent };
  }
  function scenario(q, N = 64) {
    return compare(
      batch(q, 0, N, "absent", true),
      names.map((name, i) => ({
        name,
        selected: batch(q, i, N, "normal", true),
        weak: batch(q, i, N, "weak"),
        solo: batch(q, i, N, "solo"),
      })),
    );
  }
  function challenges(v) {
    const clamp = (x, max) => Math.min(x, max),
      cycles = v.cycle.map((x) => clamp(+(x + 1).toFixed(1), 30));
    const accuracy = Math.max(0, v.accuracy - 10),
      traffic = clamp(v.traffic + 1, 8);
    return [
      ["BEAN loops +1 s", { cycle: cycles }],
      ["BEAN hit rate −10 pp", { accuracy }],
      ["Traffic +1 s", { traffic }],
      ["Return delay +4 s", { delay: clamp(v.delay + 4, 40) }],
      ["No floor supply", { field: false }],
      ["Partner 2 offline", { partner2: 0 }],
      ["Elite rivals", { foe: 3 }],
      ["Combined delays and misses", { accuracy, traffic, cycle: cycles }],
    ]
      .filter(([, patch]) =>
        Object.entries(patch).some(
          ([k, x]) => JSON.stringify(v[k]) !== JSON.stringify(x),
        ),
      )
      .map(([name, patch]) => ({ name, parameters: { ...v, ...patch } }));
  }
  function pressure(test, baseline, role) {
    const n = baseline.rows[role].selected.runs.length;
    const cases = names.map((_, i) =>
      batch(test.parameters, i, n, "normal", i === role),
    );
    return {
      ...test,
      rp: cases.map((x) => x.rp),
      paired: contrast(cases[role], baseline.rows[role].selected),
    };
  }
  function sweep(q, N = 32) {
    const matrix = presets.map((comp) => {
      const v = { ...q, enemy: classes(comp) };
      const rows = names.map((name, i) => batch(v, i, N));
      return { comp, rows };
    });
    return summarize(matrix);
  }
  function summarize(matrix) {
    const summary = names.map((name, i) => {
      const get = (k) =>
        matrix.reduce((s, r) => s + r.rows[i][k], 0) / matrix.length;
      return {
        name,
        rp: get("rp"),
        win: get("win"),
        full: get("full"),
        tower: get("climb"),
        partial: get("partial"),
        min: Math.min(...matrix.map((x) => x.rows[i].rp)),
      };
    });
    return { matrix, summary };
  }

  // Browser controls
  const N = 128,
    partners = ["MC", "GG", "GM", "GC", "MM", "CC"];
  const two = (x) => x.toFixed(2),
    pct = (x) => (x * 100).toFixed(1) + "%",
    diff = (x) => (x > 0 ? "+" : "") + two(x);
  const lead = (xs) =>
    xs
      .map((x, i) => (x === Math.max(...xs) ? names[i] : ""))
      .filter(Boolean)
      .join(" / ");
  const group = (s) =>
    classes(s)
      .map((i) => names[i])
      .join(" · ");
  function targets(v, role = 0) {
    return [
      ...new Set([9.5, 10, 10.5, 11, 12, 12.5, 13.5, 14, 15, v.cycle[role]]),
    ].sort((a, b) => a - b);
  }
  function sprint(v, n = N, times, role = 0) {
    return (times || targets(v, role)).map((t) => {
      const test = { ...v, cycle: v.cycle.map((x, i) => (i === role ? t : x)) };
      return {
        t,
        selected: batch(test, role, n),
        weak: batch(test, role, n, "weak"),
        solo: batch(test, role, n, "solo"),
      };
    });
  }
  const table = (labels, rows) =>
    '<div class="hh-scroll"><table><thead><tr>' +
    labels.map((z) => '<th scope="col">' + z + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows
      .map(
        (row) =>
          "<tr>" +
          row
            .map((x, i) =>
              i ? "<td>" + x + "</td>" : '<th scope="row">' + x + "</th>",
            )
            .join("") +
          "</tr>",
      )
      .join("") +
    "</tbody></table></div>";
  const stat = (v, s) =>
    "<div><strong>" + v + "</strong><span>" + s + "</span></div>";
  const mark = (n, is) => (is ? '<b class="sq-best">' + n + "</b>" : n);
  const best = (rows, field) => Math.max(...rows.map((x) => x[field]));
  let q = structuredClone(defaults),
    focus = 0,
    seed = 0,
    epoch = 0,
    cache = null;
  function pick(label, key, opts, value = q[key]) {
    return (
      "<label>" +
      label +
      '<select aria-label="' +
      label +
      '" data-sq="' +
      key +
      '">' +
      opts
        .map((v, i) => {
          const [n, s] = Array.isArray(v) ? v : [i, v];
          return (
            '<option value="' +
            n +
            '" ' +
            (n === value ? "selected" : "") +
            ">" +
            s +
            "</option>"
          );
        })
        .join("") +
      "</select></label>"
    );
  }
  function num(label, key, min, max, step, value = q[key]) {
    return (
      "<label>" +
      label +
      '<input data-sq="' +
      key +
      '" type="number" min="' +
      min +
      '" max="' +
      max +
      '" step="' +
      step +
      '" value="' +
      value +
      '"></label>'
    );
  }
  function panel() {
    const tiers = levels.map((a) => a[0]),
      same = (opts) => [[-1, "Match partner 1"], ...opts.map((s, i) => [i, s])];
    return `<section class="panel sq">
 <div class="hh-head"><div><div class="eyebrow">Qualifications</div><h2>Can BEAN carry the match?</h2></div>
 <div class="actions">${fallback ? '<button class="btn small" onclick="Squad.revert()">Restore baseline</button>' : ""}<button class="btn small" onclick="Squad.reset()">Reset</button><button class="btn small" onclick="document.getElementById('sq-file').click()">Load settings</button><input hidden type="file" id="sq-file" accept=".json,application/json" onchange="Squad.restore(this)"><button class="btn small" id="sq-save" disabled onclick="Squad.report()">Save analysis</button><button class="btn primary" id="sq-attach" disabled onclick="Squad.attach()">Attach to brief</button></div></div>
 <div id="sq-form" onchange="Squad.change(event.target)">
 <div class="sq-teams">
 <div><div class="eyebrow">BEAN and partners</div><div class="sq-fields">${pick("Track BEAN", "focus", names, focus)}${q.partners.map((v, i) => pick("Partner " + (i + 1), "partners." + i, names, v)).join("")}</div></div>
 <div><div class="eyebrow">Opposing alliance</div><div class="sq-fields">${q.enemy.map((v, i) => pick("Opponent " + (1 + i), "enemy." + i, names, v)).join("")}</div></div>
 </div>
 <div class="sq-fields wide">${pick("Partner 1 pace", "ally", tiers)}${pick("Partner 2 pace", "partner2", same(tiers))}${pick("Rival pace", "foe", tiers)}${pick("BEAN endgame", "end", endNames)}</div>
 <details id="sq-settings"><summary>Cycle times, field access &amp; endgame</summary>
 <div class="sq-fields wide">${q.cycle.map((v, i) => num(names[i] + " loop · s", "cycle." + i, 9, 30, 0.1, v)).join("")}${num("BEAN hit rate · %", "accuracy", 0, 100, 1)}
 ${pick("Gadgeteer preload", "order", openings)}${pick("Route policy", "policy", ["Fixed order", "Adapt to control", "Adapt vs denial", "Late split denial"])}
 ${pick("Auto targets", "auto", ["Head to head", "Separate districts", "Vary overlap"])}${pick(
   "Bubble reach",
   "access",
   [
     [6, "6 · Downtown"],
     [12, "12 · + Uptown"],
     [20, "20 · all"],
   ],
 )}
 ${pick("Panel reach", "panels", [
   [6, "6 · horizontal"],
   [12, "12 · add diagonal"],
 ])}${num("Return delay · s", "delay", 0, 40, 0.5)}${num("Mean traffic · s", "traffic", 0, 8, 0.25)}${pick("Station queue", "queue", ["Ignore conflicts", "Shared feeders"], +q.queue)}
 ${pick("Partner 1 endgame", "allyEnd", endNames)}${pick("Partner 2 endgame", "end2", same(endNames))}${pick("Rival endgame", "opEnd", endNames)}${pick("Mystic floor pickup", "field", ["Disabled", "First 15 bubbles"], +q.field)}
 ${num("Park success · %", "park", 0, 100, 1)}${num("Climb success · %", "climb", 0, 100, 1)}${num("BEAN climb cost · s/loop", "penalty", 0, 5, 0.1)}</div>
 <p>Loop inputs are station-to-station targets for BEAN before queueing, traffic, extra stops and detours. The other five robots keep the original class speeds, scaled by pace. B = bubble, P = panel. The selected order also sets the default mixed load in teleop. Use BBBP for adaptive routing. Load settings accepts a saved BEAN 3v3 analysis and recalculates it with this model.</p></details></div>
 <div id="sq-progress" role="status"></div></section><div id="sq-out" class="sq"></div>`;
  }
  const band = (x) =>
    x.lo === null ? "Insufficient trials" : diff(x.lo) + " to " + diff(x.hi);
  function uncertainty(a) {
    const s = a.selected.spread,
      counts = s.histogram;
    const other = a.paired.map((p, i) => [i, p]).filter(([i]) => i !== focus);
    const rows = other.map(([i, p]) => [
      names[i] || "BEAN offline",
      diff(p.delta),
      band(p),
      pct(p.better),
      pct(p.equal),
      p.lo > 0 ? "Ahead" : p.hi < 0 ? "Behind" : "Unresolved",
    ]);
    return `<section class="panel"><div class="hh-head"><h2>How reliable is this lead?</h2><button class="btn small" id="sq-test" disabled onclick="Squad.stress()">Stress assumptions</button></div>
 <div class="sq-risk"><div class="sq-hist" aria-label="Ranking point distribution">${counts.map((n, i) => `<div><b>${n}</b><i style="height:${Math.max(1, (n / Math.max(...counts)) * 66)}px"></i><span>${i} RP</span></div>`).join("")}</div>
 <div><strong>${a.name} · ${N} matches</strong><p>Median margin <b>${s.p50}</b> points. The middle 80% runs from <b>${s.p10}</b> to <b>${s.p90}</b>. Ties occurred in ${pct(s.ties)} of matches.</p></div></div>
 ${table([a.name + " vs", "Mean Δ RP", "Approx. 95% interval", "Higher RP", "Equal RP", "Signal"], rows)}
 <p class="sq-note">Each row subtracts the alternative’s ranking points using the same seeds. The interval estimates sampling noise in the mean difference. If it spans zero, the lead is unresolved. Changing the assumptions can move the entire interval.</p>
 <div id="sq-pressure"></div></section>`;
  }
  async function stress() {
    if (!cache) return;
    const key = epoch,
      box = $("#sq-pressure"),
      tasks = challenges(q),
      rows = [],
      data = cache.comparison;
    $("#sq-test").disabled = true;
    for (const item of tasks) {
      box.textContent =
        "Testing " +
        (rows.length + 1) +
        " of " +
        tasks.length +
        " · " +
        item.name;
      await frame();
      if (key !== epoch || !box.isConnected) return;
      rows.push(pressure(item, data, focus));
    }
    cache.sensitivity = rows;
    const worst = rows.reduce((x, y) =>
      x.paired.delta < y.paired.delta ? x : y,
    );
    box.innerHTML =
      "<h3>Assumption stress test</h3><p>Lowest mean change for " +
      names[focus] +
      " · <b>" +
      worst.name +
      " (" +
      diff(worst.paired.delta) +
      " RP)</b>. Changes respect input limits. The combined case shifts loop time, traffic and accuracy together. Select a case to use those settings.</p>" +
      table(
        ["Change", ...names, "Leader", "Δ tracked RP", "Paired interval"],
        rows.map((item, i) => [
          '<button class="text-link" onclick="Squad.useStress(' +
            i +
            ')">' +
            item.name +
            "</button>",
          ...item.rp.map(two),
          lead(item.rp),
          diff(item.paired.delta),
          band(item.paired),
        ]),
      );
    $("#sq-test").disabled = false;
  }
  function useStress(i) {
    const change = cache?.sensitivity?.[i];
    if (!change) return;
    fallback = structuredClone(q);
    q = structuredClone(change.parameters);
    apply();
  }
  let fallback = null;
  function revert() {
    if (!fallback) return;
    q = fallback;
    fallback = null;
    apply();
  }
  function main(data) {
    const { rows, absent } = data,
      a = rows[focus],
      x = a.selected;
    const by = (s) => rows.map((y) => y[s].rp),
      tag = names[focus];
    return `<section class="panel"><div class="hh-head"><h2>${tag} under pressure</h2><span class="hh-status">${N} paired trials per case · estimates</span></div>
 <div class="hh-stats">${stat(two(x.rp) + " / 6", "RP per match")}${stat(diff(a.added), "RP vs BEAN offline")}${stat(pct(a.solo.control), "Ownership RP with both partners offline")}</div>
 ${table(
   [
     "BEAN class",
     "RP / match",
     "Δ RP",
     "Wins",
     "Weak RP",
     "Alone RP",
     "Alone ownership",
     "Full districts",
   ],
   rows.map((z, i) => [
     mark(z.name, focus === i),
     mark(two(z.selected.rp), z.selected.rp === Math.max(...by("selected"))),
     diff(z.added),
     pct(z.selected.win),
     mark(two(z.weak.rp), z.weak.rp === Math.max(...by("weak"))),
     two(z.solo.rp),
     pct(z.solo.control),
     z.selected.full.toFixed(1),
   ]),
 )}
 <p><b>${lead(by("selected"))}</b> leads this lineup on average RP. With two developing partners the leader is <b>${lead(by("weak"))}</b>. With BEAN offline the same partners earn ${two(absent.rp)} RP. Restoring ${tag} shifts the average score margin by ${diff(a.scoreAdded)}.</p>
 <p class="sq-note">All three classes play the same schedule. “Alone” holds the opposing lineup and pace fixed. These are qualification scenarios. Event rank depends on the schedule and field.</p>
 </section>
 ${uncertainty(a)}
 <section class="panel"><div class="hh-head"><h2>Replay one qualification</h2><div class="actions"><button class="btn small" onclick="Squad.jump(${x.spread.lowSeed})">Worst margin</button><button class="btn small" onclick="Squad.jump(${x.spread.highSeed})">Best margin</button><button class="btn small" onclick="Squad.replay(-1)">Previous</button><span id="sq-seed"></span><button class="btn small" onclick="Squad.replay(1)">Next</button></div></div><div id="sq-replay"></div></section>
 <div class="hh-grid"><section class="panel"><h2>Which RP can we secure?</h2>
 ${table(
   [tag, "Win RP", "Exit", "Control", "Tower"],
   [
     ["Selected", x],
     ["Developing", a.weak],
     ["Offline pair", a.solo],
   ].map(([n, s]) => [
     n,
     two(s.rp - s.exit - s.control - s.tower),
     pct(s.exit),
     pct(s.control),
     pct(s.tower),
   ]),
 )}
 <p>Win / tie / loss earns 3 / 1 / 0. Add one each for all three exits, ownership and 60 tower points. Ownership counts eight distinct partials or five distinct fulls over the match, once total.</p>
 <p>${tag} averages <b>${x.visits.toFixed(1)}</b> completed teleop loads, ${x.wait.toFixed(1)} s waiting, ${x.bank.toFixed(1)} banked points and ${x.denied.toFixed(1)} opposing hold points removed. Removed points can be won back.</p></section>
 <section class="panel"><h2>Should we climb?</h2><div id="sq-end"></div>
 <p>A high climb earns 50. Two parks supply the other ten. Compare lost scoring time and cycle cost against the chance those partners finish. P2 out removes partner 2 and reruns the whole match. A failed climb earns zero here.</p></section></div>
 <section class="panel"><div class="hh-head"><h2>What pace does ${names[focus]} need?</h2></div><div id="sq-pace">Testing cycle targets…</div></section>
 ${reference()}<section class="panel"><div class="hh-head"><h2>All ten opposing trios</h2><span>G · Gadgeteer &nbsp; M · Mystic &nbsp; C · Commander</span></div>
 <div id="sq-grid">Running the matchups…</div></section>
 ${methods()}`;
  }
  let fraction = 50;
  function studyResult() {
    const w = fraction / 100,
      mix = (r) => (1 - w) * r.normal.rp + w * r.weak.rp,
      rows = SQUAD_STUDY,
      values = rows.map(mix);
    const winner = rows[values.indexOf(Math.max(...values))];
    return (
      table(
        [
          "BEAN · loop",
          "Average RP",
          "Developing RP",
          "Weak win",
          "Alone ownership",
          "Blended RP",
        ],
        rows.map((r, i) => [
          names[r.role] + " · " + r.seconds + " s",
          two(r.normal.rp),
          two(r.weak.rp),
          pct(r.weak.win),
          pct(r.solo.control),
          mark(two(values[i]), values[i] === Math.max(...values)),
        ]),
      ) +
      "<p><b>" +
      names[winner.role] +
      " · " +
      winner.seconds +
      " s</b> leads this mix at equal cycle times. Compare the live results with actual cycle measurements before choosing a class.</p>"
    );
  }
  function reference() {
    if (typeof SQUAD_STUDY === "undefined") return "";
    return (
      '<section class="panel"><div class="hh-head"><h2>How often do we have to carry?</h2><span class="hh-status">Fixed study · 49,920 trials</span></div>' +
      "<p>Six partner pairs × ten rival trios at both partner levels, plus ten trios with both partners offline. Each case uses 128 seeds, average opponents, a park and default reach. Each composition has equal weight. The controls above change the live run only.</p>" +
      '<label for="sq-share">Matches with two developing partners · <output id="sq-percent">' +
      fraction +
      '%</output></label><input type="range" min="0" max="100" id="sq-share" value="' +
      fraction +
      '" oninput="Squad.blend(+this.value)"><div id="sq-blend">' +
      studyResult() +
      "</div>" +
      "<p>The rest have two average partners. This slider explores a hypothetical schedule. It excludes mixed-strength pairs and does not forecast an event.</p></section>"
    );
  }
  function blend(value) {
    fraction = value;
    $("#sq-percent").textContent = value + "%";
    $("#sq-blend").innerHTML = studyResult();
  }
  function methods() {
    return `<details class="panel"><summary>Model assumptions, rules and limits</summary>
 <h3>Manual · Hero Heist</h3><p>Pages 2–5, 9–15, G15–G21, T01–T02. Six independent clocks use one signed ownership board. Banked points, once-only auto bonuses, temporary ownership and historical thresholds are separate. The model skips panels against a single opposing light because that case is ambiguous. Tiebreaks follow full ownership, endgame, partial ownership, then stickers. We show distinct district counts as proxies and leave stickers unmodeled.</p>
 <h3>Trials</h3><p>Each comparison reuses the same random draws by slot, load and release. BEAN exits auto 98% of the time. Pace scales loop time, hit rate and exit rate. ${levels
   .slice(1)
   .map(([s, t, h, e]) => s + " " + t + "× / " + pct(h) + " / " + pct(e))
   .join(
     " · ",
   )}. Offline robots do nothing. Failed exits skip auto deliveries. Identical classes can share a squad. Auto overlap varies by rotating the opposing squad’s three adjacent targets. Actual routes and opposition are unknown.</p>
 <h3>Supply and timing</h3><p>Each color starts with seven available station panels and fifteen station bubbles including preloads. Five wall panels are unused. Only Mystics can collect the fifteen loose bubbles here. A scored piece returns after the set delay. Missed panels stay aboard, missed bubbles leave circulation. Three panel lanes and one chute serve each squad. A mixed load reserves both on arrival. Turning takes 2 s, panel service takes 0.6 + 0.65 s per panel and chute service takes 0.55 + 0.45 s per bubble, scaled by pace.</p>
 <p>Base loops are set to 12 s for each class by default. Allow 1.7 s return, at least 1.1 s outbound, and uniform traffic from zero to twice the mean. Mystic shoots three pairs. Commander retargets after two panels. Gadgeteer can split off a denial bubble, seek partials or clear with a panel. Additional targeting costs 1.05–2.3 s. Non-Downtown visits add 1–2 s. The six horizontal mailboxes are standard. Additional reach assumes legal launch positions or a new diagonal inserter.</p>
 <p>Endgames reserve 0 / 5 / 10 / 15 / 20 s. The default assumes every park succeeds. Vary park reliability to stress the tower threshold. Climb cost affects every BEAN teleop loop with a climber. All other robots retain their class pace. Routes use a local target heuristic with a soft penalty for a busy district. There is no path solver, foul model, collision model or proof of simultaneous access. Queues and traffic approximate interference. Match results are conditional on these assumptions.</p></details>`;
  }
  const district = (d) =>
    d < 6 ? "D" + (d + 1) : d < 12 ? "U" + (d - 5) : "F" + (d - 11);
  let liveTrial;
  function scene(r, index) {
    const board = Array(20).fill(0),
      final = index > r.log.length;
    for (let i = 0; i < index && i < r.log.length; i++) {
      const e = r.log[i];
      board[e.d] = e.level;
    }
    const event = r.log[index - 1];
    return {
      board,
      score: final ? r.teams.map((a) => a.points) : event?.score || [0, 0],
      t: final ? 135 : event?.t || 0,
      event,
      final,
    };
  }
  function scrub(index) {
    const r = liveTrial;
    if (!r) return;
    const end = r.log.length + 1;
    index = Math.min(end, Math.max(0, index));
    const { board, score, t, event: e, final } = scene(r, index);
    const description = final
      ? "Final · includes tower points"
      : !e
        ? "Start of autonomous"
        : (e.auto ? "Auto" : "Teleop") +
          " · " +
          label(e.id) +
          " · " +
          district(e.d) +
          " · " +
          (e.p === "P" ? "Panel" : "Bubble") +
          " " +
          (e.skip ? "withheld" : e.hit ? "delivered" : "missed");
    $("#sq-event").value = index;
    $("#sq-current").textContent = two(t) + " s · " + description;
    $("#sq-score").textContent =
      "BEAN " + score[0] + "   /   " + score[1] + " rivals";
    $("#sq-board").innerHTML = board
      .map(
        (n, d) =>
          '<div data-side="' +
          Math.sign(n) +
          '" ' +
          (e?.d === d ? 'aria-current="step"' : "") +
          "><span>" +
          district(d) +
          "</span><b>" +
          (n > 0 ? "+" : "") +
          n +
          "</b></div>",
      )
      .join("");
    $("#sq-earlier").disabled = !index;
    $("#sq-later").disabled = index === end;
  }
  function jump(n) {
    if (inRange(n, 0, N - 1)) {
      seed = n;
      replay();
    }
  }
  function replay(delta = 0) {
    seed = (seed + delta + N) % N;
    const r = (liveTrial = trial(q, focus, seed, "normal", true));
    $("#sq-seed").textContent = "Trial " + (seed + 1) + " / " + N;
    $("#sq-replay").innerHTML =
      `<div class="sq-match"><div class="hh-head"><strong id="sq-score"></strong><span id="sq-current" aria-live="polite"></span></div>
 <div id="sq-board" class="sq-board"></div>
 <div class="sq-controls"><button id="sq-earlier" class="btn small" onclick="Squad.scrub(+document.getElementById('sq-event').value-1)">Previous event</button>
 <input type="range" id="sq-event" min="0" max="${r.log.length + 1}" aria-label="Scrub through attempts" step="1" oninput="Squad.scrub(+this.value)">
 <button id="sq-later" class="btn small" onclick="Squad.scrub(+document.getElementById('sq-event').value+1)">Step</button></div>
 <div class="hh-head"><span>District lights · positive for BEAN, negative for rivals</span><div class="actions"><button class="text-link" onclick="Squad.scrub(0)">Start</button><button class="text-link" onclick="Squad.scrub(${r.log.filter((e) => e.auto).length})">After auto</button><button class="text-link" onclick="Squad.scrub(${r.log.length + 1})">Final</button></div></div></div>` +
      "<h3>Final totals</h3><p>" +
      r.teams
        .map(
          (a, i) =>
            "<b>" +
            (i ? "Rivals" : "BEAN") +
            " · " +
            a.points +
            " points · " +
            a.total +
            " RP</b> &nbsp; " +
            a.full +
            " full, " +
            a.partial +
            " partial, " +
            a.tower +
            " tower",
        )
        .join("<br>") +
      "</p>" +
      table(
        ["Robot", "Class", "Exit", "Hits / tries", "Wait", "Banked", "Tower"],
        r.bots.map((b) => [
          label(b.id),
          names[b.c],
          b.exit ? "Yes" : "–",
          b.active ? b.hits + " / " + b.attempts : "Offline",
          b.wait.toFixed(1) + " s",
          b.bank,
          b.tower,
        ]),
      ) +
      "<details><summary>Show " +
      r.log.length +
      ' deliveries and attempts</summary><div class="sq-log">' +
      table(
        ["Time", "Robot", "District", "Piece", "Result", "Lights¹", "Score²"],
        r.log.map((e) => [
          e.t.toFixed(2),
          label(e.id),
          district(e.d),
          e.p,
          e.skip ? "Withheld" : e.hit ? "Delivered" : "Miss",
          e.level,
          e.score.join(" – "),
        ]),
      ) +
      "</div><p>¹ Positive lights favor BEAN. ² Tower points are added at the end.</p></details>";
    scrub(r.log.length + 1);
  }
  function label(i) {
    return i === 0 ? "BEAN" : i < 3 ? "Partner " + i : "Rival " + (i - 2);
  }

  function showEnds(a) {
    $("#sq-end").innerHTML = table(
      ["Finish", "RP", "Win", "Tower RP", "P2 out · RP"],
      a.map((x, i) => [
        mark(x.name, i === q.end),
        mark(two(x.rp), x.rp === best(a, "rp")),
        pct(x.win),
        pct(x.tower),
        two(x.missing.rp),
      ]),
    );
  }
  function speed(a, rows) {
    const base = rows.filter((_, i) => i !== focus),
      bar = best(
        base.map((x) => x.weak),
        "rp",
      ),
      both = best(
        base.map((x) => x.selected),
        "rp",
      );
    const good = a.filter((x) => x.weak.rp >= bar && x.selected.rp >= both);
    $("#sq-pace").innerHTML =
      "<p>" +
      (good.length
        ? "Slowest sampled target matching or beating both other classes with selected and developing partners · <b>" +
          good.at(-1).t.toFixed(1) +
          " s</b>."
        : "No sampled loop matches both other classes on RP in both partner scenarios.") +
      " Treat close results as unresolved. Select a time to rerun the full comparison.</p>" +
      table(
        [
          "Loop",
          "RP",
          "Developing RP",
          "Alone ownership",
          "Win rate",
          "Loads",
          "Wait",
        ],
        a.map((x) => [
          '<button class="text-link" onclick="Squad.adjust(' +
            x.t +
            ')">' +
            mark(
              x.t.toFixed(1) + " s" + (x.t === q.cycle[focus] ? ' <i class="ic ic-check" role="img" aria-label="Selected"></i>' : ""),
              x.t === q.cycle[focus],
            ) +
            "</button>",
          mark(two(x.selected.rp), x.selected.rp >= both),
          mark(two(x.weak.rp), x.weak.rp >= bar),
          pct(x.solo.control),
          pct(x.selected.win),
          x.selected.visits.toFixed(1),
          x.selected.wait.toFixed(1) + " s",
        ]),
      );
  }
  function grid(g) {
    const trio = (s) => [...s].sort().join(""),
      v = trio(mix(q.enemy));
    $("#sq-grid").innerHTML =
      table(
        [
          "Class",
          "Mean RP",
          "Worst RP",
          "Win rate",
          "Full",
          "Endgame",
          "Partial",
        ],
        g.summary.map((x, i) => [
          mark(x.name, focus === i),
          mark(two(x.rp), x.rp === best(g.summary, "rp")),
          two(x.min),
          pct(x.win),
          two(x.full),
          two(x.tower),
          two(x.partial),
        ]),
      ) +
      "<p>Equal weight per opposing composition. These are stress cases, with " +
      g.n +
      " trials per trio. Click a trio for its detailed run. Rival slot order is fixed in this table.</p>" +
      table(
        ["Opposition", ...names, "Highest RP"],
        g.matrix.map((x, i) => [
          '<button class="text-link" title="' +
            group(x.comp) +
            '" onclick="Squad.trio(' +
            i +
            ')">' +
            [...x.comp].join(" · ") +
            (trio(x.comp) === v ? ' <i class="ic ic-check" role="img" aria-label="Selected"></i>' : "") +
            "</button>",
          ...x.rows.map(
            (z) =>
              '<span class="sq-bar" style="--p:' +
              (z.rp / 6) * 100 +
              '%">' +
              two(z.rp) +
              "</span>",
          ),
          lead(x.rows.map((z) => z.rp)),
        ]),
      ) +
      '<button class="btn small" id="sq-all" onclick="Squad.cross()">Test all 6 partner pairs × 10 trios</button><div id="sq-cross"></div>';
  }
  const frame = () => new Promise((resolve) => setTimeout(resolve, 8));
  async function cross() {
    const key = epoch,
      box = $("#sq-cross"),
      rows = [],
      v = structuredClone(q);
    $("#sq-all").disabled = true;
    for (const pair of partners) {
      const a = [];
      for (const comp of presets) {
        if (epoch !== key || !box.isConnected) return;
        box.textContent = "Playing " + pair + " vs " + comp + "…";
        await frame();
        a.push(
          names.map(
            (_, i) =>
              batch(
                { ...v, partners: classes(pair), enemy: classes(comp) },
                i,
                24,
              ).rp,
          ),
        );
      }
      rows.push({
        pair,
        mean: names.map(
          (_, i) => a.reduce((sum, x) => sum + x[i], 0) / a.length,
        ),
        cases: a,
      });
    }
    if (epoch !== key || !box.isConnected) return;
    const mean = names.map(
      (_, i) => rows.reduce((t, x) => t + x.mean[i], 0) / rows.length,
    );
    cache.cross = rows;
    box.innerHTML =
      "<p>Mean RP across 60 lineups · 24 seeds each. Partner pace and endgames stay in their slots. Click a pair to apply it.</p>" +
      table(
        ["Partners", ...names, "Highest RP"],
        [
          ...rows.map((r, i) => [
            '<button class="text-link" onclick="Squad.pair(' +
              i +
              ')">' +
              r.pair +
              "</button>",
            ...r.mean.map(two),
            lead(r.mean),
          ]),
          ["All pairs", ...mean.map(two), lead(mean)],
        ],
      );
  }
  async function refresh() {
    const key = ++epoch,
      box = $("#sq-out");
    if (!box) return;
    const v = structuredClone(q),
      label = $("#sq-progress"),
      pending = (flag) => {
        for (const id of ["#sq-save", "#sq-attach", "#sq-test"]) {
          const el = $(id);
          if (el) el.disabled = flag;
        }
      };
    cache = null;
    pending(true);
    label.textContent = "Comparing classes…";
    box.innerHTML =
      '<section class="panel">Playing paired schedules…</section>';
    const live = () => key === epoch && box.isConnected;
    await frame();
    if (!live()) return;
    const absent = batch(v, 0, N, "absent", true),
      rows = [];
    for (const [i, name] of names.entries()) {
      await frame();
      if (!live()) return;
      const selected = batch(v, i, N, "normal", true);
      await frame();
      if (!live()) return;
      rows.push({
        name,
        selected,
        weak: batch(v, i, N, "weak"),
        solo: batch(v, i, N, "solo"),
      });
    }
    const data = compare(absent, rows);
    box.innerHTML = main(data);
    replay();
    const ends = [],
      pace = [];
    label.textContent = "Testing endgames…";
    for (const [i, name] of endNames.entries()) {
      await frame();
      if (!live()) return;
      ends.push({
        name,
        ...batch({ ...v, end: i }, focus, N),
        missing: batch({ ...v, end: i, partner2: 0 }, focus, N),
      });
    }
    showEnds(ends);
    label.textContent = "Testing cycle targets…";
    for (const t of targets(v, focus)) {
      await frame();
      if (!live()) return;
      pace.push(...sprint(v, N, [t], focus));
    }
    speed(pace, data.rows);
    const matrix = [],
      n = 64;
    for (const comp of presets) {
      await frame();
      if (!live()) return;
      label.textContent =
        "Testing rival lineup " +
        (matrix.length + 1) +
        " of " +
        presets.length +
        "…";
      const u = { ...v, enemy: classes(comp) };
      matrix.push({ comp, rows: names.map((_, i) => batch(u, i, n)) });
    }
    const g = { ...summarize(matrix), n };
    grid(g);
    cache = {
      version: 2,
      game: "WCP Hero Heist",
      seeds: N,
      tracked: names[focus],
      parameters: v,
      classes: names,
      tiers: levels,
      finishes: endNames,
      comparison: data,
      ends,
      pace,
      opposition: g,
      assumptions: methods().replace(/<[^>]+>/g, " "),
    };
    label.textContent = "Analysis ready · " + N + " paired trials per class";
    pending(false);
  }
  function snapshot() {
    if (!cache) return null;
    const rows = cache.comparison.rows;
    return {
      tracked: cache.tracked,
      seeds: N,
      leader: lead(rows.map((r) => r.selected.rp)),
      rows: rows.map((r) => ({
        name: r.name,
        rp: r.selected.rp,
        weak: r.weak.rp,
        solo: r.solo.rp,
        added: r.added,
        interval: [r.paired[3].lo, r.paired[3].hi],
      })),
    };
  }
  function decode(data) {
    if (
      data?.game !== "WCP Hero Heist" ||
      ![1, 2].includes(data.version) ||
      data.seeds !== N ||
      !names.includes(data.tracked) ||
      !inRange(data.replay?.seed, 0, N - 1)
    )
      throw Error("Expected a BEAN 3v3 analysis.");
    const input = validate(data.parameters);
    // Rebuild an allowlisted configuration. Discard all calculated and free-text fields.
    const parameters = Object.fromEntries(
      Object.keys(defaults).map((k) => [
        k,
        Array.isArray(input[k]) ? [...input[k]] : input[k],
      ]),
    );
    return {
      parameters,
      seed: data.replay.seed,
      focus: names.indexOf(data.tracked),
    };
  }
  async function restore(el) {
    const file = el.files?.[0],
      key = epoch;
    if (!file) return;
    el.value = "";
    try {
      if (file.size > 2 * 1024 * 1024)
        throw Error("Choose an analysis under 2 MB.");
      const next = decode(JSON.parse(await file.text()));
      if (!el.isConnected || key !== epoch) return;
      fallback = null;
      q = next.parameters;
      focus = next.focus;
      seed = next.seed;
      apply();
      toast("Settings loaded. Recomputing all results.");
    } catch (e) {
      toast(
        e instanceof SyntaxError ? "Choose a valid JSON analysis." : e.message,
      );
    }
  }
  function change(el) {
    const k = el.dataset.sq;
    if (!k) return;
    const [a, b] = k.split("."),
      val = Number(el.value);
    if (!el.checkValidity() || el.value === "") {
      el.value = b === undefined ? q[a] : q[a][+b];
      toast("Outside the allowed range or step. Previous value restored.");
      return;
    }
    if (k === "focus") focus = val;
    else if (b !== undefined) q[a][+b] = val;
    else q[k] = typeof q[k] === "boolean" ? !!val : val;
    refresh();
  }
  function attach() {
    if (!cache) return toast("Wait for the comparison to finish.");
    const start = "[Hero Heist squad benchmark]",
      end = "[/Hero Heist squad benchmark]";
    const block = [
      start,
      "Research pass only. Compare all three classes against the same schedule. Recheck these hypothetical outcomes against the manual and the actual layout. Supersede unsupported timings.",
      "T01/T02 · paired seeds 0–" +
        (N - 1) +
        " · " +
        group(mix(q.partners)) +
        " vs " +
        group(mix(q.enemy)),
      "G/M/C class indices 0/1/2. Pace 0 offline, 1 developing, 2 average, 3 elite. A -1 setting copies the first partner. Endgame indices 0–4 for scoring, park, low, medium, high. Assumed inputs " +
        JSON.stringify(q),
      ...cache.comparison.rows.map(
        (r, i) =>
          r.name +
          " · RP " +
          two(r.selected.rp) +
          " · Δ vs BEAN out " +
          diff(r.added) +
          " · developing pair " +
          two(r.weak.rp) +
          " · alone ownership " +
          pct(r.solo.control) +
          " · mean RP across ten trios " +
          two(cache.opposition.summary[i].rp),
      ),
      "Approximate 95% intervals for Δ RP vs BEAN offline · " +
        cache.comparison.rows
          .map((r) => r.name + " " + band(r.paired[3]))
          .join(" · ") +
        ". Paired sampling noise only.",
      ...(cache.sensitivity
        ? [
            "Stress cases for " +
              names[focus] +
              " (Δ RP) · " +
              cache.sensitivity
                .map((r) => r.name + " " + diff(r.paired.delta))
                .join(" · "),
          ]
        : []),
      "Endgames for " +
        names[focus] +
        " with both partners and with partner 2 offline (RP) · " +
        cache.ends
          .map((r) => r.name + " " + two(r.rp) + " / " + two(r.missing.rp))
          .join(" · "),
      names[focus] +
        " clean seconds → selected / developing RP · " +
        cache.pace
          .map((r) => r.t + " → " + two(r.selected.rp) + " / " + two(r.weak.rp))
          .join(" · "),
      "Independent clocks, common district ledger, shared inventories, heuristic targeting. No measured cycle times, contact physics, event schedule or verified climb. Check route legality and the endgame opportunity cost.",
      end,
    ].join("\n");
    const old = String(WB.brief.owner_concept || ""),
      a = old.indexOf(start),
      b = old.indexOf(end, a + start.length);
    const next =
      a >= 0 && b >= 0
        ? old.slice(0, a) + block + old.slice(b + end.length)
        : [block, old].filter(Boolean).join("\n");
    if (next.length > 10000)
      return toast(
        "The challenge would exceed 10,000 characters. Shorten the current concept first.",
      );
    WB.brief.owner_concept = next;
    tab("create");
    const el = $("[name=owner_concept]");
    el.closest("details").open = true;
    captureBrief();
    toast("Attached to the research pass. The first pass stays blind.");
  }
  function report() {
    if (!cache) {
      toast("Wait for all ten trios to finish.");
      return;
    }
    const r = trial(q, focus, seed, "normal", true);
    downloadBlob(
      JSON.stringify(
        { ...cache, replay: { seed, teams: r.teams, events: r.log } },
        null,
        2,
      ),
      "BEAN-3v3.json",
      "application/json",
    );
  }
  function apply() {
    const open = $("#sq-settings").open;
    $("#hh-body").innerHTML = panel();
    $("#sq-settings").open = open;
    refresh();
  }
  return {
    snapshot,
    contrast,
    scene,
    scrub,
    jump,
    validate,
    decode,
    restore,
    pressure,
    challenges,
    stress,
    useStress,
    revert,
    defaults,
    rp,
    score,
    classes,
    trial,
    batch,
    scenario,
    sweep,
    presets,
    sprint,
    blend,
    panel,
    refresh,
    change,
    report,
    attach,
    replay,
    cross,
    adjust: (t) => {
      q.cycle[focus] = t;
      apply();
    },
    reset: () => {
      fallback = null;
      q = structuredClone(defaults);
      focus = seed = 0;
      fraction = 50;
      apply();
    },
    trio: (i) => {
      q.enemy = classes(presets[i]);
      apply();
    },
    pair: (i) => {
      q.partners = classes(partners[i]);
      apply();
    },
  };
})();
