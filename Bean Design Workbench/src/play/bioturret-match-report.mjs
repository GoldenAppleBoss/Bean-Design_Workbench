// Run node bioturret-match-checks.mjs --sweep -180 1 > lane-0.ndjson.
// Parallel partitions use starts -180 ... -180+N-1 with stride N.
// Then node bioturret-match-report.mjs lane-*.ndjson > summary.json
// (use explicit filenames for Windows shells). Exits nonzero for failures.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const rows=process.argv.slice(2).flatMap(file=>{
 const bytes=readFileSync(file)
 return bytes.toString(bytes[0]===0xff?'utf16le':'utf8').trim().split(/\r?\n/).map(line=>JSON.parse(line))
}).sort((a,b)=>a.heading-b.heading)
assert.deepEqual(rows.map(r=>r.heading),Array.from({length:361},(_,i)=>i-180))
const releases=rows.flatMap(r=>r.releases)
const each=(r,items)=>items.length===2&&items.every((v,i)=>v===r.floor[i])
const range=values=>values.length?[Math.min(...values),Math.max(...values)]:null
const errors=rows.flatMap(r=>r.releases.map(f=>Math.abs(f.heading-r.heading)))
const faults=['rejected','overcompression','aperture strike','escaped','pieces intersect']
const failed=rows.filter(r=>r.id!=='bioturret'||r.initial!==1||r.spacing!==2.48||
 r.floor.length!==2||r.floor[0]===r.floor[1]||!each(r,r.contact)||!each(r,r.releases.map(f=>f.id))||
 r.retained.length||r.releases.some(f=>Math.abs(f.heading-r.heading)>=.27||!f.v.every(Number.isFinite))||
 r.hits+r.misses!==2||r.releases[0].t>=r.releases[1].t||
 faults.some(k=>r.events.includes(k))||['admit','roller','index','lift','trap','aim','fire','wheel','released'].some(k=>r.events.filter(e=>e===k).length!==2))
const pairs=rows.filter(r=>r.releases.length===2)
console.log(JSON.stringify({
 fixture:'BeforeCore Match with four-bar deployed before driving, two broadside floor Seeds, 2.48 m spacing, 1 m/s initial approach and manual turret aim. Five parked robots. No target alignment.',
 headingsDegrees:[-180,180],incrementDegrees:1,trials:rows.length,passed:rows.length-failed.length,
 failedHeadings:failed.map(r=>r.heading),released:releases.length,maximumErrorDegrees:Math.max(...errors),
 secondsFromFixtureStartToFirstRelease:range(pairs.map(r=>r.releases[0].t-15)),
 secondsFromFixtureStartToSecondRelease:range(pairs.map(r=>r.releases[1].t-15)),
 secondsBetweenReleases:range(pairs.map(r=>r.releases[1].t-r.releases[0].t)),
 worldExitSpeedMps:range(releases.map(f=>Math.hypot(...f.v))),
 hits:rows.reduce((n,r)=>n+r.hits,0),misses:rows.reduce((n,r)=>n+r.misses,0),
 criterion:'Two distinct initial floor IDs must each reach roller contact, index, lift, trap, aim, wheel and unassisted exit in order. Both flights must resolve. A miss counts as a release only.'
},null,2))
if(failed.length)process.exitCode=1
