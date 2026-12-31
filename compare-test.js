import assert from "node:assert/strict";
import {benchmarkPair,groupCosts,axes,relative,largestDifference,snapshotProgram,summarizePair,equivalent} from "./compare.js";
import {chartMarkup} from "./compare-ui.js";
import {levels} from "./levels.js";
import {inspectSuite,profileBatch} from "./review.js";
import {fresh,imported,exported} from "./saves.js";
import {ensureSolutions,activeSolution,sameCode,saveDraft,recordResult} from "./solutions.js";
import {initialLab,cleanLab,labLevel,labStorage} from "./sandbox.js";

const rows=(...ops)=>ops.map((op,i)=>typeof op==="string"?{id:i+1,op}:{id:i+1,...op});
const a=rows("TAKE","SEND",{op:"JUMP",target:1});
const b=rows("TAKE",{op:"STORE",table:"A"},"SEND",{op:"JUMP",target:1});
const level={...levels[1],limit:8,ram:{A:0},ops:[...levels[1].ops,"STORE"],tests:[1,2,2,4,0].map(n=>({input:Array.from({length:n},(_,i)=>i),expected:Array.from({length:n},(_,i)=>i)}))};
const candidates=[{id:"a",name:"Fast",...snapshotProgram(a)},{id:"b",name:"Slow",...snapshotProgram(b)}];
const cache=new Map(),progress=[];
const before=JSON.stringify(candidates);
const result=await benchmarkPair(level,candidates,{cache,onProgress:(d,t)=>progress.push([d,t])});
assert.equal(JSON.stringify(candidates),before);
assert.deepEqual(result.blocks,[3,4]);
assert.equal(result.comparable,5);
assert.deepEqual(result.summary.steps.values,[27,36]);
assert.deepEqual(result.summary.steps.wins,[4,1,0]);
assert.deepEqual(relative(27,36),{direction:"higher",percent:100*9/27,delta:9});
assert.equal(relative(0,6).percent,null);
assert.equal(relative(null,1),null);
assert.deepEqual(axes(level).map(x=>x.key),["input","case"]);
assert.equal(largestDifference(result,"steps"),3);
assert.equal(cache.size,2);
assert.deepEqual(progress.at(-1),[10,10]);
assert.deepEqual((await benchmarkPair(level,[candidates[1],candidates[0]],{cache})).summary.steps.values,[36,27]);
assert.deepEqual(groupCosts(level,result,"input","steps").map(g=>[g.x,g.count,g.values]),[[0,1,[0,0]],[1,1,[3,4]],[2,2,[6,8]],[4,1,[12,16]]]);
// Cases of equal size may have different costs. Mean and worst stay paired,
// and missing groups have no invented zero point.
const artificial={...result,cases:result.cases.map((c,i)=>i===2?{...c,rows:[{...c.rows[0],steps:8},{...c.rows[1],steps:12}]}:c)};
const mean=groupCosts(level,artificial,"input","steps");
const worst=groupCosts(level,artificial,"input","steps","worst");
assert.deepEqual(mean.find(g=>g.x===2).values,[7,10]);
assert.deepEqual(worst.find(g=>g.x===2).values,[8,12]);
const html=chartMarkup(mean,{axisLabel:"IN samples",metric:"steps",selectedX:2,stat:"mean"});
assert.match(html,/data-group="2"/);assert.match(html,/A 7, B 10/);assert(!html.includes("NaN"));assert(!html.includes("Infinity"));
const noCases=mean.map(g=>({...g,count:0,values:[null,null]}));
assert.match(chartMarkup(noCases,{axisLabel:"IN",metric:"steps"}),/No comparable/);
const rejected=await benchmarkPair(level,[candidates[0],{id:"wrong",name:"Wrong",program:rows("TAKE","SEND")}]);
assert.equal(rejected.comparable,2); // one-element + empty case
assert.deepEqual(rejected.summary.steps.values,[3,2]);
assert.deepEqual(rejected.summary.steps.wins,[0,1,1]);
assert.equal(rejected.reports[1].passed,2);
const invalid=await benchmarkPair(level,[candidates[0],{id:"invalid",name:"Invalid",program:rows({op:"JUMP",target:99})}]);
assert.equal(invalid.comparable,0);
assert.deepEqual(invalid.summary.steps.values,[null,null]);
assert.ok(invalid.reports[1].fault);
const controller=new AbortController();
const cancelled=await benchmarkPair(level,candidates,{signal:controller.signal,sliceMs:0,yieldTask:async()=>controller.abort()});
assert.equal(cancelled,null);

// Large fixed-size suites are grouped in bounded contiguous ranges, not
// mistaken for an input-size growth curve.
const fixed={...level,tests:Array(301).fill(level.tests[1])};
const many=await benchmarkPair(fixed,candidates);
assert.deepEqual(axes(fixed).map(x=>x.key),["case"]);
const buckets=groupCosts(fixed,many,"case","steps");
assert(buckets.length<=30);assert.equal(buckets.reduce((n,g)=>n+g.count,0),301);
assert.equal(buckets[0].label,"1–11");assert.equal(buckets.at(-1).label,"298–301");
// Explicit goals vs observational equivalence, including different rack or
// unused IN: similar cost alone is not sufficient.
const lab=initialLab(), t={...lab.config.cases[0],input:["A","B"],cells:[2],expected:null};
const labRules=labLevel({...lab.config,cases:[t]});
const labA=rows("TAKE","SEND"), labB=rows("TAKE","SEND","TAKE","SEND");
const diff=await benchmarkPair(labRules,[{id:1,program:labA},{id:2,program:labB}]);
assert.equal(diff.reports[0].passed,1);assert.equal(diff.reports[1].passed,1);
assert.equal(diff.different,1);assert.equal(diff.comparable,0);
const write=rows("TAKE",{op:"STORE",table:"A",indirect:true},"SEND");
const diffRack=await benchmarkPair(labRules,[{id:1,program:labA},{id:2,program:write}]);
assert.equal(diffRack.comparable,0);
const checked=labLevel({...lab.config,cases:[{...t,expected:["A"]}]});
const ok=await benchmarkPair(checked,[{id:1,program:labA},{id:2,program:write}]);
assert.equal(ok.comparable,1);assert.deepEqual(ok.summary.writes.values,[0,1]);
const one=profileBatch(labA,labRules,labRules.tests[0]);
assert(!equivalent(labRules.tests[0],one,{...one,consumed:2}));
const pinned=snapshotProgram(labA,{A:"index"});
labA[0].op="LOAD";assert.equal(pinned.program[0].op,"TAKE");
const migratedLab=cleanLab({...lab,version:2,baseline:pinned});
assert.equal(migratedLab.version,3);assert.equal(migratedLab.baseline.aliases.A,"index");
assert.equal(migratedLab.baseline.program[0].op,"TAKE");
assert.throws(()=>cleanLab({...lab,baseline:{program:[{id:1,op:"WRONG"}]}}));
const memory=new Map(),store=labStorage(()=>({getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}));
store.load();assert(store.persist(migratedLab));assert.deepEqual(store.load().baseline,migratedLab.baseline);

// EQ operands must distinguish drafts even if control flow and all other
// fields are identical. Migrate ambiguous old certifications, preserving
// exact verified records and every solution/program.
const eqMission=levels[90];
const good=rows("TAKE",{op:"IF",cond:"EQ",table:"A",target:5},"SEND",{op:"JUMP",target:1},{op:"LOAD",table:"B"},{op:"JUMP",target:3});
const changed=good.map(r=>r.op==="IF"?{...r,table:"B"}:r);
assert(!sameCode(good,changed));
assert(!sameCode(good,good.map(r=>r.op==="IF"?{...r,indirect:true}:r)));
assert(sameCode(good,good.map(r=>({...r,comment:"Note"}))));
const campaign=fresh(0),book=ensureSolutions(campaign,eqMission);
const certified=await inspectSuite(good,eqMission);assert(certified.allPass);
saveDraft(campaign,eqMission,good);recordResult(campaign,eqMission,good,certified);
campaign.solved[eqMission.i]={size:6,steps:certified.steps,shortest:good,fastest:good};
saveDraft(campaign,eqMission,changed);assert.equal(activeSolution(book).result,undefined);
activeSolution(book).result={passed:eqMission.tests.length,total:eqMission.tests.length,steps:certified.steps};
campaign.revision=4;
const migrated=imported(exported(campaign),0);
assert.equal(migrated.revision,6);assert(!activeSolution(migrated.solutions[eqMission.i]).result);
assert.equal(migrated.solved[eqMission.i].steps,certified.steps);
assert(sameCode(migrated.programs[eqMission.i],changed));
campaign.programs[eqMission.i]=good;
const verified=imported(exported(campaign),0);
assert.equal(activeSolution(verified.solutions[eqMission.i]).result.steps,certified.steps);
console.log("Comparison: paired VM costs, failure exclusion, size/mean/worst graphs, cancellation, bounded groups, observable lab equality, baseline backups and EQ signature migration passed.");
