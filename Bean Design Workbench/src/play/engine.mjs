import { best, clamp, dist, wrap, yawQuat } from "./math.mjs";
import { bioName } from "./bio-version.mjs";
import { isSummit, recovered, requiredRPM } from "./summit-fire.mjs";
import { f3 } from "./dumper-f3.mjs";
import { liveF3, inboundF3 } from "./dumper-live.mjs";
import { startCycle, stepCycle } from "./chop-cycle.mjs";
import { dispense } from "./reef-play.mjs";
import { instance } from "./registry.mjs";
import { shareLanes, driverLane } from "./traffic.mjs";
import { BeforeCore } from "./beforecore.mjs";
import { officials, tally } from "./referee.mjs";
import { syncPayload, transfer } from "./drive.mjs";
import { fuelIntake, hasSpace, recordPickup, sweep } from "./pickup.mjs";
import { advanceHang, dockControl, lineUp, docks } from "./climbing.mjs";
import { mantaPiece, mantaIndex } from "./advantage.mjs";
import {
  worldPoint,
  bore,
  ready,
  summitRow,
  loadCargo,
  aligned,
} from "./mechanisms.mjs";
import { room, setup, fuelPos } from "./flow.mjs";
import { plans, autonomous } from "./auto.mjs";
import { Physics, dimensions } from "./physics.mjs";
import { defend } from "./defense.mjs";
// Z up. All dimensions in metres. Red starts on +X in Heist.
import { fields, games } from "./fields/index.mjs";
export { games };
export const skills = ["Rookie", "Regular", "Expert", "Elite"];
export const station = (i) => (i < 3 ? "Red " : "Blue ") + ((i % 3) + 1);
export const short = (i) => (i < 3 ? "R" : "B") + ((i % 3) + 1);
import { addTeams, grip, reefHeight } from "./teams.mjs";
export const library = {};
function add(game, group, entries) {
  for (const [
    id,
    name,
    cap,
    climb,
    speed,
    rate,
    type = games[game].piece,
    extra = "",
  ] of entries)
    library[id] = {
      id,
      name,
      group,
      game,
      cap,
      climb,
      speed: +(speed * 1.037).toFixed(3),
      rate,
      type,
      extra,
    };
}
add("crystal", "BEAN studies", [
  ["strata", "Onyx v27 · Preview", 1, 1, 4.8, 0],
  ["sounder", "Sounder", 1, 1, 4.6, 0],
]);
add("beforecore", "BEAN studies", [["biobean", bioName, 2, 1, 4.35, 1.43]]);
add("heist", "BEAN studies", [
  ["summit", "Lowline Summit H", 6, 3, 4.8, 4],
  ["h2", "Lowline H2", 6, 2, 4.7, 3.8],
  ["hopper", "Lowline H", 6, 0, 5.1, 3.8],
  ["secure", "Lowline C2", 6, 2, 4.6, 3.3],
  ["climb", "Lowline C", 6, 2, 4.5, 3.25],
  ["park", "Lowline S", 6, 0, 4.9, 3.2],
  ["low", "Lowline", 6, 0, 4.9, 3],
  ["relay", "Relay", 6, 0, 4.3, 2.6],
]);
library.chopshop = {
  id: "chopshop",
  name: "254 · CHOPSHOP",
  game: "heist",
  group: "CADathon · team reconstructions",
  speed: 3.3528,
  cap: 4,
  climb: 2,
  rate: 2.8,
  type: "bubble",
  extra: "hybrid",
};
add("heist", "Filler robots", [
  ["mystic", "Mystic", 6, 1, 4.3, 2.7],
  ["captain", "Commander", 3, 2, 3.7, 1.45, "panel"],
  ["hybrid", "Gadgeteer", 4, 1, 4.45, 2.8, "bubble", "hybrid"],
]);
add("rebuilt", "BEAN studies", [
  ["dumper", "Dumper F3", f3.capacity, 0, f3.speed / 1.037, f3.rate],
]);
add("reef", "Online CAD · AdvantageScope", [
  ["manta", "6328 · Manta", 1, 2, 4.9, 1.7],
  ["kit25", "2025 KitBot", 1, 0, 3.3, 1, "coral", "L1"],
]);
add("rebuilt", "Online CAD · AdvantageScope", [
  ["darwin", "6328 · Darwin", 36, 0, 4.9, 19],
  ["kit26", "2026 KitBot", 15, 0, 3.35, 3],
]);
add("rebuilt", "Online CAD · MECO Robotics", [
  ["remy", "8324 · Remy", 32, 1, 4.74, 17],
  ["note", "8324 · 16th Note (practice)", 1, 0, 3.58, 3.4],
]);
add("reef", "Filler robots", [
  ["coral", "Coral specialist", 1, 1, 4.6, 1.4],
  ["algae", "Algae specialist", 1, 2, 4.6, 1.6, "algae"],
  ["flex", "All-rounder", 1, 2, 4.4, 1.4],
]);
add("rebuilt", "Filler robots", [
  ["shooter", "Turret bot", 23, 2, 4.5, 5.2],
  ["runner", "Cycler", 32, 1, 4.9, 4.1],
  ["tower", "Climb specialist", 12, 3, 4.3, 3.5],
]);
addTeams(library);
export const lineup = (key) =>
  fields[key].lineup.map((id, i) => ({
    id,
    level: [3, 2, 1, 2, 1, 3][i],
    role: i % 3 === 2 ? "Flex" : "Cycle",
  }));
const PI = Math.PI,
  cos = Math.cos,
  sin = Math.sin,
  hyp = Math.hypot;
const sign = (t) => (t ? -1 : 1);
export const dt = 1 / 60;
export class Match {
  constructor(
    key,
    slots = lineup(key),
    seed = 1833,
    custom = [],
    selection = "random",
  ) {
    if (key === "beforecore")
      return new BeforeCore(
        games[key],
        slots,
        library,
        seed,
        custom,
        selection,
      );
    Object.assign(this, {
      key,
      g: games[key],
      seed,
      t: 0,
      ticks: 0,
      done: false,
      points: [0, 0],
      auto: [0, 0],
      first: 0,
      events: [],
      pieces: [],
      flights: [],
      goals: [],
      imported: custom,
      obstacles: [...custom],
      placed: [],
      netBalls: [],
      next: 0,
    });
    officials(this);
    const field = (this.field = fields[key]);
    this.buzzerTick = (this.g.time + 3) * 60;
    this.finishTick = this.buzzerTick + (field.assessment || 0) * 60;
    this.supply = Array(2).fill(field.supply);
    field.begin?.(this);
    this.bots = slots.map(({ id, level, role, driver }, i) => {
      let m = instance(library[id]),
        team = +(i > 2),
        s = sign(team) * field.side,
        lane = (i % 3) - 1;
      const { x, y, dock } = field.place(s, lane),
        [pace, gain] = field.autoPace;
      return {
        i,
        m,
        team,
        s,
        lane,
        x,
        y,
        driver,
        autoSpeed:
          driver?.autoPoints != null
            ? clamp(pace + driver.autoPoints * gain, 0.58, m.speed)
            : driver
              ? m.speed * (0.47 + 0.53 * driver.auto)
              : null,
        role: role || "Cycle",
        pin: 0,
        cooldown: 0,
        guard: null,
        spawn: x,
        dock,
        a: s === 1 ? PI : 0,
        vx: 0,
        vy: 0,
        level,
        speed:
          m.speed *
          (driver?.skill != null
            ? 0.48 + 0.52 * driver.skill
            : [0.56, 0.74, 0.9, 1][level]),
        load: field.preload(m),
        type: field.loads ?? m.type,
        mode: m.type,
        ground: false,
        cool: 0,
        take: 0,
        think: 0,
        action: "Ready",
        hits: 0,
        tries: 0,
        earned: 0,
        meters: 0,
        cycles: 0,
        lift: 0,
        engaged: 0,
        end: 0,
        set: m.extra === "L1" ? 1 : 4,
        pole: 0,
        start: true,
        stuck: 0,
        boost: 0,
      };
    });
    for (let t = 0; t < 2; t++) field.pieces?.(this, t, this.bots[3 * t].s);
    this.stockpile = [0, 1].map((team) => ({ bubble: 15, panel: 7 }));
    for (let b of this.bots) {
      b.cargo = [];
      setup(b);
      if (b.chop) {
        b.panelReserve = true;
        this.stockpile[b.team].panel--;
      }
      if (b.type === "fuel") b.inlet = fuelIntake(b);
      field.equip?.(this, b);
      for (let i = 0; i < b.load; i++) loadCargo(b, true);
    }
    for (let b of this.bots) Object.assign(b, dimensions(b.m));
    if (field.plan) field.plan(this, selection, custom);
    else {
      docks(this);
      plans(this, selection, custom);
    }
    for (const b of this.bots) b.stationY = b.y;
    this.physics = new Physics(this, custom);
  }
  dispose() {
    this.physics.dispose();
  }
  get assessing() {
    return (
      !this.done &&
      this.ticks >= this.buzzerTick &&
      this.ticks < this.finishTick
    );
  }
  get disabled() {
    return (
      this.assessing ||
      (this.ticks >= this.g.auto * 60 && this.ticks < (this.g.auto + 3) * 60)
    );
  }
  get remainingDelay() {
    return this.assessing
      ? (this.finishTick - this.ticks) / 60
      : this.disabled
        ? this.g.auto + 3 - this.ticks / 60
        : 0;
  }
  rand() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }
  get left() {
    return Math.max(0, this.g.time - this.t);
  }
  get phase() {
    return this.done
      ? "Final"
      : this.assessing
        ? "Assessing"
        : this.disabled
          ? "Disabled"
          : this.t < this.g.auto
            ? "Auto"
            : this.left <= this.g.end
              ? "Endgame"
              : (this.field.period?.(this) ?? "Teleop");
  }
  active(team) {
    return this.field.active?.(this, team) ?? true;
  }
  total(t) {
    return (
      this.points[t] +
      this.control(t) +
      this.foulPoints[t] +
      this.protectedPoints[t]
    );
  }
  control(t) {
    return this.goals.reduce(
      (p, g) => p + (g.own * sign(t) >= 4 ? 25 : g.own * sign(t) >= 2 ? 10 : 0),
      0,
    );
  }
  drop(x, y, type, team, vx = 0, vy = 0, z = 0, vz = 0) {
    let p = { id: this.next++, x, y, z, type, team, vx, vy, vz };
    this.pieces.push(p);
    this.physics?.spawn(p);
    return p;
  }
  log(b, text, n = 0) {
    this.events.unshift({ i: b.i, t: this.t, text, n });
    if (this.events.length > 200) this.events.pop();
  }
  award(b, n, label) {
    if (label === "Hub") b.fuelPoints = (b.fuelPoints || 0) + n;
    if (label === "Leave") b.leftLine = true;
    if (label === "Processor") b.processed = (b.processed || 0) + 1;
    if (label?.startsWith("Coral L") && this.t <= this.g.auto)
      b.autoCoral = true;
    this.points[b.team] += n;
    b.earned += n;
    if (label) this.log(b, label, n);
  }
  stock(b, kind = b.mode) {
    return this.field.stock(this, b, kind);
  }
  eligible(p, b) {
    if (b.chop && p.type === "panel" && !p.source) return false;
    return (
      !p.fromHub &&
      !p.pending &&
      !p.chute &&
      (!p.body || p.z < 0.34) &&
      (p.team === b.team || p.team === -1) &&
      (!b.load || b.type === p.type) &&
      p.type === b.mode
    );
  }
  target(b, manual = false) {
    return this.field.target(this, b, manual);
  }
  approach(b, p) {
    return this.field.approach(this, b, p);
  }
  zone(b) {
    return this.field.zone?.(this, b) ?? true;
  }
  aim(b, p) {
    if (b.type === "panel") return p.a;
    if (b.type === "coral" && b.set === 1) return p.a + PI;
    if (b.type === "coral" || p.processor)
      return Math.atan2(p.y - b.y, p.x - b.x);
    return b.turret ? b.a : this.physics.heading(b, p);
  }
  canScore(b, p) {
    if (!p || !b.load) return false;
    if (b.type === "panel") return aligned(b, p);
    if (this.field.canScore) return this.field.canScore(this, b, p);
    if (!this.zone(b) && !(this.field.driveAndShoot && b.live && b.hood))
      return false;
    if (b.hood) return true;
    const arc = this.physics.solution(b, p);
    return arc.speed < 14 && arc.descending < -0.6 && dist(b, p) < 8.7;
  }
  takePiece(b, p) {
    if (b.chop && p?.type === "panel" && (!p.source || b.panelExtension < 0.94))
      return;
    if (
      !p ||
      p.fromHub ||
      b.returning ||
      b.placing ||
      b.feeding ||
      b.pickup ||
      b.take > 0 ||
      b.load >= room(b) ||
      b.fold ||
      p.type !== b.mode
    )
      return;
    // Check each piece as the roller sweeps. Several can arrive on one tick.
    if (this.field.full?.(this, b)) return;
    let panel = p.type === "panel",
      dx = p.x - b.x,
      dy = p.y - b.y,
      front = dx * cos(b.a) + dy * sin(b.a),
      side = dy * cos(b.a) - dx * sin(b.a);
    if (
      dist(b, p) > (p.source ? 1.05 : panel ? 0.985 : p.z > 0.4 ? 0.96 : 0.79)
    )
      return;
    if (p.pending || (p.chute && !p.caught)) return;
    if (this.field.refuses?.(this, b, p)) return;
    if (b.manta) {
      if (b.ma.transfer) return;
      if (
        !p.caught &&
        p.type === "coral" &&
        (front > -0.21 ||
          Math.abs(side) > (p.source ? 0.48 : 0.33) ||
          (!p.source && b.deploy < 0.82))
      )
        return;
      if (p.type === "algae" && (front < 0.21 || Math.abs(side) > 0.325))
        return;
    }
    if (
      b.m.teamModel?.year === 2025 &&
      p.body &&
      p.z < 0.25 &&
      Math.abs(side) > b.m.teamModel.width / 2 + 0.034
    )
      return;
    if (b.inlet && !p.source && !hasSpace(b, front, side, p.z, this.ticks))
      return;
    if (liveF3(b) && !p.source) {
      // A late transfer behind the front axle inserts a ball through the
      // lower kicker. Leave a blocked ball with the field solver instead.
      if (
        front < 0.564 ||
        b.cargo.some(
          ({ ball: q }) =>
            Math.hypot(front - q.x, side - q.y, p.z - 0.004 - q.z) < 0.143,
        )
      )
        return;
    }
    if (p.body && !p.caught) {
      if (b.type !== "panel" && !this.field.ownDeployGate && b.deploy < 0.82)
        return;
      const reach =
        (b.m.id === "undertow" || b.m.id === "op25") && p.type === "coral"
          ? -front
          : front;
      if (
        !b.manta &&
        (p.z > 0.34 ||
          reach < 0.23 ||
          reach > b.hx + (panel ? 0.485 : 0.337) ||
          Math.abs(side) > (panel ? 0.205 : b.hy + 0.035))
      )
        return;
      if (panel && hyp(b.vx, b.vy) > 2.1) return;
    }
    if (p.source) {
      if (this.field.takeSource) {
        if (!this.field.takeSource(this, b, p, front, side)) return;
      } else {
        if (!this.supply[b.team]) return;
        this.supply[b.team]--;
      }
    }
    if (liveF3(b) && p.droppedBy === b && this.ticks - p.dropTick < 6) return;
    const incomingSpin = liveF3(b) && p.body?.angvel();
    if (!p.source) {
      let j = this.pieces.indexOf(p);
      if (j < 0) return;
      this.physics.remove(p);
      this.pieces.splice(j, 1);
    }
    if (!b.load) b.cycles++;
    b.type = p.type;
    b.load++;
    syncPayload(b);
    transfer(b, p, true);
    let pickup = [
      front,
      side,
      p.source
        ? panel
          ? 0.49
          : 0.25
        : Math.max(0.006, p.z - (b.f3 ? 0.004 : 0.017)),
    ];
    this.field.acquire?.(b, p, pickup);
    if (b.manta) mantaIndex(b, p.caught ? { ...p, source: true } : p);
    if (panel) b.pickup = { age: 0, start: [...pickup, 0] };
    else loadCargo(b, false, pickup);
    if (liveF3(b)) inboundF3(b, b.cargo.at(-1), p, incomingSpin);
    b.take = (p.source ? 0.24 : b.inlet ? 0 : 0.087) * (1.48 - 0.17 * b.level);
    b.seek = null;
    if (b.inlet && !p.source) recordPickup(b, side, this.ticks);
    this.field.tookPiece?.(this, b, p);
  }
  fire(b, p, manual = false, feed = false) {
    if (
      !b.load ||
      !p ||
      b.cool > 1e-8 ||
      b.returning ||
      b.placing ||
      b.pickup ||
      b.feeding ||
      (!feed && !this.canScore(b, p))
    )
      return;
    if (
      b.manta &&
      (!b.ma.ready ||
        b.ma.transfer ||
        (b.type === "coral" && hyp(b.vx, b.vy) > 0.34))
    ) {
      b.action = b.ma.mode;
      return;
    }
    const panel = b.type === "panel",
      direct = panel || b.type === "coral" || p.processor;
    if (
      b.m.teamModel?.year === 2025 &&
      (b.acquire ||
        Math.abs(
          b.elevator +
            0.11 -
            (b.type === "coral"
              ? b.set === 1
                ? 0.605
                : reefHeight(b)
              : p.processor
                ? 0.53
                : 1.81),
        ) > 0.055)
    ) {
      b.action = "Move gripper";
      return;
    }
    if (p.net && !b.launchReady) {
      b.action = "Raising for barge";
      return;
    }
    const a = b.turret && !panel ? this.physics.heading(b, p) : this.aim(b, p),
      error = Math.abs(wrap(a - b.a));
    if (
      !b.hood &&
      (error >
        (direct ? 0.17 : b.turret && b.type === "fuel" ? 0.052 : 0.026) ||
        (!direct &&
          !(b.turret && b.type === "fuel") &&
          Math.abs(b.omega) > 0.34))
    )
      return;
    if (!direct) {
      b.wantFire = p;
      if (liveF3(b)) {
        // The command enables rollers. Only a solved departure from the
        // physical hood creates a flight, regardless of row size or timing.
        if (!b.goalRpm || b.spin < 0.93 || b.spin > 1.08) {
          b.action = "Spin up";
          return;
        }
        if (Math.abs(b.hoodAngle - (feed || p.ferry ? f3.pass : 0)) > 0.012) {
          b.action = "Set hood";
          return;
        }
        b.contactTrigger = { p, feed, manual, bearing: a };
        b.action = "Feeding";
        return;
      }
      // Predict the speed when the next row actually leaves the live hood.
      // A cold start still waits for lock. A second row needs >=95% speed at
      // release, including recovery during its primer and drum transit.
      const repeat = b.f3 && b.lastShot != null && this.ticks - b.lastShot < 15;
      const recovered = repeat
        ? 1 - (1 - b.spin) * Math.exp(-0.066 / f3.recovery) >= 0.95
        : b.spin >= 0.977;
      if (
        !b.goalRpm ||
        !recovered ||
        b.spin > 1.045 ||
        (b.shotSpot && Math.abs(1 - b.spin) > 0.004)
      ) {
        b.action = "Spin up";
        return;
      }
      if (!ready(b)) {
        b.action = "Index";
        return;
      }
    }
    const row = !direct && isSummit(b) ? summitRow(b, p) : null;
    if (row) {
      if (row.length !== summitRow(b, p, true).length) {
        b.action = "Settle for drum";
        return;
      }
      if (row.length === 2 && error > 0.003) {
        b.action = "Align drums";
        return;
      }
      const target = requiredRPM(
        clamp(this.physics.solution(b, p).speed, 2.4, 14),
        row.length,
      );
      // A new head or changed approach can change the setpoint between ticks.
      if (!row.length || !recovered(b.rpm, target)) {
        b.action = "Recover drums";
        return;
      }
      if (row.some((c) => !(b.gates?.[c.lane] >= 0.9999))) {
        b.action = "Opening gates";
        return;
      }
    }
    const f = {
      b,
      p,
      feed,
      type: b.type,
      set: b.set,
      direct,
      manual,
      bearing: a,
      age: 0,
    };
    const residual =
      b.teamFuel && b.lastShot != null ? clamp(b.cool, -dt + 1e-7, 0) : 0;
    b.cool = (1 / b.m.rate) * [1.55, 1.22, 1.07, 1][manual ? 3 : b.level];
    b.tries++;
    if (!direct) {
      const t = bore(b, p),
        speed = clamp(this.physics.solution(b, p).speed, 2.4, 14);
      if (b.dumper) {
        const h = b.hopper;
        const batch = h.candidates.map((piece) => {
          piece.passing = true;
          piece.origin = fuelPos(piece);
          piece.s = t.s[12];
          h.locks[piece.lane] = b.f3 ? 0.113 : 0.17;
          return { ...f, piece, lane: piece.lane };
        });
        h.candidates = [];
        h.rowTime = 0;
        h.widest = Math.max(h.widest, batch.length);
        h.bursts++;
        b.tries += batch.length - 1;
        b.cool =
          residual +
          (b.teamFuel
            ? batch.length
            : b.darwin || b.remy
              ? Math.max(2, batch.length)
              : 4) /
            b.m.rate;
        if (b.f3) b.cool = 0.113; // minimum four-wide interval, subject to recovery and ball contact
        // The corner singulator pre-indexes laterally while the preceding
        // ball leaves. Only the vertical handoff and hood block the next shot.
        const nip = b.teamFuel?.assembly.pivotY || h.dye ? 14 : 12;
        b.feeding = {
          ...f,
          batch,
          piece: batch[0].piece,
          duration: b.teamFuel
            ? 0.008 + (1.19 * (t.length - t.s[nip])) / speed
            : (b.darwin || b.remy ? 0.018 : 0.041) +
              (1.64 * (t.length - t.s[12])) / speed,
        };
        if (b.f3) b.feeding.duration = f3.feed + (t.length - t.s[22]) / speed;
      } else if (row) {
        const batch = row.map((piece) => ({ ...f, piece, lane: piece.lane }));
        b.tries += row.length - 1;
        b.feeding = {
          ...f,
          piece: row[0],
          summitRow: row,
          batch,
          duration: (1.78 * (t.length - t.stage)) / speed,
        };
      } else
        b.feeding = Object.assign(f, {
          piece: b.cargo[0],
          duration: (1.78 * (t.length - t.stage)) / speed,
        });
      // Operator burst spacing is independent of mechanical feed rate.
      // A multi-lane machine still releases complete rows.
      if (!manual && b.driver?.telePoints != null && this.field.cycle) {
        const rate =
          this.t <= this.g.auto
            ? b.driver.autoPoints / 8.9
            : b.driver.telePoints / (b.driver.telePoints > 85 ? 53 : 78);
        b.cool = Math.max(
          b.cool,
          (b.feeding.batch?.length || 1) / (0.019 + rate),
        );
      }
      return;
    }
    b.placing = f;
    if (!panel) {
      if (b.type === "coral" && b.set > 1) p.slots[b.set] = 1;
      const z = b.type === "coral" ? [0, 0.49, 0.81, 1.21, 1.81][b.set] : p.z;
      Object.assign(f, {
        x: p.x,
        y: p.y,
        z,
        x0: b.x,
        y0: b.y,
        z0: 0.72,
        length: 0.3,
        startX: b.x,
        startY: b.y,
      });
      if (b.m.game === "reef") {
        const q = b.ma,
          [cx, cy, cz] = b.manta ? mantaPiece(b) : grip(b),
          [x0, y0, z0] = worldPoint(b, [cx, cy, cz]);
        const horizontal = hyp(p.x - x0, p.y - y0);
        const angle =
          b.type === "coral" ? (q?.wrist ?? b.wristAngle ?? -0.15) : -0.47;
        Object.assign(f, {
          guided: true,
          x0,
          y0,
          z0,
          wrist: angle,
          startA: b.a,
          finishAngle:
            b.type === "coral"
              ? b.set === 4
                ? -PI / 2
                : b.set === 1
                  ? 0
                  : -0.61
              : 0,
          arc: clamp(horizontal * Math.tan(angle) - (z - z0), 0, 0.42),
          length: clamp(horizontal / 1.87, 0.18, 0.47),
        });
      }
      b.load--;
      b.cargo.shift();
      syncPayload(b);
      if (!b.load) {
        b.goal = null;
        b.think = 0;
        b.seek = null;
      }
    }
    if (f.type === "coral" && f.set === 1) {
      dispense(this, b, f);
      return;
    }
    this.flights.push(f);
  }
  land(f) {
    const { b, p, type, hit, set, feed } = f,
      t = b.team;
    if (f.direct && b.placing === f) b.placing = null;
    if (!hit) {
      if (type === "coral" && set > 1) p.slots[set] = 0;
      b.misses++;
      if (!feed) this.log(b, "Placement slipped");
      this.drop(
        b.x + cos(b.a) * 0.59,
        b.y + sin(b.a) * 0.59,
        type,
        t,
        b.vx + 0.4 * cos(b.a),
        b.vy + 0.4 * sin(b.a),
        0.38,
      );
      return;
    }
    if (this.field.land(this, f, this.t <= this.g.auto)) b.hits++;
  }
  // Plan a short detour around the first blocked segment, then steer around moving traffic.
  steer(b, p) {
    p = this.field.route?.(this, b, p) ?? p;
    const detour = this.field.detour?.(this, b, p);
    if (detour) return detour;
    b.clearWall = false;
    let dx = p.x - b.x,
      dy = p.y - b.y,
      d = Math.max(0.001, hyp(dx, dy)),
      x = dx / d,
      y = dy / d,
      block = Infinity;
    let wx = x,
      wy = y;
    for (let o of this.obstacles) {
      let rx = o.x - b.x,
        ry = o.y - b.y,
        along = rx * x + ry * y,
        cross = rx * y - ry * x,
        r = o.r + 0.49;
      if (
        along < 0.02 ||
        along > Math.min(block, d + 0.02) ||
        Math.abs(cross) > r ||
        hyp(p.x - o.x, p.y - o.y) < r - 0.065
      )
        continue;
      let len = hyp(rx, ry),
        turn = cross >= 0 ? 1 : -1,
        rad = Math.min(1, (r + 0.06) / len),
        dot = Math.sqrt(1 - rad * rad);
      wx = (rx * dot - ry * turn * rad) / len;
      wy = (ry * dot + rx * turn * rad) / len;
      block = along;
    }
    for (let w of this.bots) {
      if (w === b || w === p.opponent) continue;
      let rx = w.x - b.x,
        ry = w.y - b.y,
        u = rx * wx + ry * wy,
        c = ry * wx - rx * wy;
      if (u > 0.03 && u < 1.62 && Math.abs(c) < 0.98 && d > 0.58) {
        let k = (c >= 0 ? 1 : -1) * (1.64 - u) * (0.99 - Math.abs(c)) * 1.48;
        let nx = wx + wy * k,
          ny = wy - wx * k,
          len = hyp(nx, ny);
        wx = nx / len;
        wy = ny / len;
      }
    }
    if (b.stuck > 0.72 && b.guard == null) {
      let k = b.i % 2 ? -1 : 1;
      [wx, wy] = [wy * k, -wx * k];
      if (b.stuck > 1.23) {
        b.stuck = 0;
        b.seek = null;
        b.goal = null;
        b.start = !!b.load;
      }
    }
    let speed = Math.min(1, d * 0.97);
    return [wx * speed, wy * speed];
  }
  collectGoal(b) {
    let p = best(this.pieces, (q) => {
      if (q.blocked > this.t || !this.eligible(q, b)) return Infinity;
      if (this.field.reachable && !this.field.reachable(q)) return Infinity;
      if (q.z < 0.4 && this.obstacles.some((o) => dist(q, o) < o.r - 0.08))
        return Infinity;
      let v = dist(q, b) + Math.abs(q.y - b.lane * 1.5) * 0.18;
      for (const w of this.bots) {
        if (w === b) continue;
        if (w.team === b.team) {
          if (w.live && w.intaking && driverLane(w, q)) return Infinity;
          if (w.seek === q) return Infinity;
          if (w.seek?.type && !w.goal && dist(w.seek, q) < 0.8) v += 3;
        } else if (w.seek === q) v += 2;
      }
      return v;
    });
    if (!p) {
      const other = this.field.fallback?.(this, b);
      if (other) return other;
    }
    if (!this.supply[b.team])
      return p || { x: b.s * 1.72, y: b.lane * 1.55, hold: true };
    if (this.field.depleted?.(this, b))
      return p || { x: b.s * 5.8, y: -2.75, hold: true };
    const stock = this.stock(b);
    if (b.mode === "panel" && b.load && dist(stock, b) < 1.25) return stock;
    return !p || (p.z < 0.4 && dist(p, b) > dist(stock, b) * 1.45 + 0.4)
      ? stock
      : p;
  }
  botPlan(b) {
    let l = b.level,
      climbing = this.left < (b.m.climb ? 11 : 6.65) + 0.8 * l;
    b.think = [0.45, 0.26, 0.155, 0.095][l];
    if (
      climbing &&
      (!this.field.optionalClimb || b.driver?.commitClimb !== false)
    ) {
      b.action = b.m.climb ? "Climb" : "Park";
      b.seek = b.dock;
      b.goal = null;
      return;
    }
    if (b.driver?.design && this.field.cycle) {
      this.field.cycle(this, b);
      return;
    }
    if (b.goal && b.type === "coral" && b.set > 1 && b.goal.slots?.[b.set])
      b.goal = null;
    if (!this.active(b.team) && b.load < b.m.cap) {
      b.goal = null;
      b.seek = this.collectGoal(b);
      b.action = "Stock up";
      return;
    }
    if (b.type === "panel" && b.goal && b.seek && b.load) {
      // Two grippers competing for the same approach used to keep the
      // fine alignment servo active indefinitely. Yield if a bumper occupies
      // the slot long enough to block insertion, even at low commanded speed.
      const contested =
        dist(b, b.seek) < 1.35 &&
        !aligned(b, b.goal) &&
        this.bots.some(
          (w) => w !== b && dist(w, b) < 1.17 && dist(w, b.seek) < 1.09,
        );
      if (!contested) b.contestAt = null;
      else if (b.contestAt == null) b.contestAt = this.t;
      else if (this.t - b.contestAt > 1.1) {
        b.avoid = b.goal;
        b.avoidUntil = this.t + 5;
        b.goal = b.seek = null;
        b.start = true;
        b.contestAt = null;
        b.clearSlotUntil = this.t + 0.48;
      }
    }
    if (b.goal && b.load && this.t - b.targetSince > this.field.targetTimeout) {
      b.avoid = b.goal;
      b.avoidUntil = this.t + 6;
      b.goal = null;
      b.start = true;
    }
    if (
      b.mode === "panel" &&
      b.load &&
      b.seek?.source &&
      !this.stockpile[b.team].panel
    )
      b.start = true;
    if (b.goal && b.seek && b.load && (b.set === 1 || !b.goal.slots?.[b.set]))
      return;
    let enough =
      b.load &&
      (b.seek?.hold ||
        (b.mode === "panel" && b.m.extra === "hybrid" && b.load >= 2) ||
        b.load >= Math.ceil(room(b) * this.field.fullAt) ||
        b.start ||
        this.left < 15 ||
        (this.t < 20 && b.load > this.field.earlyLoad));
    if (enough || (b.load && b.seek === b.dock)) {
      b.start = false;
      b.goal = this.target(b);
      b.targetSince = this.t;
      b.contestAt = null;
      if (b.goal && this.field.southChutes && b.seek?.source && b.y < -2.45)
        b.backOut = true;
      if (b.goal) {
        b.seek = this.approach(b, b.goal);
        b.action = "Align";
        b.settle = 0;
        return;
      }
    }
    if (
      !b.load &&
      b.m.type === "algae" &&
      this.pieces.some((p) => p.type === "algae" && p.team === b.team)
    )
      b.mode = "algae";
    if (!b.load && b.m.extra === "hybrid")
      b.mode = this.t > 16 && b.cycles % 3 === 0 ? "panel" : "bubble";
    if (!b.load && b.m.extra === "hybrid") b.type = b.mode;
    b.goal = null;
    b.seek = this.collectGoal(b);
    b.action = "Intake";
  }
  climb(b) {
    if (dockControl(b)) advanceHang(this, b);
    else lineUp(b);
  }
  player(b, u) {
    if (!u.score || !b.load || u.hood) {
      b.shotSpot = null;
      b.manualLock = false;
    }
    if (!u.intake) b.reefPickup = null;
    if (u.set) {
      b.set = b.m.extra === "L1" ? 1 : u.set;
      b.manualHeight = true;
    }
    if (u.pole) b.pole = u.pole;
    this.field.controls?.(this, b, u);
    if (u.fold) {
      const toggle = this.field.foldToggles || "fold";
      b[toggle] = !b[toggle];
    }
    // RT acquires the nearest district and keeps it while moving to a legal shot.
    b.hood = !!u.hood;
    let x = u.x || 0,
      y = u.y || 0,
      turn = u.turn || 0,
      a = b.a + turn * 0.95,
      dest,
      assist;
    b.action = "Drive";
    if (u.climb && this.left <= this.g.end) {
      b.action = b.m.climb ? "Climb" : "Park";
      dest = b.dock;
      a = dest.a;
      b.goal = null;
    } else if ((assist = this.field.manual?.(this, b, u, a))) {
      ({ dest, a } = assist);
    } else if ((u.score || u.pole) && b.load) {
      let p =
        this.field.relock && !b.manualLock
          ? this.target(b, true)
          : b.goal || this.target(b, true);
      b.manualLock = true;
      if (
        u.pole ||
        u.set ||
        u.choice ||
        (b.type === "coral" && b.set > 1 && p?.slots?.[b.set])
      )
        p = this.target(b, true);
      b.goal = p;
      if (p) {
        if (this.field.aimPoint) b.goal = p = this.field.aimPoint(this, b, u);
        const feed = !!p.ferry;
        if (!u.hood || b.type === "panel") a = this.aim(b, p);
        b.action = feed
          ? "Ferry"
          : this.active(b.team)
            ? "Vision lock"
            : "Hub inactive";
        if (this.field.range && b.type === "bubble" && !u.hood) {
          dest = this.field.range(this, b, p, u);
        } else if (!feed && !this.canScore(b, p)) {
          b.action = "Auto-align";
          if (!this.field.holdsPosition) dest = this.approach(b, p);
        } else if (u.score) this.fire(b, p, true, feed);
      } else b.action = "Select open level";
    } else {
      b.goal = null;
      b.manualLock = false;
      if (u.intake && !b.fold) {
        b.action = b.load === b.m.cap ? "Full" : "Intake";
        if (!b.load && b.autoAlgae) {
          b.mode = "coral";
          b.autoAlgae = false;
        }
        // A closer piece beside the bumper must not mask a reachable one.
        // Keep all mechanism-specific height, direction and capacity gates.
        const near = this.pieces
          .filter(
            (p) =>
              this.eligible(p, b) &&
              dist(b, p) < (b.mode === "panel" ? 0.985 : 0.88) &&
              !(p.type === "algae" && !p.body && p.z > 0.8),
          )
          .sort((p, q) => dist(b, p) - dist(b, q));
        const count = b.load;
        for (const p of near) {
          this.takePiece(b, p);
          if (b.load !== count) break;
        }
        if (b.load === count && this.field.request) this.field.request(this, b);
        else if (b.load === count && !b.ground && b.mode !== "algae")
          this.takePiece(b, this.stock(b));
      }
      if (u.eject && b.load && b.cool <= 0 && !b.pickup) {
        const out = this.drop(
          b.x + 0.81 * cos(b.a),
          b.y + 0.81 * sin(b.a),
          b.type,
          b.type === "fuel" ? -1 : b.team,
          b.vx + 3 * cos(a),
          b.vy + 3 * sin(a),
          0.32,
          1.25,
        );
        if (out.type === "fuel") {
          out.ejectedBy = b;
          out.ejectedTick = this.ticks;
        }
        b.cool = 0.17;
        b.load--;
        b.cargo.pop();
        syncPayload(b);
        transfer(b, out, false);
        b.action = "Outtake";
      }
    }
    if (dest && hyp(x, y) < 0.22) {
      if (
        (this.field.fineAlign || dest === b.shotSpot) &&
        dist(b, dest) < 0.55
      ) {
        x = (dest.x - b.x) * 1.27;
        y = (dest.y - b.y) * 1.27;
      } else [x, y] = this.steer(b, dest);
    }
    if (
      (!dest && !b.goal) ||
      b.goal?.net ||
      (this.field.driveAndShoot && !u.climb && (b.turret || turn || u.hood))
    )
      b.stickRate = clamp(turn / 0.83, -1, 1);
    return [x, y, a];
  }
  drive(b, u) {
    b.stickRate = null;
    b.requestX = b.requestY = b.requestYaw = 0;
    b.cool -= dt;
    b.take -= dt;
    b.think -= dt;
    b.boost -= dt;
    b.cooldown -= dt;
    if (this.field.drive) return this.field.drive(this, b, u);
    if (b.lift >= 1 && !b.hang?.settling) return;
    if (b.engaged) {
      advanceHang(this, b);
      return;
    }
    if (
      u?.climb &&
      this.left <= this.g.end &&
      dist(b, b.dock) < 0.6 &&
      !b.feeding &&
      !b.placing &&
      !b.pickup
    ) {
      this.climb(b);
      return;
    }
    if (
      b.feeding &&
      !u &&
      this.ticks <= this.g.auto * 60 &&
      b.plan[b.stage]?.rolling
    ) {
      autonomous(this, b, dt);
      return;
    }
    if (b.feeding) {
      b.action = "Through shooter";
      if (!b.hood) b.requestYaw = wrap(this.aim(b, b.feeding.p) - b.a);
      if (u && (this.field.driveAndShoot || b.feeding.p.net)) {
        const x = u.x || 0,
          y = u.y || 0,
          v =
            (b.m.speed * (u.speed || 1) * (b.boost > 0 ? 1.1 : 1)) /
            Math.max(1, hyp(x, y));
        b.requestX = x * v;
        b.requestY = y * v;
        if (b.turret || u.turn || u.hood || !u.score || b.feeding.p.net)
          b.stickRate = clamp((u.turn || 0) / 0.83, -1, 1);
      } else if (u) {
        b.requestX = (u.x || 0) * b.speed;
        b.requestY = (u.y || 0) * b.speed;
      }
      return;
    }
    if (b.returning) {
      b.action = "Retract gripper";
      return;
    }
    if (b.backOut) {
      b.backOut = false;
      if (!u && b.y < -2.13 && this.left > 11) {
        b.action = "Clear station";
        b.requestY = Math.min(2.7, (-1.93 - b.y) * 4);
        b.requestYaw = wrap(-PI / 2 - b.a);
        b.backOut = true;
        return;
      }
    }
    if (b.placing?.handoff) {
      b.action = "Trough release";
      return;
    }
    if (b.pickup) {
      b.action = "Lift panel";
      return;
    }
    if (b.placing?.type === "panel") {
      b.action = b.placing.age < 0.74 ? "Lift to mailbox" : "Insert panel";
      b.requestYaw = wrap(b.placing.p.a - b.a);
      return;
    }
    if (!u && b.placing) {
      b.action = "Place";
      b.requestYaw = wrap(b.placing.bearing - b.a);
      return;
    }
    if (!u && this.ticks <= this.g.auto * 60) {
      autonomous(this, b, dt);
      return;
    }
    // Spend the interval between cycles covering a lane on our own side.
    if (!u && b.driver && !b.engaged) {
      // Use the sampled cycle interval for support play between scoring runs.
      if (
        b.supportUntil > this.t &&
        (!b.driver.commitClimb || this.left > 14)
      ) {
        b.action = "Support";
        const mark = {
          x: b.s * (2.08 + 0.28 * Math.cos(this.t * 0.6)),
          y: 2.64 * b.lane + 0.37 * Math.sin(this.t * 0.7 + b.i),
        };
        const [sx, sy] = this.steer(b, mark);
        b.requestX = sx * b.speed * 0.73;
        b.requestY = sy * b.speed * 0.73;
        b.requestYaw = wrap(Math.atan2(mark.y - b.y, mark.x - b.x) - b.a);
        b.seek = b.goal = null;
        b.think = 0;
        return;
      }
    }
    let x = 0,
      y = 0,
      a = b.a;
    let intercept = !u && defend(this, b);
    if (u) {
      b.guard = null;
      [x, y, a] = this.player(b, u);
    } else if (intercept) {
      [x, y] = this.steer(b, intercept);
      a = Math.atan2(intercept.y - b.y, intercept.x - b.x);
    } else {
      b.hood = b.fold = false;
      if (!b.seek || b.think <= 0) this.botPlan(b);
      let p = b.seek;
      if (!p) return;
      if (b.clearSlotUntil > this.t && b.goal && Math.abs(b.y) > 1.95) {
        b.requestY = -Math.sign(b.y) * 2.12;
        b.action = "Back off slot";
        return;
      }
      if (p === b.prev && p.id != null) {
        if ((b.chasing += dt) > 3) {
          p.blocked = this.t + 3;
          b.seek = null;
          return;
        }
      } else {
        b.prev = p;
        b.chasing = 0;
      }
      let d = dist(b, p);
      if (p.hold && d < 0.34) {
        b.action = "Hold";
        return;
      }
      if (p === b.dock && d < 0.6) {
        this.climb(b);
        return;
      }
      [x, y] = this.steer(b, p);
      a =
        this.field.squareDock && p === b.dock && d < 2.1
          ? p.a
          : Math.atan2(p.y - b.y, p.x - b.x);
      if (b.driver?.design && !b.goal && p !== b.dock && this.field.cycle) {
        const forward = Math.max(0.1, Math.cos(wrap(a - b.a)));
        const scale = forward / Math.max(0.32, hyp(x, y));
        x *= scale;
        y *= scale;
      }
      if (
        (b.manta || b.m.id === "undertow" || b.m.id === "op25") &&
        b.mode === "coral" &&
        !b.goal &&
        p !== b.dock
      )
        a += PI;
      if (b.goal) {
        a = this.aim(b, b.goal);
        if (b.type === "panel" && d < 0.58) {
          x = (p.x - b.x) * 0.93;
          y = (p.y - b.y) * 0.93;
          b.action = "Square to slot";
        }
        const fireHere =
          b.driver?.design &&
          this.field.cycle &&
          b.s * b.x > 4.78 &&
          dist(b, b.goal) > 2.15 &&
          dist(b, b.goal) < 3.4;
        if (
          this.canScore(b, b.goal) &&
          (fireHere ||
            d <
              (b.manta && b.type === "coral"
                ? 0.064
                : b.type === "panel"
                  ? 0.62
                  : this.field.fireWithin))
        ) {
          x = y = 0;
          a = this.aim(b, b.goal);
          b.action = this.active(b.team) ? "Score" : "Wait for hub";
          b.settle = (b.settle || 0) + dt;
          if (
            this.active(b.team) &&
            hyp(b.vx, b.vy) < 0.35 &&
            (!this.field.settleTime || b.settle > this.field.settleTime(b))
          )
            this.fire(b, b.goal);
        }
      } else if (p !== b.dock) {
        if (
          (b.manta || b.m.id === "undertow" || b.m.id === "op25") &&
          b.mode === "coral" &&
          !p.source &&
          d < 0.68
        )
          x = y = 0;
        if (
          (p.source && d < this.field.sourceReach) ||
          (p.body &&
            d < (b.mode === "panel" ? 0.94 : 0.8) &&
            Math.abs(wrap(a - b.a)) > 0.51)
        )
          x = y = 0;
        if (this.field.queue)
          [x, y, a] = this.field.queue(this, b, p, d, [x, y, a]);
        this.takePiece(b, p);
        this.field.collect?.(this, b);
      }
    }
    let h = hyp(x, y),
      v =
        ((u ? b.m.speed * (u.speed || 1) : b.speed) * (b.boost > 0 ? 1.1 : 1)) /
        Math.max(1, h);
    b.requestX = x * v;
    b.requestY = y * v;
    b.requestYaw = wrap(a - b.a);
    if (!u) this.field.limit?.(this, b);
  }
  previewMechanisms(i) {
    if (this.field.demo) {
      this.previewClimb(i);
      this.cycle = { stage: "intake" };
      return;
    }
    startCycle(this, i);
  }
  previewClimb(i, high = false) {
    const b = this.bots[i];
    if (this.t || !b.m.climb) return;
    if (this.field.startDemo?.(this, b, high)) return;
    this.demo = b;
    for (const p of this.pieces) this.physics.remove(p);
    this.pieces = [];
    for (const car of this.bots) {
      const { x, y, a } =
        car === b
          ? (this.field.demoPose?.(car) ?? car.dock)
          : { x: car.s * 5.48, y: car.lane * 1.46, a: 0 };
      car.x = x;
      car.y = y;
      car.a = a;
      car.load = 0;
      car.cargo = [];
      if (car.chop) car.panelReserve = false;
      car.body.setTranslation({ x, y, z: 0.134 }, true);
      car.body.setRotation(yawQuat(a), true);
      if (car !== b) car.body.setEnabled(false);
    }
  }
  step(player = -1, input = {}) {
    if (this.demo) {
      if (this.done) return;
      this.t = ++this.ticks / 60;
      if (this.field.demo) return this.field.demo(this);
      if (this.cycle) return stepCycle(this);
      this.climb(this.demo);
      this.physics.tick(false);
      this.done =
        (this.demo.lift === 1 && !this.demo.hang?.settling) || this.t >= 9;
      return;
    }
    if (this.done || this.auton.errors.length) return;
    // Freeze field time at each buzzer while pieces continue in physical time.
    let start = this.g.auto * 60,
      stop = start + 180;
    this.ticks++;
    this.t = (this.ticks - clamp(this.ticks - start, 0, 180)) / 60;
    if (this.finishTick > this.buzzerTick)
      this.t = Math.min(this.t, this.g.time);
    const gap = this.ticks > start && this.ticks <= stop,
      enabled = !gap && this.ticks <= this.buzzerTick;
    for (let i = 0; i < 6; i++) {
      let b = this.bots[(i + this.ticks) % 6];
      if (!enabled) {
        if (this.assessing && this.field.hangsSettle && b.hang?.settling)
          advanceHang(this, b);
        b.requestX = b.requestY = b.requestYaw = 0;
        b.intaking = false;
        b.action = "Disabled";
        continue;
      }
      if (this.ticks <= start) b.autoTicks = (b.autoTicks || 0) + 1;
      b.intaking = false;
      if (b.panelReserve && !b.load && !b.feeding) {
        b.type = b.mode = "panel";
        b.panelReserve = false;
        b.load = 1;
        b.goal = b.seek = null;
        b.start = true;
        b.think = 0;
        syncPayload(b);
      }
      if (b.i === player && this.ticks > stop) {
        if (!b.live) {
          b.goal = b.seek = null;
          b.live = true;
        }
        this.drive(b, input);
      } else {
        if (b.live) {
          b.shotSpot = b.reefPickup = b.goal = b.seek = null;
          b.manualHeight = b.manualLock = b.live = false;
          b.pole = 0;
          b.start = !!b.load;
        }
        this.drive(b);
      }
      b.intaking =
        !b.fold &&
        !b.feeding &&
        b.load < room(b) &&
        !this.field.full?.(this, b) &&
        (b.live
          ? !!input.intake
          : b.action === "Intake" || b.action === "Stock up");
      if (b.inlet) sweep(this, b);
      if (
        !b.live &&
        b.dumper &&
        b.load >= room(b) &&
        !b.goal &&
        this.t > this.g.auto
      ) {
        b.start = true;
        b.think = 0;
      }
    }
    if (
      !this.field.ownTraffic &&
      enabled &&
      this.ticks > stop &&
      (this.left > this.g.end || player >= 0)
    )
      shareLanes(this, this.left <= this.g.end);
    this.physics.tick(!enabled);
    this.field.afterPhysics?.(this);
    if (this.ticks === start)
      for (let b of this.bots) {
        if (
          this.field.leave &&
          Math.abs(b.x - b.spawn) >
            b.hx * Math.abs(cos(b.a)) + b.hy * Math.abs(sin(b.a)) + 0.026
        )
          this.award(b, this.field.leave, "Leave");
        this.physics.setLocked(b, true);
        b.action = "Disabled";
        b.seek = b.goal = null;
        b.start = !!b.load;
        b.think = 0;
        b.effort = b.slipping = 0;
      }
    if (this.ticks === stop) {
      this.auto = [this.total(0), this.total(1)];
      this.field.atTeleop?.(this);
      const scored = this.field.autoScore?.(this) ?? this.auto;
      this.first =
        scored[0] === scored[1]
          ? +(this.rand() > 0.5)
          : +(scored[0] > scored[1]);
      for (let b of this.bots) {
        b.think = 0;
        b.action = b.i === player ? "Drive" : "Teleop";
      }
    }
    if (
      this.finishTick > this.buzzerTick
        ? this.ticks >= this.finishTick
        : this.t >= this.g.time && !this.flights.length
    ) {
      this.field.finish?.(this);
      tally(this);
      this.done = true;
    }
  }
}
