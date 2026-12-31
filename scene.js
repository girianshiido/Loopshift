import { rackGeometry } from "./rack.js?v=1.12.0";
const el = (id) => document.getElementById(id);
const labels = { in: "IN", out: "OUT" };
const positions = { home: [721, 655], in: [350, 625], out: [1098, 625] };
let storageScale = {};
let current = "home",
  facing = 1,
  ram = {};
function chip(val, x, y) {
  if (val == null) return "";
  const size = Math.min(64, 131 / String(val).length);
  return `<g transform="translate(${x} ${y})"><rect x="-53" y="-48" width="106" height="103" rx="20" fill="#be7431" stroke="#573724" stroke-width="5"/><rect x="-53" y="-52" width="106" height="94" rx="18" fill="url(#gold)" stroke="#754927" stroke-width="4"/><text fill="#472d23" text-anchor="middle" y="${size * 0.3}" font-size="${size}">${val}</text></g>`;
}
el("doors").innerHTML = Object.keys(labels)
  .map((id, i) => {
    const color = i ? "#ffa666" : "#75e0bd";
    return `<g transform="translate(${i ? 1254 : 187} 443) skewY(${i ? 20 : -20})"><g id="${id}Shutter" stroke="#243738" stroke-width="3">${[0, 1, 2, 3, 4].map((n) => `<rect x="-71" y="${-61 + n * 24}" width="142" height="25" rx="3" fill="url(#metal)"/>`).join("")}<path stroke="${color}" stroke-width="7" d="M-65 54H65"/></g>
 <rect x="-74" y="-132" width="148" height="65" rx="16" stroke="${color}" stroke-width="5" fill="#102532"/><text y="-81" text-anchor="middle" fill="${color}" font-size="54">${labels[id]}</text></g><g id="${id}Chip"></g>`;
  })
  .join("");
el("bubbles").innerHTML = [632, 702, 744, 798]
  .map((x, i) =>
    [0, 1, 2]
      .map(
        (n) =>
          `<circle cx="${x + 5 * n - 6}" cy="${i === 1 ? 288 : 322}" r="${3 + n}" style="animation-delay:-${0.6 * n + 0.37 * i}s"/>`,
      )
      .join(""),
  )
  .join("");
// A spring-loaded dispenser keeps the top sample at paw height.
function dispenser(x, values) {
  positions.stack = [x, 638];
  const layers = Math.min(4, values.length);
  return `<g transform="translate(${x} 856)" data-table="stack" class="dispenser" aria-label="Sample stack">
    <ellipse rx="101" ry="37" cy="27" fill="#7b4d27" opacity=".28"/>
    <rect class="stationBase" x="-89" y="-89" width="178" height="130" rx="26" fill="#22656e" stroke="#243842" stroke-width="6"/>
    <rect x="-99" y="-100" width="198" height="68" rx="26" fill="#76d9d9" stroke="#27494f" stroke-width="6"/>
    <rect x="-77" y="-89" width="154" height="45" rx="19" fill="#193540"/>
    ${Array.from({ length: layers }, (_, i) => `<rect x="-52" y="${-61 - i * 9}" width="104" height="11" rx="4" fill="#ffd478" stroke="#89502e" stroke-width="3"/>`).join("")}
    <path d="M-65 -43v-78 M65 -43v-78" stroke="#25444a" stroke-width="15" stroke-linecap="round"/>
    <path d="M-65 -43v-78 M65 -43v-78" stroke="#a3eee3" stroke-width="7" stroke-linecap="round"/>
    <path d="M-63 -10h42m-42 14h42m-42 14h42" stroke="#a3eee3" stroke-width="8" stroke-linecap="round"/>
    <text x="30" y="23" text-anchor="middle" fill="#fff4cc" font-size="54">${values.length}</text>
    <g class="sample">${chip(values.at(-1), 0, -118)}</g></g>`;
}
function bench(x, key, v) {
  positions[key] = [x, 638];
  return `<g transform="translate(${x} 856)" data-table="${key}" role="button" aria-label="Table ${key}">
 <ellipse rx="101" ry="37" cy="27" fill="#7b4d27" opacity=".28"/>
 <rect class="stationBase" x="-89" y="-58" width="178" height="98" rx="24" fill="#365450" stroke="#253837" stroke-width="6"/>
 <rect x="-99" y="-95" width="198" height="74" rx="32" fill="#e1a15b" stroke="#624633" stroke-width="6"/>
 <rect class="surface" x="-99" y="-105" width="198" height="67" rx="30" fill="#ffe5ab" stroke="#705038" stroke-width="5"/>
 <text class="benchAddress" y="-8" text-anchor="middle" fill="#b9e6d9" font-size="24"></text><text class="benchName" y="29" text-anchor="middle" fill="#fff4cc" font-size="58">${key}</text><g class="sample">${chip(v, 0, -118)}</g></g>`;
}
// A contiguous bank of numbered cells. Keep the transfer point 100 units
// below Milo so the same physical gesture works on either kind of storage.
function rack(ram) {
  return rackGeometry(ram.N).map(({i,x,y,pitch,w,scale,label}) => {
    positions["@" + i] = [x,y - 205];
    storageScale["@" + i] = scale;
    return `<g transform="translate(${x} ${y})" class="cell" data-watch="${i}" data-table="@${i}" role="button" tabindex="0" aria-pressed="false" aria-label="Cell ${i}">
      <ellipse cy="18" rx="${pitch * 0.55}" ry="25" fill="#613013" opacity=".23"/>
      <rect class="stationBase" x="${-w / 2}" y="-66" width="${w}" height="99" rx="14" fill="#244945" stroke="#1b3437" stroke-width="5"/>
      <rect class="surface" x="${-w / 2}" y="-84" width="${w}" height="49" rx="12" fill="#d2a460" stroke="#705038" stroke-width="5"/>
      <ellipse cy="-58" rx="${w * 0.39}" ry="12" fill="#765331"/>
      <text class="index" y="16" text-anchor="middle" fill="#beffe7" font-size="${label}">${i}</text>
      <circle class="pin" cx="${w / 2 - Math.min(12,w*.15)}" cy="14" r="${Math.min(13,w*.15)}" fill="#ff8177" stroke="#442735" stroke-width="4"/>
      <g class="sample" transform="translate(0 -105) scale(${scale})">${chip(ram["@" + i], 0, 0)}</g></g>`;
  }).join("");
}
function doors(state, input) {
  const v = input[state.read];
  const shutter = el("inShutter");
  shutter.style.transform = v == null ? "" : "scaleY(0)";
  if (
    v != null &&
    state.place === "in" &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    shutter.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(0)" }], {
      duration: 165,
    });
  }
  el("inChip").innerHTML = chip(v, 198, 455);
  el("outShutter").style.transform = "";
  el("outChip").innerHTML = "";
}
function place(x, y, phase = 0) {
  const bob = Math.abs(Math.sin(phase)) * 12;
  el("milo").setAttribute("transform", "translate(" + x + " " + y + ")");
  el("pose").setAttribute("transform", "scale(" + facing + " 1)");
  el("body").setAttribute("transform", "translate(0 " + -bob + ")");
  el("foot1").setAttribute(
    "transform",
    "translate(" +
      Math.sin(phase) * 17 +
      " " +
      Math.min(0, Math.cos(phase) * -13 + (phase ? 0 : 13)) +
      ")",
  );
  el("foot2").setAttribute(
    "transform",
    "translate(" +
      -Math.sin(phase) * 17 +
      " " +
      Math.min(0, Math.cos(phase) * 13) +
      ")",
  );
  el("held").setAttribute(
    "transform",
    "translate(" + facing * 74 + " " + (-66 - bob) + ") scale(.92)",
  );
}
const ease = (t) => t * t * (3 - 2 * t);
const phase = (t, a, b) => ease(Math.max(0, Math.min(1, (t - a) / (b - a))));
const transform = (node, value) => node.setAttribute("transform", value);
function clearHands() {
  el("transfer").replaceChildren();
  el("arm").style.visibility = "";
  el("held").style.opacity = "";
  el("reach").removeAttribute("transform");
  for (const node of el("benches").querySelectorAll(".sample"))
    node.style.opacity = "";
}

// The sample on a bench is 100 scene units below Milo's feet.
// Every pose is derived from the simulation clock so pausing freezes the gesture.
function interact(s, next, op) {
  const table = next.place,
    incoming = op === "POP" ? s.stack.at(-1) : s.ram[table];
  const swap = op === "SWAP",
    deposit = swap || op === "STORE" || op === "PUSH";
  const counter = op === "INC" || op === "DEC";
  const pickup = swap || op === "LOAD" || counter || op === "POP";
  const sample = el("benches").querySelector(
    '[data-table="' + table + '"] .sample',
  );
  const layer = el("transfer"), scale = storageScale[table] ?? 1;
  layer.innerHTML = `
 <ellipse id="pulse" cx="0" cy="142" rx="72" ry="19" fill="none" stroke="#fff9af" stroke-width="8"/>
 <g id="armMotion" fill="none" stroke-linecap="round">
 <path stroke="#51352a" stroke-width="33"/><path stroke="url(#coat)" stroke-width="24"/>
 </g>
 <g id="changed" transform="translate(0 100) scale(${scale})">${counter ? chip(next.ram[table], 0, 0) : ""}</g>
 <g id="placing">${deposit ? chip(s.hand, 0, 0) : ""}</g>
 <g id="lifting">${chip(counter ? next.hand : deposit && !swap ? null : incoming, 0, 0)}</g>
 <ellipse id="paw" rx="15" ry="13" fill="#ffb897" stroke="#573724" stroke-width="4"/>`;
  const arm = el("armMotion").children;
  return (u) => {
    const down = phase(u, 0.06, 0.55),
      up = phase(u, 0.56, 0.98),
      bend = down - up;
    const touch = phase(u, 0.4, 0.59),
      flash = Math.sin(Math.PI * phase(u, 0.43, 0.86));
    const f = facing,
      handX = 74 * f;
    el("arm").style.visibility = "hidden";
    transform(
      el("reach"),
      `translate(${-6 * bend} ${30 * bend}) rotate(${12 * bend} 0 -45)`,
    );
    const px = f * (-6 - 22 * bend),
      py = -63 + 108 * bend;
    const line = `M${f * (-42 + 2 * bend)} ${-69 + 21 * bend} Q${-55 * f} ${-24 + 50 * bend} ${px} ${py}`;
    for (const path of arm) path.setAttribute("d", line);
    transform(el("paw"), `translate(${px} ${py})`);
    el("pulse").style.opacity = flash;
    el("pulse").setAttribute("rx", (54 + 32 * touch) * scale);
    if (op === "POP") sample.style.opacity = 1 - phase(u, 0.42, 0.55);
    if (deposit || counter) sample.style.opacity = swap ? 0 : 1 - touch;
    if (counter) el("changed").style.opacity = touch;
    // STORE leaves a copy in Milo's paws. SWAP takes two separate arcs.
    if (deposit) {
      const t = phase(u, 0.08, 0.61);
      const bounce = 7 * Math.sin(Math.PI * phase(u, 0.61, 0.8));
      transform(
        el("placing"),
        `translate(${handX * (1 - t) + f * 44 * Math.sin(Math.PI * t)} ${-66 + 166 * t - 24 * Math.sin(Math.PI * t) - bounce}) rotate(${f * 12 * Math.sin(Math.PI * t)}) scale(${0.92 + (scale - 0.92) * t})`,
      );
    }
    if (!deposit || swap) {
      const t = phase(u, swap ? 0.16 : 0.48, 0.96);
      const arc = Math.sin(t * Math.PI);
      const x = handX * t - (swap ? 92 : 28) * f * arc;
      transform(
        el("lifting"),
        `translate(${x} ${100 - 166 * t - 31 * arc}) scale(${scale + (0.92 - scale) * t})`,
      );
      el("lifting").style.opacity = swap
        ? 1
        : phase(u, 0.42, 0.55) * (pickup ? 1 : 1 - phase(u, 0.78, 0.96));
    }
    const held = el("held");
    if (swap || op === "PUSH") held.style.opacity = 0;
    else if (pickup) held.style.opacity = 1 - phase(u, 0.05, 0.35);
    else if (!deposit && u > 0.82) {
      held.innerHTML = chip(next.hand, 0, 0);
      transform(
        held,
        `translate(${handX} -66) scale(${0.92 + 0.12 * Math.sin(Math.PI * phase(u, 0.82, 1))})`,
      );
    }
  };
}

export function display(s, input, reset = false) {
  clearHands();
  if (reset) facing = 1;
  else if (s.place === "in") facing = -1;
  else if (s.place === "out") facing = 1;
  current = s.place;
  const entries = Object.entries(s.ram);
  if (s.hasStack) entries.unshift(["stack", s.stack]);
  if (ram !== s.ram) {
    ram = s.ram;
    storageScale = {};
    positions.home = [721,s.ram.N > 8 ? 566 : 655];
    if (Number.isInteger(s.ram.N) && s.hasStack) positions.stack = positions.home;
    el("benches").innerHTML = Number.isInteger(s.ram.N)
      ? rack(s.ram)
      : entries
          .map(([key, v], i) =>
            key === "stack"
              ? dispenser(724 - (235 * (entries.length - 1)) / 2, v)
              : bench(724 + 235 * (i - (entries.length - 1) / 2), key, v),
          )
          .join("");
  }
  doors(s, input);
  el("held").innerHTML = chip(s.hand, 0, 0);
  place(...positions[current]);
}
export function travel(s, next, line) {
  const { op } = line;
  const [x, y] = positions[current],
    [tx, ty] = positions[next.place];
  const distance = Math.hypot(tx - x, ty - y);
  if (tx !== x) facing = Math.sign(tx - x);
  const atTable =
    (!Number.isInteger(s.ram.N) || line.indirect) &&
    (Object.hasOwn(s.ram, next.place) || next.place === "stack") &&
    !["IF", "JUMP", "REPEAT", "CALL", "RET"].includes(op) &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let gesture;
  const walk = distance * 1.25,
    action = atTable
      ? op === "SWAP"
        ? 810
        : 680
      : ["JUMP", "REPEAT", "IF", "CALL", "RET"].includes(op)
        ? 260
        : Number.isInteger(s.ram.N) && !["TAKE", "SEND"].includes(op)
          ? 290
          : 410;
  return {
    duration: walk + action,
    draw(ms) {
      const t = walk ? Math.min(ms / walk, 1) : 1,
        u = Math.max(0, (ms - walk) / action);
      place(
        x + (tx - x) * t,
        y + (ty - y) * t + 14 * Math.sin(t * Math.PI),
        t === 1 ? 0 : ms / 48,
      );
      if (atTable && u > 0) {
        gesture ??= interact(s, next, op);
        gesture(u);
      }
      if (op === "SEND" && s.hand != null) {
        el("outShutter").style.transform =
          "scaleY(" + Math.max(0, 1 - ms / 220) + ")";
        if (u > 0) {
          el("held").innerHTML = "";
          el("outChip").innerHTML = chip(
            s.hand,
            tx + 74 + u * 90,
            ty - 66 - u * 112 - 45 * Math.sin(Math.PI * u),
          );
          el("outChip").style.opacity = Math.min(1, (1 - u) * 5);
        }
      }
      if (op === "TAKE" && next.read > s.read && u > 0) {
        el("held").innerHTML = "";
        el("inChip").innerHTML = chip(
          next.hand,
          198 + u * 78,
          455 + u * 104 - 48 * Math.sin(Math.PI * u),
        );
        el("inShutter").style.transform =
          "scaleY(" + Math.sin(u * Math.PI) + ")";
      }
    },
  };
}
