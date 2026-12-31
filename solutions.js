import { grid, size } from "./slots.js?v=1.12.0";
import { branches, usesOperand } from "./engine.js?v=1.12.0";

export const MAX_SOLUTIONS = 6;
export const MAX_NAME = 24;
const withResult = result => result ? {result:{...result}} : {};
const withAliases=aliases=>aliases&&Object.keys(aliases).length?{aliases:{...aliases}}:{};
const matchingAliases=(rows,score)=>score&&!score.legacy?(sameCode(rows,score.shortest)?score.shortestAliases:sameCode(rows,score.fastest)?score.fastestAliases:undefined):undefined;
const copy = rows => rows.map(row=>({...row}));
export const activeSolution = book => book.entries.find(e=>e.id===book.active);

// Compare actual instructions, not incidental row identities or unused fields
// attached by the block editor. Preserve the position of every instruction
// and every branch destination, including jumps into empty rows.
function signature(rows) {
  const addresses = new Map(rows.map((r,i)=>[r.id,i]));
  return JSON.stringify(rows.flatMap((r,i)=>r.op ? [[i,r.op,
    usesOperand(r)?[r.table??null,!!r.indirect]:null,
    r.op==="IF"?r.cond:null,r.op==="REPEAT"?r.n:null,
    branches.includes(r.op)?(addresses.get(r.target)??null):null]] : []));
}
export const sameCode = (a,b) => !!a && !!b && signature(a)===signature(b);
export function bestResult(rows,level,score) {
  if (!score || score.legacy) return undefined;
  const shortest=sameCode(rows,score.shortest), fastest=sameCode(rows,score.fastest);
  if (!shortest && !fastest) return undefined;
  return {passed:level.tests.length,total:level.tests.length,
    ...(fastest?{steps:score.steps}:{})};
}

// programs retains the active draft; only inactive drafts have a rows field.
// This avoids storing two copies of every working program.
export function ensureSolutions(game,level) {
  const i=level.i;
  if (game.solutions[i]) return game.solutions[i];
  const rows=game.programs[i]??[];
  const score=game.solved[i];
  const book={active:1,next:2,entries:[{id:1,name:"Solution 1",
    ...withResult(bestResult(rows,level,score)),...withAliases(matchingAliases(rows,score))}]};
  game.solutions[i]=book;
  game.programs[i]=rows;
  if (score && !score.legacy) {
    for (const [k,name] of [["shortest","Shortest"],["fastest","Fastest"]]) {
      const prior=score[k];
      if (!prior || book.entries.some(e=>sameCode(prior,e.rows??rows))) continue;
      book.entries.push({id:book.next++,name,rows:copy(prior),...withResult(bestResult(prior,level,score)),...withAliases(score[k+"Aliases"])});
    }
  }
  return book;
}
export function solutionRows(game,level,entry) {
  return entry.rows??game.programs[level.i]??[];
}
export function saveDraft(game,level,rows,aliases) {
  const book=ensureSolutions(game,level), entry=activeSolution(book);
  if (!sameCode(game.programs[level.i],rows)) {
    delete entry.result;
    Object.assign(entry,withResult(bestResult(rows,level,game.solved[level.i])));
  }
  game.programs[level.i]=rows;
  if(aliases!==undefined) {
    if(Object.keys(aliases).length) entry.aliases={...aliases};
    else delete entry.aliases;
  }
  return entry;
}
export function recordResult(game,level,rows,report) {
  const entry=saveDraft(game,level,rows);
  entry.result={passed:report.passed,total:report.total,steps:report.steps,
    reads:report.reads,writes:report.writes};
}
export function selectSolution(game,level,id) {
  const book=ensureSolutions(game,level), next=book.entries.find(e=>e.id===id);
  if (!next || id===book.active) return false;
  activeSolution(book).rows=copy(game.programs[level.i]??[]);
  game.programs[level.i]=next.rows;
  delete next.rows;
  book.active=id;
  game.afterWin=false;
  return true;
}
export function createSolution(game,level,{rows=[],name,result,aliases}={}) {
  const book=ensureSolutions(game,level);
  if (book.entries.length>=MAX_SOLUTIONS) return false;
  const id=book.next++;
  const entry={id,name:name??"Solution "+id,rows:copy(rows),
    ...withResult(result),...withAliases(aliases)};
  book.entries.push(entry);
  selectSolution(game,level,id);
  return true;
}
export function duplicateSolution(game,level) {
  const book=ensureSolutions(game,level), entry=activeSolution(book);
  return createSolution(game,level,{rows:game.programs[level.i],result:entry.result,aliases:entry.aliases});
}
export function renameSolution(game,level,id,name) {
  const entry=ensureSolutions(game,level).entries.find(e=>e.id===id);
  if (!entry || typeof name!=="string" || !name.trim()) return false;
  entry.name=name.trim().slice(0,MAX_NAME);
  return true;
}
export function deleteSolution(game,level,id) {
  const book=ensureSolutions(game,level), index=book.entries.findIndex(e=>e.id===id);
  if (index<0 || book.entries.length===1) return false;
  if (id===book.active) selectSolution(game,level,book.entries[index+1]?.id??book.entries[index-1].id);
  book.entries.splice(index,1);
  return true;
}
export function restoreBest(game,level,key) {
  const book=ensureSolutions(game,level), score=game.solved[level.i];
  const rows=score?.[key];
  if (!rows || score.legacy || !["shortest","fastest"].includes(key)) return false;
  const entry=book.entries.find(e=>sameCode(solutionRows(game,level,e),rows));
  if (entry) {
    selectSolution(game,level,entry.id);
    entry.result??=bestResult(rows,level,score);
    return true;
  }
  return createSolution(game,level,{rows,name:key==="shortest"?"Shortest":"Fastest",
    ...withResult(bestResult(rows,level,score)),aliases:score[key+"Aliases"]});
}
export const solutionSize=(game,level,entry)=>size(solutionRows(game,level,entry));
export const solutionGrid=(game,level)=>grid(copy(game.programs[level.i]??[]),level.limit);
