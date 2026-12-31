import { cleanAliases, cleanComment } from "./annotations.js?v=1.10.0";
// The free laboratory is intentionally separate from the campaign and its stars.
export const LAB_KEY = "loopshift-free-lab-v1";
export const LAB_LIMIT = 96, CASE_LIMIT = 8, INPUT_LIMIT = 128, RACK_LIMIT = 16;
export const labOps = ["TAKE","SEND","STORE","LOAD","SWAP","ADD","SUB","INC","DEC","HALF","JUMP","IF","REPEAT","PUSH","POP","CALL","RET"];
const conditions = ["NEG","ZERO","POS","LETTER","EMPTY","EQ","END"];
const registers = ["A","B","C","D"];
const integer = n => Number.isSafeInteger(n);
const value = x => integer(x) || typeof x === "string" && /^[A-Z]$/.test(x);
const cell = x => x === null || value(x);
const object = x => x && typeof x === "object" && !Array.isArray(x);
const check = (ok, message) => { if (!ok) throw new Error(message); };
const values = (a, max, accepts, field, min=0) => {
  check(Array.isArray(a) && a.length >= min && a.length <= max && a.every(accepts), field + ": invalid data.");
  return [...a];
};

export function parseValues(text, {empty=false,max=INPUT_LIMIT,field="Values"}={}) {
  const tokens = String(text).trim().split(/[\s,;]+/).filter(Boolean);
  const result=tokens.flatMap(t => {
    if (empty && /^[.·_]$/.test(t)) return null;
    if (/^[+-]?\d+$/.test(t) && integer(Number(t))) return Number(t);
    if (/^[A-Za-z]$/.test(t)) return t.toUpperCase();
    if (/^"[A-Za-z]*"$/.test(t)) return [...t.slice(1,-1).toUpperCase()];
    throw new Error(field + ": use integers, A–Z, quoted words" + (empty ? " or . for an empty cell." : "."));
  });
  check(result.length<=max,field+": at most "+max+" values.");
  return result;
}
export const formatValues = a => a.map(x=>x === null ? "." : String(x)).join(" ");
export function parseRegister(text,key) {
  const a = parseValues(text,{empty:true,max:1,field:key});
  return a[0] ?? null;
}
export function parseBudget(text,field) {
  if (String(text).trim() === "") return null;
  const n = Number(text);
  check(/^\d+$/.test(String(text).trim()) && integer(n) && n>=0 && n<=4000, field + ": enter 0–4000 or leave blank.");
  return n;
}
export function initialLab() {
  return {version:3, speed:1, selected:0, program:[], aliases:{}, config:{
    ram:{A:0,B:1,C:0,D:0}, readOnly:false, cases:[
      {input:[7,-3,4],cells:[4,1,3,2],expected:null,final:null,maxReads:null,maxWrites:null}
    ]
  }};
}
export function cleanConfig(config) {
  check(object(config) && object(config.ram) && typeof config.readOnly === "boolean","Invalid lab settings.");
  const ram = {};
  for (const k of registers) {
    check(cell(config.ram[k]), "Register " + k + ": invalid value.");
    ram[k] = config.ram[k];
  }
  check(Array.isArray(config.cases) && config.cases.length>0 && config.cases.length<=CASE_LIMIT,"Use 1–8 cases.");
  return {ram,readOnly:config.readOnly,cases:config.cases.map((c,i)=>{
    const prefix = "Case "+(i+1)+" · ";
    check(object(c),prefix+"invalid case.");
    const input=values(c.input,INPUT_LIMIT,value,prefix+"IN"),
      cells=values(c.cells,RACK_LIMIT,cell,prefix+"Rack",1);
    const expected=c.expected===null ? null : values(c.expected,INPUT_LIMIT,value,prefix+"Expected OUT");
    const final=c.final===null ? null : values(c.final,RACK_LIMIT,cell,prefix+"Expected rack");
    check(final===null || final.length===cells.length,prefix+"expected rack must contain "+cells.length+" cells.");
    for (const [k,v] of [["Read limit",c.maxReads],["Write limit",c.maxWrites]])
      check(v===null || integer(v)&&v>=0&&v<=4000,prefix+k+": enter 0–4000 or leave blank.");
    return {input,cells,expected,final,maxReads:c.maxReads,maxWrites:c.maxWrites};
  })};
}
// Only the sandbox creates exploratory VM cases. Campaign cases never set these flags.
export function labLevel(config) {
  const c=cleanConfig(config);
  return {free:true,i:-1,name:"Free lab",goal:"Free experiment",number:0,wing:0,
    limit:LAB_LIMIT,ops:[...labOps],conditions:[...conditions],indexed:true,
    readOnlyRack:c.readOnly,ram:{...c.ram,N:null},tests:c.cases.map(t=>({
      free:true,observeOut:t.expected===null,input:t.input,cells:t.cells,expected:t.expected??[],
      ...(t.final!==null?{final:t.final}:{}),
      ...(t.maxReads!==null?{maxReads:t.maxReads}:{}),
      ...(t.maxWrites!==null?{maxWrites:t.maxWrites}:{})
    }))};
}
function cleanProgram(rows) {
  check(Array.isArray(rows) && rows.length<=LAB_LIMIT,"Invalid lab program.");
  const ids=new Set();
  return rows.map(row=>{
    check(object(row),"Invalid instruction.");
    const {id,op,table,cond,n,target,indirect}=row;
    check(integer(id)&&id>=0&&id<1e9&&!ids.has(id),"Invalid line address.");
    ids.add(id);
    check(op===""||labOps.includes(op),"Unknown instruction.");
    check(table==null||[...registers,"N"].includes(table),"Invalid register.");
    check(cond==null||conditions.includes(cond),"Invalid condition.");
    check(n==null||[2,3,4,5].includes(n),"Invalid repeat.");
    check(target==null||integer(target)&&target>=0&&target<1e9,"Invalid jump address.");
    check(indirect==null||typeof indirect==="boolean","Invalid operand.");
    const comment=cleanComment(row.comment);
    return {id,op,table,cond,n,target,indirect,...(comment?{comment}:{})};
  });
}
export function cleanLab(source) {
  check(object(source) && [1,2,3].includes(source.version),"Not a Loopshift free lab backup.");
  const config=cleanConfig(source.config), program=cleanProgram(source.program), ram={...config.ram,N:null};
  let baseline;
  if(source.baseline!==undefined){
    check(object(source.baseline),"Invalid comparison baseline.");
    baseline={program:cleanProgram(source.baseline.program),aliases:cleanAliases(source.baseline.aliases,ram)};
  }
  return {version:3,config,program,aliases:cleanAliases(source.aliases,ram),...(baseline?{baseline}:{}),speed:[1,2,4,8,32].includes(source.speed)?source.speed:1,
    selected:integer(source.selected)&&source.selected>=0&&source.selected<config.cases.length?source.selected:0};
}

// Preserve malformed data and refuse to overwrite a newer tab's draft.
export function labStorage(getStorage) {
  let base=null, blocked=false, available=true, rawDamaged=null;
  function load() {
    try {
      base=getStorage().getItem(LAB_KEY);
      blocked=false; available=true; rawDamaged=null;
      if (base===null) return initialLab();
      try { return cleanLab(JSON.parse(base)); }
      catch { blocked=true; rawDamaged=base; return initialLab(); }
    } catch { available=false; return initialLab(); }
  }
  function persist(draft, {replaceDamaged=false}={}) {
    try {
      const storage=getStorage();
      if (!available || blocked&&!replaceDamaged || storage.getItem(LAB_KEY)!==base) return false;
      const next=JSON.stringify(cleanLab(draft));
      storage.setItem(LAB_KEY,next);
      base=next; blocked=false; rawDamaged=null;
      return true;
    } catch { return false; }
  }
  return {load,persist,get damaged(){return rawDamaged;}};
}

export function configFields(config) {
  return {ram:Object.fromEntries(registers.map(k=>[k,config.ram[k]===null?"":String(config.ram[k])])),
    readOnly:config.readOnly,cases:config.cases.map(c=>({
      input:formatValues(c.input),cells:formatValues(c.cells),
      checkOut:c.expected!==null,expected:formatValues(c.expected??[]),
      checkRack:c.final!==null,final:formatValues(c.final??[]),
      maxReads:c.maxReads===null?"":String(c.maxReads),
      maxWrites:c.maxWrites===null?"":String(c.maxWrites)
    }))};
}
export function configFromFields(fields) {
  return cleanConfig({readOnly:fields.readOnly,ram:Object.fromEntries(registers.map(k=>[k,parseRegister(fields.ram[k],k)])),
    cases:fields.cases.map((c,i)=>{
      const field=label=>"Case "+(i+1)+" · "+label;
      return {input:parseValues(c.input,{field:field("IN")}),
        cells:parseValues(c.cells,{empty:true,max:RACK_LIMIT,field:field("Rack")}),
        expected:c.checkOut?parseValues(c.expected,{field:field("Expected OUT")}):null,
        final:c.checkRack?parseValues(c.final,{empty:true,max:RACK_LIMIT,field:field("Expected rack")}):null,
        maxReads:parseBudget(c.maxReads,field("Read limit")),maxWrites:parseBudget(c.maxWrites,field("Write limit"))};
    })});
}
