import assert from "node:assert/strict";
import { levels } from "./levels.js";
import { run, validate, start, step } from "./engine.js";
const cmp = (a, b, id) =>
  "L" + b + " -" + a + " P" + (id + 6) + " L" + a + " X" + b + " S" + a + " ";
const network =
  "T SA T SB T SC " + cmp("A", "B", 7) + cmp("B", "C", 13) + cmp("A", "B", 19);
const solutions = [
  "T O",
  "T O J1",
  "T SA O LA O J1",
  "T SA T O LA O J1",
  "T SA T +A O J1",
  "T N1 O J1",
  "T SA +A +A O J1",
  "T SA T SB LA -B O J1",
  "T +A SA O J1",
  "T N5 O J1 SA LB -A J3",
  "T SA SC T SB DB Z12 LC +A SC J6 LC O J1",
  "T SA T SB LA -B N9 J6 +B O J1",
  "T Z4 J1 O J1",
  "T F4 J1 O J1",
  "T Z1 N1 O J1",
  "T SA T -A Z7 J1 LA O J1",
  "T SA T -A Z9 LC O J1 LB O J1",
  "T -A N5 J2 +A O J1",
  "T T O J1",
  "T SA T SB T O LB O LA O J1",
  "T SA T O T O LA O J1",
  "T SA LA O R33 J1",
  "T O T R43 J1",
  "T Z5 IA J1 LA O LB SA J1",
  "T SA T SB -A N9 LB J10 LA O J1",
  "T SA T SB -A P10 LA XB SA LA O LB O J1",
  "T SB -A P6 J1 LB SA O J1",
  "T SA T SB -A N9 LB SA T SB -A N15 LB J16 LA O J1",
  network + "LB O J1",
  network + "LA O LB O LC O J1",
];
const names = {
  T: "TAKE",
  O: "SEND",
  J: "JUMP",
  S: "STORE",
  L: "LOAD",
  "+": "ADD",
  "-": "SUB",
  D: "DEC",
  I: "INC",
  N: "IF",
  P: "IF",
  Z: "IF",
  F: "IF",
  X: "SWAP",
  R: "REPEAT",
};
function parse(str) {
  return str
    .split(" ")
    .map(([k, a, ...rest], i) => ({
      op: names[k],
      id: i + 1,
      table: a,
      cond: { P: "POS", Z: "ZERO", F: "LETTER", N: "NEG" }[k],
      n: Number(a),
      target: Number(k === "R" ? rest.join("") : a + rest.join("")),
    }));
}
let count = 0;
for (const l of levels) {
  const code = parse(solutions[l.i]);
  assert.equal(validate(code, l), undefined, l.name + " " + code.length);
  for (const t of l.tests) {
    const result = run(code, l, t);
    assert.ok(result.done, JSON.stringify({ name: l.name, t, result }));
    assert.deepEqual(result.out, t.expected);
    count++;
  }
}
assert.match(run(parse("J1"), levels[1], levels[1].tests[0]).error, /limit/);
assert.match(run(parse("O"), levels[0], levels[0].tests[0]).error, /empty/);
assert.match(run(parse("T O"), levels[1], levels[1].tests[0]).error, /left/);
assert.ok(validate(parse("J7"), levels[1]));
const s = start(levels[2]);
step(parse("T O"), levels[2].tests[0], s);
assert.equal(s.read, 0);
console.log(levels.length + " missions, " + count + " reference runs passed");
