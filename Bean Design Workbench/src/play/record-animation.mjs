// Offline only. Run node src/play/record-animation.mjs after changes to the
// default lineups or physics, then rebuild the separate animation entry point.
// No physics dependency is loaded by the browser's animation player.
import { mkdirSync, writeFileSync } from "node:fs";
import { Match, lineup } from "./engine.mjs";
import { inputs } from "./input.mjs";
import { preparePractice, practiceOpening } from "./practice.mjs";

const games = [
  ["heist"], ["rebuilt"], ["crystal"], ["reef"], ["beforecore"],
  ["beforecore", "bioturret"], ["beforecore", "bioturret-r4"],
  ["heist", "low"],
];
const hz = 5;
const cm = x => Math.round(x * 100);
const point = p => [cm(p.x), cm(p.y)];
const degrees = a => Math.round(a * 180 / Math.PI);

async function capture(game, option) {
  const slots = lineup(game);
  // Include the alternate designs linked from the older project pages.
  if (option === "low") {
    const ids = ["low", "climb", "relay", "hopper", "park", "summit"];
    slots.forEach((slot, i) => { slot.id = ids[i]; });
  } else if (option) slots[0].id = option;
  const drill = game === "rebuilt";
  const { seed, selection } = drill ? practiceOpening : {
    seed: 1833,
    selection: game === "crystal" ? 1 : game === "beforecore" ? "1" : "random",
  };
  const m = new Match(game, slots, seed, [], selection);
  try {
    let run;
    if (drill) {
      m.bots[0].hopper.hopperFirst = false;
      run = await preparePractice(m, () => {});
    }
    const frames = [], shots = [], floor = [];
    const shotID = new WeakMap();
    let count = 0;
    const record = {
      game, title: m.g.name, seed, hz, floorEvery: 3,
      x: cm(m.g.x), y: cm(m.g.y), redSide: m.bots[0].s,
      robots: m.bots.map(b => [b.m.id, b.m.name]),
      targets: m.goals.map(p => [...point(p), p.team ?? -1]),
      obstacles: m.obstacles.map(p => [...point(p), cm(p.r)]),
      frames, shots, floor,
    };
    // The regular six-robot engine runs at 60 Hz. Store the first twelve
    // seconds of each start, including individual flight tracks for replay.
    for (let tick = 0; tick <= 720; tick++) {
      if (tick % (60 / hz) === 0) {
        const row = [m.total(0), m.total(1)];
        for (const b of m.bots) row.push(...point(b), degrees(b.a), b.load ?? 0, b.earned ?? 0);
        frames.push(row);
        for (const p of m.flights) {
          // Releases awaiting the next physics tick have no world position yet.
          if (![p.x, p.y, p.z].every(Number.isFinite)) continue;
          if (!shotID.has(p)) {
            shotID.set(p,count++);
            shots.push([frames.length - 1, p.b?.i ?? -1]);
          }
          shots[shotID.get(p)].push(...point(p), cm(p.z));
        }
        // Aggregate floor pieces into 0.5 m squares for an uncluttered map.
        if (tick % 36 === 0) {
          const bins = new Map();
          for (const p of m.pieces) {
            if (p.z > 0.34 || p.fromHub) continue;
            const key = Math.round(p.x * 2) * 32 + Math.round(p.y * 2);
            bins.set(key, 1 + (bins.get(key) || 0));
          }
          floor.push([...bins].flat());
        }
      }
      if (tick === 720) break;
      if (drill) {
        const keys = tick < 90 ? ["KeyW", "KeyF"] : tick < 195 ? ["KeyS", "KeyF"] : ["Space"];
        const u = inputs(game, new Set(keys), null, m.bots[0].s * Math.PI / 2);
        m.step(0, { ...u, speed: 1 });
        run.step();
      } else m.step();
    }
    if (run) {
      if (run.scored < 5 || !run.pickups) throw Error("Practice run missed the target");
      record.exercise = { pickups: run.pickups, scored: run.scored, first: run.first };
    }
    if (JSON.stringify(record).includes("null")) throw Error("Incomplete replay for " + game);
    return record;
  } finally {
    m.dispose();
  }
}

const clips = [];
for (const args of games) {
  const clip = await capture(...args);
  console.log(args.join(" "), clip.robots[0][1], clip.frames.length, "frames", clip.shots.length, "shots");
  clips.push(clip);
}
const dir = new URL("recordings/", import.meta.url);
mkdirSync(dir, {recursive: true});
writeFileSync(new URL("field.json", dir), JSON.stringify(clips) + "\n");
