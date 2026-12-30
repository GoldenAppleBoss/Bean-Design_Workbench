// This entry point ships only recorded samples. Keep live match and physics
// imports in record-animation.mjs so playback works without initializing WASM.
import clips from "./recordings/field.json" with { type: "json" };
import { choices, readPreferences } from "./preferences.mjs";

const speeds = choices.speed;
const name = seat => (seat < 3 ? "R" : "B") + (seat % 3 + 1);
const tint = ["#ff6784", "#50a8ff", "#c0dbe7"];
const gold = "#ffd264";
const title = clip => clip.title + " · " + clip.robots[0][1];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
const mix = (a, b, t) => a + (b - a) * t;
const duration = clip => (clip.frames.length - 1) / clip.hz;

export function recordingFor(search, simulation = false) {
  const query = new URLSearchParams(search);
  const game = query.get("game") || (simulation ? "rebuilt" : "heist");
  const id = query.get("robot");
  const choices = clips.filter(c => c.game === game);
  const clip = choices.find(c => c.robots.some(([key]) => key === id)) || choices[0] || clips[0];
  const seat = clip.robots.findIndex(([key]) => key === id);
  return { clip, seat: Math.max(0, seat), fallback: (id && seat < 0) || query.has("fixture") || !choices.length };
}

// Positions are centimetres relative to field center. Interpolate through the
// short arc across the angle seam. Loads and scores stay on their sample.
export function poseAt(clip, index, seat) {
  const n = Math.floor(index), a = clip.frames[n], b = clip.frames[n + 1] || a;
  const j = seat * 5 + 2;
  const turn = b[j + 2] - a[j + 2];
  return [
    mix(a[j], b[j], index - n), mix(a[j + 1], b[j + 1], index - n),
    a[j + 2] + (turn - Math.round(turn / 360) * 360) * (index - n),
    a[j + 3], a[j + 4],
  ];
}

function mapMarkup(c) {
  const goals = c.targets.map(([x,y,side]) => {
    const r = c.game === "rebuilt" ? 56 : c.game === "heist" ? 26 : 16;
    return '<circle cx="'+x+'" cy="'+(-y)+'" r="'+r+'" fill="#132335" stroke="'+(tint[side] || tint[2])+'" stroke-width="5"/>';
  }).join("");
  const obstacles = c.obstacles.map(([x,y,r]) =>
    '<circle cx="'+x+'" cy="'+(-y)+'" r="'+r+'" fill="#0f1825" stroke="#647487" stroke-width="4"/>').join("");
  const cars = c.robots.map((_, i) => {
    const color = tint[+(i >= 3)];
    return '<g id="car'+i+'"><circle class="focus" r="82" stroke="#fff" stroke-width="4" fill="none"/>'+
      '<g class="bearing"><rect x="-53" y="-49" rx="13" width="106" height="98" fill="'+color+'" stroke="#061420" stroke-width="5"/>'+
      '<path d="M56 -15L76 0 56 15Z" fill="#fff"/><path d="M-40 -36H33M-40 36H33" stroke="#061420" stroke-width="7" opacity=".6"/></g>'+
      '<text text-anchor="middle" y="14" font-size="42" font-weight="800" fill="#08131f">'+name(i)+'</text></g>';
  }).join("");
  const zones = [-1,1].map(side => '<rect x="'+(side < 0 ? -c.x : c.x*.72)+'" y="'+(-c.y)+'" width="'+c.x*.28+'" height="'+(c.y*2)+'" fill="'+tint[+(side !== c.redSide)]+'" opacity=".13"/>').join("");
  return '<svg aria-hidden="true" viewBox="'+[-c.x-55, -c.y-55, 2*c.x+110, 2*c.y+110].join(" ")+'">'+
    '<defs><pattern id="tiles" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M0 100V0H100" fill="none" stroke="#6f9ab5" stroke-width="2" opacity=".27"/></pattern></defs>'+
    '<rect x="'+(-c.x)+'" y="'+(-c.y)+'" width="'+c.x*2+'" height="'+c.y*2+'" rx="16" fill="url(#tiles)" stroke="#708ba6" stroke-width="6"/>'+
    zones+'<path d="M0 -'+c.y+'V'+c.y+'" stroke="#c2d8e6" opacity=".55" stroke-dasharray="21 19" stroke-width="4"/>'+
    obstacles+goals+'<g id="floor" fill="'+gold+'" opacity=".65"></g>'+
    '<polyline id="trail" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".75" fill="none"/>'+
    cars+'<g id="flight" fill="'+gold+'" stroke="#142839" stroke-width="2"></g></svg>';
}

const styles = `
#animation-screen{--paper:#fff;--strong-line:#abc8ce;--ink:#10242b;--muted:#3e5862;--accent:#1a6573;--action:#1a6573;--accent-pale:#eaf5f7;--on-action:#fff;color-scheme:light}
html[data-theme=dark] #animation-screen{--paper:#132831;--strong-line:#3d5b66;--ink:#f4fbfc;--muted:#adc4cb;--accent:#78d8e6;--action:#83dce9;--accent-pale:#16424d;--on-action:#10242b;color-scheme:dark}
body#animation-screen{margin:0;min-height:0;height:100dvh;display:block;overflow:auto;color:var(--ink);background:var(--paper);font:14px/1.4 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums}
#animation-screen *{box-sizing:border-box}
#animation-screen .replay{display:grid;grid-template-rows:auto minmax(170px,1fr) auto;min-height:100%;height:100%}
#animation-screen .bar,#animation-screen .transport-row,#animation-screen .details{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
#animation-screen .bar,#animation-screen .foot{padding:14px clamp(12px,3vw,28px)}
#animation-screen .bar strong{font-size:17px;letter-spacing:-.02em}
#animation-screen .bar small{display:block;color:var(--muted)}
#animation-screen :is(button,select,.settings){font:600 13px/1.3 Inter,system-ui,sans-serif;height:40px;min-width:0;background:var(--paper);color:var(--ink);border:1px solid var(--strong-line);border-radius:8px;cursor:pointer;padding:0 12px}
#animation-screen select{appearance:auto;max-width:100%;display:block;text-overflow:ellipsis}
#animation-screen .settings{display:inline-flex;align-items:center;text-decoration:none}
#animation-screen :is(button,select,.settings):hover{border-color:var(--accent)}
#animation-screen .bar select{margin-left:auto}
#animation-screen .map{background:radial-gradient(ellipse at center,#233c51,#0a1522);display:grid;grid-template-rows:auto 1fr;padding-top:12px;min-height:0}
#animation-screen .map svg{height:100%;width:100%;max-height:none;display:block;min-height:0}
#animation-screen .score{display:flex;justify-content:center;align-items:center;gap:12px;color:#f5f9fd;font-weight:600;font-size:13px}
#animation-screen .score b{font-size:18px}
#animation-screen .score b:first-child{color:#ff91a6}
#animation-screen .score b:last-child{color:#86c2ff}
#animation-screen .details{margin-bottom:12px;color:var(--muted);font-weight:500}
#animation-screen .details b{color:var(--ink)}
#animation-screen .hint{margin:9px 0 0;color:var(--muted);font-size:12px}
#animation-screen #roll{background:var(--action);color:var(--on-action);border:0;min-width:76px}
#animation-screen #loop[aria-pressed=true]{background:var(--accent-pale);color:var(--accent);border-color:var(--accent)}
#animation-screen #scrub{flex:1;min-width:84px;accent-color:var(--action);cursor:pointer;padding:0;margin:0}
#animation-screen output{font-size:13px;color:var(--ink)}
@media(max-width:650px){
 #animation-screen .bar,#animation-screen .foot{padding:10px 12px}
 #animation-screen .bar,#animation-screen .transport-row,#animation-screen .details{gap:8px}
 #animation-screen .bar select{order:3;width:100%}
 #animation-screen .settings{margin-left:auto}
 #animation-screen .details select{width:100%}
 #animation-screen #scrub{order:-1;flex-basis:100%;max-height:28px}
 #animation-screen :is(button,select,.settings){padding:0 7px}
 #animation-screen #roll{min-width:58px}
 #animation-screen output{font-size:12px;margin-right:auto}
 #animation-screen .details{font-size:13px}
}
`;

export function mountAnimation() {
  const pref = readPreferences();
  const simulation = location.pathname.endsWith("/simulation.html");
  let { clip, seat, fallback } = recordingFor(location.search, simulation);
  let time = 0, playing = pref.autoplay, loop = pref.loop, speed = pref.speed;
  let frame = 0, last = 0, floorIndex = -1;
  document.documentElement.dataset.theme = pref.theme;
  document.title = "Field replay · BEAN";
  document.body.id = "animation-screen";
  document.body.innerHTML = '<style>'+styles+'</style>'+`
    <div class="replay">
      <div class="bar">
        <div><strong>Field replay</strong><small>Recorded motion · Physics off</small></div>
        <select id="recording" aria-label="Recording"></select>
        <a class="settings" id="drive" href="index.html">Drive match</a>
        <a class="settings" id="open-settings" href="../#settings">Settings</a>
      </div>
      <div class="map">
        <div class="score"><b id="redTotal"></b>Alliance points<b id="blueTotal"></b></div>
        <div id="drawing" style="min-height:0" role="img"></div>
      </div>
      <div class="foot">
        <div class="details">
          <select id="robot" aria-label="Follow robot"></select>
          <span>Loaded <b id="load"></b></span>
          <span>Points <b id="pts"></b></span>
          <span id="phase"></span>
        </div>
        <div class="transport-row">
          <button id="roll"></button>
          <input id="scrub" type="range" min="0" step="0.01" aria-label="Recording time">
          <output id="time" for="scrub"></output>
          <select id="rate" aria-label="Playback speed"></select>
          <button id="loop">Loop</button>
        </div>
        <p id="note" class="hint"></p>
      </div>
    </div>`;
  const $ = id => document.getElementById(id);
  const settings = $("open-settings");
  if (window.frameElement?.classList.contains("bean-playground")) {
    settings.href = window.parent.location.href.split("#")[0] + "#settings";
    settings.target = "_parent";
  }
  clips.forEach((c,i) => $("recording").add(new Option(title(c), i)));
  speeds.forEach(v => $("rate").add(new Option(v + "×", v)));
  $("rate").value = speed;
  $("loop").setAttribute("aria-pressed", String(loop));

  function draw() {
    const index = Math.min(time*clip.hz, clip.frames.length-1);
    const n = Math.floor(index);
    const points = clip.frames[n];
    $("redTotal").textContent = "Red " + points[0];
    $("blueTotal").textContent = "Blue " + points[1];
    const trail = [];
    for (let j = Math.max(0, n-12); j <= n; j++) {
      const row = clip.frames[j];
      trail.push(row[2+5*seat]+","+(-row[3+5*seat]));
    }
    for (let i=0; i<6; i++) {
      const [x,y,a,load,pts] = poseAt(clip,index,i);
      const car = $("car"+i);
      car.setAttribute("transform","translate("+x+" "+(-y)+")");
      car.querySelector(".bearing").setAttribute("transform","rotate("+(-a)+")");
      car.querySelector(".focus").style.display = seat === i ? "" : "none";
      if (seat === i) {
        $("load").textContent = load;
        $("pts").textContent = pts;
        trail.push(x + "," + (-y));
      }
    }
    $("trail").setAttribute("points", trail.join(" "));
    $("trail").setAttribute("stroke", tint[+(seat >= 3)]);
    const bin = Math.floor(n / clip.floorEvery);
    if (floorIndex !== bin) {
      floorIndex = bin;
      let dots = "";
      const map = clip.floor[bin];
      for (let j=0; j<map.length; j+=2) {
        const x = Math.round(map[j]/32), y = map[j]-x*32;
        dots += '<circle cx="'+(x*50)+'" cy="'+(-y*50)+'" r="'+Math.min(23,9*Math.sqrt(map[j+1]))+'"/>';
      }
      $("floor").innerHTML = dots;
    }
    let flights = "";
    for (const shot of clip.shots) {
      const start = shot[0], j = 2 + 3*(n-start);
      if (j < 2 || j >= shot.length) continue;
      const at = k => mix(shot[j+k],shot[j+k+3] ?? shot[j+k], index-n);
      const x = at(0), y = -at(1);
      if (shot[1] === seat && j > 2) {
        flights += '<path d="M'+shot[j-3]+' '+(-shot[j-2])+'L'+x+' '+y+'" stroke="'+gold+'" stroke-width="6" opacity=".52"/>';
      }
      flights += '<circle cx="'+x+'" cy="'+y+'" r="'+clamp(11+at(2)/32,11,23)+'"/>';
    }
    $("flight").innerHTML = flights;
    $("scrub").value = time;
    $("time").textContent = time.toFixed(1)+" / "+duration(clip)+" s";
    $("roll").textContent = playing ? "Pause" : time >= duration(clip) ? "Replay" : "Play";
  }

  function tick(now) {
    if (last) time += Math.min((now-last)/1000,.2)*speed;
    last = now;
    if (time >= duration(clip)) {
      if (loop) time %= duration(clip);
      else { time = duration(clip); playing = false; }
    }
    draw();
    frame = playing ? requestAnimationFrame(tick) : 0;
  }
  function render() {
    cancelAnimationFrame(frame);
    last = 0;
    draw();
    if (playing) frame = requestAnimationFrame(tick);
  }
  function open() {
    time = 0;
    floorIndex = -1;
    $("recording").value = clips.indexOf(clip);
    updateDriveLink();
    $("robot").replaceChildren(...clip.robots.map(([,label],i) => new Option(name(i)+" · "+label,i)));
    $("robot").value = seat;
    $("phase").textContent = clip.exercise ? "Practice cycle" : "Autonomous";
    $("scrub").max = duration(clip);
    $("drawing").innerHTML = mapMarkup(clip);
    $("drawing").setAttribute("aria-label", title(clip) + ". Overhead replay of six robots. Gold markers show groups of pieces and flights.");
    $("note").textContent = (fallback ? "Showing a sample lineup. " : "") +
      "Gold dots show groups of pieces and flights. " +
      (simulation ? "Turn on physics for new season projections. Open Playground to drive in either mode." : "Open Playground to drive and score.");
    render();
  }
  $("recording").onchange = e => {
    clip = clips[+e.target.value];
    seat = 0;
    fallback = false;
    playing = pref.autoplay;
    open();
  };
  function updateDriveLink() {
    const drive = $("drive"), id = encodeURIComponent(clip.robots[seat][0]);
    if (settings.target === "_parent") {
      drive.target = "_parent";
      drive.href = settings.href.split("#")[0]+"#playground/"+clip.game+"/"+id;
    } else drive.href = "index.html?game="+clip.game+"&robot="+id;
  }
  $("robot").onchange = e => { seat = +e.target.value; updateDriveLink(); draw(); };
  $("loop").onclick = () => {
    loop = !loop;
    $("loop").setAttribute("aria-pressed",String(loop));
  };
  $("roll").onclick = () => {
    if (time >= duration(clip)) time = 0;
    playing = !playing;
    render();
  };
  $("rate").onchange = e => { speed = +e.target.value; };
  $("scrub").oninput = e => {
    playing = false;
    time = +e.target.value;
    render();
  };
  open();
}
