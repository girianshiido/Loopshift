// Display-only metadata: neither names nor comments are VM operands.
export const ALIAS_LIMIT=12, COMMENT_LIMIT=140;
const own=(o,k)=>Object.hasOwn(o,k);
const reserved=new Set(["A","B","C","D","N","TAKE","SEND","STORE","LOAD","SWAP",
  "ADD","SUB","INC","DEC","HALF","JUMP","IF","REPEAT","PUSH","POP","CALL","RET",
  "NEG","ZERO","POS","LETTER","EMPTY"]);
export function cleanAliases(value,ram) {
  if(value===undefined)return {};
  if(!value || typeof value!=="object" || Array.isArray(value))throw Error("Invalid register names.");
  const result={},names=new Set();
  for(const [key,raw] of Object.entries(value)) {
    if(!own(ram,key) || !/^[A-Z]$/.test(key) || typeof raw!=="string")
      throw Error("Invalid register name.");
    const name=raw.trim(), upper=name.toUpperCase();
    if(!name || upper===key) continue;
    if(name.length>ALIAS_LIMIT || !/^[A-Za-z][A-Za-z0-9_]*$/.test(name))
      throw Error(key+": use 1–"+ALIAS_LIMIT+" letters, digits or underscores, starting with a letter.");
    if(reserved.has(upper))throw Error(key+": "+name+" is reserved.");
    if(names.has(upper))throw Error("Register names must be unique.");
    names.add(upper);result[key]=name;
  }
  return result;
}
export function cleanComment(raw) {
  if(raw===undefined)return undefined;
  if(typeof raw!=="string" || raw.length>COMMENT_LIMIT ||
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(raw))
    throw Error("Invalid line comment.");
  return raw.trim().replace(/\s+/gu," ")||undefined;
}
export function withComment(row,raw) {
  const comment=cleanComment(raw),next={...row};
  if(comment)next.comment=comment;else delete next.comment;
  return next;
}
export function namedOperand(row,aliases={}) {
  const key=row.table;
  if(!key)return "?";
  const name=own(aliases,key)?aliases[key]:key;
  return row.indirect?"["+name+"]":name;
}
export function hasRow(row) {return !!(row?.op || row?.comment);}

// A metadata edit keeps the VM, trace, score and breakpoints intact. Compare
// identities and all instruction fields rather than just the executed opcodes.
export function sameExecution(a,b) {
  return a.length===b.length && a.every((r,i)=>{
    const other=b[i];
    return ["id","op","table","cond","n","target","indirect"].every(k=>r[k]===other[k]);
  });
}
