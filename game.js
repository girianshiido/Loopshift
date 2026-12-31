import { Trace, memoryView, watchHit, BreakpointGate } from "./trace.js?v=1.1.2";
import { cycleDiagram, routeDiagram } from "./cycles.js?v=1.1.2";
import { targets } from "./targets.js?v=1.1.2";
import { grid, erase, put, size, gaps, closeGaps, remapBreakpoints } from "./slots.js?v=1.1.2";
import { levels, wings, readTree, available, missingWings, wingLevels, missionOrder, nextMission } from "./levels.js?v=1.1.2";
import {
  start,
  step,
  run,
  validate,
  branches,
  memory,
  writable,
} from "./engine.js?v=1.1.2";
import { icon, help } from "./icons.js?v=1.1.2";
import { display, travel } from "./scene.js?v=1.1.2";
const $ = (id) => document.getElementById(id);
const dialog = document.querySelector("dialog"),
  article = document.querySelector("article");
const pad = (n) => String(n).padStart(2, "0");
import { campaigns, fresh, imported, exported, resume, resumePlan, recoverDamaged } from "./saves.js?v=1.1.2";
import { themeFor } from "./soundtrack.js?v=1.1.2";
import { soundButtons, cue, notice, musicScene, updateGuard } from "./app.js?v=1.1.2";
const params = new URLSearchParams(location.search);
const practice = params.has("practice");
const guest = practice || params.has("guest");
const book = campaigns(() => localStorage);
let data, onTitle = true;
const unlocked = (l) => available(l, data.solved);
const breaks = new Set();
const watched = new Set();
const trace = new Trace();
const gate = new BreakpointGate();
let l,
  code,
  test,
  s,
  playing = false,
  history = [],
  future = [],
  pending = null,
  cursor = -1,
  motion = null,
  frame,
  clock,
  drag = null,
  hover = -1,
  msg = "",
  fault = -1,
  storage = true;
function save() {
  data.programs[l.i] = code;
  if (!guest) {
    const prior = storage;
    storage = book.persist();
    if (prior !== storage) update();
  }
}
function openLevel(i) {
  if (!unlocked(levels[i])) return;
  dialog.close();
  breaks.clear();
  watched.clear();
  l = levels[i];
  musicScene(themeFor(wings[l.wing]));
  data.at = i;
  data.afterWin = false;
  code = grid(data.programs[i] || [], l.limit);
  history = [];
  future = [];
  hover = -1;
  $("where").textContent =
    (practice ? "Practice · " : guest ? "Guest · " : "") +
    wings[l.wing] +
    "  /  " +
    pad(l.number) +
    "   ·   " +
    l.name;
  document.querySelector("h1").textContent = l.goal;
  $("blocks").innerHTML = l.ops.map((op) => block({ op }, true)).join("");
  $("blocks").scrollTop = $("scroll").scrollTop = 0;
  $("cases").hidden = l.tests.length < 2;
  $("cycleToggle").hidden = !l.permutation && !l.linked;
  $("memoryToggle").hidden = !l.indexed;
  $("memoryView").replaceChildren();
  delete $("memoryView").dataset.address;
  setView("lab");
  reset(l.tests[0]);
  if (data.solved[l.i]?.legacy) { msg = "Revised mission · replay for updated stars."; update(); }
  save();
}
const colors = ["#73e6c0", "#ffbc80", "#b8a1fa", "#88c9fc", "#ff94ad"];
function block(c, palette = false) {
  const { op, target } = c;
  const color = ["PUSH", "POP"].includes(op)
    ? "#78dfe4"
    : ["CALL", "RET"].includes(op)
      ? "#e9abf8"
      : colors[
          op === "TAKE"
            ? 0
            : op === "SEND"
              ? 1
              : branches.includes(op)
                ? 2
                : ["ADD", "SUB", "INC", "DEC", "HALF"].includes(op)
                  ? 4
                  : 3
        ];
  const arg = (kind, text) =>
    '<span class="arg" data-arg="' + kind + '">' + text + "</span>";
  let args = "";
  if (!palette) {
    if (memory.includes(op))
      args = arg("table", c.indirect ? "[" + c.table + "]" : c.table || "?");
    if (op === "IF") args = arg("cond", c.cond);
    if (op === "REPEAT") args = arg("n", c.n + "×");
    if (branches.includes(op)) {
      const k = code.findIndex((x) => x.id === target);
      args += arg(
        "target",
        k < 0 ? "→ ?" : (k >= code.indexOf(c) ? "↓ " : "↑ ") + pad(k + 1),
      );
    }
  }
  return `<button class="block" data-op="${op}" style="--tint:${color}" title="${help[op]}">${icon(op)}${op}${args}</button>`;
}
function render() {
  $("size").textContent = size(code) + " / " + l.limit;
  $("undo").disabled = !history.length;
  $("redo").disabled = !future.length;
  const blanks = gaps(code);
  $("compact").hidden = !blanks.size || !!pending;
  $("lines").innerHTML = Array.from({ length: l.limit }, (_, i) => {
    const c = code[i],
      target =
        pending?.kind === "target" &&
        (code[pending.i].op !== "REPEAT" || i < pending.i);
    const marked = code.some((line) => line.target === c.id);
    const depth = code.filter(
      (x, k) =>
        x.op === "REPEAT" &&
        k > i &&
        x.target != null &&
        code.findIndex((t) => t.id === x.target) <= i,
    ).length;
    const content = c.op
      ? `<div style="width:${Math.min(1.3, depth * 0.7)}em"></div>${block(c)}`
      : `<div class="slot">${!i && !l.i ? "Drag a block here" : ""}</div>`;
    const gap = !pending && blanks.has(i);
    const action = gap ? "Remove blank line" : "Remove line";
    const cross =
      c.op || gap
        ? `<button class="del${gap ? " gap" : ""}" aria-label="${action} ${i + 1}" title="${action} ${i + 1}">×</button>`
        : "";
    return `<div class="row${marked ? " marked" : ""}${cursor === i ? " selected" : ""}${target ? " target" : ""}" data-i="${i}"><span class="num${breaks.has(c.id) ? " stopHere" : ""}" title="${c.op ? "Toggle breakpoint" : "Select line"}">${pad(i + 1)}</span>${content}${cross}</div>`;
  }).join("");
  $("world").classList.toggle(
    "choosing",
    !l.indexed && pending?.kind === "table",
  );
  update();
}
function visible(i) {
  const a = $("scroll"),
    r = $("lines").children[i];
  if (!r) return;
  if (r.offsetTop < a.scrollTop) a.scrollTop = r.offsetTop;
  else if (r.offsetTop + r.offsetHeight > a.scrollTop + a.clientHeight)
    a.scrollTop = r.offsetTop + r.offsetHeight - a.clientHeight + 3;
}
function registers(active) {
  const box = $("registers");
  const procedures = l.ops.includes("CALL");
  box.hidden = !l.indexed && !s.hasStack && !procedures;
  $("lab").classList.toggle("indexed", !!l.indexed);
  $("lab").classList.toggle("stackLab", s.hasStack || procedures);
  $("input").parentElement.hidden = !test.input.length;
  $("outLabel").textContent = test.final ? "GOAL" : "OUT";
  const meter = $("reads");
  meter.hidden = test.maxReads === undefined;
  if (!meter.hidden) {
    meter.textContent = "Reads " + s.reads + "/" + test.maxReads;
    meter.classList.toggle("spent", s.reads === test.maxReads);
  }
  box.classList.toggle("wide", "D" in l.ram);
  if (!l.indexed) {
    box.classList.remove("selecting");
    if (box.hidden) return;
    const strip = (label, values, desc) => {
      const tiles = values.map((v) => `<span>${v}</span>`).join("");
      return `<div class="strip ${label.toLowerCase()}" title="${desc}"><b>${label}</b><div>${tiles || "–"}</div></div>`;
    };
    box.innerHTML =
      (s.hasStack ? strip("Stack", s.stack, "Top on the right") : "") +
      (procedures
        ? strip(
            "Return",
            s.frames.map((f) =>
              f.resume >= code.length ? "End" : pad(f.resume + 1),
            ),
            "Next return on the right",
          )
        : "");
    for (const track of box.querySelectorAll(".strip > div"))
      track.scrollLeft = track.scrollWidth;
    return;
  }
  const choosing = pending?.kind === "table",
    op = code[active]?.op;
  const accessing = motion ? code[s.pc] : code[s.last];
  const pointer = accessing?.indirect ? accessing.table : null;
  const live = pointer ? s.ram[pointer] : null;
  const address = live ?? (s.place.startsWith("@") ? Number(s.place.slice(1)) : null);
  if (!$("memoryView").hidden) {
    const view = $("memoryView"), old = view.querySelector(".rackScroll");
    const left = old?.scrollLeft ?? 0, top = old?.scrollTop ?? 0;
    const focus = view.contains(document.activeElement) ? document.activeElement.closest("[data-watch]")?.dataset.watch : null;
    const prior = view.dataset.address;
    view.innerHTML = memoryView(test.cells, s, trace.frames[trace.index - 1], address, watched);
    const scroll = view.querySelector(".rackScroll");
    scroll.scrollLeft = left;
    scroll.scrollTop = top;
    if (address != null && prior !== String(address)) {
      const cell = scroll.querySelector(`[data-watch="${address}"]`);
      if (cell) {
        const bounds = scroll.getBoundingClientRect(), rect = cell.getBoundingClientRect();
        if (rect.left < bounds.left) scroll.scrollLeft += rect.left - bounds.left;
        else if (rect.right > bounds.right) scroll.scrollLeft += rect.right - bounds.right;
        const table = cell.closest("table")?.getBoundingClientRect() ?? rect;
        const vertical = table.height <= bounds.height ? table : rect;
        if (vertical.top < bounds.top) scroll.scrollTop += vertical.top - bounds.top;
        else if (vertical.bottom > bounds.bottom) scroll.scrollTop += vertical.bottom - bounds.bottom;
      }
    }
    view.dataset.address = address ?? "";
    if (focus != null && !playing) view.querySelector(`[data-watch="${focus}"] button`)?.focus({preventScroll:true});
  } else if (!$("cycles").hidden) {
    $("cycles").innerHTML = l.linked
      ? routeDiagram(test, address, s, watched)
      : cycleDiagram(test.cells[0] === null ? test.input : test.cells, address, s);
  }
  const direct =
    accessing && memory.includes(accessing.op) ? accessing.table : null;
  const groups = Object.keys(l.ram)
    .map((k) => {
      const n = k === "N";
      const value = s.ram[k];
      const indirect = s.ram["@" + value];
      const enabled = choosing && !(n && writable(op));
      return `<div class="reg ${direct === k ? "used" : ""}">
      <button data-reg="${k}" aria-label="Register ${k}" ${enabled ? "" : "disabled"}><b>${k}</b> ${value ?? "–"}</button>
      ${n ? "" : `<button data-reg="${k}" data-indirect aria-label="Cell at ${k}" ${choosing && !(l.readOnlyRack && writable(op)) ? "" : "disabled"} class="${pointer === k ? "access" : ""}">[${k}] <span>${indirect ?? "·"}</span></button>`}</div>`;
    })
    .join("");
  const writes =
    test.maxWrites === undefined
      ? ""
      : `<small title="Array writes">✎ ${s.writes}/${test.maxWrites}</small>`;
  box.innerHTML = groups + writes;
  box.classList.toggle("selecting", choosing);
  for (const cell of $("benches").querySelectorAll(".cell")) {
    const index = Number(cell.dataset.table.slice(1));
    cell.classList.toggle("watched", watched.has(index));
    cell.setAttribute("aria-pressed",String(watched.has(index)));
    cell.classList.toggle("lit", cell.dataset.table === "@" + live);
    cell.classList.toggle(
      "inspected",
      !!(l.readOnlyRack && s.inspected & (1 << index)),
    );
  }
}
$("registers").onclick = (e) => {
  const b = e.target.closest("[data-reg]");
  if (!b || b.disabled || pending?.kind !== "table") return;
  change(pending.i, {
    table: b.dataset.reg,
    indirect: b.hasAttribute("data-indirect"),
  });
};

$("space").addEventListener("click", (e) => {
  const cell = e.target.closest("[data-watch]");
  if (!l.indexed || !cell || drag) return;
  const index = Number(cell.dataset.watch);
  if (watched.has(index)) watched.delete(index);
  else watched.add(index);
  const fromKeyboard = e.detail === 0;
  update();
  if (fromKeyboard && !$("memoryView").hidden)
    $("memoryView").querySelector(`[data-watch="${index}"] button`)?.focus({preventScroll:true});
});
$("space").addEventListener("keydown", e => {
  const cell = e.target.closest("#world .cell");
  if (cell && ["Enter"," "].includes(e.key)) {
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat || !l.indexed || drag) return;
    const index = Number(cell.dataset.watch);
    if (watched.has(index)) watched.delete(index);
    else watched.add(index);
    update();
  }
});
const views = [
  ["memoryView", "memoryToggle", "Show memory"],
  ["cycles", "cycleToggle", "Show cycles"],
];
function setView(id) {
  for (const [view, control, label] of views) {
    const on = view === id;
    $(view).hidden = !on;
    const toggle = $(control);
    toggle.setAttribute("aria-pressed", String(on));
    toggle.title = on ? "Show laboratory" :
      view === "cycles" && l.linked ? "Show path" : label;
    toggle.setAttribute("aria-label", toggle.title);
  }
}
for (const [view, control] of views) {
  $(control).onclick = () => {
    setView($(view).hidden ? view : "lab");
    update();
  };
}
function selectCase(delta) {
  if (pending || drag) return;
  const tests = l.tests;
  const i = delta
    ? (tests.indexOf(test) + delta + tests.length) % tests.length
    : 0;
  reset(tests[i]);
  const scroll = $("memoryView").querySelector(".rackScroll");
  if (scroll) scroll.scrollTop = scroll.scrollLeft = 0;
}
$("prevCase").onclick = () => selectCase(-1);
$("nextCase").onclick = () => selectCase(1);
$("firstCase").onclick = () => selectCase(0);
function update() {
  const num = l.tests.indexOf(test) + 1;
  $("firstCase").textContent = "Test " + num;
  $("firstCase").title =
    "Test " + num + " of " + l.tests.length + " · Return to first test";
  $("cases").classList.toggle("failed", !!s.error);
  for (const id of ["prevCase", "firstCase", "nextCase"])
    $(id).disabled = !!pending;
  const active =
    fault >= 0
      ? fault
      : pending
        ? pending.i
        : motion
          ? s.pc
          : s.error
            ? s.last
            : (s.steps || gate.stopped === s) && !s.done
              ? s.pc
              : -1;
  for (const [i, row] of Array.from($("lines").children).entries()) {
    row.classList.toggle("active", i === active);
    row.classList.toggle("resumeAt", s.frames.at(-1)?.resume === i);
    row.classList.toggle("invalid", i === active && !!(fault >= 0 || s.error));
  }
  registers(active);
  $("play").innerHTML =
    icon(playing ? "pause" : "play") +
    (playing ? "Pause" : (s.steps || gate.stopped === s) && !s.done && !s.error ? "Resume" : "Run");
  $("over").hidden = !l.ops.includes("CALL");
  $("over").disabled = !!(
    playing ||
    pending ||
    s.done ||
    s.error ||
    code[s.pc]?.op !== "CALL"
  );
  $("speed").textContent = data.speed + "×";
  $("back").disabled = !trace.index && !motion;
  $("scrubber").hidden = playing || trace.end < 2;
  $("seek").max = trace.end;
  $("seek").value = trace.index;
  $("position").textContent = trace.index + " / " + trace.end;
  $("seek").setAttribute("aria-valuetext", "Step " + trace.index + " of " + trace.end);
  $("stop").disabled = !s.steps && !trace.end && !motion && !s.error && !msg && !pending && gate.stopped !== s;
  const token = (x, cls) => '<span class="token ' + cls + '">' + x + "</span>";
  $("input").innerHTML = test.input
    .map((v, i) => token(v, i < s.read ? "used" : ""))
    .join("");
  $("output").innerHTML = test.final
    ? test.final
        .map((v, i) => token(v, s.ram["@" + i] === v ? "good" : ""))
        .join("")
    : Array.from(
        { length: Math.max(test.expected.length, s.out.length) },
        (_, i) =>
          token(
            s.out[i] ?? test.expected[i],
            i < s.out.length
              ? s.out[i] === test.expected[i]
                ? "good"
                : "bad"
              : "",
          ),
      ).join("") || "∅";
  for (const [id, n] of [
    ["input", s.read],
    ["output", s.out.length],
  ]) {
    const row = $(id),
      next = row.children[Math.min(n, row.children.length - 1)];
    if (next)
      row.scrollLeft = Math.max(
        0,
        next.offsetLeft - row.children[0].offsetLeft - row.clientWidth / 2,
      );
  }
  let content = msg;
  if (!playing && !motion && !msg && !s.done) {
    const hit = watchHit(trace.frames[trace.index - 1], s, watched);
    if (gate.stopped === s) content = "Breakpoint · line " + pad(s.pc + 1);
    if (hit) content = '<span class="watchHit">● ' + hit + '</span>';
  }
  if (pending)
    content =
      pending.kind === "target"
        ? "Select a destination line."
        : l.readOnlyRack && writable(code[pending.i].op)
          ? "Choose a register. The rack is read-only."
          : l.indexed
            ? "A = register  ·  [A] = cell at index A"
            : "Tap a table in the lab.";
  if (s.error)
    content =
      '<span class="warn">Line ' +
      (s.last + 1) +
      " · " +
      s.error +
      "</span>" +
      (test !== l.tests[0] ? '<button id="replay">Replay test</button>' : "");
  if (!storage) content += " Not saved · export your game from Saved games.";
  $("status").innerHTML = content;
  // Status changes resize the scroll area, especially at a watchpoint.
  if (active >= 0) visible(active);
  if ($("replay"))
    $("replay").onclick = () => {
      reset(test);
      play();
    };
  if ($("score")) $("score").onclick = scores;
  if ($("next"))
    $("next").onclick = () => (!unlocked(nextMission(l)) ? map() : openLevel(nextMission(l).i));
}
function pause() {
  playing = false;
  cancelAnimationFrame(frame);
}
function reset(t = test) {
  pause();
  test = t;
  motion = pending = null;
  s = start(l, code, t);
  cursor = -1;
  gate.reset();
  trace.reset(s);
  msg = "";
  fault = -1;
  display(s, t.input, true);
  render();
}
function replaceBreakpoints(marks) {
  breaks.clear();
  for (const id of marks) breaks.add(id);
}
const snapshot = () => ({code,breaks:[...breaks]});
function edit(next, select = null, moved = undefined) {
  if (!next || next.length > l.limit) {
    msg = '<span class="warn">Line limit reached.</span>';
    update();
    return;
  }
  history.push(snapshot());
  if (history.length > 150) history.shift();
  future = [];
  code = next;
  replaceBreakpoints(remapBreakpoints(breaks,code,moved));
  data.afterWin = false;
  reset();
  save();
  if (select) {
    pending = select;
    render();
  }
}
function change(i, fields) {
  edit(code.map((x, j) => (j === i ? { ...x, ...fields } : x)));
}
function remove(i) {
  if (!code[i]) return;
  if (code[i].op) edit(erase(code, i));
  else {
    if (pending) return;
    const next = closeGaps(code, i);
    if (next === code) return;
    edit(next);
  }
  if (code[i].op) hover = -1;
}
function add(op, i = cursor, copy, insert = false) {
  if (i < 0) i = code.findIndex((c) => !c.op);
  const c = { op, cond: l.conditions[0], n: 2, ...copy };
  const placed = put(code, c, i, -1, insert);
  if (!placed) {
    edit(null);
    return;
  }
  cue("edit");
  const { next, at } = placed;
  const mode = memory.includes(op)
    ? "table"
    : branches.includes(op)
      ? "target"
      : "";
  edit(next, mode && !copy ? { kind: mode, i: at } : null, placed.moved);
  visible(at);
}
function undo(redo = false) {
  const src = redo ? future : history,
    dst = redo ? history : future;
  if (!src.length) return;
  dst.push(snapshot());
  const previous = src.pop();
  code = previous.code;
  replaceBreakpoints(previous.breaks);
  data.afterWin = false;
  reset();
  save();
}
function choose(i, kind) {
  const c = code[i];
  if (kind === "cond") {
    change(i, {
      cond: l.conditions[
        (l.conditions.indexOf(c.cond) + 1) % l.conditions.length
      ],
    });
    return;
  }
  if (kind === "n") {
    change(i, { n: c.n === 5 ? 2 : c.n + 1 });
    return;
  }
  reset();
  pending = { i, kind };
  render();
}
$("world").onclick = (e) => {
  if (onTitle) return;
  const table = e.target.closest("[data-table]")?.dataset.table;
  if (
    !l.indexed &&
    table &&
    Object.hasOwn(l.ram, table) &&
    pending?.kind === "table"
  )
    change(pending.i, { table });
};
function check() {
  pending = null;
  msg = "";
  fault = -1;
  const bad = validate(code, l);
  if (bad) {
    reset();
    fault = bad.line;
    msg = '<span class="warn">' + bad.message + "</span>";
    update();
    return false;
  }
  return true;
}
function stars(i) {
  const record = data.solved[i];
  if (!record) return "";
  if (record.legacy) return "★☆☆";
  const [lines, steps] = targets[i];
  const n = 1 + Number(record.size <= lines) + Number(record.steps <= steps);
  return "★".repeat(n) + "☆".repeat(3 - n);
}
function scores() {
  const saved = data.solved[l.i];
  const best = saved?.legacy ? undefined : saved;
  const [lines, steps] = targets[l.i];
  popup(`<small>Optimization · ${pad(l.number)}</small><h2>${l.name} <strong class="stars">${stars(l.i)}</strong></h2>
 <p>${saved?.legacy ? "Cleared in an earlier version. Replay to earn the updated optimization stars. Your previous program is preserved in the exported save." : "One star for solving the mission. Earn the other two independently, even with different programs."}</p>
 <table><thead><tr><th></th><th>Goal</th><th>Best</th></tr></thead><tbody>
 <tr><th>Blocks</th><td>≤ ${lines}</td><td>${best?.size ?? "—"}</td></tr>
 <tr><th>Steps</th><td>≤ ${steps}</td><td>${best?.steps ?? "—"}</td></tr></tbody></table>
 <p>Steps count all ${l.tests.length} tests. Blank lines cost nothing.</p>
 ${["shortest", "fastest"]
   .filter((k) => best?.[k])
   .map(
     (k) =>
       '<button class="restore" data-best="' + k + '">Load ' + k + "</button>",
   )
   .join("")}`);
  article.querySelectorAll("[data-best]").forEach(
    (b) =>
      (b.onclick = () => {
        dialog.close();
        edit(grid(best[b.dataset.best], l.limit));
      }),
  );
}
$("size").onclick = scores;
// Even an instant failure can be inspected one instruction at a time.
// Retain a trace for just the displayed case, never the entire test suite.
function traceCase(t) {
  test = t;
  s = start(l, code, test);
  gate.reset();
  trace.reset(s);
  do {
    s = trace.record(step(code, test, s));
  } while (!s.done && !s.error);
  display(s, test.input);
}
function conclude() {
  pause();
  let cost = 0;
  for (const t of l.tests) {
    const result = run(code, l, t);
    if (result.error) {
      traceCase(t);
      update();
      return;
    }
    cost += result.steps;
  }
  cue("win");
  const previous = data.solved[l.i];
  const old = previous?.legacy ? undefined : previous;
  data.solved[l.i] = {
    shortest: size(code) <= (old?.size ?? Infinity) ? code : old.shortest,
    fastest: cost <= (old?.steps ?? Infinity) ? code : old.fastest,
    size: Math.min(old?.size ?? Infinity, size(code)),
    steps: Math.min(old?.steps ?? Infinity, cost),
  };
  data.afterWin = true;
  save();
  msg = completion();
  update();
}
function completion() {
  return `<button id="score" class="stars" title="Optimization">${stars(l.i)}</button><span class="success">✓ ${l.tests.length} tests</span><button id="next">${!unlocked(nextMission(l)) ? "Mission map" : "Next →"}</button>`;
}
function commit(next) {
  if (!next.error && next.steps > s.steps) cue(code[s.pc]?.op);
  s = trace.record(next);
  motion = null;
  display(s, test.input);
  const stopped = gate.check(s,code,breaks);
  if (s.error || (!s.done && (stopped ||
      watchHit(trace.frames[trace.index - 1], s, watched)))) pause();
  if (s.done) conclude();
  else update();
}
function tick(time) {
  if (!playing) return;
  const dt = Math.max(0, Math.min(75, time - clock)) * data.speed;
  clock = time;
  if (!motion) {
    const next = step(code, test, s);
    if (
      next.steps === s.steps ||
      (next.error && next.out.length === s.out.length)
    ) {
      commit(next);
      return;
    }
    motion = { ...travel(s, next, code[s.pc]), next, elapsed: 0 };
    update();
  }
  motion.elapsed += dt;
  if (motion.elapsed >= motion.duration) commit(motion.next);
  else motion.draw(motion.elapsed);
  if (playing) frame = requestAnimationFrame(tick);
}
function play() {
  if (playing) {
    pause();
    update();
    return;
  }
  if (s.error || s.done) reset(test);
  if (!check()) return;
  if (!motion && gate.check(s,code,breaks)) { update(); return; }
  playing = true;
  clock = performance.now();
  render();
  frame = requestAnimationFrame(tick);
}
function advance() {
  pause();
  if (s.done || s.error) reset(test);
  if (!check()) return;
  render();
  commit(motion?.next ?? step(code, test, s));
}
function stepOver() {
  if ($("over").disabled || !check()) return;
  const depth = s.frames.length;
  motion = null;
  let next = step(code, test, s);
  while (
    !next.done &&
    !next.error &&
    next.frames.length > depth &&
    !breaks.has(code[next.pc]?.id)
  ) {
    s = trace.record(next);
    next = step(code, test, s);
  }
  commit(next);
}
function seek(index) {
  pause();
  motion = null;
  gate.reset();
  s = trace.seek(index);
  msg = s.done ? completion() : "";
  fault = -1;
  display(s, test.input, !s.steps);
  update();
}
$("seek").oninput = (e) => seek(e.target.valueAsNumber);
function back() {
  seek(trace.index - (motion ? 0 : 1));
}
function instant() {
  reset();
  if (!check()) return;
  traceCase(test);
  if (s.done) conclude();
  else update();
}
function popup(html, atlas = false) {
  pause();
  if (!onTitle) update();
  dialog.classList.toggle("atlas", atlas);
  article.innerHTML = html;
  dialog.showModal();
  dialog.scrollTop = 0;
}
function map() {
  const count = levels.filter((x) => data.solved[x.i]).length;
  const tracks = wings
    .map((name, k) => {
      const group = wingLevels[k];
      const first = group[0];
      const missing = missingWings(k, data.solved);
      const locked = !group.some(unlocked);
      const here = l.wing === k;
      const complete = group.filter((x) => data.solved[x.i]).length;
      const dots = group
        .map((x) => {
          const done = !!data.solved[x.i];
          const revised = data.solved[x.i]?.legacy;
          const active = unlocked(x);
          return `<button data-level="${x.i}" aria-label="${pad(x.number)} ${x.name}" title="${x.name}${revised ? " · Revised mission, replay recommended" : ""}" class="${done ? "cleared" : active ? "ready" : ""} ${l === x ? "here" : ""}" ${active ? "" : "disabled"}>
      <span class="address">${pad(x.number)}${done ? '<strong class="stars">' + stars(x.i) + "</strong>" : ""}</span>
      <span class="missionName">${x.name}</span></button>`;
        })
        .join("");
      return `<section class="wing ${locked ? "locked" : ""} ${here ? "current" : ""}"><div class="wingName"><span>${name}</span>
    <small>${locked ? pad(first.number) + " – " + pad(first.number + 5) : complete + " / 6"}</small></div>
    <div>${missing.length && !group.every(x => data.solved[x.i]) ? '<div class="gate">' + icon("lock") + " Finish " + missing.join(" + ") + "</div>" : ""}
    ${locked ? "" : '<div class="track">' + dots + "</div>"}</div></section>`;
    })
    .join("");
  popup(
    `<div class="mapTitle"><div class="mapTools"><button id="home">${icon("home")} Title</button><button data-sound></button><small></small></div>
  <h2>Mission map <span>${count} / ${levels.length}</span></h2>
  <progress value="${count}" max="${levels.length}" aria-label="Completed missions"></progress></div><div class="paths">${tracks}</div>`,
    true,
  );
  article.querySelector(".mapTools small").textContent = practice ? "Practice" : guest ? "Guest" : data.name;
  $("home").onclick = () => {
    if (guest) location.assign("./");
    else title();
  };
  soundButtons();
  article.querySelector(".current")?.scrollIntoView({ block: "nearest" });
  article
    .querySelectorAll("[data-level]")
    .forEach((b) => (b.onclick = () => openLevel(+b.dataset.level)));
}
for (const id of [
  "map",
  "hint",
  "compact",
  "undo",
  "redo",
  "stop",
  "step",
  "back",
  "test",
  "over",
  "guide",
])
  $(id).innerHTML = icon(id);
$("map").onclick = map;
function treeHint() {
  const edges = [],
    nodes = [];
  let leaves = 0,
    bottom = 0;
  function draw(node, depth) {
    const y = 20 + depth * 44;
    bottom = Math.max(y, bottom);
    const children = node.children?.map((child) => draw(child, depth + 1));
    const x = children
      ? (children[0].x + children[1].x) / 2
      : 20 + 40 * leaves++;
    for (const child of children || [])
      edges.push(`<path d="M${x} ${y} L${child.x} ${child.y}" />`);
    const fill =
      node.index === s.read ? "#ffcc82" : children ? "#c9afff" : "#86e1c4";
    nodes.push(
      `<g transform="translate(${x} ${y})"><circle r="15" fill="${fill}"/><text y="5" text-anchor="middle" fill="#13283c">${node.value}</text></g>`,
    );
    return { x, y };
  }
  draw(readTree(test.input), 0);
  const w = Math.max(leaves * 40, 40);
  return `<svg class="treeHint" role="img" aria-label="Prefix tree. Gold marks the next input." viewBox="0 0 ${w} ${bottom + 20}" style="max-width:${w}px"><g stroke="#6688a1" stroke-width="2">${edges.join("")}</g>${nodes.join("")}</svg>`;
}
$("hint").onclick = () =>
  popup(
    "<small>Lab note " +
      pad(l.number) +
      "</small><h2>" +
      l.name +
      "</h2><p>" +
      l.hint +
      "</p>" +
      (l.tree ? treeHint() : ""),
  );
$("guide").onclick = () =>
  popup(
    (l.linked
      ? "<small>Field guide</small><h2>Linked structures</h2><p>Each cell holds the index of the next cell. Start at the first number in IN. Several links may lead to the same cell. A root points to itself.</p><p><b>LOAD [A]</b> then <b>STORE A</b> follows one link. N is the number of cells. Only bracketed operands access the rack.</p><p>Tap the three dots to see the original path. Blue nodes lead into a green cycle. Letters show the current registers. Gold marks the active cell.</p>" +
        (l.readOnlyRack ? "<p>The rack is read-only.</p>" : "")
      : l.dynamic
      ? "<small>Field guide</small><h2>Dynamic programming</h2><p>Break the question into smaller problems. Store their answers and reuse them. A prefix ending at i contains cells 0 through i, including both ends.</p><p><b>LOAD A</b> reads a register. <b>LOAD [A]</b> reads cell A. N is the length. GOAL shows the required final rack. Only accesses to numbered cells count toward the limits.</p>"
      : l.permutation
      ? "<small>Field guide</small><h2>Permutations</h2><p>Each index from 0 to N − 1 has one destination p(i). Every destination occurs once. Follow the arrows until you return to your starting index. That path is a cycle. A loop from an index to itself counts as one cycle.</p><p>Tap the three connected dots to see the original cycles. The gold ring marks the active cell. Its displayed value follows any changes to the rack.</p><p><b>LOAD A</b> reads a register. <b>LOAD [A]</b> follows the link at index A. N is the length.</p>" +
        (l.readOnlyRack
          ? "<p>The rack is read-only.</p>"
          : "<p>Only accesses to numbered cells count toward the limits. SWAP reads once and writes once.</p>")
      : l.readOnlyRack
        ? "<small>Field guide</small><h2>Search</h2><p>The rack is read-only. Indices run from 0 to N − 1. N is the length.</p><p><b>LOAD A</b> reads a register for free. <b>LOAD [A]</b> reads the cell at index A. Each bracketed operand costs one read, even on a repeat visit. Gold indices show visited cells.</p>" +
          (l.ops.includes("HALF")
            ? "<p><b>HALF</b> rounds down. For a midpoint, add the two bounds and halve their sum.</p>"
            : "")
        : l.indexed
          ? "<small>Field guide</small><h2>Indexed memory</h2><p>The numbered cells form a rack. N is the length. Indices run from 0 to N − 1.</p><p><b>LOAD A</b> reads the register. If A holds 2, <b>LOAD [A]</b> reads cell 2 and <b>STORE [A]</b> writes to cell 2. Brackets work with every memory block.</p><p>GOAL shows the required final rack. Green cells already match. OUT means send the results instead.</p>"
          : "<small>Loopshift · Field guide</small><h2>Milo’s first shift</h2><p>The lab robots are on strike. Program Milo to handle each batch.</p><p>Drag to any row, or tap a blank row and then a block. Jumps can target empty rows. Execution skips gaps for free. Choose a table or a line when prompted. Tap a parameter to change it. On touchscreens, swipe to scroll or hold briefly before moving a line. Drag a line out to delete it.</p><p>IN shows the queue. Dashed OUT slots show the target. Solve every batch with the same code.</p>") +
      (s.hasStack
        ? "<p><b>Stack</b> · The rightmost sample comes off first. Leave the stack empty when you finish. " +
          (l.conditions.includes("EMPTY")
            ? "IF EMPTY checks the stack even with empty paws. "
            : "") +
          "The stack holds 64 samples.</p>"
        : "") +
      (l.ops.includes("CALL")
        ? "<p><b>Procedures</b> · CALL saves the next line on a separate return stack. RET goes back there. Tables and samples are shared. Finish every call with RET. Use TAKE on empty IN in the main program to stop before the routine.</p><p>At a CALL, use ↷ or Shift + F10 to run to its return or the next breakpoint. For recursion, call the same entry again, up to 64 calls deep.</p>"
        : "") +
      (l.indexed
        ? "<p>Tap the grid to compare the original rack with memory now. Mint values have changed. Gold marks the current cell.</p><p>Tap a cell to pause after " +
          (l.readOnlyRack ? "each read" : "its value changes") +
          ". Tap again to remove the red dot. Instant tests skip these stops.</p>"
        : "") +
      "<p>When paused, drag the history slider to revisit any recorded step. Resume from there or test instantly to record the full run.</p>" +
      (l.tests.length > 1
        ? "<p>Use ‹ and › to change tests. Tap the test number for the first example. Edits keep the current test. Winning requires passing them all.</p>"
        : "") +
      "<p>× clears a block or closes a blank line. Use the arrows beside Undo to close all gaps. Delete and Backspace act on the row under the pointer.</p>" +
      "<p>Tap an occupied line number to pause before it. Tap again to remove the breakpoint.</p>" +
      l.ops
        .map((op) => "<p><b>" + op + "</b> · " + help[op] + "</p>")
        .join("") +
      "<p>⚡ Test instantly · Space to run or pause · F10 to step.</p>",
  );
$("close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
$("compact").onclick = () => {
  const next = closeGaps(code);
  if (next === code) return;
  const anchor = Array.from($("lines").children).find(
    (row, i) =>
      code[i].op && row.offsetTop + row.offsetHeight > $("scroll").scrollTop,
  );
  const id = anchor && code[Number(anchor.dataset.i)].id;
  edit(next);
  visible(
    Math.max(
      0,
      code.findIndex((c) => c.id === id),
    ),
  );
  hover = -1;
};
$("undo").onclick = () => undo();
$("redo").onclick = () => undo(true);
$("play").onclick = play;
$("back").onclick = back;
$("step").onclick = advance;
$("over").onclick = stepOver;
$("test").onclick = instant;
$("stop").onclick = () => reset();
$("speed").onclick = () => {
  data.speed = data.speed >= 32 ? 1 : data.speed === 8 ? 32 : data.speed * 2;
  update();
  save();
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden && !onTitle) {
    pause();
    update();
  }
});
function summary(game) {
  return game.name + " · " + Object.keys(game.solved).length + " / " + levels.length;
}
function title() {
  musicScene("title");
  pause();
  dialog.close();
  onTitle = true;
  $("game").hidden = true;
  $("title").hidden = false;
  $("hero").append($("stage"));
  display({place:"home", ram:{}, hand:1, read:0}, [0], true);
  $("milo").setAttribute("transform", "translate(721 740) scale(1.48)");
  const recent = book.slots[book.last];
  $("continue").hidden = !recent;
  $("continue").className = "lead";
  $("continue").innerHTML = icon("play") + "<span>Continue<em></em></span>";
  if (recent) $("continue").querySelector("em").textContent = summary(recent);
  $("newGame").classList.toggle("lead", !recent);
  $("newGame").hidden = book.free() < 0;
  $("newGame").innerHTML = icon("plus") + "New game";
  $("saves").innerHTML = icon("file") + "Saved games";
  if (!storage) notice("Not saved on this device. Export your game before leaving.");
  else if (book.damaged.some(Boolean)) notice("A saved game needs recovery. Open Saved games.");
}
function enter(slot, create = false) {
  if (slot < 0 || slot >= book.slots.length || book.damaged[slot]) return;
  if (create && !book.slots[slot]) book.slots[slot] = fresh(slot);
  data = book.slots[slot];
  if (!data) return;
  book.last = slot;
  const plan = resumePlan(data);
  playLevel(plan.id);
  if (plan.map) {
    data.afterWin = true;
    save();
    map();
  }
}
function playLevel(index) {
  onTitle = false;
  $("labCanvas").prepend($("stage"));
  $("title").hidden = true;
  $("game").hidden = false;
  openLevel(index);
}
function download(name,text) {
  const link = document.createElement("a");
  link.download = name;
  link.href = URL.createObjectURL(new Blob([text],{type:"application/json"}));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),30000);
}
function manage(message = "") {
  const slots = book.slots.map((game, i) =>
    '<div class="slot" data-slot="' + i + '">' + (game
      ? '<button class="load">' + icon("play") + '<span><strong></strong><em></em></span></button>' +
        '<button class="rename" title="Rename" aria-label="Rename">' + icon("edit") + '</button>' +
        '<button class="export" title="Export" aria-label="Export">' + icon("install") + '</button>' +
        '<button class="delete" title="Delete" aria-label="Delete">' + icon("trash") + '</button>'
      : book.damaged[i]
        ? '<span class="damaged">Damaged save</span><button class="raw">Export</button>' +
          (recoverDamaged(book.damaged[i].raw,i) ? '<button class="recover">Recover</button>' : '') +
          '<button class="import">Restore</button>'
        : '<button class="load">' + icon("plus") + 'New game</button><button class="import">Import</button>') +
    '</div>').join("");
  popup('<h2>Saved games</h2>' + slots +
    (book.unreadable !== null ? '<button id="rawEnvelope">Export unreadable storage</button> <button id="rebuildStorage">Repair storage</button>' : '') +
    (book.recovery.length ? '<button id="rawRecovery">Export recovery archive</button>' : '') +
    '<p role="status">' + message + '</p>');
  if ($("rawEnvelope")) $("rawEnvelope").onclick = () => download("Loopshift-unreadable.json",book.unreadable);
  if ($("rebuildStorage")) $("rebuildStorage").onclick = () => {
    popup('<h2>Repair local storage?</h2><p>The unreadable original will be kept in the recovery archive. Games from this session are retained.</p>' +
      '<div class="confirm"><button id="cancel">Cancel</button><button id="repair">Repair</button></div>');
    $("cancel").onclick = () => manage();
    $("repair").onclick = () => {
      if (book.rebuild()) refresh();
      else manage("Could not repair storage. Export your games and the original first.");
    };
  };
  if ($("rawRecovery")) $("rawRecovery").onclick = () => download("Loopshift-recovery.json",JSON.stringify(book.recovery));
  article.querySelectorAll(".slot").forEach(row => {
    const i = Number(row.dataset.slot);
    const game = book.slots[i];
    const find = name => row.querySelector(name);
    if (find(".load")) find(".load").onclick = () => enter(i, !game);
    if (book.damaged[i]) {
      find(".raw").onclick = () => download("Loopshift-damaged-" + (i+1) + ".json",JSON.stringify(book.damaged[i].raw));
      if (find(".recover")) find(".recover").onclick = () => {
        const recovered = recoverDamaged(book.damaged[i].raw,i);
        if (!recovered) return;
        popup('<h2>Recover saved game?</h2><p>' + recovered.kept + ' valid records · ' +
          recovered.lost + ' damaged or missing fields. The original is retained in the recovery archive.</p>' +
          '<div class="confirm"><button id="cancel">Cancel</button><button id="recoverSave">Recover</button></div>');
        $("cancel").onclick = () => manage();
        $("recoverSave").onclick = () => { book.replaceDamaged(i,recovered.game); refresh(); };
      };
    }
    if (!game) {
      find(".import").onclick = () => {
        const input = $("upload");
        input.value = "";
        input.onchange = async () => {
          const file = input.files[0];
          if (!file) return;
          try {
            if (file.size > 2000000) throw new Error();
            const copy = imported(await file.text(), i);
            if (book.slots[i] || !onTitle) return;
            if (book.damaged[i]) book.replaceDamaged(i,copy);
            else { book.slots[i] = copy; book.last = i; }
            refresh();
          } catch { manage("Choose a valid Loopshift save file."); }
        };
        input.click();
      };
      return;
    }
    find("strong").textContent = game.name;
    find("em").textContent = Object.keys(game.solved).length + " / " + levels.length +
      " · " + levels[resume(game)].name;
    find(".rename").onclick = () => {
      popup('<h2>Rename game</h2><form id="rename"><input aria-label="Name" required maxlength="24"><button class="primary">Save</button></form>');
      const input = article.querySelector("input");
      input.value = game.name;
      input.select();
      $("rename").onsubmit = e => {
        e.preventDefault();
        if (!input.value.trim()) return;
        game.name = input.value.trim();
        refresh();
      };
    };
    find(".export").onclick = () => {
      download("Loopshift-" + game.name.replace(/[^\p{L}\p{N}_-]/gu, "-") + ".json",exported(game));
    };
    find(".delete").onclick = () => {
      popup('<h2>Delete saved game?</h2><p></p><div class="confirm"><button id="cancel">Cancel</button><button id="eraseSave">Delete</button></div>');
      article.querySelector("p").textContent = summary(game);
      $("cancel").onclick = () => manage();
      $("eraseSave").onclick = () => {
        book.slots[i] = null;
        if (book.last === i) book.last = Math.max(0, book.slots.findIndex(Boolean));
        refresh();
      };
    };
  });
}
function refresh() {
  storage = book.persist();
  title();
  manage(storage ? "" : "Storage unavailable or changed in another tab. Export your game.");
}
$("continue").onclick = () => enter(book.last);
$("newGame").onclick = () => enter(book.free(), true);
$("saves").onclick = () => manage();
updateGuard(() => {
  if (guest) return onTitle || confirm("Reloading will discard this temporary game. Continue?");
  if (!book.isDirty() || book.persist()) return true;
  if (!onTitle) { storage = false; update(); }
  else notice("Export your game before reloading. Storage could not be updated.");
  return false;
});
if (guest) {
  data = practice && book.slots[book.last] || fresh(0);
  const entry = missionOrder[Number(params.get("practice")) - 1]?.i;
  playLevel(unlocked(levels[entry]) ? entry : resume(data));
  if (practice && !unlocked(levels[entry])) map();
} else {
  storage = book.persist();
  title();
}

function rowAt(e) {
  const r = e.target.closest(".row");
  return r ? Number(r.dataset.i) : -1;
}
$("lines").onpointermove = (e) => (hover = rowAt(e));
$("lines").onpointerleave = () => (hover = -1);
function lineClick(e) {
  const i = rowAt(e);
  if (i < 0 || !code[i]) return;
  if (e.target.closest(".del")) {
    remove(i);
    return;
  }
  if (code[i].op && e.target.closest(".num") && !pending) {
    const id = code[i].id;
    if (breaks.has(id)) breaks.delete(id);
    else breaks.add(id);
    gate.reset();
    e.target.closest(".num").classList.toggle("stopHere", breaks.has(id));
    update();
    return;
  }
  const arg = e.target.closest(".arg")?.dataset.arg;
  if (
    pending?.kind === "target" &&
    pending.i === i &&
    (arg === "n" || arg === "cond")
  ) {
    choose(i, arg);
    pending = { i, kind: "target" };
    render();
    return;
  }
  if (pending?.kind === "target") {
    if (code[pending.i].op === "REPEAT" && i >= pending.i) {
      $("status").textContent = "Choose an earlier line.";
      return;
    }
    change(pending.i, { target: code[i].id });
    return;
  }
  if (!code[i].op) {
    const same = cursor === i;
    if (pending || playing || s.steps || s.error) reset();
    cursor = same ? -1 : i;
    render();
    return;
  }
  const kind = arg;
  if (kind) choose(i, kind);
  else if (memory.includes(code[i].op)) choose(i, "table");
  else if (branches.includes(code[i].op)) choose(i, "target");
}
$("lines").onclick = lineClick;
$("blocks").onclick = (e) => {
  const b = e.target.closest(".block");
  if (b) add(b.dataset.op);
};
function clearMark() {
  document
    .querySelectorAll(".above,.below,.drop")
    .forEach((el) => el.classList.remove("above", "below", "drop"));
}
function destination(x, y) {
  const box = $("scroll").getBoundingClientRect();
  if (x < box.left || x > box.right || y < box.top || y > box.bottom)
    return null;
  const rows = $("lines").children;
  const first = rows[0].getBoundingClientRect();
  const i = Math.max(
    0,
    Math.min(rows.length - 1, Math.floor((y - first.top) / first.height)),
  );
  if (!code[i].op) return { row: rows[i], mark: "drop", at: i, insert: false };
  const after = y >= rows[i].getBoundingClientRect().top + first.height / 2;
  return {
    row: rows[i],
    mark: after ? "below" : "above",
    at: i + Number(after),
    insert: true,
  };
}
function moveDrag() {
  if (!drag?.ghost) return;
  const { x, y, ghost } = drag,
    rect = $("scroll").getBoundingClientRect();
  if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
    if (y < rect.top + 25) $("scroll").scrollTop -= 6;
    if (y > rect.bottom - 25) $("scroll").scrollTop += 6;
  }
  ghost.style.left = x + "px";
  ghost.style.top = y + "px";
  clearMark();
  const target = destination(x, y);
  if (target) target.row.classList.add(target.mark);
  drag.anim = requestAnimationFrame(moveDrag);
}
function endDrag() {
  if (!drag) return;
  cancelAnimationFrame(drag.anim);
  drag.source.style.visibility = "";
  drag.ghost?.remove();
  drag = null;
  clearMark();
}
let suppress = false;
document.addEventListener("pointerdown", (e) => {
  suppress = false;
  const source = e.target.closest(".block");
  if (
    !source ||
    e.button !== 0 ||
    drag ||
    (pending?.kind === "target" && rowAt(e) >= 0)
  )
    return;
  const i = rowAt(e);
  drag = {
    source,
    i,
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    ox: e.clientX,
    oy: e.clientY,
    op: source.dataset.op,
    started: performance.now(),
    top: $("scroll").scrollTop,
  };
});
document.addEventListener("pointermove", (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const d = drag;
  d.x = e.clientX;
  d.y = e.clientY;
  if (!d.ghost && d.i >= 0 && e.pointerType === "touch") {
    const dy = d.y - d.oy;
    if (
      d.scrolling ||
      (Math.abs(dy) > 6 &&
        Math.abs(dy) > Math.abs(d.x - d.ox) * 1.5 &&
        performance.now() - d.started < 170 &&
        $("scroll").scrollHeight > $("scroll").clientHeight)
    ) {
      d.scrolling = true;
      suppress = true;
      $("scroll").scrollTop = d.top - dy;
      return;
    }
  }
  if (!d.ghost && Math.hypot(d.x - d.ox, d.y - d.oy) > 6) {
    pause();
    update();
    suppress = true;
    d.ghost = d.source.cloneNode(true);
    d.ghost.classList.add("ghost");
    document.body.appendChild(d.ghost);
    d.source.style.visibility = "hidden";
    moveDrag();
  }
});
document.addEventListener("pointerup", (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const { ghost, i, op } = drag;
  const to = destination(e.clientX, e.clientY);
  endDrag();
  if (!ghost) return;
  if (!to) {
    if (i >= 0) remove(i);
    return;
  }
  if (i < 0) {
    add(op, to.at, null, to.insert);
    return;
  }
  if (to.row === $("lines").children[i]) return;
  const placed = put(code, code[i], to.at, i, to.insert);
  if (placed && placed.at !== i) {
    edit(placed.next, null, placed.moved);
    visible(placed.at);
  }
});
document.addEventListener(
  "click",
  (e) => {
    if (suppress && e.detail) {
      e.preventDefault();
      e.stopImmediatePropagation();
      suppress = false;
    }
  },
  true,
);
window.addEventListener("pointercancel", endDrag);
window.addEventListener("blur", endDrag);
document.addEventListener("keydown", (e) => {
  if (dialog.open || onTitle) return;
  const k = e.key.toLowerCase(),
    ctrl = e.metaKey || e.ctrlKey;
  if (k === "escape") {
    endDrag();
    pending = null;
    cursor = -1;
    render();
  } else if (drag) return;
  else if (k === " ") {
    if (e.target.closest("#memoryView button, #seek")) return;
    e.preventDefault();
    if (!e.repeat) play();
  } else if (k === "f10") {
    e.preventDefault();
    if (e.shiftKey && !$("over").hidden && !$("over").disabled) stepOver();
    else advance();
  } else if (ctrl && k === "z") {
    e.preventDefault();
    undo(e.shiftKey);
  } else if (ctrl && k === "d" && code[hover]?.op) {
    e.preventDefault();
    add(code[hover].op, hover + 1, code[hover], true);
  } else if (k === "delete" || k === "backspace") {
    e.preventDefault();
    if (!e.repeat) remove(hover >= 0 ? hover : cursor);
  }
});
