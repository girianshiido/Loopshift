import assert from "node:assert/strict";
import {levels,missionOrder} from "./levels.js";
import {certificationCases} from "./certification.js";
import {targets} from "./targets.js";
import {validate,run} from "./engine.js";
import {fresh,imported,exported,recoverDamaged} from "./saves.js";
import {starCount} from "./review.js";
import {hintsFor} from "./hints.js";
const instructions=(str)=>str.split(" ").map((token,i)=>{
  const [op,v]=[token[0],token.slice(1)];
  const names={T:"TAKE",S:"STORE",L:"LOAD",O:"SEND",N:"IF",J:"JUMP","-":"SUB"};
  return {id:i+1,op:names[op],...("SL-".includes(op)?{table:v}:{}),...(op==="N"?{cond:"NEG",target:+v}:op==="J"?{target:+v}:{})};
});
let added=0;
for(const l of missionOrder.filter(l=>!l.finale)){
  assert(l.certificationCases>0,l.name);
  assert.equal(l.certificationCases,l.tests.length-l.previousCaseCount);
  added+=l.certificationCases;
  assert(hintsFor(l).length===3);
  assert(targets[l.i][0]<=l.limit);
  assert.equal(starCount(l.i,{size:targets[l.i][0],steps:targets[l.i][1]}),3);
  for(const t of certificationCases(l.name)){
    assert(t.input.length<=64,l.name);
    assert((t.cells?.length??0)<=16,l.name);
    assert(!t.final||t.final.length===t.cells.length,l.name);
    assert(t.expected.every(x=>typeof x==="string"||Number.isSafeInteger(x)),l.name);
  }
}
assert.equal(added,363);
const byName=name=>levels.find(l=>l.name===name);
// Independent, longer implementations that avoid forcing one branch layout.
// The second sorts pairs by choosing delivery order, not by using SWAP.
for(const [name,source] of [
  ["High ground","T SA T SB LA -B N11 LA O J1 LB O J1"],
  ["Orderly pairs","T SA T SB -A N12 LA O LB O J1 LB O LA O J1"],
]){
  const l=byName(name),code=instructions(source);
  assert(!validate(code,l),name);
  assert(code.length>targets[l.i][0]&&code.length<=l.limit);
  for(const t of l.tests)assert(run(code,l,t).done,name);
}
// Concrete pedagogical weaknesses: empty words, descending midpoint inputs,
// long streams, equal extrema, repeated writes and large cycle identity.
const l=byName("Midpoint");assert(l.tests.some(t=>t.input[0]>t.input[1]));
assert(byName("Hamming distance").tests.some(t=>t.cells.length===0));
assert(byName("Looking glass").tests.some(t=>t.cells.length===0));
assert(byName("Cycle census").tests.some(t=>t.cells.length===12&&t.cells.every((v,i)=>v===i)));
assert(byName("Rush hour").tests.some(t=>t.input.length>=12));
const first=levels[0],rows=instructions("T O");
const old=fresh(0);old.revision=5;delete old.certificationArchive;
old.programs[0]=rows;
old.solved[0]={size:2,steps:2*first.previousCaseCount,shortest:rows,fastest:rows};
old.hintProgress={0:2};
old.solutions[0]={active:1,next:2,entries:[{id:1,name:"My solution",result:{passed:first.previousCaseCount,total:first.previousCaseCount,steps:2*first.previousCaseCount}}]};
const next=imported(exported(old),0);
assert.equal(next.revision,6);assert.equal(next.hintProgress[0],2);
assert.equal(next.certificationArchive[0].steps,2*first.previousCaseCount);
assert.equal(next.solved[0].steps,targets[0][1]);
assert.equal(starCount(0,next.solved[0]),3);
assert.equal(next.solutions[0].entries[0].result.total,first.tests.length);
assert.deepEqual(next,imported(exported(next),0));
const wrong=fresh(0);wrong.revision=5;wrong.solved[1]={size:2,steps:5,shortest:rows,fastest:rows};
const kept=imported(exported(wrong),0);
assert(kept.solved[1].legacy);assert.equal(starCount(1,kept.solved[1]),1);
assert.deepEqual(kept.certificationArchive[1].shortest,kept.certificationArchive[1].fastest);
assert.deepEqual(kept,imported(exported(kept),0));
const damaged=structuredClone(next);damaged.programs[1]=[{id:1,op:"UNSUPPORTED"}];
const recovered=recoverDamaged(damaged,0);assert(recovered.game.certificationArchive[0]);
console.log("102 mission-specific certification suites, 363 new batches, 306 reachable stars, alternative sorting implementations, old scores and recovery passed.");
