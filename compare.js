// Run both immutable drafts on precisely the same cases and VM. The benchmark
// never modifies the editor, saves, certification, breakpoints or scene.
import {inspectSuite} from "./review.js?v=1.10.0";
import {size} from "./slots.js?v=1.10.0";

export const metrics={
  steps:{label:"Steps",cost:true},
  reads:{label:"Rack reads",cost:true},
  writes:{label:"Rack writes",cost:true},
  stack:{label:"Data stack",cost:false},
  calls:{label:"Call depth",cost:false},
};
export function metricKeys(level) {
  return ["steps",...(level.indexed?["reads","writes"]:[]),
    ...(level.ops.includes("PUSH")?["stack"]:[]),...(level.ops.includes("CALL")?["calls"]:[])];
}
export const snapshotProgram=(rows,aliases={})=>({program:rows.map(r=>({...r})),aliases:{...aliases}});
export async function benchmarkPair(level,candidates,{signal,cache=new Map(),onProgress=()=>{},...options}={}) {
  if(candidates.length!==2 || candidates[0].id===candidates[1].id)throw Error("Choose two distinct programs.");
  const reports=[], total=level.tests.length;
  for(let i=0;i<2;i++){
    if(signal?.aborted)return null;
    const c=candidates[i];
    let report=cache.get(c.id);
    if(!report){
      report=await inspectSuite(c.program,level,{...options,signal,
        onProgress:done=>onProgress(i*total+done,2*total)});
      if(!report||signal?.aborted)return null;
      cache.set(c.id,report);
    }
    reports.push(report);
    onProgress((i+1)*total,2*total);
  }
  if(signal?.aborted)return null;
  return summarizePair(level,candidates,reports);
}
const equal=(a,b)=>a?.length===b?.length && a?.every((v,i)=>v===b[i]);
export function equivalent(test,a,b){
  if(!a?.passed||!b?.passed)return false;
  // Campaign goals already establish equivalent observable behaviour.
  if(!test.free||!test.observeOut)return true;
  if(!equal(a.actual,b.actual))return false;
  // In an entirely exploratory run, the rack also has no declared goal.
  // Don't reward a program for doing less/different work in that case.
  return !!test.final || (equal(a.finalRack,b.finalRack)&&a.consumed===b.consumed);
}
export function summarizePair(level,candidates,reports){
  const cases=level.tests.map((test,i)=>{
    const rows=reports.map(r=>r.rows?.[i]??null);
    const passed=rows.every(r=>r?.passed), comparable=equivalent(test,...rows);
    return {i,rows,comparable,different:passed&&!comparable};
  });
  const comparable=cases.filter(x=>x.comparable);
  const summary=Object.fromEntries(metricKeys(level).map(key=>{
    const values=comparable.map(c=>c.rows.map(r=>r[key]));
    const counts=values.length? [0,1].map(i=>metrics[key].cost
      ?values.reduce((sum,v)=>sum+v[i],0)
      :values.reduce((peak,v)=>Math.max(peak,v[i]),0)):[null,null];
    const wins=[0,0,0]; // A lower / equal / B lower
    for(const [a,b] of values)wins[a<b?0:a===b?1:2]++;
    return [key,{values:counts,wins}];
  }));
  return {candidates,reports,cases,summary,blocks:candidates.map(c=>size(c.program)),
    comparable:comparable.length,different:cases.filter(c=>c.different).length,total:cases.length};
}
// Only a genuine numerical sample size is plotted on a size axis. When size
// is constant, compare contiguous test-order groups rather than inventing n.
export function axes(level) {
  const options=[];
  if(new Set(level.tests.map(t=>t.input.length)).size>1)options.push({key:"input",label:"IN samples"});
  if(level.tests.every(t=>Array.isArray(t.cells))&&new Set(level.tests.map(t=>t.cells.length)).size>1)
    options.push({key:"rack",label:"Rack cells"});
  options.push({key:"case",label:level.tests.length>30?"Test range":"Test number"});
  return options;
}
export function groupCosts(level,result,axis,key,stat="mean") {
  const buckets=new Map(), span=Math.max(1,Math.ceil(result.total/30));
  for (const c of result.cases){
    const t=level.tests[c.i];
    const x=axis==="input"?t.input.length:axis==="rack"?t.cells?.length??0:1+Math.floor(c.i/span)*span;
    if(!buckets.has(x))buckets.set(x,{x,label:axis==="case"&&span>1?x+"–"+Math.min(x+span-1,result.total):String(x),total:0,count:0,values:[0,0],min:[Infinity,Infinity],max:[0,0],first:c.i,example:null});
    const g=buckets.get(x);g.total++;
    if(!c.comparable)continue;
    g.count++;g.example??=c.i;
    c.rows.forEach((r,i)=>{
      const v=r[key];
      g.values[i]+=v;g.min[i]=Math.min(g.min[i],v);g.max[i]=Math.max(g.max[i],v);
    });
  }
  return [...buckets.values()].sort((a,b)=>a.x-b.x).map(g=>({...g,
    values:g.count?(stat==="worst"?g.max:g.values.map(v=>v/g.count)):[null,null],
    min:g.count?g.min:[null,null],max:g.count?g.max:[null,null]}));
}
export function largestDifference(result,key){
  let index=-1, max=-1;
  for(const c of result.cases)if(c.comparable){
    const d=Math.abs(c.rows[0][key]-c.rows[1][key]);
    if(d>max){index=c.i;max=d;}
  }
  return index;
}
export function relative(a,b) {
  if(a===null||b===null)return null;
  if(a===b)return {direction:"equal",percent:0,delta:0};
  return {direction:b<a?"lower":"higher",percent:a===0?null:Math.abs(100*(b-a)/a),delta:Math.abs(b-a)};
}
