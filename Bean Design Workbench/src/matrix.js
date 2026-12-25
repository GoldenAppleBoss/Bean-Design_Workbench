// Stable order is intentional. Keep touchpoints and executable lookup rules together.
const Matrix=(()=>{
 const principles=[
  'The actual manual and binding brief govern. Reject illegal poses, dedicated yaw turrets, pneumatics and support-only architectures. Chassis aiming and justified elevation are separate decisions.',
  'Design for a primary contributor. Preserve independent scoring and repeatable ranking points (RP) with weak partners. Evaluate elimination wins separately. Respect the stated build profile, staffing and practice time.',
  'Maximize useful legal output over the whole window. Model supply, acquisition, transit, possession, feed, release, recovery and denial. Extra speed or accuracy only earns credit if it changes the outcome.',
  'Start with the simplest complete path. Charge every extra motion, handoff and raised load for integration, access, service and failure recovery. Buy complexity only for a demonstrable advantage.',
  'Separate observations, team claims and assumptions. Try geometry and short calculations first. Reserve physical trials for uncertainties that could reverse the choice.'
 ];
 const gates=[
  ['Understand the game','Read every manual page and diagram. Inventory scoring, enabling, denial, autonomous, endgame and RP prerequisites. Cite rule and page, target, time, dependencies and proposed priority per ID.',
   'Use only the manual, filtered brief, binding limits and current answers. Keep historical solutions and owner concepts out.',
   'Compare two strategies and physically distinct tentative layouts. Save the baseline. Stop for human priorities. Resolve missing rules or conflicting dependencies before research.'],
  ['Maximize approved priorities','Reopen the baseline. Evaluate every must and should against supply, deadlines, partner loss and opponent response. Read owner feedback now. Keep a control and compare low direct and raised routes on equal terms.',
   'Open the map by task. Read the original game, two independent mechanism records where available, sibling fields, versions, limitations and actual figures. Search beyond the short list. Record adaptation, rival, failure condition and reversal threshold.',
   'Submit 4–6 distinct complete concepts for the team to choose from. If none covers all musts, reopen priorities or the premise. Stop before detailing.'],
  ['Integrate the chosen robot','Keep the approved ID. Trace piece orientation and ownership from first to last contact. Assign task IDs, bodies, poses, drives and interfaces. Check swept envelope, loaded stability, battery access and reverse clearing.',
   'Reopen selected and rival packets at each handoff. Inspect interface_ports, physical_studies, version changes and source_review. Treat missing geometry as unknown. Compare the same-tool route.',
   'Submit the master, sketch and integration checks for approval. Return to concept selection if the path, reach or service access fails.'],
  ['Check engineering margins','Use approved geometry and pose files. Bound each drive with units, nominal and adverse loads, current, slip, feed recovery and cycle time. Reprice the weak-partner case. The browser runs the solver.',
   'Check published_parameters, publication versions, interfaces and failure reports against operating conditions. Record the actual input source and an independent estimate. Avoid copying historical settings.',
   'Stop for engineering review. Reopen layout for a collision or failed margin. Reopen strategy if a limit changes the best scoring route.'],
  ['Challenge and release','Audit every must against approved actions, actual bodies, poses, calculations and human decisions. Reprice the strongest rival. State the smallest remaining test and the change that would reverse the choice.',
   'Verify exact mechanism IDs, version, source, observed feature and adaptation against the original packet. Recheck conflicting revisions, negative evidence and every claimed image. Record unresolved gaps.',
   'Hold for unresolved blockers or changed assumptions. Otherwise release one coherent recommendation with diagram, CAD, calculations and decisions.']
 ].map(([title,doThis,library,exit],i)=>({pass:i+1,title,doThis,library,exit}));
 const order=[
  'Use confirmed priorities only. Must requires a supported path. Research each should and explain exclusions. Consider could only after protecting higher priorities. Skip omit. Reopen an omitted prerequisite before proceeding.',
  'For each option use the same time, supply, partners and opponents. Count legal cycles plus credited partial deliveries. Test at least two orders or operating conditions. Compare scoring during endgame with the time and practice lost to climbing.',
  'Compare normal, weak, offline and counter cases with and without BEAN. Record marginal RP, solo thresholds, score margin and playoff utility. If the game lacks RP use the documented outcome proxy. Keep scenarios separate.',
  'Remove infeasible options first. Respect explicit owner ordering. Otherwise shortlist by dominance on approved targets, marginal RP in each case and playoff performance. An option must be no worse on every measure and better on at least one to dominate.',
  'For equivalent outcomes favor fewer handoffs, then fewer independent motions, then lower service burden. Keep tradeoffs visible for human choice. For a consequential unknown, request a specific fact or test. Never break a technical tie by team rank.'
 ];
 const rule=(id,when,patterns,records,why,limit,test)=>({id,when,patterns,records:records.map(r=>r+':construction'),why,limit,test});
 const rules=[
  rule('orient','Passively align a game piece',[/\b(passive\w*|self |auto ?align\w*|without (?:an? )?(?:extra )?(?:motor|actuator)|unpowered|gravity)/,/\b(orient\w*|align\w*|autoalign\w*|cent(?:er|re)\w*|straighten\w*|funnel\w*)/,/\b(gamepieces?|piece\w*|ball\w*|football\w*|object\w*|intake|coral|tube\w*|note\w*|cone\w*|cargo|roller\w*|feed\w*|funnel\w*|puck\w*|cube\w*|ring\w*|disc\w*|orientation|passive alignment|passively align)\b/],
   ['study6-2025-2481','study6-2025-3005','tech-c3e9d55e9042421508-123'],
   '2025 coral handling pairs a passive guide wall with driven contact. Compare the serializer rebuild that switched to powered flaps, then 2024 wedges.',
   'Passive guides can coexist with powered rollers. Field alignment and piece alignment solve different problems.',
   'Sweep entry yaw, offset, wear and speed. Reject the guide if a stable wrong pose persists or recovery misses the cycle target.'),
  rule('irregular','Football or irregular foam piece',[/\b(foot ?balls?|rugby|oblong|ovoid|ellipsoid\w*|irregular|non ?regular|non ?spherical|asymmetric(?:al)?|odd(?:ly)? shaped|foam rings?|notes?\b.*(?:shoot|intake|launch)|(?:shoot|intake|launch)\w*\b.*notes?|tor(?:us|oid\w*))\b/,/\b(foam|foot ?balls?|rugby|balls?|notes?|rings?|tor(?:us|oid\w*))\b/],
   ['study6-2024-604','tech-a2221ee1dc5a83c0f2-96','tech-c3e9d55e9042421508-123'],
   '2024 Note mechanisms center a compliant piece and separate staging from asymmetric launch contact.',
   'The Note is a ring. A football changes contact radius and can tumble. Transfer the staging principle only. Exclude turret aiming.',
   'Vary long-axis orientation and compression. Measure slips, stalls and exit spread against the allowable scoring window.'),
  rule('light','Shoot small, lightweight balls',[/\b(ball\w*|sphere\w*|fuel|spherical|projectile\w*)\b/,/\b(small|tiny|mini\w*|light\w*|fuel)\b/,/\b(shoot\w*|sh[oa]ts?|launch\w*|fir[eis]\w*|toss\w*|throw\w*|projectile\w*|volley\w*)/],
   ['physical-2026-2910-rebuild-launch','physical-2026-1678-tunnel','physical-2026-2910-rebuild-floor'],
   '2026 Fuel paths compare a broad drum feed with an accelerating J-path. Check the scoring window before adding lanes.',
   'One piece type does not imply unlimited possession. For a one-at-a-time cap isolate launch and recovery, skip bulk storage.',
   'Bound legal delivered hits by supply, feed and recovery at sufficient accuracy. Compare the first and last releases under sag.'),
  rule('bulk','Bulk storage or burst feed',[/\b(hopper\w*|burst\w*|bps|bulk|volley\w*|high throughput|fuel|balls per second|multi ball)\b/],
   ['physical-2026-2910-rebuild-floor','study6-2026-7769','physical-2026-1678-floor'],
   'Compare 2026 floor width, passive flow and service access under uneven loading.',
   'Check the possession cap and whether collection can continue while firing.',
   'Simulate the final few pieces, an off-center load and a blocked lane. Compare sustained hits with available supply.'),
  rule('cargo','Control or reject round cargo',[/\b(cargo|spheres?|balls?|spherical)\b/],
   ['tech-786e3d5aabeae7d675-33','tech-f93f8ab32955ff8090-78'],
   '2022 cargo guides and serialization address centering and individual ownership.',
   'Recheck size, compression, identification rules and allowed inventory.',
   'Try simultaneous arrivals and a stopped transfer. Check for wedging and time to clear.'),
  rule('panel','Handle a panel or a second dissimilar piece',[/\b(hatch\w*|panels?|flat dis[ck]\w*|two (?:different |dissimilar )?(?:game )?piece types|dual piece)\b/],
   ['history-2019-254-note-3','history-2019-1678-note-1'],
   '2019 hatch and cargo tools compare a shared contact path with separate retention features.',
   'Confirm a usable opening or edge. Exclude pneumatic actuation.',
   'Check retention during braking and the cost of switching pieces or dropping one.'),
  rule('cone','Manipulate cones or multiple grips',[/\b(cones?|mixed shapes?|multi piece|shared (?:hand|grip|tool))\b/],
   ['tech-1b0b189d42a421199e-83','study6-2023-5940'],
   'Compare 2023 articulated contacts and passive cone orientation.',
   'Shared tooling can compromise entry width, pose coverage and reach.',
   'Trace each pose separately. Reject a shared tool if either required path fails.'),
  rule('cube','Turn or lift a box',[/\b(cubes?|boxes|box|cuboid\w*|crates?)\b/],
   ['history-2018-254-note-2','history-2018-148-note-2','history-2018-1678-note-2'],
   '2018 cube paths compare reversible wrists, capture orientation and pass-through scoring.',
   'Verify face friction, corner clearance and loaded reach.',
   'Compare diagonal pickup, front and rear placement and loaded tip margin.'),
  rule('reach','Place at height',[/\b(reach\w*|elevat\w*|high (?:node|placement|goal)|reef|l[234]|level [234]|telescop\w*|coral|algae)\b/],
   ['study6-2025-604','study6-2023-2910'],
   'Compare 2025 guided placement with a compact 2023 telescoping package.',
   'Required heights, stiffness and end-effector loads must come from this game.',
   'Check deflection at full reach, low transit clearance and off-axis release.'),
  rule('climb','Capture and climb',[/\b(climb\w*|cage\w*|hang\w*|ascen\w*|winch\w*|traversal)\b/],
   ['tech-cb12c402d721aad7df-65','tech-a2221ee1dc5a83c0f2-98'],
   'Compare 2025 guided cage capture and 2024 hook engagement against continued scoring.',
   'Load paths, allowable contacts and endgame timing are field-specific.',
   'Compare a missed latch, recovery time and stability against the RP threshold.'),
  rule('ground','Capture from the floor',[/\b(acquir\w*|pick ?up|collect\w*|intake\w*|captur\w*)/,/\b(floor|ground|bumper)\b/],
   ['physical-2026-1678-intake','study6-2024-2075'],
   'Compare a protected collector with a compliant bumper entrance.',
   'Recheck current bumper rules, leading edge geometry and compliance.',
   'Sweep lateral offsets and braking at approach speed. Inspect rebound and damage risk.'),
  rule('drive','Drive, defend or cross terrain',[/\b(drivetrain|swerve|chassis|mobility|defen\w*|terrain|trench|ramp\w*|bumps?)\b/],
   ['study6-2026-2481','tech-786e3d5aabeae7d675-32'],
   'Compare loaded clearance and gearing with a simpler drive choice.',
   'Check current mass, obstacles, steering needs and field access.',
   'Measure loaded round-trip time, traction and recovery on a contested route.'),
  rule('control','Autonomy, sensing or fallback',[/\b(autonomous|auto(?! align)|vision|odometry|localiz\w*|sensors?|aim\w*|fallback)\b/],
   ['tech-6d8168bcbb62d71a38-7','tech-c3e9d55e9042421508-126'],
   'Compare 2026 readiness gates and manual fallbacks with 2024 calibration.',
   'Aiming must remain chassis-based. Source calibration is field-specific.',
   'Inject a lost observation, late readiness and a missed pickup. Time driver recovery.')
 ];
 function route(text){
  const s=text.toLowerCase().replace(/[-_‐‑–—]+/g,' ').replace(/\s+/g,' ');
  const hits=rules.filter(r=>r.patterns.every(re=>re.test(s)));
  return hits.filter(r=>!(r.id==='cargo'&&hits.some(h=>['light','irregular'].includes(h.id)))&&
   !(r.id==='light'&&hits.some(h=>h.id==='irregular'))&&
   !(r.id==='bulk'&&/\b(one at a time|single possession|only one (?:game )?(?:ball|piece) at|possession (?:limit|cap) (?:of )?(?:one|1))\b/.test(s)))
 }
 // Compare only like-for-like validated Captain cases. No hidden weights or implied design approval.
 function compare(alliance){
  const cases=alliance?.cases;
  if(!Array.isArray(cases)||!cases.length)return null;
  const scenarios=['normal','weak','offline','counter'];
  const ids=[...new Set(cases.map(c=>c.option_id))].sort();
  const rows=[];
  for(const id of ids){
   const row={id,marginal_rp:[],score_margin:[]};
   for(const name of scenarios){
    const group=cases.filter(c=>c.case===name);
    const c=group.find(c=>c.option_id===id);
    if(!c||group.length!==ids.length||!Number.isFinite(c.rp)||!Number.isFinite(c.without?.rp)||
      !Array.isArray(c.score)||c.score.length!==2||!c.score.every(Number.isFinite))return null;
    const control=x=>JSON.stringify([x.partners,x.rivals,x.without?.rp,x.without?.score]);
    if(!group.every(x=>control(c)===control(x)))return null;
    row.marginal_rp.push(+(c.rp-c.without.rp).toFixed(6));
    row.score_margin.push(c.score[0]-c.score[1])
   }
   rows.push(row)
  }
  for(const r of rows){
   r.rp_dominated_by=rows.filter(t=>t.marginal_rp.every((v,i)=>v>=r.marginal_rp[i])&&
    t.marginal_rp.some((v,i)=>v>r.marginal_rp[i])).map(t=>t.id)
  }
  return {scenarios,rows,review:rows.filter(r=>!r.rp_dominated_by.length).map(r=>r.id),
   scope:'Qualification comparison only. Each vector follows scenarios in order. Recheck feasibility, approved actions, solo bonuses, tiebreaks and playoff value before human selection.'}
 }
 function nextTask(a,k){
  const instruction=[
   'Read the manual without the library.',
   'Compare two lineages and retain a rival and reversal test.',
   'Verify the selected and rival interfaces against bodies and swept poses.',
   'Check source conditions against units, concurrent loads and adverse cases.',
   'Reconcile sources, solver picks and remaining holds before release.'
  ][k];
  if(a.priority==='could')return 'Defer unless it preserves every higher priority and fits the available resources.';
  if(k===1&&!a.picks.length)return 'Widen the search. Record an evidence gap and request clarification if the decision is blocked.';
  if(k>1&&!a.chosen.length)return a.priority==='must'?'Reopen selection. A required task lacks a retained mechanism.':'Justify exclusion or reopen selection.';
  if(k>2&&!a.bodies.length&&a.priority==='must')return 'Reopen the layout. Trace this task to the missing body and pose.';
  if(k===4&&a.studies.some(s=>!s.feasible))return 'Hold release. Resolve the failed study and recheck the whole cycle.';
  return instruction
 }
 function manifest(pass,allowed){
  const rows=rules.map(({patterns,records,...r})=>({...r,match_all:patterns.map(re=>re.source),
   records:records.filter(id=>!allowed||allowed.has(Evidence.summary(id).robot))}));
  return {version:1,pass,principles,gates,order,
   matching:'Lowercase approved outcome and target, replace dashes and underscores with spaces, collapse whitespace. All patterns in a row must match. Use all matching rows in order. Irregular shape supersedes small sphere. Both supersede general cargo. Ignore bulk storage for single possession. Verify against the manual, especially negation and compound tasks. Empty records in a focused export require wider lookup.',
   fallback:'Search functions, mechanism titles, construction, failure modes, seasons and the guide. Record a gap if no credible lineage exists. Do not silently copy a mechanism.',rules:rows}
 }
 return {principles,gates,order,rules,route,manifest,compare,nextTask}
})();
