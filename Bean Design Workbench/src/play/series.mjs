import { trial } from "./forecast-trial.mjs";
import { Match, library } from "./engine.mjs";
import { teach } from "./ghost.mjs";
self.onmessage = async ({ data }) => {
  if (data.bench) {
    try {
      if(data.bench==="strata")throw Error("Onyx forecast blocked pending REBUILT validation.");
      const rows=[];
      for(let i=0;i<3*data.n;i++){
        const block=Math.floor(i/3),p=[0,.55,1][i%3];
        const role=p===0?"Scoring opponent":p===1?"Strong defense":"Moderate defense";
        const row=trial(data.bench,1833+block*7919,p,f=>self.postMessage({completed:i+f,role}),block);
        rows.push({...row,index:i});
      }
      self.postMessage({rows});
    } catch(e){self.postMessage({error:e.message})}
    return;
  }
  if (data.teach) {
    try {
      const taught = await teach(data.teach, (fraction) =>
        self.postMessage({ fraction }),
      );
      self.postMessage({ taught });
    } catch (e) {
      self.postMessage({ error: e.message });
    }
    return;
  }
  const { game, slots, models, seed, custom, count } = data;
  Object.assign(library, models);
  for (let i = 0; i < count; i++) {
    const m = new Match(game, slots, (seed + i) >>> 0, custom, data.selection, {
      physics: data.physics,
    });
    for (const b of m.bots)
      if (b.f3) b.hopper.hopperFirst = data.hopperFirst === true;
    if (m.auton.errors.length) {
      m.dispose();
      throw Error("Imported field blocks autonomous start");
    }
    if (data.rehearse) {
      const frames = [],
        limit = m.g.auto * 60;
      const frame = () =>
        frames.push(
          m.bots.map((b) => [
            +b.x.toFixed(3),
            +b.y.toFixed(3),
            +b.a.toFixed(3),
            b.load,
            b.hits,
            b.action,
          ]),
        );
      frame();
      let clearance = Infinity;
      for (let i = 0; i < limit; i++) {
        m.step();
        for (let a of m.bots)
          for (let b of m.bots)
            if (a.i < b.i)
              clearance = Math.min(
                clearance,
                Math.hypot(a.x - b.x, a.y - b.y) -
                  Math.hypot(a.hx, a.hy) -
                  Math.hypot(b.hx, b.hy),
              );
        if (i % 6 === 5) frame();
        if (i % 120 === 119) self.postMessage({ fraction: (i + 1) / limit });
      }
      // Preserve the end pose. Count shots that complete during the disabled window,
      // using the same scoring horizon as the live autonomous result.
      for (
        let i = 0;
        i < 180 && (m.flights.length || m.hubQueue?.length || m.key === "reef");
        i++
      )
        m.step();
      frames.at(-1).forEach((row, i) => (row[4] = m.bots[i].hits));
      self.postMessage({
        frames,
        contacts: m.auton.contacts,
        clearance,
        score: [m.total(0), m.total(1)],
      });
      m.dispose();
      return;
    }
    while (!m.done) {
      m.step();
      if (m.ticks % 240 === 0)
        self.postMessage({
          fraction: (i + Math.min(1, m.t / m.g.time)) / count,
          match: i + 1,
        });
    }
    self.postMessage({
      seed: (seed + i) >>> 0,
      red: m.total(0),
      blue: m.total(1),
      foulPoints: m.foulPoints,
      auto: m.auto,
      rows: m.bots.map((b) => [
        b.earned,
        b.end,
        b.hits,
        b.tries,
        b.meters,
        b.contacts,
        b.defended,
      ]),
    });
    m.dispose();
  }
};
// Signal readiness after the physics module and its WebAssembly instance finish loading.
self.postMessage({ ready: true });
