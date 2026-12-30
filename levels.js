export const wings = [
  "Orientation",
  "Arithmetic",
  "Logic",
  "Data handling",
  "Sorting",
  "Sequences",
  "Number theory",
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
    requires: !i
      ? []
      : i % 6
        ? [i - 1]
        : [wing === 5 ? 8 : wing === 6 ? 11 : 5],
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
