// Match animation only. Preserve the driver and field state machines. The
// detailed contact models stay available in full physics and CAD review.
import { syncPayload, transfer } from "./drive.mjs";
import { travel } from "./bio-pick.mjs";
import { wrap } from "./math.mjs";

const { abs, cos, sin, atan2, hypot, PI, max, min } = Math;
const dt = 1 / 60;
const mix = (a, b, t) => a + (b - a) * t;

export function animateTurret(m, b, disabled, park = 0) {
  const r = b.r4, head = r?.h, carrier = r?.pickup ?? b.r2;
  const seeds = carrier.seeds;
  if (disabled) return;
  const pivot = r ? -0.194 : -0.184;
  const x = b.x + pivot * cos(b.a), y = b.y + pivot * sin(b.a);
  const target = r ? r.target : b.goal;
  const prime = !!(r ? r.prime && !r.park : target);
  const trigger = r ? r.trigger : b.r2Fire || b.r2Moving;
  const reverse = r ? r.reverse : b.r2Reverse;
  const range = target ? hypot(target.x - x, target.y - y) : 0;
  const time = max(0.24, range / 6.2);
  const dx = target ? target.x - x - b.vx * time : 0;
  const dy = target ? target.y - y - b.vy * time : 0;
  const manual = !r && b.r2Manual;
  const aim = b.fixed ? 0 : manual ? b.r2Heading :
    prime ? wrap(atan2(-dy, -dx) - b.a) : park;
  const yaw = b.turretYaw = travel(b.turretYaw, aim, dt * 4.7);
  b.shuttleYaw = travel(b.shuttleYaw, seeds.length ? yaw : 0, dt * 5);
  b.rpm = b.flyRPM = travel(b.rpm, prime ? 2300 : 0, dt * 6900);
  const spin = b.rpm * PI / 30;
  b.flyAngle = (b.flyAngle || 0) + dt * spin;
  const run = reverse ? -1 : b.collecting || seeds.length ? 1 : 0;
  b.rollerAngle = carrier.rollerAngle = (carrier.rollerAngle || 0) + run * dt * 70;
  b.indexAngle = carrier.indexAngle = (carrier.indexAngle || 0) + run * dt * 45;
  b.shuttleAngle = b.shuttleAngleA = b.shuttleAngleB = b.indexAngle;
  if (head) {
    head.clock += dt;
    head.head.q = yaw;
    head.grip.q = b.shuttleYaw;
    for (const motor of head.s.motors) motor.angle = b.flyAngle;
    for (const feeder of head.s.M) feeder.angle = b.indexAngle;
  }
  for (const [i, p] of seeds.entries()) {
    const back = reverse && i === seeds.length - 1;
    const stop = back ? 0.71 : i ? 0.159 : pivot;
    p.x = travel(p.x, stop, dt * 1.38);
    p.y = travel(p.y, 0, dt * 0.65);
    p.z = p.x > 0.3 ? mix(0.258, 0.074, min(1, (p.x - 0.3) / 0.34)) :
      mix(0.258, 0.43, max(0, -p.x / -pivot));
    p.yaw = p.x < 0 ? yaw : 0;
    p.theta = (p.theta || 0) + (p.x === stop ? 0 : run * dt * 15);
  }
  const ready = seeds[0]?.x === pivot;
  const linedUp = abs(aim - yaw) < 0.045 && b.rpm === 2300;
  const inRange = range >= 1.1 && range < 4.5 &&
    ((x - target.x) * cos(target.normal) + (y - target.y) * sin(target.normal))
      > range * 0.65;
  carrier.phase = !ready ? "Index" : !inRange ? "Approach Silo" :
    linedUp ? "Ready" : "Aim";
  carrier.state = ready ? "aim" : "load";
  if (reverse && seeds.at(-1)?.x === 0.71) {
    seeds.pop();
    const c = cos(b.a), s = sin(b.a);
    m.drop(b.x + 0.71*c, b.y + 0.71*s, 0.074, b.vx + c, b.vy + s, 0, b.team);
    b.batch = false;
    b.wait = 0.25;
  } else if (ready && trigger && !reverse && b.cool <= 0 && linedUp && inRange) {
    const id = seeds.shift().fieldId;
    const bearing = b.a + yaw + PI;
    // Preset plus drive lead. The field still judges the actual path through
    // the aperture and returns misses. A manual yaw error is not corrected.
    const speed = hypot(dx, dy) / time * (1 + 0.18 * time);
    const z = 0.43;
    const vx = b.vx + speed * cos(bearing), vy = b.vy + speed * sin(bearing);
    const vz = (target.z - z) * (1 / time + 0.2) + 5.05 * time;
    const shot = { id, time: m.t, exitSpeed: hypot(b.vx, b.vy), animated: true };
    r?.shots.push(shot);
    const flight = {
      b, g: target, id, type: "seed", kind: "silo", x, y, z, vx, vy, vz,
      origin: { x, y, z }, velocity: [vx, vy, vz], bearing,
      rotation: bearing - PI, r: 0.07366, trail: [], age: 0, shot,
    };
    m.flights.push(flight);
    transfer(b, flight, false);
    b.tries++;
    b.cool = 0.36;
    if (!r) b.r2Fired++;
    m.log(b, "Silo release");
    if (!seeds.length) {
      b.cycles++;
      b.batch = false;
    }
  }
  b.load = seeds.length;
  if (r) r.seeds = seeds.slice();
  syncPayload(b);
}
