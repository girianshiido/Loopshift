// Retain the original graph even while the player rewrites the rack.
export function cyclesOf(p) {
  const seen = new Set(),
    groups = [];
  for (let i = 0; i < p.length; i++) {
    if (seen.has(i)) continue;
    const ring = [];
    for (let j = i; !seen.has(j); j = p[j]) {
      ring.push(j);
      seen.add(j);
    }
    groups.push(ring);
  }
  return groups.sort((a, b) => b.length - a.length);
}

const inks = [
  "#72eaca",
  "#bca4fc",
  "#83caff",
  "#ff9bb3",
  "#9fde92",
  "#f3ab7b",
  "#8ee1ff",
  "#f6d984",
];
export function cycleDiagram(p, active, state) {
  const groups = cyclesOf(p);
  const columns =
    groups.length === 1 ? 1 : Math.max(2, Math.ceil(groups.length / 2));
  const rows = Math.ceil(groups.length / columns);
  const width = 640 / columns,
    height = 340 / rows;
  const rings = groups.map((ring, index) => {
    const ink = inks[index % inks.length],
      n = ring.length;
    const r = Math.min(rows === 1 ? 27 : 21, Math.max(12, Math.min(height,width)*.18), n>=3 ? (Math.min(height,width)/2-12)*Math.sin(Math.PI/n)*.68 : 27);
    const row = Math.floor(index / columns);
    const count = Math.min(columns, groups.length - row * columns);
    const cx = 320 + ((index % columns) - (count - 1) / 2) * width,
      cy = (row + 0.5) * height;
    const radius = Math.min(height, width) * 0.5 - r - 10;
    const points = ring.map((i, k) => {
      if (n === 1) return [cx, cy + 14];
      if (n === 2)
        return [cx + (k ? 1 : -1) * Math.min(96, width / 2 - r - 12), cy];
      const a = (2 * Math.PI * k) / n;
      return [cx + radius * Math.sin(a), cy - radius * Math.cos(a)];
    });
    const paths = points.map(([x, y], k) => {
      if (n === 1)
        return `M${x - r} ${y - 6} c${-1.6*r} ${-3.8*r} ${3.6*r+4} ${-3.8*r} ${2*r+4} -4`;
      const [u, v] = points[(k + 1) % n];
      if (n === 2) {
        const d = k ? -1 : 1;
        return `M${x + d * r} ${cy - 8 * d} Q${cx} ${cy - 64 * d} ${u - d * (r + 4)} ${cy - d * 10}`;
      }
      const len = Math.hypot(u - x, v - y),
        dx = (u - x) / len,
        dy = (v - y) / len;
      return `M${x + dx * r} ${y + dy * r} L${u - dx * (r + 4)} ${v - dy * (r + 4)}`;
    });
    const nodes = points.map(([x, y], k) => {
      const i = ring[k],
        selected = active === i;
      return `<g transform="translate(${x} ${y})">
      ${selected ? `<circle r="${r + 5}" fill="none" stroke="#ffbf78" stroke-width="3"/>` : ""}
      <circle r="${r}" fill="${selected ? "#ffbf78" : ink}"/>
      <text dy=".35em" font-size="${r + 6}" fill="#092437">${i}</text></g>`;
    });
    return `<g><defs><marker id="tip${index}" markerWidth="5" markerHeight="5" refX="4.6" refY="2.5" orient="auto"><path fill="${ink}" d="M0 0 L5 2.5 0 5Z"/></marker></defs>
    ${paths.map((d) => `<path d="${d}" marker-end="url(#tip${index})" stroke-width="3" stroke="${ink}" fill="none"/>`).join("")}
    ${nodes.join("")}</g>`;
  });
  const caption =
    active == null
      ? "Original cycles"
      : `[${active}] = ${state.ram["@" + active] ?? "·"}`;
  const label = groups
    .map((ring) => ring.join(" → ") + " → " + ring[0])
    .join(", ");
  return `<div><span>${caption}</span> · Hand ${state.hand ?? "–"}</div><svg viewBox="0 0 640 340" role="img" aria-label="Original cycles: ${label}" text-anchor="middle" font-weight="750">${rings.join("")}</svg>`;
}

// Show only the original route reachable from IN. Destructive algorithms
// can overwrite links, so the diagram never follows the live rack.
export function routeDiagram(test, active, state, watched = new Set()) {
  const path = [], points = new Map();
  let next = test.input[0];
  while (!points.has(next)) {
    points.set(next, path.length);
    path.push(next);
    next = test.cells[next];
  }
  const first = points.get(next);
  const count = path.length;
  const pitch = Math.min(115, 546 / Math.max(1, count - 1));
  const x = k => 320 + (k - (count - 1) / 2) * pitch;
  const y = 116, r = Math.min(count < 7 ? 32 : 25, (pitch - 12) / 2);
  const last = x(count - 1), loop = x(first);
  const blue = "#83caff", mint = "#72eaca", gold = "#ffbf78";
  const arrows = [blue, mint, gold].map((ink, i) =>
    `<marker id="route${i}" markerWidth="4" markerHeight="4" refX="3.9" refY="2" orient="auto"><path d="M0 0 L4 2 0 4Z" fill="${ink}"/></marker>`
  ).join("");
  const edges = path.map((i, k) => {
    const color = i === active ? 2 : k < first ? 0 : 1;
    let d;
    if (k + 1 < count) d = `M${x(k) + r} ${y} H${x(k + 1) - r - 4}`;
    else if (loop === last)
      d = `M${last + 14} ${y + r - 4} c75 110 -103 110 -28 4`;
    else {
      const turn = Math.min((last - loop) / 2, 46);
      d = `M${last} ${y + r} V176 q0 ${turn} ${-turn} ${turn} H${loop + turn} q${-turn} 0 ${-turn} ${-turn} V${y + r + 4}`;
    }
    return `<path d="${d}" marker-end="url(#route${color})" stroke="${[blue, mint, gold][color]}" stroke-width="4" fill="none"/>`;
  });
  const nodes = path.map((i, k) => {
    const pointers = ["A", "B", "C"].filter(key => state.ram[key] === i);
    const color = i === active ? gold : k < first ? blue : mint;
    const mark = watched.has(i) ? `<circle cx="${r - 3}" cy="${-r + 3}" r="8" fill="#ff8177" stroke="#102638" stroke-width="3"/>` : "";
    return `<g transform="translate(${x(k)} ${y})" data-watch="${i}" aria-label="Cell ${i}">
      <circle r="${r}" fill="${color}"/>
      <text dy=".35em" font-size="${r + 6}" fill="#082336">${i}</text>
      <text y="${-r - 18}" font-size="${Math.min(24,r+4)}" fill="#f3f6ff">${pointers.join("")}</text>
      ${mark}</g>`;
  });
  const label = [...path, next].join(" → ");
  const caption = active == null ? "Original path" : `[${active}] = ${state.ram["@" + active] ?? "·"}`;
  return `<div><span>${caption}</span> · Hand ${state.hand ?? "–"}</div><svg viewBox="0 0 640 256" role="img" aria-label="Original path: ${label}" text-anchor="middle" font-weight="750">
    <defs>${arrows}</defs>${edges.join("")}${nodes.join("")}</svg>`;
}
