// A row has an identity before it has an instruction. Extend old compact saves
// without changing any existing IDs or references.
export function grid(saved, limit) {
  let seq = Math.max(0, ...saved.map((c) => c?.id || 0));
  return Array.from(
    { length: limit },
    (_, i) => saved[i] ?? { op: "", id: ++seq },
  );
}
export const size = (code) => code.reduce((n, c) => n + Number(!!c.op), 0);
export function erase(code, i) {
  return code.map((c, k) => (k === i ? { op: "", id: c.id } : c));
}
// Dropping on a blank uses exactly that address. Insertion on a boundary
// shifts only the contiguous run. Occupied targets follow their instruction,
// while references to a blank continue to address the same numbered slot.
export function put(code, instruction, at, from = -1, insert = false) {
  if (at < 0 || at > code.length) return;
  const plan = code.map((c, i) => (!c.op || i === from ? null : i));
  if (!insert && plan[at] != null) return;
  if (at === plan.length || plan[at] != null) {
    const hole = plan.indexOf(null, at);
    if (hole >= 0) {
      plan.splice(hole, 1);
      plan.splice(at, 0, from);
    } else {
      const earlier = plan.lastIndexOf(null, at - 1);
      if (earlier < 0) return;
      plan.splice(earlier, 1);
      plan.splice(--at, 0, from);
    }
  } else plan[at] = from;
  const moved = new Map();
  plan.forEach((prev, j) => {
    if (prev != null && prev >= 0) moved.set(code[prev].id, code[j].id);
  });
  const next = plan.map((prev, j) => {
    const id = code[j].id;
    if (prev === null) return { id, op: "" };
    const line = prev === -1 ? instruction : code[prev];
    const target = moved.get(line.target) ?? line.target;
    return { ...line, id, target };
  });
  return { next, at };
}
