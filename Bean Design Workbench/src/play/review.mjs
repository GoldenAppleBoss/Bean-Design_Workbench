import { r4Review, manualR4 } from "./r4review.mjs";
import { clamp } from "./math.mjs";
import { isR2, turretReview } from "./bioturret-review.mjs";
import { simulation } from "./simulation.mjs";
import {
  workspace,
  timeline,
  prefs,
  remember,
  frameButtons,
} from "./workspace.mjs";
import { physicsHost } from "./physics-host.mjs";
import { studyReview, manualStudy } from "./review-studies.mjs";
import { reefProof } from "./reef-detail.mjs";
import { fuelProof } from "./fuel-detail.mjs";
import { otherProof } from "./other-detail.mjs";
import { f3 } from "./dumper-f3.mjs";
const evidence = {
  "bioturret-r4": [
    null,
    "BioTurret R4F. The motion review uses the same match controller as Playground. Foam contact, launch and flight remain estimates.",
  ],
  op26: [
    null,
    "The turret, feeder and hood are reconstructed from OP’s drawing package.",
  ],
  ...reefProof,
  ...fuelProof,
  ...otherProof,
  dumper: [
    null,
    "Dumper F3 uses two powered kickers on a folding pickup, overlapping clear side walls and a 13-wheel tower primer. Fuel grip and net deflection are estimates.",
  ],
};
import * as T from "three";
import { reefManual, reefReview, reefHeld } from "./review-reef.mjs";
import { rebuiltManual, rebuiltReview } from "./review-rebuilt.mjs";
import { chopManual, chopReview } from "./review-chop.mjs";
import { itemShape, itemColor } from "./models.mjs";
import { shapeFuel, foamSurface } from "./dumper-foam.mjs";
import { interviews } from "./interviews.mjs";
import { referenceStrip } from "./comparisons.mjs";

const rad = Math.PI / 180;
// F3 recordings contain a sample every 16 DEM steps. Keep the scrubber
// on integer frames even at 0.1× while the playback clock runs continuously.
export const reviewHz = 60;
export const lastFrame = (length) => Math.ceil(length * reviewHz - 1e-7);
export const frameAt = (t, length) =>
  t >= length - 1e-9
    ? lastFrame(length)
    : clamp(Math.round(t * reviewHz), 0, lastFrame(length));
export const frameTime = (n, length) =>
  clamp(Math.round(n) / reviewHz, 0, length);
export function profile(b) {
  if (b.m.upload || b.m.id === "op25") return null;
  if (b.m.id === "bioturret-r4") return r4Review(b);
  if (isR2(b)) return turretReview(b);
  return b.chop
    ? chopReview(b)
    : b.m.game === "reef"
      ? reefReview(b)
      : b.m.game === "rebuilt"
        ? rebuiltReview(b)
        : studyReview(b);
}
export function manualPose(b, p, spin = {}) {
  if (b.m.id === "bioturret-r4") return manualR4(b, p, spin);
  const d = p.drive * rad,
    f = p.intake / 100;
  if (isR2(b)) {
    const fixed = b.m.id === "bioturret-fixed",
      meter = d + (spin.meter || 0);
    Object.assign(b, {
      fixed,
      hang: null,
      mouth: f,
      leg: (p.leg || 0) / 100,
      trackTravel: (p.tread || 0) / 1000,
      turretYaw: fixed ? 0 : p.turret * rad,
      shuttleYaw: fixed ? 0 : p.shuttle * rad,
      rollerAngle: d + (spin.roller || 0),
      indexAngle: d + (spin.index || 0),
      flyAngle: d + (spin.rotor || 0),
      shuttleAngle: meter,
      shuttleAngleA: meter,
      shuttleAngleB: meter,
      hoodTrim: 0,
      followerAngle: d,
    });
    return [];
  }
  let pieces = [];
  if (b.chop) pieces = chopManual(b, p);
  else {
    Object.assign(b, {
      hang: null,
      deploy: f,
      mouth: f,
      roller: d,
      rotor: d,
      belt: d,
      rollerAngle: d,
      elevator: 0.49 + (p.elevator || 0) * 0.0254,
      wristAngle: -(p.arm || 0) * rad,
      turretYaw: (p.turret || 0) * rad,
      hoodAngle: ((b.remy ? 74 : 90) - (p.hood || 55)) * rad,
    });
    if (b.m.game === "reef") reefManual(b, p);
    else if (b.m.game === "rebuilt") rebuiltManual(b, f);
    if (b.m.id === "dumper")
      b.hoodAngle = clamp((60 - (p.hood ?? 60)) * rad, 0, f3.pass);
  }
  for (const k of ["roller", "belt", "rotor"]) b[k] += spin[k] || 0;
  if (b.m.id === "dumper") {
    b.contactAngles = null;
    b.hopper.net = null;
    b.hopper.pid = null;
    b.hopper.crown = f3.rim;
    b.rearBelt = (b.belt * f3.bank2) / f3.bank1;
    b.primer = (b.belt * f3.primer) / f3.bank1;
    b.pods = Array.from({ length: 4 }, () => ({
      angle: (p.steer ?? 0) * rad,
      roll: (p.wheel ?? 0) * rad,
    }));
  }
  if (b.chop) {
    b.upfeed += spin.belt || 0;
    b.panelRoll += spin.wrist || 0;
  }
  manualStudy(b, p);
  if (b.m.game === "beforecore") {
    b.meterAngle = 0.57 * d + (spin.meter || 0);
    b.indexAngle = 0.57 * d + (spin.index || 0);
  }
  if (b.hopper?.dye)
    Object.assign(b.hopper.dye, { angle: -b.belt * 0.29, wheels: b.belt * 11 });
  if (b.ma) {
    b.ma.tunnel += spin.belt || 0;
    b.ma.algae += spin.rotor || 0;
  }
  return pieces;
}
export function applyPose(root, b) {
  root.position.set(b.hang?.forward || 0, b.hang?.side || 0, b.hang?.up || 0);
  root.rotation.set(
    b.hang?.roll || 0,
    b.hang?.pitch || 0,
    b.hang?.yaw || 0,
    "ZYX",
  );
  if (b.m.game === "beforecore" && root.userData.ramp)
    root.userData.ramp.visible = !!b.hang?.barn;
  root.tick(b);
  root.userData.mounted?.(b.mouth || 0, b.rollerAngle || 0, b.indexAngle || 0);
  root.updateMatrixWorld(true);
}
export function stageParts(parts) {
  // Short tracer marks follow the two opposed runs in the parent link's
  // coordinates. They never enter CAD mass, picking or measurement.
  const marks = [],
    geo = new T.BoxGeometry(0.008, 0.009, 0.012),
    material = new T.MeshBasicMaterial({ color: 0xf5b53d });
  for (const p of parts) {
    if (p.r.beltPath) {
      // Follow the master profile, including the return and the reverse bend.
      const pts = p.r.beltPath.map(([x, z]) =>
        new T.Vector3(x * 0.001, 0, z * 0.001).add(
          new T.Vector3(...p.r.center),
        ),
      );
      pts.push(pts[0]);
      const ds = [0];
      for (let i = 1; i < pts.length; i++)
        ds.push(ds[i - 1] + pts[i].distanceTo(pts[i - 1]));
      const len = ds.at(-1),
        n = Math.ceil(len / 0.078),
        main = p.r.studyId === "Double_sided_5M";
      for (let k = 0; k < n; k++) {
        const marker = new T.Mesh(geo, material);
        // Keep crawler traces on the back of the belt. A full-width block
        // would stick out through the side clearance or the cover at a bend.
        if (p.r.barnTrace)
          marker.scale.set(0.05, (p.r.size[1] - 0.001) / 0.009, 0.3);
        else marker.scale.set(0.39, p.r.size[1] / 0.009 + 0.2, 0.45);
        marker.raycast = () => {};
        marker.visible = false;
        p.body.add(marker);
        marks.push((b, on) => {
          marker.visible = on && p.mat.opacity > 0.3;
          if (!marker.visible) return;
          const shift = p.r.bioDrive
            ? (b[p.r.bioDrive] || 0) * p.r.advance
            : (p.r.beltTravel?.(b) ??
              ((main ? b.rotor * 40 : b.belt * 20) * 0.005) / (Math.PI * 2));
          const d = (((shift + (k * len) / n) % len) + len) % len;
          let j = 1;
          while (j < ds.length - 1 && ds[j] < d) j++;
          const a = pts[j - 1],
            z = pts[j];
          marker.position.lerpVectors(
            a,
            z,
            (d - ds[j - 1]) / Math.max(0.000001, ds[j] - ds[j - 1]),
          );
          marker.rotation.y = Math.atan2(z.x - a.x, z.z - a.z);
        });
      }
      continue;
    }
    if (!p.r.trace) continue;
    const { angle, size, trace } = p.r;
    const dir = new T.Vector3(0, 0, 1).applyEuler(new T.Euler(...angle, "ZYX"));
    const n = Math.max(1, Math.round(size[2] / 0.09));
    const drive = /Intake|pickup|collector|slapdown|floating|rack/i.test(
      p.series,
    )
      ? "roller"
      : /hood|shooter|drum|launch|gripper/i.test(p.series)
        ? "rotor"
        : /elevator|carriage|mast|lift/i.test(p.series) ||
            p.series.includes("Tower")
          ? "lift"
          : "belt";
    for (let i = 0; i < n; i++) {
      const o = new T.Mesh(geo, material);
      o.rotation.set(...angle, "ZYX");
      o.raycast = () => {};
      p.body.add(o);
      marks.push((b, on) => {
        o.visible = on && p.mat.opacity > 0.3;
        if (!o.visible) return;
        const delta =
          drive === "lift"
            ? (b.ma?.travel ?? b.elevator ?? 0)
            : (b[drive] || 0) * trace.r;
        const t = ((delta * trace.belt) / size[2] + i / n) % 1;
        o.position
          .copy(p.center)
          .addScaledVector(dir, (((t + 1) % 1) - 0.5) * size[2]);
      });
    }
  }
  return (b, on) => {
    for (const fn of marks) fn(b, on);
  };
}
export function playerPieces(scene, contactFuel = false) {
  const pool = new Map();
  return (list) => {
    for (const objects of pool.values())
      for (const o of objects) o.visible = false;
    for (const p of list) {
      if (!pool.has(p.type)) pool.set(p.type, []);
      const objects = pool.get(p.type);
      let mesh = objects.find((o) => !o.visible);
      if (!mesh) {
        const fixture = p.type === "plate";
        const geom = fixture
          ? new T.BoxGeometry()
          : contactFuel && p.type === "fuel"
            ? foamSurface()
            : itemShape(p.type, 1);
        const color = fixture
          ? 0x748a9e
          : geom.attributes.color
            ? 0xffffff
            : itemColor(p.type, 1);
        const mat = new T.MeshStandardMaterial({
          color,
          vertexColors: !!geom.attributes.color,
          side: T.DoubleSide,
          roughness: 0.68,
          transparent: fixture,
          opacity: fixture ? 0.6 : 1,
        });
        mesh = new T.Mesh(geom, mat);
        mesh.name = "Review " + p.type;
        objects.push(mesh);
        scene.add(mesh);
      }
      mesh.position.set(...p.pos);
      if (p.type === "fuel") shapeFuel(mesh.geometry, p.patches);
      mesh.rotation.set(...(p.rotation || [0, 0, 0]), p.rotationOrder || "ZYX");
      mesh.scale.set(...(p.scale || [1, 1, 1]));
      mesh.visible = true;
    }
  };
}

export function prepare(run, options) {
  let length = 0;
  const phases = (run.stepsFor?.(options) ?? run.steps).map((s) => {
    const start = length;
    length += s.duration;
    return { ...s, start, end: length };
  });
  // Find a stable point of capture, respecting the actual run's piece path.
  let capture = null,
    release = null;
  if (!run.animation && !["climb", "check", "battery"].includes(run.id)) {
    for (let j = 0; j < 160; j++) {
      const t = (length * j) / 160;
      const held = run.sample(t, options).some((p) => p.held);
      if (held && capture == null) capture = t;
      if (!held && capture != null) {
        release = t;
        break;
      }
    }
    // Choose the settled pose after every piece has arrived. Early contact
    // with the first ball or a station roller isn't the end of a transfer.
    const stop = phases.find((s) => /^(Hold|Retain) /.test(s.title));
    if (stop && run.sample(stop.end - 0.02, options).some((p) => p.held))
      capture = stop.end - 0.02;
    else if (capture != null)
      capture += Math.min(0.12, ((release ?? length) - capture) / 3);
  }
  return { run, phases, length, capture, release };
}

export function installReview({
  b,
  root,
  parts,
  scene,
  profile: data,
  draw,
  fit,
  manual,
  pose,
  esc,
  paint,
  params,
  stage,
}) {
  const host = document.querySelector("#review"),
    panel = document.querySelector("#panel");
  const id = b.m.id,
    reef = b.m.game === "reef",
    rebuilt = b.m.game === "rebuilt",
    ref = interviews[id];
  const drawPieces = playerPieces(scene, id === "dumper"),
    traces = stageParts(parts);
  const caseValue = (key, list, fallback) =>
    params.has(key) && list.includes(+params.get(key))
      ? +params.get(key)
      : fallback;
  const heading = (value) => clamp(Math.round(Number(value) || 0), -180, 180);
  const masses = [170, 200],
    hoods = [-4, 0, 4],
    offsets = [-18, -10, -5, 0, 5, 10, 18],
    spacings = [1680, 2480];
  const options = {
    massG: caseValue("massG", masses, 170),
    hoodIndex: caseValue("hoodIndex", hoods, 0),
    offsetMm: caseValue("offsetMm", offsets, 0),
    gapMm: caseValue("gapMm", spacings, 2480),
    angle: heading(params.get("angle") ?? (id === "bioturret-r4" ? 0 : 90)),
    level: 4,
    entry: 0.7,
    count: id === "note" ? 1 : 3,
    hopperFirst: params.get("hopperFirst") !== "0",
  };
  let active = null,
    time = 0,
    playing = false,
    speed = prefs.speed,
    raf = 0,
    last = null,
    index = -1,
    limit = 0,
    loops = prefs.loop,
    ghost = false,
    trace = true,
    manualHeld = null,
    shot = null;
  const spin = {},
    motor = {},
    before = {};
  for (const key of [
    "gates",
    "inletGate",
    "job",
    "exitPose",
    "traverse",
    "sequence",
    "roll",
    "rollerDown",
    "flyAngle",
    "leg",
    "mouth",
    "type",
    "mode",
    "set",
    "load",
    "hang",
    "deploy",
    "rpm",
    "goal",
    "pickup",
    "placing",
    "lift",
    "bargeLift",
    "feeding",
    "roller",
    "belt",
    "rotor",
    "intaking",
    "acquire",
    "wristAngle",
    "hoodAngle",
    "turretYaw",
    "elevator",
    "engaged",
    "cargo",
    "manualHeight",
    "reefPickup",
    "skid",
    "charging",
    "fold",
    "goalRpm",
    "panelRoll",
    "panelExtension",
    "returning",
  ])
    before[key] = b[key];
  if (id === "dumper")
    Object.assign(before, {
      rearBelt: b.rearBelt,
      primer: b.primer,
      pods: b.pods,
    });
  if (id === "bioturret-r4") {
    Object.assign(before, {
      pods: b.pods,
      r4: b.r4,
      shuttleYaw: b.shuttleYaw,
      trackTravel: b.trackTravel,
    });
  }
  if (id === "bioturret") {
    before.pods = b.pods;
    const modes = data.runs.find((r) => r.motionModes)?.motionModes || [];
    options.mode =
      modes.find(([key]) => key === params.get("mode"))?.[0] || "left";
    options.chassis = heading(params.get("chassis"));
  }
  const homeMA = b.ma ? { ...b.ma } : null,
    homeHopper = b.hopper ? { ...b.hopper } : null;
  const query = (s) => host.querySelector(s);
  const jointSliders = Object.fromEntries(
    [...document.querySelectorAll("#motions input")].map((el, i) => [
      Object.keys(pose())[i],
      el,
    ]),
  );
  const controls =
    id === "bioturret-r4"
      ? [
          ["roller", "Intake"],
          ["index", "Bend"],
          ["meter", "Receiver"],
          ["rotor", "Shooter"],
        ]
      : b.m.game === "crystal"
        ? [["roller", "Intake"]]
        : b.m.game === "beforecore"
          ? [
              ["roller", "Intake"],
              ["index", "Magazine"],
              ["meter", "Rear meter"],
              ["rotor", "Shooter"],
            ]
          : id === "captain"
            ? []
            : [
                ["roller", "Intake"],
                ["belt", b.chop ? "Upfeed" : "Transfer"],
                ["rotor", reef ? "Tool rollers" : "Shooter"],
                ...(b.chop ? [["wrist", "Panel rollers"]] : []),
              ];
  const [detailURL, detailNote] =
    id === "biobean" && b.bioRevision === 2
      ? [
          "BioBean-v2.step.gz",
          "Archived v2 assembly. Witness marks show simulated shaft rotation.",
        ]
      : id === "biobean" && root.userData.mounted
        ? [
            null,
            "The 2910-based pickup feeds a powered transfer. The intake STEP and solid inventory cover the deployed subassembly. Shaft marks show simulated rotation.",
          ]
        : id === "biobean" && b.bioRevision === 6.1
          ? ["BioBean-v6.1.step.json", "Archived three-roller intake."]
          : id === "biobean" && b.bioRevision === 6.2
            ? ["BioBean-v6.2.step.json", "Archived ramp intake."]
            : id === "biobean" && b.bioRevision === 6.3
              ? ["BioBean-v6.3.step.json", "Archived open intake."]
              : id === "biobean" && b.bioRevision === 6.6
                ? [
                    "BioBean-v6.6.step.json",
                    "Archived three-band lift with one lower magazine belt.",
                  ]
                : id === "biobean" && b.bioRevision === 6.5
                  ? [
                      "BioBean-v6.5.step.json",
                      "Archived shared drive with one central pickup band.",
                    ]
                  : id === "biobean" && b.bioRevision === 6.4
                    ? [
                        "BioBean-v6.4.step.json",
                        "Archived intake with three lift bands, two transfer bands and a separate timing belt at the hinge.",
                      ]
                    : id === "biobean" && b.bioRevision === 6
                      ? ["BioBean-v6.step.json", "Archived roller bank."]
                      : id === "biobean" && b.bioRevision === 5.9
                        ? ["BioBean-v5.9.step.json", "Archived belt conveyor."]
                        : id === "biobean" && b.bioRevision === 5.8
                          ? [
                              "BioBean-v5.8.step.json",
                              "Archived internal drive.",
                            ]
                          : id === "biobean" && b.bioRevision === 5.7
                            ? [
                                "BioBean-v5.7.step.json",
                                "Archived segmented roller.",
                              ]
                            : id === "biobean" && b.bioRevision === 5.6
                              ? [
                                  "BioBean-v5.6.step.json",
                                  "Compact intake with tapered plates.",
                                ]
                              : id === "biobean" && b.bioRevision === 5.5
                                ? [
                                    "BioBean-v5.5.step.json",
                                    "Archived full-width drum.",
                                  ]
                                : id === "biobean" && b.bioRevision === 5.4
                                  ? [
                                      "BioBean-v5.4.step.json",
                                      "Archived v5.4 base assembly.",
                                    ]
                                  : id === "biobean" && b.bioRevision === 5.3
                                    ? [
                                        "BioBean-v5.3.step.json",
                                        "Archived v5.3 with guarded Barn drives.",
                                      ]
                                    : id === "biobean" && b.bioRevision === 5.2
                                      ? [
                                          "BioBean-v5.2.step.json",
                                          "Archived v5.2 with the flat bellypan and rear battery swap.",
                                        ]
                                      : id === "biobean" &&
                                          b.bioRevision === 5.1
                                        ? [
                                            "BioBean-v5.1.step.json",
                                            "Archived v5.1 with three independent clamps on each bent pan flange.",
                                          ]
                                        : id === "biobean" &&
                                            b.bioRevision === 5
                                          ? [
                                              "BioBean-v5.step.json",
                                              "Archived v5 with one independent deck clamp per rail.",
                                            ]
                                          : id === "biobean" &&
                                              b.bioRevision === 4
                                            ? [
                                                "BioBean-v4.step.json",
                                                "Archived v4 with external guides and powered hold.",
                                              ]
                                            : id === "biobean" &&
                                                b.bioRevision === 3
                                              ? [
                                                  "BioBean-v3.step.json",
                                                  "Archived v3.1 assembly. Witness marks show simulated shaft rotation.",
                                                ]
                                              : evidence[id] || [
                                                  null,
                                                  "BEAN assembly. Roller spans and joint origins use the study coordinates.",
                                                ];
  const sourceList = [
    {
      url: detailURL,
      label: /youtu/.test(detailURL) ? "Video reference" : "Model reference",
    },
    ...(data.sources || []),
    ...[
      ["Interview", ref?.btb],
      ["Design source", ref?.source],
      ["Additional source", ref?.extra],
      ["Reveal", ref?.reveal],
    ].map(([label, url]) => ({ label, url })),
  ];
  const urls = new Set();
  const links = sourceList
    .filter(
      ({ url }) =>
        url && /^https?:/.test(url) && !urls.has(url) && urls.add(url),
    )
    .map(
      ({ label, url }) =>
        '<a href="' +
        esc(url) +
        '" target="_blank" rel="noopener">' +
        esc(label) +
        '<i class="ic ic-out" aria-hidden="true"></i></a>',
    )
    .join("");
  const sourceKind = b.chop
    ? "CADathon design"
    : !ref
      ? b.m.group.startsWith("BEAN")
        ? "BEAN CAD"
        : "Practice model"
      : b.m.teamModel?.cad ||
          ["manta", "remy", "darwin", "note", "kit25", "kit26"].includes(id)
        ? "Adapted CAD"
        : "Reconstruction";
  host.hidden = false;
  host.innerHTML = `<div class="rv-heading"><strong>Motion review</strong><small>${sourceKind}</small></div>
 <div class="rv-runs">${data.runs.map((run, i) => `<button data-run="${i}" aria-pressed="false">${esc(run.title)}</button>`).join("")}</div>
 <div class="rv-options" hidden></div>
 <div class="rv-active" hidden>
 <div class="rv-meta"></div>
 <div class="rv-pulse" hidden></div>
 <div class="rv-note"></div>
 <div class="rv-actions"><button data-act="feed">Feed to hold</button><button data-act="hold">Hold</button><button data-act="out">Release</button><button data-act="take">Take control</button><button data-act="fit">Fit motion</button><button data-act="ghost" aria-pressed="false">Ghost rest</button></div>
 <details class="rv-steps"><summary>Sequence</summary><div></div></details>
 <button class="rv-close" data-act="reset">Stop and inspect</button></div>
 <p class="rv-prompt">Estimated timing and contact. Choose a sequence to inspect each step.</p>
 <details class="rv-manual"><summary>Manual drives</summary>
 <p>Each drive runs independently. Manual motion ends the sequence.</p>
 <div class="rv-actions rv-grip" hidden><b></b><button data-act="eject">Eject</button><button data-act="clear">Clear</button></div>
 ${controls
   .map(
     ([key, name]) =>
       `<div class="rv-drive"><span>${name}</span>${[
         [1, "In"],
         [0, "Stop"],
         [-1, "Out"],
       ]
         .map(
           ([value, dir]) =>
             `<button data-motor="${key}" data-dir="${value}" aria-label="${name} ${dir}" aria-pressed="${!value}">${dir}</button>`,
         )
         .join("")}</div>`,
   )
   .join("")}
 <div class="rv-actions"><button data-act="brake">Stop all</button><button data-act="joints">Adjust joints ↓</button></div></details>
 <details class="rv-source"><summary>Evidence &amp; assumptions</summary><p>${esc(detailNote)}</p><p>${esc(data.summary)}</p>
 ${ref?.metrics ? "<p>" + esc(ref.metrics) + "</p>" : ""}
 <p>${ref || /youtu/.test(detailURL) ? "Frame-by-frame verification pending. " : ""}Piece paths and contact are modeled. Gold marks indicate travel on modeled belt spans. They do not measure slip.</p>${links}
 ${referenceStrip(id, "../", esc)}</details>`;
  const dock = timeline(stage);
  if (data.jointReview) {
    query(".rv-manual").hidden = true;
    query(".rv-source").hidden = true;
    query("[data-act=ghost]").hidden = true;
    query(".rv-prompt").textContent = data.runs.length
      ? "Select a joint for a kinematic range preview."
      : "Select a physics test above.";
  }
  const track = document.createElement("div");
  track.className = "phase-track";
  dock.prepend(track);
  const bar = dock.querySelector("input"),
    play = dock.querySelector('[data-act="play"]');
  const meta = query(".rv-meta"),
    message = query(".rv-note"),
    steps = query(".rv-steps div"),
    fields = query(".rv-options");
  const grip = query(".rv-grip");
  function clearPiece() {
    if (manualHeld || shot) {
      b.load = before.load;
      b.type = before.type;
      b.mode = before.mode;
      b.goal = before.goal;
    }
    shot = manualHeld = null;
    grip.hidden = true;
  }
  function takePiece() {
    pauseAt(active.capture);
    const type = b.type;
    const p = {
      intake: 100 * b.deploy,
      drive: 0,
      elevator: b.ma ? b.ma.travel / 0.0254 : (b.elevator - 0.49) / 0.0254,
      arm: -b.wristAngle / rad,
    };
    if (b.chop)
      Object.assign(p, {
        extension: 0,
        elevator: 0.57 / 0.0254,
        arm: 0,
        climb: 0,
      });
    end();
    brake(true);
    manualHeld = type;
    Object.assign(pose(), p);
    b.mode = b.type = type;
    b.load = 1;
    grip.hidden = false;
    grip.querySelector("b").textContent = "Holding " + type;
    query(".rv-manual").open = true;
    manual();
    fit(null, null, true);
  }
  function heldPiece() {
    if (b.chop)
      return {
        type: "panel",
        pos: [
          0.15 + (0.61 * pose().extension) / 100,
          0,
          0.49 + pose().elevator * 0.0254,
        ],
        rotation: [0, pose().arm * rad, 0],
      };
    return reefHeld(b);
  }
  function eject() {
    if (!manualHeld) return;
    const p = heldPiece(),
      a = b.chop ? pose().arm * rad : b.wristAngle || 0;
    shot = { p, a, t: 0, v: manualHeld === "algae" ? 3.5 : 1.7 };
    b.load = 0;
    manualHeld = null;
    grip.hidden = true;
    motor[b.chop ? "wrist" : "rotor"] = -1;
    buttons();
    last = null;
    wake();
  }
  const mobile = document.querySelector("#mobileReview");
  mobile.hidden = false;
  mobile.onclick = () => {
    document.querySelector("#tree").classList.remove("open");
    panel.classList.toggle("open");
    panel.scrollTop = 0;
  };
  function setPlay(on) {
    playing = on;
    play.textContent = on
      ? "Pause"
      : active && time >= active.length - 0.001
        ? "Replay"
        : "Play";
    last = null;
    if (on) wake();
  }
  function tint() {
    paint();
    if (!ghost || !active) return;
    const item = active.phases[index],
      mat = new T.Matrix4(),
      frames = [];
    const sample = (t) => {
      active.run.sample(t, options);
      applyPose(root, b);
      mat.copy(root.matrixWorld).invert();
    };
    sample(item.start + 0.001);
    for (const p of parts)
      frames.push(new T.Matrix4().multiplyMatrices(mat, p.body.matrixWorld));
    const moving = new Set();
    for (const k of [0.22, 0.58, 0.92]) {
      sample(item.start + item.duration * k);
      const local = new T.Matrix4();
      for (const p of parts)
        if (
          local
            .multiplyMatrices(mat, p.body.matrixWorld)
            .elements.some(
              (x, i) => Math.abs(x - frames[p.i].elements[i]) > 0.00001,
            )
        )
          moving.add(p);
    }
    if (moving.size)
      for (const p of parts)
        if (!moving.has(p)) {
          p.mat.opacity = 0.1;
          p.mat.transparent = true;
          p.mat.depthWrite = false;
          if (p.edge) p.edge.visible = false;
        }
  }
  function frame(t) {
    if (!active) return;
    time = clamp(t, 0, active.length);
    const idx = active.phases.findIndex((s) => s.end > time + 0.000001);
    const next = idx < 0 ? active.phases.length - 1 : idx;
    if (index !== next) {
      index = next;
      Array.from(track.children).forEach((segment, i) =>
        segment.classList.toggle("current", i === index),
      );
      const p = active.phases[index];
      message.textContent = (data.animationOnly ? "Physics off. " : "") + p.note;
      dock.querySelector("strong").textContent =
        index + 1 + " / " + active.phases.length + "   " + p.title;
      for (const [i, btn] of [...steps.children].entries())
        btn.setAttribute("aria-current", i === index ? "step" : "false");
      if (ghost) tint();
    }
    const pieces = active.run.sample(time, options);
    if (!data.jointReview) {
      applyPose(root, b);
      traces(b, trace);
    }
    active.run.overlay?.(T, scene);
    drawPieces(pieces);
    const held = pieces.filter((p) => p.held).length;
    const metric =
      b.m.game === "crystal"
        ? ["Lift", (b.exitPose?.h || 0).toFixed(1) + "″"]
        : reef
          ? [
              "Lift",
              (
                (b.ma?.travel ?? Math.max(0, b.elevator - 0.49)) / 0.0254
              ).toFixed(1) + "″",
            ]
          : ["Flywheel", Math.round(b.rpm || 0) + " rpm"];
    if (b.chop && active.run.id === "panel")
      metric.splice(
        0,
        2,
        "Carriage",
        (
          (b.returning?.start?.[2] ??
            pieces.find((p) => p.held)?.pos[2] ??
            1.06 - 0.57 * b.panelExtension) / 0.0254
        ).toFixed(1) + "″",
      );
    if (["climb", "summit"].includes(active.run.id))
      metric.splice(
        0,
        2,
        "Rise",
        ((b.hang?.up || 0) / 0.0254).toFixed(1) + "″",
      );
    const metrics = active.run.readout?.(time) || [
      [
        "Intake",
        Math.round(
          (b.m.game === "beforecore" ? b.mouth : b.deploy || 0) * 100,
        ) + "%",
      ],
      metric,
      ["Held", String(held)],
    ];
    if (!meta.children.length)
      meta.classList.toggle("rv-four", metrics.length === 4);
    if (!meta.children.length)
      meta.innerHTML = metrics
        .map(([label]) => "<span>" + label + "<b></b></span>")
        .join("");
    metrics.forEach(
      ([, value], i) => (meta.children[i].lastChild.textContent = value),
    );
    if (id === "dumper") {
      const pulse = query(".rv-pulse"),
        p = b.hopper.pid;
      pulse.hidden = !p || active.run.id === "check";
      if (!pulse.hidden) {
        const mode = p.interlock
          ? "Clearance hold"
          : p.backing
            ? "Backing off"
            : p.running
              ? "Pulsing"
              : "Idle";
        pulse.textContent =
          "Intake PID · " +
          mode +
          " · " +
          p.amplitude.toFixed(1) +
          "° amplitude · " +
          p.resistance.toFixed(1) +
          " N·m load";
      }
    }
    const currentFrame = frameAt(time, active.length);
    bar.value = currentFrame;
    const display = frameTime(currentFrame, active.length).toFixed(3) + " s";
    bar.setAttribute(
      "aria-valuetext",
      "Frame " + currentFrame + " of " + bar.max + ", " + display,
    );
    dock.querySelector("output").textContent =
      currentFrame + " / " + bar.max + " f · " + display;
    if (data.animationOnly) {
      draw();
      return;
    }
    // Expose the live joint positions while scrubbing without committing
    // animation values to the manual undo history.
    const current = {
      intake: b.deploy * 100,
      drive: (((b.roller / rad) % 360) + 360) % 360,
      elevator: b.ma ? b.ma.travel / 0.0254 : (b.elevator - 0.49) / 0.0254,
      arm: -b.wristAngle / rad,
      turret: b.turretYaw / rad,
      hood: (b.remy ? 74 : 90) - b.hoodAngle / rad,
    };
    if (id === "bioturret-r4") current.guide = 1000 * b.r4.h.s.open;
    if (isR2(b) || id === "bioturret-r4") {
      current.shuttle = b.shuttleYaw / rad;
      current.drive = (b.rollerAngle / rad) % 360;
    }
    if (id === "dumper")
      Object.assign(current, {
        hood: 60 - b.hoodAngle / rad,
        steer: b.pods[0].angle / rad,
        wheel: b.pods[0].roll / rad,
      });
    if (b.m.game === "beforecore") {
      current.intake = b.mouth * 100;
      current.pitch = b.deploy * 100;
      current.leg = b.leg * 100;
      current.tread = b.trackTravel * 1000;
    }
    if (b.m.game === "crystal") {
      current.sequence =
        active.run.id === "high" ? (100 * time) / active.length : 0;
      current.traverse = ["summit", "climb"].includes(active.run.id)
        ? (100 * time) / active.length
        : 0;
    }
    if (b.chop) {
      const point =
        b.returning?.start ||
        pieces.find((p) => p.type === "panel" && p.held)?.pos;
      current.elevator = point
        ? (point[2] - 0.49) / 0.0254
        : (0.57 -
            0.57 * b.panelExtension +
            0.501 * (b.hang?.reach || 0) -
            (b.hang?.up || 0)) /
          0.0254;
      current.arm =
        (b.returning?.start?.[3] ||
          pieces.find((p) => p.type === "panel" && p.held)?.rotation[1] ||
          0) / rad;
      current.extension = b.panelExtension * 100;
      current.climb =
        active.run.id === "climb" ? (100 * time) / active.length : 0;
    }
    for (const [key, v] of Object.entries(current)) {
      const input = jointSliders[key];
      if (!input || !Number.isFinite(v)) continue;
      input.value = v;
      input.nextElementSibling.textContent =
        v.toFixed(key === "elevator" || key === "tread" ? 1 : 0) +
        input.dataset.unit;
    }
    draw();
  }
  function motors() {
    return Object.values(motor).some(Boolean);
  }
  function updateManual() {
    if (data.jointReview) return;
    const items = manualPose(b, pose(), spin);
    if (manualHeld) {
      if (b.chop && pose().climb) clearPiece();
      else {
        if (reef) {
          b.load = 1;
          b.type = b.mode = manualHeld;
        }
        items.push(heldPiece());
      }
    }
    if (shot) {
      const { p, t, a, v } = shot,
        [x, y, z] = p.pos;
      items.push({
        ...p,
        scale: [1, 1, 1],
        pos: [
          x + Math.cos(a) * v * t,
          y,
          Math.max(
            p.type === "algae" ? 0.206 : 0.058,
            z - Math.sin(a) * v * t - 4.905 * t * t,
          ),
        ],
      });
    }
    applyPose(root, b);
    traces(
      b,
      motors() ||
        pose().drive !== 0 ||
        (b.m.game === "beforecore" && b.trackTravel > 0),
    );
    drawPieces(items);
  }
  function tick(now) {
    raf = 0;
    const dt = last === null ? 0 : clamp((now - last) / 1000, 0, 0.15);
    last = now;
    if (active && playing) {
      const t = time + speed * dt;
      frame(Math.min(limit, t));
      if (t >= limit) {
        if (loops && limit === active.length) frame(0);
        else setPlay(false);
      }
    } else if (!active && (motors() || shot)) {
      if (shot) {
        shot.t += dt;
        if (shot.t > 0.45) {
          motor[b.chop ? "wrist" : "rotor"] = 0;
          buttons();
        }
        if (shot.t > 0.82) clearPiece();
      }
      for (const k in motor) {
        const speed =
          id === "dumper"
            ? {
                roller: f3.pickup,
                belt: f3.bank1,
                rotor: (f3.rpm * Math.PI) / 30,
              }[k]
            : k === "rotor"
              ? 25
              : 14;
        spin[k] = (spin[k] || 0) + motor[k] * dt * speed;
      }
      updateManual();
      draw();
    }
    if (playing || motors() || shot) wake();
  }
  function wake() {
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function buttons() {
    for (const btn of host.querySelectorAll("[data-motor]"))
      btn.setAttribute(
        "aria-pressed",
        (motor[btn.dataset.motor] || 0) === +btn.dataset.dir,
      );
  }
  function brake(reset = false) {
    for (const [k] of controls) {
      motor[k] = 0;
      if (reset) spin[k] = 0;
    }
    buttons();
  }
  function end() {
    endStep();
    if (!active) return;
    const u = new URL(location.href);
    u.searchParams.delete("run");
    if (!window.BIO_LOCAL) history.replaceState(null, "", u);
    active.run.clearOverlay?.();
    setPlay(false);
    active = null;
    index = -1;
    ghost = false;
    query("[data-act=ghost]").setAttribute("aria-pressed", "false");
    Object.assign(b, before);
    if (homeMA) Object.assign(b.ma, homeMA);
    if (homeHopper) Object.assign(b.hopper, homeHopper);
    root.position.set(0, 0, 0);
    root.rotation.x = 0;
    for (const e of host.querySelectorAll("[data-run]"))
      e.setAttribute("aria-pressed", "false");
    dock.hidden = query(".rv-active").hidden = fields.hidden = true;
    stage.classList.remove("reviewing");
    for (const [k, input] of Object.entries(jointSliders)) {
      input.value = pose()[k];
      input.nextElementSibling.textContent =
        Number(input.value).toFixed(k === "elevator" ? 1 : 0) +
        input.dataset.unit;
    }
    drawPieces([]);
    paint();
  }
  function prepareRun(run, start = true) {
    endStep();
    setPlay(false);
    brake(true);
    active = prepare(run, options);
    limit = active.length;
    index = -1;
    meta.replaceChildren();
    bar.max = lastFrame(active.length);
    steps.replaceChildren();
    track.replaceChildren();
    for (const [i, s] of active.phases.entries()) {
      const segment = document.createElement("i");
      segment.style.flex = s.duration;
      segment.title = s.title;
      track.append(segment);
      const btn = document.createElement("button");
      btn.dataset.step = i;
      btn.textContent = i + 1 + ". " + s.title;
      steps.append(btn);
    }
    query("[data-act=feed]").hidden = query("[data-act=hold]").hidden =
      active.capture == null;
    query("[data-act=take]").hidden =
      active.capture == null || !(reef || run.id === "panel");
    query("[data-act=out]").hidden = active.release == null;
    frame(0);
    if (start) setPlay(true);
  }
  // Reconstruct the joint state at each phase boundary when fitting the
  // camera. Restore the exact frame before returning control to playback.
  data.sampleEnvelope = (visit) => {
    if (data.jointReview && !data.animationOnly) return;
    if (!active) return;
    const samples = new Set([0, active.length, ...(active.run.times || [])]);
    for (const phase of active.phases) {
      samples.add(phase.start + phase.duration * 0.5);
      samples.add(phase.end);
    }
    try {
      for (const t of samples) {
        const pieces = active.run.sample(t, options);
        if (!data.animationOnly) applyPose(root, b);
        visit(pieces);
      }
    } finally {
      frame(time);
    }
  };
  function select(run) {
    physics?.close();
    loops = prefs.loop;
    speed = prefs.speed;
    dock.querySelector("select").value = String(speed);
    dock.querySelector("[data-act=loop]").setAttribute("aria-pressed", loops);
    setView23(true);
    clearPiece();
    end();
    brake(true);
    panel.scrollTop = 0;
    dock.hidden = query(".rv-active").hidden = false;
    host.querySelector(".rv-manual").open = false;
    stage.classList.add("reviewing");
    for (const e of host.querySelectorAll("[data-run]"))
      e.setAttribute("aria-pressed", data.runs[+e.dataset.run] === run);
    fields.replaceChildren();
    function option(key, label, arr) {
      const box = document.createElement("label");
      box.textContent = label;
      const sel = document.createElement("select");
      sel.setAttribute("aria-label", label);
      if (run.seedTest)
        sel.dataset.bioTurret = key === "angle" ? "heading" : key;
      for (const [v, title] of arr)
        sel.add(new Option(title, v, false, v === options[key]));
      sel.onchange = () => {
        const t = time,
          on = playing;
        const newPath = !!run.motionModes && key === "mode";
        options[key] = newPath ? sel.value : +sel.value;
        if (run.seedTest) {
          const u = new URL(location.href);
          u.searchParams.set(key, options[key]);
          history.replaceState(null, "", u);
        }
        prepareRun(run, on || (newPath && prefs.auto && t >= active.length));
        frame(newPath ? 0 : Math.min(t, active.length));
        if (!run.seedTest || (newPath && prefs.fit)) fit(run, data);
      };
      box.append(sel);
      fields.append(box);
    }
    const headings = Array.from({ length: 361 }, (_, i) => [
      i - 180,
      i - 180 + "°",
    ]);
    const seedMass = () =>
      option(
        "massG",
        "Seed mass",
        masses.map((g) => [g, g + " g"]),
      );
    if (run.azimuth) option("angle", "Shooter heading", headings);
    if (run.r4Lane) option("angle", "Chassis heading", headings);
    else if (run.motionModes) {
      option("mode", "Drive path", run.motionModes);
      option("chassis", "Chassis heading", headings);
      seedMass();
    } else if (run.seedTest) {
      seedMass();
      option("hoodIndex", "Hood index", [
        [-4, "High (−4°)"],
        [0, "Center (0°)"],
        [4, "Low (+4°)"],
      ]);
      if (run.id !== "series")
        option(
          "offsetMm",
          "First Seed offset",
          offsets.map((x) => [x, x + " mm"]),
        );
      if (!["single", "series"].includes(run.id))
        option(
          "gapMm",
          "Seed spacing",
          spacings.map((x) => [x, (x / 1000).toFixed(2) + " m"]),
        );
    }
    if (run.id === "coral")
      option("entry", "Arrival", [
        [0, "End on"],
        [0.7, "Angled"],
        [Math.PI / 2, "Crosswise"],
      ]);
    if (["coral", "station"].includes(run.id) && id !== "kit25")
      option(
        "level",
        "Score",
        [1, 2, 3, 4].map((v) => [v, "L" + v]),
      );
    if (rebuilt && id !== "note" && ["fuel", "ferry"].includes(run.id))
      option(
        "count",
        "Fuel",
        [1, 2, 3, 4]
          .slice(0, id === "omega26" ? 3 : 4)
          .map((v) => [v, v + " ball" + (v === 1 ? "" : "s")]),
      );
    if (!data.animationOnly && id === "dumper" && ["fuel", "ferry", "hopper"].includes(run.id)) {
      if (run.id === "hopper" && b.hopperReplay.intakeFirst) {
        const box = document.createElement("label"),
          toggle = document.createElement("input"),
          hint = document.createElement("span");
        toggle.type = "checkbox";
        toggle.checked = options.hopperFirst;
        box.append(toggle, " Hopper first");
        function explain() {
          hint.textContent = toggle.checked
            ? "Uncheck for intake first"
            : "Intake first";
        }
        explain();
        toggle.onchange = () => {
          const t = time,
            on = playing;
          options.hopperFirst = toggle.checked;
          explain();
          prepareRun(run, on);
          frame(Math.min(t, active.length));
          fit(run, data);
          const url = new URL(location.href);
          url.searchParams.set("hopperFirst", Number(toggle.checked));
          history.replaceState(null, "", url);
        };
        fields.append(box, hint);
      }
    }
    fields.hidden = !fields.children.length;
    prepareRun(run, prefs.auto);
    if (prefs.fit) fit(run, data);
    if (matchMedia("(max-width:1000px)").matches)
      panel.classList.remove("open");
    const url = new URL(location.href);
    url.searchParams.set("run", run.id);
    if (!window.BIO_LOCAL) history.replaceState(null, "", url);
  }
  function pauseAt(t) {
    frame(t);
    setPlay(false);
  }
  function seek(n) {
    if (active) pauseAt(frameTime(n, active.length));
  }
  function stepBy(direction) {
    if (!active) return false;
    const old = frameAt(time, active.length);
    seek(old + direction);
    return frameAt(time, active.length) !== old;
  }
  const endStep = frameButtons(dock, stepBy);
  function action(e) {
    const btn = e.target.closest("button");
    if (!btn) return;
    const d = btn.dataset;
    if (d.run != null) return select(data.runs[+d.run]);
    if (d.step != null) return pauseAt(active.phases[+d.step].start);
    if (d.act === "eject") {
      eject();
      return;
    }
    if (d.act === "clear") {
      clearPiece();
      manual();
      return;
    }
    if (d.motor) {
      if (
        manualHeld &&
        d.motor === (b.chop ? "wrist" : "rotor") &&
        +d.dir === -1
      ) {
        eject();
        return;
      }
      end();
      motor[d.motor] = +d.dir;
      buttons();
      updateManual();
      draw();
      last = null;
      wake();
      return;
    }
    if (d.act === "brake") {
      brake();
      return;
    }
    if (d.act === "joints") {
      setView23(false);
      document.querySelector("#jointsTitle").scrollIntoView({ block: "start" });
      return;
    }
    if (!active) return;
    const a = active;
    switch (d.act) {
      case "prev":
        pauseAt(0);
        break;
      case "next":
        pauseAt(a.length);
        break;
      case "play":
        if (time >= a.length - 0.001) frame(0);
        limit = a.length;
        setPlay(!playing);
        break;
      case "loop":
        loops = !loops;
        remember({ loop: loops });
        btn.setAttribute("aria-pressed", loops);
        break;
      case "ghost":
        ghost = !ghost;
        btn.setAttribute("aria-pressed", ghost);
        tint();
        frame(time);
        break;
      case "take":
        takePiece();
        break;
      case "feed":
        frame(0);
        limit = a.capture;
        fit(a.run, data);
        setPlay(true);
        break;
      case "hold":
        pauseAt(a.capture);
        fit(null, null, true);
        break;
      case "out":
        frame(a.capture);
        fit(a.run, data);
        limit = Math.min(a.length, a.release + 0.85);
        setPlay(true);
        break;
      case "fit":
        fit(a.run, data);
        break;
      case "reset":
        setView23(false);
        {
          const u = new URL(location.href);
          u.searchParams.delete("run");
          if (!window.BIO_LOCAL) history.replaceState(null, "", u);
        }
        break;
    }
  }
  host.addEventListener("click", action);
  dock.addEventListener("click", action);
  bar.onpointerdown = () => {
    endStep();
    setPlay(false);
  };
  bar.oninput = () => seek(+bar.value);
  dock.querySelector("select").onchange = (e) => {
    speed = +e.target.value;
    remember({ speed });
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      endStep();
      setPlay(false);
      brake();
    }
  });
  const requested = params.get("run");
  const fallback = data.animationOnly && requested
    ? data.runs.find((r) => r.id === ({ fuel: "pickup", hopper: "load", ferry: "pass", intake: "pickup" })[requested]) || data.runs[0]
    : null;
  const start = data.runs.find((r) => r.id === requested) || fallback;

  function cancel() {
    if (active || motors() || shot || manualHeld) {
      brake(true);
      clearPiece();
      end();
      manual();
      fit();
    }
  }
  if (!data.animationOnly && id === "strata" && !window.BIO_LOCAL) {
    query(".rv-runs").hidden = true;
    query(".rv-prompt").hidden = true;
    query(".rv-heading").hidden = true;
  }
  let attach;
  const physics = data.animationOnly ? null : physicsHost(
    params.get("inspect") === "summit-legacy" ? null : id,
    stage,
    params,
    cancel,
    dock,
    (doc) => attach(doc),
  );
  const view = workspace(stage, () => {
    physics?.close();
    cancel();
  });
  attach = simulation(host, id);
  if (data.animationOnly) {
    const q = (s) => document.querySelector(s);
    q("#tabRun").textContent = "Animation";
    q("#studyMode").setAttribute("aria-label", "Animation sequence");
    q("#simRail summary").textContent = "Animation controls";
    q("#simReadings h2").textContent = "Playback";
    q("#simRestart").textContent = "Replay";
    query(".rv-prompt").textContent = "Animation only. Contact, loads and scoring are not simulated.";
  }
  const setView23 = (run) => {
    view(run);
    attach(
      run
        ? document.querySelector("#physicsStage iframe")?.contentDocument
        : null,
    );
  };

  setView23(!!start || !!physics?.initial);
  if (physics?.initial) physics.open(physics.initial);
  else if (start) select(start);
  else if (params.has("simulation")) document.querySelector("#tabRun").click();
  return {
    get active() {
      return active || physics?.active;
    },
    inspect() {
      setView23(false);
    },
    select,
    end,
    updateManual,
    refresh() {
      if (active) frame(time);
      else updateManual();
    },
    stop() {
      setView23(false);
    },
  };
}
