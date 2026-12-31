import { hintsFor,hintTitles,hintCount,revealedHints,revealHint } from "./hints.js?v=1.12.0";
import { applyRoomTheme,roomTheme,styleText,emblem } from "./themes.js?v=1.12.0";
import { encodeProgram, parseProgram, importCapacity, addImportedSolution, importedExperiment } from "./exchange.js?v=1.12.0";
import { setupExport, setupImport, setupPreview } from "./exchange-ui.js?v=1.12.0";
import { setupComparison } from "./compare-ui.js?v=1.12.0";
import { snapshotProgram } from "./compare.js?v=1.12.0";
import { ALIAS_LIMIT, COMMENT_LIMIT, cleanAliases, withComment, namedOperand, hasRow, sameExecution } from "./annotations.js?v=1.12.0";
import { MAX_SOLUTIONS, MAX_NAME, ensureSolutions, activeSolution, solutionGrid, solutionRows, solutionSize, saveDraft, recordResult, selectSolution, createSolution, duplicateSolution, renameSolution, deleteSolution, restoreBest } from "./solutions.js?v=1.12.0";
import { labLevel, labStorage } from "./sandbox.js?v=1.12.0";
import { setupLab } from "./lab-ui.js?v=1.12.0";
import { inspectSuite, reviewOrder, reviewCase, starCount, campaignOverview, matchesMission, campaignComplete, careerSummary } from "./review.js?v=1.12.0";
import { Trace, memoryView, watchHit, BreakpointGate } from "./trace.js?v=1.12.0";
import { cycleDiagram, routeDiagram } from "./cycles.js?v=1.12.0";
import { targets } from "./targets.js?v=1.12.0";
import { grid, erase, put, size, gaps, closeGaps, remapBreakpoints } from "./slots.js?v=1.12.0";
import { levels, wings, readTree, available, missingWings, wingLevels, missionOrder, nextMission } from "./levels.js?v=1.12.0";
import {
  start,
  step,
  validate,
  branches,
  usesOperand,
  writable,
} from "./engine.js?v=1.12.0";
import { icon, help } from "./icons.js?v=1.12.0";
import { display, travel } from "./scene.js?v=1.12.0";
const $ = (id) => document.getElementById(id);
const dialog = document.querySelector("dialog"),
  article = document.querySelector("article");
const pad = (n) => String(n).padStart(2, "0");
import { campaigns, fresh, imported, exported, resume, resumePlan, recoverDamaged } from "./saves.js?v=1.12.0";
import { themeFor } from "./soundtrack.js?v=1.12.0";
import { soundButtons, cue, notice, musicScene, updateGuard } from "./app.js?v=1.12.0";
const params = new URLSearchParams(location.search);
const practice = params.has("practice");
const guest = practice || params.has("guest");
const book = campaigns(() => localStorage);
let data, onTitle = true, freeLab = false;
const labStore = labStorage(()=>localStorage);
let labDraft = null, labSaved = true;
let temporaryLab=false, suspendedLab=null, tempDirty=false;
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
let report = null, checking = null, heatmap = false;
let aliases = {};
const currentReport = () => report?.code === code ? report : null;
let mapFilter = "all";
let disposeComparison=null;
function cancelComparison(){disposeComparison?.();disposeComparison=null;}
function save() {
  if (freeLab) {
    labDraft = {...labDraft,program:code,aliases,speed:data.speed,selected:Math.max(0,l.tests.indexOf(test))};
    if(temporaryLab){tempDirty=true;return;}
    const prior=labSaved;
    labSaved=labStore.persist(labDraft);
    if(prior!==labSaved) update();
    return;
  }
  saveDraft(data,l,code,aliases);
  if (!guest) {
    const prior = storage;
    storage = book.persist();
    if (prior !== storage) update();
  }
}
function openLevel(i) {
  if (freeLab || !unlocked(levels[i])) return;
  freeLab=false;
  setLabMode(false);
  dialog.close();
  cancelCheck();
  report = null;
  heatmap = false;
  breaks.clear();
  watched.clear();
  l = levels[i];
  musicScene(themeFor(wings[l.wing]));
  applyRoomTheme(wings[l.wing]);
  data.at = i;
  data.afterWin = false;
  aliases={...(activeSolution(ensureSolutions(data,l)).aliases??{})};
  code = solutionGrid(data,l);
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
  $("stackToggle").hidden = true;
  $("memoryToggle").hidden = !l.indexed;
  $("memoryView").replaceChildren();
  delete $("memoryView").dataset.address;
  setView("lab");
  reset(l.tests[0]);
  if (data.solved[l.i]?.legacy) { msg = "Revised mission · replay for updated stars."; update(); }
  save();
}
function setLabMode(active) {
  $("game").classList.toggle("freeLab",active);
  $("solutions").hidden=active;
  $("programLabel").hidden=!active;
  $("map").innerHTML=icon(active?"home":"map");
  $("map").title=active?"Title":"Mission map";
  $("map").setAttribute("aria-label",$("map").title);
  $("hint").innerHTML=icon(active?"edit":"hint")+(active?"<span>Setup</span>":"");
  $("hint").title=active?"Experiment setup":"Hint";
  $("hint").setAttribute("aria-label",$("hint").title);
  $("size").title=active?"Experiment report":"Optimization";
  $("size").setAttribute("aria-label",$("size").title);
  $("test").title=active?"Run all cases instantly":"Test instantly";
  $("test").setAttribute("aria-label",$("test").title);
}
function labView({keepEditor=false}={}) {
  cancelCheck();
  pause();
  dialog.close();
  freeLab=true; onTitle=false;
  musicScene("lab");
  l=labLevel(labDraft.config);
  report=null; heatmap=false;
  if(!keepEditor) {
    data={speed:labDraft.speed,afterWin:false};
    code=grid(labDraft.program,l.limit);
    aliases={...(labDraft.aliases??{})};
    breaks.clear(); watched.clear(); history=[]; future=[]; hover=-1;
    $("blocks").scrollTop=$("scroll").scrollTop=0;
  }
  // The chosen case may have a shorter rack; discard only invalid watchpoints.
  const selected=l.tests[labDraft.selected]??l.tests[0];
  for(const i of watched)if(i>=selected.cells.length)watched.delete(i);
  $("labCanvas").prepend($("stage"));
  $("title").hidden=true; $("game").hidden=false;
  setLabMode(true);
  applyRoomTheme("free");
  $("where").textContent=temporaryLab?"TEMPORARY LAB":"FREE LAB";
  $("game").querySelector("h1").textContent="Experiment";
  $("blocks").innerHTML=l.ops.map(op=>block({op},true)).join("");
  $("cases").hidden=false; // even one case can open its report or setup
  $("cycleToggle").hidden=true;
  $("memoryToggle").hidden=false;
  $("stackToggle").hidden=false;
  $("memoryView").replaceChildren();
  delete $("memoryView").dataset.address;
  setView("lab");
  reset(selected);
}
function enterLab() {
  if(!labDraft || labSaved) {
    labDraft=labStore.load();
    labSaved=!labStore.damaged;
  }
  labView();
}
function editLab() {
  popup("");
  dialog.classList.add("labSetupDialog");
  const current={...labDraft,program:code,aliases,speed:data.speed,selected:Math.max(0,l.tests.indexOf(test))};
  setupLab(article,current,{
    apply(config,selected) {
      labDraft={...current,config,selected};
      labView({keepEditor:true});
      save();
    },
    backup:()=>download("Loopshift-free-lab.json",JSON.stringify(current)),
    restore(next) {
      labDraft=next;
      labView();
      if(temporaryLab){tempDirty=true;return;}
      labSaved=labStore.persist({...next,program:code},{replaceDamaged:true});
      update();
    },
    damaged:labStore.damaged!==null?()=>download("Loopshift-unreadable-lab.json",labStore.damaged):null
  });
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
  const arg = (kind, text, title="") =>
    '<span class="arg" data-arg="' + kind + '"' + (title?' title="'+escapeText(title)+'"':"") + '>' + escapeText(text) + "</span>";
  let args = "";
  if (!palette) {
    if (op === "IF") args = arg("cond", c.cond??"?");
    if (usesOperand(c))
      args += arg("table", namedOperand(c,aliases), c.table ? (c.indirect?"Cell at ":"Register ")+c.table+(aliases[c.table]?" · "+aliases[c.table]:"") : "Select operand");
    if (op === "REPEAT") args = arg("n", (c.n??"?") + "×");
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
  // Replacing rows destroys the browser's scroll anchor. Restore the exact
  // editor viewport before update() optionally reveals the running/target row.
  const scroll=$("scroll"), top=scroll.scrollTop;
  renderSolutionLabel();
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
    const comment=c.comment?'<button class="rowComment'+(!c.op?' commentOnly':'')+'" title="'+escapeText(c.comment)+'" aria-label="Edit comment on line '+(i+1)+'"><span class="commentMark">//</span><span class="commentText">'+escapeText(c.comment)+'</span></button>':"";
    const content = c.op
      ? `<div class="indent" style="width:${Math.min(1.3, depth * 0.7)}em"></div>${block(c)}`
      : c.comment?comment:`<div class="slot">${!i && !l.i ? "Drag a block here" : ""}</div>`;
    const gap = !pending && blanks.has(i);
    const action = gap ? "Remove blank line" : c.op?"Remove line":"Remove comment on line";
    const cross = hasRow(c) || gap
        ? `<button class="del${gap ? " gap" : ""}" aria-label="${action} ${i + 1}" title="${action} ${i + 1}">×</button>` : "";
    const note=!c.comment && !pending?'<button class="noteAdd" aria-label="Add comment to line '+(i+1)+'" title="Add comment to line '+(i+1)+'">'+icon("annotate")+'</button>':"";
    return `<div class="row${marked ? " marked" : ""}${cursor === i ? " selected" : ""}${target ? " target" : ""}${c.comment?" annotated":""}${c.comment&&!c.op?" noteOnly":""}" data-i="${i}"><span class="num${breaks.has(c.id) ? " stopHere" : ""}" title="${c.op ? "Toggle breakpoint" : "Select line"}">${pad(i + 1)}</span><div class="rowContent"><div class="rowInstruction">${content}${note}${cross}</div>${c.op?comment:""}</div></div>`;
  }).join("");
  scroll.scrollTop=top;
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
  const bounds=a.getBoundingClientRect(), row=r.getBoundingClientRect();
  if(row.top<bounds.top) a.scrollTop+=row.top-bounds.top;
  else if(row.bottom>bounds.top+a.clientHeight) a.scrollTop+=row.bottom-(bounds.top+a.clientHeight)+3;
}
function registers(active) {
  const box = $("registers");
  const procedures = l.ops.includes("CALL");
  box.hidden = !l.indexed && !s.hasStack && !procedures;
  $("lab").classList.toggle("indexed", !!l.indexed);
  $("lab").classList.toggle("stackLab", s.hasStack || procedures);
  $("input").parentElement.hidden = !test.input.length && !freeLab && !l.symbolic;
  $("outLabel").textContent = test.final && !freeLab ? "GOAL" : "OUT";
  const meter = $("reads");
  meter.hidden = test.maxReads === undefined;
  if (!meter.hidden) {
    meter.textContent = "Reads " + s.reads + "/" + test.maxReads;
    meter.classList.toggle("spent", s.reads === test.maxReads);
  }
  box.classList.toggle("wide", "D" in l.ram);
  if (!l.indexed) {
    renderBenchAliases();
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
  const pointer = accessing?.indirect && usesOperand(accessing) ? accessing.table : null;
  const live = pointer ? s.ram[pointer] : null;
  const address = live ?? (s.place.startsWith("@") ? Number(s.place.slice(1)) : null);
  if (!$("memoryView").hidden) {
    const view = $("memoryView"), old = view.querySelector(".rackScroll");
    const left = old?.scrollLeft ?? 0, top = old?.scrollTop ?? 0;
    const focus = view.contains(document.activeElement) ? document.activeElement.closest("[data-watch]")?.dataset.watch : null;
    const prior = view.dataset.address;
    view.innerHTML = memoryView(test.cells, s, trace.frames[trace.index - 1], address, watched, freeLab ? test.final : null);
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
  if (freeLab) {
    const b=$("stackToggle");
    b.innerHTML=icon("PUSH") + '<span>'+s.stack.length+' · '+s.frames.length+'</span>';
    b.setAttribute("aria-label",`Inspect stacks: ${s.stack.length} samples, ${s.frames.length} calls`);
    b.title=b.getAttribute("aria-label");
    $("memoryToggle").classList.toggle("hasGoal",!!test.final);
    if(!$("stackView").hidden) {
      const strip=(label,items,kind)=>`<section class="stackInspect ${kind}"><h3>${label} <small>${items.length}/64</small></h3><div>${items.length?items.map((v,i)=>`<span class="${i===items.length-1?"top":""}">${escapeText(v)}</span>`).join(""):"<em>Empty</em>"}</div></section>`;
      $("stackView").innerHTML=strip("Data stack",s.stack,"dataStack")+strip("Return stack",s.frames.map(f=>f.resume>=code.length?"End":pad(f.resume+1)),"callStack");
      for(const row of $("stackView").querySelectorAll(".stackInspect > div"))row.scrollLeft=row.scrollWidth;
    }
  } else $("memoryToggle").classList.remove("hasGoal");
  const direct =
    accessing && usesOperand(accessing) ? accessing.table : null;
  const named=Object.keys(aliases).length>0;
  box.classList.toggle("namedRegisters",named);
  const groups = Object.keys(l.ram)
    .map((k) => {
      const n = k === "N";
      const value = s.ram[k];
      const indirect = s.ram["@" + value];
      const enabled = choosing && !(n && writable(op));
      return `<div class="reg ${direct === k ? "used" : ""}">
      <button data-reg="${k}" aria-label="Register ${k}${aliases[k]?" · "+escapeText(aliases[k]):""}" ${enabled ? "" : "disabled"}><b>${k}</b> ${value ?? "–"}</button>
      ${n ? "" : `<button data-reg="${k}" data-indirect aria-label="Cell at ${k}${aliases[k]?" · "+escapeText(aliases[k]):""}" ${choosing && !(l.readOnlyRack && writable(op)) ? "" : "disabled"} class="${pointer === k ? "access" : ""}">[${k}] <span>${indirect ?? "·"}</span></button>`}${named?'<span class="registerAlias" title="'+k+(aliases[k]?" · "+escapeText(aliases[k]):"")+'">'+escapeText(aliases[k]??"")+'</span>':""}</div>`;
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
  bind(pending.i, {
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
  ["stackView", "stackToggle", "Inspect stacks"],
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
  if(freeLab) { chooseTest(i); } else reset(tests[i]);
  const scroll = $("memoryView").querySelector(".rackScroll");
  if (scroll) scroll.scrollTop = scroll.scrollLeft = 0;
}
$("prevCase").onclick = () => selectCase(-1);
$("nextCase").onclick = () => selectCase(1);
$("firstCase").onclick = testBrowser;
function update() {
  const num = l.tests.indexOf(test) + 1;
  $("firstCase").textContent = (freeLab?"Case ":"Test ") + num;
  $("firstCase").title = (freeLab?"Case ":"Test ") + num + " of " + l.tests.length + (freeLab?" · Browse cases":" · Browse tests");
  $("firstCase").setAttribute("aria-label",$("firstCase").title);
  $("cases").classList.toggle("failed", !!s.error);
  for (const id of ["prevCase", "firstCase", "nextCase"])
    $(id).disabled = !!pending || !!checking || (id!=="firstCase" && l.tests.length<2);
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
  const verified = currentReport();
  const heatMax = heatmap && verified ? Math.max(1,...verified.hits) : 1;
  for (const [i, row] of Array.from($("lines").children).entries()) {
    row.classList.toggle("active", i === active);
    row.classList.toggle("resumeAt", s.frames.at(-1)?.resume === i);
    row.classList.toggle("invalid", i === active && !!(fault >= 0 || s.error));
    const showHeat = !!(heatmap && verified && code[i].op);
    row.classList.toggle("heat",showHeat);
    const number = row.querySelector(".num");
    if (showHeat) {
      const hits = verified.hits[i];
      row.style.setProperty("--heat", `${100*hits/heatMax}%`);
      number.dataset.hits = hits >= 10000 ? (hits/1000).toFixed(1)+"k" : String(hits);
      number.title = `Toggle breakpoint · ${hits.toLocaleString("en")} executions in test suite`;
    } else {
      row.style.removeProperty("--heat");
      delete number.dataset.hits;
      number.title = code[i].op ? "Toggle breakpoint" : "Select line";
    }
  }
  registers(active);
  $("play").innerHTML =
    icon(playing ? "pause" : "play") +
    (playing ? "Pause" : (s.steps || gate.stopped === s) && !s.done && !s.error ? "Resume" : "Run");
  $("over").hidden = !l.ops.includes("CALL");
  $("play").disabled = !!checking;
  $("step").disabled = !!checking;
  $("test").disabled = !!checking;
  $("over").disabled = !!(
    checking ||
    playing ||
    pending ||
    s.done ||
    s.error ||
    code[s.pc]?.op !== "CALL"
  );
  $("speed").textContent = data.speed + "×";
  $("back").disabled = !!checking || (!trace.index && !motion);
  $("scrubber").hidden = !!checking || playing || trace.end < 2;
  $("seek").max = trace.end;
  $("seek").value = trace.index;
  $("position").textContent = trace.index + " / " + trace.end;
  $("seek").setAttribute("aria-valuetext", "Step " + trace.index + " of " + trace.end);
  $("stop").disabled = !checking && !s.steps && !trace.end && !motion && !s.error && !msg && !pending && gate.stopped !== s;
  $("stop").title = checking ? "Cancel tests" : "Reset";
  $("stop").setAttribute("aria-label",$("stop").title);
  const token = (x, cls) => '<span class="token ' + cls + '">' + escapeText(x ?? "·") + "</span>";
  $("input").innerHTML = test.input
    .map((v, i) => token(v, i < s.read ? "used" : ""))
    .join("") || (freeLab||l.symbolic?"∅":"");
  $("output").innerHTML = freeLab && test.observeOut
    ? s.out.map(v=>token(v,"good")).join("") || "∅"
    : test.final && !freeLab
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
  if (checking) content = '<span id="checkProgress" class="checking">'+(freeLab?"Running ":"Checking ") +
    checking.done + ' / ' + l.tests.length + '…</span>';
  else if (!playing && !motion && !pending && verified && !content.includes('id="review"')) {
    if (s.done && !verified.allPass && !freeLab) content = '<span class="success">✓ Test ' + num + '</span>';
    if (freeLab && s.done && !content)content=completion();
    content += reviewButton(verified);
  }
  if (freeLab&&!labSaved) content += ' <button id="unsavedLab" class="warn">Not saved · Backup</button>';
  else if (!freeLab&&!storage) content += " Not saved · export your game from Saved games.";
  $("status").innerHTML = content;
  // Status changes resize the scroll area, especially at a watchpoint.
  if (active >= 0) visible(active);
  if ($("replay"))
    $("replay").onclick = () => {
      reset(test);
      play();
    };
  if ($("unsavedLab")) $("unsavedLab").onclick=editLab;
  if ($("score")) $("score").onclick = scores;
  if ($("review")) $("review").onclick = testBrowser;
  if ($("next"))
    $("next").onclick = () => {
      const route=completionRoute();
      if(route.finale) showFinale();
      else if(route.level) openLevel(route.level.i);
      else map();
    };
}
function pause() {
  playing = false;
  cancelAnimationFrame(frame);
}
function reset(t = test) {
  cancelCheck();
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
const snapshot = () => ({code,breaks:[...breaks],aliases});
function rememberEdit() {
  history.push(snapshot());
  if(history.length>150)history.shift();
  future=[];
}
function annotationEdit(next,nextAliases=aliases) {
  if(code.every((r,i)=>r.comment===next[i].comment) &&
    JSON.stringify(aliases)===JSON.stringify(nextAliases))return;
  cancelCheck();
  pause();
  rememberEdit();
  const verified=currentReport();
  code=next;
  aliases=nextAliases;
  if(verified)report={...verified,code};
  render();
  save();
}

function edit(next, select = null, moved = undefined) {
  if (!next || next.length > l.limit) {
    msg = '<span class="warn">Line limit reached.</span>';
    update();
    return;
  }
  rememberEdit();
  code = next;
  report = null;
  heatmap = false;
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
// EQ needs both a comparison operand and a destination. Bind them in
// sequence without a dialog; existing operands stay bound when edited.
function missingOperand(c, rows=code) {
  if (usesOperand(c) && !c.table) return "table";
  if (branches.includes(c.op) && !rows.some(r=>r.id===c.target)) return "target";
  return "";
}
function bind(i, fields) {
  const next=code.map((x,j)=>j===i?{...x,...fields}:x);
  const kind=missingOperand(next[i],next);
  edit(next,kind?{i,kind}:null);
}
function remove(i) {
  if (!code[i]) return;
  if (code[i].op) edit(erase(code, i));
  else if(code[i].comment) annotationEdit(code.map((r,j)=>i===j?withComment(r,""):r));
  else {
    if (pending) return;
    const next = closeGaps(code, i);
    if (next === code) return;
    edit(next);
  }
  if (code[i].op) hover = -1;
}
function add(op, i = cursor, copy, insert = false) {
  if (i < 0) i = code.findIndex((c) => !hasRow(c));
  if(code[i]?.comment && !code[i].op)insert=true;
  const c = { op, cond: l.conditions[0], n: 2, ...copy };
  const placed = put(code, c, i, -1, insert);
  if (!placed) {
    edit(null);
    return;
  }
  cue("edit");
  const { next, at } = placed;
  const mode = missingOperand(c, next);
  edit(next, mode && !copy ? { kind: mode, i: at } : null, placed.moved);
  visible(at);
}
function undo(redo = false) {
  const src = redo ? future : history,
    dst = redo ? history : future;
  if (!src.length) return;
  dst.push(snapshot());
  const previous = src.pop();
  const unchanged=sameExecution(code,previous.code);
  const verified=currentReport();
  code = previous.code;
  aliases=previous.aliases;
  replaceBreakpoints(previous.breaks);
  if(unchanged) {
    cancelCheck();pause();
    if(verified)report={...verified,code};
    gate.reset();
    render();
  } else {
    report = null;
    heatmap = false;
    data.afterWin = false;
    reset();
  }
  save();
}
function choose(i, kind) {
  const c = code[i];
  if (kind === "cond") {
    const cond=l.conditions[(l.conditions.indexOf(c.cond)+1)%l.conditions.length];
    // Carry a comparison operand only while the equality condition is active.
    bind(i,{cond,...(cond==="EQ"?{}:{table:undefined,indirect:undefined})});
    return;
  }
  if (kind === "n") {
    change(i, { n: [2,3,4].includes(c.n) ? c.n + 1 : 2 });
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
    bind(pending.i, { table });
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
  const n = starCount(i,data.solved[i]);
  return n ? "★".repeat(n) + "☆".repeat(3-n) : "";
}
function scores() {
  if(freeLab){testBrowser();return;}
  const saved = data.solved[l.i];
  const best = saved?.legacy ? undefined : saved;
  const [lines, steps] = targets[l.i];
  const checked = currentReport();
  const book=ensureSolutions(data,l),active = activeSolution(book), prior=data.certificationArchive?.[l.i];
  popup(`<small>Optimization · ${pad(l.number)}</small><h2>${l.name} <strong class="stars">${stars(l.i)}</strong></h2>
 <p>${saved?.legacy ? "Cleared in an earlier version. Replay to earn the updated optimization stars. Your previous program is preserved in the exported save." : "One star for solving the mission. Earn the other two independently, even with different programs."}</p>
 <table><thead><tr><th></th><th>Goal</th><th>Best</th><th>Current</th></tr></thead><tbody>
 <tr><th>Blocks</th><td>≤ ${lines}</td><td>${best?.size ?? "—"}</td><td>${size(code)}</td></tr>
 <tr><th>Steps</th><td>≤ ${steps}</td><td>${best?.steps ?? "—"}</td><td>${checked?.allPass ? checked.steps : active.result?.passed===l.tests.length ? active.result.steps ?? "—" : "—"}</td></tr></tbody></table>
 <p>Steps count all ${l.tests.length} tests. Blank lines cost nothing.</p><button id="manageSolutions" class="restore">Solutions</button> ${book.entries.length>1?'<button id="compareScores" class="restore">'+icon("compare")+' Compare</button>':""} ${checked ? '<button id="reviewScores" class="restore">Test report</button>' : ""}
 ${["shortest", "fastest"]
   .filter((k) => best?.[k])
   .map(
     (k) =>
       '<button class="restore" data-best="' + k + '">Open ' + k + "</button>",
   )
   .join("")}
 ${saved?.legacy&&prior?["shortest","fastest"].filter(k=>prior[k]).map(k=>'<button class="restore" data-prior="'+k+'">Open previous '+k+'</button>').join(""):""}`);
  $("manageSolutions").onclick=solutions;
  if($("compareScores"))$("compareScores").onclick=openComparison;
  if ($("reviewScores")) $("reviewScores").onclick = testBrowser;
  article.querySelectorAll("[data-prior]").forEach(b=>b.onclick=()=>{
    const k=b.dataset.prior, prior=data.certificationArchive[l.i];
    if(createSolution(data,l,{rows:prior[k],name:"Previous "+k,aliases:prior[k+"Aliases"]}))switchEditor();
    else solutions("All solution slots are occupied. Free one to restore this record.");
  });
  article.querySelectorAll("[data-best]").forEach(
    (b) =>
      (b.onclick = () => {
        if (restoreBest(data,l,b.dataset.best)) switchEditor();
        else solutions("All solution slots are occupied. Free one to restore this record.");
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
function cancelCheck() {
  if (!checking) return;
  checking.controller.abort();
  checking = null;
  msg = "";
}
function reviewButton(r) {
  return `<button id="review" class="${r.allPass ? "passReport" : "failReport"}" title="Inspect results">${r.allPass ? "✓ " : ""}${r.passed}/${r.total} ${freeLab?"runs":"tests"}</button>`;
}
async function conclude() {
  if (checking) return;
  pause();
  const owner = {controller:new AbortController(),code,level:l,preferred:l.tests.indexOf(test),done:0};
  checking = owner;
  report = null;
  heatmap = false;
  msg = "";
  update();
  try {
    // Let the progress/cancel controls paint before starting the first batch.
    await new Promise(resolve=>setTimeout(resolve,0));
    const result = await inspectSuite(owner.code,owner.level,{
      signal:owner.controller.signal,
      onProgress(done,total) {
        if (checking !== owner) return;
        owner.done = done;
        const label = $("checkProgress");
        if (label) label.textContent = `${owner.level.free?"Running":"Checking"} ${done} / ${total}…`;
      }
    });
    if (checking !== owner || code !== owner.code || l !== owner.level || !result) return;
    checking = null;
    if (result.fault) {
      fault = result.fault.line;
      msg = '<span class="warn">' + result.fault.message + '</span>';
      update();
      return;
    }
    report = {...result,code};
    const selected = l.tests[reviewCase(report,owner.preferred)];
    if (test !== selected || !s.done && !s.error) traceCase(selected);
    if(freeLab) {
      msg=s.done?completion():"";
      save();
      update();
      return;
    }
    recordResult(data,l,code,report);
    if (!report.allPass) {
      msg = "";
      save();
      update();
      return;
    }
    cue("win");
    const wasComplete = campaignComplete(data.solved);
    const previous = data.solved[l.i];
    const old = previous?.legacy ? undefined : previous;
    const cost = report.steps;
    data.solved[l.i] = {
      shortest: size(code) <= (old?.size ?? Infinity) ? code : old.shortest,
      fastest: cost <= (old?.steps ?? Infinity) ? code : old.fastest,
      shortestAliases: size(code) <= (old?.size ?? Infinity) ? (Object.keys(aliases).length?{...aliases}:undefined) : old.shortestAliases,
      fastestAliases: cost <= (old?.steps ?? Infinity) ? (Object.keys(aliases).length?{...aliases}:undefined) : old.fastestAliases,
      size: Math.min(old?.size ?? Infinity, size(code)),
      steps: Math.min(old?.steps ?? Infinity, cost),
    };
    data.afterWin = true;
    save();
    msg = completion();
    update();
    if(!wasComplete && campaignComplete(data.solved)) showFinale();
  } catch (error) {
    if (checking === owner) checking = null;
    else if (owner.controller.signal.aborted || code !== owner.code || l !== owner.level) return;
    console.error(error);
    msg = '<span class="warn">Could not complete the test suite. Try again.</span>';
    update();
  }
}
function completionRoute(){
  if(l.finale && campaignComplete(data.solved))return {label:"Finale",finale:true};
  const next=nextMission(l);
  if(unlocked(next))return {label:"Next →",level:next};
  const master=wingLevels.at(-1)[0];
  if(!l.finale&&!data.solved[master.i]&&unlocked(master))return {label:"Master lab →",level:master};
  return {label:"Mission map"};
}
function completion() {
  if(freeLab)return '<span class="success">✓ Finished · '+s.steps+' steps</span>';
  const r = currentReport();
  if (!r?.allPass) return "";
  return `<button id="score" class="stars" title="Optimization">${stars(l.i)}</button>${reviewButton(r)}<button id="next">${completionRoute().label}</button>`;
}
function commit(next) {
  if (!next.error && next.steps > s.steps) cue(code[s.pc]?.op);
  s = trace.record(next);
  motion = null;
  display(s, test.input);
  const stopped = gate.check(s,code,breaks);
  if (s.error || (!s.done && (stopped ||
      watchHit(trace.frames[trace.index - 1], s, watched)))) pause();
  if (s.done && !freeLab) conclude();
  else { if(s.done)msg=completion(); update(); }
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
  if (checking) return;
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
  if (checking) return;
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
  if (checking) return;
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
  if (checking) return;
  reset();
  if (!check()) return;
  conclude();
}
function popup(html, atlas = false) {
  cancelComparison();
  cancelCheck();
  pause();
  dialog.classList.remove("reviewDialog","labSetupDialog","solutionsDialog","annotationsDialog","comparisonDialog","exchangeDialog","hintDialog","finaleDialog");
  if (!onTitle) update();
  dialog.classList.toggle("atlas", atlas);
  article.innerHTML = html;
  dialog.showModal();
  dialog.scrollTop = 0;
}
const fmt = n => Number(n).toLocaleString("en");
const escapeText = value => String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
function renderBenchAliases() {
  for(const g of $("benches").querySelectorAll("[data-table]")) {
    const key=g.dataset.table, name=g.querySelector(".benchName"), address=g.querySelector(".benchAddress");
    if(!name||!address)continue;
    const alias=aliases[key];
    name.textContent=alias??key;
    name.setAttribute("font-size",alias?Math.min(42,Math.floor(248/alias.length)):58);
    name.setAttribute("y",29);
    address.textContent=alias?key:"";
    g.setAttribute("aria-label","Table "+key+(alias?" · "+alias:""));
  }
}
function noteDialog(i) {
  if(onTitle||!code[i]||pending)return;
  popup('<small>Line '+pad(i+1)+(code[i].op?' · '+code[i].op:'')+'</small><h2>Comment</h2><form id="lineNoteForm" class="annotationForm"><textarea aria-label="Line comment" maxlength="'+COMMENT_LIMIT+'" rows="3" placeholder="Explain this step…"></textarea><div class="annotationActions"><button type="button" id="clearNote">Clear</button><button type="submit" class="primary">Save</button></div><p class="annotationError" role="status"></p></form>');
  dialog.classList.add("annotationsDialog");
  const input=article.querySelector("textarea");
  input.value=code[i].comment??"";
  input.focus();
  $("clearNote").onclick=()=>{input.value="";input.focus();};
  $("lineNoteForm").onsubmit=e=>{
    e.preventDefault();
    try {
      const next=code.map((r,j)=>i===j?withComment(r,input.value):r);
      dialog.close();annotationEdit(next);visible(i);
    } catch(error){article.querySelector(".annotationError").textContent=error.message;}
  };
}
function annotationSettings() {
  if(onTitle)return;
  const keys=Object.keys(l.ram).filter(k=>/^[A-Z]$/.test(k));
  const names=keys.map(k=>'<label class="aliasField"><b>'+k+'</b><input type="text" data-name="'+k+'" aria-label="Name for '+k+'" maxlength="'+ALIAS_LIMIT+'" placeholder="'+k+'" value="'+escapeText(aliases[k]??"")+'" autocomplete="off" autocapitalize="off" spellcheck="false"></label>').join("");
  const draft=code.map(r=>r.comment??"");
  let selected=hover>=0?hover:cursor>=0?cursor:Math.max(0,code.findIndex(r=>r.op));
  const options=code.map((r,i)=>'<option value="'+i+'">'+pad(i+1)+(r.op?' · '+r.op:' · Empty')+(r.comment?' //':'')+'</option>').join("");
  popup('<h2>Annotations</h2><form id="annotationsForm" class="annotationForm">'+
    (keys.length?'<section><h3>'+ (l.indexed?"Register names":"Table names")+'</h3><div class="aliasFields">'+names+'</div><p class="annotationHelp">Names are visual aliases. Original addresses remain unchanged. Leave blank to use the letter.</p></section>':"")+
    '<section><h3>Line comments</h3><div class="annotationLine"><label for="commentLine">Line</label><select id="commentLine">'+options+'</select><button type="button" id="clearAnnotation">Clear</button></div>'+
    '<textarea id="annotationText" aria-label="Line comment" maxlength="'+COMMENT_LIMIT+'" rows="3" placeholder="Explain this step…"></textarea><p class="annotationHelp">Comments are skipped during execution, including comments on empty lines.</p></section>'+
    '<p class="annotationError" role="status"></p><button class="primary" type="submit">Save</button></form>');
  dialog.classList.add("annotationsDialog");
  const form=$("annotationsForm"), select=$("commentLine"), input=$("annotationText");
  select.value=String(selected);input.value=draft[selected];
  select.onchange=()=>{
    draft[selected]=input.value;
    selected=+select.value;input.value=draft[selected];
  };
  $("clearAnnotation").onclick=()=>{input.value="";input.focus();};
  form.onsubmit=e=>{
    e.preventDefault();
    try {
      draft[selected]=input.value;
      const nextAliases=cleanAliases(Object.fromEntries([...form.querySelectorAll("[data-name]")].map(b=>[b.dataset.name,b.value])),l.ram);
      const next=code.map((r,i)=>withComment(r,draft[i]));
      dialog.close();annotationEdit(next,nextAliases);visible(selected);
    } catch(error){form.querySelector(".annotationError").textContent=error.message;}
  };
}
$("annotate").innerHTML=icon("annotate");
$("annotate").onclick=annotationSettings;
function renderSolutionLabel() {
  if(freeLab || !l) return;
  const book=ensureSolutions(data,l), entry=activeSolution(book);
  const number=book.entries.indexOf(entry)+1;
  const button=$("solutions");
  button.innerHTML=icon("solutions")+'<span class="solutionNumber">'+number+'/'+book.entries.length+'</span><span class="solutionName">'+escapeText(entry.name)+'</span>';
  button.title="Solutions · "+entry.name+" ("+number+" / "+book.entries.length+")";
  button.setAttribute("aria-label",button.title);
}
function switchEditor() {
  dialog.close();
  cancelCheck();
  pause();
  code=solutionGrid(data,l);
  aliases={...(activeSolution(ensureSolutions(data,l)).aliases??{})};
  data.afterWin=false;
  history=[];future=[];hover=-1;
  report=null;heatmap=false;
  breaks.clear();watched.clear();
  $("scroll").scrollTop=0;
  reset(l.tests[0]);
  save();
}
function solutions(message="") {
  if(onTitle || freeLab) return;
  const book=ensureSolutions(data,l), full=book.entries.length>=MAX_SOLUTIONS;
  const cards=book.entries.map(entry=>{
    const active=entry.id===book.active, r=entry.result;
    const passed=r?.passed===l.tests.length;
    const status=r?(passed?"✓ Passed":r.passed+"/"+r.total+" passed"):"Draft";
    const blocks=solutionSize(data,l,entry);
    return '<div class="solutionRow '+(active?"chosen":"")+'">'+
      '<button class="solutionOpen" data-open="'+entry.id+'" aria-pressed="'+active+'"><span class="solutionTitle">'+escapeText(entry.name)+'</span>'+
      '<span class="solutionDetail"><span class="'+(passed?"success":r?"warn":"")+'">'+status+'</span><span>'+blocks+' block'+(blocks===1?'':'s')+'</span>'+
      (r?.steps===undefined?"":"<span>"+fmt(r.steps)+" step"+(r.steps===1?"":"s")+"</span>")+'</span></button>'+
      '<button data-rename="'+entry.id+'" aria-label="Rename '+escapeText(entry.name)+'" title="Rename">'+icon("edit")+'</button>'+
      '<button data-delete="'+entry.id+'" aria-label="Delete '+escapeText(entry.name)+'" title="Delete" '+(book.entries.length===1?"disabled":"")+'>'+icon("trash")+'</button></div>';
  }).join("");
  popup('<small>Mission '+pad(l.number)+'</small><h2>Solutions <span class="solutionCapacity">'+book.entries.length+' / '+MAX_SOLUTIONS+'</span></h2>'+
    '<div class="solutionList">'+cards+'</div><div class="solutionActions">'+
    '<button id="newSolution" '+(full?"disabled":"")+'>'+icon("plus")+' New</button>'+
    '<button id="duplicateSolution" '+(full?"disabled":"")+'>'+icon("duplicate")+' Duplicate current</button>'+
    '<button id="compareSolutions" '+(book.entries.length<2?"disabled":"")+'>'+icon("compare")+' Compare</button><button id="shareSolutions">'+icon("share")+' Share / import</button>'+
    '</div><p class="solutionFoot" role="status">'+escapeText(message||(full?"All slots used. Delete one to create another.":"Mission stars and records are shared. Each program is saved separately."))+'</p>');
  dialog.classList.add("solutionsDialog");
  article.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{
    if(selectSolution(data,l,+b.dataset.open)) switchEditor();
    else dialog.close();
  });
  $("newSolution").onclick=()=>{if(createSolution(data,l))switchEditor();};
  $("duplicateSolution").onclick=()=>{if(duplicateSolution(data,l))switchEditor();};
  $("compareSolutions").onclick=openComparison;
  $("shareSolutions").onclick=exportDialog;
  article.querySelectorAll("[data-rename]").forEach(b=>b.onclick=()=>{
    const entry=book.entries.find(e=>e.id===+b.dataset.rename);
    popup('<h2>Rename solution</h2><form id="solutionRename"><input aria-label="Solution name" required maxlength="'+MAX_NAME+'"><button class="primary">Save</button></form><button id="cancelSolution">Cancel</button>');
    const input=article.querySelector("input");input.value=entry.name;input.select();
    $("cancelSolution").onclick=()=>solutions();
    $("solutionRename").onsubmit=e=>{
      e.preventDefault();
      if(renameSolution(data,l,entry.id,input.value)){renderSolutionLabel();save();solutions();}
    };
  });
  article.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{
    const entry=book.entries.find(e=>e.id===+b.dataset.delete);
    popup('<h2>Delete solution?</h2><p>'+escapeText(entry.name)+' · '+solutionSize(data,l,entry)+' blocks. Mission records and stars will be kept.</p>'+
      '<div class="confirm"><button id="cancelSolution">Cancel</button><button id="eraseSolution">Delete</button></div>');
    $("cancelSolution").onclick=()=>solutions();
    $("eraseSolution").onclick=()=>{
      const active=book.active===entry.id;
      if(!deleteSolution(data,l,entry.id))return;
      if(active)switchEditor();
      else{save();renderSolutionLabel();}
      solutions();
    };
  });
}
$("solutions").onclick=()=>solutions();
function pinBaseline(){
  if(!freeLab||!size(code))return;
  labDraft={...labDraft,baseline:snapshotProgram(code,aliases)};
  save();
  testBrowser();
}
function openComparison(){
  if(onTitle)return;
  let candidates,initial;
  if(freeLab){
    if(!labDraft.baseline)return;
    candidates=[
      {id:"baseline",name:"Baseline",...snapshotProgram(labDraft.baseline.program,labDraft.baseline.aliases)},
      {id:"current",name:"Current",...snapshotProgram(code,aliases)}
    ];
    initial=["baseline","current"];
  }else{
    const book=ensureSolutions(data,l);
    if(book.entries.length<2)return;
    candidates=book.entries.map(entry=>({id:String(entry.id),name:entry.name,...snapshotProgram(solutionRows(data,l,entry),entry.aliases)}));
    const other=book.entries.filter(e=>e.id!==book.active).sort((a,b)=>
      Number(b.result?.passed===l.tests.length)-Number(a.result?.passed===l.tests.length)||(a.result?.steps??Infinity)-(b.result?.steps??Infinity))[0];
    initial=[String(other.id),String(book.active)];
  }
  popup("");
  dialog.classList.add("comparisonDialog");
  disposeComparison=setupComparison(article,{level:l,candidates,initial,selected:l.tests.indexOf(test),
    onBack:freeLab?testBrowser:solutions,onReplaceBaseline:freeLab&&size(code)?pinBaseline:null});
}

const sample = values => {
  if (!values?.length) return "∅";
  return values.slice(0,6).map(v=>escapeText(v ?? "·")).join(" ") +
    (values.length > 6 ? " … (" + values.length + ")" : "");
};
function chooseTest(index) {
  if (!Number.isInteger(index) || !l.tests[index]) return;
  const r = currentReport(), batch = l.tests[index];
  dialog.close();
  reset(batch);
  if(freeLab)save();
  if (r) {
    traceCase(batch);
    msg = s.done ? completion() : "";
    update();
  }
}
function testBrowser() {
  const r = currentReport(), selected = l.tests.indexOf(test), pageSize = 8;
  let filter = r && !r.allPass ? "failed" : "all";
  let page = Math.max(0,Math.floor(reviewOrder(r,filter,l.tests.length).indexOf(selected)/pageSize));
  popup("");
  dialog.classList.add("reviewDialog");
  const button = (key,label) => `<button data-review-filter="${key}" aria-pressed="${filter===key}">${label}</button>`;
  function draw() {
    const order = reviewOrder(r,filter,l.tests.length);
    const pages = Math.max(1,Math.ceil(order.length/pageSize));
    page = Math.max(0,Math.min(pages-1,page));
    const metrics = r ?
      `<div class="reportMetrics"><div><strong class="${r.allPass?"passText":"failText"}">${fmt(r.passed)}/${fmt(r.total)}</strong><small>Passed</small></div>
        <div><strong>${fmt(r.steps)}</strong><small>Steps executed</small></div><div><strong>${size(code)}</strong><small>Blocks</small></div></div>
        ${l.indexed ? `<div class="reportResources">Rack reads <b>${fmt(r.reads)}</b> · Writes <b>${fmt(r.writes)}</b></div>` : ""}
        ${s.hasStack || l.ops.includes("CALL") ? `<div class="reportResources">${s.hasStack ? "Max stack " + r.stack : ""}${s.hasStack && l.ops.includes("CALL") ? " · " : ""}${l.ops.includes("CALL") ? "Max call depth " + r.calls : ""}</div>` : ""}` : "";
    const tabs = `<div class="reportTabs">${button("all","All")}${r?button("failed","Failed ("+(r.total-r.passed)+")")+button("slow","Slowest")+button("hot","Lines"):""}</div>`;
    let body;
    if (filter === "hot" && r) {
      const occupied = code.map((c,i)=>({i,op:c.op,hits:r.hits[i]})).filter(c=>c.op);
      const ranked = [...occupied].sort((a,b)=>b.hits-a.hits||a.i-b.i);
      const max = Math.max(1,...ranked.map(c=>c.hits));
      body = `<div class="reportHeatHeader"><strong>Instruction executions</strong><button id="editorHeat">${heatmap?"Hide":"Show"} heatmap in editor</button></div>
        <div class="lineStats">${ranked.map(c=>`<button data-review-line="${c.i}" style="--hits:${100*c.hits/max}%" title="Go to line ${pad(c.i+1)}"><span>${pad(c.i+1)} · ${c.op}</span><b>${fmt(c.hits)}</b></button>`).join("")}</div>`;
    } else {
      const list = order.slice(page*pageSize,(page+1)*pageSize).map(i=>{
        const batch = l.tests[i], row = r?.rows[i];
        return `<button class="caseChoice" data-test-case="${i}" aria-current="${i===selected}">
          <span class="caseNo">${row ? (row.passed?'<span class="passText">✓</span>':'<span class="failText">×</span>') : ""} ${pad(i+1)}</span>
          <span class="caseContent">${batch.input.length ? `<span><b>IN</b> ${sample(batch.input)}</span>` : ""}
          ${batch.cells ? `<span><b>Rack</b> ${sample(batch.cells)}</span>` : ""}
          ${freeLab ? (batch.observeOut ? (row ? `<span><b>OUT</b> ${sample(row.actual)}</span>` : "") : `<span><b>OUT goal</b> ${sample(batch.expected)}</span>${row?`<span><b>Actual</b> ${sample(row.actual)}</span>`:""}`) : batch.expected.length || !batch.final ? `<span><b>OUT</b> ${sample(batch.expected)}</span>` : ""}
          ${batch.final ? `<span><b>GOAL</b> ${sample(batch.final)}</span>` : ""}
          ${freeLab&&row?`<span><b>Rack now</b> ${sample(row.finalRack)}</span>`:""}
          ${row?.error ? `<em>${escapeText(row.error)}</em>` : ""}</span>
          ${row ? `<span class="caseCost">${fmt(row.steps)} <small>steps</small></span>` : '<span aria-hidden="true">›</span>'}
        </button>`;
      }).join("");
      body = `<form id="testJump" class="testJump"><button id="testFirst" type="button">First</button><label>Test <input id="testNumber" type="number" inputmode="numeric" min="1" max="${l.tests.length}" step="1" value="${selected+1}" required aria-label="Test number"></label><button type="submit">Go</button><button id="testLast" type="button">Last</button></form>
        <div class="caseList">${list || '<div class="noCases">No failed tests.</div>'}</div>
        <div class="reportPages"><button id="reportPrev" aria-label="Previous page" ${page===0?"disabled":""}>‹</button><small>${order.length ? page*pageSize+1 : 0}–${Math.min(order.length,(page+1)*pageSize)} / ${order.length}</small><button id="reportNext" aria-label="Next page" ${page+1>=pages?"disabled":""}>›</button></div>`;
    }
    article.innerHTML = `<div class="reportHeading"><small>${freeLab?"Free lab":pad(l.number)+" · "+escapeText(l.name)}</small><h2>${r?(freeLab?"Experiment report":"Test report"):(freeLab?"Experiment cases":"Test cases")}</h2></div>${metrics}${tabs}${body}${freeLab?'<div class="labReportActions"><button id="setupFromCases" class="restore">Edit cases</button><button id="clearLabCode" title="Clear code (undoable)" '+(size(code)?'':'disabled')+'>Clear code</button>'+(labDraft.baseline?'<button id="compareLab" class="restore">'+icon("compare")+' Compare</button>':'<button id="pinLab" class="restore" '+(size(code)?'':'disabled')+'>'+icon("pin")+' Pin baseline</button>')+'</div>':""}`;
    if($("setupFromCases"))$("setupFromCases").onclick=editLab;
    if($("pinLab"))$("pinLab").onclick=pinBaseline;
    if($("compareLab"))$("compareLab").onclick=openComparison;
    if($("clearLabCode"))$("clearLabCode").onclick=()=>{dialog.close();edit(grid([],l.limit));};
    article.querySelectorAll("[data-review-filter]").forEach(b=>b.onclick=()=>{
      filter=b.dataset.reviewFilter;
      page=0;
      draw();
    });
    if (filter === "hot" && r) {
      $("editorHeat").onclick = () => {
        heatmap = !heatmap;
        dialog.close();
        update();
      };
      article.querySelectorAll("[data-review-line]").forEach(b=>b.onclick=()=>{
        dialog.close();
        cursor=Number(b.dataset.reviewLine);
        render();
        visible(cursor);
      });
    } else {
      $("testJump").onsubmit=e=>{
        e.preventDefault();
        chooseTest($("testNumber").valueAsNumber-1);
      };
      $("testFirst").onclick=()=>chooseTest(0);
      $("testLast").onclick=()=>chooseTest(l.tests.length-1);
      $("reportPrev").onclick=()=>{page--;draw();};
      $("reportNext").onclick=()=>{page++;draw();};
      article.querySelectorAll("[data-test-case]").forEach(b=>b.onclick=()=>chooseTest(Number(b.dataset.testCase)));
    }
  }
  draw();
}
function finalePortrait(){
  const svg=$("finaleMilo"), defs=$("world").querySelector("defs").cloneNode(true),
    portrait=$("pose").cloneNode(true), renamed=new Map();
  for(const element of defs.querySelectorAll("[id]")){
    const original=element.id;const id="finale-"+original;renamed.set(original,id);element.id=id;
  }
  for(const element of [portrait,...portrait.querySelectorAll("*")]){
    // Reuse Milo's original drawing, not the live simulation transforms.
    if(element.id){element.removeAttribute("id");element.removeAttribute("transform");element.removeAttribute("style");}
    for(const attr of [...element.attributes]){
      const value=attr.value.replace(/url\(#([^)]*)\)/g,(m,key)=>renamed.has(key)?"url(#"+renamed.get(key)+")":m);
      if(value!==attr.value)element.setAttribute(attr.name,value);
    }
  }
  svg.append(defs,portrait);
}
function showFinale(){
  if(freeLab||!campaignComplete(data.solved))return;
  const r=careerSummary(data.solved);
  popup(`<div class="ending">
    <div class="endingScene" aria-hidden="true">
      <div class="endingLight"></div>
      <div class="endingMedal"><span>∞</span></div>
      <svg id="finaleMilo" viewBox="-180 -260 330 288" stroke="#492f2d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"></svg>
      <div class="endingSparks">${Array.from({length:8},(_,i)=>'<i style="--spark:'+i+'"></i>').join("")}</div>
    </div>
    <h2>Shift complete!</h2><p class="endingLine">Milo fixed the whole lab. Now for a well-earned piece of cheese.</p>
    <dl class="careerStats"><div><dt>Missions</dt><dd>${r.cleared}/${levels.length}</dd></div>
      <div><dt>Stars</dt><dd class="stars">★ ${r.stars}/${levels.length*3}</dd></div>
      <div><dt>Size targets</dt><dd>${r.compact}/${levels.length}</dd></div>
      <div><dt>Speed targets</dt><dd>${r.fast}/${levels.length}</dd></div></dl>
    ${r.legacy?'<p class="endingLegacy">'+r.legacy+' earlier clearance'+(r.legacy===1?'':'s')+' can be recertified for new stars.</p>':""}
    <div class="endingActions"><button id="endingMap" class="primary">${icon("map")} Mission map</button><button id="endingLab">${icon("edit")} Free lab</button></div>
  </div>`);
  dialog.classList.add("finaleDialog");
  finalePortrait();
  $("endingMap").onclick=()=>{mapFilter="all";map();};
  $("endingLab").onclick=enterLab;
}

function map() {
  if(freeLab){if(canLeaveTemporary())title();return;}
  const overview = campaignOverview(data.solved);
  const tracks = wings
    .map((name,k) => {
      const group = wingLevels[k], first = group[0], theme=roomTheme(name);
      const shown = group.filter(x=>matchesMission(x,data.solved,mapFilter));
      if (!shown.length) return "";
      const missing = missingWings(k,data.solved);
      const locked = !group.some(unlocked), here = l.wing === k;
      const complete = group.filter(x=>data.solved[x.i]).length;
      const final = !!first.finale;
      const wingStars = group.reduce((n,x)=>n+starCount(x.i,data.solved[x.i]),0);
      const dots = shown.map(x => {
        const done = !!data.solved[x.i], revised = data.solved[x.i]?.legacy, active = unlocked(x);
        return `<button data-level="${x.i}" aria-label="${pad(x.number)} ${x.name}" title="${x.name}${revised?" · Revised mission, replay recommended":""}" class="${done?"cleared":active?"ready":""} ${l===x?"here":""}" ${active?"":"disabled"}>
          <span class="address">${pad(x.number)}${done?'<strong class="stars">'+stars(x.i)+"</strong>":""}</span><span class="missionName">${x.name}</span></button>`;
      }).join("");
      return `<section class="wing themedWing ${final?"masterWing":""} ${locked?"locked":""} ${here?"current":""}" data-wing-theme="${theme.id}" style="${styleText(theme)}"><div class="wingName"><span class="wingBadge ${theme.sprite>=0?"apparatus":"emblem"}" aria-hidden="true">${theme.sprite<0?emblem(theme):""}</span><div class="wingLabel"><span>${name}</span>
        <small>${locked?pad(first.number)+" – "+pad(group.at(-1).number):complete+" / "+group.length+" · ★ "+wingStars+"/"+(group.length*3)}</small></div></div>
        <div>${missing.length&&!group.every(x=>data.solved[x.i])?'<div class="gate">'+icon("lock")+(final?"Finish all research wings · "+(wings.length-1-missing.length)+"/"+(wings.length-1):" Finish "+missing.join(" + "))+"</div>":""}
        ${locked?"":'<div class="track '+(mapFilter==="all"?"":"filtered")+(final?" finalTrack":"")+'">'+dots+"</div>"}</div></section>`;
    }).join("");
  const filter = (key,label)=>`<button data-map-filter="${key}" aria-pressed="${mapFilter===key}">${label}</button>`;
  popup(`<div class="mapTitle"><div class="mapTools"><button id="home">${icon("home")} Title</button><button data-sound></button><small></small></div>
    <h2>Mission map <span>${overview.cleared} / ${levels.length} · <strong class="stars">★ ${overview.stars}/${levels.length*3}</strong></span></h2>
    <progress value="${overview.cleared}" max="${levels.length}" aria-label="Completed missions"></progress>
    <div class="mapFilters">${filter("all","All")}${filter("next","Next ("+overview.next+")")}${filter("optimize","Optimize ("+overview.optimize+")")}${campaignComplete(data.solved)?'<button id="career" class="careerButton">Finale · Career</button>':""}</div></div>
    <div class="paths">${tracks || (mapFilter==="next"?"<p>All missions cleared.</p>":"<p>No cleared missions need optimization.</p>")}</div>`,true);
  article.querySelector(".mapTools small").textContent = practice?"Practice":guest?"Guest":data.name;
  $("home").onclick = ()=>{if(guest)location.assign("./");else title();};
  if($("career"))$("career").onclick=showFinale;
  soundButtons();
  if (mapFilter==="all") article.querySelector(".current")?.scrollIntoView({block:"nearest"});
  article.querySelectorAll("[data-level]").forEach(b=>b.onclick=()=>openLevel(+b.dataset.level));
  article.querySelectorAll("[data-map-filter]").forEach(b=>b.onclick=()=>{
    mapFilter=b.dataset.mapFilter;
    map();
  });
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
// Inspect the machine specification for the *current* case. This is a
// reference table, not a prediction of the user's program's live state.
function automatonHint() {
  const cells=test.cells;
  return `<table class="dfaHint" aria-label="Current automaton transition table"><caption>Current machine · start at 0</caption><thead><tr><th>State q</th><th>Bit 0</th><th>Bit 1</th><th>Accept</th></tr></thead><tbody>${[0,1,2].map(q=>`<tr><th>${q}</th><td>${cells[2*q]}</td><td>${cells[2*q+1]}</td><td class="${cells[6+q]?"accept":""}">${cells[6+q]}</td></tr>`).join("")}</tbody></table>`;
}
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
// Only render the selected hint; later guidance is never shown or inserted
// into the accessibility tree until the player explicitly requests it.
function showHints() {
  const hints = hintsFor(l);
  if (!hints.length) return;
  const level=l, game=data;
  let count=revealedHints(game,level);
  if(!count) { count=revealHint(game,level,1); save(); }
  let current=count;
  popup(`<small>Hint · ${pad(level.number)}</small><h2>${escapeText(level.name)}</h2>
    <div id="hintStages" class="hintStages" role="group" aria-label="Hint stages"></div>
    <section class="hintCard" aria-live="polite" aria-atomic="true"><h3 id="hintStage"></h3><p id="hintText"></p></section>
    <div class="hintActions"><button id="hintNext" class="primary">Reveal next hint</button></div>
    ${level.tree||level.dfaTable?'<div class="hintReference"><small>Case reference</small>'+(level.tree?treeHint():automatonHint())+'</div>':""}`);
  dialog.classList.add("hintDialog");
  const stages=$("hintStages"), next=$("hintNext");
  // Keep the controls stable as a hint changes, to preserve keyboard focus.
  for(let i=1;i<=hintCount;i++) {
    const b=document.createElement("button");
    b.type="button";
    b.textContent=i+" · "+hintTitles[i-1];
    b.onclick=()=>{if(i<=count){current=i;render();}};
    stages.append(b);
  }
  function render() {
    $("hintStage").textContent=hintTitles[current-1];
    $("hintText").textContent=hints[current-1];
    Array.from(stages.children).forEach((b,i)=>{
      b.disabled=i+1>count;
      b.setAttribute("aria-pressed",String(i+1===current));
      b.classList.toggle("revealed",i+1<=count);
    });
    next.textContent=current===hintCount?"Back to code":current<count?"Next hint":"Reveal "+hintTitles[current].toLowerCase();
  }
  next.onclick=()=>{
    if(current===hintCount){dialog.close();return;}
    if(current===count){
      const unlocked=revealHint(game,level,count+1);
      if(unlocked===count)return;
      count=unlocked;save();
    }
    current++;render();
  };
  render();
}
$("hint").onclick = () => freeLab?editLab():showHints();
$("guide").onclick = () =>
  popup(
    (freeLab
      ? "<small>Field guide</small><h2>Free lab</h2><p>Set up one or more independent cases using the pencil. Each run starts with your original IN, registers and rack. Unchecked output and rack goals are observed rather than judged. You may finish with unused inputs or samples on the data stack; every CALL must still return.</p><p><b>LOAD A</b> reads a register; <b>LOAD [A]</b> reads a rack cell. N is read-only and contains the rack length. The data and return stacks can be inspected with the stack button.</p><p><b>Run</b> animates the selected case; the lightning bolt runs all cases and opens an inspectable report from the result button. No stars or campaign progress are awarded. Pin a baseline from the experiment report, edit your program, then compare both on the same cases.</p>"
      : l.symbolic
      ? "<small>Field guide</small><h2>"+wings[l.wing]+"</h2><p>A word is a sequence of individual samples, including the empty word ∅. Process it one symbol at a time. Case-sensitive equality never converts numbers into letters.</p>"+(l.automaton?"<p>An automaton is a finite collection of states. Each symbol chooses the next state; at the end, accepting states send 1 and rejecting states send 0 (unless the mission requests another result). A state can be a position in the program, not necessarily a number in memory.</p>":"")+(l.indexed?"<p>The rack is a read-only sequence. A bracketed operand refers to the cell at the register’s index. N is its length.</p>":"")
      : l.linked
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
        ? "<p><b>Stack</b> · The rightmost sample comes off first. " + (freeLab?"You may leave samples on the stack. ":"Leave the stack empty when you finish. ") +
          (l.conditions.includes("EMPTY")
            ? "IF EMPTY checks the stack even with empty paws. "
            : "") +
          "The stack holds 64 samples.</p>"
        : "") +
      (l.conditions.includes("EQ") ? "<p><b>IF EQ</b> compares the held sample with the selected table or rack cell, without changing either. Letters and numbers are distinct. A bracketed comparison costs one rack read." : "") +
      (l.conditions.includes("END") ? "<p><b>IF END</b> jumps when IN is exhausted, even with empty paws. It does not consume a sample. Unlike TAKE on empty IN, it lets the program finish its calculation first.</p>" : "") +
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
        ? "<p>Use ‹ and › to change tests. Tap the test number to browse cases or jump to one. The lightning bolt checks all tests; tap the result count to inspect failures, slow cases and line executions. Edits keep the current test.</p>"
        : "") +
      "<p>× clears a block or closes a blank line. Use the arrows beside Undo to close all gaps. Delete and Backspace act on the row under the pointer.</p>" +
      "<p>Tap an occupied line number to pause before it. Tap again to remove the breakpoint.</p>" +
      l.ops
        .map((op) => "<p><b>" + op + "</b> · " + help[op] + "</p>")
        .join("") +
      "<p>⚡ Test instantly · Space to run or pause · F10 to step.</p>",
  );
dialog.addEventListener("close",()=>{if(!dialog.open)cancelComparison();});
$("close").onclick = () => {cancelComparison();dialog.close();};
dialog.onclick = (e) => {
  if (e.target === dialog) {cancelComparison();dialog.close();}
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
  restoreSuspendedLab();
  if(freeLab&&new URLSearchParams(location.search).has("lab")){
    const url=new URL(location.href);url.searchParams.delete("lab");
    try{window.history.replaceState(null,"",url);}catch{}
  }
  freeLab=false;
  cancelCheck();
  musicScene("title");
  pause();
  dialog.close();
  onTitle = true;
  $("game").hidden = true;
  $("title").hidden = false;
  $("hero").append($("stage"));
  applyRoomTheme("title");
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
  $("freeLab").innerHTML = icon("edit") + "Free lab";
  $("importProgram").innerHTML = icon("file") + "Import program";
  if (!labSaved && labDraft) notice("Free lab was not saved. Reopen it to back up your draft.");
  else if (!storage) notice("Not saved on this device. Export your game before leaving.");
  else if (book.damaged.some(Boolean)) notice("A saved game needs recovery. Open Saved games.");
}
function enter(slot, create = false) {
  if (slot < 0 || slot >= book.slots.length || book.damaged[slot]) return;
  if (create && !book.slots[slot]) book.slots[slot] = fresh(slot);
  freeLab=false;
  data = book.slots[slot];
  if (!data) return;
  book.last = slot;
  mapFilter = "all";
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
            if (file.size > 8000000) throw new Error();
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
$("freeLab").onclick=enterLab;
$("exchange").innerHTML=icon("share");
$("exchange").onclick=exportDialog;
$("importProgram").onclick=importDialog;
function exchangePopup(){
  popup("");
  dialog.classList.add("exchangeDialog");
}
function exportDialog(){
  if(onTitle){importDialog();return;}
  exchangePopup();
  try{
    let candidates;
    if(freeLab){
      const config=labDraft.config;
      candidates=[encodeProgram({level:l,program:code,aliases,name:"Experiment",config})];
      if(labDraft.baseline)candidates.push(encodeProgram({level:l,program:labDraft.baseline.program,aliases:labDraft.baseline.aliases,name:"Baseline",config}));
    }else{
      const solutions=ensureSolutions(data,l);
      const entries=[activeSolution(solutions),...solutions.entries.filter(e=>e.id!==solutions.active)];
      candidates=entries.map(e=>encodeProgram({level:l,program:solutionRows(data,l,e),aliases:e.aliases,name:e.name}));
    }
    setupExport(article,candidates,{base:location.href,download,onImport:importDialog});
  }catch(e){
    article.innerHTML='<h2>Share program</h2><p role="status"></p><button id="exchangeImportOnly">Import program</button>';
    article.querySelector("p").textContent=e.message;
    $("exchangeImportOnly").onclick=importDialog;
  }
}
function importDialog(){
  exchangePopup();
  setupImport(article,{onPreview:previewImport,onExport:onTitle?null:exportDialog});
}
function importDestinations(decoded){
  if(decoded.config)return [];
  if(!onTitle&&!freeLab){
    return [{id:"current",label:guest?"Temporary campaign":data.name,reason:importCapacity(data,decoded.level)}];
  }
  if(guest)return [{id:"current",label:"Temporary campaign",reason:importCapacity(fresh(0),decoded.level)}];
  return book.slots.flatMap((game,i)=>{
    if(book.damaged[i])return [];
    if(!game)return [{id:i,label:"New game · Slot "+(i+1),reason:importCapacity(fresh(i),decoded.level)}];
    return [{id:i,label:game.name,reason:importCapacity(game,decoded.level)}];
  }).sort((a,b)=>Number(!!a.reason)-Number(!!b.reason)||Number(String(b.id)===String(book.last))-Number(String(a.id)===String(book.last)));
}
function importMission(decoded,id){
  if(!canLeaveTemporary())return;
  const current=id==="current";
  const slot=current?book.slots.indexOf(data):Number(id);
  const original=current?(data?.solved?data:fresh(0)):book.slots[slot];
  const next=JSON.parse(JSON.stringify(original??fresh(slot)));
  addImportedSolution(next,decoded);
  if(current&&guest){
    restoreSuspendedLab();data=next;freeLab=false;playLevel(decoded.level.i);return;
  }
  if(!Number.isInteger(slot)||slot<0||slot>=book.slots.length||book.damaged[slot])throw Error("Choose a valid saved game.");
  const old=book.slots[slot], oldLast=book.last;
  book.slots[slot]=next;book.last=slot;
  if(!book.persist()){
    book.slots[slot]=old;book.last=oldLast;
    throw Error("Storage is unavailable or changed in another tab. The program was not imported.");
  }
  restoreSuspendedLab();freeLab=false;data=next;storage=true;mapFilter="all";
  playLevel(decoded.level.i);
}
function canLeaveTemporary(){
  return !temporaryLab||!tempDirty||confirm("Leave the temporary lab? Export changes first if you want to keep them.");
}
function restoreSuspendedLab(){
  if(!temporaryLab)return;
  ({draft:labDraft,saved:labSaved}=suspendedLab);
  temporaryLab=false;suspendedLab=null;tempDirty=false;
}
function openTemporaryExperiment(decoded){
  if(!canLeaveTemporary())return;
  restoreSuspendedLab();
  suspendedLab={draft:labDraft,saved:labSaved};
  temporaryLab=true;tempDirty=false;labSaved=true;
  labDraft=importedExperiment(decoded);
  labView();
}
function prepareLabImport(decoded){
  // The saved experiment remains unchanged until an explicit replacement.
  const prior=temporaryLab?suspendedLab.draft:labDraft;
  const saved=temporaryLab?suspendedLab.saved:labSaved;
  const old=prior&&!saved?prior:labStore.load();
  const raw=labStore.damaged;
  exchangePopup();
  article.innerHTML='<h2>Replace saved free lab?</h2><p>The imported code and cases replace the current saved experiment, including its comparison baseline. Use a temporary lab to keep both.</p><div class="exchangeActions"><button id="backupBeforeImport">'+icon("install")+' Back up current lab</button><button id="confirmLabImport" class="primary">Replace saved lab</button></div><div class="exchangeActions"><button id="cancelLabImport">Back</button></div><p class="exchangeStatus" role="status"></p>';
  $("backupBeforeImport").onclick=()=>download(raw!==null?"Loopshift-unreadable-lab.json":"Loopshift-free-lab.json",raw??JSON.stringify(old));
  $("cancelLabImport").onclick=()=>previewImport(decoded);
  $("confirmLabImport").onclick=()=>{
    if(!canLeaveTemporary())return;
    const next=importedExperiment(decoded);
    if(!labStore.persist(next)){
      article.querySelector(".exchangeStatus").textContent="Storage is unavailable, damaged or changed in another tab. The saved lab was not replaced.";
      return;
    }
    restoreSuspendedLab();labDraft=next;labSaved=true;labView();
  };
}
function previewImport(decoded){
  exchangePopup();
  setupPreview(article,decoded,{destinations:importDestinations(decoded),onMission:id=>importMission(decoded,id),
    onTemporary:()=>openTemporaryExperiment(decoded),onSaveLab:()=>prepareLabImport(decoded),onBack:importDialog});
}
function openSharedHash(){
  if(!location.hash.startsWith("#program="))return;
  const hash=location.hash;
  try{window.history.replaceState(null,"",location.pathname+location.search);}catch{}
  try{previewImport(parseProgram(hash));}
  catch(e){importDialog();article.querySelector(".exchangeStatus").textContent=e.message;}
}
window.addEventListener("hashchange",openSharedHash);
updateGuard(() => {
  if(!canLeaveTemporary())return false;
  if(!labSaved&&labDraft) {
    if(freeLab)update();
    else notice("Back up the unsaved free lab before updating.");
    if(!confirm("The free lab is not saved. Reload and discard unsaved changes?"))return false;
  }
  if (guest) return onTitle || confirm("Reloading will discard this temporary game. Continue?");
  if (!book.isDirty() || book.persist()) return true;
  if (!onTitle) { storage = false; update(); }
  else notice("Export your game before reloading. Storage could not be updated.");
  return false;
});
if(params.has("lab")){
  enterLab();
} else if (guest) {
  data = practice && book.slots[book.last] || fresh(0);
  const entry = missionOrder[Number(params.get("practice")) - 1]?.i;
  playLevel(unlocked(levels[entry]) ? entry : resume(data));
  if (practice && !unlocked(levels[entry])) map();
} else {
  storage = book.persist();
  title();
}
openSharedHash();

function rowAt(e) {
  const r = e.target.closest(".row");
  return r ? Number(r.dataset.i) : -1;
}
$("lines").onpointermove = (e) => (hover = rowAt(e));
$("lines").onpointerleave = () => (hover = -1);
function lineClick(e) {
  const i = rowAt(e);
  if (i < 0 || !code[i]) return;
  if (!pending && e.target.closest(".noteAdd,.rowComment")) { noteDialog(i);return; }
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
    pending &&
    pending.i === i &&
    (arg === "n" || arg === "cond" || arg === "table" || arg === "target")
  ) {
    const prior=pending;
    choose(i, arg);
    if(arg==="n"){pending=prior;render();}
    return;
  }
  if (pending?.kind === "target") {
    if (code[pending.i].op === "REPEAT" && i >= pending.i) {
      $("status").textContent = "Choose an earlier line.";
      return;
    }
    bind(pending.i, { target: code[i].id });
    return;
  }
  if (!code[i].op) {
    const same = cursor === i;
    if (pending || playing || s.steps || s.error) reset();
    cursor = same ? -1 : i;
    render();
    if(cursor>=0)visible(cursor);
    return;
  }
  const kind = arg;
  if (kind) choose(i, kind);
  else if (usesOperand(code[i])) choose(i, "table");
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
  // Annotated rows can be taller than instructions. Resolve the real row,
  // rather than dividing by a fixed line height.
  let lo=0,hi=rows.length-1;
  while(lo<hi) {
    const mid=(lo+hi)>>1;
    if(y>=rows[mid].getBoundingClientRect().bottom)lo=mid+1;else hi=mid;
  }
  const i=lo,rect=rows[i].getBoundingClientRect();
  if (!hasRow(code[i])) return { row: rows[i], mark: "drop", at: i, insert: false };
  const after = y >= rect.top + rect.height / 2;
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
  const source = e.target.closest(".block,.commentOnly");
  if (
    !source ||
    e.button !== 0 ||
    drag ||
    (pending && rowAt(e) >= 0)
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
    if(sameExecution(code,placed.next))annotationEdit(placed.next);
    else edit(placed.next, null, placed.moved);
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
    if (e.target.closest("#memoryView button, #seek, #annotate, #exchange, .noteAdd, .rowComment, #solutions")) return;
    e.preventDefault();
    if (!e.repeat) play();
  } else if (k === "f10") {
    e.preventDefault();
    if (e.shiftKey && !$("over").hidden && !$("over").disabled) stepOver();
    else advance();
  } else if (ctrl && k === "z") {
    e.preventDefault();
    undo(e.shiftKey);
  } else if (e.altKey && k === "n" && code[hover>=0?hover:cursor]) {
    e.preventDefault();noteDialog(hover>=0?hover:cursor);
  } else if (ctrl && k === "d" && code[hover]?.op) {
    e.preventDefault();
    add(code[hover].op, hover + 1, code[hover], true);
  } else if (k === "delete" || k === "backspace") {
    e.preventDefault();
    if (!e.repeat) remove(hover >= 0 ? hover : cursor);
  }
});
