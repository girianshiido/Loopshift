import assert from "node:assert/strict";
import { encodeProgram,decodeProgram,parseProgram,shareLink,listing,importCapacity,addImportedSolution,importedExperiment,MAX_FILE,MAX_LINK } from "./exchange.js";
import {levels,available} from "./levels.js";
import {fresh,imported,exported} from "./saves.js";
import {initialLab,labLevel,cleanLab} from "./sandbox.js";
import {grid} from "./slots.js";
import {ensureSolutions,activeSolution,createSolution,solutionRows,sameCode} from "./solutions.js";
import {run} from "./engine.js";
const base="https://example.test/Loopshift/index.html?guest#other";
const config=initialLab().config;
config.cases=[
  {input:[1,2,"A"],cells:["A",2],expected:["A"],final:null,maxReads:null,maxWrites:0},
  {input:[],cells:["A"],expected:[],final:null,maxReads:0,maxWrites:0},
];
const level=labLevel(config);
const rows=grid([],level.limit).map((r,i)=>({...r,id:1000+3*i}));
Object.assign(rows[0],{op:"IF",cond:"END",target:rows[94].id});
Object.assign(rows[1],{op:"TAKE",comment:"Lire — été ∞"});
Object.assign(rows[2],{op:"IF",cond:"EQ",table:"A",indirect:true,target:rows[5].id});
Object.assign(rows[3],{op:"JUMP",target:rows[0].id});
Object.assign(rows[5],{comment:"Empty destination"});
Object.assign(rows[6],{op:"SEND"});
Object.assign(rows[7],{op:"JUMP",target:rows[0].id});
const aliases={A:"index"};
const packet=encodeProgram({level,program:rows,aliases,name:"Filtre été ∞",config});
const decoded=decodeProgram(packet);
assert(sameCode(rows,decoded.program));
assert.equal(decoded.program[0].target,95);
assert.equal(decoded.program[2].target,6);
assert.equal(decoded.program[5].op,"");
assert.equal(decoded.program[5].comment,"Empty destination");
assert.deepEqual(decoded.aliases,aliases);
assert.deepEqual(decoded.config,config);
assert.equal(decoded.issue,undefined);
assert(listing(decoded).includes("03  IF EQ [index] → 06"));
assert(listing(decoded).includes("95  "));
assert(listing(decoded).includes("Lire — été ∞"));
for(const test of level.tests){
  const before=run(rows,level,test),after=run(decoded.program,decoded.level,test);
  for(const key of ["done","error","steps","out","reads","writes","ram"])assert.deepEqual(after[key],before[key],key);
  assert(after.done);
}
const link=shareLink(packet,base);
assert(link.startsWith("https://example.test/Loopshift/#program="));
assert(!link.includes("?guest"));
assert.deepEqual(parseProgram(link).payload,packet);
assert.deepEqual(parseProgram(new URL(link).hash).payload,packet);
assert.deepEqual(parseProgram("\uFEFF"+JSON.stringify(packet,null,2)).payload,packet);
assert.deepEqual(cleanLab(importedExperiment(decoded)).config,config);
assert.equal(importedExperiment(decoded).baseline,undefined);
// Include unbound operands and arbitrary gaps (no imported score).
const draft=encodeProgram({level,program:[{id:14,op:"JUMP"},{id:23,op:"LOAD"},{id:42,op:"",comment:"note"}],name:"Draft",config});
assert.equal(decodeProgram(draft).issue.line,0);
assert(!Object.hasOwn(draft.lines[0],"target"));
const large=encodeProgram({level,program:Array.from({length:96},(_,i)=>({id:i,op:"",comment:"é".repeat(140)})),name:"Large",config});
assert.equal(shareLink(large,base),null);
assert.equal(parseProgram(JSON.stringify(large)).program.length,96);
// Invalid fields, foreign data, wrong version, invalid UTF-8, duplicate line.
for(const change of [
  p=>p.version=2,p=>p.format="loopshift-1",p=>p.kind="other",
  p=>p.config.cases[0].cells.push(...Array(16).fill(0)),p=>p.name="x".repeat(25),
  p=>p.lines.push({...p.lines[0]}),p=>p.lines[0].line=97,p=>p.lines[0].target=0,
  p=>p.lines[0].target=97,p=>p.lines[0].op="EVAL",p=>p.lines[2].table="constructor",
  p=>p.lines[2].cond="XXX",p=>p.lines[2].indirect="true",p=>p.lines[0].comment="x".repeat(141),
  p=>p.lines[0].table="A",p=>p.aliases={A:"<img>"},
]){
  const p=structuredClone(packet);change(p);
  assert.throws(()=>decodeProgram(p));
}
for(const text of ["", "http://example.test/#other", "#program=!", "#program=_w", "#program="+ "a".repeat(MAX_LINK+1), "x".repeat(MAX_FILE+1),'{"format":"loopshift-1"}'])assert.throws(()=>parseProgram(text));
const mission=levels[0];
const a=encodeProgram({level:mission,program:[{id:20,op:"TAKE",comment:"a"},{id:100,op:"SEND"}],name:"Shared"});
const source={...a,solved:{"0":{size:1,steps:1}},result:{passed:999},progress:"all"};
const m=decodeProgram(source);
assert(!Object.hasOwn(m.payload,"solved"));
assert(!Object.hasOwn(m.payload,"result"));
const game=fresh(0), original=JSON.stringify(game);
assert.equal(importCapacity(game,mission),"");
assert.equal(JSON.stringify(game),original);
addImportedSolution(game,m);
assert.equal(ensureSolutions(game,mission).entries.length,1);
assert.equal(activeSolution(ensureSolutions(game,mission)).name,"Shared");
assert.equal(activeSolution(ensureSolutions(game,mission)).result,undefined);
assert.deepEqual(game.solved,{});
const oldRows=structuredClone(game.programs[mission.i]);
addImportedSolution(game,m);
const book=ensureSolutions(game,mission);
assert.equal(book.entries.length,2);
assert.deepEqual(solutionRows(game,mission,book.entries[0]),oldRows);
assert.deepEqual(game.solved,{});
for(let i=2;i<6;i++)assert(createSolution(game,mission));
const before=JSON.stringify(game);
assert.throws(()=>addImportedSolution(game,m),/slots/);
assert.equal(JSON.stringify(game),before);
const locked=levels.at(-1), lockedPacket=encodeProgram({level:locked,program:[],name:"Locked"});
assert(!available(locked,game.solved));
assert.equal(importCapacity(game,locked),"Mission locked");
assert.throws(()=>addImportedSolution(game,decodeProgram(lockedPacket)),/locked/);
assert.equal(JSON.stringify(game),before);
const restored=imported(exported(game),0);
assert.deepEqual(restored.solved,{});
assert.equal(ensureSolutions(restored,mission).entries.length,6);
assert.equal(solutionRows(restored,mission,ensureSolutions(restored,mission).entries[0])[0].comment,"a");
assert.throws(()=>decodeProgram({...a,lines:[{line:1,op:"CALL"}]}));
console.log("Program exchange: numbered gaps, Unicode, VM equivalence, drafts, link/file limits, validation, gates and isolated saves passed.");
