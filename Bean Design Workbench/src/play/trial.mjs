import { Match, games } from "./engine.mjs";
for (let key in games) {
  const sim = new Match(key);
  while (!sim.done) sim.step();
  console.log(key, sim.auto, sim.total(0), sim.total(1));
  console.table(
    sim.bots.map((b) => [
      b.m.name,
      b.hits,
      b.tries,
      b.cycles,
      Math.round(b.meters),
      b.end,
      b.action,
    ]),
  );
}
