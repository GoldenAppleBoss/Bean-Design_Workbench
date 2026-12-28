import { Match, games, lineup } from "./engine.mjs";
for (let key of process.argv.slice(2).length
  ? process.argv.slice(2)
  : Object.keys(games)) {
  let m = new Match(key);
  console.time(key);
  let travel = 0,
    rotation = 0,
    peak = 0,
    over = 0,
    deep = 0,
    jam = 0;
  function overlap(a, b) {
    let x = b.x - a.x,
      y = b.y - a.y;
    if (x * x + y * y > 2) return -1;
    let width = (p, th) =>
      p.hx * Math.abs(Math.cos(th - p.a)) + p.hy * Math.abs(Math.sin(th - p.a));
    return Math.min(
      ...[a.a, b.a, a.a + Math.PI / 2, b.a + Math.PI / 2].map(
        (th) =>
          width(a, th) +
          width(b, th) -
          Math.abs(x * Math.cos(th) + y * Math.sin(th)),
      ),
    );
  }
  while (!m.done && m.t < m.g.time + 4) {
    m.step();
    for (let b of m.bots) {
      if (b.lift) continue;
      for (let w of m.bots)
        if (w.i > b.i && !w.lift) {
          let u = overlap(b, w);
          if (u > peak) {
            peak = u;
            deep = m.t;
          }
          if (u > 0.03) over++;
        }
      rotation = Math.max(rotation, Math.abs(b.omega));
      travel = Math.max(travel, Math.hypot(b.vx, b.vy));
    }
  }
  console.timeEnd(key);
  console.log(
    m.total(0),
    m.total(1),
    m.auto,
    "peak overlap mm",
    Math.round(peak * 1000),
    "at",
    deep,
    "deep",
    over,
    "peak v,w",
    travel.toFixed(2),
    rotation.toFixed(2),
    "pieces",
    m.pieces.length,
  );
  console.log(
    m.bots
      .map((b) =>
        [
          b.m.id,
          b.hits + "/" + b.tries,
          b.end,
          b.contacts,
          b.defended.toFixed(1),
          b.meters.toFixed(),
        ].join(" "),
      )
      .join(" | "),
  );
  m.dispose();
}
