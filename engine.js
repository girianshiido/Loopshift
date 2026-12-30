export const memory = ["STORE", "LOAD", "SWAP", "INC", "DEC", "ADD", "SUB"];
export const branches = ["JUMP", "IF", "REPEAT"];
export function validate(code, level) {
    if (!code.some((c) => c.op))
        return { line: 0, message: "Add an instruction first." };
    if (code.length > level.limit)
        return { line: level.limit, message: "Line limit exceeded." };
    for (const [line, c] of code.entries()) {
        if (!c.op)
            continue;
        const fail = (message) => ({ line, message });
        if (!level.ops.includes(c.op))
            return fail("Unavailable instruction.");
        if (memory.includes(c.op) &&
            (!c.table || !Object.hasOwn(level.ram, c.table)))
            return fail("Choose a table.");
        if (c.op === "IF" && !level.conditions.includes(c.cond || ""))
            return fail("Choose a condition.");
        if (branches.includes(c.op)) {
            const t = code.findIndex((x) => x.id === c.target);
            if (t < 0)
                return fail("Choose a target line.");
            if (c.op === "REPEAT" && (t >= line || ![2, 3, 4, 5].includes(c.n)))
                return fail("Repeat from an earlier line.");
        }
    }
}
// Normalize the instruction pointer once per transition. Blank rows are
// addresses, not operations, even inside a counted loop.
function executable(code, pc) {
    while (pc < code.length && !code[pc].op)
        pc++;
    return pc;
}
export function start(level, code = []) {
    return {
        pc: executable(code, 0),
        steps: 0,
        read: 0,
        out: [],
        hand: null,
        ram: { ...level.ram },
        loops: {},
        error: "",
        done: false,
        place: "home",
        last: -1,
    };
}
export function step(code, test, prev) {
    if (prev.error || prev.done)
        return prev;
    const s = {
        ...prev,
        ram: { ...prev.ram },
        loops: { ...prev.loops },
        last: prev.pc,
    };
    const { input, expected } = test;
    const fail = (msg) => {
        s.error = msg;
        return s;
    };
    function finish() {
        if (s.read !== input.length)
            return fail("Samples left at IN.");
        if (s.out.length < expected.length)
            return fail("Missing output · expected " + expected[s.out.length] + ".");
        s.done = true;
        return s;
    }
    s.pc = s.last = executable(code, s.pc);
    const c = code[s.pc];
    if (!c || (c.op === "TAKE" && s.read === input.length))
        return finish();
    if (++s.steps > 4000)
        return fail("Step limit reached. Check your loops.");
    const { op, table: t = "", cond } = c, a = s.ram[t], h = s.hand;
    const dest = code.findIndex((x) => x.id === c.target);
    if (!["TAKE", "LOAD", "INC", "DEC", "JUMP", "REPEAT", "SWAP"].includes(op) &&
        h === null)
        return fail("Milo’s paws are empty.");
    if (memory.includes(op)) {
        s.place = t;
        if (a == null && !["STORE", "SWAP"].includes(op))
            return fail("Table " + t + " is empty.");
        if (["ADD", "SUB", "INC", "DEC"].includes(op) &&
            (typeof a !== "number" ||
                (["ADD", "SUB"].includes(op) && typeof h !== "number")))
            return fail("Numbers only.");
    }
    s.pc++;
    switch (op) {
        case "TAKE":
            s.hand = input[s.read++];
            s.place = "in";
            break;
        case "SEND":
            s.out = [...s.out, h];
            s.hand = null;
            s.place = "out";
            if (expected[prev.out.length] !== h)
                return fail("Expected " +
                    (expected[prev.out.length] ?? "no more samples") +
                    ", got " +
                    h +
                    ".");
            break;
        case "LOAD":
            s.hand = a;
            break;
        case "STORE":
            s.ram[t] = h;
            break;
        case "SWAP":
            s.ram[t] = h;
            s.hand = a;
            break;
        case "ADD":
            s.hand = Number(h) + Number(a);
            break;
        case "SUB":
            s.hand = Number(h) - Number(a);
            break;
        case "INC":
        case "DEC":
            s.hand = s.ram[t] = Number(a) + (op === "INC" ? 1 : -1);
            break;
        case "JUMP":
            s.pc = dest;
            break;
        case "IF":
            if (cond === "ZERO"
                ? h === 0
                : cond === "NEG"
                    ? Number(h) < 0
                    : cond === "POS"
                        ? Number(h) > 0
                        : typeof h === "string")
                s.pc = dest;
            break;
        case "REPEAT": {
            // End of a counted block. The first pass has already run.
            const remaining = (s.loops[s.last] ?? c.n) - 1;
            if (remaining) {
                s.loops[s.last] = remaining;
                s.pc = dest;
            }
            else
                delete s.loops[s.last];
            break;
        }
    }
    s.pc = executable(code, s.pc);
    for (const i of Object.keys(s.loops).map(Number)) {
        const from = code.findIndex((x) => x.id === code[i].target);
        if (s.pc < from || s.pc > i)
            delete s.loops[i];
    }
    if (typeof s.hand === "number" && !Number.isSafeInteger(s.hand))
        return fail("Number too large.");
    return s.pc === code.length ? finish() : s;
}
export function run(code, level, test) {
    let s = start(level, code);
    const invalid = validate(code, level);
    if (invalid)
        return { ...s, error: invalid.message, last: invalid.line };
    while (!s.done && !s.error)
        s = step(code, test, s);
    return s;
}
