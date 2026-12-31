import assert from "node:assert/strict";
import {cleanAliases,cleanComment,withComment,namedOperand,hasRow,sameExecution,ALIAS_LIMIT,COMMENT_LIMIT} from "./annotations.js";
import {grid,put,erase,gaps,closeGaps,size} from "./slots.js";
import {levels} from "./levels.js";
import {run,validate} from "./engine.js";
import {inspectSuite,starCount} from "./review.js";
import {fresh,imported,exported,campaigns,recoverDamaged} from "./saves.js";
import {ensureSolutions,activeSolution,saveDraft,recordResult,duplicateSolution,selectSolution,deleteSolution,restoreBest,sameCode} from "./solutions.js";
import {initialLab,cleanLab,labLevel,labStorage,LAB_KEY} from "./sandbox.js";

const ram={A:0,B:0,N:null}, names=cleanAliases({A:" pivot ",B:"i",N:"length"},ram);
assert.deepEqual(names,{A:"pivot",B:"i",N:"length"});
assert.deepEqual(cleanAliases({A:"a",B:""},ram),{});
for(const invalid of [{A:"B"},{A:"a b"},{A:"12abc"},{A:"LOAD"},{A:"<img>"},{A:"long".repeat(4)},{A:"sum",B:"SUM"},{C:"x"},{A:3}])
  assert.throws(()=>cleanAliases(invalid,ram));
assert.equal(namedOperand({table:"A"},names),"pivot");
assert.equal(namedOperand({table:"B",indirect:true},names),"[i]");
assert.equal(namedOperand({table:"N"},names),"length");
assert.equal(namedOperand({},names),"?");
assert.equal(namedOperand({table:"A"},{}),"A");
assert.equal(cleanComment("  a < b\n then swap  "), "a < b then swap");
assert.equal(cleanComment("   "),undefined);
assert.throws(()=>cleanComment("A".repeat(COMMENT_LIMIT+1)));
assert.throws(()=>cleanComment("\u0000"));
assert.throws(()=>cleanComment(9));

// Comment-only rows are blank to the VM but occupied in the editor.
// They survive gap compaction, insertion, and movements of neighbouring code.
let rows=grid([{id:1,op:"TAKE",comment:"Read sample"},{id:2,op:""},
  {id:3,op:"",comment:"Output phase"},{id:4,op:"SEND",comment:"Emit"},
  {id:5,op:"JUMP",target:3}],8);
assert(hasRow(rows[2]));
assert.equal(size(rows),3);
assert.deepEqual([...gaps(rows)],[1]);
const compact=closeGaps(rows);
assert.equal(compact[1].comment,"Output phase");
assert.equal(compact.find(r=>r.op==="JUMP").target,compact[1].id);
assert(!gaps(compact).size);
assert.equal(put(rows,{op:"TAKE"},2),undefined);
const inserted=put(rows,{op:"LOAD",table:"A"},2,-1,true);
assert(inserted);
assert.equal(inserted.next[3].comment,"Output phase");
assert.equal(inserted.next.find(r=>r.op==="JUMP").target,inserted.next[3].id);
const moved=put(rows,rows[0],6,0,false);
assert(moved);
assert.equal(moved.next[6].comment,"Read sample");
assert.equal(moved.next[0].comment,undefined);
assert.equal(moved.next[2].comment,"Output phase");
const movedNote=put(rows,rows[2],6,2,false);
assert.equal(movedNote.next[6].comment,"Output phase");
assert.equal(movedNote.next[2].comment,undefined);
assert.equal(movedNote.next.find(r=>r.op==="JUMP").target,movedNote.next[6].id);
assert.equal(erase(rows,0)[0].comment,undefined);
const cleared=withComment(rows[2],"");
assert.equal(cleared.comment,undefined);
assert.equal(hasRow(cleared),false);
assert(sameExecution(rows,rows.map(r=>withComment(r,"Revised note"))));
assert(!sameExecution(rows,compact));

// Exact same actual execution with metadata, including a branch into a
// commented blank row and an indirect operand.
const lab=initialLab(), l=labLevel(lab.config);
const code=grid([{id:1,op:"TAKE"},{id:2,op:"STORE",table:"A",indirect:true},
  {id:3,op:"JUMP",target:4},{id:4,op:""},{id:5,op:"LOAD",table:"A",indirect:true},
  {id:6,op:"SEND"},{id:7,op:"JUMP",target:1}],l.limit);
const annotated=code.map((r,i)=>i<8?withComment(r,"Section "+i):r);
assert.deepEqual(validate(annotated,l),validate(code,l));
assert(sameCode(annotated,code));
assert(sameExecution(code,annotated));
assert.equal(size(annotated),size(code));
const a=await inspectSuite(code,l), b=await inspectSuite(annotated,l);
assert(a.allPass && b.allPass);
assert.deepEqual(a,b);
assert.deepEqual(run(annotated,l,l.tests[0]),run(code,l,l.tests[0]));
assert.equal(run(annotated,l,l.tests[0]).out.length,3);

// Campaign slots keep independent aliases, notes and certification.
const mission=levels[2], game=fresh(0);
const instructions=grid([{id:1,op:"TAKE"},{id:2,op:"STORE",table:"A"},
  {id:3,op:"SEND"},{id:4,op:"LOAD",table:"A"},{id:5,op:"SEND"},{id:6,op:"JUMP",target:1}],mission.limit);
const book=ensureSolutions(game,mission), first=activeSolution(book);
const result=await inspectSuite(instructions,mission);
assert(result.allPass);
saveDraft(game,mission,instructions,{A:"sample"});
recordResult(game,mission,instructions,result);
const savedResult={...first.result};
const commented=instructions.map((r,i)=>i===1?withComment(r,"Save a copy"):r);
saveDraft(game,mission,commented,{A:"copy"});
assert.deepEqual(first.result,savedResult);
assert.equal(first.aliases.A,"copy");
game.solved[mission.i]={size:size(commented),steps:result.steps,shortest:commented,fastest:commented,shortestAliases:{A:"copy"},fastestAliases:{A:"copy"}};
assert(duplicateSolution(game,mission));
const second=activeSolution(book);
assert.equal(second.aliases.A,"copy");
assert.notEqual(first.aliases,second.aliases);
assert.equal(game.programs[mission.i][1].comment,"Save a copy");
saveDraft(game,mission,commented.map((r,i)=>i===1?withComment(r,"Experiment"):r),{A:"temp"});
assert.equal(first.aliases.A,"copy");
assert.equal(first.rows[1].comment,"Save a copy");
assert.equal(second.aliases.A,"temp");
assert.deepEqual(second.result,savedResult);
assert(selectSolution(game,mission,1));
assert.equal(game.programs[mission.i][1].comment,"Save a copy");
assert.equal(activeSolution(book).aliases.A,"copy");
const restored=imported(exported(game),0);
assert.deepEqual(JSON.parse(exported(restored)),JSON.parse(exported(game)));
assert.equal(restored.revision,6);
assert.equal(restored.solutions[mission.i].entries[1].rows[1].comment,"Experiment");
assert.equal(restored.solved[mission.i].fastestAliases.A,"copy");
const stars=starCount(mission.i,game.solved[mission.i]);
assert(deleteSolution(game,mission,1));
saveDraft(game,mission,grid([],mission.limit),{A:"temp"});
assert(restoreBest(game,mission,"shortest"));
assert.equal(activeSolution(book).aliases.A,"copy");
assert.equal(game.programs[mission.i][1].comment,"Save a copy");
assert.equal(starCount(mission.i,game.solved[mission.i]),stars);

// Revision-3 campaigns already have multiple slots; migrate without losing
// the active selection, valid code or results.
const old=JSON.parse(exported(restored)).game;old.revision=3;
for(const entry of old.solutions[mission.i].entries){delete entry.aliases;if(entry.rows)for(const r of entry.rows)delete r.comment;}
for(const row of old.programs[mission.i])delete row.comment;
delete old.solved[mission.i].shortestAliases;delete old.solved[mission.i].fastestAliases;
for(const k of ["shortest","fastest"])for(const r of old.solved[mission.i][k])delete r.comment;
const upgraded=imported(exported(old),0);
assert.equal(upgraded.revision,6);assert.equal(upgraded.solutions[mission.i].entries.length,2);
assert.equal(upgraded.solutions[mission.i].active,1);
assert.deepEqual(upgraded.solutions[mission.i].entries[0].result,savedResult);
assert.equal(upgraded.solutions[mission.i].entries[0].aliases,undefined);
const bad=JSON.parse(exported(restored)).game;
bad.solutions[mission.i].entries[0].aliases={A:"<script>"};
assert.throws(()=>imported(exported(bad),0));
assert(recoverDamaged(bad,0).game.programs[mission.i]);

// Existing free-lab backups load; version 2 preserves metadata in backups and
// autosave. Bad or concurrent writes cannot overwrite another draft.
const oldLab={...lab,version:1};delete oldLab.aliases;
assert.equal(cleanLab(oldLab).version,3);
assert.deepEqual(cleanLab(oldLab).aliases,{});
const sample={...lab,aliases:{A:"index",B:"sum"},program:annotated};
assert.equal(cleanLab(sample).program[3].comment,"Section 3");
assert.equal(cleanLab(sample).aliases.A,"index");
assert.throws(()=>cleanLab({...sample,aliases:{A:"N"}}));
const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
const store=labStorage(()=>storage);store.load();assert(store.persist(sample));
const reopened=labStorage(()=>storage), loaded=reopened.load();
assert.equal(loaded.aliases.B,"sum");
assert.equal(loaded.program[3].comment,"Section 3");
assert(reopened.persist({...loaded,aliases:{A:"cursor"}}));
assert.equal(store.persist(sample),false);
assert.equal(JSON.parse(mem.get(LAB_KEY)).aliases.A,"cursor");
console.log("Annotations: safe names, blank and occupied notes, insertion/compaction, VM equivalence, score preservation, slot isolation, record recovery, migration and laboratory backup passed.");
