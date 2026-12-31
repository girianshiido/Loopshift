import assert from "node:assert/strict";
import { levels, available, missingWings, wingLevels, missionOrder, nextMission } from "./levels.js";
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
  "T F5 P5 J1 O J1",
  "T N6 Z8 LC J9 LA J9 LB O J1",
  "T SA T -A Z7 J1 LA O J1",
  "T SA T -A Z9 LC O J1 LB O J1",
  "T N7 -A N6 J3 +A N6 O J1",
  "T SA T SB T Z9 LB J10 LA O J1",
  "T SA T SB T O LB O LA O J1",
  "T O T SA T SB T O LA O T O LB O T O J1",
  "T SA LA O R33 J1",
  "T SA LA O R23 R31 T J1",
  "T Z5 IA J1 LA O LB SA J1",
  "T SA T SB -A N9 LB J10 LA O J1",
  "T SA T SB -A P10 LA XB SA LA O LB O J1",
  "T SB -A P6 J1 LB SA O J1",
  "T SA T SB -A N9 LB SA T SB -A N15 LB J16 LA O J1",
  "T SA T SB T SC LB -A P13 LA XB SA LC -B N18 LB J24 LC -A N23 LC J24 LA O J1",
  network + "LA O LB O LC O J1",
  "T Z1 SA O DA P4 J1",
  "T SA -A SB LA +B SB DA P5 LB O J1",
  "T Z1 SB -B SA IA LA O LA +A SA DB P7 J1",
  "T SA T SB LA O LA -B Z1 N13 DA J6 IA J6",
  "T Z1 SC -C SA SB IB LA O LA +B XB SA DC P8 J1",
  "T SA O LA -C Z1 LA H SB +B -A Z18 LA +A +A +C J2 LB J2",
  "T SA SC T SB LC -B P7 Z14 LC +A SC J6 LC O J1",
  "T SA T SB -B SC LA -B N13 SA IC J7 LC O LA O J1",
  "T SA T SB LA -B Z15 N11 SA J5 LB -A SB J5 LA O J1",
  "T SA SB LA -B P5 N10 LB O DB P4 J1",
  "T SA -A SB IB IB LA SC -C SD LC -B N26 SC ID LC P12 LB O LD SA DA Z1 IA J7 IB J7",
  "T SA -A SB LA -C N11 SA IB J5 +C O LB P2 J1",
  "T SA La O J1",
  "T SA T Sa J1",
  "La O IA -N N1",
  "LN SA DA La O LA P3",
  "T SA Ia J1",
  "LN SB DB -A N12 Z12 La Xb Sa IA J3 LA",
  "IB -N Z13 La -b P9 IA J1 La Xb Sa J7 LA",
  "LN SC DC Z21 LC -C SA SB IB La -b P14 J17 La Xb Sa IA -C N9 J3 LC",
  "IA -N Z11 La -b P8 J1 LA SB J1 LB O",
  "LA SB SC IC -N Z14 Lc -b P11 J4 LC SB J4 LB -A Z20 La Xb Sa IA -N N1",
  "LN SA DA Z17 LA SB DB La -b N12 J17 La Xb Sa DA P5 LA",
  "T Sa LA SC Z18 LC SB DB Lc -b N13 J18 Lc Xb Sc DC P6 IA J1",
  "T U T U T O V O V O J1",
  "T Z5 U J1 E1 V O J5",
  "T Z9 F6 U J1 E1 V J1 E1 V O J9",
  "T Z12 F6 U J1 V SA V -A U J1 V O J1",
  "T Z12 N6 U J1 E14 SA V +A Z1 J14 E22 J17 T Z17 J14 E20 V J17 LB J23 LC O J1",
  "T Z19 SA E14 V SB -A P10 J4 LB U LB J15 LC O LA U J1 E1 V J19",
  "T C9 SC T C9 +C O J1 N11 Q SB LA -B Q",
  "T C9 SC T C9 +C O J1 SB T -B C14 Q N16 Q SB LA -B Q",
  "T SA C5 T Z10 DA C5 IA O Q",
  "C3 T T Z12 SA U LA O C3 V O Q",
  "C4 O T T F7 Q C4 U C4 SA V -A Q",
  "C4 O T T Z17 C4 U C4 SA V SB -A P16 IA Q IB Q",
  "T SB La -B Z9 IA -N N3 LA O",
  "La SB IA -N Z12 La -B N12 +B SB J3 LA O",
  "T SA T +A H SA La O",
  "LN SB LA -B Z18 LA +B H SC Lc N15 LC SB J3 IC SA J3 LA O",
  "T SD LN SB LA -B Z22 LA +B H SC Lc -D Z24 N19 LC SB J5 IC SA J5 LN J25 LC O",
  "LN SB DB LA -B Z23 LA +B H SC Lc SD IC Lc -D P20 DC SB J4 LC SA J4 LA O",
  "La SB Lb O IA -N N1",
  "T SB LA Sb IA J1",
  "T SA SB LA O La SA -B N4 P4",
  "LA SB Lb SB -A P3 N10 LA O IA -N N1",
  "La N13 IC LA SB -N Xb SB -A Z13 LB J6 IA -N N1 LC O",
  "La N14 SC LA -N Xc SB LC -A Z14 LB XC J5 IA -N N1 DA La +N Sa LA P17",
  "La Z4 IB SB Sa IA -N N1",
  "IC La Z6 LB +C Sa XB SC IA -N N2",
  "La +C -B P7 LB J8 +B Sa XB SC IA -N N1",
  "La SB SC IA -N Z17 LB P10 -B +a SB -C N4 LB SC J4 LC O",
  "IA LA SC -A SB La SD IB DC -B N19 Lb +c -D N8 +D SD J8 LD Sa IA -N N2",
  "T SB T SC LN SA DA -B N1 SD Ld +C -a N7 +a Sa J7",
  "T SA T SB Z10 La SA DB P6 LA O",
  "T SA La -A Z10 +A SA IB J3 LB O",
  "T SA SB Lb -B Z10 +B SB J4 LA -B Z17 LB Xa SA J10 LB",
  "T SA La N14 SB LA O LB -N Sa LB SA J3 LA",
  "T SA LN SB La SA DB P5 LA SB La SA IC LA -B N11 P11 LC O",
  "T SA SB SC La SA Lb SB Lb SB -A N5 P5 LC SA LA -B Z24 La SA Lb SB J16 LA O",
];
const names = {
  H: "HALF",
  U: "PUSH",
  V: "POP",
  C: "CALL",
  Q: "RET",
  E: "IF",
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
  return str.split(" ").map(([k, a, ...rest], i) => ({
    op: names[k],
    id: i + 1,
    table: a?.toUpperCase(),
    indirect: /^[abcd]$/.test(a),
    cond: { P: "POS", Z: "ZERO", F: "LETTER", N: "NEG", E: "EMPTY" }[k],
    n: Number(a),
    target: Number(k === "R" ? rest.join("") : a + rest.join("")),
  }));
}
const symbolicPrograms = [
  `loop: TAKE
    IF EQ A replace
    send: SEND
    JUMP loop
    replace: LOAD B
    JUMP send`,
  `loop: IF END done
    TAKE
    IF EQ A bump
    JUMP loop
    bump: INC B
    JUMP loop
    done: LOAD B
    SEND`,
  `loop: TAKE
    IF EQ A loop
    STORE A
    SEND
    JUMP loop`,
  `loop: IF END done
    TAKE
    IF EQ [A] advance
    INC B
    advance: INC A
    JUMP loop
    done: LOAD B
    SEND`,
  `IF END stop
    TAKE
    STORE A
    INC B
    loop: IF END flush
    TAKE
    IF EQ A bump
    STORE D
    LOAD A
    SEND
    LOAD B
    SEND
    LOAD D
    STORE A
    LOAD C
    STORE B
    bump: INC B
    JUMP loop
    flush: LOAD A
    SEND
    LOAD B
    SEND
    stop: TAKE`,
  `LOAD N
    STORE B
    DEC B
    loop: LOAD A
    SUB B
    IF POS yes
    IF ZERO yes
    LOAD [A]
    IF EQ [B] advance
    LOAD D
    SUB D
    JUMP result
    advance: INC A
    DEC B
    JUMP loop
    yes: LOAD D
    result: SEND`,
  `even: IF END yes
    TAKE
    IF EQ A odd
    JUMP even
    odd: IF END no
    TAKE
    IF EQ A even
    JUMP odd
    no: LOAD B
    JUMP result
    yes: LOAD C
    result: SEND`,
  `base: IF END no
    TAKE
    IF EQ A a
    JUMP base
    a: IF END no
    TAKE
    IF EQ A a
    IF EQ B ab
    JUMP base
    ab: IF END yes
    TAKE
    IF EQ A a
    JUMP base
    no: LOAD C
    JUMP result
    yes: LOAD D
    result: SEND`,
  `base: IF END done
    TAKE
    IF EQ A a
    JUMP base
    a: IF END done
    TAKE
    IF EQ A a
    IF EQ B ab
    JUMP base
    ab: IF END done
    TAKE
    IF EQ A bump
    JUMP base
    bump: INC C
    JUMP a
    done: LOAD C
    SEND`,
  `a: IF END yes
    TAKE
    IF EQ A a
    IF EQ B b
    JUMP c
    b: IF END yes
    TAKE
    IF EQ B b
    IF EQ C c
    JUMP reject
    c: IF END yes
    TAKE
    IF EQ C c
    reject: IF END no
    TAKE
    JUMP reject
    no: LOAD D
    SUB D
    JUMP result
    yes: LOAD D
    result: SEND`,
  `zero: IF END yes
    TAKE
    IF ZERO zero
    JUMP one
    one: IF END no
    TAKE
    IF ZERO two
    JUMP zero
    two: IF END no
    TAKE
    IF ZERO one
    JUMP two
    no: LOAD A
    JUMP result
    yes: LOAD B
    result: SEND`,
  `loop: IF END flag
    TAKE
    STORE B
    LOAD A
    ADD A
    ADD B
    STORE C
    LOAD [C]
    STORE A
    JUMP loop
    flag: LOAD A
    ADD D
    STORE C
    LOAD [C]
    SEND`,
  `TAKE
    STORE B
    STORE C
    loop: LOAD A
    SUB C
    IF ZERO drainRight
    LOAD B
    SUB N
    IF ZERO left
    LOAD [A]
    STORE D
    SUB [B]
    IF POS right
    LOAD D
    JUMP sendLeft
    left: LOAD [A]
    sendLeft: SEND
    INC A
    JUMP loop
    right: LOAD [B]
    SEND
    INC B
    JUMP loop
    drainRight: LOAD B
    SUB N
    IF ZERO done
    JUMP right
    done: TAKE`,
  `loop: IF END init
    TAKE
    STORE A
    INC [A]
    JUMP loop
    init: LOAD A
    SUB A
    STORE A
    scan: LOAD [A]
    STORE D
    SUB B
    IF POS update
    advance: INC A
    SUB N
    IF ZERO output
    JUMP scan
    update: LOAD D
    STORE B
    LOAD A
    STORE C
    JUMP advance
    output: LOAD C
    SEND
    LOAD B
    SEND`,
  `LOAD N
    STORE C
    loop: TAKE
    CALL find
    STORE B
    TAKE
    CALL find
    IF EQ B report
    STORE A
    LOAD B
    STORE [A]
    DEC C
    report: LOAD C
    SEND
    JUMP loop
    find: STORE A
    LOAD [A]
    IF EQ A found
    JUMP find
    found: RET`,
  `input: IF END output
    TAKE
    STORE B
    LOAD A
    SUB A
    STORE A
    LOAD [A]
    STORE C
    INC [A]
    letter: INC A
    SUB N
    IF ZERO input
    LOAD [A]
    IF EQ B diagonal
    INC C
    diagonal: INC A
    LOAD [A]
    STORE D
    INC D
    LOAD C
    SUB D
    IF POS upper
    LOAD C
    JUMP write
    upper: LOAD D
    write: STORE [A]
    DEC D
    DEC A
    DEC A
    LOAD [A]
    STORE C
    INC C
    INC A
    INC A
    LOAD [A]
    SUB C
    IF POS left
    next: LOAD D
    STORE C
    JUMP letter
    left: LOAD C
    STORE [A]
    JUMP next
    output: LOAD N
    STORE A
    DEC A
    LOAD [A]
    SEND`,
];
function assemble(source) {
  const labels = new Map(), rows = source.split("\n").map(line=>line.trim()).filter(Boolean);
  for (const [i,row] of rows.entries()) {
    const m=/^(\w+):\s*(.*)$/.exec(row);
    if(m){assert(!labels.has(m[1])); labels.set(m[1],i+1); rows[i]=m[2];}
  }
  return rows.map((row,i)=>{
    const [op,...parts]=row.split(/\s+/), c={id:i+1,op};
    if(op==="IF")c.cond=parts.shift();
    if(op==="IF"&&c.cond==="EQ"||["LOAD","STORE","SWAP","INC","DEC","ADD","SUB"].includes(op)){
      const operand=parts.shift();c.table=operand.replace(/[\[\]]/g,""); c.indirect=operand.startsWith("[");
    }
    if(["IF","JUMP","CALL"].includes(op)){c.target=labels.get(parts.shift());assert(c.target,row);}
    assert.equal(parts.length,0,row);
    return c;
  });
}
const reference=i=>i<90?parse(solutions[i]):assemble(symbolicPrograms[i-90]);

import { size, grid, put, erase, gaps, closeGaps } from "./slots.js";
import { writeFileSync } from "node:fs";
let count = 0;
const targets = [];
for (const l of levels) {
  const code = reference(l.i);
  assert.equal(validate(code, l), undefined, l.name + " " + code.length);
  let total = 0;
  // Test all batches with an empty line before every instruction.
  const spaced = code.flatMap((c) => [{ id: -c.id, op: "" }, c]);
  // Aim every control transfer at the blank before its destination,
  // then collapse all gaps. The original executable targets must survive.
  const addressed = spaced.map((c) =>
    c.target > 0 && ["JUMP", "IF", "CALL", "REPEAT"].includes(c.op)
      ? { ...c, target: -c.target }
      : c,
  );
  const packed = closeGaps(addressed);
  assert.deepEqual(packed.slice(0, code.length), code);
  assert.equal(packed.length, spaced.length);
  assert.equal(gaps(packed).size, 0);
  assert.equal(new Set(packed.map((c) => c.id)).size, packed.length);
  for (const t of l.tests) {
    const result = run(code, l, t);
    const compactResult = run(packed, { ...l, limit: packed.length }, t);
    assert.ok(compactResult.done, l.name);
    assert.equal(compactResult.steps, result.steps);
    assert.deepEqual(compactResult.out, result.out);
    assert.deepEqual(compactResult.ram, result.ram);
    assert.ok(result.done, JSON.stringify({ name: l.name, t, result }));
    assert.deepEqual(result.out, t.expected);
    total += result.steps;
    const sparseResult = run(spaced, { ...l, limit: spaced.length }, t);
    assert.deepEqual(sparseResult.out, result.out);
    assert.equal(sparseResult.steps, result.steps);
    assert.equal(sparseResult.done, true);
    count++;
  }
  targets.push([code.length, total]);
}
if (process.argv.includes("--targets"))
  writeFileSync(
    "targets.js",
    "export const targets = [\n" + targets.map(t => "  [" + t.join(", ") + "],\n").join("") + "];\n",
  );
const stored = await import("./targets.js");
assert.deepEqual(stored.targets, targets);
assert.match(run(parse("J1"), levels[1], levels[1].tests[0]).error, /limit/);
assert.match(run(parse("O"), levels[0], levels[0].tests[0]).error, /empty/);
assert.match(run(parse("T O"), levels[1], levels[1].tests[0]).error, /left/);
assert.ok(validate(parse("J7"), levels[1]));
const s = start(levels[2]);
step(parse("T O"), levels[2].tests[0], s);
assert.equal(s.read, 0);
console.log(levels.length + " missions, " + count + " reference runs passed");
// These plausible but incomplete programs used to pass EVERY mission case.
// They now fail exactly because the missing input class is part of the suite.
for(const [name,guard] of [
  ["Hamming distance",[{op:"IF",cond:"END"}]],
  ["Looking glass",[{op:"LOAD",table:"N"},{op:"IF",cond:"ZERO"}]],
]){
  const l=levels.find(l=>l.name===name),base=reference(l.i),offset=guard.length;
  const end=base.length+offset+1;
  const flawed=[...guard.map((g,i)=>({id:i+1,...g,...(g.op==="IF"?{target:end}:{})})),
    ...base.map(r=>({...r,id:r.id+offset,...(r.target>0?{target:r.target+offset}:{})})),{id:end,op:""}];
  assert.equal(validate(flawed,l),undefined);
  assert(l.tests.slice(0,l.previousCaseCount).every(t=>run(flawed,l,t).done),name);
  assert(l.tests.slice(l.previousCaseCount).some(t=>!run(flawed,l,t).done),name);
}
{
  const l=levels.find(l=>l.name==="Hailstones"),base=reference(l.i),end=base.length+1;
  const flawed=[...base.map(r=>r.op==="IF"&&r.cond==="ZERO"&&r.target===1?{...r,target:end}:r),{id:end,op:""}];
  assert.equal(validate(flawed,l),undefined);
  assert(l.tests.slice(0,l.previousCaseCount).every(t=>run(flawed,l,t).done));
  assert(l.tests.slice(l.previousCaseCount).some(t=>!run(flawed,l,t).done));
}
console.log("Three formerly accepted incomplete algorithms now rejected (empty words and multi-input Hailstones).");

const rules = {
  ...levels[4],
  limit: 12,
  ops: levels[21].ops.concat("IF"),
  conditions: ["POS"],
};
const batch = { input: [7], expected: [7] };
let slots = grid([], 12);
const fill = (i, op, extra = {}) => {
  slots = put(slots, { op, ...extra }, i - 1).next;
};
fill(2, "TAKE");
fill(3, "JUMP", { target: slots[7].id });
fill(5, "TAKE");
fill(10, "SEND");
assert.equal(size(slots), 4);
assert.equal(start(rules, slots).pc, 1);
let cursor = step(slots, batch, start(rules, slots));
cursor = step(slots, batch, cursor);
assert.equal(cursor.pc, 9);
assert.equal(cursor.steps, 2);
assert.ok(run(slots, rules, batch).done);
fill(8, "STORE", { table: "A" });
assert.equal(run(slots, rules, batch).ram.A, 7);
slots = erase(slots, 7);
assert.equal(slots[2].target, slots[7].id);
slots[2] = { ...slots[2], op: "IF", cond: "POS" };
assert.equal(run(slots, rules, batch).steps, 3);
slots = put(slots, slots[9], 7, 9).next;
assert.ok(!slots[9].op && slots[7].op === "SEND");
assert.ok(run(slots, rules, batch).done);
fill(9, "JUMP", { target: slots[11].id });
fill(11, "SEND");
assert.ok(run(slots, rules, batch).done);
const legacy = grid(
  [
    { id: 6, op: "TAKE" },
    { id: 4, op: "SEND" },
    { id: 19, op: "JUMP", target: 6 },
  ],
  8,
);
const shifted = put(
  legacy,
  { op: "JUMP", target: legacy[0].id },
  0,
  -1,
  true,
).next;
assert.equal(shifted[3].target, shifted[1].id);
assert.ok(run(shifted, rules, batch).done);
assert.equal(validate(grid([], 8), rules).line, 0);
const repeated = grid([], 8);
repeated[2].op = "TAKE";
repeated[4].op = "SEND";
Object.assign(repeated[6], { op: "REPEAT", n: 3, target: repeated[0].id });
const result = run(repeated, rules, { input: [4, 5, 6], expected: [4, 5, 6] });
assert.ok(result.done);
assert.equal(result.steps, 9);
console.log(
  "Blank targets, deletion, insertion, moves, limits, loops and legacy saves passed.",
);

// Exercise the addressing model independently of the campaign solutions.
const lab = levels[51];
const probe = { input: [], expected: [], cells: [6, 1, -2] };
for (const index of [-1, 3, 1.3, null, "I"]) {
  const result = run(
    parse("La"),
    { ...lab, ram: { ...lab.ram, A: index } },
    probe,
  );
  assert.match(result.error, /integer index|valid indices/);
  assert.equal(result.last, 0);
}
assert.match(validate(parse("Sa"), levels[2]).message, /index register/);
for (const write of ["SN", "XN", "IN", "DN"]) {
  assert.match(validate(parse(write), lab).message, /read-only/);
}
assert.match(
  run(parse("La"), lab, { ...probe, cells: [null] }).error,
  /Cell 0 is empty/,
);
assert.match(
  run(parse("La Sa"), lab, { ...probe, maxWrites: 0 }).error,
  /write limit/,
);
assert.match(
  run(parse("T T"), levels[53], levels[53].tests[0]).error,
  /before TAKE/,
);
assert.match(run(parse("LA"), lab, lab.tests[0]).error, /Cell/);
const ops = parse("IA La +a -a Ia Da LN Xa Sa");
const trace = [start(lab, ops, probe)];
for (const c of ops) trace.push(step(ops, probe, trace.at(-1)));
assert.deepEqual(
  trace.map((x) => x.hand),
  [null, 1, 1, 2, 1, 2, 1, 3, 1, 1],
);
assert.equal(trace[8].ram["@1"], 3);
assert.equal(trace[7].ram["@1"], 1);
assert.equal(trace[9].ram["@1"], 1);
assert.equal(trace[9].ram.A, 1);
assert.equal(trace[9].writes, 4);
assert.deepEqual(probe.cells, [6, 1, -2]);
assert.ok(trace[9].done);
console.log(
  "Direct and indirect operands, bounds, write caps, snapshot isolation and online checks passed.",
);

// Exhaust every permutation up to six cells, including the two extremes,
// and compare against an independent numeric oracle.
import { cyclesOf, cycleDiagram } from "./cycles.js";
const programs = solutions.slice(72, 78).map(parse);
let orbitChecks = 0;
function checkPermutation(p) {
  const n = p.length;
  const inv = [];
  p.forEach((v, i) => (inv[v] = i));
  const check = (index, details) => {
    const t = { input: [], expected: [], cells: p, ...details };
    const r = run(programs[index], levels[index + 72], t);
    assert.ok(r.done, r.error);
    assert.deepEqual(r.out, t.expected);
    if (t.final)
      assert.deepEqual(
        p.map((_, i) => r.ram["@" + i]),
        t.final,
      );
    orbitChecks++;
  };
  const cycles = cyclesOf(p);
  assert.deepEqual(
    cycles.flat().sort((a, b) => a - b),
    p.map((_, i) => i),
  );
  const leaders = [];
  for (const cycle of cycles) {
    leaders.push(Math.min(...cycle));
    for (let k = 0; k < cycle.length; k++) {
      const i = cycle[k];
      assert.equal(p[i], cycle[(k + 1) % cycle.length]);
      check(2, {
        input: [i],
        expected: cycle.slice(k).concat(cycle.slice(0, k)),
      });
    }
  }
  check(0, { expected: p.map((j) => p[j]) });
  check(1, { input: p, cells: p.map(() => null), final: inv, maxWrites: n });
  check(3, { expected: leaders.sort((a, b) => a - b) });
  check(4, { expected: [cycles.length], maxReads: 2 * n, maxWrites: n });
  check(5, { final: inv, maxWrites: 2 * n });
}
let checks = 0;
function permutations(a, k = 0) {
  if (k === a.length) {
    checkPermutation(a.map((v) => v + 3));
    for (const i of [49, 51, 53]) {
      const target = [...a].sort((x, y) => (i === 51 ? y - x : x - y));
      const t = {
        input: i === 53 ? a : [],
        cells: i === 53 ? a.map(() => null) : a,
        expected: [],
        final: target,
        online: i === 53,
        maxWrites: i === 51 ? 2 * (a.length - 1) : undefined,
      };
      const result = run(parse(solutions[i]), levels[i], t);
      assert.ok(result.done, JSON.stringify({ a, i, result }));
      assert.deepEqual(
        a.map((_, j) => result.ram["@" + j]),
        target,
      );
      checks++;
    }
    return;
  }
  for (let i = k; i < a.length; i++) {
    [a[i], a[k]] = [a[k], a[i]];
    permutations(a, k + 1);
    [a[i], a[k]] = [a[k], a[i]];
  }
}
for (let n = 1; n <= 6; n++)
  permutations(Array.from({ length: n }, (_, k) => k - 3));
console.log(checks + " exhaustive sorting runs passed.");

for (const level of levels.slice(72, 78)) {
  for (const t of level.tests) {
    const p = t.cells[0] === null ? t.input : t.cells;
    const svg = cycleDiagram(p, 0, start(level, [], t));
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
    assert.equal(svg.match(/<text /g).length, p.length);
    assert.equal(svg.match(/marker-end=/g).length, p.length);
  }
}
const census = levels[76],
  censusBatch = census.tests[0];
assert.match(
  run(programs[4], census, {
    ...censusBatch,
    maxReads: censusBatch.maxReads - 1,
  }).error,
  /read limit/,
);
assert.match(
  run(programs[4], census, {
    ...censusBatch,
    maxWrites: censusBatch.maxWrites - 1,
  }).error,
  /write limit/,
);
console.log(
  orbitChecks +
    " exhaustive permutation runs, cycle diagrams and access budgets passed.",
);

// Control-flow boundaries must remain observable while stepping backwards.
const sandbox = {
  limit: 32,
  ram: { A: 0 },
  ops: [...new Set(Object.values(names))],
  conditions: ["POS", "ZERO", "NEG", "EMPTY", "LETTER"],
};
const empty = { input: [], expected: [] };
function problem(program, message, batch = empty) {
  const result = run(parse(program), sandbox, batch);
  assert.match(result.error, message, program);
  assert.equal(result.done, false);
}
problem("Q", /without CALL/);
problem("V", /Stack empty/);
problem("U", /empty/);
problem("T U", /Empty the stack/, { input: [0], expected: [] });
problem("C2 IA", /Missing RET/);
problem("C2 T", /Missing RET/);
problem("C1", /depth 64/);
problem("IA U J1", /Stack full/);
problem("IA", /Use CALL/, { ...empty, calls: "required" });
problem("C3 T Q", /second routine/, { ...empty, calls: "nested" });
problem("C3 T Q", /recursively/, { ...empty, calls: "recursive" });
assert.ok(validate(parse("C33"), sandbox));
assert.ok(validate(parse("U"), levels[0]));
assert.ok(validate(parse("E1"), levels[5]));
assert.ok(run(parse("E3 V IA"), sandbox, empty).done);
assert.ok(run(parse("T U V O"), sandbox, { input: [0], expected: [0] }).done);
// Nested counted blocks must keep independent counters across CALLs.
const nested = parse("C5 R31 T Q IA O R25 Q");
const six = run(nested, sandbox, { input: [], expected: [1, 2, 3, 4, 5, 6] });
assert.ok(six.done, six.error);
assert.deepEqual(six.loops, {});
assert.deepEqual(six.frames, []);
// CALL and RET both skip unoccupied addresses.
const holes = grid([], 9);
holes[0] = { id: 1, op: "CALL", target: 6 };
holes[2] = { id: 3, op: "SEND" };
holes[3] = { id: 4, op: "TAKE" };
holes[6] = { id: 7, op: "INC", table: "A" };
holes[8] = { id: 9, op: "RET" };
const onCall = step(holes, empty, start(sandbox, holes));
assert.equal(onCall.pc, 6);
assert.equal(onCall.frames[0].resume, 2);
assert.ok(run(holes, sandbox, { input: [], expected: [1] }).done);
const last = levels[65],
  expression = last.tests[0],
  procedure = parse(solutions[65]);
const snapshots = [start(last, procedure, expression)];
while (!snapshots.at(-1).done && !snapshots.at(-1).error)
  snapshots.push(step(procedure, expression, snapshots.at(-1)));
assert.ok(snapshots.at(-1).done);
assert.equal(Math.max(...snapshots.map((x) => x.frames.length)), 4);
assert.ok(snapshots.some((x) => x.stack.length === 2));
assert.deepEqual(snapshots[0].stack, []);
assert.deepEqual(snapshots[0].frames, []);
for (let k = 1; k < snapshots.length; k++)
  assert.deepEqual(step(procedure, expression, snapshots[k - 1]), snapshots[k]);
assert.equal(missionOrder.length, 106);
assert.equal(new Set(missionOrder.map(l=>l.i)).size,106);
assert.deepEqual(wingLevels[6].map(l=>l.i+1),[38,39,37,40,42,41]);
assert.deepEqual(wingLevels[7].map(l=>l.i+1),[43,44,47,45,46,48]);
assert.deepEqual(wingLevels[8].map(l=>l.i+1),[51,49,53,50,52,54]);
assert.ok(levels[58].tests.length >= 5461);
const progress = {};
for (const l of missionOrder) {
  assert.ok(l.tests.length);
  assert.ok(l.requires.every(i=>progress[i]));
  assert.ok(available(l, progress), l.name);
  assert.equal(missionOrder[l.number-1],l);
  assert.equal(nextMission(l),wingLevels[l.wing][l.position+1]);
  progress[l.i] = {size:1, steps:2};
}
const completed = (...wings) => Object.fromEntries(levels
  .filter(l => wings.includes(l.wing)).map(l => [l.i, progress[l.i]]));
const choices = (...wings) => {
  const record = completed(...wings);
  return missionOrder.filter(l => !record[l.i] && available(l, record)).map(l => l.i + 1);
};
assert.deepEqual(choices(), [1]);
assert.deepEqual(choices(0), [7,13,19]);
assert.deepEqual(choices(0,1,2), [19,31,38]);
assert.deepEqual(choices(0,2,3), [7,25,43,55]);
assert.deepEqual(missingWings(14,completed(8)), ["Search"]);
assert.deepEqual(missingWings(13,completed(5,8)), []);
assert.deepEqual(missingWings(13,completed(5,7,9)), ["Array sorting"]);
assert.equal(available(levels[84],{53:{},71:{}}), false);
assert.equal(available(levels[84],{84:{}}), true);
assert.equal(available(levels[85],{84:{}}), false);
assert.ok(!available(levels[36],completed(0,1,2)));
assert.ok(available(levels[37],completed(0,1,2)));
assert.deepEqual(missingWings(15,completed(2)),["Indexed memory"]);
assert.deepEqual(missingWings(16,completed(0,1,2,3,7)),["Strings"]);
assert(available(levels[90],completed(0,2,3,7)));
assert(available(levels[96],completed(0,2,3,7,15)));
assert(!available(levels[91],completed(0,2,3,7)));
console.log("Campaign gates, replays and reachability passed.");
const lookup = levels[66];
const single = { input: [], cells: [2], expected: [], maxReads: 1 };
for (const op of ["Sa", "Ia", "Da"]) {
  assert.match(validate(parse(op), lookup).message, /read-only|Unavailable/);
}
const half = levels[68];
for (const value of [-7, -2, 0, 1, 7, 10]) {
  const result = run(parse("T H O"), half, {
    ...single,
    input: [value],
    expected: [Math.floor(value / 2)],
  });
  assert.ok(result.done);
  assert.equal(result.reads, 0);
}
assert.match(
  run(parse("T H"), half, { ...single, input: ["X"] }).error,
  /Numbers only/,
);
assert.match(run(parse("H"), half, single).error, /empty/);
assert.ok(validate(parse("H"), levels[0]));
const twice = parse("La -a");
const clean = start(lookup, twice, single);
const seen = step(twice, single, clean);
const rejected = step(twice, single, seen);
assert.equal(clean.inspected, 0);
assert.equal(seen.inspected, 1);
assert.equal(seen.reads, 1);
assert.match(rejected.error, /read limit/);
assert.equal(rejected.last, 1);
assert.equal(rejected.reads, 1);
assert.ok(!seen.error);
assert.equal(run(twice, lookup, { ...single, maxReads: 2 }).reads, 2);
assert.equal(
  run(parse("La +a"), levels[69], { ...single, maxReads: 2 }).reads,
  2,
);
assert.equal(run(parse("LA SA"), lookup, { ...single, maxReads: 0 }).reads, 0);
let searches = 0;
for (const l of levels.slice(66, 72)) {
  const code = reference(l.i);
  for (const t of l.tests) {
    const r = run(code, l, t);
    assert.deepEqual(
      t.cells.map((_, i) => r.ram["@" + i]),
      t.cells,
    );
    assert.ok(r.reads <= t.maxReads);
    assert.equal(r.writes, 0);
  }
}
// Independently enumerate every subset of an eight-key domain and
// every query from the surrounding integer interval, hits and gaps.
const binary = parse(solutions[70]);
for (let mask = 1; mask < 256; mask++) {
  const cells = Array.from({ length: 8 }, (_, k) => k)
    .filter((k) => mask & (1 << k))
    .map((k) => 2 * k - 6);
  for (let key = -7; key <= 9; key++) {
    const idx = cells.indexOf(key);
    const t = {
      input: [key],
      cells,
      expected: [idx < 0 ? cells.length : idx],
      maxReads: Math.floor(Math.log2(cells.length)) + 1,
    };
    assert.ok(run(binary, levels[70], t).done);
    searches++;
  }
}
console.log(
  searches +
    " exhaustive binary searches, read limits, read-only memory and campaign prerequisites passed.",
);

// Editing gaps never mutates the previous layout, even with non-sequential
// IDs from an old save. A trailing exit address is still a valid blank.
const example = grid(
  [
    { id: 12, op: "" },
    { id: 50, op: "TAKE" },
    { id: 9, op: "JUMP", target: 15 },
    { id: 15, op: "" },
    { id: 20, op: "" },
    { id: 30, op: "SEND" },
    { id: 44, op: "JUMP", target: 70 },
    { id: 70, op: "" },
  ],
  10,
);
const before = structuredClone(example);
assert.deepEqual([...gaps(example)], [0, 3, 4]);
assert.equal(closeGaps(example, 1), example);
assert.equal(closeGaps(example, 7), example);
assert.equal(closeGaps(example, -1), example);
assert.equal(gaps(grid([], 12)).size, 0);
const shorter = closeGaps(example, 3);
assert.deepEqual(
  shorter.slice(0, 7).map((c) => c.id),
  [12, 50, 9, 20, 30, 44, 70],
);
assert.equal(shorter[2].target, 20);
assert.equal(shorter[5].target, 70);
const packedExample = closeGaps(example);
assert.equal(packedExample[1].target, 30);
assert.equal(packedExample[3].target, packedExample[4].id);
assert.equal(closeGaps(packedExample), packedExample);
assert.deepEqual(example, before);
for (const layout of [example, shorter, packedExample, closeGaps(shorter)]) {
  const reloaded = grid(JSON.parse(JSON.stringify(layout)), 10);
  assert.deepEqual(layout, reloaded);
  assert.equal(size(layout), 4);
  const result = run(reloaded, sandbox, batch);
  assert.ok(result.done, result.error);
  assert.equal(result.steps, 4);
}
const emptyLoop = grid([], 7);
Object.assign(emptyLoop[4], { op: "REPEAT", n: 3, target: emptyLoop[1].id });
const protectedLoop = closeGaps(emptyLoop);
assert.equal(protectedLoop[1].op, "REPEAT");
assert.equal(protectedLoop[1].target, protectedLoop[0].id);
assert.equal(closeGaps(protectedLoop, 0), protectedLoop);
assert.equal(
  run(protectedLoop, sandbox, empty).steps,
  run(emptyLoop, sandbox, empty).steps,
);
assert.ok(run(protectedLoop, sandbox, empty).done);
console.log(
  "Single and bulk gap removal, branch targets, empty loops and save round trips passed.",
);

// Cross-check DP answers by enumerating runs, paths, subsets, intervals
// and cut patterns independently of both the generators and VM programs.
import { Trace, memoryView } from "./trace.js";

const sum = (a) => a.reduce((x, y) => x + y, 0);
function byEnumeration(i, { cells, input }) {
  if (i === 81) {
    const totals = [];
    for (let a = 0; a < cells.length; a++)
      for (let b = a + 1; b <= cells.length; b++)
        totals.push(sum(cells.slice(a, b)));
    return [Math.max(...totals)];
  }
  return cells.map((_, end) => {
    if (i === 78) {
      const prefix = cells.slice(0, end + 1);
      return end - prefix.lastIndexOf(0);
    }
    if (i === 79) {
      let count = 0;
      function visit(pos) {
        if (pos > end || !cells[pos]) return;
        if (pos === end) count++;
        else {
          visit(pos + 1);
          visit(pos + 2);
        }
      }
      visit(0);
      return count;
    }
    let best = 0;
    if (i === 80) {
      for (let mask = 1; mask < 1 << (end + 1); mask++) {
        if (mask & (mask >> 1)) continue;
        best = Math.max(best, sum(cells.filter((x, j) => mask & (1 << j))));
      }
    } else if (i === 82) {
      if (!end) return 0;
      for (let mask = 0; mask < 1 << (end - 1); mask++) {
        let start = 0, value = 0;
        for (let cut = 1; cut <= end; cut++) {
          if (cut === end || (mask & (1 << (cut - 1)))) {
            value += cells[cut - start];
            start = cut;
          }
        }
        best = Math.max(best, value);
      }
    } else {
      assert.equal(i, 83);
      for (let mask = 0; mask < 1 << (input.length / 2); mask++) {
        let weight = 0, value = 0;
        for (let k = 0; k < input.length; k += 2) {
          if (mask & (1 << (k / 2))) {
            weight += input[k];
            value += input[k + 1];
          }
        }
        if (weight <= end) best = Math.max(best, value);
      }
    }
    return best;
  });
}
let verified = 0;
for (const l of levels.slice(78, 84)) {
  for (const t of l.tests) {
    assert.deepEqual(t.final ?? t.expected, byEnumeration(l.i, t));
    verified++;
  }
}
assert.equal(levels[78].previousCaseCount, 510);
assert.equal(levels[79].previousCaseCount, 255);
console.log(verified + " dynamic programming answers independently verified.");

const historyTrace = new Trace();
for (const l of levels) {
  const t = l.tests[0], code = reference(l.i);
  let state = start(l, code, t);
  historyTrace.reset(state);
  assert.equal(historyTrace.end, 0);
  while (!state.done && !state.error) state = historyTrace.record(step(code, t, state));
  assert.ok(state.done);
  const end = historyTrace.end;
  assert.equal(historyTrace.seek(end + 1), state);
  for (let i = end - 1; i >= 0; i--) {
    const earlier = historyTrace.seek(i);
    assert.deepEqual(step(code, t, earlier), historyTrace.frames[i + 1]);
    if (t.cells) {
      const html = memoryView(t.cells, earlier, historyTrace.frames[i - 1], 0);
      assert.doesNotMatch(html, /undefined|NaN/);
      assert.equal(html.match(/<td /g).length, 3 * t.cells.length);
    }
  }
  while (historyTrace.index < end) {
    const next = step(code, t, historyTrace.frames[historyTrace.index]);
    assert.deepEqual(next, historyTrace.frames[historyTrace.index + 1]);
    historyTrace.record(next);
  }
  assert.equal(historyTrace.end, end);
  assert.deepEqual(historyTrace.seek(end), state);
}
const failed = levels[74], t2 = failed.tests[1];
const buggy = parse("T LA SB LA O La SA -B N4 P4");
assert.ok(run(buggy, failed, failed.tests[0]).done);
let frame = start(failed, buggy, t2);
historyTrace.reset(frame);
while (!frame.error && !frame.done) frame = historyTrace.record(step(buggy, t2, frame));
assert.ok(frame.error);
assert.equal(historyTrace.seek(historyTrace.end - 1).error, "");
assert.equal(historyTrace.seek(historyTrace.end).error, frame.error);
console.log("Rewind, replay, memory display and failed-test history passed.");

// Enumerate every successor function on up to four nodes and every
// starting node. A deliberately naive N+1 walk supplies the oracle.
import { routeDiagram } from "./cycles.js";
import { watchHit } from "./trace.js";
const linksCode = solutions.slice(84, 90).map(parse);
let routesChecked = 0;
for (let n = 1; n <= 4; n++) {
  for (let id = 0; id < n ** n; id++) {
    const cells = Array.from({ length: n }, (_, i) => Math.floor(id / n ** i) % n);
    for (let startAt = 0; startAt < n; startAt++) {
      const sequence = [startAt];
      for (let k = 0; k < 3 * n; k++) sequence.push(cells[sequence.at(-1)]);
      const stop = sequence.findIndex((v, i) => sequence.indexOf(v) !== i);
      const entry = sequence[stop], depth = sequence.indexOf(entry);
      const period = stop - depth;
      const checkRoute = (i, overrides) => {
        const t = { cells, input: [startAt], expected: [], ...overrides };
        const level = levels[i + 84];
        const r = run(linksCode[i], level, t);
        assert.ok(r.done, JSON.stringify({ i, t, error: r.error }));
        if (level.readOnlyRack) assert.equal(r.writes, 0);
        routesChecked++;
      };
      for (let k = 0; k <= 3 * n; k++)
        checkRoute(0, { input: [startAt, k], expected: [sequence[k]], maxReads: k });
      if (period === 1) {
        checkRoute(1, { expected: [depth], maxReads: n });
        const final = cells.map((v, i) => sequence.includes(i) ? entry : v);
        checkRoute(2, { final, maxWrites: n - 1 });
      }
      checkRoute(3, { expected: sequence.slice(0, stop), maxReads: n + 1 });
      checkRoute(4, { expected: [period], maxReads: 2 * n });
      checkRoute(5, { expected: [entry], maxReads: 5 * n });
    }
  }
}

for (const l of levels.slice(84, 90)) {
  const cases = new Set();
  for (const t of l.tests) {
    const r = run(linksCode[l.i - 84], l, t);
    const i = t.input[0];
    const svg = routeDiagram(t, i, r, new Set([i]));
    const path = [i];
    for (let j = 0; j < t.cells.length; j++) path.push(t.cells[path.at(-1)]);
    const at = path.findIndex((v, k) => path.indexOf(v) !== k);
    const mu = path.indexOf(path[at]);
    if(t.cells.length<=8)cases.add([t.cells.length, mu, at - mu].join());
    assert.ok(svg.includes(path.slice(0, at + 1).join(" → ")));
    assert.equal(svg.match(/marker-end=/g).length, at);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
  }
  assert.equal(cases.size, l.i === 85 || l.i === 86 ? 36 : 120);
}
console.log(routesChecked + " exhaustive linked-structure runs and route diagrams passed.");

const pins = new Set([0]);
const read = levels[84], write = levels[86];
const onRead = { cells: [0], input: [], expected: [] };
const onWrite = { cells: [1, 0], input: [], expected: [] };
function observe(l, t, str) {
  const c = parse(str);
  let before = start(l, c, t);
  return c.map(() => {
    const next = step(c, t, before);
    const hit = watchHit(before, next, pins);
    before = next;
    return hit;
  });
}
assert.deepEqual(observe(read, onRead, "La SA La"), ["[0] = 0", null, "[0] = 0"]);
assert.deepEqual(observe(write, onWrite, "La Sa LA Sa Sa"), [null, null, null, "[0]  1 → 0", null]);
assert.deepEqual(observe(write, onWrite, "LA Xa"), [null, "[0]  1 → 0"]);
assert.deepEqual(observe(read, { ...onRead, maxReads: 0 }, "La"), [null]);
assert.deepEqual(observe(read, { ...onRead, cells: [1, 0] }, "La SB Lb"), ["[0] = 1", null, null]);
console.log("Watchpoints distinguish reads, changes, identical writes, swaps and failed accesses.");

import { campaigns, fresh, resume, exported, imported } from "./saves.js";
const legacyGame = { at:84, speed:8, solved:{0:{size:2,steps:6}},
  programs:{84:[{op:"JUMP",target:3,id:1},{op:"",id:2},{op:"",id:3}]} };
const legacyText = JSON.stringify(legacyGame);
const memoryStore = new Map([["loopshift-v1",legacyText]]);
const reopen = () => campaigns(() => ({
  getItem: k => memoryStore.get(k) ?? null,
  setItem: (k,v) => memoryStore.set(k,v),
}));
const firstBook = reopen();
assert.equal(resume(firstBook.slots[0]), 1);
assert.equal(firstBook.slots[0].programs[84][0].target, 3);
assert.equal(firstBook.persist(), true);
const anotherTab = reopen();
firstBook.slots[1] = fresh(1);
firstBook.slots[2] = imported(exported(firstBook.slots[0]),2);
firstBook.slots[2].name = "Saved copy";
firstBook.slots[0] = null;
firstBook.last = 2;
assert.equal(firstBook.persist(), true);
assert.equal(anotherTab.persist(), false);
const reopened = reopen();
assert.equal(reopened.slots[0],null);
assert.equal(reopened.last,2);
assert.equal(reopened.slots[2].name,"Saved copy");
assert.equal(reopened.slots[2].speed,8);
assert.equal(reopened.slots[1].speed,1);
assert.equal(memoryStore.get("loopshift-v1"),legacyText);
assert.throws(() => imported(exported(legacyGame).replace("JUMP","<svg>"),0));
assert.throws(() => imported("{}",0));
assert.equal(campaigns(() => { throw Error(); }).persist(),false);
console.log("Save migration, slot isolation, conflict detection and JSON backups passed.");

// Real 1.0.x layouts: old code can have longer limits, different operands
// and different scores. Migration must not lose any slot or unlock.
const oldRows = (tokens, limit) => grid(tokens.map((c,id) => ({id:id+1,...c})),limit);
const oldLetter = oldRows([
  {op:"TAKE"},{op:"IF",cond:"LETTER",target:4},{op:"JUMP",target:1},
  {op:"SEND"},{op:"JUMP",target:1},
],6);
const oldMedian = oldRows(parse(network + "LB O J1").map(c => {
  const row = {id:c.id,op:c.op};
  if (["STORE","LOAD","ADD","SUB","INC","DEC","SWAP"].includes(c.op)) row.table=c.table;
  if (c.op==="IF") row.cond=c.cond;
  if (["JUMP","IF","CALL","REPEAT"].includes(c.op)) row.target=c.target;
  return row;
}),29);
const oldPatch = oldRows([
  {op:"TAKE"},{op:"STORE",table:"A"},{op:"TAKE"},
  {op:"STORE",table:"A",indirect:true},{op:"JUMP",target:1},
],7);
const oldCampaign = {at:43,name:"Pre-audit",speed:4,
  programs:{13:oldLetter,28:oldMedian,43:oldPatch,0:[{id:1,op:"TAKE"},{id:2,op:"SEND"}]},
  solved:{0:{size:2,steps:16},13:{size:5,steps:232,shortest:oldLetter,fastest:oldLetter},
    28:{size:27,steps:1740,shortest:oldMedian,fastest:oldMedian},
    43:{size:5,steps:1420,shortest:oldPatch,fastest:oldPatch}}};
const migrated = imported(exported(oldCampaign),0);
assert.equal(migrated.revision,6);
assert.equal(migrated.at,43);
assert.equal(migrated.name,"Pre-audit");
assert.equal(migrated.speed,4);
assert.deepEqual(Object.keys(migrated.solved),Object.keys(oldCampaign.solved));
assert.equal(migrated.solved[13].legacy,true);
assert.equal(migrated.solved[28].legacy,true);
assert.equal(migrated.programs[13],undefined);
assert.equal(migrated.programs[28],undefined);
assert.equal(migrated.archive[28].program.length,29);
assert.equal(migrated.archive[13].record.steps,232);
assert.equal(migrated.programs[43][3].indirect,true);
assert.equal(migrated.solved[43].legacy,undefined);
assert.equal(migrated.solved[43].steps,levels[43].tests.reduce((n,t)=>n+run(oldPatch,levels[43],t).steps,0));
assert.ok(available(levels[13],migrated.solved));
assert.equal(resume(migrated),43);
assert.deepEqual(imported(exported(migrated),1),migrated);
const oldBookStore = new Map([["loopshift-campaigns",JSON.stringify({
  slots:[oldCampaign,legacyGame,null],last:0
})]]);
const migrationBook = () => campaigns(() => ({
  getItem:k=>oldBookStore.get(k)??null,setItem:(k,v)=>oldBookStore.set(k,v)
}));
const upgradedBook = migrationBook();
assert.equal(upgradedBook.slots[0].name,"Pre-audit");
assert.equal(upgradedBook.slots[1].speed,8);
assert.equal(upgradedBook.persist(),true);
assert.deepEqual(migrationBook().slots,upgradedBook.slots);
console.log("1.0.x campaign migration, archived drafts, replay gates, recertified costs and new-order save IDs passed.");

// Reliability regressions: one corrupt slot must not discard the other two.
import { resumePlan, recoverDamaged } from "./saves.js";
import { remapBreakpoints } from "./slots.js";
import { BreakpointGate } from "./trace.js";
{
const a = fresh(0), b = fresh(1), c = fresh(2);
a.name = "Intact A"; c.name = "Intact C";
b.programs[0] = [{id:1,op:"TAKE"},{id:2,op:"SEND"}];
b.programs[1] = [{id:1,op:"INVALID"}];
b.solved[0] = {size:2,steps:6};
const boxStore = new Map([["loopshift-campaigns",JSON.stringify({slots:[a,b,c],last:1})]]);
const loadBox = () => campaigns(() => ({
  getItem:k=>boxStore.get(k)??null,setItem:(k,v)=>boxStore.set(k,v)
}));
const damaged = loadBox();
assert.equal(damaged.slots[0].name,"Intact A");
assert.equal(damaged.slots[2].name,"Intact C");
assert.deepEqual(damaged.damaged[1].raw,b);
assert.equal(damaged.last,0);
assert.equal(damaged.free(),-1);
assert.equal(damaged.isDirty(),false);
damaged.slots[0].name = "Edited A";
assert.equal(damaged.isDirty(),true);
assert.equal(damaged.persist(),true);
assert.equal(damaged.isDirty(),false);
assert.deepEqual(loadBox().damaged[1].raw,b);
const recovery = recoverDamaged(damaged.damaged[1].raw,1);
assert.equal(recovery.kept,2);
assert.equal(recovery.lost,1);
assert.deepEqual(recovery.game.programs[0].map(row=>row.op),["TAKE","SEND"]);
assert.equal(recovery.game.solved[0].size,2);
assert.equal(recovery.game.programs[1],undefined);
assert.equal(damaged.replaceDamaged(1,recovery.game),true);
assert.equal(damaged.persist(),true);
assert.equal(loadBox().slots[1].solved[0].size,2);
assert.deepEqual(loadBox().recovery,[{slot:1,raw:b}]);
boxStore.set("loopshift-campaigns","{broken");
const broken = loadBox();
assert.equal(broken.unreadable,"{broken");
assert.equal(broken.persist(),false);
assert.equal(boxStore.get("loopshift-campaigns"),"{broken");
broken.slots[0] = fresh(0);
assert.equal(broken.rebuild(),true);
assert.equal(loadBox().slots[0].name,"Milo 1");
assert.deepEqual(loadBox().recovery,[{slot:null,raw:"{broken"}]);
assert.equal(recoverDamaged({revision:99},0),null);

const completed = fresh(0);
completed.programs[0] = [{id:1,op:"TAKE"},{id:2,op:"SEND"}];
completed.solved[0] = {size:2,steps:6,shortest:completed.programs[0]};
completed.afterWin = true;
assert.deepEqual(resumePlan(completed),{id:1,map:false});
assert.equal(resume(imported(exported(completed),0)),1);
const old111 = {...completed}; delete old111.afterWin;
assert.equal(resume(imported(exported(old111),0)),1);
completed.afterWin = false;
assert.equal(resume(completed),0);
const firstWing = wingLevels[0];
for (const mission of firstWing) completed.solved[mission.i] = {size:2,steps:6};
completed.at = firstWing.at(-1).i;
completed.afterWin = true;
assert.deepEqual(resumePlan(completed),{id:completed.at,map:true});
completed.solved[completed.at].legacy = true;
assert.deepEqual(resumePlan(completed),{id:completed.at,map:false});

const original = grid([{id:7,op:"TAKE"},{id:8,op:"STORE",table:"A"},{id:9,op:"SEND"}],6);
const marked = new Set([8]);
const inserted = put(original,{op:"TAKE"},0,-1,true);
const relocated = remapBreakpoints(marked,inserted.next,inserted.moved);
assert.deepEqual([...relocated],[inserted.next[2].id]);
assert.equal(inserted.next[2].op,"STORE");
const moved = put(inserted.next,inserted.next[2],5,2);
const movedMarks = remapBreakpoints(relocated,moved.next,moved.moved);
assert.deepEqual([...movedMarks],[moved.next[5].id]);
assert.equal(moved.next[5].op,"STORE");
const compact = closeGaps(moved.next);
assert.equal(compact.find(r=>movedMarks.has(r.id)).op,"STORE");
assert.equal(remapBreakpoints(movedMarks,erase(moved.next,5)).size,0);
const gate = new BreakpointGate(), gc = [{id:1,op:"TAKE"},{id:2,op:"JUMP"}];
const firstFrame = {pc:0,steps:0}, nextFrame = {pc:1,steps:1}, loopFrame = {pc:0,steps:2};
const gm = new Set([1]);
assert.equal(gate.check(firstFrame,gc,gm),true);
assert.equal(gate.check(firstFrame,gc,gm),false);
assert.equal(gate.check(nextFrame,gc,gm),false);
assert.equal(gate.check(loopFrame,gc,gm),true);
gate.reset();
assert.equal(gate.check(firstFrame,gc,gm),true);
assert.equal(gate.check({...loopFrame,done:true},gc,gm),false);
console.log("Reliability: damaged-slot isolation, recovery, resume, breakpoint relocation and initial-frame pause passed.");
}

// Rack layout preserves every address in bank order, and all sample
// transfer points and labels stay inside the original scene.
import { rackBanks, rackGeometry } from "./rack.js";
for (let n=1;n<=16;n++) {
  const banks = rackBanks(n), cells = rackGeometry(n);
  assert.deepEqual(banks.flat(),Array.from({length:n},(_,i)=>i));
  assert(banks.every(bank=>bank.length<=8));
  assert.equal(cells.length,n);
  assert.equal(new Set(cells.map(({x,y})=>x+":"+y)).size,n);
  for (const cell of cells) {
    assert(cell.x-cell.w/2>=0 && cell.x+cell.w/2<=1448);
    assert(cell.y-205>=0 && cell.y+35<=1086);
    assert(cell.scale>0 && cell.scale<=1);
  }
  for (const bank of banks) {
    for(let i=1;i<bank.length;i++) {
      const a=cells[bank[i-1]],b=cells[bank[i]];
      assert.equal(a.y,b.y);
      assert(b.x-a.x>=a.w);
    }
  }
  const state={ram:Object.fromEntries(cells.map(({i})=>["@"+i,i-8])),hand:7};
  const page=memoryView(cells.map(({i})=>i),state,null,n-1,new Set([n-1]));
  assert.equal((page.match(/<table aria-label="Rack memory /g)||[]).length,banks.length);
  assert.equal((page.match(/data-watch="/g)||[]).length,3*n);
  assert(page.includes('aria-pressed="true"'));
}
assert.deepEqual(rackBanks(16).map(bank=>bank.length),[8,8]);
console.log("Responsive rack banks, addresses, transfers and inspector watchpoints passed.");

// Review uses precisely the same interpreter and score counters. Check
// all 106 reference solutions over their entire test suites.
import { inspectSuite, profileBatch, reviewOrder, reviewCase, starCount, campaignOverview, matchesMission } from "./review.js";
let profiled = 0;
for (const l of levels) {
  const code = reference(l.i);
  const result = await inspectSuite(code,l,{sliceMs:Infinity});
  assert(result.allPass,l.name);
  assert.equal(result.passed,l.tests.length);
  assert.equal(result.steps,targets[l.i][1]);
  assert.equal(result.hits.reduce((a,b)=>a+b,0),result.steps);
  assert.equal(result.rows.length,l.tests.length);
  const base = run(code,l,l.tests[0]), row = result.rows[0];
  assert.equal(row.reads,base.reads);
  assert.equal(row.writes,base.writes);
  assert.equal(row.steps,base.steps);
  profiled += result.total;
}
{
  const code = parse("T O"), level = {...levels[0],tests:[
    {input:[1],expected:[1]},{input:[2],expected:[3]},{input:[4],expected:[4]}
  ]};
  const r = await inspectSuite(code,level);
  assert.equal(r.allPass,false);
  assert.equal(r.passed,2);
  assert.equal(r.total,3);
  assert.deepEqual(reviewOrder(r,"failed",3),[1]);
  assert.deepEqual(reviewOrder(r,"all",3),[0,1,2]);
  assert.deepEqual(reviewOrder(r,"slow",3),[0,1,2]);
  assert.equal(reviewCase(r,0),1);
  assert.equal(reviewCase(r,1),1);
  assert.equal(reviewCase(r,2),1);
  assert.equal(r.hits.reduce((a,b)=>a+b,0),r.steps);
  assert(r.rows[1].error.includes("Expected"));
  assert((await inspectSuite([],level)).fault);
  const controller = new AbortController(), progress = [];
  const cancelled = await inspectSuite(code,level,{signal:controller.signal,sliceMs:0,
    onProgress:(done,total)=>progress.push([done,total]),
    yieldTask:async()=>controller.abort()});
  assert.equal(cancelled,null);
  assert.deepEqual(progress,[[1,3]]);
  const loop = profileBatch(parse("J1"),levels[1],levels[1].tests[0]);
  assert.equal(loop.passed,false);
  assert.equal(loop.steps,4001);
  assert.match(loop.error,/Step limit/);
}
{
  const solved = {};
  assert.deepEqual(campaignOverview(solved),{cleared:0,stars:0,mastered:0,next:1,optimize:0});
  assert(matchesMission(wingLevels[0][0],solved,"next"));
  assert(!matchesMission(wingLevels[1][0],solved,"next"));
  solved[wingLevels[0][0].i]={legacy:true};
  assert.equal(starCount(wingLevels[0][0].i,solved[wingLevels[0][0].i]),1);
  assert(matchesMission(wingLevels[0][0],solved,"optimize"));
  assert(matchesMission(wingLevels[0][1],solved,"next"));
  for (const l of levels) solved[l.i]={size:targets[l.i][0],steps:targets[l.i][1]};
  assert.deepEqual(campaignOverview(solved),{cleared:106,stars:318,mastered:106,next:0,optimize:0});
}
console.log(profiled + " profiled reference batches, matching scores, failure navigation, cancellation and campaign filters passed.");
