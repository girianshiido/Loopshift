export const memory = ["STORE", "LOAD", "SWAP", "INC", "DEC", "ADD", "SUB"];
const writes = ["STORE", "SWAP", "INC", "DEC"];
export function writable(op) {
    return writes.includes(op);
}
// Equality is an ordinary conditional branch with a read-only operand.
export function usesOperand(c) {
    return memory.includes(c.op) || (c.op === "IF" && c.cond === "EQ");
}
export const branches = ["JUMP", "IF", "REPEAT", "CALL"];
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
        if (usesOperand(c) &&
            (!c.table || !Object.hasOwn(level.ram, c.table)))
            return fail("Choose a table.");
        if (c.indirect &&
            (!level.indexed || !usesOperand(c) || c.table === "N"))
            return fail("Choose an index register.");
        if (c.indirect && level.readOnlyRack && writable(c.op))
            return fail("The rack is read-only.");
        if (c.table === "N" && writable(c.op))
            return fail("N is read-only.");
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
export function start(level, code = [], test) {
    const ram = { ...level.ram };
    if (test?.cells) {
        ram.N = test.cells.length;
        test.cells.forEach((v, i) => (ram["@" + i] = v));
    }
    return {
        pc: executable(code, 0),
        steps: 0,
        read: 0,
        out: [],
        hand: null,
        ram,
        writes: 0,
        reads: 0,
        inspected: 0,
        readOnlyRack: !!level.readOnlyRack,
        hasStack: level.ops.includes("PUSH"),
        stack: [],
        frames: [],
        called: false,
        nested: false,
        recursed: false,
        loops: {},
        error: "",
        done: false,
        place: "home",
        last: -1,
    };
}
// Resolve on every execution, before any mutation (including SWAP).
export function address(c, ram) {
    const t = c.table || "";
    if (!c.indirect)
        return { key: t };
    const i = ram[t];
    if (typeof i !== "number" || !Number.isSafeInteger(i))
        return { key: "", error: t + " must hold an integer index." };
    if (i < 0 || i >= Number(ram.N))
        return {
            key: "",
            error: t + " = " + i + " · valid indices 0–" + (Number(ram.N) - 1) + ".",
        };
    return { key: "@" + i };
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
        if (s.frames.length)
            return fail("Missing RET before the end.");
        if (!test.free && s.stack.length)
            return fail("Empty the stack before finishing.");
        if (test.calls && !s.called)
            return fail("Use CALL and RET.");
        if (test.calls === "nested" && !s.nested)
            return fail("Call a second routine from the first.");
        if (test.calls === "recursive" && !s.recursed)
            return fail("Call the same routine recursively.");
        if (!test.free && s.read !== input.length)
            return fail("Samples left at IN.");
        if (!test.observeOut && s.out.length < expected.length)
            return fail("Missing output · expected " + expected[s.out.length] + ".");
        if (test.final) {
            for (const [i, v] of test.final.entries()) {
                if (s.ram["@" + i] !== v)
                    return fail("Cell " +
                        i +
                        " · expected " +
                        v +
                        ", found " +
                        (s.ram["@" + i] ?? "empty") +
                        ".");
            }
        }
        s.done = true;
        return s;
    }
    s.pc = s.last = executable(code, s.pc);
    const c = code[s.pc];
    if (!c || (c.op === "TAKE" && s.read === input.length))
        return finish();
    if (++s.steps > 4000)
        return fail("Step limit reached. Check your loops.");
    const { key: t, error } = usesOperand(c) ? address(c, s.ram) : { key: "" };
    if (error)
        return fail(error);
    const { op, cond } = c, a = s.ram[t], h = s.hand;
    const dest = code.findIndex((x) => x.id === c.target);
    if (![
        "TAKE",
        "LOAD",
        "INC",
        "DEC",
        "JUMP",
        "REPEAT",
        "SWAP",
        "POP",
        "CALL",
        "RET",
    ].includes(op) &&
        !(op === "IF" && (cond === "EMPTY" || cond === "END")) &&
        h === null)
        return fail("Milo’s paws are empty.");
    if (usesOperand(c)) {
        if (t === "N" && writable(op))
            return fail("N is read-only.");
        // Registers travel with Milo. Only an access to the rack requires walking.
        if (!test.cells || c.indirect)
            s.place = t;
        if (a == null && !["STORE", "SWAP"].includes(op))
            return fail((c.indirect ? "Cell " + t.slice(1) : "Table " + t) + " is empty.");
        if (["ADD", "SUB", "INC", "DEC"].includes(op) &&
            (typeof a !== "number" ||
                (["ADD", "SUB"].includes(op) && typeof h !== "number")))
            return fail("Numbers only.");
        if (c.indirect && s.readOnlyRack && writable(op))
            return fail("The rack is read-only.");
        if (c.indirect && op !== "STORE") {
            if (test.maxReads !== undefined && s.reads >= test.maxReads)
                return fail("Rack read limit reached (" + test.maxReads + ").");
            s.reads++;
            s.inspected |= 1 << Number(t.slice(1));
        }
        if (c.indirect && writable(op)) {
            if (test.maxWrites !== undefined && s.writes >= test.maxWrites)
                return fail("Array write limit reached (" + test.maxWrites + ").");
            s.writes++;
        }
    }
    s.pc++;
    switch (op) {
        case "TAKE":
            // Online insertion: the previous prefix must already be in order.
            if (test.online && s.read) {
                const prefix = input
                    .slice(0, s.read)
                    .sort((a, b) => Number(a) - Number(b));
                if (prefix.some((v, i) => s.ram["@" + i] !== v))
                    return fail("Sort the first " + s.read + " cells before TAKE.");
            }
            s.hand = input[s.read++];
            s.place = "in";
            break;
        case "SEND":
            s.out = [...s.out, h];
            s.hand = null;
            s.place = "out";
            if (!test.observeOut && expected[prev.out.length] !== h)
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
        case "HALF":
            if (typeof h !== "number")
                return fail("Numbers only.");
            s.hand = Math.floor(h / 2);
            break;
        case "PUSH":
            if (s.stack.length >= 64)
                return fail("Stack full (64 samples).");
            s.stack = [...s.stack, h];
            s.hand = null;
            s.place = "stack";
            break;
        case "POP":
            if (!s.stack.length)
                return fail("Stack empty. Check IF EMPTY.");
            s.hand = s.stack.at(-1);
            s.stack = s.stack.slice(0, -1);
            s.place = "stack";
            break;
        case "CALL": {
            if (s.frames.length >= 64)
                return fail("Call depth 64. Check the base case.");
            const entry = executable(code, dest);
            s.called = true;
            s.nested ||= s.frames.some((f) => f.entry !== entry);
            s.recursed ||= s.frames.some((f) => f.entry === entry);
            // A subroutine has private REPEAT counters, even during recursion.
            s.frames = [
                ...s.frames,
                { resume: executable(code, s.pc), entry, loops: s.loops },
            ];
            s.loops = {};
            s.pc = entry;
            break;
        }
        case "RET": {
            const frame = s.frames.at(-1);
            if (!frame)
                return fail("RET without CALL.");
            s.frames = s.frames.slice(0, -1);
            s.loops = { ...frame.loops };
            s.pc = frame.resume;
            break;
        }
        case "JUMP":
            s.pc = dest;
            break;
        case "IF":
            if (cond === "END"
                ? s.read === input.length
                : cond === "EQ"
                    ? h === a
                    : cond === "EMPTY"
                ? s.stack.length === 0
                : cond === "ZERO"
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
    let s = start(level, code, test);
    const invalid = validate(code, level);
    if (invalid)
        return { ...s, error: invalid.message, last: invalid.line };
    while (!s.done && !s.error)
        s = step(code, test, s);
    return s;
}
