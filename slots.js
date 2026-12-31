import { hasRow } from "./annotations.js?v=1.11.0";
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
// The trailing blank rows are spare capacity. Only offer removal where
// something would move. Keep a legal start address for an empty REPEAT.
export function gaps(code) {
  const result = new Set();
  const last = code.findLastIndex(hasRow);
  for (let i = 0; i < last; i++) {
    if (hasRow(code[i])) continue;
    const next = code[i + 1];
    if (next.op !== "REPEAT" || next.target !== code[i].id) result.add(i);
  }
  return result;
}

// Keep IDs on surviving rows, including unfilled jump destinations.
// A reference to a deleted row lands on its first surviving successor.
// Recycle the removed IDs at the bottom, preserving the mission's line cap.
export function closeGaps(code, at = null) {
  const blanks = gaps(code);
  if (!blanks.size || (at !== null && !blanks.has(at))) return code;
  const redirect = new Map(),
    freed = [];
  let next;
  for (let i = code.length - 1; i >= 0; i--) {
    const row = code[i];
    // If an entire REPEAT body is blank, keep its one required anchor.
    if (
      blanks.has(i) &&
      (at === null || at === i) &&
      !(next.op === "REPEAT" && next.target === row.id)
    ) {
      redirect.set(row.id, next.id);
      freed.push(row);
    } else next = row;
  }
  const kept = code
    .filter((row) => !redirect.has(row.id))
    .map((row) =>
      redirect.has(row.target)
        ? { ...row, target: redirect.get(row.target) }
        : row,
    );
  return kept.concat(freed.reverse());
}

// Dropping on a blank uses exactly that address. Insertion on a boundary
// shifts only the contiguous run. Occupied targets follow their instruction,
// while references to a blank continue to address the same numbered slot.
export function put(code, instruction, at, from = -1, insert = false) {
  if (at < 0 || at > code.length) return;
  const plan = code.map((c, i) => (!hasRow(c) || i === from ? null : i));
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
  return { next, at, moved };
}


// Breakpoints follow the instruction, not the physical address it occupied.
export function remapBreakpoints(marks, code, moved = new Map()) {
  const occupied = new Set(code.filter(row => row.op).map(row => row.id));
  return new Set([...marks].map(id => moved.get(id) ?? id).filter(id => occupied.has(id)));
}
