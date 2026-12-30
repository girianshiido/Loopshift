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

export function memoryView(cells, state, previous, active) {
  const row = (label, read, style) =>
    `<tr><th scope="row">${label}</th>${cells.map((_, i) =>
      `<td class="${style(i)}">${read(i) ?? "·"}</td>`
    ).join("")}</tr>`;
  const live = (i) => state.ram["@" + i];
  const mark = (i) => i === active ? "address" : "";
  const style = (i) => [
    mark(i),
    cells[i] !== live(i) ? "modified" : "",
    previous && previous.ram["@" + i] !== live(i) ? "written" : "",
  ].join(" ");
  const value = active == null ? "" : `[${active}] = ${live(active) ?? "·"}`;
  return `<div class="readout"><span>${value}</span> Hand ${state.hand ?? "–"}</div>
    <table aria-label="Rack memory"><tbody>
    ${row("Index", i => i, mark)}
    ${row("Start", i => cells[i], mark)}
    ${row("Now", live, style)}
    </tbody></table>`;
}
