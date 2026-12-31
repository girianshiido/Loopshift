import assert from "node:assert/strict";
import {run,start,step,validate} from "./engine.js";
import {levels,available,wingLevels} from "./levels.js";
import {parseValues,parseRegister,initialLab,cleanLab,labLevel} from "./sandbox.js";
import {cleanAliases,sameExecution} from "./annotations.js";
import {watchHit} from "./trace.js";
const rules={ram:{A:"A",B:0,C:1,D:0,N:null},ops:["TAKE","IF","LOAD","SEND","JUMP","STORE","INC"],limit:12,conditions:["EQ","END","ZERO"],indexed:true,readOnlyRack:true};
const code=[
  {id:1,op:"IF",cond:"END",target:7},
  {id:2,op:"TAKE"},
  {id:3,op:"IF",cond:"EQ",table:"B",indirect:true,target:6},
  {id:4,op:"LOAD",table:"D"},
  {id:5,op:"JUMP",target:8},
  {id:6,op:"LOAD",table:"C"},
  {id:7,op:"IF",cond:"END",target:8},
  {id:8,op:"SEND"},
];
// Compare one letter against a read-only rack cell. Both true and false
// comparisons cost exactly one read, preserve state and are rewindable.
for(const [input,expected] of [["A",1],["B",0],[0,0]]) {
  const t={input:[input],cells:["A"],expected:[expected],maxReads:1};
  const r=run(code,rules,t);
  assert(r.done,r.error);assert.deepEqual(r.out,[expected]);assert.equal(r.reads,1);assert.equal(r.writes,0);assert.equal(r.ram["@0"],"A");
  let s=start(rules,code,t);s=step(code,t,s);s=step(code,t,s);
  const prior=s;s=step(code,t,s);
  assert.equal(s.hand,input);assert.equal(prior.reads,0);assert.equal(s.reads,1);
  assert(watchHit(prior,s,new Set([0])));
  assert.deepEqual(step(code,t,prior),s);
  assert.match(run(code,rules,{...t,maxReads:0}).error,/read limit/i);
}
const endCode=[{id:1,op:"IF",cond:"END",target:3},{id:2,op:"TAKE"},{id:3,op:"LOAD",table:"C"},{id:4,op:"SEND"}];
for(const input of [[],["X"]]){
  const t={input,cells:["A"],expected:[1]};
  const r=run(endCode,rules,t);assert(r.done,r.error);assert.equal(r.read,input.length);
}
assert.match(validate([{id:1,op:"IF",cond:"EQ",target:1}],rules).message,/table/i);
assert.match(validate([{id:1,op:"IF",cond:"EQ",table:"N",indirect:true,target:1}],rules).message,/index/i);
assert.match(run(code,rules,{input:["A"],cells:[null],expected:[0]}).error,/empty/i);
assert.match(run(code,{...rules,ram:{...rules.ram,B:1}},{input:["A"],cells:["A"],expected:[0]}).error,/valid indices/i);
assert.match(run([{id:1,op:"IF",cond:"EQ",table:"A",target:1}],rules,{input:[],expected:[]}).error,/paws/i);
assert.equal(run([{id:1,op:"IF",cond:"END",target:2},{id:2,op:""}],rules,{input:[],expected:[]}).steps,1);
assert.deepEqual(parseValues('"MILO" -2 A "" "ab"'),["M","I","L","O",-2,"A","A","B"]);
assert.deepEqual(parseValues('""'),[]);
assert.deepEqual(parseValues('"AB" .',{empty:true}),["A","B",null]);
assert.throws(()=>parseValues('"ABC"',{max:2}));
assert.throws(()=>parseRegister('"AB"',"A"));
assert.equal(parseRegister('"A"',"A"),"A");
// Metadata and pre-existing aliases (including words EQ or END) remain
// compatible. Drafts may be incomplete but preserve both branch operands.
assert.deepEqual(cleanAliases({A:"EQ",B:"END"},rules.ram),{A:"EQ",B:"END"});
const l=initialLab();l.program=code;l.aliases={A:"symbol",B:"index"};
const saved=cleanLab(JSON.parse(JSON.stringify(l)));
assert(sameExecution(saved.program,code));assert.deepEqual(saved.aliases,l.aliases);
assert(labLevel(saved.config).conditions.includes("END"));
assert(labLevel(saved.config).conditions.includes("EQ"));
assert.equal(levels.length,102);
assert.equal(wingLevels.length,17);
assert.equal(new Set(levels.slice(90).flatMap(l=>l.tests.map(t=>l.i+":"+JSON.stringify(t)))).size,levels.slice(90).reduce((n,l)=>n+l.tests.length,0));
console.log("Symbol equality, EOF branching, read budgets, watchpoints, word input limits and compatible lab backups passed.");
