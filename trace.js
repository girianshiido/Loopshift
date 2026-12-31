import { rackBanks } from "./rack.js?v=1.10.0";
// States are immutable between steps. Keep a single batch, including any
// later frames when the player rewinds. Code and test changes start afresh.
export class Trace {
  frames = [];
  index = 0;

  reset(initial) {
    this.frames = [initial];
    this.index = 0;
  }
  get end() {
    return this.frames.length - 1;
  }
  seek(index) {
    this.index = Math.min(this.end, Math.max(0, index));
    return this.frames[this.index];
  }
  record(next) {
    // The VM is deterministic. Resuming at an earlier instruction changes
    // neither the program nor the inputs, so the remaining frames stay valid.
    this.frames[++this.index] = next;
    return next;
  }
}

export function memoryView(cells, state, previous, active, watched = new Set(), goal = null) {
  const row = (bank, label, read, style) =>
    `<tr><th scope="row">${label}</th>${bank.map(i =>
      `<td class="${style(i)}" data-watch="${i}">${read(i) ?? "·"}</td>`
    ).join("")}</tr>`;
  const live = (i) => state.ram["@" + i];
  const mark = (i) => i === active ? "address" : "";
  const style = (i) => [
    mark(i),
    cells[i] !== live(i) ? "modified" : "",
    previous && previous.ram["@" + i] !== live(i) ? "written" : "",
  ].join(" ");
  const action = state.readOnlyRack ? "Pause on read" : "Pause on change";
  const button = i => `<button aria-pressed="${watched.has(i)}" aria-label="${action} at cell ${i}" title="${action} at cell ${i}">${i}</button>`;
  const value = active == null ? "" : `[${active}] = ${live(active) ?? "·"}`;
  const banks = rackBanks(cells.length);
  const tables = banks.map(bank => `<table aria-label="Rack memory ${bank[0]}–${bank.at(-1)}" style="--cells:${bank.length}"><tbody>
    ${row(bank, "Index", button, mark)}
    ${row(bank, "Start", i => cells[i], mark)}
    ${row(bank, "Now", live, style)}
    ${goal ? row(bank, "Goal", i=>goal[i], i=>goal[i]===live(i)?"goalMatch":"goalMiss") : ""}
    </tbody></table>`).join("");
  return `<div class="readout"><span>${value}</span> Hand ${state.hand ?? "–"}</div>
    <div class="rackScroll"><div class="rackBanks">${tables}</div></div>`;
}

// A read-only rack can only be observed on reads. On writable racks,
// copying a value onto itself does not interrupt execution.
export function watchHit(previous, state, watched) {
  if (!previous || !watched.size || state.error || !state.place.startsWith("@"))
    return null;
  const key = state.place;
  const i = Number(key.slice(1));
  if (!watched.has(i)) return null;
  if (state.readOnlyRack)
    return state.reads > previous.reads ? `[${i}] = ${state.ram[key]}` : null;
  const from = previous.ram[key], to = state.ram[key];
  return from === to ? null : `[${i}]  ${from ?? "·"} → ${to ?? "·"}`;
}

// Stop once at a given immutable frame; an explicit resume passes that frame.
export class BreakpointGate {
  stopped = null;
  reset() { this.stopped = null; }
  check(state, code, marks) {
    if (!state || state.done || state.error || !marks.has(code[state.pc]?.id)) {
      this.reset();
      return false;
    }
    if (this.stopped === state) {
      this.reset();
      return false;
    }
    this.stopped = state;
    return true;
  }
}
