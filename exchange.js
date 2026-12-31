// Portable programs use visible 1-based line numbers, never editor IDs or scores.
import { levels, available } from "./levels.js?v=1.11.0";
import { cleanAliases, cleanComment, namedOperand, hasRow } from "./annotations.js?v=1.11.0";
import { branches, usesOperand, validate } from "./engine.js?v=1.11.0";
import { cleanConfig, labLevel, initialLab } from "./sandbox.js?v=1.11.0";
import { MAX_NAME, MAX_SOLUTIONS, activeSolution, ensureSolutions, createSolution, renameSolution, saveDraft } from "./solutions.js?v=1.11.0";
export const FORMAT="loopshift-program", VERSION=1, MAX_FILE=250000, MAX_LINK=12000;
const object=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const check=(ok,message)=>{if(!ok)throw Error(message);};
const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const pad=n=>String(n).padStart(2,"0");
const cleanName=v=>{
  check(typeof v==="string"&&v.trim()&&v.length<=MAX_NAME&&!/[\x00-\x1f\x7f]/.test(v),"Invalid program name.");
  return v.trim();
};
function context(source){
  if(source.kind==="mission"){
    check(int(source.mission,1,levels.length),"Unknown mission.");
    return {level:levels[source.mission-1]};
  }
  check(source.kind==="lab","Unknown program context.");
  const config=cleanConfig(source.config);
  return {level:labLevel(config),config};
}
export function decodeProgram(source){
  check(object(source)&&source.format===FORMAT&&source.version===VERSION,"Unsupported Loopshift program format.");
  const {level,config}=context(source), name=cleanName(source.name), aliases=cleanAliases(source.aliases,level.ram);
  check(Array.isArray(source.lines)&&source.lines.length<=level.limit,"Invalid lines or line limit exceeded.");
  const program=Array.from({length:level.limit},(_,i)=>({id:i+1,op:""})), seen=new Set();
  for(const entry of source.lines){
    check(object(entry)&&int(entry.line,1,level.limit)&&!seen.has(entry.line),"Invalid or duplicate line number.");
    seen.add(entry.line);
    const {op,table,cond,n,target,indirect}=entry, row=program[entry.line-1];
    const error=message=>"Line "+pad(entry.line)+": "+message;
    check(typeof op==="string"&&(op===""||level.ops.includes(op)),error("instruction unavailable."));
    row.op=op;
    const comment=cleanComment(entry.comment);
    if(comment)row.comment=comment;
    if(table!==undefined){
      check(usesOperand({op,cond})&&typeof table==="string"&&Object.hasOwn(level.ram,table),error("invalid table."));
      row.table=table;
    }
    if(indirect!==undefined){
      check(typeof indirect==="boolean"&&usesOperand({op,cond})&&(!indirect||level.indexed&&table!=="N"),error("invalid indirect operand."));
      if(indirect)row.indirect=true;
    }
    if(cond!==undefined){
      check(op==="IF"&&level.conditions.includes(cond),error("unavailable condition."));
      row.cond=cond;
    }
    if(n!==undefined){
      check(op==="REPEAT"&&int(n,2,5),error("invalid repeat count."));
      row.n=n;
    }
    if(target!==undefined){
      check(branches.includes(op)&&int(target,1,level.limit),error("invalid jump address."));
      row.target=target;
    }
  }
  const normalized={format:FORMAT,version:VERSION,kind:source.kind,name,
    ...(config?{config}:{mission:level.i+1}),aliases,
    lines:portableLines(program)};
  return {payload:normalized,program,aliases,level,config,name,issue:validate(program,level)};
}
function portableLines(rows){
  const addresses=new Map(rows.map((r,i)=>[r.id,i+1]));
  return rows.flatMap((r,i)=>{
    if(!hasRow(r))return [];
    const line={line:i+1,op:r.op||""};
    if(usesOperand(r)){
      if(r.table!=null)line.table=r.table;
      if(r.indirect)line.indirect=true;
    }
    if(r.op==="IF"&&r.cond!=null)line.cond=r.cond;
    if(r.op==="REPEAT"&&r.n!=null)line.n=r.n;
    if(branches.includes(r.op)&&addresses.has(r.target))line.target=addresses.get(r.target);
    if(r.comment)line.comment=r.comment;
    return [line];
  });
}
export function encodeProgram({level,program,aliases={},name,config}){
  return decodeProgram({format:FORMAT,version:VERSION,kind:config?"lab":"mission",name,
    ...(config?{config}:{mission:level.i+1}),aliases,lines:portableLines(program)}).payload;
}
export function listing(decoded){
  const {program,aliases}=decoded;
  let end=program.findLastIndex(hasRow);
  for(const r of program)if(branches.includes(r.op)&&r.target)end=Math.max(end,r.target-1);
  return program.slice(0,end+1).map((r,i)=>{
    let instruction=r.op;
    if(r.op==="IF")instruction+=" "+(r.cond??"?");
    if(usesOperand(r))instruction+=" "+namedOperand(r,aliases);
    if(r.op==="REPEAT")instruction+=" "+(r.n??"?");
    if(branches.includes(r.op))instruction+=" → "+(r.target?pad(r.target):"?");
    return pad(i+1)+"  "+instruction+(r.comment?(instruction?"  ":"")+"// "+r.comment:"");
  }).join("\n");
}
function encode64(text){
  const bytes=new TextEncoder().encode(text);
  let binary="";
  for(let i=0;i<bytes.length;i+=4096)binary+=String.fromCharCode(...bytes.subarray(i,i+4096));
  return btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function decode64(token){
  check(token.length<=MAX_LINK&&/^[A-Za-z0-9_-]+$/.test(token)&&token.length%4!==1,"Invalid or oversized share link.");
  try {
    const raw=atob(token.replace(/-/g,"+").replace(/_/g,"/"));
    const text=new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(raw,c=>c.charCodeAt(0)));
    check(encode64(text)===token,"Invalid share link.");
    return text;
  }catch{throw Error("Invalid share link.");}
}
export function shareLink(payload,base){
  const url=new URL("./",base);
  url.hash="program="+encode64(JSON.stringify(payload));
  return url.href.length<=MAX_LINK?url.href:null;
}
export function parseProgram(text){
  check(typeof text==="string"&&text.length<=MAX_FILE,"Program file is too large.");
  let raw=text.trim().replace(/^\uFEFF/,"");
  if(/^https?:\/\//i.test(raw)||raw.startsWith("#")){
    const hash=raw.startsWith("#")?raw:new URL(raw).hash;
    check(hash.startsWith("#program="),"Not a Loopshift program link.");
    raw=decode64(hash.slice(9));
  }
  let source;
  try{source=JSON.parse(raw);}catch{throw Error("Choose a Loopshift program file or paste a share link.");}
  return decodeProgram(source);
}
// Inspect without lazily creating solution slots in the actual game.
const clone=v=>JSON.parse(JSON.stringify(v));
function vacant(game,level,book){
  const entry=activeSolution(book);
  return book.entries.length===1&&entry.name==="Solution 1"&&!entry.result&&
    !Object.keys(entry.aliases??{}).length&&!(game.programs[level.i]??[]).some(hasRow);
}
export function importCapacity(game,level){
  if(!available(level,game.solved))return "Mission locked";
  const probe=clone(game), book=ensureSolutions(probe,level);
  return book.entries.length<MAX_SOLUTIONS||vacant(probe,level,book)?"":"All solution slots used";
}
// Mutate only after the caller selected an unlocked game; never import results.
export function addImportedSolution(game,decoded){
  const {level,program,aliases,name}=decoded;
  check(!decoded.config,"Choose the free lab for an experiment.");
  const blocked=importCapacity(game,level);
  check(!blocked,blocked);
  const book=ensureSolutions(game,level);
  if(vacant(game,level,book)){
    renameSolution(game,level,book.active,name);
    saveDraft(game,level,clone(program),aliases);
    delete activeSolution(book).result;
  }else{
    check(createSolution(game,level,{rows:program,name,aliases}),"All solution slots used");
  }
  game.at=level.i;game.afterWin=false;
  return game;
}
export function importedExperiment(decoded){
  check(decoded.config,"Not a free lab experiment.");
  return {...initialLab(),config:clone(decoded.config),program:clone(decoded.program),aliases:{...decoded.aliases}};
}
