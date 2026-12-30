const icons = {
  map: "M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3z M9 2v17 M15 5v17",
  hint: "M8 16c0-4-3-3-3-8a7 7 0 1114 0c0 5-3 4-3 8z M9 20h6 M11 23h2",
  guide: "M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  undo: "M8 4L2 10l6 6M2 10h13a6 6 0 016 6v3",
  redo: "M16 4l6 6-6 6m6-6H9a6 6 0 00-6 6v3",
  play: "M6 4l14 8-14 8z",
  pause: "M6 4h4v16H6z M14 4h4v16h-4z",
  stop: "M5 5h14v14H5z",
  step: "M4 5l12 7-12 7z M20 5v14",
  back: "M20 5L8 12l12 7zM4 5v14",
  test: "M14 2L4 14h7l-1 8 10-13h-7z",
  TAKE: "M12 2v13m-5-5 5 5 5-5M3 14v6h18v-6",
  SEND: "M12 16V3L7 8m5-5 5 5 M3 14v6h18v-6",
  STORE: "M3 4h18v5H3zM5 9v12h14V9M10 13h4",
  LOAD: "M4 13v8h16v-8M12 16V3L7 8m5-5 5 5",
  JUMP: "M18 20V9Q18 6 15 6H4l5 5M4 6l5-5",
  REPEAT: "M4 10V6h16l-4-4m4 12v4H4l4 4",
  IF: "M5 21V4M2 7l3-3 3 3M5 16q0-5 7-5t7-7m-3 3 3-3 3 3",
  ADD: "M4 12h16M12 4v16",
  SUB: "M4 12h16",
  INC: "M12 20V4M5 11l7-7 7 7",
  DEC: "M12 4v16M5 13l7 7 7-7",
  SWAP: "M3 7h18l-5-5M21 17H3l5 5",
};
export function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${["play", "pause", "stop", "step", "back"].includes(name) ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
}
export const help = {
  TAKE: "Take the next sample, replacing anything held. Empty IN ends the run.",
  SEND: "Send what Milo holds to OUT, leaving his paws empty.",
  STORE: "Copy the held value to a table. Milo keeps the original.",
  LOAD: "Pick up a copy from a table.",
  SWAP: "Exchange a table and the held sample.",
  ADD: "Add the table to the held number.",
  SUB: "Subtract the table from the held number.",
  INC: "Increase a table by one and pick up the new value.",
  DEC: "Decrease a table by one and pick up the new value.",
  IF: "Jump if the held value matches the condition. NEG means negative, POS means positive.",
  JUMP: "Go to another line. Tap its number to set the destination.",
  REPEAT:
    "End a loop. Select the first line and a total pass count, including this pass.",
};
