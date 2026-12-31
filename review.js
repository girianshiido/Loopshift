import { start, step, validate } from "./engine.js?v=1.12.0";
import { missionOrder, available } from "./levels.js?v=1.12.0";
import { targets } from "./targets.js?v=1.12.0";

export function starCount(i, record) {
  if (!record) return 0;
  if (record.legacy) return 1;
  return 1 + Number(record.size <= targets[i][0]) + Number(record.steps <= targets[i][1]);
}

export function campaignOverview(solved) {
  const result = { cleared:0, stars:0, mastered:0, next:0, optimize:0 };
  for (const l of missionOrder) {
    const n = starCount(l.i,solved[l.i]);
    result.cleared += Number(n > 0);
    result.stars += n;
    result.mastered += Number(n === 3);
    result.next += Number(!n && available(l,solved));
    result.optimize += Number(n > 0 && n < 3);
  }
  return result;
}

// Completion is derived from earned clearances, not stored as a second
// potentially inconsistent save flag. Historical clearances still count.
export const campaignComplete = solved=>missionOrder.every(l=>!!solved[l.i]);
export function careerSummary(solved) {
  const overview=campaignOverview(solved);
  let certified=0,compact=0,fast=0;
  for(const l of missionOrder){
    const r=solved[l.i];
    if(!r||r.legacy)continue;
    certified++;
    compact+=Number(r.size<=targets[l.i][0]);
    fast+=Number(r.steps<=targets[l.i][1]);
  }
  return {...overview,certified,compact,fast,legacy:overview.cleared-certified,complete:campaignComplete(solved)};
}

export function matchesMission(l,solved,filter) {
  const n = starCount(l.i,solved[l.i]);
  if (filter === "next") return !n && available(l,solved);
  if (filter === "optimize") return n > 0 && n < 3;
  return true;
}

// The same VM is used for play and review. Count only charged instructions,
// including the attempted failing instruction, never gaps or the free end check.
export function profileBatch(code,level,test,hits=Array(code.length).fill(0)) {
  let s = start(level,code,test), stack = 0, calls = 0;
  while (!s.done && !s.error) {
    const before = s;
    s = step(code,test,s);
    if (s.steps > before.steps && s.last >= 0 && s.last < hits.length)
      hits[s.last] += s.steps-before.steps;
    stack = Math.max(stack,s.stack.length);
    calls = Math.max(calls,s.frames.length);
  }
  return {passed:s.done&&!s.error,steps:s.steps,reads:s.reads,writes:s.writes,
    stack,calls,error:s.error,last:s.last,
    ...(test.free ? {consumed:s.read,actual:s.out,finalRack:test.cells.map((_,i)=>s.ram["@"+i])} : {})};
}

const pause = () => new Promise(resolve=>setTimeout(resolve,0));

// Yield between batches to make pathological loops cancellable on mobile.
// No trace frames or complete VM states are retained here.
export async function inspectSuite(code,level,{signal,onProgress=()=>{},sliceMs=12,yieldTask=pause,now=()=>performance.now()}={}) {
  if (signal?.aborted) return null;
  const fault = validate(code,level);
  if (fault) return {fault};
  const rows = [], hits = Array(code.length).fill(0);
  let passed=0,steps=0,reads=0,writes=0,stack=0,calls=0,mark=now();
  for (let i=0;i<level.tests.length;i++) {
    if (signal?.aborted) return null;
    const row = {...profileBatch(code,level,level.tests[i],hits),index:i};
    rows.push(row);
    passed += Number(row.passed);
    steps += row.steps;
    reads += row.reads;
    writes += row.writes;
    stack = Math.max(stack,row.stack);
    calls = Math.max(calls,row.calls);
    if (i+1 < level.tests.length && now()-mark >= sliceMs) {
      onProgress(i+1,level.tests.length);
      await yieldTask();
      mark=now();
    }
  }
  if (signal?.aborted) return null;
  onProgress(rows.length,level.tests.length);
  return {rows,hits,passed,steps,reads,writes,stack,calls,total:rows.length,
    allPass:passed===rows.length};
}

export function reviewOrder(report,filter,total) {
  if (!report) return Array.from({length:total},(_,i)=>i);
  if (filter==="failed") return report.rows.filter(row=>!row.passed).map(row=>row.index);
  if (filter==="slow") return [...report.rows].sort((a,b)=>b.steps-a.steps||a.index-b.index).map(row=>row.index);
  return report.rows.map(row=>row.index);
}
export function reviewCase(report,preferred) {
  if (!report || report.allPass || report.rows[preferred]?.passed===false) return preferred;
  return report.rows.find(row=>!row.passed)?.index ?? preferred;
}
