// Both the main Workbench and Playground use the same origin. Keep the large
// geometry records off the listing path. Commit a revision and its index together.
let db;
function open() {
  return (db ??= new Promise((resolve, reject) => {
    const req = indexedDB.open("bean.robots.1", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("robot");
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  }).catch((e) => {
    db = null;
    throw e;
  }));
}
export async function read(key) {
  const conn = await open();
  return new Promise((resolve, reject) => {
    const req = conn.transaction("robot").objectStore("robot").get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function index() {
  return (
    (await read("index")) || { rev: 0, families: {}, hidden: [], studio: {} }
  );
}
export async function write(state, key, model) {
  const conn = await open();
  return new Promise((resolve, reject) => {
    const tx = conn.transaction("robot", "readwrite"),
      store = tx.objectStore("robot"),
      q = store.get("index");
    let conflict = false;
    tx.onabort = () =>
      reject(
        Error(
          conflict
            ? "Another tab changed the robot library. Reload before saving."
            : tx.error?.name === "QuotaExceededError"
              ? "Browser storage is full. Free space or use a smaller model."
              : "Could not save robot data. Check available browser storage.",
        ),
      );
    tx.oncomplete = () => {
      state.rev++;
      resolve();
    };
    q.onsuccess = () => {
      if ((q.result?.rev || 0) !== state.rev) {
        conflict = true;
        tx.abort();
        return;
      }
      if (key) {
        if (model) store.put(model, key);
        else store.delete(key);
      }
      store.put({ ...state, rev: state.rev + 1 }, "index");
    };
  });
}
export function populate(lib, state) {
  for (const family of Object.values(state.families)) {
    for (const v of family.versions) {
      const base = lib[v.base];
      if (
        !base ||
        base.game !== family.game ||
        base.upload ||
        !/^user-[a-f0-9-]+$/.test(v.id)
      )
        continue;
      lib[v.id] = {
        ...base,
        id: v.id,
        upload: true,
        mechanism: v.base,
        name: family.name + " · " + v.label,
        group: "My robots",
      };
    }
  }
  for (const m of Object.values(lib)) m.hidden = state.hidden.includes(m.id);
  for (const m of Object.values(lib)) {
    if (!Object.values(lib).some((o) => o.game === m.game && !o.hidden))
      m.hidden = false;
  }
}
export function allowed(slots, game, lib) {
  const choices = Object.values(lib).filter(
    (m) => m.game === game && !m.hidden,
  );
  return slots.map((v, i) =>
    lib[v.id]?.game === game && !lib[v.id].hidden
      ? v
      : { ...v, id: choices[i % choices.length].id },
  );
}
// Preserve the profile ID for all existing mechanism dispatch, including
// cameras, contacts, scoring paths and autonomous routines.
export function instance(m) {
  return m.upload ? { ...m, skinId: m.id, id: m.mechanism } : m;
}
