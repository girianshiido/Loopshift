# Loopshift 1.11.0 — Pedagogical certification

102 missions in **display order**, all with added deterministic adversarial cases and independently achievable three-star targets. The original cases and visible examples are retained. The interpreter, hints, gates and stable save IDs are unchanged. Test inputs, not an exact reference program, determine correctness.

Two mission line caps were relaxed (25: 11 → 13, 26: 14 → 17) to permit different correct comparison layouts. Both old reference size targets are retained. Three incomplete programs formerly accepted by the full suite are rejected: skipping empty strings in Hamming distance or palindrome testing, and terminating after only one hailstone sequence. The new suites test longer streams, repeated values, negative and zero boundaries, multiple packets, reversed midpoint bounds, empty words, larger racks, deeper trees, and 12-node cycles. Reference programs satisfy every revised budget. The size and execution-step targets are attainable but not claims of mathematical optimality.

Revision 6 archives historical scores and programs; recalculates valid records against the expanded suite; keeps the original mission clearance even if an old solution cannot be re-certified. Saved code, annotations and hint progress remain intact. Historical scores without code to verify remain legacy clearances.

## Orientation

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 01 First day | Move the sample from IN to OUT. | 8 | +2 | 10 | 2 | 2 | 20 |
| 02 Rush hour | Deliver every sample in order. | 32 | +3 | 35 | 3 | 3 | 303 |
| 03 Carbon copy | Send each sample twice. | 28 | +2 | 30 | 7 | 6 | 498 |
| 04 Trading places | Reverse each pair. | 32 | +2 | 34 | 8 | 7 | 588 |
| 05 Pair bonding | Send the sum of each pair. | 32 | +2 | 34 | 7 | 6 | 528 |
| 06 Quality control | Send only nonnegative numbers. | 28 | +3 | 31 | 5 | 4 | 338 |

## Arithmetic

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 07 Triple dose | Triple each number. | 30 | +2 | 32 | 7 | 6 | 528 |
| 08 Mind the gap | For each pair (a, b), send a − b. | 32 | +2 | 34 | 9 | 8 | 728 |
| 09 Running total | Send the running sum after each input. | 27 | +2 | 29 | 7 | 5 | 445 |
| 10 Absolute zero | Send the absolute value of each number. | 29 | +2 | 31 | 10 | 8 | 496 |
| 11 Growth culture | Multiply each pair of positive numbers. | 32 | +2 | 34 | 15 | 14 | 3380 |
| 12 Remainder | Send a mod b for each positive pair. | 32 | +2 | 34 | 14 | 11 | 1275 |

## Logic

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 13 Pulse detector | Send only zeros. | 27 | +3 | 30 | 6 | 5 | 325 |
| 14 Mixed dispatch | Send letters and strictly positive numbers. Discard all other samples. | 370 | +2 | 372 | 7 | 6 | 4816 |
| 15 Sign report | Send −1, 0 or 1 for the sign of each number. | 150 | +2 | 152 | 12 | 10 | 2964 |
| 16 Twins | For each equal pair, send one copy. | 32 | +2 | 34 | 10 | 9 | 594 |
| 17 Exclusive or | For each bit pair, send 1 if different, else 0. | 28 | +2 | 30 | 12 | 11 | 704 |
| 18 Odd one out | Send 0 for even integers and 1 for odd integers. | 373 | +2 | 375 | 10 | 9 | 13883 |

## Data handling

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 19 Choose a parcel | Read (a, b, flag). Send a if flag = 0, otherwise b. Flags are 0 or 1. | 81 | +1 | 82 | 12 | 11 | 1231 |
| 20 Backwards | Reverse each group of three. | 33 | +1 | 34 | 12 | 11 | 946 |
| 21 Interleave | Turn each (a, b, c, d, e, f) into (a, d, b, e, c, f). | 761 | +1 | 762 | 19 | 17 | 13685 |
| 22 Triplicate | Deliver each sample three times. | 31 | +1 | 32 | 6 | 6 | 984 |
| 23 Batch copies | For each packet of four, send the first three samples twice each. Discard the fourth. | 113 | +1 | 114 | 8 | 8 | 4843 |
| 24 Run lengths | Count each run of ones ending in zero. | 516 | +1 | 517 | 11 | 9 | 23578 |

## Sorting

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 25 High ground | Send the larger number of each pair. | 32 | +2 | 34 | 13 | 11 | 869 |
| 26 Orderly pairs | Sort each pair in ascending order. | 32 | +2 | 34 | 17 | 14 | 1087 |
| 27 Record highs | Send each new record high. Inputs are positive. | 30 | +2 | 32 | 11 | 9 | 704 |
| 28 Podium | Send the largest of each group of three. | 32 | +2 | 34 | 19 | 17 | 1179 |
| 29 Middle ground | Send the median of each group of three. | 157 | +2 | 159 | 26 | 25 | 4023 |
| 30 Sorting network | Sort each group of three in ascending order. | 32 | +2 | 34 | 34 | 31 | 2740 |

## Sequences

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 31 Launch sequence | Count down from each nonnegative n to 1. Zero sends nothing. | 30 | +1 | 31 | 8 | 7 | 1328 |
| 32 Triangular | For each nonnegative n, send 1 + 2 + … + n. | 30 | +1 | 31 | 14 | 12 | 3269 |
| 33 Cell culture | For each nonnegative n, send n terms of 1, 2, 4, 8, … | 28 | +1 | 29 | 15 | 14 | 2745 |
| 34 Staircase | Walk from a to b by ones. Include both ends. | 33 | +1 | 34 | 17 | 14 | 3089 |
| 35 Rabbit colony | For each nonnegative n, send n Fibonacci terms starting at 0, 1. | 31 | +1 | 32 | 18 | 16 | 4234 |
| 36 Hailstones | For each positive n, send its sequence through 1. Even → n/2, odd → 3n + 1. | 64 | +2 | 66 | 22 | 19 | 25749 |

## Number theory

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 37 Quotient & remainder | For each a ≥ 0, b > 0, send ⌊a/b⌋ and then a mod b. | 33 | +1 | 34 | 19 | 17 | 2144 |
| 38 Common ground | Send the GCD of each positive pair. | 33 | +1 | 34 | 19 | 17 | 4912 |
| 39 Common multiple | Send the least common multiple of each positive pair. | 601 | +1 | 602 | 18 | 16 | 116714 |
| 40 Factor hunt | Send all positive divisors of each n, largest first. | 32 | +2 | 34 | 16 | 12 | 10570 |
| 41 Bit by bit | Send each nonnegative integer in binary, lowest bit first. Zero → 0. | 33 | +2 | 35 | 19 | 15 | 11298 |
| 42 Prime factors | For each integer n ≥ 2, send its prime factors in ascending order, with repeats. | 77 | +2 | 79 | 30 | 27 | 35548 |

## Indexed memory

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 43 Look it up | For each index from IN, send the value at that index. | 94 | +5 | 99 | 7 | 5 | 1815 |
| 44 Patch panel | Apply each (index, value) pair to the rack. | 95 | +5 | 100 | 7 | 5 | 1760 |
| 45 Histogram | Count how often each index occurs in IN. | 89 | +1 | 90 | 6 | 4 | 1844 |
| 46 Full scan | Send the rack from left to right. | 71 | +5 | 76 | 7 | 5 | 1905 |
| 47 Rewind | Send the rack from right to left. | 71 | +5 | 76 | 9 | 7 | 2052 |
| 48 Mirror | Reverse the rack in place. | 70 | +5 | 75 | 15 | 12 | 2033 |

## Array sorting

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 49 Peak position | Send the first index holding the maximum. | 70 | +5 | 75 | 15 | 12 | 2678 |
| 50 One pass | Sweep left to right once. Swap adjacent values if out of order. | 72 | +5 | 77 | 17 | 13 | 3396 |
| 51 Make room | Insert the last value into the sorted prefix. At most two writes per displaced value. | 71 | +3 | 74 | 20 | 17 | 2132 |
| 52 Bubble sort | Sort the rack in ascending order in place. | 71 | +5 | 76 | 27 | 21 | 11769 |
| 53 Selection sort | Sort descending in place. Use at most 2(N − 1) writes. | 72 | +5 | 77 | 26 | 22 | 12902 |
| 54 Insertion sort | Keep the filled prefix sorted before each TAKE. | 70 | +5 | 75 | 23 | 19 | 8977 |

## Stacks

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 55 Last in, first out | Reverse each triple using the stack. | 64 | +1 | 65 | 12 | 11 | 1826 |
| 56 Return to sender | Reverse each group ending in 0. Skip the zeros. | 66 | +3 | 69 | 10 | 8 | 3246 |
| 57 Undo log | X undoes one entry. At 0, send the rest newest first. | 61 | +2 | 63 | 15 | 12 | 2928 |
| 58 Postfix | D replaces the top pair a, b with a − b. Send the result at 0. | 86 | +2 | 88 | 15 | 14 | 7292 |
| 59 Balanced | 1 and 2 open; −1 and −2 close their matching type. At 0, send 1 if balanced, else 0. | 5462 | +2 | 5464 | 28 | 24 | 176877 |
| 60 Skyline | Send the nearest taller height on the left, or 0. End at 0. | 67 | +1 | 68 | 26 | 21 | 7981 |

## Procedures

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 61 Shared routine | Use CALL to send \|a\| + \|b\| for each pair. | 62 | +2 | 64 | 15 | 14 | 2295 |
| 62 City blocks | Use nested calls to send \|a − b\| + \|c − d\| per quadruple. | 65 | +1 | 66 | 20 | 19 | 4028 |
| 63 Unwind | Recursively count down from n. Send 1 to n on the way back. | 17 | +2 | 19 | 13 | 10 | 1241 |
| 64 Echo chamber | Echo up to 0, then echo in reverse. Skip 0. Use recursion. | 66 | +1 | 67 | 13 | 12 | 4498 |
| 65 Prefix | Evaluate recursively. D a b means a − b. | 86 | +2 | 88 | 14 | 13 | 5948 |
| 66 Tree height | Find the height recursively. 0 is a leaf. Y joins two trees. | 60 | +2 | 62 | 22 | 17 | 6400 |

## Search

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 67 First match | Send the first index matching IN, or N if absent. | 403 | +14 | 417 | 12 | 10 | 10416 |
| 68 Fault line | Send the first i with rack[i] < rack[i − 1], or N. | 63 | +5 | 68 | 16 | 13 | 1520 |
| 69 Midpoint | For indices i and j, send the value at ⌊(i + j) / 2⌋. | 960 | +15 | 975 | 9 | 8 | 7800 |
| 70 Zero crossing | Sorted rack. Send the first index with value ≥ 0, or N. | 367 | +6 | 373 | 21 | 19 | 14659 |
| 71 Binary search | Increasing rack. Send the index of IN, or N if absent. | 571 | +7 | 578 | 27 | 25 | 23744 |
| 72 Summit | Find the peak index. Values rise then fall. Either slope may be empty. | 579 | +5 | 584 | 28 | 24 | 27808 |

## Permutations

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 73 Double hop | Send p(p(i)) for each index i in order. | 165 | +4 | 169 | 9 | 7 | 7343 |
| 74 Return addresses | IN lists p in order. Write i into cell p(i). | 165 | +4 | 169 | 8 | 6 | 6294 |
| 75 Orbit | Start at IN. Send the indices of its cycle once, starting there. | 1006 | +12 | 1018 | 13 | 10 | 27458 |
| 76 Cycle leaders | Send the smallest index of each cycle, in ascending order. | 166 | +4 | 170 | 16 | 12 | 15346 |
| 77 Cycle census | Count the cycles. Use at most 2N reads and N writes. | 166 | +4 | 170 | 22 | 17 | 13445 |
| 78 Turn the tide | Invert p in place. Use at most 2N writes. | 165 | +4 | 169 | 28 | 22 | 20538 |

## Dynamic programming

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 79 Hot streak | Replace each 1 with the run length ending there. Keep zeros. | 510 | +1 | 511 | 10 | 8 | 27020 |
| 80 Stepping stones | Count paths from cell 0 to each cell. Jump 1 or 2. Zeros are blocked. | 255 | +2 | 257 | 15 | 11 | 16911 |
| 81 Night shift | For each prefix, store the best sum of nonadjacent cells. Picking none is allowed. | 241 | +5 | 246 | 17 | 13 | 13961 |
| 82 Best stretch | Send the largest sum of a nonempty contiguous segment. Use at most N reads. | 242 | +5 | 247 | 22 | 18 | 12334 |
| 83 Cut to size | Cell i pays for length i. Maximize each price by cutting. Use at most N − 1 writes. | 211 | +1 | 212 | 28 | 23 | 26042 |
| 84 Knapsack | IN gives (weight, value) pairs. Maximize value for each capacity i. Use each item once at most. | 438 | +1 | 439 | 25 | 17 | 90238 |

## Linked structures

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 85 Relay | IN gives a start and k. Follow k links and send the landing index. | 360 | +12 | 372 | 13 | 11 | 12816 |
| 86 Root depth | From IN, count the links to a node pointing to itself. Send that count. | 106 | +6 | 112 | 14 | 11 | 2688 |
| 87 Shortcut | Point every node on the path from IN directly to its root. Leave all others alone. | 106 | +6 | 112 | 21 | 17 | 4643 |
| 88 Trail markers | From IN, send each index until the first repeat. Omit the repeat. You may mark cells. | 357 | +12 | 369 | 17 | 14 | 20413 |
| 89 Period | From IN, send the length of the cycle you reach. Ignore the path leading to it. | 357 | +12 | 369 | 23 | 19 | 19455 |
| 90 Tortoise and hare | From IN, send the first index visited twice. The links are read-only. | 357 | +12 | 369 | 30 | 25 | 20723 |

## Strings

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 91 Letter swap | Replace every A with X. Leave other letters unchanged. | 391 | +6 | 397 | 8 | 6 | 9612 |
| 92 Letter census | Send the number of As in the word, even if it is empty. | 391 | +6 | 397 | 10 | 8 | 10140 |
| 93 Stutter filter | Keep one letter from each run of identical consecutive letters. | 391 | +6 | 397 | 9 | 5 | 8575 |
| 94 Hamming distance | IN and the rack contain equal-length words, possibly empty. Send the number of differing positions. | 445 | +3 | 448 | 13 | 8 | 11643 |
| 95 Run-length code | For each maximal run, send its letter, then its length. Empty IN produces no output. | 392 | +6 | 398 | 27 | 23 | 21781 |
| 96 Looking glass | Send 1 if the rack word is a palindrome (empty included), otherwise 0. Inspect each pair only once. | 2179 | +4 | 2183 | 23 | 17 | 81245 |

## Finite automata

| Mission | Learning objective | Old cases | New cases | Total | Line limit | Size star | Step star |
|---|---|---:|---:|---:|---:|---:|---:|
| 97 Even signal | Send 1 if the word contains an even number of As, otherwise 0. The empty word is accepted. | 388 | +5 | 393 | 17 | 12 | 8797 |
| 98 Tail code | Send 1 if the word ends in AB, otherwise 0. | 389 | +3 | 392 | 23 | 17 | 8998 |
| 99 Overlapping signals | Count all occurrences of ABA, including overlaps. Send the count. | 1120 | +2 | 1122 | 24 | 17 | 27770 |
| 100 Three phases | Send 1 exactly for words of the form A* B* C*: any number of As, then Bs, then Cs. Empty is valid. | 1118 | +3 | 1121 | 28 | 21 | 27142 |
| 101 Divisible by three | Read a binary word (most significant bit first). Send 1 if its value is divisible by 3, otherwise 0. Empty means zero. | 547 | +4 | 551 | 20 | 16 | 16852 |
| 102 Universal automaton | Run the 3-state machine in the rack on IN bits. Start at state 0; send its final acceptance flag. One read per bit, plus one final read. | 570 | +8 | 578 | 18 | 15 | 40988 |

## Master lab (added in 1.12.0)

The original 102 suites above are unchanged; the following four synthesis missions add 846 batches. Independent checks use sorted runs, explicit histogram counts, graph connectivity by DFS, and memoized top-down edit distance, in addition to the actual block programs run by the VM.

| Mission | Learning objective | Cases | Line cap | Size star | Step star |
|---|---|---:|---:|---:|---:|
| 103 Two become one | Merge two sorted runs with a linear rack-read budget | 185 | 36 | 28 | 21552 |
| 104 The popular choice | Find a mode via an indexed histogram; break ties by smallest value | 187 | 29 | 25 | 34895 |
| 105 Link the labs | Maintain connected components through union and a shared root routine | 183 | 28 | 20 | 62162 |
| 106 Signal restored | Compute minimum edit distance using one mutable dynamic-programming row | 291 | 55 | 48 | 173662 |

Totals: **106 missions · 29,121 batches · 318 reachable stars**.

## Limitations

Passing a finite suite cannot prove program correctness on every possible input. The adversarial tests, reference runs and independent exhaustive checks establish meaningful evidence, not formal verification or human playtest difficulty. Real-device and player testing remain separate release milestones.
