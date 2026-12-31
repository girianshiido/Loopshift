import { cleanHintProgress } from "./hints.js?v=1.12.0";
import { cleanAliases, cleanComment } from "./annotations.js?v=1.12.0";
import { levels, available, missionOrder, revisionIds, newGoalIds, wingLevels } from "./levels.js?v=1.12.0";
import { MAX_SOLUTIONS, MAX_NAME, bestResult } from "./solutions.js?v=1.12.0";
import { run } from "./engine.js?v=1.12.0";

const revised = new Set(revisionIds), newGoal = new Set(newGoalIds);
// Validate archived code against the original mission, not a new palette/cap.
const previousRules = {
  13: {"limit":6,"ops":["TAKE","SEND","JUMP","IF"],"ram":{},"conditions":["LETTER","ZERO"]},
  14: {"limit":6,"ops":["TAKE","SEND","JUMP","IF"],"ram":{},"conditions":["NEG","ZERO"]},
  17: {"limit":10,"ops":["TAKE","SEND","JUMP","STORE","LOAD","ADD","SUB","IF"],"ram":{"A":2},"conditions":["NEG","ZERO","POS"]},
  18: {"limit":4,"ops":["TAKE","SEND","JUMP"],"ram":{},"conditions":["NEG","ZERO","POS"]},
  20: {"limit":10,"ops":["TAKE","SEND","JUMP","STORE","LOAD"],"ram":{"A":null},"conditions":["NEG","ZERO","POS"]},
  22: {"limit":6,"ops":["TAKE","SEND","JUMP","REPEAT"],"ram":{},"conditions":["NEG","ZERO","POS"]},
  23: {"limit":11,"ops":["TAKE","SEND","JUMP","STORE","LOAD","ADD","SUB","IF","INC"],"ram":{"A":0,"B":0},"conditions":["NEG","ZERO","POS"]},
  28: {"limit":29,"ops":["TAKE","SEND","JUMP","STORE","LOAD","ADD","SUB","IF","SWAP"],"ram":{"A":null,"B":null,"C":null},"conditions":["NEG","ZERO","POS"]},
  30: {"limit":8,"ops":["TAKE","SEND","JUMP","STORE","LOAD","ADD","SUB","IF","DEC"],"ram":{"A":null},"conditions":["NEG","ZERO","POS"]},
  31: {"limit":14,"ops":["TAKE","SEND","JUMP","STORE","LOAD","ADD","SUB","IF","INC","DEC"],"ram":{"A":null,"B":null},"conditions":["NEG","ZERO","POS"]},
  32: {"limit":15,"ops":["TAKE","SEND","JUMP","STORE","LOAD","ADD","SUB","IF","INC","DEC"],"ram":{"A":null,"B":null},"conditions":["NEG","ZERO","POS"]},
  34: {"limit":18,"ops":["TAKE","SEND","JUMP","STORE","LOAD","ADD","SUB","IF","INC","DEC","SWAP"],"ram":{"A":null,"B":null,"C":null},"conditions":["NEG","ZERO","POS"]},
  35: {"limit":28,"ops":["TAKE","SEND","JUMP","STORE","LOAD","ADD","SUB","IF","INC","DEC","SWAP"],"ram":{"A":null,"B":null,"C":1},"conditions":["NEG","ZERO","POS"]},
  36: {"limit":10,"ops":["TAKE","SEND","JUMP","STORE","LOAD","ADD","SUB","IF"],"ram":{"A":null,"B":3},"conditions":["NEG","ZERO","POS"]},
  37: {"limit":19,"ops":["TAKE","SEND","JUMP","STORE","LOAD","ADD","SUB","IF","INC","DEC"],"ram":{"A":null,"B":null,"C":null},"conditions":["NEG","ZERO","POS"]},
  40: {"limit":18,"ops":["TAKE","SEND","JUMP","STORE","LOAD","ADD","SUB","IF","INC","DEC"],"ram":{"A":null,"B":null,"C":1},"conditions":["NEG","ZERO","POS"]},
  42: {"limit":7,"ops":["TAKE","SEND","JUMP","STORE","LOAD"],"ram":{"A":0,"N":null},"conditions":["NEG","ZERO","POS"]},
  43: {"limit":7,"ops":["TAKE","STORE","JUMP"],"ram":{"A":0,"N":null},"conditions":["NEG","ZERO","POS"]},
  46: {"limit":6,"ops":["TAKE","STORE","INC","JUMP"],"ram":{"A":0,"N":null},"conditions":["NEG","ZERO","POS"]},
  52: {"limit":20,"ops":["LOAD","STORE","INC","DEC","ADD","SUB","IF","JUMP","SWAP"],"ram":{"A":0,"B":0,"N":null},"conditions":["NEG","ZERO","POS"]},
  58: {"limit":22,"ops":["TAKE","PUSH","POP","SEND","JUMP","IF","LOAD"],"ram":{"A":0,"B":1},"conditions":["NEG","ZERO","EMPTY"]},
  69: {"limit":21,"ops":["LOAD","STORE","SUB","IF","JUMP","INC","SEND","ADD","HALF"],"ram":{"A":0,"B":0,"C":0,"N":null},"conditions":["NEG","ZERO","POS"]},
  70: {"limit":27,"ops":["TAKE","LOAD","STORE","SUB","IF","JUMP","INC","SEND","ADD","HALF"],"ram":{"A":0,"B":0,"C":0,"D":0,"N":null},"conditions":["NEG","ZERO","POS"]},
  71: {"limit":28,"ops":["LOAD","STORE","SUB","IF","JUMP","INC","SEND","ADD","HALF","DEC"],"ram":{"A":0,"B":0,"C":0,"D":0,"N":null},"conditions":["NEG","ZERO","POS"]},
};

const key = "loopshift-campaigns";
const legacy = "loopshift-v1";
export const fresh = (slot) => ({
  revision: 6, archive: {}, certificationArchive: {}, solutions: {}, hintProgress: {}, at: 0, afterWin: false, speed: 1, programs: {}, solved: {}, name: "Milo " + (slot + 1),
});
export function resumePlan(game) {
  const current = levels[game.at];
  if (available(current, game.solved)) {
    if (game.afterWin && game.solved[current.i] && !game.solved[current.i].legacy) {
      const next = wingLevels[current.wing].slice(current.position + 1)
        .find(l => !game.solved[l.i] && available(l, game.solved));
      const master=wingLevels.at(-1)[0];
      // The completed original campaign leads straight into the new finale.
      const finalEntry=!current.finale&&!game.solved[master.i]&&available(master,game.solved)?master:null;
      const destination=next??finalEntry;
      return destination ? {id:destination.i,map:false} : {id:current.i,map:true};
    }
    return {id:current.i,map:false};
  }
  return {id:missionOrder.find(l => !game.solved[l.i] && available(l, game.solved))?.i ?? 0,map:false};
}
export const resume = game => resumePlan(game).id;

function check(valid) {
  if (!valid) throw new Error("Invalid Loopshift save");
}
const integer = n => Number.isSafeInteger(n) && n >= 0 && n < 1e9;
const object = value => value && typeof value === "object" && !Array.isArray(value);

// Validate displayable fields as well as instructions. A draft can have
// empty rows, unbound jumps and unfinished operands.
function program(rows, l) {
  check(Array.isArray(rows) && rows.length <= l.limit);
  const ids = new Set();
  return rows.map(row => {
    check(object(row));
    const { id, op, table, cond, n, target, indirect } = row;
    check(integer(id) && !ids.has(id));
    ids.add(id);
    check(op === "" || l.ops.includes(op));
    check(table == null || typeof table === "string" && Object.hasOwn(l.ram, table));
    check(cond == null || l.conditions.includes(cond));
    check(n == null || [2,3,4,5].includes(n));
    check(target == null || integer(target));
    check(indirect == null || typeof indirect === "boolean");
    const comment=cleanComment(row.comment);
    return { id, op, table, cond, n, target, indirect, ...(comment?{comment}:{}) };
  });
}
function score(record, l, migrated = false) {
  check(object(record));
  const {size, steps, shortest, fastest, legacy} = record;
  check(integer(size) && integer(steps));
  const best = {size, steps};
  if (legacy !== undefined) {
    check(migrated && legacy === true);
    best.legacy = true;
  }
  if (shortest) best.shortest = program(shortest,l);
  if (fastest) best.fastest = program(fastest,l);
  for(const k of ["shortest","fastest"]) if(record[k+"Aliases"]!==undefined) {
    check(best[k]!==undefined);
    const aliases=cleanAliases(record[k+"Aliases"],l.ram);
    if(Object.keys(aliases).length)best[k+"Aliases"]=aliases;
  }
  return best;
}
function stillFits(rows, l) {
  try { return program(rows,l); } catch { return undefined; }
}
function recertify(record, l) {
  // A new task has to be solved afresh. Retain the clearance, not old costs.
  const inherited = {size:record.size, steps:record.steps, legacy:true};
  if (newGoal.has(l.i)) return inherited;
  let best;
  for (const rows of [record.shortest,record.fastest]) {
    const code = rows && stillFits(rows,l);
    if (!code) continue;
    let steps = 0, passed = true;
    for (const t of l.tests) {
      const result = run(code,l,t);
      if (!result.done) { passed = false; break; }
      steps += result.steps;
    }
    if (!passed) continue;
    const size = code.filter(c=>c.op).length;
    if (!best) best = {size,steps,shortest:code,fastest:code};
    else {
      if (size < best.size) { best.size=size; best.shortest=code; }
      if (steps < best.steps) { best.steps=steps; best.fastest=code; }
    }
  }
  return best ?? inherited;
}
function recertifyExpanded(record,l,revision) {
  const historical={size:record.size,steps:record.steps,legacy:true};
  if(record.legacy)return historical;
  let best;
  const equivalent=JSON.stringify(record.shortest)===JSON.stringify(record.fastest);
  for(const key of ["shortest","fastest"]){
    const rows=record[key];
    if(!rows)continue;
    const known=revision===5&&(key==="fastest"||equivalent);
    let steps=known?record.steps:0,passed=true;
    for(const t of known?l.tests.slice(l.previousCaseCount):l.tests){
      const r=run(rows,l,t);
      if(!r.done){passed=false;break;}
      steps+=r.steps;
    }
    if(!passed)continue;
    const size=rows.filter(c=>c.op).length,aliases=record[key+"Aliases"];
    if(!best) best={size,steps,shortest:rows,fastest:rows,...(aliases?{shortestAliases:aliases,fastestAliases:aliases}:{})};
    else{
      if(size<best.size){best.size=size;best.shortest=rows;delete best.shortestAliases;if(aliases)best.shortestAliases=aliases;}
      if(steps<=best.steps){best.steps=steps;best.fastest=rows;delete best.fastestAliases;if(aliases)best.fastestAliases=aliases;}
    }
    if(equivalent&&key==="shortest"&&JSON.stringify(record.shortestAliases)===JSON.stringify(record.fastestAliases))break;
  }
  return best??historical;
}
function clean(source, slot) {
  check(object(source) && object(source.programs) && object(source.solved));
  check(integer(source.at) && source.at < levels.length);
  check([undefined,2,3,4,5,6].includes(source.revision));
  const old = source.revision === undefined;
  const game = fresh(slot);
  game.at = source.at;
  game.hintProgress = cleanHintProgress(source.hintProgress,levels);
  if (typeof source.name === "string" && source.name.trim())
    game.name = source.name.trim().slice(0, 24);
  if ([1,2,4,8,32].includes(source.speed)) game.speed = source.speed;
  for (const [k, rows] of Object.entries(source.programs)) {
    check(integer(+k) && String(+k) === k && levels[k]);
    if (old && revised.has(+k)) {
      const prior = program(rows,previousRules[k]);
      (game.archive[k] ??= {}).program = prior;
      const compatible = !newGoal.has(+k) && stillFits(prior,levels[k]);
      if (compatible) game.programs[k] = compatible;
    } else game.programs[k] = program(rows,levels[k]);
  }
  for (const [k, record] of Object.entries(source.solved)) {
    check(integer(+k) && String(+k) === k && levels[k] && object(record));
    if (old && revised.has(+k)) {
      const prior = score(record,previousRules[k]);
      (game.archive[k] ??= {}).record = prior;
      game.solved[k] = recertify(prior,levels[k]);
    } else {
      const prior=score(record,levels[k],!old&&(source.revision===6||revised.has(+k)));
      if(source.revision!==6&&!prior.legacy){
        game.certificationArchive[k]=prior;
        game.solved[k]=recertifyExpanded(prior,levels[k],source.revision);
      }else game.solved[k]=prior;
    }
  }
  if (!old && source.archive !== undefined) {
    check(object(source.archive));
    for (const [k,entry] of Object.entries(source.archive)) {
      check(String(+k) === k && revised.has(+k) && object(entry));
      const archive = {};
      if (entry.program) archive.program = program(entry.program,previousRules[k]);
      if (entry.record) archive.record = score(entry.record,previousRules[k]);
      game.archive[k] = archive;
    }
  }
  if(source.revision===6&&source.certificationArchive!==undefined){
    check(object(source.certificationArchive));
    for(const [k,entry] of Object.entries(source.certificationArchive)){
      check(integer(+k)&&String(+k)===k&&levels[k]);
      game.certificationArchive[k]=score(entry,levels[k],true);
    }
  }
  if ([3,4,5,6].includes(source.revision) && source.solutions !== undefined) {
    check(object(source.solutions));
    for (const [k,book] of Object.entries(source.solutions)) {
      check(integer(+k) && String(+k) === k && levels[k] && Object.hasOwn(game.programs,k));
      const l = levels[k];
      check(object(book) && integer(book.active) && integer(book.next) &&
        Array.isArray(book.entries) && book.entries.length >= 1 && book.entries.length <= MAX_SOLUTIONS);
      const ids = new Set();
      const entries = book.entries.map(entry => {
        check(object(entry) && integer(entry.id) && entry.id > 0 && !ids.has(entry.id) &&
          entry.id < book.next && typeof entry.name === "string" &&
          entry.name.trim() === entry.name && entry.name.length > 0 && entry.name.length <= MAX_NAME);
        ids.add(entry.id);
        const result = entry.result;
        const cleanEntry = {id:entry.id,name:entry.name};
        const aliases=cleanAliases(entry.aliases,l.ram);
        if(Object.keys(aliases).length)cleanEntry.aliases=aliases;
        if(entry.id === book.active) check(entry.rows === undefined);
        else cleanEntry.rows=program(entry.rows,l);
        if(result !== undefined) {
          check(object(result) && (result.total===l.tests.length || source.revision!==6&&result.total===l.previousCaseCount) && integer(result.passed) && result.passed<=result.total);
          cleanEntry.result={passed:result.passed,total:result.total};
          for(const field of ["steps","reads","writes"]) if(result[field] !== undefined) {
            check(integer(result[field]));
            cleanEntry.result[field]=result[field];
          }
        }
        // Revision 4's signature did not distinguish IF EQ operands.
        // Old cached certifications may therefore describe another draft.
        // Records themselves came from execution and remain intact.
        const rows=entry.id===book.active?game.programs[k]:cleanEntry.rows;
        if(source.revision!==6 && result){
          // Recompute previously certified drafts on the expanded suite when
          // their exact old metrics are unavailable; invalidate partial reports.
          if(result.total!==l.tests.length){
            const verified=bestResult(rows,l,game.solved[k]);
            if(verified)cleanEntry.result=verified;else delete cleanEntry.result;
          }
        }
        if(source.revision<5 && result && rows.some(r=>r.op==="IF"&&r.cond==="EQ")){
          const verified=bestResult(rows,l,game.solved[k]);
          if(verified)cleanEntry.result=verified;else delete cleanEntry.result;
        }
        return cleanEntry;
      });
      check(ids.has(book.active));
      game.solutions[k]={active:book.active,next:book.next,entries};
    }
  }
  const best = game.solved[game.at], draft = game.programs[game.at];
  // 1.1.0 did not store the completion flag; infer it only from a matching
  // certified draft. Do not treat inherited clearances as fresh wins.
  game.afterWin = typeof source.afterWin === "boolean" ? source.afterWin :
    !!(!old && best && !best.legacy && draft &&
      [best.shortest,best.fastest].some(rows => rows && JSON.stringify(rows) === JSON.stringify(draft)));
  return game;
}
export function imported(text, slot) {
  const file = JSON.parse(text);
  check(file?.format === "loopshift-1");
  return clean(file.game, slot);
}
export const exported = game => JSON.stringify({format:"loopshift-1", game});

// A broken record must not prevent the remaining campaigns from loading.
export function recoverDamaged(raw, slot) {
  if (!object(raw) || ![undefined,2,3,4,5,6].includes(raw.revision)) return null;
  const base = {...raw, at:integer(raw.at) && raw.at < levels.length ? raw.at : 0,
    programs:{}, solved:{}, archive:{}, certificationArchive:{}, solutions:{}, afterWin:false};
  const game = clean(base,slot);
  let kept = 0, lost = 0;
  for (const field of ["programs","solved","archive","certificationArchive"]) {
    if (!object(raw[field])) { if (raw[field] !== undefined || !["archive","certificationArchive"].includes(field)) lost++; continue; }
    for (const [k,value] of Object.entries(raw[field])) {
      try {
        const part = clean({...base,[field]:{[k]:value}},slot);
        Object.assign(game.programs,part.programs);
        Object.assign(game.solved,part.solved);
        Object.assign(game.certificationArchive,part.certificationArchive);
        for (const [id,entry] of Object.entries(part.archive))
          Object.assign(game.archive[id] ??= {},entry);
        kept++;
      } catch { lost++; }
    }
  }
  if([3,4,5,6].includes(raw.revision) && raw.solutions!==undefined) {
    if(!object(raw.solutions)) lost++;
    else for(const [k,value] of Object.entries(raw.solutions)) {
      try {
        check(Object.hasOwn(game.programs,k));
        const part=clean({...base,programs:{[k]:game.programs[k]},solutions:{[k]:value}},slot);
        Object.assign(game.solutions,part.solutions);
        kept++;
      } catch { lost++; }
    }
  }
  return kept ? {game,kept,lost} : null;
}

export function campaigns(getStore) {
  const book = {slots:[null,null,null], damaged:[null,null,null], recovery:[], last:0, unreadable:null};
  let store, previous;
  try {
    store = getStore();
    previous = store.getItem(key);
    if (previous !== null) {
      const raw = JSON.parse(previous);
      check(object(raw) && Array.isArray(raw.slots) && raw.slots.length === 3);
      if (Array.isArray(raw.recovery)) book.recovery = raw.recovery;
      else if (raw.recovery !== undefined) book.recovery = [{slot:null,raw:raw.recovery}];
      for (const [i,value] of raw.slots.entries()) {
        if (value === null) continue;
        try { book.slots[i] = clean(value,i); }
        catch { book.damaged[i] = {raw:value}; }
      }
      book.last = [0,1,2].includes(raw.last) ? raw.last : 0;
    } else {
      const old = store.getItem(legacy);
      if (old) {
        try { const raw = JSON.parse(old); try { book.slots[0] = clean(raw,0); }
          catch { book.damaged[0] = {raw}; } }
        catch { book.damaged[0] = {raw:old}; }
      }
    }
  } catch {
    // An unreadable envelope cannot safely be overwritten.
    book.unreadable = previous ?? null;
    if (previous == null) store = null;
  }
  if (!book.slots[book.last]) book.last = Math.max(0,book.slots.findIndex(Boolean));
  const serialize = () => JSON.stringify({
    slots:book.slots.map((game,i) => book.damaged[i] ? book.damaged[i].raw : game),
    last:book.last,recovery:book.recovery,
  });
  let baseline = serialize();
  book.free = () => book.slots.findIndex((game,i) => game === null && !book.damaged[i]);
  book.isDirty = () => serialize() !== baseline;
  book.replaceDamaged = (i,copy) => {
    if (!book.damaged[i]) return false;
    book.recovery.push({slot:i,raw:book.damaged[i].raw});
    book.damaged[i] = null;
    book.slots[i] = copy;
    book.last = i;
    return true;
  };
  book.persist = () => {
    try {
      if (!store || book.unreadable !== null || store.getItem(key) !== previous) return false;
      const next = serialize();
      if (next !== previous) store.setItem(key,next);
      previous = baseline = next;
      return true;
    } catch { return false; }
  };
  book.rebuild = () => {
    if (book.unreadable === null || !store) return false;
    const raw = book.unreadable;
    book.recovery.push({slot:null,raw});
    book.unreadable = null;
    if (book.persist()) return true;
    book.unreadable = raw;
    book.recovery.pop();
    return false;
  };
  return book;
}
