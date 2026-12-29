// A run is immutable. Reads never replace the current board and errors preserve a session copy.
const StudyStore = (() => {
  let db;
  const session = new Map();
  const open = () =>
    db ||
    (db = new Promise((resolve, reject) => {
      const r = indexedDB.open("bean.study.history", 1);
      r.onupgradeneeded = () => {
        const s = r.result.createObjectStore("studies", { keyPath: "id" });
        s.createIndex("date", "date");
      };
      r.onerror = () => reject(r.error);
      r.onblocked = () => reject(Error("Close other workbench tabs."));
      r.onsuccess = () => {
        r.result.onversionchange = () => {
          r.result.close();
          db = null;
        };
        resolve(r.result);
      };
    }).catch((e) => {
      db = null;
      throw e;
    }));
  const retired = (s) => s?.type === "match" || Studio.retired(s?.concept);
  // A history page displays only 60 rows. Sweep the whole object store once
  // on startup, using one transaction so a failure cannot partially erase it.
  async function purge() {
    const conn = await open();
    await new Promise((resolve, reject) => {
      const tx = conn.transaction("studies", "readwrite");
      tx.oncomplete = resolve;
      tx.onerror = tx.onabort = () => reject(tx.error);
      const cursor = tx.objectStore("studies").openCursor();
      cursor.onsuccess = () => {
        const c = cursor.result;
        if (!c) return;
        if (retired(c.value)) c.delete();
        c.continue();
      };
    });
  }
  if (typeof indexedDB !== "undefined") purge().catch(() => {});
  async function save(snapshot) {
    if (retired(snapshot)) return false;
    session.set(snapshot.id, snapshot);
    try {
      const conn = await open();
      await new Promise((resolve, reject) => {
        const tx = conn.transaction("studies", "readwrite");
        tx.oncomplete = resolve;
        tx.onerror = tx.onabort = () => reject(tx.error);
        tx.objectStore("studies").add(snapshot);
      });
      session.delete(snapshot.id);
      return true;
    } catch {
      return false;
    }
  }
  async function history() {
    let offline = false;
    const rows = new Map(session);
    try {
      const conn = await open();
      await new Promise((resolve, reject) => {
        const cursor = conn
          .transaction("studies")
          .objectStore("studies")
          .index("date")
          .openCursor(null, "prev");
        cursor.onerror = () => reject(cursor.error);
        cursor.onsuccess = () => {
          const c = cursor.result;
          if (!c || rows.size >= 60) return resolve();
          const s = c.value;
          if (
            !retired(s) &&
            (s.version === StudyModel.version || s.version === 3) &&
            s.concept &&
            s.rows?.length
          )
            rows.set(s.id, s);
          c.continue();
        };
      });
    } catch {
      offline = true;
    }
    return {
      rows: [...rows.values()].sort((a, b) => b.date - a.date),
      offline,
    };
  }
  const cell = (v) => {
    let text =
      typeof v === "number"
        ? String(+v.toFixed(5))
        : typeof v === "object"
          ? JSON.stringify(v)
          : String(v ?? "");
    if (typeof v !== "number" && /^[\s]*[=+\-@]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  };
  const csv = (rows) => {
    const keys = Object.keys(rows[0] || {});
    return [
      keys.map(cell).join(","),
      ...rows.map((r) => keys.map((k) => cell(r[k])).join(",")),
    ].join("\r\n");
  };
  function packet(s) {
    const c = s.concept,
      g = s.motion,
      p = StudyModel.presets[s.type],
      v = s.settings;
    const report = [
      "# " + c.name + " · " + p.title,
      new Date(s.date).toISOString(),
      "## Objective",
      s.goal,
      c.reason,
      "## Cases",
      s.method,
      ...s.rows.map(
        (r) =>
          "- " +
          r.name +
          " · " +
          r.score.toFixed(3) +
          " " +
          p.unit +
          (s.type === "burst"
            ? " · " +
              r.groups[0].bps.toFixed(2) +
              " nominal exit BPS · " +
              Math.max(...r.groups.map((g) => g.unfed)).toFixed(2) +
              " worst mean unfed"
            : ""),
      ),
      ...(s.sensitivity
        ? [
            "## Sensitivity",
            s.sensitivity.label +
              " · unchanged leaders from " +
              s.sensitivity.data[s.sensitivity.low].x +
              s.sensitivity.suffix +
              " through " +
              s.sensitivity.data[s.sensitivity.high].x +
              s.sensitivity.suffix +
              " on this grid. See sensitivity.csv for every setting.",
          ]
        : []),
      "## Motion",
      g.pairs
        ? g.pairs +
          " contact candidates including " +
          g.transient +
          " missed by the three quick checks. Inspect them in Studio."
        : "",
      ...g.checks.map(
        (x) =>
          "- " +
          x.label +
          " · " +
          x.value +
          " in at " +
          x.pct +
          "% · " +
          x.margin +
          " in margin",
      ),
      "Planning envelope of " +
        v.height +
        " in high and " +
        v.reach +
        " in beyond the frame. Excludes bumpers. Sampled bounds and potential contacts are estimates only.",
      "## Evidence to review",
      ...s.evidence.items.map(
        (x) => "- " + x.robot + " · " + x.title + " · " + x.id + " · " + x.why,
      ),
      ...s.evidence.guidance.map((x) => "- " + x.id + " · " + x.text),
      "## Decision",
      s.outcome.assessment,
      "## Next test",
      c.risk,
      p.test,
      ...(c.reviewItems || []).map(
        (o) =>
          "- " +
          o.status +
          " · " +
          o.issue +
          " · " +
          o.test +
          " · " +
          (o.result || "No result recorded"),
      ),
      "## Limits",
      "Local model study only. Check the current game manual, parts, actual travel, clearances, mass and loaded performance before fabrication. This package contains concept geometry. Request native assembly work separately.",
    ]
      .filter(Boolean)
      .join("\n\n");
    const text = (x) => new TextEncoder().encode(x);
    return {
      "study.md": text(report),
      "study.json": text(JSON.stringify(s, null, 2)),
      "motion.csv": text(csv(g.samples)),
      "trials.csv": text(csv(s.observations)),
      ...(s.sensitivity
        ? {
            "sensitivity.csv": text(
              csv(
                s.sensitivity.data.map((d) =>
                  Object.fromEntries([
                    [s.sensitivity.label + s.sensitivity.suffix, d.x],
                    ...s.rows.map((r, i) => [r.name, d.scores[i]]),
                    [
                      "Leaders",
                      d.leaders.map((j) => s.rows[j].name).join(" / "),
                    ],
                  ]),
                ),
              ),
            ),
          }
        : {}),
      "parts-inches.csv": text(csv(Studio.output(c))),
      "concept-board.json": text(
        JSON.stringify(
          {
            format: "bean.studio.1",
            referenceRevision: "F",
            list: [c],
            i: 0,
            j: 0,
          },
          null,
          2,
        ),
      ),
    };
  }
  function download(s) {
    try {
      downloadBlob(
        fflate.zipSync(packet(s), { level: 4 }),
        "BEAN-" +
          s.concept.name.replace(/[^a-zA-Z0-9]+/g, "-").slice(0, 45) +
          "-study.zip",
        "application/zip",
      );
    } catch (e) {
      toast("Report export failed. " + e.message);
    }
  }
  return { save, history, download, packet, csv };
})();
