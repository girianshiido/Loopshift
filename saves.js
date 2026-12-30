import { levels, available, missionOrder, revisionIds, newGoalIds } from "./levels.js?v=1.1.0";
import { run } from "./engine.js?v=1.1.0";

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
  revision: 2, archive: {}, at: 0, speed: 1, programs: {}, solved: {}, name: "Milo " + (slot + 1),
});
export const resume = (game) => available(levels[game.at], game.solved)
  ? game.at
  : (missionOrder.find(l => !game.solved[l.i] && available(l, game.solved))?.i ?? 0);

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
    return { id, op, table, cond, n, target, indirect };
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
function clean(source, slot) {
  check(object(source) && object(source.programs) && object(source.solved));
  check(integer(source.at) && source.at < levels.length);
  check(source.revision === undefined || source.revision === 2);
  const old = source.revision !== 2;
  const game = fresh(slot);
  game.at = source.at;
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
    } else game.solved[k] = score(record,levels[k],!old && revised.has(+k));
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
  return game;
}
export function imported(text, slot) {
  const file = JSON.parse(text);
  check(file?.format === "loopshift-1");
  return clean(file.game, slot);
}
export const exported = game => JSON.stringify({format:"loopshift-1", game});

export function campaigns(getStore) {
  const book = {slots:[null, null, null], last:0};
  let store, previous;
  try {
    store = getStore();
    previous = store.getItem(key);
    if (previous !== null) {
      const raw = JSON.parse(previous);
      check(raw.slots.length === 3 && [0,1,2].includes(raw.last));
      book.slots = raw.slots.map((s, i) => s === null ? null : clean(s, i));
      book.last = raw.last;
    } else {
      const old = store.getItem(legacy);
      if (old) book.slots[0] = clean(JSON.parse(old), 0);
    }
  } catch {
    // Never overwrite unreadable storage. Keep the session exportable.
    store = null;
  }
  book.persist = () => {
    try {
      if (!store || store.getItem(key) !== previous) return false;
      const next = JSON.stringify({slots:book.slots, last:book.last});
      store.setItem(key, next);
      previous = next;
      return true;
    } catch { return false; }
  };
  return book;
}
