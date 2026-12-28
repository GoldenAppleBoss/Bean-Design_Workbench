// Capacity and peak release rate are independent of district EPA. Advance
// one robot through the available scoring windows, carrying a real inventory
// across shifts. The field runner independently solves shots and contacts.
const { min, max, round, floor } = Math;
export function fuelRun(model, skill, week, random, pressure = 0) {
  const { speed, cap, rate, climb } = model;
  const pace = 0.58 + 0.52 * skill,
    development = 0.94 + 0.014 * min(week, 5);
  const drive = speed * pace,
    intake = min(12.5, 2 + 0.16 * cap) * pace * development;
  const launch = rate * (0.69 + 0.29 * skill);
  const hit = (0.74 + 0.2 * skill) * (0.96 + 0.07 * random());
  const returnTime = () => 0.65 + 6.4 / drive + pressure * 0.65;
  const collectTime = () => 1.15 + 6.4 / drive + pressure * 0.8;
  const bursts = [];
  let load = Math.min(cap, 8),
    scored = 0,
    attempts = 0,
    auto = 0,
    end = 0;
  function shoot(time, t, phase) {
    const count = min(load, max(0, floor((time - 0.34) * launch)));
    if (!count) return 0;
    let made = 0;
    for (let i = 0; i < count; i++) if (random() < hit) made++;
    bursts.push({ phase, at: +t.toFixed(2), count, made });
    attempts += count;
    scored += made;
    load -= count;
    return 0.34 + count / launch;
  }
  // Open with the eight preloads. Collect a midfield sweep before returning.
  let t = shoot(20, 0, "Auto");
  t += collectTime();
  const back = returnTime();
  const sweep = min(
    cap - load,
    floor(max(0, 19.3 - t - back) / (1 / intake + 1 / launch)),
  );
  load += sweep;
  t += sweep / intake + back;
  shoot(19.3 - t, t, "Auto");
  auto = scored;
  const firstActive = random() < 0.5;
  const hang = climb && random() < skill * 0.78;
  if (hang) end = climb * 10;
  // Track partial trips between adjacent windows. An inactive hub is an
  // opportunity to fill and stage, never an opportunity to score.
  let ready = 20;
  for (const [phase, from, to] of [
    ["Open", 20, 30],
    ["Shift 1", firstActive ? 30 : 55, firstActive ? 55 : 80],
    ["Shift 2", firstActive ? 80 : 105, firstActive ? 105 : 130],
    ["Endgame", 130, hang ? 146 : 159],
  ]) {
    while (ready < to) {
      if (load === 0) {
        const travel = collectTime() + returnTime();
        const pickup = intake * (0.8 + 0.35 * random()) * (1 - 0.18 * pressure);
        const count = min(
          cap,
          max(
            0,
            floor((to - ready - travel - 0.38) / (1 / pickup + 1 / launch)),
          ),
        );
        // Do not interrupt a full cycle to chase a single ball at a shift edge.
        load = count >= cap * 0.45 || phase === "Endgame" ? count : cap;
        if (!load) {
          ready = to;
          break;
        }
        ready += travel + load / pickup;
      }
      ready = max(ready, from);
      const spent = shoot(to - ready, ready, phase);
      if (!spent) break;
      ready += spent;
    }
  }
  return { auto, fuel: scored, end, attempts, bursts, points: scored + end };
}
