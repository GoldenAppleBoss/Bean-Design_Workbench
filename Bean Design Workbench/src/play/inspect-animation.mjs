// Unloaded CAD motion. Construct only a display robot, without a Match,
// Rapier world, contact model, field, autonomous plan or scoring controller.
import { instance } from "./registry.mjs";
import { setup } from "./flow.mjs";
import { batteryReview } from "./bio-service.mjs";
import { rebuiltReview } from "./review-rebuilt.mjs";
import { studyReview } from "./review-studies.mjs";

export function displayRobot(model) {
  const m = instance(model);
  const b = {
    m, i: 0, team: 0, s: 1, x: 0, y: 0, a: 0, vx: 0, vy: 0, omega: 0,
    load: 0, cargo: [], type: m.type, mode: m.type, lift: 0, engaged: 0,
    seedCenters: [], seedSides: [], seedYaws: [], mouth: 0, leg: 0, gradeZ: 0,
  };
  setup(b);
  return b;
}

const note = "Motion and timing are illustrative. No load or contact calculation.";
const span = (t, a, z) => {
  const u = Math.max(0, Math.min(1, (t - a) / (z - a)));
  return u * u * (3 - 2 * u);
};
const inch = 0.0254;

// Fold, raise, close and hoist use the same end positions as climbing.mjs
// and Lowline's climb.js. Pose interpolation never tests grip or load.
function climbPose(b, mode, t) {
  const summit = b.m.id === "summit";
  const height = summit ? (mode === "medium" ? 38 : 47) : b.m.climb === 1 ? 12 : 36;
  const lift = span(t, 2.6, 4.6);
  return {
    reach: inch * (summit ? 47.92 : 40.5) * span(t, 0.65, 2),
    up: inch * height * lift,
    close: span(t, 2, 2.6),
    jaw: inch * 0.32 * (span(t, 0.65, 1.1) - span(t, 2, 2.6)),
    unfold: span(t, 1.1, 1.85),
    lift,
  };
}

// Each sample uses absolute time, so stepping backward, looping and seeking
// have the same result as playing forward from the first frame.
export function motions(b, defaults, move, apply) {
  const { id, game } = b.m;
  const runs = [];
  function clip(key, title, steps, pose) {
    const length = steps.reduce((n, pair) => n + pair[1], 0);
    runs.push({
      id: key,
      title,
      animation: true,
      steps: steps.map(([title, duration]) => ({ title, duration, note })),
      sample(t) {
        move({ ...defaults, ...pose(t) });
        return [];
      },
      readout(t) {
        return [["Mode", "Animation"], ["Travel", Math.round(100 * t / length) + "%"]];
      },
    });
  }
  const collect = (key, title, turns = 2) =>
    clip(key, title, [["Deploy", 0.8], ["Run intake", 1.5], ["Retract", 0.9]], (t) => ({
      intake: 100 * (span(t, 0, 0.8) - span(t, 2.3, 3.2)),
      drive: 360 * turns * span(t, 0.65, 2.45),
    }));
  if (game === "crystal") {
    // Crystal's existing authored trajectories include the ring, cone and
    // climb poses and don't integrate contacts. Preserve them in this mode.
    for (const seq of studyReview(b).runs) runs.push({
      ...seq, animation: true,
      sample(t) {
        const pieces = seq.sample(t);
        apply();
        return pieces;
      },
      readout: (t) => [["Mode", "Animation"], ["Time", t.toFixed(2) + " s"]],
    });
  } else if (id === "dumper") {
    // The F3 asset stores sampled CAD, net and fuel trajectories. Use
    // only frame lookups, with the original 60 Hz clock and phase boundaries.
    if (b.hopperReplay?.cycles) {
      const tracks = rebuiltReview(b).runs;
      const recorded = (key, title, source, count, start = 0, end) => {
        const track = tracks.find(r => r.id === source);
        const skip = track.steps.slice(0, start).reduce((t, s) => t + s.duration, 0);
        runs.push({
          id: key, title, animation: true,
          steps: track.steps.slice(start, end).map(s => ({
            ...s, note: "Recorded robot and fuel positions. No live contact calculations.",
          })),
          sample(t) {
            const pieces = track.sample(skip + t, { count });
            apply();
            return pieces;
          },
          readout(t) {
            return [["Mode", "Recording"], ["Time", t.toFixed(2) + " s"]];
          },
        });
      };
      recorded("pickup", "Ground pickup", "fuel", 3);
      recorded("burst", "Four-wide burst", "fuel", 4, 2);
      recorded("full", "Preloaded discharge", "hopper");
      recorded("pass", "Pass", "ferry", 3);
      recorded("close", "Close shot", "fuel", 1, 2);
      recorded("drop", "Hopper handoff", "fuel", 2, 1, 4);
      recorded("load", "Fill and settle", "fuel", 4, 0, 3);
    } else collect("pickup", "Ground pickup");
    for (const [key, title] of [["deploy", "Deployment"], ["return", "Fold and compress"]])
      clip(key, title, [[title, 1.5]], t => ({
        intake: 100 * (key === "deploy" ? span(t, 0, 1.5) : 1 - span(t, 0, 1.5)),
      }));
  } else if (game === "beforecore") {
    collect("pair", "Intake and transfer");
    collect("fold", "Slapdown travel", 0);
    if (id === "biobean") {
      for (const [key, title, pitch] of [["seed", "Silo pitch", 100], ["door", "Door feed", 0]])
        clip(key, title, [["Set launcher", 0.8], ["Feed", 1.2], ["Return", 0.8]], t => ({
          pitch: pitch * (span(t, 0, 0.8) - span(t, 2, 2.8)),
          drive: (pitch ? 720 : -720) * span(t, 0.8, 2),
        }));
      if (b.bioService) {
        const track = batteryReview(b, () => move({ ...defaults, intake: 0 }));
        runs.push({ ...track, animation: true, sample(t) {
          track.sample(t);
          apply();
          return [];
        } });
      }
    } else {
      for (const [key, title, turns] of [
        ["single", "Single feed", 1], ["series", "Repeated feed", 4], ["hold", "Index to hold", 0.5],
      ]) collect(key, title, turns);
      if ("turret" in defaults)
        clip("motion", "Turret sweep", [["Aim", 1.5], ["Follow through", 1.5]], t => ({
          turret: 90 * (span(t, 0, 1.5) - span(t, 1.5, 3)),
          shuttle: 45 * span(t, 0, 3), drive: 720 * span(t, 0, 3),
        }));
      if ("hood" in defaults && id !== "bioturret-fixed")
        clip("hood", "Hood motion", [["Adjust", 1], ["Return", 1]], t => ({
          hoodTrim: 4 * Math.PI / 180 * (span(t, 0, 1) - span(t, 1, 2)),
        }));
    }
    clip("climb", "Barn supports", [["Stow intake", 0.7], ["Lower supports", 1.2], ["Run tread", 2]], t => ({
      intake: 100 * (1 - span(t, 0, 0.7)),
      leg: 100 * span(t, 0.7, 1.9), tread: 887.5 * span(t, 1.9, 3.9),
    }));
  } else {
    collect(id === "summit" ? "feed" : "shot", "Pickup and feed");
    const levels = id === "summit" ? ["high", "medium"] :
      ["climb", "secure", "h2"].includes(id) ? ["lift"] : [];
    for (const level of levels)
      clip(level, level === "lift" ? "Climber travel" : level === "high" ? "High climb" : "Medium climb",
        [["Deploy", 0.65], ["Raise carriage", 1.35], ["Close", 0.6], ["Lift", 2]], t => ({
          intake: 100 * span(t, 0, 0.65), hang: climbPose(b, level, t),
        }));
  }
  return runs;
}
