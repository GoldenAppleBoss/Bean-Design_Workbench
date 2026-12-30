// Shared by the shell, the standalone CAD viewer and the field players.
// Keep rendering and playback options separate from saved robots and runs.
export const preferenceKey = "bean.preferences.v1";
export const inspectorKey = "bean.inspector.v1";
export const themeKey = "bean.theme.v2";
export const inspectorDefaults = Object.freeze({
  edges: true, ortho: true, colour: 0, sensitivity: 1, speed: 1,
  loop: false, auto: true, fit: true, tree: true, readouts: true,
});
export const defaults = Object.freeze({
  graphics: "high", advanced: true, physics: true, camera: "Auto", labels: "auto", stats: false,
  units: "in", reduceMotion: false,
});
export const choices = {
  graphics: ["low", "medium", "high", "ultra"],
  camera: ["Auto", "Broadcast", "Top", "Orbit", "Mechanism", "Follow", "Chase", "Driver"],
  labels: ["auto", "on", "off"],
  units: ["in", "mm"],
  sensitivity: [0.55, 1, 1.65],
  speed: [0.1, 0.25, 0.5, 0.75, 1, 1.5, 2],
  colour: [0, 1, 2, 3],
};
function normalize(base, saved) {
  const result = { ...base };
  for (const key of Object.keys(base)) {
    const v = saved?.[key];
    if (choices[key] ? choices[key].includes(v) : typeof v === "boolean")
      result[key] = v;
  }
  return result;
}
export const inspectorSettings = (saved) => normalize(inspectorDefaults, saved);
function load(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch {}
  return {};
}
export function readPreferences() {
  const cad = inspectorSettings(load(inspectorKey));
  let theme = "dark";
  try { if (localStorage.getItem(themeKey) === "light") theme = "light"; } catch {}
  return { ...normalize(defaults, load(preferenceKey)), ...cad, theme, autoplay: cad.auto };
}
// Patch only the changed field. Keep per-view controls and other tabs in sync.
export function savePreference(key, value) {
  try {
    if (key === "theme" && ["light", "dark"].includes(value))
      localStorage.setItem(themeKey, value);
    else {
      const base = Object.hasOwn(defaults, key) ? defaults : inspectorDefaults;
      if (!Object.hasOwn(base, key) || normalize(base, { [key]: value })[key] !== value)
        return false;
      const name = base === defaults ? preferenceKey : inspectorKey;
      localStorage.setItem(name, JSON.stringify({ ...load(name), [key]: value }));
    }
    return true;
  } catch { return false; }
}
export function resetPreferences() {
  try {
    for (const key of [preferenceKey, inspectorKey, themeKey]) localStorage.removeItem(key);
    return true;
  } catch { return false; }
}
export function graphicsProfile(graphics, dpr = globalThis.devicePixelRatio || 1) {
  const scale = Number.isFinite(dpr) && dpr > 0 ? dpr : 1;
  const profiles = {
    low:    [Math.min(1, scale * 0.8), 1, false, 0],
    medium: [Math.min(1.25, scale), Math.min(1.5, scale * 1.25), true, 768],
    high:   [Math.min(1.5, scale), Math.min(2.5, Math.max(1.5, scale)), true, 1536],
    ultra:  [Math.min(2, Math.max(1.5, scale)), Math.min(3, Math.max(2, scale * 1.5)), true, 2048],
  };
  const [pixelRatio, cadPixelRatio, antialias, shadowSize] =
    Object.hasOwn(profiles, graphics) ? profiles[graphics] : profiles.high;
  return { pixelRatio, cadPixelRatio, antialias, shadows: shadowSize > 0, shadowSize };
}
