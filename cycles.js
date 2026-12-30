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
  const r = rows === 1 ? 27 : 21;
  const rings = groups.map((ring, index) => {
    const ink = inks[index],
      n = ring.length;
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
        return `M${x - r} ${y - 6} c-56 -90 ${2 * r + 60} -90 ${2 * r + 4} -4`;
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
