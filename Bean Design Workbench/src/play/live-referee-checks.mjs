import assert from "node:assert/strict";
import fs from "node:fs";
import { Match, games } from "./engine.mjs";
import {
  officiate,
  judgeRelease,
  judgeHubEntry,
  judgeEjection,
  sampleContacts,
} from "./referee.mjs";
import { calls, refereeDisplay, monitor } from "./officials-ui.mjs";

function setup(key = "rebuilt") {
  const m = new Match(key);
  m.ticks = 2280;
  m.t = 35;
  const [b, w, , v] = m.bots;
  const place = (o, x, y) =>
    Object.assign(o, {
      x,
      y,
      a: 0,
      requestX: 0,
      requestY: 0,
      vx: 0,
      vy: 0,
      barriers: [],
    });
  place(b, 1, 1.8);
  place(v, 1 + b.hx + v.hx, 1.8);
  b.requestX = 2;
  v.barriers = [{ x: 1, y: 0 }];
  const touch = { b, v, nx: 1, ny: 0 };
  function run(count, contacts = []) {
    for (let i = 0; i < count; i++) {
      m.ticks++;
      m.t += 1 / 60;
      officiate(m, contacts);
    }
  }
  return { m, b, w, v, touch, run, place };
}
{
  const { m, b, v, touch, run } = setup();
  run(180, [touch]);
  assert.equal(m.penalties.length, 0);
  run(1, [touch]);
  assert.equal(m.total(1), 5);
  b.x -= 1.83;
  run(89);
  assert(b.pinClear > 0 && monitor(m).includes("Clearing"));
  b.x += 1.83;
  run(179, [touch]);
  assert.equal(m.total(1), 5);
  run(1, [touch]);
  assert.equal(m.total(1), 20);
  b.x -= 1.83;
  run(90);
  assert.equal(m.ref.pins.size, 0);
  b.x += 1.83;
  run(180, [touch]);
  assert.equal(m.total(1), 20);
  run(1, [touch]);
  assert.equal(m.total(1), 25);
  assert.deepEqual(
    m.penalties.map((f) => f.major),
    [false, true, false],
  );
  assert(
    m.penalties.every(
      (f) => f.rule === "G418" && f.victim === v.i && f.i === b.i,
    ),
  );
  m.dispose();
}
{
  const { m, b, w, v, run, touch, place } = setup();
  run(90, [touch]);
  // The six-foot boundary moves with the victim. Translating the pair
  // together and separating only their centres cannot start a clear.
  b.x -= 0.8;
  run(30);
  assert.equal(b.pinClock, 2);
  b.x += 0.8;
  b.y -= 1.83;
  v.y -= 1.83;
  run(10);
  assert.equal(b.pinClear, 0);
  b.y += 1.83;
  run(10);
  assert.equal(b.pinClear, 0);
  b.x -= 1.83;
  run(90);
  assert.equal(m.ref.pins.size, 0);
  b.x += 1.83;
  v.y += 1.83;
  run(90, [touch]);
  const other = m.bots[4];
  place(other, b.x - 0.9, b.y);
  other.requestX = 2;
  b.barriers = [{ x: 1, y: 0 }];
  run(1, [{ b: other, v: b, nx: 1, ny: 0 }]);
  assert(!m.ref.pins.has(b.i * 6 + v.i));
  assert.equal(m.penalties.length, 0);
  m.dispose();
}
function popup() {
  return {
    innerHTML: "",
    timer: { textContent: "" },
    querySelector(selector) {
      assert.equal(selector, ".ref-clock");
      return this.innerHTML.includes("ref-clock") ? this.timer : null;
    },
    replaceChildren() {
      this.innerHTML = "";
    },
  };
}
for (const key of Object.keys(games)) {
  const { m, b, v, touch, run } = setup(key);
  // Keep REEFSCAPE out of both protected zones during contact.
  if (key === "reef") {
    b.x += 0.5;
    v.x += 0.5;
    b.y = v.y = 2.8;
  }
  const node = popup(), hud = refereeDisplay(node);
  run(89, [touch]);
  hud(m, 0);
  assert.doesNotMatch(node.innerHTML, /Hold warning/);
  run(100);
  assert.equal(m.ref.pins.size, 0, key + " brief bump");
  run(90, [touch]);
  hud(m, 100);
  assert.match(node.innerHTML, /Hold warning · R1 → B1/);
  const initial = key === "beforecore" ? "13.5 s" : "1.5 s";
  assert.equal(node.timer.textContent, initial);
  hud(m, 30000); // Paused, no simulated time elapsed.
  assert.equal(node.timer.textContent, initial);
  run(key === "beforecore" ? 810 : 90, [touch]);
  hud(m, 30001);
  assert.equal(node.timer.textContent, "0.1 s");
  run(1, [touch]);
  hud(m, 30002);
  assert.match(node.innerHTML, key === "beforecore" ? /Yellow card/ : /Pin over 3 s/);
  assert.match(node.innerHTML, /Hold called|Next penalty in/);
  b.x -= 1.8287;
  run(10);
  hud(m, 30003);
  assert.doesNotMatch(node.innerHTML, /Clearing/);
  b.x -= 0.0002;
  run(1);
  hud(m, 30004);
  assert.match(node.innerHTML, /Clearing · R1 → B1/);
  assert.match(node.innerHTML, key === "beforecore" ? /Yellow card/ : /Pin over 3 s/);
  assert.equal(node.timer.textContent, "1.5 s");
  run(44);
  hud(m, 30005);
  assert.equal(node.timer.textContent, "0.8 s");
  b.x += 0.001;
  run(1);
  hud(m, 30006);
  assert.equal(b.pinClear, 0);
  assert.doesNotMatch(node.innerHTML, /Clearing/);
  b.x -= 0.001;
  run(89);
  hud(m, 30007);
  assert.match(node.innerHTML, /Clearing/);
  run(1);
  hud(m, 40000);
  assert.equal(m.ref.pins.size, 0);
  assert.doesNotMatch(node.innerHTML, /Clearing|Hold warning|Hold called/);
  m.dispose();
}
{
  const { m, w, touch, run, place } = setup();
  const second = m.bots[4], node = popup(), hud = refereeDisplay(node);
  place(w, 1, -1.8);
  place(second, w.x + w.hx + second.hx, w.y);
  w.requestX = 2;
  second.barriers = [{ x: 1, y: 0 }];
  run(20, [touch]);
  run(90, [touch, { b: w, v: second, nx: 1, ny: 0 }]);
  hud(m, 0);
  assert.match(node.innerHTML, /R1 → B1/);
  hud(m, 1, w.i);
  assert.match(node.innerHTML, /R2 → B2/);
  w.x -= 1.83;
  w.a = Math.PI / 4; // Rotated corner is still inside the penalty zone.
  run(1, [touch]);
  hud(m, 2, second.i);
  assert.doesNotMatch(node.innerHTML, /Clearing/);
  w.a = 0;
  run(1, [touch]);
  hud(m, 3, second.i);
  assert.match(node.innerHTML, /Clearing · R2 → B2/);
  m.done = true;
  hud(m, 4);
  assert.equal(node.innerHTML, "");
  m.dispose();
}
for (const [y, name] of [
  [3.38, "trenches"],
  [1.69, "bumps"],
]) {
  const { m, b, w, run, place } = setup();
  place(b, 3.645, y);
  run(90);
  place(w, 3.645, -y);
  w.intaking = true;
  run(90);
  w.intaking = false;
  w.vx = 2;
  run(60);
  w.vx = 0;
  run(44);
  assert.equal(m.penalties.length, 0);
  run(1);
  assert.equal(m.total(1), 15);
  assert(m.penalties[0].reason.includes(name));
  assert.deepEqual(m.penalties[0].members, [0, 1]);
  run(179);
  assert.equal(m.total(1), 15);
  run(1);
  assert.equal(m.total(1), 30);
  w.y = 0;
  run(200);
  assert.equal(m.total(1), 30);
  m.dispose();
}
{
  const { m, b, w, run, place } = setup();
  place(b, 6.46, -0.19);
  place(w, 6.46, 0.76);
  run(46);
  assert.equal(m.penalties[0].rule, "G419");
  assert.match(m.penalties[0].reason, /Tower/);
  m.dispose();
}
{
  const { m, b, v, touch, run, place } = setup();
  place(b, 6.47, 0.289);
  place(v, 7.4, 0.289);
  m.t = 129;
  run(20, [touch]);
  assert.equal(m.penalties.length, 0);
  m.t = 130;
  run(1, [{ ...touch, indirect: true }]);
  assert.equal(m.foulPoints[1], 15);
  assert.equal(m.protectedPoints[1], 0);
  v.hang = { clamped: true, up: 0.123 };
  run(5, [touch]);
  assert.equal(m.penalties.length, 1);
  assert.equal(m.total(1), 45);
  v.end = 20;
  m.points[1] = 20;
  run(1, [touch]);
  assert.equal(m.total(1), 45);
  m.dispose();
}
{
  const { m, b, run, touch } = setup();
  m.ticks = 1;
  m.t = 1 / 60;
  b.x = -b.s * b.hx;
  run(2, [touch]);
  assert.equal(m.total(1), 0);
  b.x *= 1.02;
  run(15, [touch]);
  assert.equal(m.total(1), 30);
  run(4);
  run(1, [touch]);
  assert.equal(m.total(1), 45);
  b.x = 0;
  run(2);
  b.x = -b.s * 1.2;
  run(1);
  assert.equal(m.total(1), 60);
  m.dispose();
}
{
  const { m, b, run } = setup();
  const make = () => {
    const f = { type: "fuel", b };
    judgeRelease(m, f);
    return f;
  };
  const f = make(),
    other = make();
  b.x = b.s * 5;
  judgeHubEntry(m, f);
  judgeHubEntry(m, other);
  assert.equal(m.total(1), 15);
  const legal = make();
  b.x = 0;
  judgeHubEntry(m, legal);
  assert.equal(m.total(1), 15);
  run(60);
  make();
  assert.equal(m.total(1), 15);
  m.ticks = 1190;
  const endAuto = make();
  m.ticks = 1201;
  judgeHubEntry(m, endAuto);
  assert.equal(m.penalties.at(-1).auto, true);
  judgeEjection(m, { type: "fuel", x: 0, y: 5 });
  assert.equal(m.penalties.length, 2);
  const out = { type: "fuel", x: 0, y: 5, ejectedBy: b };
  judgeEjection(m, out);
  judgeEjection(m, out);
  run(31);
  judgeEjection(m, out);
  assert.deepEqual(
    m.penalties.slice(-2).map((f) => f.points),
    [5, 15],
  );
  b.nose = b.hx + 0.314;
  run(179);
  assert.equal(m.penalties.length, 4);
  run(1);
  assert.equal(m.penalties.at(-1).rule, "G413");
  m.dispose();
}
{
  const { m, b, touch, run } = setup();
  run(900, [touch]);
  assert.deepEqual(
    m.penalties.map((p) => p.points),
    [5, 15, 15, 15],
  );
  run(1, [touch]);
  assert.deepEqual(
    m.penalties.slice(-2).map((p) => [p.rule, p.points]),
    [
      ["G418", 15],
      ["G211", 0],
    ],
  );
  assert.equal(m.penalties.at(-1).card, "Yellow");
  assert.equal(m.total(1), 65);
  m.dispose();
}
{
  // Exercise real substep processing with a controlled contact manifold.
  const { m, b, v, run, place } = setup();
  place(v, 2.7, 0);
  v.intaking = true;
  let body, ball, floor;
  const world = {
    contactPairsWith(c, fn) {
      if (c === v.col) fn(ball);
      if (c === ball && floor) fn({ handle: -1 });
    },
    contactPair(a, b, fn) {
      fn({ numContacts: () => 1, contactDist: () => 0 });
    },
  };
  const physics = {
    world,
    m,
    pairs: new Map(),
    vehicles: new Map(),
    ballBodies: new Map(),
  };
  function detect(p, ground = false) {
    body = { handle: 100, collider: () => ball };
    ball = { handle: 101, parent: () => body };
    p.body = body;
    floor = ground;
    if (p.fromHub) m.ref.returns.add(p);
    physics.ballBodies.set(100, p);
    m.ticks++;
    sampleContacts(physics, false, 0, 1);
    m.ref.returns.delete(p);
  }
  const outlet = () => ({ fromHub: true, z: 0.37, r: 0.075 });
  for (let i = 0; i < 4; i++) detect(outlet(), true);
  detect(outlet());
  detect(outlet());
  assert.equal(m.penalties.length, 0);
  detect(outlet());
  detect(outlet());
  assert.equal(m.penalties.length, 1);
  assert.equal(m.penalties[0].rule, "G408");
  run(61);
  detect(outlet());
  detect(outlet());
  detect(outlet());
  assert.equal(m.penalties[1].card, "Yellow");
  const fire = () => {
    const f = {
      b,
      manual: true,
      type: "fuel",
      origin: [1.12, 0, 0.4],
      velocity: [6, 0, 1],
      age: 0.2,
    };
    judgeRelease(m, f);
    detect(f);
  };
  fire();
  fire();
  fire();
  b.hood = true;
  fire();
  fire();
  assert.equal(m.penalties.length, 2);
  fire();
  fire();
  assert.deepEqual(
    m.penalties.map((f) => f.rule),
    ["G408", "G408", "G404"],
  );
  m.dispose();
}
{
  const node = popup();
  const hud = refereeDisplay(node);
  for (const key of Object.keys(games)) {
    const { m, b, v, touch, run } = setup(key);
    hud(m, 0);
    assert.equal(node.innerHTML, "");
    m.demo = b;
    run(300, [touch]);
    assert.equal(m.penalties.length, 0);
    m.demo = null;
    m.penalties.push(
      {
        id: 1,
        rule: "TEST",
        reason: "Pin",
        i: 0,
        team: 0,
        credit: 1,
        points: 5,
        time: 3.1,
      },
      {
        id: 2,
        rule: "TEST",
        reason: "Zone",
        i: 4,
        team: 1,
        credit: 0,
        points: 15,
        time: 3.1,
        major: true,
      },
    );
    hud(m, 100);
    assert.match(node.innerHTML, /Pin/);
    assert.match(node.innerHTML, /Blue \+5/);
    hud(m, 1600);
    assert.match(node.innerHTML, /Zone/);
    assert.match(node.innerHTML, /Red \+15/);
    hud(m, 5200);
    assert.equal(node.innerHTML, "");
    assert.doesNotMatch(calls(m), /<button|<select|Overturn|Restore|data-call/);
    assert.match(calls(m), /2 calls/);
    m.dispose();
  }
  for (const file of ["index.html", "officials-ui.mjs", "app.mjs"]) {
    assert.doesNotMatch(
      fs.readFileSync(new URL(file, import.meta.url), "utf8"),
      /data-call|data-review|#offender|[Mm]anual foul/,
    );
  }
}
console.log(
  "Checked all five hold warnings, 1.5 s clear, rotated hitbox, driver priority, blockades, tower credit, auto, launch, ejection, expansion, queue and read-only call history.",
);
