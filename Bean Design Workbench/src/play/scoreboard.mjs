export const clock = (s) =>
  Math.floor(Math.ceil(s) / 60) +
  ":" +
  String(Math.ceil(s) % 60).padStart(2, "0");

// The field clock pauses for the disabled interval. The open-hub
// transition and alliance shifts start on the running teleop clock.
export function scoreboard(m, running) {
  const { t, left, g } = m;
  let time = clock(t < g.auto && t > 0 ? g.auto - t : left),
    phase = m.phase;
  if (m.done) return { time: clock(0), phase: "Final" };
  if (!t && !running) return { time, phase: "Ready" };
  if (!running) return { time, phase: "Paused" };
  if (m.assessing)
    return { time: clock(0), phase: "Assessing · " + clock(m.remainingDelay) };
  if (m.disabled)
    return {
      time: clock(left),
      phase: "Disabled · " + clock(m.remainingDelay),
    };
  if (t < g.auto) return { time: clock(g.auto - t), phase: "Auto" };
  if (m.key === "rebuilt" && left > g.end) {
    if (t < 30) phase = "Transition · " + clock(30 - t);
    else phase += " · " + clock(25 - ((t - 30) % 25));
  }
  return { time, phase };
}
