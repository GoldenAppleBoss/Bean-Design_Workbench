// Mechanism inspection skips the drive between stations. All transfers use
// Match.takePiece/fire, the live cargo controller and the ordinary physics step.
import { syncPayload } from "./drive.mjs";
const { sin, cos, PI } = Math;
function station(b, { x, y, a }) {
  Object.assign(b, {
    x,
    y,
    a,
    vx: 0,
    vy: 0,
    omega: 0,
    requestYaw: 0,
    requestX: 0,
    requestY: 0,
    tickX: x,
    tickY: y,
    tickAngle: a,
    midX: x,
    midY: y,
    midA: a,
  });
  b.panelCount = -1;
  b.body.setTranslation({ x, y, z: 0.134 }, true);
  b.body.setRotation({ x: 0, y: 0, z: sin(a / 2), w: cos(a / 2) }, true);
  b.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
  b.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
}
export function startCycle(m, i) {
  const b = m.bots[i];
  if (m.t || !b.chop) return;
  m.previewClimb(i);
  const target = m.goals.find((p) => p.y > 0 && Math.abs(p.x - 0.605) < 0.01);
  const floor = { x: target.x, y: -0.62, a: 0 };
  station(b, floor);
  b.mode = b.type = "bubble";
  b.action = "Lower intake";
  b.live = true;
  syncPayload(b);
  const piece = m.drop(b.x + 0.676, b.y, "bubble", b.team, 0, 0, 0.103);
  m.cycle = { target, piece, stage: "intake", entered: 0 };
}
export function stepCycle(m) {
  const b = m.demo,
    c = m.cycle,
    p = c.target,
    t = m.ticks - c.entered;
  const next = (stage) => {
    c.stage = stage;
    c.entered = m.ticks;
  };
  b.cool -= 1 / 60;
  b.take -= 1 / 60;
  b.intaking = false;
  switch (c.stage) {
    case "intake":
      b.action = b.load ? "Lift through serializer" : "Lower intake";
      if (!b.load) {
        b.intaking = true;
        m.takePiece(b, c.piece);
      } else if (b.cargo[0]?.blend === 1) next("aim");
      break;
    case "aim":
      b.goal = p;
      b.action = "Turn turret and spin up";
      if (t > 40) m.fire(b, p, true);
      if (b.feeding) next("fire");
      break;
    case "fire":
      b.action = b.feeding ? "Feed through hood" : "Bubble in flight";
      if (!b.feeding && t > 56 && (!m.flights.length || t >= 94)) {
        b.mode = b.type = "panel";
        const source = m.stock(b, "panel");
        station(b, { x: source.x, y: source.y + 0.76, a: -PI / 2 });
        next("receive");
      }
      break;
    case "receive":
      b.action = b.load ? "Retract wrist" : "Collect station panel";
      if (!b.load) {
        b.intaking = true;
        m.takePiece(b, m.stock(b, "panel"));
      } else if (!b.pickup) {
        station(b, { ...m.approach(b, p), a: p.a });
        next("deliver");
      }
      break;
    case "deliver":
      b.action = b.returning
        ? "Retract carriage"
        : b.placing
          ? "Insert into mailbox"
          : "Align panel";
      if (!b.placing && b.load) {
        const goal = m.approach(b, p);
        b.requestX = 3 * (goal.x - b.x);
        b.requestY = 3 * (goal.y - b.y);
        b.requestYaw = p.a - b.a;
        if (t > 15) m.fire(b, p, true);
      } else b.requestX = b.requestY = b.requestYaw = 0;
      if (!b.load && !b.placing && !b.returning && !m.flights.length) {
        b.action = "Align to climb";
        station(b, b.dock);
        next("climb");
      }
      break;
    case "climb":
      m.climb(b);
      break;
  }
  m.physics.tick(false);
  m.done = b.lift === 1 || m.t > 14.5;
  if (m.done && !b.end) b.action = "Cycle stopped · " + c.stage;
}
