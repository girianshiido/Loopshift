// Mission-specific hints keyed by stable mission name, not teaching-order
// number. Each pair is a conceptual nudge and an algorithmic strategy.
// The existing lab note supplies the third (implementation) tier.
const notes = {
  "First day": [
    "Milo needs to hold the sample before he can deliver it.",
    "Pick up the sample from IN, then send what Milo is holding to OUT."
  ],
  "Rush hour": [
    "You do not know how many samples will arrive. What happens after the first delivery?",
    "Make the pickup and delivery form a cycle. Let an empty IN end the run instead of counting the samples."
  ],
  "Carbon copy": [
    "After sending a sample, Milo's paws are empty. How could he remember its value?",
    "Save each sample on the table before sending it. Retrieve that copy for the second delivery, then process the next input."
  ],
  "Trading places": [
    "Which of the two inputs must wait before it can be sent?",
    "Hold the first sample in temporary storage while you fetch and deliver the second. Deliver the waiting sample next."
  ],
  "Pair bonding": [
    "Milo can only hold one number, but a sum needs two.",
    "Keep the first number on a table. Take the second, combine it with the saved number, then send the sum."
  ],
  "Quality control": [
    "All samples must be read, but not every sample should reach OUT. Is zero allowed?",
    "Make a choice just after pickup: discard negatives by returning to the next pickup; let everything else reach the delivery."
  ],
  "Triple dose": [
    "How can you express three times a number using only addition?",
    "Remember the original number. Add that same original to the held value twice, rather than doubling it twice."
  ],
  "Mind the gap": [
    "Unlike addition, subtraction depends on the order of its operands.",
    "Save both values so that you can hold a while subtracting b. Reading b second does not mean b must be the left operand."
  ],
  "Running total": [
    "The next output depends on every earlier input, not just the current number.",
    "Keep a cumulative total, initially zero. Add each incoming value to it, save the updated total, and send a copy."
  ],
  "Absolute zero": [
    "Positive values and zero can already be sent unchanged. Negative values need a transformation.",
    "For a negative input x, calculate 0 − x. Save x before picking up zero. Leave the zero constant available for future inputs."
  ],
  "Growth culture": [
    "Multiplication of positive integers is repeated addition. One factor can tell you when to stop.",
    "Reserve one table for the unchanged first factor, one for a running product, and one for the remaining repetitions. The product can start at the first factor, so only b − 1 additions remain."
  ],
  "Remainder": [
    "What remains after taking away as many whole copies of b as possible?",
    "Repeatedly subtract the positive divisor. The remainder is the value just before the first negative result; an exact multiple must produce zero."
  ],
  "Pulse detector": [
    "The delivery route should be taken only when the sample passes a test.",
    "Read a sample; branch to delivery if it is zero, otherwise skip delivery. Both paths return to the next pickup."
  ],
  "Mixed dispatch": [
    "Letters and positive numbers are different categories, but they have the same destination.",
    "Test for a letter first, then for a positive number. Both successful tests lead to one delivery path; everything else returns to input."
  ],
  "Sign report": [
    "The result is a category, not the magnitude of the input.",
    "Divide inputs into negative, zero and positive cases. Each path selects its matching constant from the tables, then rejoins a common delivery path."
  ],
  "Twins": [
    "What arithmetic result is special when two numbers are equal?",
    "Keep one original value. Compare the pair by subtraction; if their difference vanishes, deliver the saved value, not the difference."
  ],
  "Exclusive or": [
    "The output should not depend on which bit came first. It depends only on whether they agree.",
    "Subtract one bit from the other. Zero means they match; any nonzero result, positive or negative, means they differ. Select the corresponding result constant."
  ],
  "Odd one out": [
    "Adding or subtracting 2 never changes an integer's parity, even for negative numbers.",
    "Bring each input into the interval from 0 to 1 by adding 2 while negative and subtracting 2 until negative, if initially nonnegative. Correct a negative overshoot once; the remaining value is the answer."
  ],
  "Choose a parcel": [
    "The decision arrives only after both possible answers have been read.",
    "Store the two candidates separately, then read the flag. Choose the saved answer after testing the flag, and send only that answer."
  ],
  "Backwards": [
    "The final input of a triple can be delivered immediately; the earlier two cannot.",
    "Keep the first two values on separate tables. Send the third, then retrieve the waiting values in reverse order."
  ],
  "Interleave": [
    "Trace a, b, c, d, e, f on paper. Which values must wait for partners?",
    "Send a and retain b and c. As the second packet arrives, send d, retrieve b, send e, retrieve c, and send f."
  ],
  "Triplicate": [
    "Three identical actions need not occupy three copies of the same code.",
    "Save the input once. Repeat the two-action routine that retrieves and sends the saved sample, exactly three times, before reading another input."
  ],
  "Batch copies": [
    "There are two different repetition counts: copies per useful sample and useful samples per packet.",
    "Build an inner repetition that delivers two copies of one sample. Repeat that whole pickup-and-copy routine for the first three samples, then consume the fourth without delivery."
  ],
  "Run lengths": [
    "Zero is a separator, not one of the values you are counting. Two consecutive zeros describe an empty run.",
    "Maintain a counter initially zero. Every one increases it; each zero triggers a delivery of the counter and a reset, even when the counter is zero."
  ],
  "High ground": [
    "You need both an ordering decision and the original value of the winner.",
    "Save the two candidates, compare their difference, and select the larger original. A tie can select either value."
  ],
  "Orderly pairs": [
    "Only one of the two possible orders is wrong; equal values need no change.",
    "Keep both candidates. Compare them, conditionally exchange their storage positions, and deliver the resulting pair from smaller to larger."
  ],
  "Record highs": [
    "A new input is a record only if it beats every earlier input, not merely the previous one.",
    "Remember the greatest value encountered so far. Compare each sample with that record; only a strict improvement replaces the record and reaches OUT."
  ],
  "Podium": [
    "The maximum of three is the maximum of the first winner and the remaining number.",
    "Reduce the problem to two pair comparisons: retain the larger of the first two, then compare that winner with the third. Send just the final winner."
  ],
  "Middle ground": [
    "The median is neither necessarily the first nor the last number read. You do not need to sort all three.",
    "Establish a lower and upper bound from the first two numbers. If the third lies between them it is the median; if it is below or above them, the nearer bound is the median."
  ],
  "Sorting network": [
    "You can sort three values with the same sequence of pair comparisons, independent of their initial order.",
    "First put the first pair in order. Then put the second pair in order. The largest value is now last, so ordering the first pair again finishes the job."
  ],
  "Launch sequence": [
    "The number you just sent tells you what to send next. What should happen when the input is zero?",
    "Use a saved countdown. Check for zero before the first delivery; send each positive count, decrease it, and stop the inner loop exactly at zero."
  ],
  "Triangular": [
    "Instead of a formula, accumulate n + (n − 1) + … while counting down.",
    "Start a sum at zero for every input. Add the current counter, decrease it, and repeat while further positive terms remain. For n = 0 the sum stays zero."
  ],
  "Cell culture": [
    "Each power of two is twice the previous one. The number of terms is independent of their values.",
    "For each input, reset the next term to one and keep a separate count of terms remaining. Send a term, double it, then decrease the count. Zero generates no terms."
  ],
  "Staircase": [
    "The current value may be below, above or equal to the destination.",
    "Keep the destination fixed. Send the current value; if it is equal to the destination the job is done. Otherwise move the current value by one in the appropriate direction."
  ],
  "Rabbit colony": [
    "The Fibonacci sequence needs two values from its past, not the entire sequence.",
    "Keep a pair (u, v) starting at (0, 1). Send u, replace the pair by (v, u + v), and decrease a separate remaining-term count. Reinitialize for each input."
  ],
  "Hailstones": [
    "You can tell whether a positive integer is even by comparing it with twice its rounded-down half.",
    "Send the current value and stop that sequence at 1. Otherwise compute its half and test parity by doubling the half. The next value is the half for even input or three times the original plus one for odd input."
  ],
  "Quotient & remainder": [
    "The division loop can reveal two answers: how often subtraction succeeds and what is left.",
    "Keep a remainder and a counter initially zero. Subtract the divisor whenever the difference is nonnegative, updating both. When another subtraction would go negative, deliver the counter followed by the last valid remainder."
  ],
  "Common ground": [
    "Replacing the larger of two positive integers by their difference does not change their common divisors.",
    "Repeatedly compare the two values. When unequal, replace only the larger with the positive difference. When the two values coincide, their shared value is the answer."
  ],
  "Common multiple": [
    "The answer is the first positive multiple of a that is also divisible by b.",
    "Generate a, 2a, 3a, … without losing the candidate. Test each candidate by repeated subtraction of b. A zero remainder means you can send that candidate."
  ],
  "Factor hunt": [
    "A possible divisor is valid exactly when the division leaves no remainder.",
    "Try candidates from n down to 1. For each, use a temporary value to test divisibility without changing n. Send only exact divisors, in the order tested."
  ],
  "Bit by bit": [
    "The lowest bit is the remainder on division by two. The other bits describe the quotient.",
    "Find the quotient and remainder by subtracting 2 and counting. Send the remainder, replace the current number with the quotient, and repeat until the quotient is zero. Process input zero once too."
  ],
  "Prime factors": [
    "After removing the smallest prime factor, the remaining problem is a smaller integer.",
    "Try candidate divisors beginning at 2. On exact division, send the candidate and continue with the quotient using the same candidate. On failure increase the candidate. Stop at 1."
  ],
  "Look it up": [
    "An index is an address, not the value stored at that address.",
    "Keep the incoming address in a table and use it to fetch the numbered rack cell. Deliver the cell value; the address itself is not the answer."
  ],
  "Patch panel": [
    "Each pair contains a destination followed by the replacement value.",
    "Remember the address from the first input. Take the second input and write it into that rack cell indirectly. Repeat in input order; no delivery is needed."
  ],
  "Histogram": [
    "The rack is already a collection of counters, one for each possible input index.",
    "For each input, select its corresponding counter and increase only that cell by one. The rack itself is the result."
  ],
  "Full scan": [
    "The valid addresses begin at zero and end at one less than the rack length.",
    "Maintain an index starting at zero. Fetch and send that cell, then advance. Stop when the index reaches the length, before attempting an out-of-range read."
  ],
  "Rewind": [
    "The length is one beyond the last valid index.",
    "Start the index at the length. Move it down before the first read, send that cell, and continue down to and including zero."
  ],
  "Mirror": [
    "Each position must exchange with its opposite; exchanging twice would undo the work.",
    "Use one index at the left end and one at the right. Exchange their values, move each index one step toward the middle, and stop when they meet or cross."
  ],
  "Peak position": [
    "The requested result is a position, not the value of the maximum. Equal maxima must keep the earlier position.",
    "Scan the rack from left to right with a current index and a best index. Change the best index only when the current value is strictly larger than the saved best value."
  ],
  "One pass": [
    "A single sweep is not a full sort. After comparing two neighbors, what is the next pair?",
    "Start with cells 0 and 1. Exchange them only if out of order. Move the window one cell right, repeat to the last pair, then stop — do not start a second sweep."
  ],
  "Make room": [
    "The prefix is already sorted. Only the last value may be in the wrong position.",
    "Move the last value left by comparing it with its immediate predecessor and exchanging when necessary. Stop as soon as the predecessor is no larger, or the value reaches index zero."
  ],
  "Bubble sort": [
    "One complete left-to-right sweep puts the largest remaining value in its final position.",
    "Repeat adjacent compare-exchange sweeps. Shorten the unsorted interval by one each time because its rightmost value is fixed. Stop when fewer than two unsorted cells remain."
  ],
  "Selection sort": [
    "Repeated swaps are costly. Could you choose the correct value first, then move it just once?",
    "For every position except the last, scan the remaining suffix to locate its maximum index. Swap that maximum into the current position only if it is elsewhere. The prefix is then fixed."
  ],
  "Insertion sort": [
    "You must preserve a sorted prefix between pickups, not merely sort the final rack.",
    "Append each new input at the next free index. Move it left through the sorted prefix by adjacent exchanges until it fits. Grow the prefix only after this insertion is finished."
  ],
  "Last in, first out": [
    "A stack returns the most recently stored value first. That is exactly the order you need here.",
    "Put the first two samples on the stack, deliver the third, then take and deliver the two stacked samples. Repeat for the next triple."
  ],
  "Return to sender": [
    "A group ends at its zero marker. Before that marker arrives, the last element is unknown.",
    "Push all nonzero samples in the current group. At zero, switch to a loop that drains the stack in reverse order. Return to reading only once the stack is empty."
  ],
  "Undo log": [
    "An undo removes the newest entry that is still present. An empty log cannot lose another entry.",
    "Treat ordinary values as pushes and X as a guarded pop with no delivery. Zero ends the group; drain the surviving stack from newest to oldest."
  ],
  "Postfix": [
    "The second operand is on top of the stack, but subtraction must keep the original operand order.",
    "When D appears, take the right operand off the stack and save it temporarily. Take the left operand next, subtract the saved right operand and push the result. At zero, deliver the final result."
  ],
  "Balanced": [
    "Each closing token must match the most recent opener that has not yet been closed, including its type.",
    "Push openers; on a closer, check for an available opener and the opposite value. A mismatch or underflow makes the group invalid. At the separator, accept only if no mismatches occurred and the stack is empty; clear it before the next group."
  ],
  "Skyline": [
    "A shorter or equal height hidden behind a newer, taller height cannot help a future query.",
    "Maintain a strictly decreasing stack of candidate heights. For each new height, remove no-longer-useful candidates until you find a taller one or the stack is empty. Report that candidate or zero, retain it if present, then push the new height."
  ],
  "Shared routine": [
    "Both inputs need exactly the same transformation, so duplicating the absolute-value code is unnecessary.",
    "Write one subroutine that receives x in Milo's paws and returns |x| there. Call it for each input, preserve the first result between calls, then add and deliver."
  ],
  "City blocks": [
    "The two distances are instances of the same two-step computation: subtract, then take an absolute value.",
    "Make a distance routine that reads the second coordinate and computes the difference from the first. Inside it, call a separate absolute-value routine. The main routine combines two returned distances."
  ],
  "Unwind": [
    "The order of work before and after a recursive call matters. The smallest positive value should be sent first.",
    "Use zero as the stopping case. Decrease the shared counter before calling the routine recursively. On return, increase it back and send it as the recursion unwinds."
  ],
  "Echo chamber": [
    "A recursive call can separate the first delivery from the mirrored delivery.",
    "Read one input per call and return at zero. Deliver each nonzero sample before the recursive call, but preserve a copy on the stack until that call returns. Then deliver the preserved copy."
  ],
  "Prefix": [
    "Each expression is either a number or D followed by two complete expressions. Their lengths are not fixed.",
    "Let the recursive routine evaluate exactly one expression. Return immediately for a number. For D, evaluate the left expression, preserve its result during a second recursive call, and subtract the right result from the left."
  ],
  "Tree height": [
    "A leaf has height zero. The height of an internal node is determined by its taller subtree.",
    "Let one recursive call consume exactly one tree. Return zero for a leaf; otherwise evaluate both subtrees, preserving the first returned height during the second call. Return one plus their maximum."
  ],
  "First match": [
    "Because only the first match matters, you can stop scanning as soon as you find equality.",
    "Remember the input target and scan increasing indices. Compare each cell with the target. Deliver the matching index immediately, or N if the scan ends without a match."
  ],
  "Fault line": [
    "The read budget allows a single left-to-right pass, not rereading every pair.",
    "Remember the preceding value while reading the next cell. Compare the new value with the remembered one; if the new one is smaller, send its index. Otherwise retain it as the next preceding value."
  ],
  "Midpoint": [
    "Compute the address before making any rack access. A half-integer midpoint is rounded down.",
    "Save one input index, add the other, halve the sum with rounding down, and use that single resulting address for the read."
  ],
  "Zero crossing": [
    "Sorted order means one observation can eliminate an entire half of the possible positions.",
    "Maintain a half-open interval [low, high), initially [0, N). Examine the midpoint: if its value is negative, discard it and the left half; otherwise keep it as a possible answer by moving high to the midpoint. When the bounds meet, that index is the answer."
  ],
  "Binary search": [
    "You do not need to inspect cells one by one in an increasing rack. How does a midpoint comparison restrict the target's position?",
    "Use a half-open interval [low, high) covering the rack. Read the midpoint once; return its index if equal, continue to the right if too small, or keep the left half if too large. An empty interval means absent, so send N."
  ],
  "Summit": [
    "One comparison of neighboring heights tells you which slope the midpoint is on.",
    "Keep an inclusive interval containing the peak. While it has more than one index, compare its midpoint with the next cell. If the values rise, eliminate the midpoint and everything left of it; otherwise eliminate the right half."
  ],
  "Double hop": [
    "The result of the first lookup is itself an address for the second lookup.",
    "For each index i in ascending order, fetch p(i), retain that address, then fetch the cell at p(i). Send the second lookup's value."
  ],
  "Return addresses": [
    "The inverse permutation reverses the roles of source and destination.",
    "Number the incoming destinations in order from zero. When p(i) arrives, write i into the rack at address p(i). Advance the source counter after every input."
  ],
  "Orbit": [
    "Following the links of a permutation must eventually return to the starting index.",
    "Remember the start and maintain a current index. Deliver it, follow its outgoing link, and test the new index against the start before sending again."
  ],
  "Cycle leaders": [
    "An index is the smallest in its cycle exactly when none of the other indices in that cycle is smaller.",
    "Consider candidate indices in increasing order. Walk each candidate's cycle, abandoning it on seeing a smaller index. If the walk returns to the candidate with none smaller, deliver the candidate once."
  ],
  "Cycle census": [
    "You must distinguish visited cells from cells belonging to an entirely new cycle within the read and write budgets.",
    "Scan the indices. For an unmarked cell, count one new cycle, follow its links and mark each cell so that subsequent scans recognize it. Keep the next destination when replacing the old link; never mark a cell twice."
  ],
  "Turn the tide": [
    "In the inverse permutation, if i points to j now, j must point to i. Temporary marks must distinguish reversed links from original ones.",
    "Walk each original cycle, replacing the destination's link with a negatively encoded predecessor while preserving its old successor. Skip marked cycles on the outer scan. Finally decode all negative links, using one more write per cell."
  ],
  "Hot streak": [
    "The answer for a one depends only on the previous run length. A zero breaks the run.",
    "Keep a consecutive-ones counter. Increment on one and store that count in the cell; reset it on zero and leave the cell zero. Scan once from left to right."
  ],
  "Stepping stones": [
    "Any path to cell i must have arrived from i − 1 or i − 2. Blocked cells cannot be reached.",
    "Start with one path at cell zero if open, and none before it. For each later cell, add the previous two path counts if open, otherwise use zero. Shift the two remembered counts forward."
  ],
  "Night shift": [
    "For an optimal prefix, either its last cell is selected or it is not. Selecting it forbids the previous cell.",
    "Maintain the best totals for the previous two prefixes, starting from zero. The next best is the maximum of skipping the current value and adding it to the earlier prefix's best. Store the new best and shift the remembered totals."
  ],
  "Best stretch": [
    "An earlier negative running sum can only make a new segment worse. But the answer must include at least one cell.",
    "Scan once. Keep the best nonempty segment ending at the current cell and the best seen anywhere. Extend the ending segment only if its earlier sum was positive; otherwise begin a new one. Initialize from the first cell, not from zero."
  ],
  "Cut to size": [
    "The best price for a length is either the uncut price or the sum of the best prices of two shorter lengths.",
    "Process lengths in increasing order so every smaller answer already exists. Try all nontrivial splits of the current length using those optimized prices, retain the biggest total including the original price, and write only the final winner."
  ],
  "Knapsack": [
    "Each item may be packed once. The direction in which you update capacities determines whether you accidentally reuse it.",
    "For each incoming item, consider all capacities large enough for it. Compare the old best with the value of the item plus the best for the remaining capacity. Work from large capacities to small so the latter value still excludes this item."
  ],
  "Relay": [
    "A linked structure stores destinations, so a hop is one indirect lookup. Zero hops must leave the start unchanged.",
    "Save the starting index and number of remaining hops. While the count is positive, replace the current index by its successor and decrease the count. Deliver the landing index."
  ],
  "Root depth": [
    "A root is recognized by a link back to the same index. That self-link is not another step toward the root.",
    "Read the successor of the current index. If it equals the current index, send the number of hops so far. Otherwise follow it and increase the count. Preserve the successor while comparing."
  ],
  "Shortcut": [
    "Before changing any links, first find the final root. Then you know what every path node should point to.",
    "Save the original start, walk to the root, and traverse the same path again. Replace each link with the root address while retaining its old successor for the next step. Do not visit nodes outside this path."
  ],
  "Trail markers": [
    "You need a visited set, but the original links are all valid nonnegative addresses. Negative values are available as marks.",
    "Follow the path from the start. If the current cell is marked, stop before delivering it again. Otherwise preserve its successor, mark the cell, deliver its index, and continue at the saved successor."
  ],
  "Period": [
    "There are N possible indices. After following N links, you cannot still be on the nonrepeating tail.",
    "First travel enough links to guarantee that you are within the eventual cycle. Remember that index and count how many subsequent hops it takes to return to it. Ignore how many hops were needed before the counting phase."
  ],
  "Tortoise and hare": [
    "You cannot mark the rack. Two walkers moving at different speeds can discover the cycle using only a few registers.",
    "Move one walker by one link and the other by two until they meet after at least one hop. Put one walker back at the original start; move both one link at a time until they meet again. The second meeting identifies the cycle entry."
  ],
  "Letter swap": [
    "Letters can be tested for equality without performing arithmetic on them.",
    "Compare each input with the stored target letter. If equal, replace it with the stored replacement; otherwise keep the original. Send exactly one letter per input."
  ],
  "Letter census": [
    "There may be no letters at all, yet you still owe OUT a count. Do not let an empty pickup stop you before that delivery.",
    "Keep a counter starting at zero. Check for the end of IN before each pickup. Increase the counter only for the target letter and deliver the total once the end is reached."
  ],
  "Stutter filter": [
    "Only the previous letter matters for deciding whether the next one begins a new run.",
    "Remember the last delivered letter. When the next input is equal, skip it; otherwise save and send it. Initially use a value that cannot equal any input letter."
  ],
  "Hamming distance": [
    "The positions matter, not how many times a letter occurs overall.",
    "Maintain the next rack index and a mismatch counter. For each input letter, compare it with the rack letter at that index and count inequality. Advance the index every time, then send the counter at end of input."
  ],
  "Run-length code": [
    "Do not send a run until you know its length. End of input also ends the final run.",
    "Handle empty input first. Remember the active letter and its count. Increase the count on a match; on a change, deliver the completed run and begin a new one. At end of input, deliver the remaining run exactly once."
  ],
  "Looking glass": [
    "A palindrome is symmetric: it is enough to compare mirrored positions, not every possible pair.",
    "Place one index at each end. Compare their letters once, rejecting immediately on a mismatch. If equal, move both indices inward; accept when they meet or cross, including an empty word."
  ],
  "Even signal": [
    "The exact number of As is unnecessary. You only need to remember whether the count is even or odd.",
    "Start in an even state. On an A, toggle between even and odd; on any other letter, stay in the same state. At end of input, accept only the even state."
  ],
  "Tail code": [
    "Earlier occurrences of AB do not matter if another letter follows them. Remember only a useful suffix.",
    "Track whether the current suffix is A, AB or neither. An A always moves to the A state; B from the A state moves to AB; any other continuation loses the match. Accept only if the final state is AB."
  ],
  "Overlapping signals": [
    "After finding ABA, its last A can also be the first letter of another occurrence.",
    "Track the longest suffix that is a proper prefix of ABA: empty, A or AB. On completing ABA, increase the count and keep suffix A. On other letters, retain the longest still-valid suffix. Deliver the count only at END."
  ],
  "Three phases": [
    "Once a B or C is read, the word cannot return to a previous letter's phase.",
    "Maintain phases for A, B and C, allowing skips over empty phases. A transition to an earlier phase is invalid. Track a rejection state and continue consuming inputs until END. The empty word is valid."
  ],
  "Divisible by three": [
    "You need only the remainder modulo 3, not the potentially very large value of the binary word.",
    "If the current remainder is r and the next bit is b, the next remainder is (2r + b) mod 3. Draw the transitions between remainders 0, 1 and 2 for both bits. Start at 0 and accept at END only in state 0."
  ],
  "Universal automaton": [
    "The rack describes a machine rather than a fixed word. Keep just the current state; let the rack decide how it changes.",
    "Use the supplied transition table to find the address of the next state for each bit. Make exactly one lookup per bit, replacing the current state. At end of input, use the state's acceptance address for the single final lookup."
  ],
  "Two become one": [
    "Both runs are already sorted. Which two values could be the next smallest?",
    "Keep a pointer in each run. Compare only the two current values, send the smaller and advance its pointer. A run can be empty, so test its bound before reading. Once one run ends, copy the rest of the other."
  ],
  "The popular choice": [
    "The input values are also valid rack addresses. You need not sort or store the entire stream.",
    "Use each value as an index into a zero-initialized frequency table. After counting, scan the table in ascending index order. Change your winner only for a strictly greater frequency, preserving the smallest index when tied."
  ],
  "Link the labs": [
    "Two labs need not be directly linked to belong to the same group. How can one index represent an entire connected component?",
    "Maintain a forest of parent pointers. A root points to itself. For every new connection, find both roots using the same routine. Only different roots require a parent update and reduce the component count."
  ],
  "Signal restored": [
    "Consider the last operation needed to transform one prefix into another. There are three possibilities, with different costs.",
    "Let d(i,j) be the edit distance between the first i IN letters and the first j rack letters. It is the minimum of d(i−1,j)+1, d(i,j−1)+1 and d(i−1,j−1)+[letters differ]. Update one row in place, keeping the old diagonal separately."
  ]
};

// A few original notes were broad or did not make essential edge cases
// explicit. Technical guidance here matches the actual instruction palette.
const technical = {
  "First day": "Drag TAKE to line 01 and SEND to line 02. Press Run. TAKE picks up the next sample; SEND delivers it.",
  "Odd one out": "A contains 2. Branch on NEG before subtracting. For nonnegative x, SUB A until negative; ADD A once, yielding 0 or 1. For negative x, ADD A until nonnegative. SEND and return to TAKE.",
  "Balanced": "Push positive tokens. Before POP on a negative token, test IF EMPTY. Save the closer on A; ADD A to the popped opener and test ZERO. If invalid, consume to the separator, drain the stack and send B = 0. Otherwise check the stack at the separator and send C = 1 only when empty.",
  "Looking glass": "Set B to N − 1. Test whether B − A is positive before any pair read; if not, accept. LOAD [A] and IF EQ [B] compare the pair using two reads. INC A and DEC B after a match. Mismatch rejects. D holds 1; subtract it from itself for 0.",
  "Tail code": "Use separate loops for no suffix, suffix A and suffix AB. IF END sends C = 0 from the first two loops or D = 1 from AB. After TAKE, compare with A and B: A always leads to suffix A; only B from suffix A leads to suffix AB.",
  "Three phases": "Separate loops can represent the phases. Compare input with the letter constants in A, B and C using IF EQ; transitions may jump forward but never backward. D holds 1; LOAD D then SUB D generates 0 for rejection. Check END before TAKE even in the rejecting loop."
};

export const hintTitles = Object.freeze(["Nudge","Strategy","Implementation"]);
export const hintCount = hintTitles.length;
export function hintsFor(level) {
  const pair=notes[level?.name];
  if (!pair || typeof level.hint!=="string") return [];
  return [...pair,technical[level.name]??level.hint];
}
// Stable original mission IDs are used for persistence (not display numbers).
// Malformed optional metadata must never make an otherwise valid save unusable.
export function cleanHintProgress(raw, levels) {
  const progress={};
  if (!raw || typeof raw!=="object" || Array.isArray(raw)) return progress;
  for (const l of levels) {
    const n=raw[l.i];
    if (Number.isInteger(n) && n>=1 && n<=hintCount) progress[l.i]=n;
  }
  return progress;
}
export function revealedHints(game, level) {
  const count=game?.hintProgress?.[level.i];
  return Number.isInteger(count) && count>=1 && count<=hintCount ? count : 0;
}
export function revealHint(game, level, requested) {
  const last=revealedHints(game,level);
  if (!hintsFor(level).length || !Number.isInteger(requested) || requested!==last+1 || requested>hintCount) return last;
  (game.hintProgress??={})[level.i]=requested;
  return requested;
}
