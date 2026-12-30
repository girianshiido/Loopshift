import { targets } from "./targets.js?v=0.3.0";
import { grid, erase, put, size } from "./slots.js?v=0.3.0";
import { levels, wings } from "./levels.js?v=0.3.0";
import {
  start,
  step,
  run,
  validate,
  branches,
  memory,
  writable,
} from "./engine.js?v=0.3.0";
import { icon, help } from "./icons.js?v=0.3.0";
import { display, travel } from "./scene.js?v=0.3.0";
const $ = (id) => document.getElementById(id);
const dialog = document.querySelector("dialog"),
  article = document.querySelector("article");
const pad = (n) => String(n).padStart(2, "0");
const key = "loopshift-v1";
const guest = new URLSearchParams(location.search).has("guest");
let data = { at: 0, programs: {}, solved: {}, speed: 1 };
try {
  if (!guest) Object.assign(data, JSON.parse(localStorage.getItem(key)));
} catch {}
const unlocked = (l) => l.requires.every((n) => data.solved[n]);
const breaks = new Set();
let l,
  code,
  test,
  s,
  playing = false,
  history = [],
  future = [],
  timeline = [],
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
  try {
    if (!guest) localStorage.setItem(key, JSON.stringify(data));
  } catch {
    storage = false;
  }
}
function openLevel(i) {
  if (!unlocked(levels[i])) return;
  dialog.close();
  breaks.clear();
  l = levels[i];
  data.at = i;
  code = grid(data.programs[i] || [], l.limit);
  history = [];
  future = [];
  hover = -1;
  $("where").textContent =
    (guest ? "Guest · " : "") +
    wings[l.wing] +
    "  /  " +
    pad(i + 1) +
    "   ·   " +
    l.name;
  document.querySelector("h1").textContent = l.goal;
  $("blocks").innerHTML = l.ops.map((op) => block({ op }, true)).join("");
  $("blocks").scrollTop = $("scroll").scrollTop = 0;
  reset();
  save();
}
const colors = ["#73e6c0", "#ffbc80", "#b8a1fa", "#88c9fc", "#ff94ad"];
function block(c, palette = false) {
  const { op, target } = c;
  const color =
    colors[
      op === "TAKE"
        ? 0
        : op === "SEND"
          ? 1
          : branches.includes(op)
            ? 2
            : ["ADD", "SUB", "INC", "DEC"].includes(op)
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
    return `<div class="row${marked ? " marked" : ""}${cursor === i ? " selected" : ""}${target ? " target" : ""}" data-i="${i}"><span class="num${breaks.has(i) ? " stopHere" : ""}" title="Toggle breakpoint">${pad(i + 1)}</span>${c.op ? '<div style="width:' + Math.min(1.3, depth * 0.7) + 'em"></div>' + block(c) + '<button class="del" aria-label="Remove line ' + (i + 1) + '">×</button>' : '<div class="slot">' + (!i && !l.i ? "Drag a block here" : "") + "</div>"}</div>`;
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
  box.hidden = !l.indexed;
  $("lab").classList.toggle("indexed", !!l.indexed);
  $("input").parentElement.hidden = !test.input.length;
  $("outLabel").textContent = test.final ? "GOAL" : "OUT";
  if (!l.indexed) return;
  const choosing = pending?.kind === "table",
    op = code[active]?.op;
  const accessing = motion ? code[s.pc] : code[s.last];
  const pointer = accessing?.indirect ? accessing.table : null;
  const live = pointer ? s.ram[pointer] : null;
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
      ${n ? "" : `<button data-reg="${k}" data-indirect aria-label="Cell at ${k}" ${choosing ? "" : "disabled"} class="${pointer === k ? "access" : ""}">[${k}] <span>${indirect ?? "·"}</span></button>`}</div>`;
    })
    .join("");
  const writes =
    test.maxWrites === undefined
      ? ""
      : `<small title="Array writes">✎ ${s.writes}/${test.maxWrites}</small>`;
  box.innerHTML = groups + writes;
  box.classList.toggle("selecting", choosing);
  for (const cell of $("benches").querySelectorAll(".cell"))
    cell.classList.toggle("lit", cell.dataset.table === "@" + live);
}
$("registers").onclick = (e) => {
  const b = e.target.closest("[data-reg]");
  if (!b || b.disabled || pending?.kind !== "table") return;
  change(pending.i, {
    table: b.dataset.reg,
    indirect: b.hasAttribute("data-indirect"),
  });
};

function update() {
  const active =
    fault >= 0
      ? fault
      : pending
        ? pending.i
        : motion
          ? s.pc
          : s.error
            ? s.last
            : s.steps && !s.done
              ? s.pc
              : -1;
  for (const [i, row] of Array.from($("lines").children).entries()) {
    row.classList.toggle("active", i === active);
    row.classList.toggle("invalid", i === active && !!(fault >= 0 || s.error));
  }
  if (active >= 0) visible(active);
  registers(active);
  $("play").innerHTML =
    icon(playing ? "pause" : "play") +
    (playing ? "Pause" : s.steps && !s.done && !s.error ? "Resume" : "Run");
  $("speed").textContent = data.speed + "×";
  $("back").disabled = !timeline.length && !motion;
  $("stop").disabled = !s.steps && !motion && !s.error && !msg && !pending;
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
  if (pending)
    content =
      pending.kind === "target"
        ? "Select a destination line."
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
  if (!storage) content += " Storage unavailable.";
  $("status").innerHTML = content;
  if ($("replay"))
    $("replay").onclick = () => {
      reset(test);
      play();
    };
  if ($("score")) $("score").onclick = scores;
  if ($("next"))
    $("next").onclick = () => (l.i % 6 === 5 ? map() : openLevel(l.i + 1));
}
function pause() {
  playing = false;
  cancelAnimationFrame(frame);
}
function reset(t = l.tests[0]) {
  pause();
  test = t;
  motion = pending = null;
  s = start(l, code, t);
  cursor = -1;
  timeline = [];
  msg = "";
  fault = -1;
  display(s, t.input, true);
  render();
}
function edit(next, select = null) {
  if (!next || next.length > l.limit) {
    msg = '<span class="warn">Line limit reached.</span>';
    update();
    return;
  }
  history.push(code);
  if (history.length > 150) history.shift();
  future = [];
  code = next;
  for (const i of breaks) if (!code[i].op) breaks.delete(i);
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
  if (!code[i]?.op) return;
  edit(erase(code, i));
  hover = -1;
}
function add(op, i = cursor, copy, insert = false) {
  if (i < 0) i = code.findIndex((c) => !c.op);
  const c = { op, cond: l.conditions[0], n: 2, ...copy };
  const placed = put(code, c, i, -1, insert);
  if (!placed) {
    edit(null);
    return;
  }
  const { next, at } = placed;
  const mode = memory.includes(op)
    ? "table"
    : branches.includes(op)
      ? "target"
      : "";
  edit(next, mode && !copy ? { kind: mode, i: at } : null);
  visible(at);
}
function undo(redo = false) {
  const src = redo ? future : history,
    dst = redo ? history : future;
  if (!src.length) return;
  dst.push(code);
  code = src.pop();
  for (const i of breaks) if (!code[i].op) breaks.delete(i);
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
  const table = e.target.closest("[data-table]")?.dataset.table;
  if (!l.indexed && table && pending?.kind === "table")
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
  const [lines, steps] = targets[i];
  const n = 1 + Number(record.size <= lines) + Number(record.steps <= steps);
  return "★".repeat(n) + "☆".repeat(3 - n);
}
function scores() {
  const best = data.solved[l.i];
  const [lines, steps] = targets[l.i];
  popup(`<small>Optimization · ${pad(l.i + 1)}</small><h2>${l.name} <strong class="stars">${stars(l.i)}</strong></h2>
 <p>One star for solving the mission. Earn the other two independently, even with different programs.</p>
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
function conclude() {
  pause();
  let cost = 0;
  for (const t of l.tests) {
    const result = run(code, l, t);
    if (result.error) {
      test = t;
      s = result;
      timeline = [];
      display(s, test.input);
      update();
      return;
    }
    cost += result.steps;
  }
  const old = data.solved[l.i];
  data.solved[l.i] = {
    shortest: size(code) <= (old?.size ?? Infinity) ? code : old.shortest,
    fastest: cost <= (old?.steps ?? Infinity) ? code : old.fastest,
    size: Math.min(old?.size ?? Infinity, size(code)),
    steps: Math.min(old?.steps ?? Infinity, cost),
  };
  save();
  msg = `<button id="score" class="stars" title="Optimization">${stars(l.i)}</button><span class="success">✓ ${l.tests.length} tests</span><button id="next">${l.i % 6 === 5 ? "Mission map" : "Next →"}</button>`;
  update();
}
function commit(next) {
  timeline.push(s);
  s = next;
  motion = null;
  display(s, test.input);
  if (s.error || (!s.done && breaks.has(s.pc))) pause();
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
function back() {
  pause();
  if (!motion && timeline.length) s = timeline.pop();
  motion = null;
  msg = "";
  fault = -1;
  display(s, test.input, !s.steps);
  update();
}
function instant() {
  reset();
  if (!check()) return;
  s = run(code, l, test);
  display(s, test.input);
  if (s.done) conclude();
  else update();
}
function popup(html, atlas = false) {
  pause();
  update();
  dialog.classList.toggle("atlas", atlas);
  article.innerHTML = html;
  dialog.showModal();
  dialog.scrollTop = 0;
}
function map() {
  popup(
    "<small>Loopshift  ·  v0.3.0</small><h2>Mission map · " +
      Object.keys(data.solved).length +
      " / " +
      levels.length +
      "</h2>" +
      wings
        .map(
          (w, k) =>
            "<small>" +
            w +
            (!k || unlocked(levels[k * 6])
              ? ""
              : " · unlock after " + pad(levels[k * 6].requires[0] + 1)) +
            '</small><div class="track">' +
            levels
              .filter((x) => x.wing === k)
              .map(
                (x) =>
                  `<button data-level="${x.i}" title="${x.name}" class="${data.solved[x.i] ? "cleared" : ""} ${l === x ? "here" : ""}" ${unlocked(x) ? "" : "disabled"}>${pad(x.i + 1)}${data.solved[x.i] ? '<strong class="stars">' + stars(x.i) + "</strong>" : ""}<span>${x.name}</span></button>`,
              )
              .join("") +
            "</div>",
        )
        .join("") +
      "<small>Tap the block count to see optimization goals.</small>",
    true,
  );
  article.querySelector(".here")?.scrollIntoView({ block: "nearest" });
  article
    .querySelectorAll("button")
    .forEach((b) => (b.onclick = () => openLevel(+b.dataset.level)));
}
for (const id of [
  "map",
  "hint",
  "undo",
  "redo",
  "stop",
  "step",
  "back",
  "test",
  "guide",
])
  $(id).innerHTML = icon(id);
$("map").onclick = map;
$("hint").onclick = () =>
  popup(
    "<small>Lab note " +
      pad(l.i + 1) +
      "</small><h2>" +
      l.name +
      "</h2><p>" +
      l.hint +
      "</p>",
  );
$("guide").onclick = () =>
  popup(
    (l.indexed
      ? "<small>Field guide</small><h2>Indexed memory</h2><p>The numbered cells form a rack. N is the length. Indices run from 0 to N − 1.</p><p><b>LOAD A</b> reads the register. If A holds 2, <b>LOAD [A]</b> reads cell 2 and <b>STORE [A]</b> writes to cell 2. Brackets work with every memory block.</p><p>GOAL shows the required final rack. Green cells already match. OUT means send the results instead.</p>"
      : "<small>Loopshift · Field guide</small><h2>Milo’s first shift</h2><p>The lab robots are on strike. Program Milo to handle each batch.</p><p>Drag to any row, or tap a blank row and then a block. Jumps can target empty rows. Execution skips gaps for free. Choose a table or a line when prompted. Tap a parameter to change it. On touchscreens, swipe to scroll or hold briefly before moving a line. Drag a line out to delete it.</p><p>IN shows the queue. Dashed OUT slots show the target. Solve every batch with the same code.</p>") +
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
$("undo").onclick = () => undo();
$("redo").onclick = () => undo(true);
$("play").onclick = play;
$("back").onclick = back;
$("step").onclick = advance;
$("test").onclick = instant;
$("stop").onclick = () => reset();
$("speed").onclick = () => {
  data.speed = data.speed >= 32 ? 1 : data.speed === 8 ? 32 : data.speed * 2;
  update();
  save();
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    pause();
    update();
  }
});
openLevel(data.at);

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
    if (breaks.has(i)) breaks.delete(i);
    else breaks.add(i);
    e.target.closest(".num").classList.toggle("stopHere", breaks.has(i));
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
    edit(placed.next);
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
  if (dialog.open) return;
  const k = e.key.toLowerCase(),
    ctrl = e.metaKey || e.ctrlKey;
  if (k === "escape") {
    endDrag();
    pending = null;
    cursor = -1;
    render();
  } else if (drag) return;
  else if (k === " ") {
    e.preventDefault();
    if (!e.repeat) play();
  } else if (k === "f10") {
    e.preventDefault();
    advance();
  } else if (ctrl && k === "z") {
    e.preventDefault();
    undo(e.shiftKey);
  } else if (ctrl && k === "d" && code[hover]?.op) {
    e.preventDefault();
    add(code[hover].op, hover + 1, code[hover], true);
  } else if (k === "delete" || k === "backspace") {
    e.preventDefault();
    if (!e.repeat) remove(hover);
  }
});
