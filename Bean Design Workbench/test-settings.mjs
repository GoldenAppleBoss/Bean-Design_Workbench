// node test-settings.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {readPreferences, savePreference, resetPreferences, graphicsProfile,
  preferenceKey, inspectorKey, themeKey, defaults, inspectorDefaults, choices} from "./src/play/preferences.mjs";

const data = new Map([["bean.studio.1", "board"], ["bean.play.rebuilt", "lineup"]]);
globalThis.localStorage = {
  getItem: k => data.get(k) ?? null,
  setItem: (k,v) => data.set(k,v),
  removeItem: k => data.delete(k),
};
const baseline={...defaults,...inspectorDefaults,theme:"dark",autoplay:true};
assert.deepEqual(readPreferences(),baseline);
data.set(preferenceKey,"broken");
data.set(inspectorKey,JSON.stringify({edges:false,speed:0.5,fit:"invalid",auto:false}));
data.set(themeKey,"light");
assert.deepEqual(readPreferences(),{...baseline,edges:false,speed:0.5,auto:false,autoplay:false,theme:"light"});
for(const [key,value] of Object.entries({...defaults,...inspectorDefaults})) {
  const next = typeof value === "boolean" ? !value : choices[key].find(v=>v!==value);
  assert(savePreference(key,next));
  assert.equal(readPreferences()[key],next);
  assert.equal(savePreference(key,null),false);
}
assert(!savePreference("bean.studio.1","overwrite"));
assert(!savePreference("graphics","Extreme"));
assert(!savePreference("physics","false"));
assert(!savePreference("speed",Infinity));
assert(resetPreferences());
assert.deepEqual(readPreferences(),baseline);
assert.deepEqual([...data],[["bean.studio.1","board"],["bean.play.rebuilt","lineup"]]);
delete globalThis.localStorage;
assert(!savePreference("physics",false));
assert.deepEqual(readPreferences(),baseline);
for(const dpr of [1,1.25,2,3]) {
  const profiles=choices.graphics.map(g=>graphicsProfile(g,dpr));
  assert.equal(profiles[0].antialias,false);
  assert.equal(profiles[0].shadows,false);
  assert.deepEqual(profiles.map(p=>p.shadowSize),[0,768,1536,2048]);
  for(let i=1;i<profiles.length;i++)
    for(const key of ["pixelRatio","cadPixelRatio"])
      assert(profiles[i][key]>=profiles[i-1][key]);
}
const load=n=>fs.readFileSync("dist/play/"+n);
for(const file of ["index.html","simulation.html","inspect.html","play.js","series.js"]){
  const text=load(file).toString();
  if(["index.html","simulation.html"].includes(file)){
    assert.equal(text.includes('data-interactive'),file==="index.html");
    assert(text.includes('data-replay="animation.js?v='));
    assert(text.includes('src="launch.js?v='));
    assert(text.includes('data-live="'+(file==="index.html"?"play":"season")+'.js?v='));
  }
  for(const [,asset,id] of text.matchAll(/([.\w\/-]+\.(?:js|css))\?v=([a-f0-9]{12})/g)){
    assert.equal(createHash("sha256").update(load(asset)).digest("hex").slice(0,12),id,asset);
  }
}
console.log("Settings persistence, reset isolation, four display profiles and viewer cache keys passed.");
