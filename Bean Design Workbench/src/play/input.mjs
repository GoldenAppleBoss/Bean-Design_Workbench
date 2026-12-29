// Standard Gamepad API layout, Xbox button indices. Return one frame of actions.
export function inputs(game, keys, pad, heading = 0) {
  let rf = game === "reef",
    cc = game === "crystal",
    hh = game === "heist";
  const held = (...codes) => codes.some((k) => keys.has(k)),
    button = (i) =>
      !!(pad?.buttons[i]?.pressed || pad?.buttons[i]?.value > 0.18);
  // Radial centre suppression ignores controller noise in any direction.
  // Blend smoothly into precision travel without delaying a stick reversal.
  const ax = pad?.axes?.[0] || 0,
    ay = pad?.axes?.[1] || 0,
    r = Math.hypot(ax, ay);
  const curve = (v, turn = false) => {
    if (v <= 0.1) return 0;
    const blend = Math.min(1, (v - 0.1) / 0.024);
    const t = Math.min(1, (v - 0.08) / 0.92);
    const linear = turn ? 0.94 : 0.89;
    return (
      blend * blend * (3 - 2 * blend) * t * (linear + (1 - linear) * t * t)
    );
  };
  const mag = r > 0 ? curve(r) / r : 0,
    rx = pad?.axes?.[2] || 0;
  let u = ax * mag + held("KeyD") - held("KeyA"),
    v = -ay * mag + held("KeyW", "ArrowUp") - held("KeyS", "ArrowDown");
  return {
    x: u * Math.cos(heading) - v * Math.sin(heading),
    y: v * Math.cos(heading) + u * Math.sin(heading),
    turn:
      0.83 *
      (-Math.sign(rx) * curve(Math.abs(rx), true) +
        held("KeyJ", "ArrowLeft") -
        held("KeyL", "ArrowRight")),
    intake: button(6) || held("ShiftLeft", "ShiftRight", "KeyF"),
    score: button(7) || held("Space", rf ? "KeyK" : "KeyH"),
    climb:
      button(rf || cc ? 10 : 3) ||
      held(rf ? "KeyC" : "KeyG") ||
      (cc && (button(15) || held("KeyT") || button(14) || held("KeyV"))),
    summit: cc && (button(14) || held("KeyV")),
    traverse: cc && (button(15) || held("KeyT") || button(14) || held("KeyV")),
    eject: !rf && (button(4) || held("KeyQ")),
    special: rf ? button(13) || held("KeyZ") : button(5) || held("KeyX"),
    fold: rf ? button(15) || held("KeyX") : !cc && (button(2) || held("KeyE")),
    hood: !rf && !cc && (button(1) || held("KeyZ")),
    set: cc
      ? button(1) || held("KeyU")
        ? 1
        : button(2) || held("KeyI")
          ? 2
          : button(3) || held("KeyO")
            ? 3
            : button(0) || held("KeyP")
              ? 4
              : 0
      : rf
        ? [0, 1, 2, 3].findIndex(
            (i) => button(i) || held("Digit" + (i + 1), "Key" + "UIOP"[i]),
          ) + 1
        : 0,
    pole: rf
      ? button(4) || held("KeyQ")
        ? -1
        : button(5) || held("KeyE")
          ? 1
          : 0
      : 0,
    choice: 0,
    ...(game === "beforecore"
      ? {
          r2Yaw:
            Number(button(14) || held("BracketLeft")) -
            Number(button(15) || held("BracketRight")),
        }
      : {}),
    flip: button(11),
    next: !rf && held("KeyC"),
    low: !rf && !cc && (button(10) || held("KeyT")),
    pause: button(8) || held("Escape") || (!rf && !cc && held("KeyP")),
    reset: button(9) || held("KeyR"),
    stats: held("Period"),
    report: held("KeyB"),
    full: button(12) || held("KeyY"),
    gear: !rf ? [1, 2, 3].find((n) => held("Digit" + n)) : 0,
  };
}
export const help = (g) => [
  ["Drive", "Left stick", "WASD · ↑ ↓"],
  ["Turn", "Right stick", "J L · ← →"],
  ["Intake", "LT", "Shift · F"],
  [
    g === "rebuilt"
      ? "Shoot · ferry outside zone"
      : g === "reef"
        ? "Place · hold and release for net"
        : "Score + vision",
    "RT",
    g === "reef" ? "Space · K" : "Space · H",
  ],
  ...(g === "crystal"
    ? [
        ["L1 / L2", "B / X", "U / I"],
        ["Top cone / center placement", "Y / A", "O / P"],
        ["Classifier", "RB", "X"],
        ["Reverse intake", "LB", "Q"],
        ["Low climb", "Hold LS", "G"],
        ["Onyx · Low to High", "Hold D-pad →", "T"],
        ["Onyx · Full traversal", "Hold D-pad ←", "V"],
        ["Flip view", "RS press", "—"],
        ["Next view", "—", "C"],
        ["Drive speed", "—", "1 / 2 / 3"],
      ]
    : g === "reef"
      ? [
          ["Climb", "LS press", "C"],
          ["L1 / L2 / L3 / L4", "A / B / X / Y", "1 / 2 / 3 / 4"],
          ["Align left / right", "LB / RB", "Q / E"],
          ["Reef algae low / high", "B / X + LT", "2 / 3 + F"],
          ["Coral / algae", "D-pad ↓", "Z"],
          ["Floor pass / station catch", "D-pad →", "X"],
          ["Flip view", "RS press", "—"],
        ]
      : [
          ["Climb", "Y", "G"],
          ["Outtake", "LB", "Q"],
          [g === "heist" ? "Gadgeteer mode" : "Special · sprint", "RB", "X"],
          ["Fold intake", "X", "E"],
          ["Hood · manual aim", "B", "Z"],
          ["Flip view", "RS press", "—"],
          ["Crouch", "LS press", "T"],
          ["Next view", "—", "C"],
          ["Drive speed", "—", "1 / 2 / 3"],
          ...(g === "heist" ? [["Lock + set range", "Hold RT", "Space"]] : []),
        ]),
  ["Pause", "Back", g === "reef" ? "Esc" : "Esc · P"],
  ["Restart", "Start", "R"],
  ["Full screen", "D-pad ↑", "Y"],
  ["Stats / report", "—", ". / B"],
];
