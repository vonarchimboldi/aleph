// Keyed by Project Euler problem so the explanations follow the lesson if its day changes.
export const debriefs = {
  1: [
    "For a positive divisor d, the greatest possible multiplier below N is k = floor((N − 1)/d). Its multiples add to d × k(k + 1)/2. Add the totals for the two divisors and subtract the total for their least common multiple, since every shared multiple was counted twice. For N ≤ 1 the sum is zero.",
    "A better representation of a problem can remove a loop entirely. The scan visits every candidate. Once you know the least common multiple, the formula uses a fixed number of arithmetic operations in the limit N.",
    "Below 13 with divisors 4 and 6, add 4 + 8 + 12 and 6 + 12, then subtract one 12. The total is 30."
  ],
  2: [
    "Keep the current term, the next term, and the sum from terms already visited. If the current term is even and within the limit, add it. Advance the pair from (a, b) to (b, a + b), computing the sum while both old values are still available. After the update, the pair again holds consecutive terms.",
    "The meaning that stays true at each iteration is an invariant. Naming it gives you a way to check a state update. You can generate a sequence with only the information its future values need.",
    "At a limit of 8, including the boundary gives 2 + 8 = 10. Excluding it gives 2. This test catches the boundary error."
  ],
  3: [
    "Divide out every copy of a factor before trying the next candidate. Keep the unfactored remainder, and continue while the candidate squared is at most that remainder. A composite remainder would have a factor no greater than its square root. If the remainder is greater than 1 when the search stops, it is the last prime factor.",
    "A mathematical bound makes it possible to stop a search early and still know the answer is complete. Here the bound tightens as confirmed factors shrink the remainder.",
    "For 49, the candidate 7 must still be tested because 7² equals the remainder. Factoring 84 produces 2, 2, 3, 7, whose product gives back the input."
  ],
  5: [
    "The Euclidean algorithm replaces a pair (a, b) with (b, a mod b), preserving its greatest common divisor. Stop when the second value is zero. For positive numbers, a × b divided by their greatest common divisor is their least common multiple. Starting from 1, combine the current least common multiple with each new value.",
    "A useful combined value lets you replace a growing list of requirements with one precise requirement. Any multiple satisfying the processed inputs must be divisible by their least common multiple. That invariant makes pairwise composition safe.",
    "For 4, 6 and 10, the running values are 4, 12 and 60. Rearranging the list or repeating 6 leaves the final answer at 60."
  ],
  7: [
    "Values below 2 are never prime. For other candidates, test divisors up to and including the square root. You can handle 2 separately and skip the remaining even candidates and divisors. Scan upward once, adding each prime you find until you have the requested number.",
    "Counting operations separately reveals two sources of work. Improving one prime query reduces its trial divisions. Reusing information across queries can also remove repeated checks. Day 6 changes that second part.",
    "The first six primes are 2, 3, 5, 7, 11 and 13. Check that 49 fails when you test 7 and that 2 is accepted."
  ],
  10: [
    "Keep a candidate mark for each number below the largest bound, with 0 and 1 excluded. For each still-marked prime p up to the square-root boundary, cross out its multiples starting at p². Smaller multiples have a smaller prime factor that has already handled them. To answer repeated sum queries quickly, keep cumulative totals of the primes you retained.",
    "This is the sieve. It spends memory and preparation time to share work between many queries. The same trade-off will appear when you build indexes and decide which data to keep ready for repeated reads.",
    "Below 20 the retained numbers sum to 77. With the same marks you can get 17 below 10. Count the work of building the table separately from the work of answering each query."
  ],
  35: [
    "Rotate the digits in a separate function and send each resulting integer through one prime lookup operation. A lookup can use its table for covered values and fall back to trial division for larger ones. Another valid design is to size the table to cover every possible rotation of your search candidates.",
    "Encapsulation gives callers a stable promise while leaving the representation free to change. Circular-prime search should only need to ask whether a value is prime. Its correctness should survive a switch from trial division to a table.",
    "When searching below 30, candidate 13 still needs a query for 31. Test that boundary and verify that the identical rotations of 11 do not cause the candidate to be counted twice."
  ],
  8: [
    "Keep the product of the nonzero digits in the current window and its number of zeros. Divide out a departing digit only when it is nonzero. Multiply in an arriving nonzero digit and adjust the zero count for each zero that moves. The window value is zero whenever its zero count is positive.",
    "A sliding window turns work on heavily overlapping inputs into a small update. The written invariant tells you which extra state you need when reversing an operation fails, as division does for zero.",
    "The three width-3 products in 20341 are 0, 0 and 12. For an earliest-index tie, replace the current winner only when a strictly larger product appears."
  ],
  50: [
    "Build a prefix table P in which P[j] is the sum of the first j primes and P[0] is zero. The sum in the half-open range from i to j is P[j] − P[i]. Use the prime table to check valid sums. Since the terms are positive, you can stop extending a run once its sum reaches the limit.",
    "A prefix sum is an index for a specific query. It trades one early pass and extra storage for constant-time range sums. Choosing the query first explains why this is the information worth storing.",
    "In the small list from the lesson, P[4] − P[1] gives 17 − 2 = 15. Below 100, indices 0 through 5 give the six-prime sum 41."
  ],
  29: [
    "Factor each positive base into primes. Raising it to an exponent multiplies every prime’s exponent by that value. Store the sorted pairs of prime and new exponent as a set key. Compare with exact integer powers on a small grid to check that equal values and only equal values collapse to the same key.",
    "A canonical representation turns a question about equality into a routine key lookup. The key keeps the structure needed for equality even when the fully expanded number would be expensive to store.",
    "Both 2⁴ and 4² produce the one-pair key (2, 4). Compare the key for 2⁵ to catch a test that accidentally treats equal key length as equal value."
  ],
  22: [
    "Parse the quoted file into names with a CSV reader. Normalize case according to one explicit rule before sorting. Score each name using the alphabetical values of its letters and its one-based position. Treat duplicates as separate records unless your input policy calls for deduplication.",
    "Separating parsing, normalization, sorting and scoring makes each step easier to test. It also makes clear which step changes when the input format or ordering policy changes.",
    "ADA, ANN and BOB sort in that order. Their contributions are 6, 58 and 57, for 121 total. An empty list contributes zero. Check that the mixed-case version follows the same normalization rule at sort and score time."
  ],
  26: [
    "In long division, record the digit position of each remainder before producing the next digit. Multiply the remainder by 10, emit the quotient digit, and carry the new remainder. Zero ends the decimal. A repeated nonzero remainder marks a cycle whose length is the difference between its two positions.",
    "A remainder is the full state for this computation. Two states that produce the same next digit can still have different futures. Repeating the full state guarantees the same future steps.",
    "For 1/6 the initial remainder 1 produces digit 1 and remainder 4. Remainder 4 produces digit 6 and returns to 4. There is one digit before the one-digit cycle. For 1/8, the remainder reaches zero."
  ],
  14: [
    "Define the length as the number of transitions to 1, and seed the cache with length 0 for 1. Follow a new start until it reaches a cached value. Walk the newly visited prefix backward, adding one at each link. If the run stops at a step limit without a known suffix, report that outcome without caching a finite length.",
    "Memoization helps when many inputs reach the same later state. The cache works because the next step depends only on the present value. The correctness of an entry matters more than keeping every entry.",
    "The known length from 3 is seven, so 6 has length eight. Under a bounded cache, compare lengths and transition counts with the uncached run on exactly the same starts."
  ],
  47: [
    "Use a prime sieve, then make one pass over the multiples of each prime p, starting at p. Increment the distinct-factor count once per multiple. When you scan the counts, keep the current streak and reset it when a number does not match. If you extend the table, fill the new range using every relevant prime before continuing the streak.",
    "This is the sieve idea applied to a different query. A known prime gives useful information about many table entries. Each update adds one fact instead of factoring each entry from scratch.",
    "12 gets one increment from 2 and one from 3. If your old range ends at 14, carry that matching entry forward so extending through 15 still finds the run 14, 15."
  ],
  24: [
    "With m distinct symbols remaining, each possible first symbol begins a block of (m − 1)! permutations. Divide the zero-based index by that block size to choose the symbol, then use the remainder as the index within its block. Repeat with the unused symbols. Check that the original index is between zero and n! − 1.",
    "Counting how much output lies under a choice lets you skip generating it. This is how you turn a generator into a direct lookup when the shape of its output is predictable.",
    "Index 4 for A, B, C skips two blocks of size 2, picks C, then finishes at index 0 within that block to give CAB. Repeated symbols make some blocks smaller. Count distinct arrangements using the remaining multiplicities."
  ],
  43: [
    "Grow a permutation one position at a time with unused digits. As each relevant block is completed, check its constraint immediately. If that block violates the rule, no later digit can repair it. A condition involving the final digit can be checked when that digit becomes known, or sooner only if you can prove it is already impossible.",
    "Backtracking becomes useful when the search can abandon a whole group of candidates at once. The reason you can rule out every descendant matters as much as the number of branches saved.",
    "In the tiny example, the second digit must be 2. Only 123 and 321 survive. Compare with filtering the full list to catch an unsafe early rejection."
  ],
  15: [
    "Let ways(r, c) count routes ending at grid intersection (r, c). The starting point counts as one route. At each other unblocked point, add ways from above and from the left, taking missing predecessors as zero. A blocked point contributes zero to each later count.",
    "Overlapping subproblems arise because many routes share the same corner. Counting routes to that corner once replaces repeated recursion and makes the blocked-cell variation a local change.",
    "A 2-by-2 grid of squares has six routes. An otherwise open 2-by-2 grid with its central intersection blocked has two. A zero-width grid has one route if its lane is open."
  ],
  18: [
    "For each triangle entry, store the best score of a route reaching that entry. Add its value to the larger score of its existing parents. Ignore missing parents, especially on negative-valued inputs. To return a path, keep the chosen parent at each entry and follow the choices backward from the best bottom-row score.",
    "Two routes reaching the same entry have identical choices from that point onward. That lets you discard the weaker prefix safely. This is the optimal substructure that makes dynamic programming possible here.",
    "In the small triangle, the bottom row’s best scores are 12, 14 and 13. The winner traces back through 4, 7 and 3. A fixed tie rule makes the returned path reproducible."
  ],
  67: [
    "Use the same update as Day 18 for each entry. A triangle of h rows has h(h + 1)/2 entries, while it has 2^(h − 1) complete routes. For the score alone, keep the previous row and the row you are computing. In-place updates also work if you preserve both old parent values until they are used.",
    "The number of possible solutions and the number of distinct calculation states can grow at entirely different rates. The choice of return value also matters. A path needs more information than its score.",
    "For 10, 20 and 40 rows, there are 55, 210 and 820 entry values to compute. Compare those counts with 512, 524,288 and 549,755,813,888 routes."
  ],
  31: [
    "Start with one way to make amount zero. Process coin types one at a time. For each coin value c, visit amounts from c upward and add the count for amount − c to the current count. The upward order lets you reuse the current coin. The outer order gives every combination one fixed construction order.",
    "The state and update order decide what the program counts. This is the difference between counting combinations of coins and counting sequences of choices.",
    "The count for amount 4 with coins 1 and 2 is three. To cap each type at two, read the previous type’s table and include zero, one, or two copies of the new coin. For this example only 1 + 1 + 2 and 2 + 2 remain."
  ],
  81: [
    "Treat each cell as a graph vertex with arrows to the right and down. Starting with the top-left cell’s value, give each later cell its own value plus the smaller available predecessor cost. In row order, both possible predecessors are ready before you need them. Store the chosen predecessor if you also need a path.",
    "An order that respects dependencies allows each value to be computed in a single pass. The same idea appears in build systems, task scheduling and dependency graphs.",
    "For the lesson grid, the two paths cost 7 and 8. A 1-by-1 grid costs its sole value. Sum the cells in the reconstructed route and compare with the reported cost."
  ],
  79: [
    "Make one vertex per symbol and an arrow for each required before-and-after relation. Repeatedly choose a vertex with zero incoming arrows, remove it, and remove its outgoing arrows. If multiple choices are available, there are multiple valid orders provided the graph is acyclic. If vertices are left but none is available, the remaining arrows contain a cycle.",
    "A topological sort turns local precedence rules into a global order without guessing whole arrangements. The graph also tells you when the available evidence allows multiple answers or contains a contradiction.",
    "With A before C and B before C, start with A to get the lexicographically first answer, ABC. Add C before A to make a cycle and check that your code reports a contradiction."
  ],
  82: [
    "Start with each left-edge cell’s own cost as a possible entry point. For any legal edge from a cell u to a cell v, improve the best cost for v if the cost to reach u plus v’s entry cost is smaller. Process improvements until no edge can reduce a cost. Take the smallest right-edge cost and trace predecessors back to the start.",
    "Relaxation is an update rule for a tentative answer. With vertical moves in both directions, the graph can contain cycles, so a single dependency order can miss a better route that appears later.",
    "The cheapest route through the sample starts on the top row and costs 4. Your trace should show that the cheaper route reaches the second column of the bottom row from above."
  ],
  83: [
    "Keep tentative distances and choose the unfinished node with the smallest known distance. Finalize it, then use its outgoing edges to improve its neighbors. A priority queue helps choose that node without scanning all tentative distances. If you insert a new entry on improvement, skip old entries when they are popped.",
    "This is Dijkstra’s algorithm. Every alternate route from the frontier must already cost at least as much as the smallest tentative distance, and nonnegative edges cannot make it cheaper. That is what makes a tentative value safe to finalize.",
    "With S→A costing 2, S→B costing 5, and B→A costing −4, A looks final at 2 but can be reached for 1. The failure concerns the finalization rule, even though this graph has no cycle."
  ],
  107: [
    "Sort links by cost. Add a link only if it connects different currently connected groups, then merge those groups. Stop when all vertices are connected. If the edges run out with several groups left, report that the graph is disconnected. A union-find structure supports the group lookups and merges.",
    "Kruskal’s algorithm makes a greedy decision you can prove safe. Consider a lowest-cost tree that includes the links already chosen. If it lacks your next edge, adding that edge creates a cycle. Exchange an edge on that cycle that crosses out of one of the current groups. That edge cannot be cheaper, because you are considering eligible edges in cost order.",
    "AB, BC and CD cost 7. By the time AC is considered, A and C are already connected. With equal costs, different choices can produce different trees with the same minimum total."
  ],
  54: [
    "Validate each card during parsing. Map each hand to an ordered comparison key, with category first and the deciding ranks next. For two pairs, put the higher pair before the lower pair, then the kicker. Treat A–2–3–4–5 as a straight with high card 5. Compare keys lexicographically and keep the label of each field for explanations.",
    "A small representation can make many special cases share one comparison. Separating the card format, scoring and comparing also lets you test rules directly and return an explanation from the same decision that declared the winner.",
    "A pair of 9s beats a pair of 8s even if the smaller pair has an ace kicker. Swapping the hands should reverse a win or loss. When all deciding fields match, the comparison returns a tie."
  ],
  96: [
    "Compute each blank’s allowed values from its row, column and box. If any blank has no candidates, undo the last guess. Otherwise try candidates in a blank with the fewest remaining choices. Each recursive step must restore the previous grid before trying a different placement.",
    "Constraints prune possibilities before a guess can waste a long search. Choosing a highly constrained blank tends to expose contradictions earlier. The choice changes the amount of work while the legality rules define the set of solutions.",
    "In the sample the row requires 2 while the column forbids it, so that blank has no candidates. To detect a second solution, continue searching after the first and stop at two distinct completed grids."
  ],
  59: [
    "Keep the message and the toy key as byte sequences. XOR each byte with the key byte at the corresponding repeating position. Applying the same operation with the same key again recovers the original byte. Try candidate toy keys against synthetic inputs and rank outputs by a stated rule for plausible text.",
    "The byte operation gives an exact round-trip guarantee. Choosing which decoded text is plausible adds a separate assumption. Giving those two parts separate tests lets you see what kind of failure you are looking at.",
    "65 XOR 5 gives 68, and 68 XOR 5 gives 65. Two candidate keys can both produce printable text on a short message. That is a counterexample to treating printability as proof of the key."
  ],
  84: [
    "Represent the current square and any additional information required by the board rules, such as the count of consecutive doubles. Draw dice, apply the movement rules, and record the final square according to the counting rule you chose. Use known tiny boards to check transitions. Compare estimates across several seeds and run lengths.",
    "Simulation separates rule correctness from uncertainty in an estimate. A known case checks the program. Repeated runs show how much sampling noise remains. With enough state to determine transition probabilities, the same system can also be described as a Markov chain.",
    "On the three-square deterministic board, six moves land twice on each square. Redirecting a square’s visits changes later starting positions too. Check where the redirected visits go and rerun the experiment to see the long-run effect."
  ],
  60: [
    "Treat each candidate prime as a vertex. Connect a pair only if concatenating in both orders gives primes, and cache those checks. A valid set is a clique, meaning every pair is connected. When extending an increasing list, keep only candidates compatible with every chosen vertex. If the partial sum plus the cheapest remaining choices is already too large, discard that branch.",
    "The final exercise combines reusable prime lookup, cached pair checks, graph representation and search pruning. A justified bound turns “the best result I found” into a statement about the whole search.",
    "37 and 73 establish one edge. For a reported set, test both concatenations for every pair. Once you have a set of sum S, every member of any strictly better set must be below S. Search that finite range with safe pruning before calling the result a global minimum."
  ]
};
