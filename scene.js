const el = (id) => document.getElementById(id);
const labels = { in: "IN", out: "OUT" };
const positions = { home: [721, 655], in: [350, 625], out: [1098, 625] };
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
function bench(x, key, v) {
  positions[key] = [x, 638];
  return `<g transform="translate(${x} 856)" data-table="${key}" role="button" aria-label="Table ${key}">
 <ellipse rx="101" ry="37" cy="27" fill="#7b4d27" opacity=".28"/>
 <rect x="-89" y="-58" width="178" height="98" rx="24" fill="#365450" stroke="#253837" stroke-width="6"/>
 <rect x="-99" y="-95" width="198" height="74" rx="32" fill="#e1a15b" stroke="#624633" stroke-width="6"/>
 <rect class="surface" x="-99" y="-105" width="198" height="67" rx="30" fill="#ffe5ab" stroke="#705038" stroke-width="5"/>
 <text y="29" text-anchor="middle" fill="#fff4cc" font-size="58">${key}</text>${chip(v, 0, -118)}</g>`;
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
export function display(s, input, reset = false) {
  if (reset) facing = 1;
  else if (s.place === "in") facing = -1;
  else if (s.place === "out") facing = 1;
  current = s.place;
  const entries = Object.entries(s.ram);
  if (ram !== s.ram) {
    ram = s.ram;
    el("benches").innerHTML = entries
      .map(([key, v], i) =>
        bench(724 + 235 * (i - (entries.length - 1) / 2), key, v),
      )
      .join("");
  }
  doors(s, input);
  el("held").innerHTML = chip(s.hand, 0, 0);
  place(...positions[current]);
}
export function travel(s, next, op) {
  const [x, y] = positions[current],
    [tx, ty] = positions[next.place];
  const distance = Math.hypot(tx - x, ty - y);
  if (tx !== x) facing = Math.sign(tx - x);
  const walk = distance * 1.25,
    action = ["JUMP", "REPEAT", "IF"].includes(op) ? 260 : 410;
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
