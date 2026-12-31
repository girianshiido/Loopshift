import assert from "node:assert/strict";
import {levels,wings,wingLevels,available,missingWings,nextMission} from "./levels.js";
import {coreMissionCount,finalWing} from "./finale-levels.js";
import {fresh,imported,exported,resumePlan,recoverDamaged} from "./saves.js";
import {campaignComplete,careerSummary} from "./review.js";
import {targets} from "./targets.js";
import {hintsFor} from "./hints.js";
import {encodeProgram,parseProgram,importCapacity} from "./exchange.js";

const core=levels.slice(0,coreMissionCount), final=levels.slice(coreMissionCount);
assert.equal(core.length,102);
assert.equal(final.length,4);
assert.equal(wings.at(-1),finalWing);
assert.deepEqual(wingLevels.at(-1),final);
assert.deepEqual(final.map(l=>l.number),[103,104,105,106]);

// Derive completion from records; no separate flag and no star requirement.
const game=fresh(0), done=game.solved;
const record=l=>({size:targets[l.i][0],steps:targets[l.i][1]});
assert.equal(available(final[0],done),false);
assert.equal(missingWings(17,done).length,17);
for(const l of core)done[l.i]=record(l);
assert.equal(available(final[0],done),true);
assert.equal(campaignComplete(done),false);
assert.equal(missingWings(17,done).length,0);
for(const l of core){
  const copy={...done};delete copy[l.i];
  assert.equal(available(final[0],copy),false,l.name+" is required");
  assert.deepEqual(missingWings(17,copy),[wings[l.wing]]);
}
game.at=101;game.afterWin=true;
assert.deepEqual(resumePlan(game),{id:102,map:false});
for(const [i,l] of final.entries()){
  assert(available(l,done));
  assert.equal(nextMission(l),final[i+1]);
  assert(final.slice(i+1).every(next=>!available(next,done)));
  assert.equal(hintsFor(l).length,3);
  assert(targets[l.i][0]<=l.limit);
  assert(l.tests.length>=100);
  assert.equal(new Set(l.tests.map(t=>JSON.stringify([t.input,t.cells]))).size,l.tests.length);
  done[l.i]=record(l);
}
assert(campaignComplete(done));
assert.deepEqual(careerSummary(done),{cleared:106,stars:318,mastered:106,next:0,optimize:0,
  certified:106,compact:106,fast:106,legacy:0,complete:true});
game.at=105;
assert.deepEqual(resumePlan(game),{id:105,map:true});
game.hintProgress[105]=3;
game.programs[105]=[{id:1,op:"TAKE"},{id:2,op:"STORE",table:"B"}];
const copy=imported(exported(game),0);
assert.deepEqual(copy,imported(exported(copy),0));
assert.deepEqual(copy.solved,done);
assert.equal(copy.hintProgress[105],3);
assert.equal(copy.programs[105][1].table,"B");
assert.deepEqual(recoverDamaged(copy,0).game.solved,done);
const legacy={...done,0:{size:2,steps:2,legacy:true}};
assert(campaignComplete(legacy));
assert.equal(careerSummary(legacy).legacy,1);
assert.equal(careerSummary(legacy).stars,316);
assert.equal(careerSummary(legacy).certified,105);
assert.equal(careerSummary(legacy).compact,105);
assert.equal(careerSummary(legacy).fast,105);
// Share the recipe, not progress; imports cannot bypass branch gates.
const payload=encodeProgram({level:final[3],program:game.programs[105],name:"Signal"});
assert.equal(parseProgram(JSON.stringify(payload)).level.i,105);
assert.equal(importCapacity(fresh(1),final[3]),"Mission locked");

let verified=0;
for(const t of final[0].tests){
  const split=t.input[0], a=t.cells.slice(0,split), b=t.cells.slice(split);
  assert(a.every((v,i)=>!i||a[i-1]<=v));assert(b.every((v,i)=>!i||b[i-1]<=v));
  assert.deepEqual(t.expected,[...a,...b].sort((a,b)=>a-b));verified++;
}
for(const t of final[1].tests){
  const groups=t.cells.map((_,x)=>t.input.filter(v=>v===x).length);
  assert(t.cells.every(x=>x===0));
  const order=groups.map((count,i)=>[i,count]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
  assert.deepEqual(t.expected,t.input.length?order[0]:[-1,0]);verified++;
}
for(const t of final[2].tests){
  const n=t.cells.length,adj=Array.from({length:n},()=>new Set());
  let previous=n,merges=0;
  for(let i=0;i<t.input.length;i+=2){
    const a=t.input[i],b=t.input[i+1];
    adj[a].add(b);adj[b].add(a);
    const visited=new Set();let components=0;
    for(let j=0;j<n;j++){
      if(visited.has(j))continue;components++;
      const stack=[j];visited.add(j);
      while(stack.length)for(const next of adj[stack.pop()])if(!visited.has(next)){visited.add(next);stack.push(next);}
    }
    assert.equal(t.expected[i/2],components);
    merges+=previous-components;previous=components;
  }
  assert.equal(t.maxWrites,merges);verified++;
}
// Memoized top-down distance (separate implementation from full-matrix oracle).
function distance(a,b,i=a.length,j=b.length,memo=new Map()){
  if(!i||!j)return i+j;
  const key=i+":"+j;
  if(!memo.has(key))memo.set(key,a[i-1]===b[j-1]?distance(a,b,i-1,j-1,memo):
    1+Math.min(distance(a,b,i-1,j,memo),distance(a,b,i,j-1,memo),distance(a,b,i-1,j-1,memo)));
  return memo.get(key);
}
for(const t of final[3].tests){
  const word=t.cells.filter(x=>typeof x==="string");
  assert.deepEqual(t.expected,[distance(t.input,word)]);
  verified++;
}
console.log("Master lab: 102 individual prerequisite checks, sequential gates, "+verified+
  " independent oracle checks, all 318 stars reachable, career summary, legacy clearance, save and share round trips passed.");
