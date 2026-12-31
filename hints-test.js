import assert from "node:assert/strict";
import {levels,missionOrder} from "./levels.js";
import {hintCount,hintsFor,cleanHintProgress,revealHint,revealedHints} from "./hints.js";
import {fresh,imported,exported,campaigns} from "./saves.js";

assert.equal(levels.length,106);
assert.equal(hintCount,3);
const game=fresh(0), other=fresh(1);
const noHints=JSON.parse(exported(game));
delete noHints.game.hintProgress;
assert.deepEqual(imported(JSON.stringify(noHints),0).hintProgress,{});
const distinct=new Set();
for(const level of missionOrder) {
  const hints=hintsFor(level);
  assert.equal(hints.length,3,level.name);
  assert.equal(new Set(hints).size,3,level.name);
  for(const hint of hints) {
    assert.equal(typeof hint,"string");
    assert.ok(hint.length>=24 && hint.length<=520,level.name+": "+hint.length);
    assert.ok(!distinct.has(hint),"duplicated note: "+level.name);
    distinct.add(hint);
  }
  assert.equal(revealedHints(game,level),0);
  assert.equal(revealHint(game,level,3),0,"cannot skip");
  assert.equal(revealHint(game,level,2),0,"cannot skip");
  assert.equal(revealHint(game,level,1),1);
  assert.equal(revealHint(game,level,1),1,"idempotent");
  assert.equal(revealHint(game,level,3),1,"cannot skip");
  assert.equal(revealHint(game,level,2),2);
  assert.equal(revealedHints(other,level),0,"per campaign");
  assert.equal(revealHint(game,level,3),3);
  assert.equal(revealHint(game,level,4),3);
}
assert.equal(distinct.size,318);
assert.deepEqual(game.solved,{},"hints award no clearance/stars");
assert.deepEqual(game.programs,{},"hints insert no code");
assert.deepEqual(imported(exported(game),2).hintProgress,game.hintProgress);
assert.deepEqual(cleanHintProgress({0:1,1:"2",2:4,3:0,4:2.5,5:3,106:2,999:2},levels),{0:1,5:3});
for(const invalid of [null,5,"3",[],true]) {
  const file=JSON.parse(exported(game));file.game.hintProgress=invalid;
  assert.deepEqual(imported(JSON.stringify(file),0).hintProgress,{});
}
const local=new Map(),storage={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)};
const book=campaigns(()=>storage);
book.slots[0]=game;book.slots[1]=other;
assert(book.persist());
const loaded=campaigns(()=>storage);
assert.deepEqual(loaded.slots[0].hintProgress,game.hintProgress);
assert.deepEqual(loaded.slots[1].hintProgress,{});
console.log("318 distinct hints across 106 missions; gated reveal, save migration, isolation, export and no scoring changes passed.");
