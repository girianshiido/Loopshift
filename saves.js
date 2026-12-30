import { levels, available } from "./levels.js?v=1.0.1";

const key = "loopshift-campaigns";
const legacy = "loopshift-v1";
export const fresh = (slot) => ({
  at: 0, speed: 1, programs: {}, solved: {}, name: "Milo " + (slot + 1),
});
export const resume = (game) => available(levels[game.at], game.solved)
  ? game.at
  : Math.max(0, levels.findIndex(l => !game.solved[l.i] && available(l, game.solved)));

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
function clean(source, slot) {
  check(object(source) && object(source.programs) && object(source.solved));
  check(integer(source.at) && source.at < levels.length);
  const game = fresh(slot);
  game.at = source.at;
  if (typeof source.name === "string" && source.name.trim())
    game.name = source.name.trim().slice(0, 24);
  if ([1,2,4,8,32].includes(source.speed)) game.speed = source.speed;
  for (const [k, rows] of Object.entries(source.programs)) {
    check(integer(+k) && String(+k) === k && levels[k]);
    game.programs[k] = program(rows, levels[k]);
  }
  for (const [k, record] of Object.entries(source.solved)) {
    check(integer(+k) && String(+k) === k && levels[k] && object(record));
    const {size, steps, shortest, fastest} = record;
    check(integer(size) && integer(steps));
    const best = game.solved[k] = {size, steps};
    if (shortest) best.shortest = program(shortest, levels[k]);
    if (fastest) best.fastest = program(fastest, levels[k]);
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
