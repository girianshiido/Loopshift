export const wings = [
  "Orientation",
  "Arithmetic",
  "Logic",
  "Data handling",
  "Sorting",
  "Sequences",
  "Number theory",
  "Indexed memory",
  "Array sorting",
  "Stacks",
  "Procedures",
  "Search",
  "Permutations",
  "Dynamic programming",
  "Linked structures",
];
export const levels = [];
const io = "TAKE SEND",
  loop = io + " JUMP",
  copy = loop + " STORE LOAD",
  math = copy + " ADD SUB",
  flow = math + " IF",
  sort = flow + " SWAP";
const A = { A: null },
  B = { ...A, B: null },
  C = { ...B, C: null };
const nums = [0, -5, 9, 1, 3, -2, 7, 0, 4],
  pos = [1, 4, 8, 2, 7, 3, 6, 9, 5],
  bits = [0, 1],
  mixed = [...nums, "F", "X", "M", "L"];
function level(
  name,
  goal,
  limit,
  ops,
  ram,
  sample,
  size,
  pool,
  fn,
  hint,
  conditions = ["NEG", "ZERO", "POS"],
) {
  const i = levels.length,
    wing = Math.floor(i / 6);
  const tests = [];
  function add(input) {
    if (tests.some((t) => t.input.join() === input.join())) return;
    const expected = [];
    for (let j = 0; j < input.length; j += size)
      expected.push(...fn(...input.slice(j, j + size)));
    tests.push({ input, expected });
  }
  add(sample);
  let seed = 83621 + i;
  const pick = (arr) => arr[(seed = (seed * 16807) % 2147483647) % arr.length];
  for (let k = 0; k < 32; k++) {
    const n = i === 0 || i === 35 ? 1 : k < 3 ? 1 : 1 + pick([0, 1, 2, 3]);
    let data = Array.from({ length: size * n }, () =>
      k < 3 ? pool[k % pool.length] : pick(pool),
    );
    add(data);
  }
  levels.push({
    i,
    wing,
    name,
    goal,
    limit,
    ops: ops.split(" "),
    ram,
    tests,
    hint,
    conditions,
  });
}
const pass = (x) => [x];
level(
  "First day",
  "Move the sample from IN to OUT.",
  2,
  io,
  {},
  [7],
  1,
  nums,
  pass,
  "Drag TAKE into line 1, then add SEND and press Run.",
);
level(
  "Rush hour",
  "Deliver every sample in order.",
  3,
  loop,
  {},
  [8, 3, 7, 2],
  1,
  nums,
  pass,
  "JUMP back to TAKE. Reading an empty IN ends the run.",
);
level(
  "Carbon copy",
  "Send each sample twice.",
  7,
  copy,
  A,
  [3, 8, 5],
  1,
  nums,
  (x) => [x, x],
  "STORE saves a copy. SEND empties your paws. LOAD gets the copy back.",
);
level(
  "Trading places",
  "Reverse each pair.",
  8,
  copy,
  A,
  [2, 7, 4, 1],
  2,
  nums,
  (x, y) => [y, x],
  "Save the first item, send the second, then fetch the first.",
);
level(
  "Pair bonding",
  "Send the sum of each pair.",
  7,
  copy + " ADD",
  A,
  [3, 8, 5, 2],
  2,
  nums,
  (x, y) => [x + y],
  "ADD combines the held value with a table. The table stays intact.",
);
level(
  "Quality control",
  "Send only nonnegative numbers.",
  5,
  loop + " IF",
  {},
  [4, -2, 0, 7, -8],
  1,
  nums,
  (x) => (x >= 0 ? [x] : []),
  "IF NEG jumps when the held value is negative. TAKE replaces it.",
  ["NEG"],
);
level(
  "Triple dose",
  "Triple each number.",
  7,
  math,
  A,
  [2, 0, -3],
  1,
  nums,
  (x) => [3 * x],
  "Keep the original on A. Add it twice.",
);
level(
  "Mind the gap",
  "For each pair (a, b), send a − b.",
  9,
  math,
  B,
  [7, 3, 1, 5],
  2,
  nums,
  (x, y) => [x - y],
  "SUB subtracts the table from the held number. Keep both inputs.",
);
level(
  "Running total",
  "Send the running sum after each input.",
  7,
  math,
  { A: 0 },
  [5, -2, 7, 1],
  1,
  nums,
  pass,
  "A starts at zero. Update it before every SEND.",
);
function whole(fn) {
  for (const t of levels.at(-1).tests) t.expected = fn(t.input);
}
whole((arr) => {
  let total = 0;
  return arr.map((x) => (total += x));
});
level(
  "Absolute zero",
  "Send the absolute value of each number.",
  10,
  flow,
  { A: null, B: 0 },
  [-6, 0, 3, -1],
  1,
  nums,
  (x) => [Math.abs(x)],
  "For negative x, use 0 − x. Keep B at zero.",
);
level(
  "Growth culture",
  "Multiply each pair of positive numbers.",
  15,
  flow + " DEC",
  C,
  [3, 4, 2, 5],
  2,
  pos,
  (x, y) => [x * y],
  "Save a copy of the first factor. Count down from the second, adding one copy per extra turn.",
);
level(
  "Remainder",
  "Send a mod b for each positive pair.",
  14,
  flow,
  B,
  [7, 3, 9, 2, 4, 4],
  2,
  pos,
  (x, y) => [x % y],
  "Subtract b until the result is negative. Add b once to undo the last step.",
);
level(
  "Pulse detector",
  "Send only zeros.",
  6,
  loop + " IF",
  {},
  [0, -2, 3, 0, 5],
  1,
  nums,
  (x) => (x === 0 ? [0] : []),
  "Jump to SEND on zero. Otherwise jump back to TAKE.",
);
level(
  "Lost mail",
  "Deliver letters only.",
  6,
  loop + " IF",
  {},
  [3, "L", -1, "A", "B"],
  1,
  mixed,
  (x) => (typeof x === "string" ? [x] : []),
  "Tap the IF condition to change it.",
  ["LETTER", "ZERO"],
);
level(
  "Strictly positive",
  "Send only positive numbers.",
  6,
  loop + " IF",
  {},
  [0, -3, 4, 8, -2],
  1,
  nums,
  (x) => (x > 0 ? [x] : []),
  "Skip both zero and negative numbers.",
  ["NEG", "ZERO"],
);
level(
  "Twins",
  "For each equal pair, send one copy.",
  10,
  flow,
  A,
  [4, 4, 3, 1, 0, 0],
  2,
  nums,
  (x, y) => (x === y ? [x] : []),
  "A difference of zero means equality. Keep an original on A.",
);
level(
  "Exclusive or",
  "For each bit pair, send 1 if different, else 0.",
  12,
  flow,
  { A: null, B: 0, C: 1 },
  [0, 1, 1, 1, 1, 0, 0, 0],
  2,
  bits,
  (x, y) => [x ^ y],
  "Compare the bits by subtraction. B and C hold the two possible outputs.",
);
level(
  "Odd one out",
  "Send 0 for even numbers and 1 for odd numbers.",
  10,
  flow,
  { A: 2 },
  [0, 5, 6, 9],
  1,
  [0, ...pos],
  (x) => [x % 2],
  "The inputs are nonnegative. Subtract two at a time until you go below zero.",
);
level(
  "Second opinion",
  "Send only the second item of each pair.",
  4,
  loop,
  {},
  ["X", "M", "X", "I", "X", "L", "X", "O"],
  2,
  mixed,
  (x, y) => [y],
  "TAKE replaces the previous item, even if it is still in your paws.",
);
level(
  "Backwards",
  "Reverse each group of three.",
  12,
  copy,
  B,
  [1, 2, 3, "A", "B", "C"],
  3,
  mixed,
  (x, y, z) => [z, y, x],
  "Save the first two samples. Send the third immediately.",
);
level(
  "Rotation",
  "Turn each (a, b, c) into (b, c, a).",
  10,
  copy,
  A,
  [3, 4, 5, 7, 8, 9],
  3,
  nums,
  (x, y, z) => [y, z, x],
  "Delay the first sample until after the next two.",
);
level(
  "Triplicate",
  "Deliver each sample three times.",
  6,
  copy + " REPEAT",
  A,
  ["A", "B"],
  1,
  mixed,
  (x) => [x, x, x],
  "Put REPEAT after LOAD and SEND. Set it to 3× starting at LOAD. The first pass counts.",
);
level(
  "Field notes",
  "Send the first of every five samples.",
  6,
  loop + " REPEAT",
  {},
  [4, 3, 2, 1, 7, 9, 8, 6, 5, 0],
  5,
  nums,
  (x) => [x],
  "Send once, then use REPEAT to skip the next four items.",
);
level(
  "Run lengths",
  "Count each run of ones ending in zero.",
  11,
  flow + " INC",
  { A: 0, B: 0 },
  [1, 1, 0, 0, 1, 0],
  1,
  bits,
  pass,
  "INC updates a table. When a zero arrives, send the count and reset it from B.",
);
for (const t of levels.at(-1).tests) {
  if (t.input.at(-1) !== 0) t.input.push(0);
}
whole((arr) => {
  let n = 0,
    r = [];
  for (const x of arr)
    if (x) n++;
    else {
      r.push(n);
      n = 0;
    }
  return r;
});
level(
  "High ground",
  "Send the larger number of each pair.",
  11,
  flow,
  B,
  [4, 8, 2, -1],
  2,
  nums,
  (x, y) => [Math.max(x, y)],
  "Keep both numbers. Compare by subtracting the first from the second.",
);
level(
  "Orderly pairs",
  "Sort each pair in ascending order.",
  14,
  sort,
  B,
  [8, 2, 1, 4],
  2,
  nums,
  (x, y) => [Math.min(x, y), Math.max(x, y)],
  "If b − a is negative, exchange the two values before sending.",
);
level(
  "Record highs",
  "Send each new record high. Inputs are positive.",
  11,
  sort,
  { A: 0, B: null },
  [4, 3, 5, 5, 8, 1],
  1,
  pos,
  pass,
  "A holds the record so far. Update it only for a strictly greater input.",
);
whole((arr) => arr.filter((x, i) => x > Math.max(0, ...arr.slice(0, i))));
level(
  "Podium",
  "Send the largest of each group of three.",
  19,
  sort,
  B,
  [7, 2, 9, 6, 0, 3],
  3,
  nums,
  (...a) => [Math.max(...a)],
  "Keep the winner of the first comparison on A. Compare it with the third item.",
);
level(
  "Middle ground",
  "Send the median of each group of three.",
  29,
  sort,
  C,
  [8, 2, 6, 1, 9, 0],
  3,
  nums,
  (...a) => [a.sort((x, y) => x - y)[1]],
  "Order A and B, then B and C. The larger of A and B is now the median.",
);
level(
  "Sorting network",
  "Sort each group of three in ascending order.",
  34,
  sort,
  C,
  [5, 1, 3, 8, 7, 0],
  3,
  nums,
  (...a) => a.sort((x, y) => x - y),
  "Compare and exchange A/B, then B/C, then A/B. SWAP trades your held value for a table value.",
);

// Advanced wings branch directly from the relevant arithmetic prerequisite.
const counters = flow + " INC DEC",
  advanced = counters + " SWAP";
const range = (n) => Array.from({ length: n }, (_, i) => i + 1);
level(
  "Launch sequence",
  "Count down from each n to 1.",
  8,
  flow + " DEC",
  A,
  [4, 2],
  1,
  pos,
  (n) => range(n).reverse(),
  "DEC changes A and puts the new value in Milo’s paws. Stop before sending zero.",
);
level(
  "Triangular",
  "For each n, send 1 + 2 + … + n.",
  14,
  counters,
  B,
  [3, 5, 1],
  1,
  range(14),
  (n) => [(n * (n + 1)) / 2],
  "Use one table for the decreasing counter and one for the sum. Subtract a value from itself to reset the sum.",
);
level(
  "Cell culture",
  "For each n, send n terms of 1, 2, 4, 8, …",
  15,
  counters,
  B,
  [5, 3],
  1,
  pos,
  (n) => range(n).map((k) => 2 ** (k - 1)),
  "Reset one table to 1 for each run. Double it after sending a copy. Use the other table as a countdown.",
);
level(
  "Staircase",
  "Walk from a to b by ones. Include both ends.",
  17,
  counters,
  B,
  [2, -1, 3, 5],
  2,
  nums,
  (a, b) =>
    Array.from(
      { length: Math.abs(a - b) + 1 },
      (_, i) => a + i * Math.sign(b - a),
    ),
  "Send the current value first. Compare it with the destination to decide whether to step up, step down or take a new pair.",
);
level(
  "Rabbit colony",
  "For each n, send n Fibonacci terms starting at 0, 1.",
  18,
  advanced,
  C,
  [7, 3],
  1,
  range(12),
  (n) => {
    let a = 0,
      b = 1;
    return range(n).map(() => {
      const term = a;
      [a, b] = [b, a + b];
      return term;
    });
  },
  "Use C as a countdown. After sending a copy of A, compute A + B. SWAP with B leaves the old B in your paws.",
);
level(
  "Hailstones",
  "Send n through 1. Even → n/2, odd → 3n + 1.",
  28,
  advanced,
  { ...B, C: 1 },
  [6],
  1,
  pos,
  (n) => {
    const seq = [n];
    while (n !== 1) {
      n = n % 2 ? 3 * n + 1 : n / 2;
      seq.push(n);
    }
    return seq;
  },
  "Keep C at 1. Test for 1 first. Check parity without changing A, then use B to count subtractions of two for even inputs.",
);
const naturals = range(24);
level(
  "Threefold",
  "Send only multiples of 3, including zero.",
  10,
  flow,
  { ...A, B: 3 },
  [7, 0, 9, 13, 6],
  1,
  [0, ...naturals],
  (n) => (n % 3 ? [] : [n]),
  "Keep the original. Subtract 3 while positive and inspect the remainder. Zero is also a multiple.",
);
level(
  "Quotient & remainder",
  "For each (a, b), send ⌊a/b⌋ and then a mod b.",
  19,
  counters,
  C,
  [17, 5, 4, 9, 9, 3],
  2,
  naturals,
  (a, b) => [Math.floor(a / b), a % b],
  "Count successful subtractions in C. Keep the last nonnegative remainder on A and the divisor on B.",
);
function gcd(a, b) {
  while (b) [a, b] = [b, a % b];
  return a;
}
level(
  "Common ground",
  "Send the GCD of each positive pair.",
  19,
  flow,
  B,
  [18, 12, 7, 5],
  2,
  naturals,
  (a, b) => [gcd(a, b)],
  "Subtract the smaller from the larger. Repeat until the two values agree.",
);
level(
  "Factor hunt",
  "Send all positive divisors of each n, largest first.",
  16,
  counters,
  B,
  [12, 5],
  1,
  naturals,
  (n) =>
    range(n)
      .filter((d) => n % d === 0)
      .reverse(),
  "Keep n on A and count B down from n. Repeated subtraction tests whether B divides A.",
);
level(
  "Prime specimens",
  "Send only prime numbers. All inputs are at least 2.",
  18,
  counters,
  { ...B, C: 1 },
  [2, 9, 17, 25, 11],
  1,
  range(30).map((n) => n + 1),
  (n) => (range(n - 1).some((d) => d > 1 && n % d === 0) ? [] : [n]),
  "Try divisors from n − 1 down to 2. Reject a sample as soon as one divides it. Reaching 1 proves primality.",
);
level(
  "Bit by bit",
  "Send each number in binary, lowest bit first. Zero → 0.",
  19,
  advanced,
  { ...B, C: 2 },
  [13, 0, 6],
  1,
  [0, ...range(31)],
  (n) => n.toString(2).split("").reverse().map(Number),
  "Divide by 2 using subtraction. Send the remainder and process the quotient until it vanishes.",
);

// Indexed programs operate on a rack, distinct from the scalar registers.
// Each case supplies its own initial rack and optionally a required final rack.

const asc = (a) => [...a].sort((a, b) => a - b);
function rack(name, goal, limit, ops, registers, example, make, hint) {
  const i = levels.length;
  const tests = [];
  const add = (values) => {
    const t = make([...values]);
    if (!tests.some((v) => JSON.stringify(v) === JSON.stringify(t)))
      tests.push(t);
  };
  add(example);
  let seed = 497 + i;
  const next = () => (seed = (seed * 16807) % 2147483647);
  for (let n = 1; n <= 8; n++) {
    const order = Array.from({ length: n }, (_, k) => k - 3);
    add(order);
    add(order.reverse());
    add(Array(n).fill(0));
    for (let k = 0; k < 6; k++)
      add(Array.from({ length: n }, () => (next() % 23) - 11));
  }
  levels.push({
    i,
    wing: Math.floor(i / 6),
    name,
    goal,
    limit,
    ops: ops.split(" "),
    indexed: true,
    ram: { ...Object.fromEntries([...registers].map((k) => [k, 0])), N: null },
    tests,
    hint,
    conditions: ["NEG", "ZERO", "POS"],
  });
}
const traverse = "LOAD STORE INC DEC ADD SUB IF JUMP",
  exchange = traverse + " SWAP";
rack(
  "Look it up",
  "For each index from IN, send the value at that index.",
  7,
  copy,
  "A",
  [8, 3, -2, 7],
  (cells) => {
    const input = [cells.length - 1, 0, Math.floor(cells.length / 2), 0];
    return { input, cells, expected: input.map((i) => cells[i]) };
  },
  "STORE A saves an index. LOAD [A] reads that numbered cell. The first index is 0.",
);
rack(
  "Patch panel",
  "Apply each (index, value) pair to the rack.",
  7,
  "TAKE STORE JUMP",
  "A",
  [6, 1, 7, 3, 5],
  (cells) => {
    const last = cells.length - 1,
      input = [last, 8, 0, -4, Math.floor(last / 2), 9, last, 2];
    const final = cells.slice();
    for (let j = 0; j < input.length; j += 2) final[input[j]] = input[j + 1];
    return { input, cells, expected: [], final };
  },
  "Read the index into A. Take the next number and STORE [A]. A later patch can replace an earlier one.",
);
rack(
  "Full scan",
  "Send the rack from left to right.",
  7,
  "LOAD SEND INC SUB IF",
  "A",
  [9, -2, 0, 6, 3],
  (cells) => ({ input: [], cells, expected: cells.slice() }),
  "A starts at 0. INC A picks up the next index. SUB N tells you whether another cell exists.",
);
rack(
  "Rewind",
  "Send the rack from right to left.",
  9,
  "LOAD STORE SEND DEC IF",
  "A",
  [3, 5, 0, -1],
  (cells) => ({ input: [], cells, expected: [...cells].reverse() }),
  "Start at N and decrement before loading. Index 0 is valid. Test A after each SEND.",
);
rack(
  "Histogram",
  "Count how often each index occurs in IN.",
  6,
  "TAKE STORE INC JUMP",
  "A",
  [0, 2, 2, 3, 0, 2],
  (values) => {
    const n = values.length;
    const input = values.map((x) => Math.abs(x) % n);
    const cells = Array(n).fill(0),
      final = [...cells];
    for (const i of input) final[i]++;
    return { input, cells, expected: [], final };
  },
  "Save the incoming index in A. INC [A] increments the selected counter, leaving A unchanged.",
);
rack(
  "Mirror",
  "Reverse the rack in place.",
  15,
  exchange,
  "AB",
  [8, -2, 4, 0, 7],
  (cells) => ({ input: [], cells, expected: [], final: [...cells].reverse() }),
  "Move inwards from both ends. LOAD [A], SWAP [B], STORE [A] exchanges two cells. Stop when the indices meet or cross.",
);
const inPlace = (cells, final) => ({ input: [], cells, expected: [], final });
rack(
  "One pass",
  "Sweep left to right once. Swap adjacent values if out of order.",
  17,
  exchange,
  "AB",
  [5, 1, 8, 2, 6, 3],
  (cells) => {
    const out = cells.slice();
    for (let k = 1; k < out.length; k++)
      if (out[k - 1] > out[k]) [out[k - 1], out[k]] = [out[k], out[k - 1]];
    return inPlace(cells, out);
  },
  "Advance B before comparing. If B reaches N, finish. Otherwise compare [A] and [B], then advance A.",
);
rack(
  "Bubble sort",
  "Sort the rack in ascending order in place.",
  27,
  exchange,
  "ABC",
  [4, -1, 6, 0, 3],
  (cells) => inPlace(cells, asc(cells)),
  "Build on One pass. The largest remaining number reaches the right edge on each sweep. Shrink that edge with C. Reset indices using LOAD C and SUB C.",
);
rack(
  "Peak position",
  "Send the first index holding the maximum.",
  15,
  traverse + " SEND",
  "AB",
  [4, 8, -2, 8, 3],
  (cells) => ({
    cells,
    input: [],
    expected: [cells.indexOf(Math.max(...cells))],
  }),
  "Keep the best index in B. Replace it only if [A] is strictly greater than [B].",
);
rack(
  "Selection sort",
  "Sort descending in place. Use at most 2(N − 1) writes.",
  26,
  exchange,
  "ABC",
  [3, 0, 8, -2, 4, 7],
  (cells) => ({
    ...inPlace(cells, asc(cells).reverse()),
    maxWrites: 2 * (cells.length - 1),
  }),
  "For each position A, scan the suffix with C. Keep the index of its maximum in B. Exchange only if A and B differ. Only writes to numbered cells count.",
);
rack(
  "Make room",
  "Insert the last value into the sorted prefix.",
  20,
  exchange,
  "AB",
  [1, 3, 4, 7, 2],
  (values) => {
    const cells = [...asc(values.slice(0, -1)), values.at(-1)];
    return inPlace(cells, asc(cells));
  },
  "Start at N − 1. Compare with the left neighbor and swap backwards until the number fits or reaches index 0.",
);
rack(
  "Insertion sort",
  "Keep the filled prefix sorted before each TAKE.",
  23,
  exchange + " TAKE",
  "ABC",
  [6, 3, 3, -2, 7, 1],
  (input) => ({
    input,
    cells: Array(input.length).fill(null),
    final: asc(input),
    expected: [],
    online: true,
  }),
  "Append the new value at A, then walk it backwards with C and B as in Make room. Only advance A once the prefix is sorted.",
);

// Both branches share a last-in, first-out stack. Procedures have a separate
// return stack. Test generators describe results independently of the VM.

function challenge(
  name,
  goal,
  limit,
  ops,
  ram,
  conditions,
  hint,
  batches,
  oracle,
  callRule = () => "required",
) {
  const i = levels.length;
  const seen = new Set();
  const tests = [];
  for (const input of batches) {
    const key = JSON.stringify(input);
    if (seen.has(key)) continue;
    seen.add(key);
    const t = { input, expected: oracle(input) };
    if (ops.includes("CALL")) t.calls = callRule(input);
    tests.push(t);
  }
  levels.push({
    i,
    wing: Math.floor(i / 6),
    name,
    goal,
    limit,
    ops: ops.split(" "),
    ram,
    conditions,
    hint,
    tests,
  });
}
function streams(sample, pool, group = 1, end = []) {
  let seed = 1931 + levels.length;
  const next = () => (seed = (seed * 16807) % 2147483647);
  const tests = [sample];
  for (let k = 0; k < 64; k++) {
    const length = group * (1 + (k % (group > 1 ? 4 : 12)));
    tests.push([
      ...Array.from({ length }, () => pool[next() % pool.length]),
      ...end,
    ]);
  }
  return tests;
}
const stackOps = "TAKE PUSH POP SEND JUMP";
challenge(
  "Last in, first out",
  "Reverse each triple using the stack.",
  12,
  stackOps,
  {},
  [],
  "PUSH moves the held sample onto the stack. POP takes the newest one back. Send the third item straight away.",
  streams(["M", "I", "L", 3, 5, 8], mixed, 3),
  (xs) => xs.map((_, i) => xs[i + 2 - 2 * (i % 3)]),
);
challenge(
  "Return to sender",
  "Reverse each group ending in 0. Skip the zeros.",
  10,
  stackOps + " IF",
  {},
  ["ZERO", "EMPTY"],
  "Push until you see 0, then pop and send until IF EMPTY jumps back to TAKE. Tap ZERO to change it to EMPTY.",
  [
    [3, 8, 2, 0, 5, 1, 0],
    [0],
    [0, 1, 0, 0],
    ...streams([9, 0], [...pos, 0, 0, 0, -2], 1, [0]),
  ],
  (xs) => {
    const result = [];
    let start = 0;
    xs.forEach((v, i) => {
      if (!v) {
        result.push(...xs.slice(start, i).reverse());
        start = i + 1;
      }
    });
    return result;
  },
);
challenge(
  "Undo log",
  "X undoes one entry. At 0, send the rest newest first.",
  15,
  stackOps + " IF",
  {},
  ["ZERO", "LETTER", "EMPTY"],
  "An X means POP and discard. Guard that POP with IF EMPTY. The final zero starts the output loop.",
  [
    ...streams([4, 8, "X", 2, 7, "X", 0], [1, 2, 7, 9, "X", "X", "X"], 1, [0]),
    ["X", 0],
    [4, "X", "X", 9, 0],
  ],
  (xs) => {
    const kept = [];
    for (const x of xs)
      if (x === "X") kept.pop();
      else if (x) kept.push(x);
    return kept.reverse();
  },
);
function treeTests(prefix) {
  let seed = 5731;
  const next = () => (seed = (seed * 16807) % 2147483647);
  const trees = [
    7,
    [3, 8],
    [
      [7, 2],
      [4, 1],
    ],
    [1, [2, [3, [4, 5]]]],
    [[[9, 1], 2], 4],
  ];
  function build(n) {
    if (n === 1) return (next() % 9) + 1;
    const k = 1 + (next() % (n - 1));
    return [build(k), build(n - k)];
  }
  for (let i = 0; i < 80; i++) trees.push(build(2 + (i % 10)));
  function encode(t) {
    if (!Array.isArray(t)) return [prefix === "Y" ? 0 : t];
    const children = [...encode(t[0]), ...encode(t[1])];
    return prefix ? [prefix, ...children] : [...children, "D"];
  }
  return trees.map((t) => (prefix ? encode(t) : [...encode(t), 0]));
}
challenge(
  "Postfix",
  "D replaces the top pair a, b with a − b. Send the result at 0.",
  15,
  stackOps + " IF STORE SUB",
  A,
  ["ZERO", "LETTER"],
  "D consumes two values. POP the right operand into A, then POP the left operand. Push their difference.",
  [[9, 4, 2, "D", "D", 0], ...treeTests("")],
  (xs) => {
    const values = [];
    for (const x of xs) {
      if (x === "D") {
        const b = values.pop();
        values.push(values.pop() - b);
      } else if (x) values.push(x);
    }
    return values;
  },
);
challenge(
  "Balanced",
  "1 opens, −1 closes, 0 ends. Send 1 if balanced, else 0.",
  22,
  stackOps + " IF LOAD",
  { A: 0, B: 1 },
  ["NEG", "ZERO", "EMPTY"],
  "A closing token must have an opener. After an unmatched close, consume the rest up to 0. Otherwise check the stack at the end and drain any leftovers.",
  [
    [1, 1, -1, 1, -1, -1, 0],
    [0],
    ...range(8).flatMap((n) =>
      Array.from({ length: 2 ** n }, (_, k) => [
        ...range(n).map((j) => (k & (1 << (j - 1)) ? 1 : -1)),
        0,
      ]),
    ),
  ],
  (xs) => {
    let depth = 0;
    for (const x of xs) if ((depth += x) < 0) return [0];
    return [Number(depth === 0)];
  },
);
challenge(
  "Skyline",
  "Send the nearest taller height on the left, or 0. End at 0.",
  26,
  stackOps + " IF STORE LOAD SUB",
  { ...B, C: 0 },
  ["ZERO", "EMPTY", "POS"],
  "Keep a decreasing stack. Discard heights no taller than the new one. Restore the first taller height before pushing the current one. Drain at 0.",
  [
    [6, 2, 5, 5, 1, 7, 0],
    [1, 2, 3, 4, 0],
    [5, 4, 3, 2, 1, 0],
    [2, 2, 2, 0],
    ...streams([1, 0], pos, 1, [0]),
  ],
  (xs) =>
    xs.slice(0, -1).map(
      (x, i) =>
        xs
          .slice(0, i)
          .reverse()
          .find((y) => y > x) ?? 0,
    ),
);
const routine = "TAKE CALL RET SEND JUMP IF STORE LOAD SUB ADD";
challenge(
  "Shared routine",
  "Use CALL to send |a| + |b| for each pair.",
  15,
  routine,
  { A: 0, B: null, C: null },
  ["NEG", "ZERO", "POS"],
  "CALL the same absolute-value routine after each TAKE. Keep the first result on C. RET resumes after CALL. A starts at zero.",
  streams([-2, 5, 3, -4], nums, 2),
  (xs) =>
    xs.flatMap((x, i) => (i % 2 ? [Math.abs(xs[i - 1]) + Math.abs(x)] : [])),
);
challenge(
  "City blocks",
  "Use nested calls to send |a − b| + |c − d| per quadruple.",
  20,
  routine,
  { A: 0, B: null, C: null },
  ["NEG", "ZERO", "POS"],
  "Take the first number before CALL. Have the distance routine take the second number, subtract, then CALL your absolute-value routine. Keep the first distance on C.",
  streams([2, 5, 7, 1], nums, 4),
  (xs) =>
    xs.flatMap((x, i) =>
      i % 4 === 3
        ? [Math.abs(xs[i - 3] - xs[i - 2]) + Math.abs(xs[i - 1] - x)]
        : [],
    ),
  () => "nested",
);
challenge(
  "Unwind",
  "Recursively count down from n. Send 1 to n on the way back.",
  13,
  "TAKE CALL RET IF DEC INC SEND STORE LOAD",
  A,
  ["ZERO"],
  "Store n in A. In the routine, return immediately at zero. Otherwise DEC A, call the routine again, then INC A and SEND. A final TAKE on empty IN ends the main program.",
  [[4], [0], ...range(16).map((n) => [n])],
  ([n]) => range(n),
  ([n]) => (n > 0 ? "recursive" : "required"),
);
challenge(
  "Echo chamber",
  "Echo up to 0, then echo in reverse. Skip 0. Use recursion.",
  13,
  "TAKE CALL RET IF PUSH POP SEND STORE LOAD",
  A,
  ["ZERO"],
  "Return at 0. STORE A before PUSH, then LOAD A to send the copy. Call the reader again before popping and sending the original.",
  [[3, 7, 2, 0], [0], ...streams([9, 0], [...pos, -2, -4], 1, [0])],
  (xs) => [...xs.slice(0, -1), ...xs.slice(0, -1).reverse()],
  (xs) => (xs.length > 1 ? "recursive" : "required"),
);
// Read valid prefix trees once in preorder. The hint and result use the
// same association of operators to children, with no answer in the hint.
export function readTree(input) {
  let i = 0;
  function read() {
    const node = { index: i, value: input[i++] };
    if (node.value === "Y" || node.value === "D")
      node.children = [read(), read()];
    return node;
  }
  return read();
}
function decodeTree(input, combine) {
  function evaluate(node) {
    return node.children ? combine(...node.children.map(evaluate)) : node.value;
  }
  return [evaluate(readTree(input))];
}
challenge(
  "Prefix",
  "Evaluate recursively. D a b means a − b.",
  14,
  "TAKE CALL RET IF PUSH POP SEND STORE SUB",
  A,
  ["LETTER"],
  "Read one token per call. Return a number directly. For D, evaluate the left child and PUSH it. Evaluate the right child into A, then POP and subtract.",
  [["D", 9, "D", 4, 2], ...treeTests("D")],
  (xs) => decodeTree(xs, (a, b) => a - b),
  ([x]) => (x === "D" ? "recursive" : "required"),
);
challenge(
  "Tree height",
  "Find the height recursively. 0 is a leaf. Y joins two trees.",
  22,
  "TAKE CALL RET IF PUSH POP SEND STORE LOAD SUB INC",
  B,
  ["ZERO", "POS", "NEG"],
  "Return zero for a leaf. Y is followed by the left tree and then the right tree. Save the left height on the stack during the right call. Return one plus the larger height.",
  [["Y", 0, "Y", "Y", 0, 0, 0], ...treeTests("Y")],
  (xs) => decodeTree(xs, (a, b) => 1 + Math.max(a, b)),
  ([x]) => (x === "Y" ? "recursive" : "required"),
);

for (const l of levels.slice(-2)) l.tree = true;

// Search missions have an immutable rack. A probe is one indirect read,
// even if the same index was already visited. Registers are free to use.
function search(name, goal, limit, ops, registers, hint, example, generate) {
  const tests = [],
    seen = new Set();
  function add(cells, input, answer, maxReads) {
    const key = JSON.stringify([cells, input]);
    if (seen.has(key)) return;
    seen.add(key);
    tests.push({ cells, input, expected: [answer], maxReads });
  }
  add(...example);
  let seed = 3187 + levels.length;
  const random = () => ((seed = (seed * 16807) % 2147483647) % 21) - 10;
  for (let n = 1; n <= 8; n++) {
    const order = range(n).map((k) => k - 4);
    for (const cells of [
      order,
      [...order].reverse(),
      Array(n).fill(0),
      ...range(5).map(() => range(n).map(random)),
    ])
      generate(cells, add);
  }
  const i = levels.length;
  levels.push({
    i,
    wing: Math.floor(i / 6),
    name,
    goal,
    limit,
    ops: ops.split(" "),
    indexed: true,
    readOnlyRack: true,
    tests,
    hint,
    conditions: ["NEG", "ZERO", "POS"],
    ram: { ...Object.fromEntries([...registers].map((k) => [k, 0])), N: null },
  });
}
const probeOps = "LOAD STORE SUB IF JUMP INC SEND";
const indexOrEnd = (a, predicate) => {
  const found = a.findIndex(predicate);
  return found < 0 ? a.length : found;
};
const binaryBudget = (n) => Math.ceil(Math.log2(n + 1));
search(
  "First match",
  "Send the first index matching IN, or N if absent.",
  12,
  "TAKE " + probeOps,
  "AB",
  "Keep the target in B. Compare each [A] with B. Stop at a match or when A reaches N.",
  [[6, 3, -2, 3, 7], [3], 1, 5],
  (cells, add) => {
    for (const x of new Set([...cells, 0, -12, 12]))
      add(
        cells,
        [x],
        indexOrEnd(cells, (v) => v === x),
        cells.length,
      );
  },
);
search(
  "Fault line",
  "Send the first i with rack[i] < rack[i − 1], or N.",
  16,
  probeOps + " ADD",
  "AB",
  "Remember the previous value on B. You have one read per cell. ADD B restores a value after SUB B.",
  [[-2, 1, 1, 5, 3, 9], [], 4, 6],
  (cells, add) =>
    add(
      cells,
      [],
      indexOrEnd(cells, (x, i) => i > 0 && x < cells[i - 1]),
      cells.length,
    ),
);
search(
  "Midpoint",
  "For indices i and j, send the value at ⌊(i + j) / 2⌋.",
  9,
  "TAKE STORE ADD HALF LOAD SEND",
  "A",
  "HALF rounds down. Add the indices, halve the sum and store this index before the only rack read.",
  [[4, 7, 9, -2, 1, 5], [1, 4], 9, 1],
  (cells, add) => {
    for (let i = 0; i < cells.length; i++)
      for (let j = i; j < cells.length; j++)
        add(cells, [i, j], cells[Math.floor((i + j) / 2)], 1);
  },
);
const binaryOps = probeOps + " ADD HALF";
search(
  "Zero crossing",
  "Sorted rack. Send the first index with value ≥ 0, or N.",
  21,
  binaryOps,
  "ABC",
  "Keep the answer between A = 0 and B = N. Test the midpoint C. A negative value moves A to C + 1. Otherwise move B to C. Stop when A equals B.",
  [[-8, -4, -1, 0, 0, 2, 7], [], 3, 3],
  (data, add) => {
    const cells = asc(data);
    for (let k = 0; k <= cells.length; k++) {
      const a = cells.map((v, i) => (i < k ? v - 12 : v + 12));
      add(a, [], k, binaryBudget(a.length));
    }
    add(
      cells,
      [],
      indexOrEnd(cells, (v) => v >= 0),
      binaryBudget(cells.length),
    );
  },
);
search(
  "Binary search",
  "Increasing rack. Send the index of IN, or N if absent.",
  27,
  "TAKE " + binaryOps,
  "ABCD",
  "Use D for the target. Search [A, B) with B initially N. Compare [C] with D once per round. Return C on equality. If the interval empties, send N.",
  [[-9, -3, 0, 2, 5, 8, 11], [8], 5, 3],
  (data, add) => {
    const cells = asc(data).map((v, i) => v + 2 * i);
    for (const x of [cells[0] - 1, ...cells.flatMap((v) => [v, v + 1])])
      add(
        cells,
        [x],
        indexOrEnd(cells, (v) => v === x),
        binaryBudget(cells.length),
      );
  },
);
search(
  "Summit",
  "Find the peak index. Values rise then fall. Either slope may be empty.",
  28,
  binaryOps + " DEC",
  "ABCD",
  "Start with A = 0 and B = N − 1. Compare the midpoint C with its right neighbor. If rising, keep the right side from C + 1. Otherwise keep the left side through C.",
  [[1, 5, 8, 12, 10, 9, 3, 0], [], 3, 6],
  (data, add) => {
    const n = data.length;
    for (let peak = 0; peak < n; peak++) {
      const cells = [...data];
      for (const sign of [-1, 1]) {
        cells[peak] = data[peak] + sign * 5;
        for (let i = peak - 1; i >= 0; i--)
          cells[i] = cells[i + 1] - 1 - (Math.abs(data[i]) % 4);
        for (let i = peak + 1; i < n; i++)
          cells[i] = cells[i - 1] - 1 - (Math.abs(data[i]) % 4);
        add([...cells], [], peak, 2 * Math.ceil(Math.log2(n)));
      }
    }
  },
);

// A permutation lists the destination of each index. Cover singleton,
// identity, reversed, long-cycle and mixed-cycle cases at every size.
function permutationSamples() {
  const unique = new Map();
  const add = (p) => unique.set(p.join(), [...p]);
  let seed = 3187;
  for (let n = 1; n <= 8; n++) {
    const p = Array.from({ length: n }, (_, i) => i);
    add(p);
    add([...p].reverse());
    add(p.map((i) => (i + 1) % n));
    add(p.map((i) => (i + 2) % n));
    for (let k = 0; k < 32; k++) {
      for (let j = n - 1; j > 0; j--) {
        seed = (seed * 16807) % 2147483647;
        const pick = seed % (j + 1);
        [p[pick], p[j]] = [p[j], p[pick]];
      }
      add(p);
    }
  }
  return [...unique.values()];
}
const samples = permutationSamples();
function permute(
  name,
  goal,
  limit,
  ops,
  registers,
  hint,
  example,
  batch,
  readOnlyRack = false,
) {
  const tests = [],
    seen = new Set();
  for (const p of [example, ...samples]) {
    const key = p.join();
    if (seen.has(key)) continue;
    seen.add(key);
    // Different starts matter for orbits, especially on fixed points.
    for (const t of batch(p))
      tests.push({ input: [], expected: [], cells: p, ...t });
  }
  const i = levels.length;
  levels.push({
    i,
    wing: Math.floor(i / 6),
    name,
    goal,
    limit,
    ops: ops.split(" "),
    indexed: true,
    permutation: true,
    readOnlyRack,
    tests,
    hint,
    conditions: ["NEG", "ZERO", "POS"],
    ram: { ...Object.fromEntries([...registers].map((k) => [k, 0])), N: null },
  });
}
const inverse = (p) => p.map((_, i) => p.indexOf(i));
function orbit(p, start) {
  const cycle = [];
  let i = start;
  do {
    cycle.push(i);
    i = p[i];
  } while (i !== start);
  return cycle;
}
function leaders(p) {
  const seen = new Set(),
    result = [];
  for (let i = 0; i < p.length; i++) {
    if (seen.has(i)) continue;
    result.push(i);
    for (const j of orbit(p, i)) seen.add(j);
  }
  return result;
}
const follow = "LOAD STORE SEND INC SUB IF JUMP";
permute(
  "Double hop",
  "Send p(p(i)) for each index i in order.",
  9,
  "LOAD STORE SEND INC SUB IF",
  "AB",
  "Cell i holds p(i). Load [A] into B, then read [B] for the second hop. Advance A after sending.",
  [2, 4, 1, 0, 3],
  (p) => [{ expected: p.map((j) => p[j]) }],
  true,
);
permute(
  "Return addresses",
  "IN lists p in order. Write i into cell p(i).",
  8,
  "TAKE STORE LOAD INC JUMP",
  "AB",
  "A counts the inputs from zero. The next input is the destination B. Store A at [B], then advance A.",
  [3, 0, 4, 2, 1],
  (p) => [
    {
      input: p,
      cells: p.map(() => null),
      final: inverse(p),
      maxWrites: p.length,
    },
  ],
);
permute(
  "Orbit",
  "Start at IN. Send the indices of its cycle once, starting there.",
  13,
  "TAKE " + follow,
  "AB",
  "Remember the start in B. Send A, then follow [A]. Finish just before you would send the start again.",
  [3, 4, 0, 2, 1],
  (p) => p.map((_, i) => ({ input: [i], expected: orbit(p, i) })),
  true,
);
permute(
  "Cycle leaders",
  "Send the smallest index of each cycle, in ascending order.",
  16,
  follow,
  "AB",
  "Try each A in order. Follow its cycle with B. A smaller index rules A out. Returning to A without finding one makes A a leader.",
  [4, 3, 2, 6, 5, 0, 1],
  (p) => [{ expected: leaders(p) }],
  true,
);
permute(
  "Cycle census",
  "Count the cycles. Use at most 2N reads and N writes.",
  22,
  follow + " SWAP",
  "ABC",
  "Scan with A. For each new cycle, increase C once and mark every visited cell with a negative value. SWAP [B] marks B and picks up its old destination in one step.",
  [1, 3, 5, 0, 4, 2],
  (p) => [
    {
      expected: [leaders(p).length],
      maxReads: 2 * p.length,
      maxWrites: p.length,
    },
  ],
);
permute(
  "Turn the tide",
  "Invert p in place. Use at most 2N writes.",
  28,
  exchange,
  "ABC",
  "Reverse each cycle one link at a time. If i points to j, SWAP i − N into cell j to recover its old successor. Skip negative cells on later scans. Finally add N back to every cell.",
  [2, 4, 3, 0, 1, 5],
  (p) => [{ final: inverse(p), maxWrites: 2 * p.length }],
);

// Dynamic programming. Each test is defined by a full answer, never by
// the order of writes. Brute-force checks in test.js use separate oracles.
function dynamic(name, goal, limit, ops, registers, hint, tests, readOnlyRack = false) {
  const i = levels.length;
  levels.push({
    i,
    wing: Math.floor(i / 6),
    name, goal, limit, hint, tests, readOnlyRack,
    indexed: true,
    dynamic: true,
    ops: ops.split(" "),
    conditions: ["NEG", "ZERO", "POS"],
    ram: { ...Object.fromEntries([...registers].map(k => [k, 0])), N: null },
  });
}

function batches(examples, generate, solve) {
  const unique = new Map();
  function add(data) {
    const key = data.join();
    if (!unique.has(key)) unique.set(key, data);
  }
  examples.forEach(add);
  generate(add);
  return [...unique.values()].map(data => ({ input: [], expected: [], ...solve(data) }));
}

function masks(add) {
  for (let n = 1; n <= 8; n++) {
    for (let mask = 0; mask < 1 << n; mask++)
      add(Array.from({ length: n }, (_, i) => (mask >> i) & 1));
  }
}

function series(add) {
  let seed = 1207;
  for (let n = 1; n <= 8; n++) {
    for (let k = 0; k < 32; k++)
      add(Array.from({ length: n }, () => {
        seed = (seed * 16807) % 2147483647;
        return (seed % 19) - 9;
      }));
  }
}

dynamic(
  "Hot streak",
  "Replace each 1 with the run length ending there. Keep zeros.",
  10,
  "LOAD STORE INC SUB IF",
  "AB",
  "Keep a counter in B. Increase it on a 1. On a zero, the value you just loaded resets B for free.",
  batches([[1, 1, 0, 1, 1, 1, 0, 1]], masks, cells => {
    let count = 0;
    const final = cells.map(x => (count = x ? count + 1 : 0));
    return { cells, final, maxWrites: cells.length };
  }),
);
dynamic(
  "Stepping stones",
  "Count paths from cell 0 to each cell. Jump 1 or 2. Zeros are blocked.",
  15,
  exchange,
  "ABC",
  "There is one way to start on cell 0. A blocked cell contributes zero paths. Otherwise add the counts from one and two cells back. Keep those counts in B and C, then slide them forward.",
  batches([[1, 1, 1, 0, 1, 1, 1, 1]], add => masks(a => { if (a[0]) add(a); }), cells => {
    const final = [1];
    for (let i = 1; i < cells.length; i++)
      final.push(cells[i] ? final[i - 1] + (final[i - 2] ?? 0) : 0);
    return { cells, final, maxWrites: cells.length };
  }),
);
dynamic(
  "Night shift",
  "For each prefix, store the best sum of nonadjacent cells. Picking none is allowed.",
  17,
  exchange,
  "ABC",
  "B is the best total so far, C the best before the last cell. Skip today's shift for B or take it for C plus today's pay. Keep the larger total, then move yesterday's B into C.",
  batches([[4, 5, 4, -2, 6, 8, 3], [-5, -2, -6], [0], [8, 1, 1, 8]], series, cells => {
    const final = [];
    for (const x of cells)
      final.push(Math.max(final.at(-1) ?? 0, x + (final.at(-2) ?? 0)));
    return { cells, final, maxWrites: cells.length };
  }),
);
dynamic(
  "Best stretch",
  "Send the largest sum of a nonempty contiguous segment. Use at most N reads.",
  22,
  traverse + " SEND",
  "ABC",
  "Initialize both records from cell 0. B is the best segment ending here. Discard its previous sum if negative, then add the new value. C is the best B seen anywhere. An all-negative rack still needs one element.",
  batches([[-4, 3, -1, 5, -9, 6], [-8, -2, -7], [-6], [0], [2, -3, 5, -6, 9]], series, cells => {
    let ending = cells[0], best = ending;
    for (const x of cells.slice(1)) {
      ending = Math.max(0, ending) + x;
      best = Math.max(best, ending);
    }
    return { cells, expected: [best], maxReads: cells.length };
  }),
  true,
);
dynamic(
  "Cut to size",
  "Cell i pays for length i. Maximize each price by cutting. Use at most N − 1 writes.",
  28,
  traverse,
  "ABCD",
  "Cell 0 is worth 0. Work from short to long. Start with the uncut price in D. Try splitting A into B and A − B. Both shorter lengths already hold their best revenues. Write the winner once.",
  batches([[0, 2, 5, 7, 8, 10, 13, 14], [0, 3], [0, 0, 0, 0], [0, 1, 3, 9, 27], [0, 4, 5, 6, 7]], add => {
    series(a => { if (a.length < 8) add([0, ...a.map(x => x + 9)]); });
  }, cells => {
    const final = [0];
    for (let i = 1; i < cells.length; i++)
      final.push(Math.max(...cells.slice(1, i + 1).map((price, k) => price + final[i - k - 1])));
    return { cells, final, maxWrites: cells.length - 1 };
  }),
);
dynamic(
  "Knapsack",
  "IN gives (weight, value) pairs. Maximize value for each capacity i. Use each item once at most.",
  25,
  "TAKE " + traverse,
  "ABCD",
  "Cell i holds the best value for a total weight of at most i. For weight B and value C, compare cell A with C plus cell A − B. Visit capacities from high to low so the same item cannot be packed twice.",
  batches([[7, 2, 3, 3, 4, 4, 5, 5, 8], [5, 2, 7], [6, 2, 5, 2, 5], [1, 2, 9], [0, 1, 4], [4, 4, 7, 2, 4, 2, 4]], add => {
    series(a => {
      for (const capacity of [a.length - 1, 7])
        add([capacity, ...a.flatMap((x, i) => [1 + (Math.abs(x) % 6), 1 + Math.abs(a[(i + 1) % a.length])])]);
    });
  }, ([capacity, ...input]) => {
    const cells = Array(capacity + 1).fill(0);
    let final = [...cells];
    for (let k = 0; k < input.length; k += 2) {
      const w = input[k], v = input[k + 1];
      final = final.map((best, i) => i < w ? best : Math.max(best, v + final[i - w]));
    }
    return { input, cells, final };
  }),
);

// Each cell points to one successor. A walk consists of a (possibly
// empty) tail followed by a cycle. Unrelated cells must be preserved.
function walk(cells, start) {
  const path = [];
  let i = start;
  while (!path.includes(i)) {
    path.push(i);
    i = cells[i];
  }
  return { path, entry: i, depth: path.indexOf(i) };
}

function links(name, goal, limit, ops, registers, hint, sample, solve, writable = false) {
  const tests = [], seen = new Set();
  function add(cells, start, hops) {
    const route = walk(cells, start);
    const result = solve(cells, route, hops);
    if (!result) return;
    const t = { input: [start], cells, expected: [], ...result };
    const key = cells.join() + ":" + t.input.join();
    if (seen.has(key)) return;
    seen.add(key);
    tests.push(t);
  }
  add(...sample);
  let seed = 439;
  function pick(n) {
    seed = (seed * 16807) % 2147483647;
    return seed % n;
  }
  for (let n = 1; n <= 8; n++) {
    // Every possible combination of tail and cycle lengths, including
    // fixed points, full cycles and walks with unreachable nodes.
    for (let size = 1; size <= n; size++) {
      for (let depth = 0; depth < size; depth++) {
        for (let trial = 0; trial < 3; trial++) {
          const order = Array.from({ length: n }, (_, j) => j);
          for (let j = n - 1; j > 0; j--) {
            const k = pick(j + 1);
            [order[k], order[j]] = [order[j], order[k]];
          }
          const cells = order.map(() => pick(n));
          for (let j = 0; j < size; j++)
            cells[order[j]] = order[j + 1 < size ? j + 1 : depth];
          add(cells, order[0], [0, pick(n + 1), 2 * n + pick(n)][trial]);
        }
      }
    }
  }
  const i = levels.length;
  levels.push({
    i, wing: Math.floor(i / 6), name, goal, limit, tests, hint,
    indexed: true, linked: true, readOnlyRack: !writable,
    ops: ops.split(" "),
    conditions: ["NEG", "ZERO", "POS"],
    ram: { ...Object.fromEntries([...registers].map(k => [k, 0])), N: null },
  });
}

const chase = "TAKE LOAD STORE SUB IF JUMP";
links(
  "Relay",
  "IN gives a start and k. Follow k links and send the landing index.",
  13,
  chase + " DEC SEND",
  "AB",
  "Cell i holds the next index. Store the start in A and k in B. LOAD [A] followed by STORE A moves one hop. Zero hops leave A unchanged.",
  [[3, 5, 1, 2, 4, 3], 0, 7],
  (cells, { path, depth }, k) => {
    const period = path.length - depth;
    const at = k < depth ? k : depth + (k - depth) % period;
    return { input: [path[0], k], expected: [path[at]], maxReads: k };
  },
);
links(
  "Root depth",
  "From IN, count the links to a node pointing to itself. Send that count.",
  14,
  chase + " ADD INC SEND",
  "AB",
  "A root points to itself. Compare [A] with A before counting a hop. Add A back to the difference to recover the next index without another read.",
  [[2, 1, 5, 1, 3, 4], 0],
  (cells, { path, depth }) => path.length === depth + 1
    ? { expected: [depth], maxReads: cells.length } : null,
);
links(
  "Shortcut",
  "Point every node on the path from IN directly to its root. Leave all others alone.",
  21,
  chase + " ADD SWAP",
  "AB",
  "Keep the start in A and walk B to the self-pointing root. Walk from A again. SWAP [A] writes the root while retrieving the old link for the next hop.",
  [[3, 2, 4, 1, 4, 3, 5], 0],
  (cells, { path, entry, depth }) => {
    if (path.length !== depth + 1) return null;
    const final = [...cells];
    for (const i of path) final[i] = entry;
    return { final, maxWrites: cells.length - 1 };
  },
  true,
);
links(
  "Trail markers",
  "From IN, send each index until the first repeat. Omit the repeat. You may mark cells.",
  17,
  chase + " SEND",
  "AB",
  "All original links are nonnegative. Save a link in B, then subtract N from it and write it back. A negative link means you have already sent this index.",
  [[3, 5, 1, 2, 4, 2], 0],
  (cells, { path }) => ({ expected: path, maxReads: cells.length + 1 }),
  true,
);
links(
  "Period",
  "From IN, send the length of the cycle you reach. Ignore the path leading to it.",
  23,
  chase + " INC DEC SEND",
  "ABC",
  "After N hops you must be inside the cycle. Save that index. Count the hops until you return to it, taking at least one hop even on a self-loop.",
  [[4, 3, 0, 1, 6, 5, 3], 2],
  (cells, { path, depth }) => ({ expected: [path.length - depth], maxReads: 2 * cells.length }),
);
links(
  "Tortoise and hare",
  "From IN, send the first index visited twice. The links are read-only.",
  30,
  chase + " SEND",
  "ABC",
  "Keep the start in C. Move A one hop and B two hops per round until they meet. Reset A to C. Now move both one hop per round. Their first meeting in this phase is the answer. Check before moving.",
  [[2, 4, 6, 5, 3, 1, 3, 6], 0],
  (cells, { entry }) => ({ expected: [entry], maxReads: 5 * cells.length }),
);

// Display numbers are permanent. Each gate names the final missions of
// the prerequisite wings. Within a wing, complete missions in sequence.
const after = {
  Orientation: [],
  Arithmetic: [6],
  Logic: [6],
  "Data handling": [6],
  Sorting: [18, 24],
  Sequences: [12, 18],
  "Number theory": [12, 18],
  "Indexed memory": [18, 24],
  "Array sorting": [30, 48],
  Stacks: [18, 24],
  Procedures: [36, 60],
  Search: [30, 48],
  Permutations: [54, 72],
  "Dynamic programming": [36, 48, 60],
  "Linked structures": [54, 72],
};
for (const l of levels)
  l.requires = l.i % 6 ? [l.i - 1] : after[wings[l.wing]].map((n) => n - 1);

export function missingWings(wing, solved) {
  return after[wings[wing]]
    .filter((end) => levels.slice(end - 6, end).some((l) => !solved[l.i]))
    .map((end) => wings[end / 6 - 1]);
}

export function available(l, solved) {
  if (!l) return false;
  if (solved[l.i]) return true; // Keep earned replays from early releases.
  return !missingWings(l.wing, solved).length &&
    levels.slice(l.wing * 6, l.i).every((x) => solved[x.i]);
}
