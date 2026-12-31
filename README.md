# Loopshift

[Play Loopshift](https://girianshiido.github.io/Loopshift/) · English · v1.12.0

A programming puzzle game starring Milo, the last scientist on shift. Build a program by dragging blocks into the editor. Tap a table or line to bind a reference. Run the program, step through it in either direction or use the lightning bolt to check all batches instantly.

## Campaign

Complete every mission of each prerequisite wing. One star per mission is enough. The map shows the remaining requirements. Previously solved missions can always be replayed.

| Finish | Opens |
| --- | --- |
| Orientation | Arithmetic, Logic, Data handling |
| Arithmetic + Logic | Sequences, Number theory |
| Logic + Data handling | Sorting, Indexed memory, Stacks |
| Sorting + Indexed memory | Array sorting, Search |
| Sequences + Stacks | Procedures |
| Sequences + Array sorting | Dynamic programming |
| Array sorting + Search | Permutations, Linked structures |
| Logic + Indexed memory | Strings |
| Strings | Finite automata |
| All 17 research wings | Master lab |

## Version 1.12.0 — The final shift

The **Master lab** opens only after all 102 research missions are cleared. Four sequential synthesis challenges bring the campaign to **106 missions**, **318 stars**, **318 progressive hints**, and **29,121 deterministic test batches**. The seven original music themes remain in use; the Master lab has its own golden lighting, badge and animated monitor.

| Mission | Synthesis | Cases | Line cap | Size target |
| --- | --- | ---: | ---: | ---: |
| 103 Two become one | Two-pointer merge of sorted runs, including empty runs and duplicates | 185 | 36 | 28 |
| 104 The popular choice | Indirect histogram and deterministic mode selection | 187 | 29 | 25 |
| 105 Link the labs | Disjoint-set union, shared root lookup and component count | 183 | 28 | 20 |
| 106 Signal restored | Levenshtein distance, one-row dynamic programming with mixed letter/number memory | 291 | 55 | 48 |

The final four have independently checked output oracles, hand-picked boundary cases and attainable three-star targets. The merge has a linear read budget; the histogram has a linear access/write budget; network merges are limited to one parent write per successful union. Correct programs are not required to match the reference code. No new instruction, machine rule or core mission has changed.

Finishing the campaign triggers a short animated epilogue with Milo and a live career summary (missions, stars, size and speed records). The map retains a **Finale · Career** entry, so the ending is always replayable. Players can keep optimizing solved missions or enter Free lab. Completion is derived from existing save records, including legacy clearances, so there is no separate completion flag or save migration. Older saves retain their 102 mission IDs, programs, stars, archives and hint progress.

## Version 1.11.0 — Pedagogical certification

All 102 missions have 363 additional targeted cases (28,275 total). The [mission-by-mission certification matrix](CERTIFICATION.md) records each objective, original and revised test counts, line cap, and regenerated three-star goals in the actual teaching order. Original examples and cases are maintained. The expanded suites cover longer inputs, ties, reset cases, empty words, reversed indices, and larger racks; three previously accepted incomplete programs now fail. High ground and Orderly pairs permit longer alternate strategies without inflating the size-star target. Diagrams adapt to the larger permutations and linked structures.

Revision 6 backs up previous records in the save, recertifies saved best programs against the changed suite, and preserves mission clearance if a record cannot be verified. Valid updated records retain independently earned optimization stars as applicable; obsolete cached test reports are discarded, not compared to the new suite. A previous best can be restored as a separate draft from Optimization when the mission needs recertification. No mission IDs, unlock rules, instruction semantics, music, or hint progression changed.

## Version 1.10.0 — Progressive hints

Every one of the 102 missions has three individually curated stages, from a brief **Nudge** to an algorithmic **Strategy** and a block-oriented **Implementation** note. Open the lightbulb to see the first stage, then explicitly reveal more only if needed. Previously revealed stages can be revisited without revealing additional guidance. The last unlocked stage is restored when revisiting a mission or reopening a saved game; new saves start with no revealed stages. Hint progress is isolated per campaign and is included in save exports, not shared programs.

Hints never insert code, change certification, alter the program or affect stars. They do not leak across campaigns or from free lab, which retains its experiment setup button. Tree diagrams and automaton transition tables are case specifications and remain available at every hint stage. The first-day tutorial may spell out its two blocks; later implementation hints offer practical instructions without a complete numbered listing. All content is available offline.

## Version 1.9.0 — Laboratory wings

All 17 campaign wings have a distinct visual identity: themed ambient lighting, an emblem in the room and mission header, a subtle cabinet/rack finish, and a small animated display on the existing laboratory monitor. The 16 specialist rooms add original AI-generated scientific apparatus (a mechanical adding machine, relays, a sample sorter, clockwork, modular wheel, memory arrays, trays, gears, optical search instrument, carousel, dynamic-programming board, linked nodes, letterpress and automaton). Orientation keeps the original cozy laboratory. Free lab and title retain their neutral look.

The mission map displays the corresponding miniature apparatus and colour for each wing, including locked wings, without changing access conditions. Instruction colours, IN/OUT labels, samples, read/write/watchpoint indicators, success/failure and star colours do not depend on the wing. Geometry and animation paths are unchanged. Apparatus is decorative, behind all interactive scene elements; it never creates an extra table or modifies the VM. Monitor animations respect reduced motion and skip drawing when hidden.

The transparent atlas is a single 1024 × 1024 WebP in the offline shell. There are no additional network services or visual assets loaded on mission changes.

## Version 1.8.0 — Program exchange

Use the share icon in the editor (or Solutions → Share / import) to export any solution, the current experiment or its pinned baseline. Copy a share link, use the device's share sheet where supported, download a `.loopshift.json` file, or copy a numbered, human-readable listing. Links embed the program in the URL fragment; there is no server-side upload. A long program or experiment may exceed the 12,000-character URL limit; use the file instead.

Use Import program on the title screen, or the Import tab in the editor, to preview a file or pasted link/JSON. Shared links open the same preview. Mission exports carry a stable mission ID; visible line numbers encode branch destinations, including empty rows. Register aliases and comments are preserved. Imports create independent drafts in the selected eligible campaign (or fill its untouched first slot); locked missions and six-solution limits are respected. Test the imported program to earn stars normally. Files do not contain scores, other solutions, campaign names or progress.

Free lab exports also contain register values, IN and rack cases, expected outcomes, and read/write limits. Open in a temporary laboratory without touching the saved experiment, or explicitly import into the saved free lab after optionally backing up the old experiment. Temporary experiments can be edited, benchmarked and exported. The original comparison baseline is not overwritten unless the saved laboratory is explicitly replaced.

The editor also retains its scroll position when selecting blank lines, modifying operands, or redrawing rows. Intentional navigation to the active instruction still scrolls when necessary.

## Version 1.7.0 — Performance comparison

Open **Solutions → Compare** (or Optimization → Compare) after saving at
least two solution slots. Choose any two, including unfinished drafts. Both
programs are profiled afresh on the identical mission cases; switching
selections reuses complete profiles only in the open comparison dialog.

- Paired bars show blocks, total charged VM steps, rack reads and writes,
  and peak stack/call depth where available. Costs are calculated on the
  intersection of successful cases. Invalid or failing programs are not
  ranked as faster merely because they stopped early.
- The interactive curve groups results by IN length, rack length, or test
  order. Select mean or worst observed cost, the metric, and any plotted
  group; inspect exact underlying test data and both execution costs below.
  A table exposes the exact plotted data. These are measured results for
  the test corpus, not complexity proofs or device timing benchmarks.
- In the **free lab**, open Experiment report → **Pin baseline** to snapshot
  the current program. Edit the working program and open Compare. Both
  versions run on the current experiment settings, including any revised
  inputs, rack or goals. When OUT is being observed rather than checked,
  differing observable outputs (and in fully exploratory runs, racks and
  input consumption) are excluded. Replace the baseline explicitly from the
  comparison. It is included in local saves and JSON backups.
- Comparing does not switch the active solution, reset the execution trace,
  award stars or replace records. It can be cancelled at any time.

The title infinity mark uses an explicit bounded vector shadow, not a
composited drop-shadow filter. The surrounding letters have separate layout
boxes, preventing the zoom-dependent overlap with the p. The solution
signature now accounts for IF EQ's direct/indirect comparison operand;
revision-4 cached EQ results are trusted only if they match a certified
record. All original campaign progress and programs are retained.

## Version 1.6.0 — Strings and finite automata

Twelve new missions expand the campaign to 102 missions and 306 stars.
Letters are individual A–Z samples, and a word is an ordered stream (or a
read-only rack) of such samples. No new instruction block is needed:

- **IF EQ A** compares the held sample with table/register A. **IF EQ [A]**
  compares it with the cell indexed by A; it counts as one rack read, even
  if the comparison is false. Both values are preserved. An empty operand
  or empty paws is an error. Numbers and letters are never coerced.
- **IF END** jumps if no samples remain at IN, without consuming a sample
  or changing the held value. It works even with empty paws. Existing
  TAKE-on-empty termination and IF EMPTY (data stack) are unchanged.
- Choose EQ's operand and destination directly in the lab/editor.
  The free lab supports both conditions and accepts quoted words such as
  `"MILO"`, expanded into four character samples. `""` is the empty word.
  A register still holds at most one sample, and all existing limits apply.

**Strings (91–96):** Letter swap, Letter census, Stutter filter, Hamming
distance, Run-length code, Looking glass (palindrome). **Finite automata
(97–102):** Even signal, Tail code, Overlapping signals, Three phases,
Divisible by three, Universal automaton. The final mission runs any supplied
3-state binary DFA using a read-only transition/acceptance table, with a
strict read budget. Its hint displays the current machine's transition table.
The earlier 90 missions, their IDs, scores, drafts and recorded solutions
are unchanged. Both new wings use existing music themes.

## Version 1.5.0 — Register aliases and comments

The speech-bubble button in the editor opens **Annotations**. Give each
available table/register a unique optional identifier (for example
`pivot`, `index`, or `sum`; 1–12 characters, letters/digits/underscores,
starting with a letter). The original address remains visible in the
laboratory and unchanged inside the VM; indirect operands show `[index]`
when that register is called index. N stays read-only. Add or edit a comment
on any line (up to 140 characters), directly from the line's note icon or
from the annotation panel. Existing notes are clickable. Blank comment
lines are visual section markers; they are valid jump destinations and
execute exactly like other blank rows, consuming no blocks or steps. They
occupy an address, remain during automatic gap removal, and move with the
annotated instruction/marker rather than being silently overwritten.
Delete an instruction with its comment, or edit the comment to clear only
the note. Annotation-only edits and undo/redo keep the current test report,
trace, stars and certification. Names and notes are stored per solution
and copied on duplication. The independent free lab supports them too;
campaign and lab backups migrate automatically.

## Version 1.4.0 — Multiple solutions

Use the numbered solution switcher in the program header of any campaign
mission. Each mission supports six named solution slots. New creates an empty
program; Duplicate current copies the selected program and its last test result.
Switch, rename or delete a slot without editing the other programs. A full test
suite records the passed cases, block count and total steps for that exact
program; editing it invalidates stale results. Optimization records and stars
are shared across slots and never decrease when a slot is deleted. Open
shortest/fastest from the optimization panel selects a saved matching program
or opens a new slot without overwriting the current one. Revision-2 saves are
migrated without changing any unlocks or scores; distinct saved record programs
are added as slots on the first visit to a mission. Campaign JSON backups
include all slots. The free lab remains independent.

## Version 1.3.0 — free laboratory

Open **Free lab** from the title or use [the direct link](https://girianshiido.github.io/Loopshift/?lab). All 17 instructions are available, independently of campaign progress, with 96 numbered rows. The pencil opens experiment setup: define 1–8 cases with up to 128 inputs, 1–16 rack cells, starting registers A–D shared across cases, read-only memory, optional expected output and final rack, and optional read/write budgets. Use signed safe integers, single A–Z letters, or a dot for empty rack cells/registers. An unchecked output target means observe actual output; a checked empty target means no output is allowed. Rack goals must have the same length as the initial rack. The length N is read-only. Duplicate cases, shuffle or randomize racks, and edit the data without changing your code.

Run animates the selected case; the lightning bolt runs all cases and displays the same detailed report, including actual outputs, current racks, access counts, stack peaks and instruction heatmap. The stack button inspects the data/return stacks, and the memory view shows initial/current/expected cells. Finishing with unused inputs or values on the data stack is allowed in free experiments; CALLs must still return, and normal VM errors and the 4,000-instruction/64-stack limits still apply. No stars or unlocks are awarded. Clear code from the experiment report (undoable).

The free lab automatically saves one draft and its setup separately from the three campaign slots. Setup includes JSON backup/restore. Conflicting or malformed local data is never silently overwritten; export the unreadable draft before replacing it with a valid backup. Reset restores the initial data, not the editor. Editing data or code invalidates execution results.

## Version 1.2.0 — test reports and optimization

- The lightning bolt checks every test, including when some fail. The progress can be cancelled with Reset; editing or changing missions cancels stale work. Only a fully successful suite earns clearance or updates scores.
- The result button opens the test report. Browse failed, slowest or all cases and inspect any result in the laboratory, with a complete rewindable trace of just that case. Before checking, tap the test number to choose any case directly; First and Last are one-tap shortcuts inside the picker.
- The Lines tab counts charged executions per instruction across the whole suite, including failing cases. Enable the optional editor heatmap or tap a line to jump to it. The optimization dialog compares the current certified program with personal bests and targets.
- Mission map filters: All, Next (accessible unfinished missions) and Optimize (cleared missions with stars remaining). Total and wing star counts reflect the same existing score thresholds. The mission catalog, gate rules and save format are unchanged.
- Suite inspection is cooperative between batches and keeps only compact per-case statistics and line counts, not traces for all cases.

## Version 1.1.2 — space and audio

- Separate test navigation and execution history from the lab canvas, preserving the complete scene.
- Arrange long racks into balanced banks of at most eight cells. The memory inspector wraps the banks and retains scroll and watchpoint focus.
- Tune portrait and landscape layouts for smaller screens, maintaining the editor and all controls on screen.
- Decode music one track at a time; retain only the current track plus a prepared or fading track. Cancel obsolete preparation, and use 32 kHz stereo on supported mobile/low-memory devices while preserving the original files and repaired loop seams.

## Version 1.1.1 — reliability

- Isolate damaged saves, export the original, recover valid records or restore a backup without destroying the original. Protect concurrent writes.
- Restore the next unfinished mission after a win, or the map after the last mission in a wing; preserve an unfinished draft.
- Breakpoints follow moved instructions and undo/redo, and stop before the first instruction.
- Other open tabs signal a required reload when a new service worker takes control; protect unsaved progress before reloading.
- Keep large memory inspectors readable with horizontal scrolling.

## Version 1.1.0 — curriculum audit

The 90-mission campaign has nine redesigned challenges, signed parity, a faster Hailstones solution using HALF, longer search racks, precise insertion write budgets and more diverse streams. Number theory, Indexed memory and Array sorting now follow a revised teaching order. The map and Next button share that order; save IDs remain stable. Dynamic programming now requires Sequences and Array sorting.

Old campaign completion is retained. Changed objectives start with a fresh editor, and prior code and scores are archived in the exported save. Compatible unchanged-objective drafts are retained and best programs are recertified against the updated cases if available. A previous-version clearance remains replayable; updated optimization stars require a new valid score. Import and export continue to accept the loopshift-1 format.

## Saves and installation

New game picks a free slot. Continue resumes the last game. Open Mission map → Title to return. Saved games holds three independent campaigns with automatic saving, renaming, JSON backup, restore to a free slot and confirmed deletion. The first launch imports the earlier browser save, leaving the original intact. Drafts for locked missions return when the prerequisites are complete. Export a backup before changing devices or clearing browser storage.

[Guest play](https://girianshiido.github.io/Loopshift/?guest) starts a separate unsaved session. [Practice](https://girianshiido.github.io/Loopshift/?practice) uses a temporary copy of the last campaign. Direct practice links respect the same gates.

Install from the title screen. On iOS, use Safari → Share → Add to Home Screen. Let the first online load finish before playing offline. Update checks for new builds and lights up when one is ready. Six branch themes complement the title theme. Each has beat-aligned, sample-accurate loop points inside MP3 guard regions. Music continues across missions in the same group, crossfades when switching groups, and rotates through compatible themes during long sessions. Five additional compositions each run for just over two minutes. The original lab theme remains the introductory theme. A short in-memory seam correction uses the actual decoded samples immediately before the loop point so the wrap is a continuous sample transition at the device sample rate. Sound starts as soon as browser playback policy permits, typically after interaction. The speaker on the title screen or mission map toggles the seven original AI-generated instrumental themes and the laboratory sound effects.

## Linked structures

[Practice 85](https://girianshiido.github.io/Loopshift/?practice=85) introduces successor tables, where several cells can point to the same index. The six missions cover a fixed number of hops, root depth, path compression, marking visited nodes, cycle length and finding the first repeated index within 5N reads. The final reference solution uses Floyd’s two-pointer algorithm. Any other solution within the limits can pass.

Tap the three connected dots for the original path starting at IN. The blue tail leads into the green cycle. Letters above nodes show registers holding that index, and gold shows the active cell. Rewriting the rack leaves the original arrows in place for comparison. The memory view shows the new values.

## Dynamic programming

[Practice 79](https://girianshiido.github.io/Loopshift/?practice=79) starts with runs of ones. The next five missions count paths around blocked cells, optimize nonadjacent shifts, find the maximum nonempty subarray sum, optimize rod cutting and solve 0/1 knapsack for every capacity. The first two test all valid binary racks through length eight. Independent checks enumerate answers for all six missions.

The grid button on every indexed mission compares the original rack with its current contents. Gold marks the active cell. Changed values appear in mint. A solid highlight shows the value changed at this step. On permutation missions the cycle diagram is still available beside the grid.

## Permutations

[Practice 73](https://girianshiido.github.io/Loopshift/?practice=73) starts with two successive lookups. The following missions build an inverse from a stream, follow a single orbit, find cycle leaders, count cycles within a read budget, then invert a permutation in place with at most 2N writes. A fixed point counts as a cycle. All six missions use existing instructions.

Tap the three connected dots to switch between the lab and the original cycles. The highlighted index follows Milo’s rack accesses. The value in the caption and the contents of his hand reflect the current step, even after a write. Rewind to inspect an earlier state.

## Debugging

Tap a rack cell or its column in memory to toggle a watchpoint. A red dot marks the index. On a writable rack, execution pauses after its value changes. On a read-only rack, execution pauses after each read of that index. Linked structures also support tapping a node in the path view. Watchpoints remain set during edits and test changes in the same mission. Instant tests skip all breakpoints and watchpoints.

After two recorded steps, pause or test instantly to reveal a history slider. Drag it in either direction and resume at any recorded instruction. Back, step, breakpoints and calls share this history. A new test, a reset or an edit starts a new trace. Reviewing a past step preserves earned stars.

Use ‹ and › to browse batches without changing the program or its breakpoints. Tap the test number to browse or select a specific case, including First and Last. A failing test stays selected while you edit, undo, reset or step. A successful run must still pass every test. Opening a mission starts with its example.

## Editing blank lines

Click × beside a block to clear it. Click × beside a blank row to move everything below it up one line. Delete and Backspace work on the hovered row. The inward arrows beside Undo remove all gaps in a single undoable edit. These controls appear only where there is a gap before a block. Trailing rows stay available up to the mission limit.

Jump targets and breakpoints move with their rows. If you remove a targeted blank row, its successor takes over as the target. An empty REPEAT body keeps one blank row so its start stays before the loop instruction. Undo and redo restore the layout and references.

## Search

Search uses a read-only rack and up to four writable registers A–D. Each indirect LOAD, ADD or SUB costs one rack read, even if the same index is used twice. The counter shows reads used out of the allowed total. Visited indices turn gold. HALF divides the held number by two and rounds down. It first appears in Hailstones (36); Midpoint (69) applies it to indirect addressing.

The six challenges cover first occurrence, detecting a descent in one pass, computing a midpoint, finding a sign boundary, looking up a key and locating a peak in a unimodal array. A sorted search has at most ⌈log₂(N + 1)⌉ reads. Summit allows 2⌈log₂ N⌉ for adjacent comparisons. The game checks behavior and cost, so any correct strategy within the limit can win.

## Indexed memory

Most racks have one to eight numbered cells. Advanced search tests also use twelve and sixteen cells. N holds its read-only length. Tap a memory block and choose a direct register such as A, or the bracketed operand [A]. For example, if A holds 2, LOAD A picks up 2 and LOAD [A] copies cell 2. Cell indices start at zero. STORE, LOAD, ADD, SUB, SWAP, INC and DEC resolve indirect operands at execution time. An invalid address stops the program on the offending line.

GOAL specifies a required final rack. OUT specifies an output stream. The selection challenge caps array writes at 2(N − 1). Make room allows at most two writes per displaced value. The online insertion challenge checks the sorted prefix before each new TAKE. Any program satisfying the objective and constraints on every test can pass.

Tap an occupied line number to toggle a breakpoint. Continuous execution pauses on reaching that line. Single stepping and instant tests ignore breakpoints.

## Stacks and procedures

PUSH moves a sample from Milo’s paws to the data stack. POP removes its top sample and puts it in his paws. IF EMPTY tests the stack even if Milo is holding nothing. Empty the stack before finishing a batch. Missions 55–60 include undo, postfix subtraction, bracket matching and the nearest taller neighbor.

CALL saves the next executable address on a separate return stack and jumps to a line. RET returns to that address. The right edge of each strip is the top. Each stack holds up to 64 entries. Calls share the data stack, tables and held sample but get private REPEAT counters. Every call must return. A TAKE on empty IN in the main program can end execution before the routines below it.

Mission 61 requires a call. Mission 62 requires two distinct nested routines. Missions 63–66 also require recursive entry on nontrivial inputs. The last two missions interpret prefix expressions and calculate binary tree height. The hint displays the tree and highlights the next input. A leaf has height zero.

Step over a CALL with Shift + F10 or the curved arrow. Execution stops at the return, a breakpoint or an error. Step back to inspect intermediate instructions, including after an instant test.

## Development

Serve the root directory over HTTP. The game has no runtime dependencies. GitHub Pages publishes the root of main.

- Run `npm test` to check reference programs and interpreter failures. The linked structure checks enumerate every successor function and starting index through four nodes.
- Open `layout-test.html` to check four phone and tablet viewport sizes on the title screen.
- Update the cache revision in `sw.js` with each deployment. Keep its file list in sync with all runtime assets.
- Edit `engine.ts` and run `npm install && npm run build` to update the checked-in ES module.
- Define missions and test generators in `levels.js`. Seeded batches are reproducible.
- The SVG character and interactions are in `index.html`, `ui.css` and `scene.js`. Editing and simulation controls are in `game.js`.

## Execution rules

TAKE replaces the accumulator. Reading from an empty queue ends the run. All inputs must be consumed and the entire output must match in order. REPEAT closes a counted block and includes the initial pass. Drop onto a blank row or tap it before choosing a block. Jumps may point at empty rows. Execution advances to the next occupied row at no cost. Deletion leaves a gap. References to occupied lines follow moved instructions. A batch has a 4,000-step limit. Speed changes only playback.

Tap the block count to view size and total step targets and restore a best program. Stars for size and speed can be earned separately. The thresholds come from tested solutions, not a proof of optimality. After intentionally revising reference solutions or test data, regenerate thresholds with `node test.js --targets`.
