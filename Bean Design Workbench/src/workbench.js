// Central navigation and command search. Routes use stable public hashes, never saved file contents.
const Workbench = (() => {
  const layout = [
    [
      "Workspace",
      [
        ["projects", "Robots & projects"],
        ["animations", "Animations"],
        ["playground", "Playground"],
        ["simulation", "Simulation"],
        ["runs", "Agent"],
      ],
    ],
    [
      "Tools",
      [
        ["home", "Concept Studio"],
        ["process", "Design studies"],
        ["robots", "Robot library"],
      ],
    ],
  ];
  const library = [
    ["robots", "Dossiers"],
    ["tree", "Knowledge tree"],
    ["architectures", "Design lessons"],
    ["bench", "Benchmarks"],
    ["binders", "Binders"],
  ];
  const research = [
    ["matrix", "Decision matrix"],
    ["agent", "Evidence search"],
    ["games", "Game context"],
    ["context", "Documents"],
    ["replay", "Videos"],
    ["einstein", "Matches"],
    ["sources", "Sources"],
    ["audit", "Coverage"],
  ];
  const design = [
    ["process", "Design process"],
    ["examples", "Worked studies"],
    ["heist", "Hero Heist"],
    ["architecture", "Architecture"],
    ["explore", "Variations"],
    ["review", "Review"],
    ["cad", "Onshape"],
  ];
  const pages = Object.fromEntries([
    ["settings", "Settings"],
    ["beforecore", "beforeCore"],
    ...layout.flatMap((x) => x[1]),
    ...library.slice(1),
    ...design,
    ...research,
    ...Hub.projects.flatMap(([k, n]) => [
      [k, n],
      ["cad-" + k, n + " · CAD"],
    ]),
    ...Hub.clips.map(([k, n, t]) => [k, n + " · " + t]),
    ["concepts", "My concepts"],
    ["reference-f", "Archived Dumper F"],
    ["create", "Game brief"],
    ["runs", "Saved runs"],
    ["run", "Design run"],
  ]);
  const parent = (t) =>
    t === "reference-f"
      ? "projects"
      : t === "beforecore"
        ? "playground"
        : Hub.projects.some(([k]) => k === t || "cad-" + k === t) ||
            t === "concepts"
          ? "projects"
          : Hub.clips.some(([k]) => t === k)
            ? "animations"
            : library.some(([k]) => k === t)
              ? "robots"
              : design.some(([k]) => k === t)
                ? "process"
                : research.some(([k]) => k === t) ||
                    ["run", "create", "runs"].includes(t)
                  ? "runs"
                  : t;
  const symbols = {
    simulation: '<path d="M2 2v16h16M6 14V9m5 5V5m5 9V2"/>',
    playground:
      '<path d="M6 5h8c3 0 4 5 4.8 9 .5 2-1.6 3-3.1 1.5L13 13H7l-2.7 2.5c-1.5 1.5-3.6.5-3.1-1.5C2 10 3 5 6 5ZM5 9h4M7 7v4m5-1h.1m2-2h.1"/>',
    process: '<path d="m3 6 7-4 7 4-7 4zM3 10l7 4 7-4M3 14l7 4 7-4"/>',
    home: '<path d="m10 1.9 7.4 4v8.2l-7.4 4-7.4-4V5.9zm0 16V10l7-4M3 6l7 4"/>',
    explore:
      '<path d="M5 5v10M5 11c0-4 10 1 10-6"/><circle cx="5" cy="3.5" r="2"/><circle cx="5" cy="16" r="2"/><circle cx="15" cy="3.5" r="2"/>',
    heist: '<path d="M3 17V9m5 8V4m5 13v-6m5 6V2"/>',
    review:
      '<rect x="4" y="3.5" width="12" height="14" rx="2"/><rect x="7" y="2" width="6" height="3" rx="1"/><path d="m7 11 2 2 4-4"/>',
    cad: '<path d="M2 2h16v16H2zM5 15 15 5v10zm-1-9V4h2m-2 6V9m6-5H9"/>',
    agent:
      '<circle cx="8.5" cy="8.5" r="5.8"/><path d="m13 13 4.5 4.5M6 8.5h5m-2.5-2.5v5"/>',
    robots:
      '<rect x="2" y="3" width="4" height="14" rx="1"/><path d="M9 3v14m3-13 3-1 3 13-3 1zM2 7h4"/>',
    create: '<path d="M12 2H4v16h12V6zm0 0v5h4M7 10h5m-5 4h3"/>',
    runs: '<path d="M3 4v5h5m-5.1-.2a7.3 7.3 0 1 1 1.8 6.1M10 6v4l3 2"/>',
    menu: '<rect x="2" y="3" width="16" height="14" rx="2"/><path d="M8 3v14"/>',
    search: '<circle cx="8.5" cy="8.5" r="5.8"/><path d="m13 13 4.5 4.5"/>',
    help: '<circle cx="10" cy="10" r="8"/><path d="M7.6 8a2.5 2.5 0 1 1 4.4 1.5c-.8.9-2 1-2 2.3m0 2.5h.01"/>',
    moon: '<path d="M17.6 12.5A8 8 0 0 1 7.5 2.4a8 8 0 1 0 10.1 10.1Z"/>',
    sun: '<circle cx="10" cy="10" r="4"/><path d="M10 1v2m0 14v2M1 10h2m14 0h2M3.6 3.6 5 5m10 10 1.4 1.4M3.6 16.4 5 15M15 5l1.4-1.4"/>',
    plus: '<path d="M10 3v14M3 10h14"/>',
    close: '<path d="m5 5 10 10M5 15 15 5"/>',
    fit: '<path d="M3 7V3h4m6 0h4v4m0 6v4h-4m-6 0H3v-4"/>',
    play: '<path d="M5 3.5 16 10 5 16.5Z" fill="currentColor"/>',
    pause: '<path stroke-width="3.5" d="M6.7 4v12m6.6-12v12"/>',
    check: '<path d="m3.8 10 4 4 8.6-8.5"/>',
    controls:
      '<path d="M2 6h6m4 0h6M2 14h9m4 0h3"/><circle cx="10" cy="6" r="2"/><circle cx="13" cy="14" r="2"/>',
    export: '<path d="M6 11H3v6h14v-6M10 2v11M6 9l4 4 4-4"/>',
    path: '<path d="M5 5h10a2.5 2.5 0 0 1 0 5H5a2.5 2.5 0 0 0 0 5h10"/><circle cx="4" cy="5" r="1.5"/><circle cx="16" cy="15" r="1.5"/>',
    chevron: '<path d="m5 7.5 5 5 5-5"/>',
    box: '<rect x="2.5" y="2.5" width="15" height="15" rx="3"/><rect x="7" y="7" width="6" height="6" rx=".5"/>',
    pulse: '<path d="M1 11h4l3-7 4 12 3-8 2 3h2"/>',
  };
  symbols.settings = '<circle cx="10" cy="10" r="3"/><path d="M8 3.3 8.7 1h2.6l.7 2.3 1.7.7 2.1-1.1 1.8 1.9-1 2 .7 1.6 2 .5v2.4l-2 .6-.7 1.6 1 2-1.8 1.8-2.1-1.1-1.7.7-.7 2.1H8.7L8 16.9l-1.7-.7-2.1 1.1-1.8-1.8 1-2-.7-1.6-2-.6V8.9l2-.5.7-1.6-1-2 1.8-1.9L6.3 4z"/>';
  symbols.examples = symbols.pulse;
  symbols.architecture = symbols.explore;
  symbols.lowline = symbols.play;
  symbols.climb = symbols.play;
  symbols.capture = symbols.play;
  symbols.projects =
    '<path d="M2 6V4.5A1.5 1.5 0 0 1 3.5 3h4l2 2h7A1.5 1.5 0 0 1 18 6.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 2 15.5V6zm0 2h16"/>';
  symbols.animations =
    '<rect x="2" y="3" width="16" height="14" rx="3"/><path d="m8 7 5 3-5 3Z"/>';
  symbols.runs =
    '<rect x="2" y="6" width="16" height="11" rx="3"/><path d="M10 6V2m-2 0h4M6.8 10v2m6.4-2v2"/>';
  const glyph = (k) =>
    '<svg aria-hidden="true" class="wb-icon" viewBox="0 0 20 20">' +
    (symbols[k] || symbols.box) +
    "</svg>";
  const root = document.documentElement,
    b = document.body;
  function theme(change = true) {
    if (change) {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("bean.theme.v2", root.dataset.theme);
        const select = $("#pref-theme");
        if (select) select.value = root.dataset.theme;
      } catch {
        toast("Theme changed for this session.");
      }
    }
    const dark = root.dataset.theme === "dark",
      el = $("#wb-theme");
    el.innerHTML = glyph(dark ? "sun" : "moon");
    el.setAttribute("aria-pressed", String(dark));
    el.title = dark ? "Switch to light mode" : "Switch to dark mode";
  }
  const mobile = () => matchMedia("(max-width: 860px)").matches;
  function closeMenu() {
    if (!b.classList.contains("menu-open")) return;
    b.classList.remove("menu-open");
    expanded();
    $("#rail-toggle").focus({ preventScroll: true });
  }
  function menu() {
    if (!mobile()) b.classList.toggle("compact");
    else if (b.classList.contains("menu-open")) return closeMenu();
    else b.classList.add("menu-open");
    expanded();
    if (mobile()) $("#tabs [aria-current]")?.focus();
  }
  function expanded() {
    if (!mobile()) b.classList.remove("menu-open");
    const open = mobile() && b.classList.contains("menu-open");
    $(".bean-shell").inert = open;
    $("#rail-toggle").setAttribute(
      "aria-expanded",
      String(mobile() ? open : !b.classList.contains("compact")),
    );
  }
  function visit(k) {
    closeMenu();
    if (
      k === state.tab &&
      ["playground", "simulation", "home", "create"].includes(k)
    )
      return;
    tab(k);
  }
  function active() {
    return parent(state.tab);
  }
  function navigation() {
    const a = active();
    $("#tabs").innerHTML = layout
      .map(
        ([title, items]) =>
          '<div class="nav-group"><span class="nav-label">' +
          title +
          "</span>" +
          items
            .map(
              ([k, label]) =>
                '<button title="' +
                label +
                '" aria-label="' +
                label +
                '" ' +
                (k === a ? 'class="active" aria-current="page"' : "") +
                ' data-route="' +
                k +
                '">' +
                glyph(k) +
                '<span class="nav-text">' +
                label +
                "</span></button>",
            )
            .join("") +
          "</div>",
      )
      .join("");
    $("#tabs").onclick = (e) => {
      const t = e.target.closest("[data-route]");
      if (t) visit(t.dataset.route);
    };
    const mini = $("#mini-nav");
    const tools = layout[1][1].some(([key]) => key === a);
    const short = {
      projects: "Projects",
      home: "Studio",
      process: "Studies",
      robots: "Library",
    };
    const destinations = tools
      ? [layout[0][1][0], ...layout[1][1]]
      : layout[0][1];
    mini.innerHTML = destinations
      .map(
        ([k, n]) =>
          '<button data-route="' +
          k +
          '" aria-label="' +
          (short[k] || n) +
          '" title="' +
          n +
          '" ' +
          (k === a ? 'aria-current="page"' : "") +
          ">" +
          glyph(k) +
          "<span>" +
          (short[k] || n) +
          "</span>" +
          "</button>",
      )
      .join("");
    mini.onclick = $("#tabs").onclick;
    const label =
      layout.flatMap((x) => x[1]).find((x) => x[0] === a)?.[1] || "Workbench";
    $("#crumb-link").textContent = state.tab === a ? "Workbench" : label;
    $("#crumb-link").onclick = () => tab(state.tab === a ? "projects" : a);
    $("#bean-page-name").textContent =
      state.tab === "runs" ? "Agent" : pages[state.tab] || "Workspace";
    $("#bean-page-name").parentElement.classList.toggle(
      "root-crumb",
      state.tab === a,
    );
    document.title = pages[state.tab] + " · BEAN Design Workbench";
    const settings = $("#wb-settings");
    if (state.tab === "settings") settings.setAttribute("aria-current","page");
    else settings.removeAttribute("aria-current");
    b.dataset.page = state.tab;
    expanded();
  }
  function selector() {
    const board = Studio.board();
    return (
      '<select aria-label="Active concept" onchange="Desk.choose(this.value)">' +
      board.list
        .map(
          (c, i) =>
            '<option value="' +
            i +
            '" ' +
            (board.i === i ? "selected" : "") +
            ">" +
            esc(c.name) +
            "</option>",
        )
        .join("") +
      "</select>"
    );
  }
  function openGarage() {
    const host = document.createElement("div");
    host.className = "hub rg";
    host.innerHTML = '<p role="status" class="rg-empty">Opening projects…</p>';
    $("#view").replaceChildren(host);
    const path = location.hash.startsWith("#projects/")
      ? location.hash.slice(10)
      : "";
    import("./play/garage.js?v=ROBOT_MANAGER_HASH")
      .then(
        (manager) =>
          host.isConnected &&
          manager.mount(host, { Hub, Studio, glyph, toast, tab, path }),
      )
      .catch((err) => {
        console.error(err);
        host.textContent = "Robot library could not open. " + err.message;
      });
  }
  function playScreen() {
    const [, game, id, mode] = location.hash.split("/");
    const params = new URLSearchParams();
    if (game) params.set("game", game);
    if (id) params.set("robot", id);
    if (mode === "practice" && game === "rebuilt" && id === "dumper")
      params.set("practice", "1");
    const frame = document.createElement("iframe");
    frame.className = "bean-playground";
    frame.title = "Playground";
    frame.allow = "gamepad; fullscreen";
    frame.allowFullscreen = true;
    frame.src = "play/index.html?" + params;
    $("#view").replaceChildren(frame);
  }
  function projectLinks([key, name, game], clip) {
    const family = name.startsWith("Lowline")
      ? "lowline"
      : key === "reference"
        ? "dumper"
        : key;
    const robot =
      { reference: "dumper", capture: "secure", lowline: "low" }[key] || key;
    const field =
      key === "strata"
        ? "crystal"
        : game === "Hero Heist"
          ? "heist"
          : game.toLowerCase();
    const clips = Hub.clips.filter((c) => c[4] === key);
    const links = [
      ["projects/" + family, "Versions"],
      [key, "Project"],
      ["cad-" + key, "CAD"],
      ...clips.map((c) => [c[0], c[2]]),
      ["playground/" + field + "/" + robot, "Playground"],
    ];
    if (clip) links.unshift(["animations", "All animations"]);
    return links;
  }
  function draw() {
    $("#view")?.firstElementChild?.cleanup?.();
    if (WB.timer) clearTimeout(WB.timer);
    WB.timer = null;
    Studies.leave();
    Studio.leave();
    Heist.leave();
    document.querySelector(".hub-navigation")?.remove();
    navigation();
    const mount = $("#view"),
      t = state.tab,
      group = active();
    WB.mode = group === "runs" ? "agent" : "human";
    const board = Studio.board(),
      c = board.list[board.i];
    try {
      const screens = {
        settings: WorkbenchSettings.render,
        simulation: () => {
          mount.innerHTML =
            '<iframe class="bean-playground" title="Season simulation" src="play/simulation.html" allow="gamepad; fullscreen" allowfullscreen></iframe>';
        },
        beforecore: () => {
          mount.innerHTML =
            '<iframe class="bean-playground" title="Playground" src="play/index.html?game=beforecore" allow="gamepad; fullscreen" allowfullscreen></iframe>';
        },
        playground: playScreen,
        home: Studio.start,
        process: Studies.render,
        examples: Studies.examples,
        explore: Desk.explore,
        heist: Heist.render,
        lowline: LowlineStudy.render,
        climb: ClimbStudy.render,
        capture: CaptureStudy.render,
        architecture: Architecture.render,
        relay: RelayStudy.render,
        create: createBrief,
        runs: runLibrary,
        run: renderRun,
        "reference-f": () => showExample(),
        review: () => {
          reviewScreen();
          const h = $(".workspace-heading");
          h.querySelector("h1").textContent = "Design review";
          h.querySelector("p").textContent =
            "Log decisions for a concept or review a full recommendation.";
          h.insertAdjacentHTML(
            "afterend",
            Desk.meeting() + Evidence.cadPanel(c),
          );
          if (!REVIEW.document) $(".review-empty")?.remove();
        },
        cad: () => {
          mount.innerHTML =
            heading(
              "Onshape assembly",
              "Prepare a native assembly request and inspect the returned evidence.",
              selector(),
            ) + Native.panel(c);
        },
        tree: LibraryUI.tree,
        matrix: LibraryUI.matrix,
        robots,
        architectures,
        bench,
        games,
        binders,
        context,
        replay,
        einstein,
        sources,
        audit: auditWithExpansion,
        agent,
        ...Hub.screens,
        projects: openGarage,
      };
      screens[t]();
      const clip = Hub.clips.find(([k]) => k === t);
      const project = Hub.projects.find(
        ([k]) =>
          k === t ||
          "cad-" + k === t ||
          clip?.[4] === k ||
          (t === "reference-f" && k === "reference"),
      );
      const choices =
        group === "robots"
          ? library
          : group === "process"
            ? design
            : group === "runs" && t !== "runs"
              ? [
                  ["runs", "Saved runs"],
                  ...research,
                  ...(t === "create" ? [["create", "Game brief"]] : []),
                ]
              : null;
      if (choices || project) {
        const bar = document.createElement("nav");
        bar.className = "hub-navigation";
        bar.setAttribute(
          "aria-label",
          project ? project[1] + " views" : pages[group] + " views",
        );
        if (project) {
          const links = projectLinks(project, clip);
          bar.innerHTML =
            '<div class="hub-tabs">' +
            links
              .map(
                ([route, title]) =>
                  '<a href="#' +
                  route +
                  '"' +
                  (route === t ? ' aria-current="page"' : "") +
                  ">" +
                  title +
                  "</a>",
              )
              .join("") +
            "</div>";
        } else bar.innerHTML = Hub.tabs(choices, t);
        mount.before(bar);
      }
    } catch (e) {
      console.error(e);
      Studio.leave();
      mount.innerHTML =
        '<section class="panel"><h2>This view could not open</h2><p>' +
        esc(e.message) +
        '</p><div class="actions"><button class="btn" onclick="render()">Retry</button><button class="btn" onclick="tab(\'home\')">Open Studio</button></div></section>';
    }
  }
  function go(t, record = true) {
    if (!Object.hasOwn(pages, t)) return;
    if (t !== "create" && state.tab === "create" && $("#brief-form"))
      captureBrief();
    if (
      !b.dataset.page ||
      (state.tab !== t && (state.tab === "home" || t === "home"))
    )
      b.classList.toggle("compact", t === "home");
    closeMenu();
    state.tab = t;
    state.query = "";
    const hash = "#" + (t === "home" ? "studio" : t === "run" ? "runs" : t);
    if (record && location.hash !== hash) history.pushState(null, "", hash);
    draw();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function route() {
    const key = location.hash.slice(1);
    if (key.startsWith("image=")) return;
    if (key.startsWith("tree/")) return go("tree", false);
    if (key.startsWith("projects/")) return go("projects", false);
    if (key.startsWith("playground/")) return go("playground", false);
    if (key === "squad") Heist.squadPane();
    if (key && !["studio", "squad"].includes(key) && !Object.hasOwn(pages, key))
      history.replaceState(null, "", "#projects");
    go(
      key === "studio"
        ? "home"
        : key === "squad"
          ? "heist"
          : Object.hasOwn(pages, key) && key !== "run"
            ? key
            : "projects",
      false,
    );
  }
  // Palette results store callbacks in memory. User labels and file contents are never executable.
  let results = [],
    index = 0,
    session = 0;
  function search() {
    const dlg = $("#wb-palette");
    if (dlg.open) return;
    dlg.innerHTML =
      '<div class="wb-query">' +
      glyph("search") +
      '<input type="search" placeholder="Tools, concepts, teams, mechanisms…" aria-label="Search tools and research" autocomplete="off"><kbd>Esc</kbd></div><div class="wb-hits"></div>';
    const box = dlg.querySelector("input"),
      out = dlg.querySelector(".wb-hits"),
      stamp = ++session;
    const item = (title, hint, act, icon = "box") => ({
      title,
      hint,
      act,
      icon,
    });
    const list = [
      ...Object.entries(pages)
        .filter(([k]) => k !== "run")
        .map(([k, label]) => item(label, "Tool", () => visit(k), k)),
      item("Agent", "Workspace", () => tab("runs"), "runs"),
      item("Driver practice", "Dumper F3 · 30 seconds", () => {
        location.hash = "playground/rebuilt/dumper/practice";
      }, "playground"),
      item("3v3 captaincy", "Hero Heist", () => Heist.open(), "heist"),
      item("Mechanism search", "Archive", () => Desk.go("sources"), "search"),
      item(
        "Study history",
        "Design process",
        () => {
          tab("process");
          Studies.history();
        },
        "runs",
      ),
      item("Toggle dark mode", "Appearance", theme, "moon"),
      item("Quick guide", "Help", help, "help"),
      ...Studio.board().list.map((c, k) =>
        item(
          c.name,
          "Concept",
          () => {
            tab("home");
            Studio.choose(k);
          },
          "home",
        ),
      ),
    ];
    const robots = DB.robots.map((r) =>
      item(
        r.id + " · " + r.team_name,
        "Dossier",
        () => openDossier(r.id),
        "robots",
      ),
    );
    function use(i) {
      const found = results[i];
      if (found) {
        dlg.close();
        found.act();
      }
    }
    function show() {
      const q = box.value.toLowerCase().trim(),
        terms = q.split(/\s+/),
        match = (x) => terms.every((v) => x.title.toLowerCase().includes(v));
      results = [...list, ...robots].filter(match);
      if (q && q.length >= 2) {
        const leads = Evidence.records
          .filter((x) =>
            terms.every((v) =>
              (x.title + " " + x.robot).toLowerCase().includes(v),
            ),
          )
          .slice(0, 16);
        results.splice(
          Math.min(results.length, 8),
          0,
          ...leads.map((x) =>
            item(
              x.title,
              x.robot,
              () => {
                location.hash = "tree/" + encodeURIComponent(x.id);
              },
              "search",
            ),
          ),
        );
        results.splice(
          Math.min(list.filter(match).length, 5),
          0,
          item(
            "Search mechanisms for “" + box.value.slice(0, 80) + "”",
            "All records",
            () => Desk.lookup(box.value),
            "search",
          ),
        );
      }
      index = 0;
      out.innerHTML = results
        .slice(0, 42)
        .map(
          (x, i) =>
            '<button data-index="' +
            i +
            '" ' +
            (i ? "" : 'class="selected"') +
            ">" +
            glyph(x.icon) +
            "<span>" +
            esc(x.title) +
            "</span><small>" +
            esc(x.hint) +
            "</small></button>",
        )
        .join("");
      out.scrollTop = 0;
    }
    dlg.onkeydown = (e) => {
      if (e.key === "Enter" && e.target === box) {
        e.preventDefault();
        use(index);
        return;
      }
      if (["ArrowDown", "ArrowUp"].includes(e.key) && out.children.length) {
        e.preventDefault();
        out.children[index].classList.remove("selected");
        index =
          (index + (e.key === "ArrowDown" ? 1 : -1) + out.children.length) %
          out.children.length;
        out.children[index].classList.add("selected");
        out.children[index].scrollIntoView({ block: "nearest" });
      }
    };
    out.onclick = (e) => {
      const el = e.target.closest("[data-index]");
      if (el) use(+el.dataset.index);
    };
    box.oninput = show;
    show();
    dlg.showModal();
    box.focus();
    if (Plan.local())
      Plan.list()
        .then((rows) => {
          if (session === stamp && dlg.open) {
            list.push(
              ...rows.map((r) =>
                item(r.title, "Saved run", () => openRun(r.id), "runs"),
              ),
            );
            show();
          }
        })
        .catch(() => {});
  }
  function help() {
    const d = $("#wb-guide");
    d.innerHTML = `<div class="wb-line"><h2 id="wb-guide-title">Workbench guide</h2><button aria-label="Close guide" onclick="this.closest('dialog').close()">${glyph("close")}</button></div>
   <h3>Find your work</h3><p>Robots &amp; projects contains assembled robots and your Studio concepts. Animations opens the motion players. Agent groups game briefs, saved runs and evidence search.</p><h3>Inspect a concept</h3><p>Choose a concept on Design process. Drag to orbit or scrub deployment. Run a study to compare the modeled cases and save a dated result. Each study records assumptions, sources, sampled bounds and a proposed next test.</p>
   <h3>Inspect a completed study</h3><p>Open Dumper F3 in Robots &amp; projects for the current model and motion tests. Worked studies retains the archived Dumper F and pivot arm results. Open What if to see where a ranking changes. Choose Open as branch to make an editable copy.</p>
   <h3>Start from a manual</h3><p>Open Game brief, add the manual and download the independent task. Attach it in ChatGPT, then import the reply. The first pass stays separate from team concepts and archive research. Review the proposed priorities before the next pass.</p>
   <h3>Finish a design</h3><p>Branch a concept in Studio, pin evidence in Variations and log measured results in Review. Onshape prepares a modeling package and checks a returned assembly record. An authorized modeler builds the assembly in Onshape.</p>
   <h3>Shortcuts</h3><p><kbd>Ctrl K</kbd> Search &nbsp; <kbd>Esc</kbd> Close &nbsp; <kbd>D</kbd> Duplicate in Studio &nbsp; <kbd>F</kbd> Fit &nbsp; <kbd>C</kbd> Compare</p>
   <p>Data stays in this browser. Use Studio exports, study reports and saved run backups before switching devices.</p><div class="actions"><button class="btn" onclick="this.closest('dialog').close();showSetup()">ChatGPT setup</button><button class="btn primary" onclick="this.closest('dialog').close();tab('create')">Game brief</button></div>`;
    d.showModal();
  }
  function start() {
    tabs = navigation;
    tab = go;
    render = draw;
    $("#rail-toggle").innerHTML = glyph("menu");
    $("#wb-help").innerHTML = glyph("help") + "<span>Quick guide</span>";
    $("#wb-search").innerHTML =
      glyph("search") + "<span>Search</span><kbd>Ctrl K</kbd>";

    const settings = document.createElement("button");
    settings.id = "wb-settings";
    settings.title = "Settings";
    settings.setAttribute("aria-label", "Settings");
    settings.innerHTML = glyph("settings");
    settings.onclick = () => {
      if (state.tab === "settings") return;
      const form = $(".rg-form");
      if (form && (form.querySelector(".rg-editor:not([hidden])") ||
          [...form.querySelectorAll("input,textarea")].some(el => el.value !== el.defaultValue)) &&
          !confirm("Leave this page? Unsaved robot details will be lost.")) return;
      go("settings");
    };
    $("#wb-theme").before(settings);
    WorkbenchSettings.start();
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]"))
        closeMenu();
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        search();
      }
    });
    for (const d of [$("#wb-guide"), $("#wb-palette")])
      d.onclick = (e) => {
        if (e.target === d) {
          const r = d.getBoundingClientRect();
          if (
            e.clientX < r.x ||
            e.clientX > r.right ||
            e.clientY < r.y ||
            e.clientY > r.bottom
          )
            d.close();
        }
      };
    window.addEventListener("message", (ev) => {
      if (
        ev.origin !== location.origin ||
        ev.source !== document.querySelector(".bean-playground")?.contentWindow
      )
        return;
      const { type, path, game, id } = ev.data || {};
      if (
        type === "bean-robot" &&
        typeof id === "string" &&
        /^[\w-]+$/.test(id)
      )
        location.hash = "projects/inspect/" + id;
      if (
        type === "bean-manager" &&
        ["rosters", "new"].includes(path) &&
        ["heist", "rebuilt", "beforecore", "reef", "crystal"].includes(game)
      )
        location.hash = "projects/" + path + "/" + game;
    });
    window.addEventListener("popstate", route);
    window.addEventListener("resize", expanded);
    if (location.hash.startsWith("#image=")) go("process", false);
    else route();
  }
  return { start, menu, search, theme, help, glyph, selector, projectLinks };
})();
