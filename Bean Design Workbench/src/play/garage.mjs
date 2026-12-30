import { bioVersions, currentBio } from "./bio-version.mjs";
import { referenceStrip, rosterView } from "./comparisons.mjs";
import { interviews } from "./interviews.mjs";
import { readings } from "./readings.mjs";
import archives from "../bio/history.json" with { type: "json" };
import { gunzipSync } from "three/addons/libs/fflate.module.js";
import { index, read, write, populate } from "./registry.mjs";
import { editor, escapeText as e } from "./joint-editor.mjs";
import { importModel } from "./cad-manager.mjs";
const ids = { capture: "secure", reference: "dumper", lowline: "low" };
const games = {
  crystal: "Crystal Caverns",
  beforecore: "beforeCore",
  rebuilt: "REBUILT",
  reef: "REEFSCAPE",
  heist: "Hero Heist",
};
const years = { beforecore: 2027, heist: 2025, reef: 2025, rebuilt: 2026 };
const option = (k, l, v) =>
  `<option value="${e(k)}" ${k === v ? "selected" : ""}>${e(l)}</option>`;
const gameSelect = (current, all = false) =>
  Object.entries(games)
    .map(([k, v]) => option(k, v, current))
    .join("") + (all ? "" : option("other", "Other game", current));
const btn = (key, label, style = "") =>
  `<button type="button" class="hub-action ${style}" data-act="${e(key)}">${label}</button>`;
const link = (key, label, style = "") =>
  `<a class="hub-action ${style}" href="#projects/${e(key)}">${label}</a>`;
const field = (label, key, value, attrs = "") =>
  `<label>${label}<input name="${key}" value="${e(value)}" ${attrs}></label>`;
const uuid = () => crypto.randomUUID();
const title = (f) => games[f.game] || f.custom || "Unassigned";
const gameName = (f) => title(f) + (f.year ? " · " + f.year : "");
const origin = "assets/robots/";
const f3Viewer = "play/Dumper-F3.html";
const inspectLink = (id) =>
  '<a class="hub-action" target="_blank" rel="noopener" href="play/inspect.html?inspect=' +
  encodeURIComponent(id === "bioturret" ? "bioturret-r2" : id) +
  '">Inspect CAD</a>';
const bioArchives = new Map(
  bioVersions.slice(1).map((v) => ["biobean" + v, v]),
);
function projectLinks(v) {
  if (v.legacyF) return btn("tab/reference-f", "Archived project");
  if (bioArchives.has(v.id)) {
    const prefix =
      "play/inspect.html?inspect=biobean&amp;rev=" +
      v.id.slice("biobean".length);
    const modes = [
      ["", "View CAD"],
      ["pair", "Intake"],
      ["seed", "Silo"],
      ["door", "Door"],
      ["climb", "Climb"],
    ];
    if (bioArchives.get(v.id) >= 5.2) modes.push(["battery", "Battery swap"]);
    return modes
      .map(
        ([run, name]) =>
          `<a class="hub-action" target="_blank" rel="noopener" href="${prefix}${run ? "&amp;run=" + run + "&amp;auto=1" : ""}">${name}</a>`,
      )
      .join("");
  }
  if (v.id === "bioturret-r4")
    return inspectLink(v.id) + btn('tab/bioturret','Project') + '<a class="hub-action" target="_blank" rel="noopener" href="play/bioturret-r4/index.html">Assembly &amp; STEP</a>';
  if (v.id === "bioturret-fixed" || v.id === "bioturret") return inspectLink(v.id);
  if (!v.project) return "";
  if (v.id === "summit")
    return inspectLink(v.id) + btn("tab/" + v.project, "Project");
  const cad =
    v.id === "dumper"
      ? '<a class="hub-action" target="_blank" rel="noopener" href="play/inspect.html?inspect=dumper">View CAD</a><a class="hub-action" target="_blank" rel="noopener" href="' +
        f3Viewer +
        '?export=step">Export STEP</a>'
      : btn("tab/cad-" + v.project, "View CAD");
  const service =
    v.id === "biobean"
      ? '<a class="hub-action" target="_blank" rel="noopener" href="play/inspect.html?inspect=biobean&amp;run=battery&amp;auto=1">Battery swap</a>'
      : "";
  return cad + btn("tab/" + v.project, "Project") + service;
}
let catalog;
const browse = {
  mine: { term: "", filter: "", scroll: 0 },
  models: { term: "", filter: "", scroll: 0 },
};
// A saved default can be an older revision. A version search should open the
// matching revision without changing the driver's saved choice.
export function listingVersion(f, scope, term, lib) {
  if (!f.current || (scope === "mine" && f.external && !f.versions.length))
    return;
  const query = term.trim().toLowerCase();
  // Keep the default Playground list focused on external models. Also find
  // named BEAN versions when searched, provided they exist in the roster.
  const searchRoster = scope === "models" && !f.external;
  if (!query) return searchRoster ? undefined : f.current;
  const candidates = searchRoster
    ? f.all.filter((v) => Object.hasOwn(lib, v.id))
    : f.all;
  const exact = candidates.find((v) => v.label.toLowerCase() === query);
  if (exact) return exact;
  if (searchRoster)
    return candidates.find((v) => v.label.toLowerCase().includes(query));
  if (
    [f.name, gameName(f), f.current.label]
      .join(" ")
      .toLowerCase()
      .includes(query)
  )
    return f.current;
  return (
    candidates.find((v) => v.label.toLowerCase().includes(query)) ||
    (f.description?.toLowerCase().includes(query) ? f.current : undefined)
  );
}
export function families(Hub, Studio, lib, state) {
  const { projectCover } = Hub;
  const archivedF = {
    id: "archive-f",
    label: "Dumper F · archive",
    description: "Original editable Dumper F layout in Concept Studio.",
    legacyF: true,
    src: projectCover("archive-f"),
  };
  const data = {};
  const add = (id, name, game, description) =>
    (data[id] = {
      id,
      name,
      game,
      year: years[game],
      description,
      versions: [],
      builtin: [],
      ...state.families[id],
    });
  for (const [k, n, g, d, pic, parts] of Hub.projects) {
    const id = ids[k] || k,
      game = lib[id].game;
    const key = n.startsWith("Lowline") ? "lowline" : id;
    const f =
      data[key] ||
      add(
        key,
        key === "lowline"
          ? "Lowline"
          : key === "dumper"
            ? "Dumper"
            : key === "biobean"
              ? "BioBean"
              : key === "bioturret" ? "BioTurret" : n,
        game,
        d,
      );
    if(k === "bioturret"){
      f.builtin.push({id,label:"BioTurret R2",description:"Original powered hood and shuttle",count:2325,src:projectCover("bioturret-r2"),clips:Hub.clips.filter(c=>c[4]===k&&c[1]==="BioTurret R2")});
      continue;
    }
    f.builtin.push({
      id,
      label: n,
      description: d,
      src: projectCover(k),
      count: parts,
      project: k,
      clips: Hub.clips.filter((c) => c[4] === k),
    });
  }
  if (data.strata)
    data.strata.builtin.push(
      {
        id: "archive-onyx-v2",
        label: "BEAN Onyx V2",
        description: "Spring extension and gated forks · two transfers",
        count: 2483,
        legacyD: "onyx-v2",
        src: projectCover("onyx-v2"),
      },
      {
        id: "archive-onyx-v1",
        label: "BEAN Onyx V1",
        description: "First Onyx · front hooks and three nested stages",
        count: 2142,
        legacyD: "onyx-v1",
        src: projectCover("onyx-v1"),
      },
      {
        id: "sounder",
        label: "Sounder",
        description: "Previous Crystal Caverns robot · cone and ring hand",
        count: 1907,
        legacyD: "sounder",
        src: projectCover("sounder"),
      },
      {
        id: "archive-keystone",
        label: "Keystone",
        description: "Previous Crystal Caverns robot · twin horizontal slides",
        count: 1797,
        legacyD: "keystone",
        src: projectCover("keystone"),
      },
      {
        id: "archive-strata-d",
        label: "Strata D",
        description:
          "Previous Crystal Caverns robot · angled elevator and folding arm",
        count: 1295,
        legacyD: "strata-d",
        src: projectCover("strata-d"),
      },
    );
  data.bioturret?.builtin.push({
    id: "bioturret-fixed",
    label: "BioTurret R2 · Fixed",
    description: "Rigid adapters in place of the turret · aims with the chassis",
    count: 2245,
    src: projectCover("bioturret-fixed"),
  });
  // Preserve the selected revision and saved version indices. R4F has
  // its own assembly viewer and is also a playable beforeCore station.
  if (lib["bioturret-r4"]) data.bioturret?.builtin.push({
    id: "bioturret-r4",
    label: "BioTurret R4F",
    description: "Rotating transfer and shooter with a two-Seed exercise and moving Silo shots.",
    count: 2479,
    project: "bioturret",
    clips: Hub.clips.filter(c=>c[4]==="bioturret"&&c[1]==="BioTurret R4F"),
    src: projectCover("bioturret-r4"),
  });
  data.biobean.builtin.push(
    {
      id: "biobean6.6",
      label: "BioBean v6.6",
      description: "Three pickup bands and one lower magazine belt.",
      count: 2170,
      src: projectCover("biobean-v6.6"),
    },
    {
      id: "biobean6.5",
      label: "BioBean v6.5",
      description:
        "Shared drive with a single central lift band and paired transfer bands.",
      count: 2168,
      src: projectCover("biobean-v6.5"),
    },
    {
      id: "biobean6.4",
      label: "BioBean v6.4",
      description: "Three lift bands and two transfer bands over two idlers.",
      count: 2228,
      src: projectCover("biobean-v6.4"),
    },
    {
      id: "biobean6.3",
      label: "BioBean v6.3",
      description: "Four exposed rollers.",
      count: 2213,
      src: projectCover("biobean-v6.3"),
    },
    {
      id: "biobean6.2",
      label: "BioBean v6.2",
      description: "Four rollers with a ramp.",
      count: 2231,
      src: projectCover("biobean-v6.2"),
    },
    {
      id: "biobean6.1",
      label: "BioBean v6.1",
      description: "Three rollers.",
      count: 2220,
      src: projectCover("biobean-v6.1"),
    },
    {
      id: "biobean6",
      label: "BioBean v6",
      description: "Roller bank.",
      count: 2294,
      src: projectCover("biobean-v6"),
    },
    {
      id: "biobean5.9",
      label: "BioBean v5.9",
      description: "Belt conveyor with driven nose roller.",
      count: 2331,
      src: projectCover("biobean-v5.9"),
    },
    {
      id: "biobean5.8",
      label: "BioBean v5.8",
      description: "Internal drum drive.",
      count: 2330,
      src: projectCover("biobean-v5.8"),
    },
    {
      id: "biobean5.7",
      label: "BioBean v5.7",
      description: "Segmented upper roller.",
      count: 2327,
      src: projectCover("biobean-v5.7"),
    },
    {
      id: "biobean5.6",
      label: "BioBean v5.6",
      description: "Compact belt intake with tapered internal guides.",
      count: 2316,
      src: projectCover("biobean-v5.6"),
    },
    {
      id: "biobean5.5",
      label: "BioBean v5.5",
      description: "Archived full-width drum.",
      count: 2338,
      src: projectCover("biobean-v5.5"),
    },
    {
      id: "biobean5.4",
      label: "BioBean v5.4",
      description: "Archived intake and MK5n drivetrain.",
      count: 2316,
      src: projectCover("biobean-v5.4"),
    },
    {
      id: "biobean5.3",
      label: "BioBean v5.3",
      description: "Guarded Barn drives and padded battery keepers.",
      count: 2472,
      src: projectCover("biobean-v5.3"),
    },
    {
      id: "biobean5.2",
      label: "BioBean v5.2",
      description:
        "Flat 6061 bellypan with forty rail clamps and a rear battery exchange.",
      count: 2120,
      src: projectCover("biobean-v5.2"),
    },
    {
      id: "biobean5.1",
      label: "BioBean v5.1",
      description:
        "Formed bellypan with twelve independent clamps. Battery replacement requires lowering the pan.",
      count: 1973,
      src: projectCover("biobean-v5.1"),
    },
    {
      id: "biobean5",
      label: "BioBean v5",
      description:
        "Guarded pickup, mechanical Barn locks and one independent pan clamp per rail.",
      count: 1941,
      src: projectCover("biobean-v5"),
    },
    {
      id: "biobean4",
      label: "BioBean v4",
      description:
        "Archived MK5n assembly with front guide plates and motor braking.",
      count: 1730,
      src: projectCover("biobean-v4"),
    },
    {
      id: "biobean3",
      label: "BioBean v3.1",
      description:
        "Archived X2i assembly with a flat silicone lift sleeve and four WCP-2291 Barn belts.",
      count: 1683,
      src: projectCover("biobean-v3"),
    },
    {
      id: "biobean2",
      label: "BioBean v2",
      description:
        "Archived two-Seed assembly with pickup, scoring and Barn motion studies.",
      count: 2862,
      src: projectCover("biobean-v2"),
    },
    {
      id: "bio-G",
      label: "BioBean v1 · Rev G",
      description: "Previous guided pickup and climb study",
      count: 1183,
      src: projectCover("bio-G"),
      bioG: true,
    },
    ...archives.map((v) => ({ ...v, src: projectCover(v.id) })),
  );
  const studio = add(
    "studio",
    "Studio concepts",
    "rebuilt",
    "Working layouts, sketches and imported concepts from Concept Studio.",
  );
  for (const m of Object.values(lib)) {
    if (m.group === "BEAN studies" || m.upload) continue;
    const ref = interviews[m.id];
    const f = add(m.id, m.name, m.game, ref?.detail || m.group);
    f.external = true;
    f.builtin.push({
      id: m.id,
      label: m.name,
      description: ref?.detail || m.group,
      src: rosterView(m.id),
    });
  }
  for (const [id, f] of Object.entries(state.families))
    if (!data[id]) data[id] = { ...f, builtin: [] };
  const concepts = Studio.board().list;
  concepts.forEach((c, i) => {
    if (
      c.name === "Dumper F" &&
      c.detail &&
      c.revision === "F" &&
      !state.studio[c.id] &&
      !data.dumper.builtin.some((v) => v.legacyF)
    ) {
      data.dumper.builtin.push({ ...archivedF, studio: i, concept: c });
      return;
    }
    const target =
      (Object.hasOwn(data, state.studio[c.id]) && data[state.studio[c.id]]) ||
      (c.detail ? data.dumper : studio);
    target.builtin.push({
      id: "concept-" + i,
      label: c.name,
      studio: i,
      concept: c,
      description:
        c.reason || c.note || "Concept Studio · " + c.motors + " motors",
    });
  });
  if (!data.dumper.builtin.some((v) => v.legacyF))
    data.dumper.builtin.push({ ...archivedF, concept: Studio.preset(0) });
  if (!concepts.some((c) => c.detail && c.revision === "E"))
    data.dumper.builtin.push({
      id: "archive-e",
      label: "Dumper E",
      src: projectCover("archive-e"),
      description: "Archived assembly · open an editable copy in Studio.",
      archive: true,
      concept: { ...Studio.preset(0), name: "Dumper E", revision: "E" },
    });
  for (const f of Object.values(data)) {
    f.all = [...f.versions, ...f.builtin];
    f.current =
      f.all.find((v) => v.id === f.active) ||
      (f.id === "bioturret" ? f.builtin.find(v=>v.id==="bioturret-r4") : null) ||
      (f.id === "strata" ? f.builtin.find((v) => v.id === "strata") : null) ||
      f.all[0];
  }
  return data;
}
export async function mount(host, { Hub, Studio, tab, glyph, toast, path }) {
  const $ = (q) => host.querySelector(q),
    all = (q) => [...host.querySelectorAll(q)];
  let state,
    rig,
    model,
    closed = false,
    loading = false;
  let archiveUrl;
  const stop = () => {
    closed = true;
    if (archiveUrl) URL.revokeObjectURL(archiveUrl);
    rig?.close();
    host.onclick = null;
  };
  host.cleanup = stop;
  host.className = "hub rg";
  host.innerHTML = '<p class="rg-empty">Opening robot library…</p>';
  catalog ??= await (
    await fetch(new URL("catalog.json", import.meta.url))
  ).json();
  try {
    state = await index();
  } catch {
    state = { rev: 0, families: {}, hidden: [], studio: {} };
    toast("Browser storage is unavailable. Enable it to save changes.");
  }
  if (closed) return;
  const lib = structuredClone(catalog);
  populate(lib, state);
  const data = families(Hub, Studio, lib, state);
  const [page, arg, vkey] = path.split("/");
  const destinations = (
    family,
    game,
  ) => `<nav class="rg-destinations" aria-label="Project destinations">
  <a href="#projects">My robots</a><a href="#projects/models">Playground models</a>
  ${family ? link(family.id, e(family.name) + " versions") : ""}
  ${game && games[game] ? link("rosters/" + game, "Edit roster") : ""}
 </nav>`;
  const head = (title, buttons = "") => {
    if (host.isConnected) {
      document.title = title + " · BEAN Design Workbench";
      const current = document.getElementById("bean-page-name");
      if (current) current.textContent = title;
    }
    return `<div class="hub-head"><h1>${e(title)}</h1><div>${buttons}</div></div>`;
  };
  const primary = link("new", glyph("plus") + "Import robot", "primary");
  const art = (v) =>
    v?.thumb || v?.src
      ? `<img alt="" loading="lazy" src="${e(v.thumb || v.src)}">`
      : v?.concept
        ? Studio.thumb(v.concept)
        : glyph("box");
  const obj = (f) => {
    const { builtin, current, all, external, ...r } = f;
    return r;
  };
  function go(p) {
    location.hash = "projects" + (p ? "/" + p : "");
  }
  function play(id) {
    location.hash = "playground/" + lib[id].game + "/" + id;
  }
  function fail(err) {
    const out = $("#error");
    if (out) {
      out.textContent = err.message;
      out.scrollIntoView({ block: "nearest" });
    } else toast(err.message);
  }
  // Only load a second CAD cover when someone inspects a tile. Keep the
  // version and destination stable even when the current model is an archive.
  function showAlternate(card, version) {
    if (!version.clips?.length || !version.src) return;
    const [key, , title, cover, robot] = version.clips.find(c => c[4] !== "bioturret" || c[3] !== "bioturret") || version.clips[0];
    const src = Hub.projectCover(robot === "bioturret" ? cover : key);
    if (src === version.src) return;
    const stage = card.querySelector(".rg-art");
    const reveal = () => {
      if (stage.dataset.loaded || matchMedia("(prefers-reduced-motion: reduce)").matches ||
          document.documentElement.classList.contains("wb-reduce-motion")) return;
      stage.dataset.loaded = "yes";
      const next = new Image();
      next.alt = "";
      next.className = "rg-motion";
      next.onload = () => {
        const label = document.createElement("span");
        label.className = "rg-detail";
        label.textContent = title;
        label.setAttribute("aria-hidden", "true");
        stage.append(next, label);
        stage.classList.add("has-motion");
      };
      next.onerror = () => delete stage.dataset.loaded;
      next.src = src;
    };
    card.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") reveal();
    });
    card.addEventListener("focus", () => {
      if (card.matches(":focus-visible")) reveal();
    });
  }
  function layoutTools(scope) {
    const tools = document.createElement("div");
    tools.className = "rg-layout";
    tools.setAttribute("role", "group");
    tools.setAttribute("aria-label", "Project layout");
    const key = "bean.project.layout." + scope;
    const grid = $(".rg-grid");
    const set = layout => {
      grid.classList.toggle("rg-list", layout === "list");
      for (const btn of tools.children)
        btn.setAttribute("aria-pressed", String(btn.value === layout));
    };
    for (const [kind, label, path] of [
      ["grid","Grid view","M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"],
      ["list","List view","M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11"]
    ]) {
      const btn = document.createElement("button");
      btn.value = kind;
      btn.title = label;
      btn.setAttribute("aria-label", label);
      btn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
      btn.onclick = () => {
        set(kind);
        try { localStorage.setItem(key, kind); } catch {}
      };
      tools.append(btn);
    }
    $(".rg-filters input").parentElement.append(tools);
    let layout;
    try { layout = localStorage.getItem(key); } catch {}
    set(layout === "list" ? "list" : "grid");
  }
  // Keep full study notes in the version view. The grid gets one short
  // description for each shipped project, independent of custom revisions.
  const projectSummary = {
    strata: "Four intake rollers and dual Limelight 4 mounts.",
    biobean: "Recessed intake guides and two metered Seed pockets.",
    bioturret: "Moving Silo shots with direct aim or lead.",
    summit: "R2 intake and a covered six-Bubble magazine.",
    dumper: "Twin kickers feed a four-wide drum.",
  };
  function listing(scope = "mine") {
    const saved = browse[scope];
    let { term, filter } = saved;
    host.innerHTML =
      head(
        "Robots & projects",
        btn("create", "New concept") +
          link("rosters", glyph("controls") + "Playground rosters") +
          primary,
      ) +
      `<div class="rg-filters">
   <div class="hub-tabs"><a data-scope="mine" href="#projects">My robots</a><a data-scope="models" href="#projects/models">Playground models</a></div>
   <div><input type="search" aria-label="Search robots" placeholder="Search robots and versions" value="${e(term)}"><select aria-label="Filter by game"><option value="">All games</option>${gameSelect(filter)}</select></div></div>
   <div class="rg-grid"></div><p class="rg-browser">${glyph("box")} Uploads, revisions and roster choices are stored in this browser.</p>`;
    layoutTools(scope);
    const redraw = () => {
      $('[data-scope="' + scope + '"]').setAttribute("aria-current", "page");
      const match = Object.values(data)
        .filter((f) => !filter || f.game === filter)
        .map((f) => [f, listingVersion(f, scope, term, lib)])
        .filter(([, v]) => v);
      const rows =
        scope === "mine"
          ? match.sort(
              ([a], [b]) =>
                (b.versions[0]?.created || 0) - (a.versions[0]?.created || 0),
            )
          : match;
      $(".rg-grid").classList.toggle("rg-compact", scope === "models");
      $(".rg-grid").innerHTML =
        rows
          .map(([f, v]) => {
            const path = v === f.current ? f.id : "inspect/" + v.id;
            return `<a class="rg-card" href="#projects/${e(path)}"><div class="rg-art">${art(v)}</div><div class="rg-body">
     <small>${e(gameName(f))}</small><h2>${e(f.name)}</h2><p>${e(projectSummary[v.project] || (v !== f.current && v.description) || f.description || v.description || v.label)}</p>
     <div><span>${e(f.external ? "Playground" : v.label)}</span><b>${f.all.length} version${f.all.length === 1 ? "" : "s"} ${glyph("chevron")}</b></div></div></a>`;
          })
          .join("") ||
        '<div class="rg-empty" role="status">No robots match those filters. <button type="button" class="hub-action" id="clear-filters">Clear filters</button></div>';
      if (scope === "mine")
        all(".rg-card").forEach((card,i) => showAlternate(card, rows[i][1]));
      if ($("#clear-filters"))
        $("#clear-filters").onclick = () => {
          term =
            filter =
            saved.filter =
            saved.term =
            $("input").value =
            $("select").value =
              "";
          saved.scroll = 0;
          redraw();
          $("input").focus();
        };
    };
    $("input").oninput = (ev) => {
      term = saved.term = ev.target.value;
      saved.scroll = 0;
      redraw();
    };
    $("select").onchange = (ev) => {
      filter = saved.filter = ev.target.value;
      saved.scroll = 0;
      redraw();
    };
    $(".rg-grid").onclick = (ev) => {
      if (ev.target.closest(".rg-card")) saved.scroll = window.scrollY;
    };
    redraw();
    if (saved.scroll)
      window.scrollTo({ top: saved.scroll, behavior: "instant" });
  }
  function roster(game) {
    const key = games[game] ? game : "rebuilt",
      rows = Object.values(lib).filter((m) => m.game === key);
    // Select the exact version by robot ID, even for families with a custom default.
    const versions = new Map(
      Object.values(data).flatMap((f) => f.all.map((v) => [v.id, v])),
    );
    host.innerHTML =
      destinations() +
      head("Playground rosters", link("new/" + key, "Import robot")) +
      `<div class="rg-filters"><div class="hub-tabs">${Object.entries(games)
        .map(
          ([k, g]) =>
            `<a href="#projects/rosters/${k}" ${k === key ? 'aria-current="page"' : ""}>${g}</a>`,
        )
        .join("")}</div></div>
   <form class="rg-form rg-roster"><div class="rg-line"><b id="count"></b><span></span>${btn("every", "Show all")}${btn("mine", "Only my robots")}</div>
   <p>Checked versions appear in all six station menus. Hidden selections are replaced when you open Playground. Season simulation uses its own lineups.</p>
   ${[...new Set(rows.map((m) => m.group))]
     .map(
       (group) =>
         `<h3>${e(group)}</h3><div class="rg-options">${rows
           .filter((m) => m.group === group)
           .map(
             (m) =>
               `<label><input type="checkbox" value="${m.id}" ${m.hidden ? "" : "checked"}><span class="rg-art">${art(versions.get(m.id))}</span>${e(m.name)}</label>`,
           )
           .join("")}</div>`,
     )
     .join("")}
   <div class="rg-save"><output id="error"></output><button class="hub-action primary" type="submit">Save roster</button>${btn("launch", "Save & open Playground")}</div></form>`;
    const checks = all(".rg-options input");
    const update = () => {
      const n = checks.filter((t) => t.checked).length;
      $("#count").textContent = n + " of " + rows.length + " available";
      $("#error").textContent = n
        ? ""
        : "Keep at least one robot in this game.";
      all(".rg-save button").forEach((b) => (b.disabled = !n));
    };
    update();
    $("form").onchange = update;
    $("[data-act=every]").onclick = () => {
      checks.forEach((t) => (t.checked = true));
      update();
    };
    $("[data-act=mine]").onclick = () => {
      checks.forEach(
        (t) =>
          (t.checked =
            !!lib[t.value].upload || lib[t.value].group === "BEAN studies"),
      );
      update();
    };
    async function save(launch) {
      const next = {
        ...state,
        hidden: [
          ...state.hidden.filter((id) => lib[id]?.game !== key),
          ...checks.filter((t) => !t.checked).map((t) => t.value),
        ],
      };
      try {
        await write(next);
        state = next;
        if (launch) location.hash = "playground/" + key;
        else toast(games[key] + " roster saved");
      } catch (err) {
        fail(err);
      }
    }
    $("form").onsubmit = (ev) => {
      ev.preventDefault();
      save(false);
    };
    $("[data-act=launch]").onclick = () => save(true);
  }
  async function archived(v, mode) {
    const clips = {
      cad: "View CAD",
      intake: "Intake",
      score: "Scoring",
      door: "Door",
      climb: "Climb",
    };
    const pick = Object.hasOwn(clips, mode) ? mode : "cad";
    host.innerHTML =
      destinations(data.biobean) +
      head(v.label) +
      `<div class="rg-actions">${Object.entries(clips)
        .map(([key, name]) =>
          link(
            "archive/" + v.history + "/" + key,
            name,
            key === pick ? "primary" : "",
          ),
        )
        .join("")}</div>
   <div id="snapshot"><p>Opening archived assembly…</p></div>`;
    const res = await fetch(origin + v.id + ".gz?v=" + v.sha256.slice(0, 12));
    if (!res.ok) throw Error("The archived viewer could not be loaded.");
    const bytes = new Uint8Array(await res.arrayBuffer());
    const html = bytes[0] === 31 ? gunzipSync(bytes) : bytes;
    const hash = Array.from(
      new Uint8Array(await crypto.subtle.digest("SHA-256", html)),
      (b) => b.toString(16).padStart(2, "0"),
    ).join("");
    if (hash !== v.sha256)
      throw Error("The archive failed its integrity check.");
    if (closed) return;
    archiveUrl = URL.createObjectURL(
      new Blob([html], { type: "text/html;charset=utf-8" }),
    );
    $("#snapshot").innerHTML =
      `<iframe title="${e(v.label)}" sandbox="allow-scripts allow-downloads allow-popups" allowfullscreen src="${archiveUrl}#${pick}"></iframe><div class="rg-line"><a class="hub-action" href="${archiveUrl}" download="BioBean-Rev${v.history}.html">Download CAD viewer</a><small>Original release. Historical links inside the viewer may be outdated.</small></div>`;
  }
  let detailId;
  function detail(f, selected) {
    detailId = f.id;
    const active = selected || f.current,
      ref = interviews[active.id],
      r = readings[active.id];
    const preview = (v) =>
      v.id === "dumper"
        ? '<a class="rg-art" target="_blank" rel="noopener" href="play/inspect.html?inspect=dumper" aria-label="View Dumper F3 CAD">' +
          art(v) +
          "</a>"
        : '<div class="rg-art">' + art(v) + "</div>";
    const evidence = ref
      ? `<div class="rg-research"><small>${active.id === "chopshop" ? "CADathon reconstruction" : "Design references"} · Motion needs video verification</small>
  <p>${e(ref.metrics || "Drive and mechanism settings are simulator estimates.")}</p>
  <p><b>Simulator test</b> · ${r.acc} m/s² over the first 0.25 s · ${r.ms} ms to 2 m/s${r.bps ? " · " + r.bps + " BPS over " + r.n + " fuel" : ""}</p>
  <div class="rg-actions">${[
    [ref.btb, "Behind the Bumpers"],
    [ref.source, "Design source"],
    [ref.extra, active.id === "chopshop" ? "Onshape" : "Additional source"],
    [ref.reveal, "Reveal"],
  ]
    .filter(([url]) => url)
    .map(
      ([url, label]) =>
        `<a class="hub-action" target="_blank" rel="noopener" href="${e(url)}">${label} ↗</a>`,
    )
    .join("")}</div></div>`
      : "";
    host.innerHTML =
      destinations() +
      head(
        f.name,
        link("edit/" + f.id, "Edit details") +
          link("add/" + f.id, glyph("plus") + "Add version", "primary"),
      ) +
      `<section class="rg-summary">${preview(active)}<div><small>${e(gameName(f))}</small><h2>${e(active.label)}</h2><p>${e(ref?.detail || (active !== f.current && active.description) || f.description || active.description)}</p>
   ${lib[active.id] && !lib[active.id].hidden ? btn("play/" + active.id, glyph("play") + "Try in Playground", "primary") : ""}
   ${lib[active.id] && !["strata", "summit"].includes(active.id) && !active.created ? '<a class="hub-action" target="_blank" rel="noopener" href="play/inspect.html?inspect=' + encodeURIComponent(active.id) + "&amp;run=" + ({ strata: "intake", sounder: "intake", biobean: "seed" }[active.id] || "check") + '">System check</a>' : ""}
   ${lib[active.id] && !active.project ? inspectLink(active.id) : ""}
   ${active.id === "strata" ? btn("exportOnyx", "Solid STEP") : ""}
   ${projectLinks(active)}
   ${active.id === "dumper" ? '<a class="hub-action" target="_blank" rel="noopener" href="play/inspect.html?inspect=dumper&amp;run=hopper">Full hopper</a>' : ""}
   ${active.id === "summit" ? active.clips.map((c) => btn("tab/" + c[0], glyph("play") + e(c[2]))).join("") : active.clips?.length ? btn("tab/" + active.clips[0][0], glyph("play") + "Animations") : ""}
   ${games[f.game] ? link("rosters/" + f.game, "Edit roster") : ""}</div></section>
   ${referenceStrip(active.id, "", e)}${evidence}<h2 class="rg-heading">Version history <small>${f.all.length}</small></h2><div class="rg-history">${f.all
     .map((v, i) => {
       const m = lib[v.id],
         uploaded = !!v.created;
       return `<div class="rg-version">${preview(v)}<div class="rg-record">
     <div class="rg-line"><h3>${e(v.label)}</h3>${v === f.current ? "<em>Current</em>" : btn("active/" + i, "Make current", "rg-quiet")}</div>
     <small>${[uploaded ? new Date(v.created).toLocaleDateString() : null, v.count ? v.count.toLocaleString() + (["summit", "biobean"].includes(v.id) ? " installed components" : " bodies") : null, uploaded ? v.joints + " joints" : null, m ? (m.hidden ? "Hidden in Playground" : "In Playground") : null].filter(Boolean).join("  ·  ")}</small>
     <p>${e(v.description)}</p>
     <div class="rg-actions">${projectLinks(v)}
     ${(v.clips || []).map((c) => btn("tab/" + c[0], glyph("play") + e(c[2]))).join("")}
     ${v.legacyD ? ["cad", "intake", "handoff", "low", "high", "slot", "gem", "jewel", ...(v.legacyD.startsWith("onyx-") ? ["grip", "linkage"] : []), "climb", ...(v.legacyD === "onyx-v2" ? ["traverse", "summit"] : [])].map((k) => `<a class="hub-action" href="assets/robots/cad-${v.legacyD}.html#${k}">${k.toUpperCase()}</a>`).join("") + '<a class="hub-action" href="assets/robots/' + v.legacyD + '.md">Design record</a>' : ""}
    ${["biobean", "summit"].includes(v.id) ? '<a class="hub-action" href="play/2910/' + (v.id === "summit" ? "lowline" : "biobean") + '.csv" download>Installed intake register</a>' : ""}
    ${v.id === "biobean" || bioArchives.get(v.id) >= 3 ? ["", "-custom"].map((suffix) => `<a class="hub-action" href="play/biobean${v.id === "biobean" ? currentBio : v.id.slice("biobean".length)}${suffix}.csv" download>${v.id === "biobean" ? "Archived host · " : ""}${suffix ? "Custom parts" : "Download BOM"}</a>`).join("") : ""}
    ${v.bioG ? ["cad", "intake", "score", "door", "climb"].map((k) => `<a class="hub-action" target="_blank" href="assets/robots/cad-biobean.html#${k}">${k === "cad" ? "View CAD" : k}</a>`).join("") : ""}
    ${v.history ? link("archive/" + v.history + "/cad", "View CAD") + ["intake", "score", "door", "climb"].map((k, j) => link("archive/" + v.history + "/" + k, glyph("play") + ["Intake", "Scoring", "Door", "Climb"][j])).join("") : ""}
     ${v.archive ? btn("archive", "Open CAD in Studio") : ""}${v.studio != null ? btn("studio/" + v.studio, "Open Studio") : v.legacyF ? btn("archive-f", "Open in Studio") : ""}
     ${v.concept ? btn("scrub/" + i, "Preview motion") + (v.studio != null ? btn("organize/" + i, "Move to robot") : "") : ""}
     ${uploaded ? '<a class="hub-action" target="_blank" rel="noopener" href="play/inspect.html?inspect=' + encodeURIComponent(v.id) + '">Inspect CAD</a>' + link("motion/" + f.id + "/" + v.id, glyph("play") + "CAD & motion") + btn("download/" + i, "Original files") + link("copy/" + f.id + "/" + v.id, "Duplicate") + btn("discard/" + i, "Delete", "rg-quiet") : ""}
     ${m && !m.hidden ? btn("play/" + v.id, "Playground") : m ? link("rosters/" + m.game, "Roster") : ""}
     </div><div id="extra${i}"></div></div></div>`;
     })
     .join("")}</div>`;
  }
  async function edit(f, version, mode) {
    const details = mode === "edit",
      existing = !!f,
      copy = mode === "copy",
      updating = mode === "motion";
    const g = f?.game || (games[arg] ? arg : "rebuilt");
    const formTitle = details
      ? "Edit robot"
      : updating
        ? "CAD & motion"
        : existing
          ? "Add version"
          : "Import robot";
    const locked = f?.builtin.some((v) => !!v.project || !!lib[v.id]);
    host.innerHTML =
      destinations(f, g) +
      head(formTitle) +
      `<form class="rg-form rg-edit">${
        details || !existing
          ? `<div class="rg-meta">${field("Robot name", "name", f?.name || "", 'maxlength="70" required placeholder="Robot name"')}
    <label>Game<select name="game" ${locked ? "disabled" : ""}>${gameSelect(g)}</select></label>${field("Year", "year", f?.year || years[g], 'type="number" required min="1992" max="2100"')}
    <label class="rg-wide" id="other" hidden>Game name<input name="custom" value="${e(f?.custom)}" maxlength="70"></label>
    <label class="rg-wide">Description<textarea name="description" maxlength="1400" placeholder="Strategy, mechanisms and design goals">${e(f?.description)}</textarea></label>
    </div>`
          : `<b>${e(f.name)} · ${e(gameName(f))}</b>`
      }
    ${details && locked ? "<p>Built-in assemblies keep their original game.</p>" : ""}
    ${
      !details
        ? `<div class="rg-meta">${field("Version name", "label", copy ? version.label + " copy" : version?.label || "v" + ((f?.all.length || 0) + 1), 'maxlength="80" required')}
    <label class="rg-span">Revision notes<input name="notes" maxlength="360" value="${e(version?.description || "")}" placeholder="What changed?"></label></div>
    ${version ? "" : `<div class="rg-upload"><label>STEP or STL assembly<input type="file" accept=".step,.stp,.stl" multiple></label><span>Drop files here or choose files. Use a shared origin and units for multiple parts. Up to 120 MB total.</span>${btn("demo", "Try BioBean STEP", "rg-quiet")}</div>`}`
        : ""
    }
    <div id="profile"></div><output id="readout" role="status"></output>
    <div class="rg-editor" hidden></div>
    <div class="rg-save"><output id="error" role="alert"></output>${link(f?.id || "", "Cancel")}<button class="hub-action primary" type="submit" ${details ? "" : "disabled"}>${details ? "Save details" : updating ? "Save changes" : existing ? "Save version" : "Save robot"}</button></div>
    <small>CAD and edits stay in this browser. Keep a copy of your source files.</small></form>`;
    const form = $("form"),
      el = form.elements,
      out = $("#readout"),
      submit = $("[type=submit]");
    const profile = (key, current) =>
      Object.values(catalog)
        .filter((m) => m.game === key)
        .map((m) => option(m.id, m.name, current))
        .join("");
    const game = () => el.game?.value || g;
    function profiles() {
      const key = game();
      if ($("#other")) {
        $("#other").hidden = key !== "other";
        el.custom.required = key === "other";
      }
      const vers = details ? f.versions : [version];
      $("#profile").innerHTML = !games[key]
        ? "<p>CAD and motion preview only. Choose a simulated game to add this robot to a roster.</p>"
        : !vers.length
          ? ""
          : `<div class="rg-profiles">${vers.map((v, i) => `<label>${details ? e(v.label) + " · " : ""}Playground profile<select name="profile${i}">${profile(key, v?.base || f?.current?.base || f?.current?.id)}</select></label>`).join("")}
    <small>Sets drive limits, collision volume, capacity, scoring paths and available motion. Use a profile with the mechanisms you want to drive.</small>
    ${details ? "" : `<label><input type="checkbox" name="visible" ${!updating || !lib[version.id]?.hidden ? "checked" : ""}> Show in ${games[key]} rosters</label>`}</div>`;
    }
    profiles();
    if (el.game)
      el.game.onchange = () => {
        if (years[game()]) el.year.value = years[game()];
        profiles();
      };
    async function load(files) {
      if (loading) return;
      loading = true;
      submit.disabled = true;
      rig?.close();
      rig = null;
      model = null;
      const panel = $(".rg-editor");
      panel.hidden = true;
      panel.innerHTML = "";
      $("#error").textContent = "";
      out.textContent = "Reading assembly…";
      try {
        if (files === "demo") {
          const r = await fetch("play/BioBean-v1.step.gz");
          if (!r.ok) throw Error("Sample unavailable.");
          files = [
            new File(
              [gunzipSync(new Uint8Array(await r.arrayBuffer()))],
              "BioBean-v1.step",
            ),
          ];
          if (el.game) {
            el.game.value = "beforecore";
            el.game.onchange();
          }
        }
        const next = version
          ? await read(version.id)
          : await importModel(files, (s) => (out.textContent = s));
        if (closed) return;
        if (!next)
          throw Error("The saved revision is missing from this browser.");
        if (el.name && !el.name.value)
          el.name.value = next.files[0].name
            .replace(/\.[^.]+$/, "")
            .slice(0, 70);
        out.textContent =
          next.files.map((f) => f.name).join(", ") +
          " · " +
          next.parts.length.toLocaleString() +
          " bodies · " +
          (
            next.parts.reduce((s, p) => s + p.xyz.length, 0) / 9
          ).toLocaleString() +
          " triangles";
        panel.hidden = false;
        rig = editor(panel, next);
        model = next;
        submit.disabled = false;
        if (!version)
          $("#rig-note").textContent = next.traced
            ? "Matched BioBean Rev G. The assembly uses its saved CAD axes and motion paths."
            : next.joints.length
              ? "Review suggested groups and pivots before saving."
              : next.parts.length > 1
                ? "Select moving parts and add a joint. Unassigned parts stay fixed."
                : $("#rig-note").textContent;
      } catch (err) {
        if (!closed) {
          out.textContent = "";
          fail(err);
        }
      } finally {
        loading = false;
      }
    }
    if (!details && !version) {
      const pick = $("[type=file]"),
        area = $(".rg-upload");
      pick.onchange = () => {
        if (pick.files.length) load([...pick.files]);
      };
      area.ondragover = (ev) => {
        ev.preventDefault();
        area.classList.add("over");
      };
      area.ondragleave = () => area.classList.remove("over");
      area.ondrop = (ev) => {
        ev.preventDefault();
        area.classList.remove("over");
        load([...ev.dataTransfer.files]);
      };
      $("[data-act=demo]").onclick = () => load("demo");
    }
    form.onsubmit = async (ev) => {
      ev.preventDefault();
      if (loading || submit.disabled) return;
      const next = structuredClone(state),
        id = f?.id || "robot-" + uuid();
      const record = f ? structuredClone(obj(f)) : { id, versions: [] };
      submit.disabled = true;
      try {
        if (el.name) {
          if (
            !el.name.value.trim() ||
            (game() === "other" && !el.custom.value.trim())
          )
            throw Error("Enter a name for the robot and game.");
          Object.assign(record, {
            name: el.name.value.trim(),
            game: game(),
            year: +el.year.value,
            description: el.description.value.trim(),
            custom: el.custom.value.trim(),
          });
        }
        let key;
        if (details) {
          record.versions.forEach(
            (v, i) => (v.base = el["profile" + i]?.value || null),
          );
        } else {
          if (!model) throw Error("Choose a model first.");
          const label = el.label.value.trim();
          if (
            !label ||
            f?.all.some(
              (v) =>
                v.label.toLowerCase() === label.toLowerCase() &&
                (!updating || v.id !== version.id),
            )
          )
            throw Error("Choose a unique version name.");
          const base = el.profile0?.value || null;
          if (model.parts.length > 1 && model.parts.every((p) => p.joint))
            throw Error("Leave at least one part fixed for the chassis.");
          if (
            model.joints.length &&
            model.joints.some(
              (j, i) =>
                !model.parts.some((p) => p.joint === i + 1) &&
                !model.joints.some((o) => o.parent === i + 1),
            )
          )
            throw Error("Assign parts to each joint or remove unused joints.");
          key = updating ? version.id : "user-" + uuid();
          const saved = {
            id: key,
            base,
            label,
            description: el.notes.value.trim(),
            thumb: rig.thumbnail(),
            created: updating ? version.created : Date.now(),
            count: model.parts.length,
            joints: model.joints.length,
          };
          if (updating)
            record.versions[record.versions.findIndex((v) => v.id === key)] =
              saved;
          else {
            record.versions.unshift(saved);
            record.active = key;
          }
          next.hidden = next.hidden.filter((k) => k !== key);
          if (base && !el.visible.checked) next.hidden.push(key);
        }
        next.families[id] = record;
        for (const k of Object.keys(games)) {
          const models = structuredClone(catalog);
          populate(models, next);
          if (
            !Object.values(models).some(
              (m) => m.game === k && !next.hidden.includes(m.id),
            )
          )
            throw Error(
              "Keep one visible robot in " +
                games[k] +
                ". Update the roster first.",
            );
        }
        await write(next, key, model);
        if (!existing)
          Object.assign(browse.mine, { term: "", filter: "", scroll: 0 });
        toast(details ? "Robot updated" : "Revision saved");
        go(id);
      } catch (err) {
        submit.disabled = false;
        fail(err);
      }
    };
    if (version) await load();
  }
  host.onclick = async (ev) => {
    const action = ev.target.closest("[data-act]")?.dataset.act;
    if (!action) return;
    const [cmd, id] = action.split("/"),
      f = data[detailId],
      v = f?.all[id];
    try {
      if (cmd === "create") Hub.create();
      if (cmd === "play") play(id);
      if (cmd === "tab") tab(id);
      if (cmd === "exportOnyx")
        await window.BeanStep.solid(ev.target.closest("[data-act]"));
      if (cmd === "studio") Hub.choose(+id);
      if (cmd === "archive-f") {
        tab("home");
        Studio.act("latest");
      }
      if (cmd === "archive") {
        tab("home");
        const c = Studio.preset(0);
        c.name = "Dumper E";
        c.revision = "E";
        Studio.commit(() => Studio.append(c), true);
      }
      if (cmd === "organize") {
        const area = $("#extra" + id);
        if (area.firstChild) {
          area.replaceChildren();
          return;
        }
        area.innerHTML = `<div class="rg-line"><label>File this concept under <select>${Object.values(
          data,
        )
          .filter((o) => !o.external)
          .map((o) => option(o.id, o.name, f.id))
          .join(
            "",
          )}</select></label>${btn("move/" + id, "Move", "primary")}</div>`;
      }
      if (cmd === "move") {
        const destination = $("#extra" + id + " select").value,
          next = structuredClone(state);
        if (destination === f.id) return;
        next.studio[v.concept.id] = destination;
        await write(next);
        go(destination);
      }
      if (cmd === "scrub") {
        const area = $("#extra" + id);
        if (area.firstChild) {
          area.replaceChildren();
          return;
        }
        area.innerHTML =
          '<div class="rg-scrub"></div><input type="range" aria-label="Deployment" min="0" max="100" value="0">';
        const slider = area.lastChild;
        slider.oninput = () =>
          (area.firstChild.innerHTML = Studio.thumb(
            v.concept,
            +slider.value / 100,
          ));
        slider.oninput();
      }
      if (cmd === "download") {
        const model = await read(v.id);
        if (closed) return;
        const area = $("#extra" + id);
        area.innerHTML = model.files
          .map((file, n) => btn("file/" + id + "/" + n, e(file.name)))
          .join("");
        if (model.files.length === 1) area.firstChild.click();
      }
      if (cmd === "file") {
        const file = (await read(v.id)).files[+action.split("/")[2]],
          a = document.createElement("a");
        a.href = URL.createObjectURL(file);
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      }
      if (cmd === "active" || cmd === "discard") {
        const next = structuredClone(state),
          record = obj(f);
        if (cmd === "active") record.active = v.id;
        else {
          if (
            !confirm(
              "Delete " +
                v.label +
                " and its CAD files from this browser? This cannot be undone.",
            )
          )
            return;
          record.versions = record.versions.filter((o) => o.id !== v.id);
          if (record.active === v.id) record.active = null;
          next.hidden = next.hidden.filter((o) => o !== v.id);
          if (
            lib[v.id] &&
            !Object.values(lib).some(
              (m) => m.id !== v.id && m.game === f.game && !m.hidden,
            )
          )
            throw Error(
              "Enable another robot for this game before deleting this version.",
            );
        }
        next.families[f.id] = record;
        if (!record.versions.length && !f.builtin.length)
          delete next.families[f.id];
        await write(next, cmd === "discard" ? v.id : null);
        state = next;
        if (!next.families[f.id]) go("");
        else {
          Object.assign(data, families(Hub, Studio, lib, state));
          detail(data[f.id]);
          toast(
            cmd === "discard" ? "Version deleted" : "Current version updated",
          );
        }
      }
    } catch (err) {
      fail(err);
    }
  };
  if (page === "archive" && archives.some((v) => v.history === arg))
    await archived(
      archives.find((v) => v.history === arg),
      vkey,
    );
  else if (page === "models") listing("models");
  else if (page === "inspect") {
    const family = Object.values(data).find((f) =>
      f.all.some((v) => v.id === arg),
    );
    if (family)
      detail(
        family,
        family.all.find((v) => v.id === arg),
      );
    else listing("models");
  } else if (page === "rosters") roster(arg);
  else if (page === "new") await edit(null, null, page);
  else if (
    ["edit", "motion", "copy", "add"].includes(page) &&
    Object.hasOwn(data, arg)
  ) {
    const f = data[arg],
      v = ["motion", "copy"].includes(page)
        ? f.versions.find((v) => v.id === vkey)
        : null;
    if (["motion", "copy"].includes(page) && !v) detail(f);
    else await edit(f, v, page);
  } else if (Object.hasOwn(data, page) && data[page].current)
    detail(data[page]);
  else listing();
}
