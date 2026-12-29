// Replay fixed matches and STEP exports against golden.json. A refactor must
// leave every hash alone. Run node golden.mjs, or add text to select cases.
// Add --quick to compare only the first 40 s of each match while editing.
// After an intended change in results, run node golden.mjs --record and
// commit golden.json with the reason.
// shortcut: hashes hold for one Node and Rapier version, re-record on an
// unchanged commit after upgrading either.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { availableParallelism } from "node:os";
import { Match, library } from "./engine.mjs";
import { inputs } from "./input.mjs";
import { registerF3 } from "./dumper-live.mjs";

const args = process.argv.slice(2),
  quick = args.includes("--quick"),
  require = createRequire(import.meta.url),
  file = new URL("golden.json", import.meta.url);
// Named here, so reordering the library cannot change a fixture.
const rosters = {
  heist:
    "summit h2 hopper secure climb park low relay chopshop mystic captain hybrid",
  reef: "manta kit25 coral algae flex citrus25 baja25 op25 spectre aurelia firefly bread25 undertow daisy25 vortex25",
  rebuilt:
    "dumper darwin kit26 remy note shooter runner tower citrus26 windup26 ripcurrent poofs26 op26 reblitz omega26 downpour bear26 cyclone",
  crystal: "strata sounder",
  beforecore: "biobean",
};
const bars = [
  { x: 1.1, y: 0.9, r: 0.12 },
  { x: -2.3, y: -1.4, r: 0.2 },
];
const cases = {};
for (const key in rosters) {
  const ids = rosters[key].split(" "),
    slots = (offset) =>
      Array.from({ length: 6 }, (_, i) => ({
        id: ids[(offset + i) % ids.length],
        level: (offset + i) % 4,
        role: ["Cycle", "Flex", "Cycle"][i % 3],
      }));
  for (let j = 0; j < 5; j++)
    cases[`${key} ${1833 + j}`] = () => match(key, slots(6 * j), 1833 + j);
  // The first robot of each group of three takes every driver control.
  for (let i = 0; i < ids.length; i += 3)
    cases[`${key} driver ${ids[i]}`] = () =>
      match(key, slots(i), 1901, { player: 0 });
  cases[`${key} obstacles`] = () => match(key, slots(0), 1902, { bars });
}
cases["rebuilt contact-model"] = () => {
  registerF3(require("./pack-dumper-f3.cjs").readModel());
  // Bench firing only, as in dumper-live-checks.mjs. Matches use the batch
  // model, and this one cannot step a full field.
  const m = new Match("rebuilt", undefined, 1903),
    b = m.bots[0],
    log = [];
  for (const p of m.pieces) m.physics.remove(p);
  m.pieces = [];
  for (const other of m.bots.slice(1)) other.body.setEnabled(false);
  m.bots = [b];
  b.goal = m.goals[0];
  b.a = m.aim(b, b.goal);
  for (let i = 0; i < 220; i++) {
    m.ticks++;
    m.t += 1 / 60;
    b.cool -= 1 / 60;
    if (b.load) m.fire(b, b.goal, true);
    m.physics.tick(false);
    log.push([state(m), m.flights.map((f) => [f.origin, f.velocity])]);
  }
  return [digest(log)];
};
cases["library"] = () => [digest(library)];
cases["step dumper"] = () => {
  const DF = require("../dumper-f3/motion.js"),
    model = require("./pack-dumper-f3.cjs").readModel();
  return [0, 108].map((fold) => {
    const pose = DF.pose(model, { fold });
    // The header holds the export time.
    return digest(
      require("../dumper-f3/step.js")(DF.forStep(model, pose), pose).replace(
        /\d{4}-\d\d-\d\dT[\d:]{8}/,
        "",
      ),
    );
  });
};
cases["step onyx"] = () => {
  const model = require("../crystal/model.js");
  return [
    digest(
      require("../crystal/step.js")
        .step(model.make(), model, model.base())
        .replace(/\d{4}-\d\d-\d\dT[\d:]{8}/g, ""),
    ),
  ];
};

function digest(v) {
  return createHash("sha256")
    .update(typeof v === "string" ? v : JSON.stringify(v))
    .digest("hex")
    .slice(0, 16);
}
function colliders(m) {
  const all = [];
  m.physics.world.forEachCollider((c) =>
    all.push([
      c.shapeType(),
      c.translation(),
      c.rotation(),
      c.shape,
      c.collisionGroups(),
      c.friction(),
      c.restitution(),
    ]),
  );
  return all;
}
const state = (m) => [
  m.seed,
  m.points,
  m.bots.map((b) => [
    ...[b.x, b.y, b.a, b.vx, b.vy, b.omega],
    ...[b.load, b.rpm, b.mass, b.lift, b.action],
  ]),
  m.pieces.map((p) => [p.id, p.type, p.x, p.y, p.z]),
  m.flights.length,
];
// One input frame. Each control has its own rhythm, so they also overlap.
function drive(key, t) {
  const on = (period, width, phase = 0) => (t + phase) % period < width;
  const held = [
    on(700, 40),
    on(900, 60, 200),
    on(800, 50, 400),
    on(1000, 60, 600),
    on(1300, 25),
    on(1100, 30, 500),
    on(420, 260),
    on(420, 150, 150),
  ];
  held[key === "reef" || key === "crystal" ? 10 : 3] ||= t > 8000;
  held[13] = on(1500, 5);
  held[15] = on(1700, 5);
  return inputs(key, new Set(), {
    buttons: Array.from({ length: 17 }, (_, i) => ({
      value: held[i] ? 1 : 0,
    })),
    axes: [Math.sin(t / 170), Math.cos(t / 230), Math.sin(t / 310) / 2, 0],
  });
}
// Hash each ten seconds, so a failure shows when the matches part.
function match(key, slots, seed, { player = -1, bars = [] } = {}) {
  const m = new Match(key, slots, seed, bars),
    out = [digest(colliders(m))];
  let log = [state(m)];
  while (!m.done && !(quick && m.ticks >= 2400)) {
    m.step(player, player < 0 ? {} : drive(key, m.ticks));
    if (m.ticks % 60 === 0) log.push(state(m));
    if (m.ticks % 600 === 0) {
      out.push(digest(log));
      log = [];
    }
  }
  if (quick) return out;
  log.push(
    state(m),
    [m.total(0), m.total(1), m.auto, m.events, m.penalties],
    m.bots.map((b) => [b.end, b.earned, b.shots, b.hits]),
  );
  out.push(digest(log));
  m.dispose();
  return out;
}

const only = args.filter((a) => !a.startsWith("--"));
if (args[0] === "--case") {
  console.log("golden:" + JSON.stringify(cases[args[1]]()));
} else {
  if (quick && args.includes("--record")) throw Error("Record full matches");
  const record = args.includes("--record"),
    saved =
      record && !only.length ? {} : JSON.parse(readFileSync(file, "utf8")),
    todo = Object.keys(cases).filter(
      (n) => !only.length || only.some((s) => n.includes(s)),
    ),
    count = todo.length,
    failed = [];
  if (!count) throw Error("No golden case matches " + only.join(" "));
  const run = (name) =>
    new Promise((done) => {
      const p = spawn(process.execPath, [
          import.meta.filename,
          "--case",
          name,
          ...(quick ? ["--quick"] : []),
        ]),
        text = [];
      p.stdout.on("data", (v) => text.push(v));
      p.stderr.on("data", (v) => text.push(v));
      p.on("close", () => {
        const all = Buffer.concat(text).toString(),
          line = all.match(/^golden:(.*)$/m);
        if (!line) failed.push(name + " crashed\n" + all.slice(-1500));
        else if (record) saved[name] = JSON.parse(line[1]);
        else {
          const now = JSON.parse(line[1]),
            was = (saved[name] || []).slice(0, quick ? now.length : undefined),
            at = now.findIndex((h, i) => h !== was[i]);
          if (at >= 0 || now.length !== was.length)
            failed.push(
              `${name} changed at entry ${at} (0 is the setup, then every 10 s)`,
            );
        }
        done();
      });
    });
  await Promise.all(
    Array.from(
      { length: Math.max(1, availableParallelism() - 2) },
      async () => {
        while (todo.length) await run(todo.shift());
      },
    ),
  );
  if (record && !failed.length)
    writeFileSync(
      file,
      JSON.stringify(
        Object.fromEntries(
          Object.keys(cases)
            .filter((n) => saved[n])
            .map((n) => [n, saved[n]]),
        ),
        null,
        1,
      ) + "\n",
    );
  console.log(
    `${count - failed.length} of ${count} golden cases ${record ? "recorded" : "unchanged"}`,
  );
  if (failed.length) {
    console.error(failed.join("\n"));
    process.exitCode = 1;
  }
}
