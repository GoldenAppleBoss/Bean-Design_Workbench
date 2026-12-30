// Embedded alongside the same preferences module used by the standalone viewers.
const WorkbenchSettings = (() => {
  const store = PreferenceStore;
  const presets = [
    ["low","Lighter on the GPU"],
    ["medium","Balanced detail"],
    ["high","Detailed CAD"],
    ["ultra","Maximum detail"],
  ];
  const paths = {
    display:"M3 4h18v13H3zM12 17v4m-5 0h10",
    motion:"M12 3a9 9 0 1 1-9 9m0-7v5h5M10 8l6 4-6 4z",
    cad:"M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10",
    general:"M3 5h5m4 0h9M3 12h10m4 0h4M3 19h3m4 0h11M8 3h4v4H8zM13 10h4v4h-4zM6 17h4v4H6z",
    play:"M7 6h10c4 0 6 12 4 13s-4-3-6-3H9c-2 0-4 4-6 3S3 6 7 6zM6 11h4m-2-2v4m7-1h.2m2-2h.2",
    check:"M5 12l5 5L20 6",
    reset:"M4 6v5h5M4 11a8 8 0 1 1 1 6",
  };
  const icon = name => '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
  // A segmented machined ring illustrates the detail levels. The actual
  // renderer's pixel ratios and shadow maps are read from graphicsProfile.
  function ring(i) {
    const n=[6,10,18,36][i];
    const points=(r,h=0)=>Array.from({length:n},(_,k)=>{
      const a=2*Math.PI*k/n;
      return [(55+Math.cos(a)*r).toFixed(2),(25+h+Math.sin(a)*r*.54).toFixed(2)].join(',');
    });
    const top=points(40),base=points(40,16);
    let sides='';
    for(let k=0;k<n/2;k++) {
      const v=k/(n/2);
      sides+='<polygon points="'+[top[k],top[k+1],base[k+1],base[k]].join(' ')+'" fill="currentColor" opacity="'+(.36+.55*Math.sin((v+.05)*Math.PI)).toFixed(2)+'"/>';
    }
    const rim=(r,h=0)=>'M'+points(r,h).join('L')+'Z';
    return '<svg aria-hidden="true" class="pref-ring" viewBox="0 0 110 70">'+
      (i?'<ellipse cx="55" cy="51" rx="39" ry="14" fill="currentColor" opacity=".1"/>':'')+
      sides+'<path d="'+rim(40)+rim(18)+'" fill-rule="evenodd" fill="currentColor" opacity=".24"/>'+
      '<path d="'+rim(40)+rim(18)+(i>1?rim(34):'')+'" fill="none" stroke="currentColor" stroke-width="1.4"/>'+
      (i===3?'<path d="'+rim(27)+rim(21)+'" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 3"/>':'')+
      '<path d="M'+base.slice(0,n/2+1).join('L')+'" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>';
  }
  const title=(id,text)=>'<h2>'+icon(id)+text+'</h2>';
  const row=(key,label,control,sub='')=>'<label class="pref-row" for="pref-'+key+'"><span>'+label+(sub?'<small>'+sub+'</small>':'')+'</span>'+control+'</label>';
  const toggle=(key,label,sub)=>row(key,label,'<input type="checkbox" role="switch" name="'+key+'" id="pref-'+key+'">',sub);
  function select(key,label,options,sub) {
    return row(key,label,'<select name="'+key+'" id="pref-'+key+'">'+options.map(o=>{
      const [value,text]=Array.isArray(o)?o:[o,o];
      return '<option value="'+value+'">'+text+'</option>';
    }).join('')+'</select>',sub);
  }
  const choices=store.choices;
  const graphics=() => '<div class="pref-presets" role="radiogroup" aria-label="Graphics quality">'+presets.map(([key,desc],i)=>
    '<label><input type="radio" name="graphics" value="'+key+'"><span class="pref-tile">'+ring(i)+'<span><strong>'+key.charAt(0).toUpperCase()+key.slice(1)+'</strong><small>'+desc+'</small></span><span class="pref-mark">'+icon("check")+'</span></span></label>'
  ).join('')+'</div><p id="pref-detail" aria-live="polite"></p>';
  function sync() {
    const p=store.readPreferences(), root=document.documentElement;
    root.dataset.theme=p.theme;
    root.classList.toggle("wb-reduce-motion",p.reduceMotion);
    Workbench.theme(false);
    const host=document.getElementById("wb-settings-page");
    if(!host)return;
    for(const el of host.querySelectorAll("[name]")) {
      if(el.type==="radio")el.checked=el.value===p[el.name];
      else if(el.type==="checkbox")el.checked=p[el.name];
      else el.value=String(p[el.name]);
    }
    const profile=store.graphicsProfile(p.graphics);
    const shadow=profile.shadows?profile.shadowSize+" px match shadows":"Match shadows off";
    host.querySelector("#pref-detail").textContent="CAD "+profile.cadPixelRatio+"×  ·  Field "+profile.pixelRatio+"×  ·  "+shadow+"  ·  Antialiasing "+(profile.antialias?"on":"off");
    host.querySelector("#pref-mode").textContent=p.physics?
      "Live physics runs in the inspector, Playground and Simulation. Driver practice accepts your controls.":
      "CAD uses animated poses. Playground and Simulation show recorded field runs. Driving and new match results are paused.";
    host.querySelector("#pref-mode-link").textContent=p.physics?"Open driver practice":"Watch a recorded run";
    host.querySelector(".pref-live").disabled=!p.physics;
    host.querySelector(".pref-live-note").hidden=p.physics;
  }
  function render() {
    const holder=document.getElementById("view");
    holder.innerHTML=`
      <div id="wb-settings-page">
        <div class="pref-top">
          <div><h1>Settings</h1><p id="pref-status" role="status">Preferences are saved in this browser.</p></div>
          <button type="button" class="pref-reset">${icon("reset")}Restore defaults</button>
        </div>
        <div class="pref-confirm" hidden>Restore all preferences? Your designs, runs and rosters will stay as they are.
          <button type="button" data-answer="no">Cancel</button><button type="button" data-answer="yes">Restore defaults</button>
        </div>
        <div class="pref-panel pref-display">${title("display","Graphics quality")}
          ${graphics()}
        </div>
        <div class="pref-columns">
         <div class="pref-column">
          <div class="pref-panel">
           ${title("motion","Simulation & playback")}
           ${toggle("physics","Physics simulation")}
           <p id="pref-mode" aria-live="polite"></p>
           <a href="#playground/rebuilt/dumper/practice" id="pref-mode-link"></a>
           ${select("speed","Playback speed",choices.speed.map(n=>[n,n+"×"]),"Recordings and CAD motion")}
           ${toggle("auto","Autoplay animations")}
           ${toggle("loop","Loop playback")}
          </div>
          <div class="pref-panel">
           ${title("play","Playground")}
           <p class="pref-live-note">Your match preferences will apply when physics is on.</p>
           <fieldset class="pref-live" aria-label="Live match preferences">
             ${select("camera","Starting camera",choices.camera,"Normal matches")}
             ${select("labels","Robot labels",[["auto","Automatic"],["on","Show"],["off","Hide"]])}
             ${toggle("stats","Performance overlay","Frame rate and physics timing")}
           </fieldset>
          </div>
         </div>
         <div class="pref-column">
          <div class="pref-panel">
           ${title("cad","CAD inspector")}
           ${select("colour","Color by",[[0,"Material"],[1,"Shape source"],[2,"Weight vs sheet"],[3,"Assembly"]],"Where available")}
           ${select("sensitivity","Mouse speed",[[0.55,"Precise"],[1,"Standard"],[1.65,"Fast"]])}
           ${toggle("edges","Show edges")}
           ${toggle("ortho","Parallel projection","Keep parallel lines parallel")}
           ${toggle("fit","Fit model on open")}
           ${toggle("tree","Assembly tree")}
           ${toggle("readouts","Measurement readouts")}
          </div>
          <div class="pref-panel">
           ${title("general","Workspace")}
           ${select("theme","Appearance",[["dark","Dark"],["light","Light"]])}
           ${select("units","Studio units",[["in","Inches"],["mm","Millimeters"]])}
           ${toggle("reduceMotion","Reduce interface motion","Menus and guided transitions")}
          </div>
         </div>
        </div>
        <p class="pref-end">Viewer changes apply when you open a model or match. Reload other tabs to use the new settings.</p>
      </div>`;
    const host=holder.firstElementChild, status=host.querySelector("#pref-status");
    const reset=host.querySelector(".pref-reset"), confirm=host.querySelector(".pref-confirm");
    function finish(success) {
      sync();
      status.classList.toggle("pref-error",!success);
      status.textContent=success?"Saved in this browser":"Storage unavailable. Allow site data to save settings.";
      if(!success)toast(status.textContent);
    }
    host.onchange=e=>{
      const el=e.target;
      if(!el.name)return;
      const value=el.type==="checkbox"?el.checked:
        typeof choices[el.name]?.[0]==="number"?Number(el.value):el.value;
      finish(store.savePreference(el.name,value));
    };
    reset.onclick=()=>{confirm.hidden=false;confirm.querySelector("button").focus()};
    confirm.onclick=e=>{
      const answer=e.target.dataset.answer;
      if(!answer)return;
      if(answer==="yes")finish(store.resetPreferences());
      confirm.hidden=true;
      reset.focus();
    };
    sync();
  }
  function start() {
    sync();
    window.addEventListener("storage",e=>{
      if(!e.key||[store.preferenceKey,store.inspectorKey,store.themeKey].includes(e.key))sync();
    });
  }
  return {render,start,sync};
})();
