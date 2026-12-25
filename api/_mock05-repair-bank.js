// Each set opens after the learner has reconstructed the original in the tutor.
import {tags} from '../mock-prep/mock-05/tags.js';

const nat=(skill,prompt,solution,hint,why)=>({type:'NAT',marks:2,skill,prompt,answer:[solution,solution],hint,why});
const mc=(skill,prompt,options,letter,hint,why)=>({type:'MCQ',marks:2,skill,prompt,options,answer:[letter],hint,why});
const ms=(skill,prompt,options,letters,hint,why)=>({type:'MSQ',marks:2,skill,prompt,options,answer:[...letters],hint,why});
const step=(ask,tip,check)=>({ask,tip,check});

function lesson(number,id,title,launch,first,firstAnswer,idea,questions,extra={}) {
  return {id,day:4,subject:tags[number-1].subject,anchors:[number],title,launch,first,firstAnswer,idea,
    questions:questions.map((q,i)=>({...q,id:id+'-'+(i+1)})),references:[],...extra};
}

export const mockFiveRepairSets=[
  lesson(56,'join-counts','How many keys could produce this join?',
    'Start with Q56. Reconstruct the two six-row tables you considered. If you had no table, try two with five distinct keys apiece. What would convince you that every arrangement with five keys fails?',
    'Suppose k occurs twice in R and three times in S. How many different pairs can SQL emit for this one key? What would SELECT DISTINCT R.k return instead?',
    'Label the copies r₁,r₂ and s₁,s₂,s₃. Each r pairs with all three s rows. That gives six joined rows and one distinct key.',
    'Write one row of a frequency table for each common key. The join size is Σ rᵢsᵢ. A maximum needs two arguments. Exhibit tables at the proposed size, then bound every larger size. A single failed arrangement only rejects that arrangement.',
    [
      nat('Construct a witness','R and S each have five rows, identical key sets and no nulls. Their equality join emits nine rows with duplicates. What is the largest possible number of distinct keys?',3,
        'Try four keys first. Then move one surplus occurrence in one table.',
        'Five keys give five matches. Four give at most 4+1+1+1=7. Three work with counts (3,1,1) and (2,2,1), giving 6+2+1=9.'),
      nat('Read a different constraint','A catalogue contains exactly one row per product. An order table contains 12 rows, including three with null product IDs and two with non-null IDs absent from the catalogue. How many rows does a standard SQL LEFT JOIN from orders to catalogue return on ID equality?',12,
        'For one order, count its output rows separately when it has zero and one match.',
        'Seven orders match once. Each of the five unmatched orders contributes one null-extended row. Duplicated order IDs cannot multiply the unique catalogue match.'),
      nat('Find a sharp bound','R has eight rows, S has seven. Each has exactly the same three non-null keys. What is the largest equality join size counting duplicates?',32,
        'Put one copy of each key on both sides. Which allocation maximizes the extra pairings?',
        'Five surplus rows meet four surplus rows in at most 20 extra pairs. Including the 3 baseline and 5+4 single-surplus pairs gives 32, attained by (6,1,1) and (5,1,1).'),
      ms('Test possible totals','Two four-row tables have exactly the same three distinct non-null keys. Which equality join sizes are possible with duplicates?',['4','5','6','7'],'BC',
        'Each side repeats exactly one key.',
        'The repeated keys differ or coincide. The products sum to 2+2+1=5 or 4+1+1=6. This exhausts the cases and rules out both extremes.'),
      nat('Use unmatched keys','R has counts a:3, b:2, c:1. S has counts a:2, b:4, d:3. How many rows does a FULL OUTER JOIN on equality return?',18,
        'Count matched pairs before adding rows that have no partner.',
        'Keys a and b contribute 6+8. The unmatched c row and three d rows each appear once. Total 14+1+3=18.')
    ],{day:2,steps:[
      step('With five shared keys and six rows per table, list all possible frequency patterns up to reordering. Where can the repeated keys sit?','Reserve one row per key in each table.','Both lists have counts (2,1,1,1,1). Repeating the same key gives 8 joined rows. Different repeated keys give 7. Six distinct keys give just 6.'),
      step('Can four keys actually yield ten rows? Write the two lists and count the matches for each key.','Try splitting each table’s two surplus rows across two keys.','R and S can both be a,a,b,b,c,d. There are 4 pairs for a, 4 for b and one each for c,d. This attains 10, so the maximum is four, option C.'),
      step('If both sides contain n rows and d identical distinct keys, what is the largest join?','Write rᵢ=1+xᵢ and sᵢ=1+yᵢ. Bound Σ xᵢyᵢ by counting all pairs of surplus rows.','Each surplus sum is n−d. Expanding gives 2n−d+Σ xᵢyᵢ ≤ 2n−d+(n−d)². Put every surplus row on the same key to attain it. For n=6,d=4 the bound is 12. The witness above establishes that 10 is feasible too.')
    ],references:[{year:2026,number:42,page:27,label:'Write down every common attribute at each natural join. Explain which tuple survives each selection before joining the branches.',
      check:'The left branch retains (P3,Q3,R2,S1). On the right the surviving P,Q pairs are (P1,Q1), (P1,Q2), (P2,Q1). None shares its P,Q,S triple with the left tuple. The result is empty (D). Here the projections use set semantics.'}],
    reflection:'Which two lines of your solution establish feasibility and optimality? What would change if the two key sets could differ?'}),
  lesson(49,'null-update','Which direction does a rank-one update repair?',
    'Revisit Q49. For each option mark supported, ruled out or still open. Record what you assumed about the two null vectors. Keep a blank space beside any claim you cannot yet justify.',
    'For A+pqᵀ, which vector determines the scalar read from an input x, and which vector specifies the direction added to Ax? What is missing from the image of A?',
    'The update sends x to p(qᵀx). The input direction lost by A is v. Every Ax is perpendicular to u, so u spans the missing output direction.',
    'An update must detect a vector in ker A and write outside im A. When each defect has dimension one, test qᵀv and uᵀp. A zero in the first leaves v in the kernel. A zero in the second leaves the range inside u⊥.',
    [
      ms('Check each direction','A = [[0,1],[0,0]]. Which updates make A invertible? Here e₁,e₂ are the coordinate columns.',['e₁e₁ᵀ','e₂e₁ᵀ','e₁e₂ᵀ','(e₁+e₂)e₁ᵀ'],'BD',
        'Write the new first column. Is it independent of the second?',
        'The original map sends the second input to the first output. Update A keeps both columns on one line. B gives the swap matrix. C doubles the existing entry. D makes column one (1,1)ᵀ while column two stays (1,0)ᵀ.'),
      nat('Change the defect','A is a real 6×6 matrix of rank 4. What is the minimum rank of B for which A+B can be invertible?',2,
        'Work in separate bases for the domain and range.',
        'Rank subadditivity requires 4+rank B ≥ 6. Choose two independent missing outputs and map a basis of ker A to them, setting B to zero on a complementary input space.'),
      mc('Distinguish the two kernels','For any real m×n matrix A and nonzero w in Rⁿ, when is AᵀA+wwᵀ positive definite?',['Always','Exactly if ker A ∩ w⊥ = {0}','Exactly if w belongs to ker A','Exactly if rank A = n−1'],'B',
        'Evaluate the quadratic form on an arbitrary vector.',
        'Its value is ‖Ax‖²+(wᵀx)². Both terms vanish together on the stated intersection. Full column rank also works. A kernel of dimension two or more always meets w⊥ nontrivially.'),
      nat('Measure the update','Let A=diag(3,0,2), p=(1,2,0)ᵀ, q=(0,4,1)ᵀ. Find det(A+pqᵀ).',48,
        'Expand along the first column.',
        'The updated rows are (3,4,1), (0,8,2), (0,0,2). Multiply the diagonal entries. Only the second components of p and q affect this determinant.'),
      ms('Vary the sign','P is an orthogonal projector with one-dimensional kernel spanned by a unit vector w. Which statements hold?',['P+wwᵀ=I','P−wwᵀ is singular','P−wwᵀ is orthogonal','2P+wwᵀ is positive definite'],'ACD',
        'Use an orthonormal basis ending in w.',
        'On w⊥, P is identity. On w it is zero. The three maps have respective eigenvalue pairs (1,1), (1,−1), (2,1). The middle map reflects w, so it is invertible and orthogonal.')
    ],{day:2,steps:[
      step('Take A with rows (0,1,0), (0,0,1), (0,0,0). Find u and v, then test A and C from the original options.','Check which coordinate A ignores and which output coordinate is always zero.','Take u=e₃ and v=e₁. Both uuᵀ and vuᵀ read the third coordinate. Each still kills e₁ when added to A. This one legal example rules out both universal claims A and C.'),
      step('For option B, take x with zero quadratic form. Which two conditions does this impose?','Express each term as a square.','‖Ax‖²+(vᵀx)²=0 forces x∈span(v) and x⊥v, so x=0. The matrix is symmetric and the form is strictly positive for every nonzero x. B is supported.'),
      step('For option D suppose Ax+u(vᵀx)=0. Which multiplication removes Ax? Finish the proof and revisit every option.','Multiply on the left by uᵀ.','This gives ‖u‖²vᵀx=0, hence vᵀx=0 and Ax=0. Again x=0. D is supported. The same proof works for pqᵀ if (uᵀp)(qᵀv)≠0. The exact set is B,D.')
    ],references:[{year:2025,number:28,page:16,label:'Resolve every option by decomposing a vector into its part along x and its part perpendicular to x.',
      check:'I+xxᵀ doubles a unit x and fixes its orthogonal complement. It has full rank and is invertible. Zero is absent from its spectrum. Its inverse scales x by 1/2 and fixes x⊥, so the inverse is positive definite. Select A,B.'}],
    reflection:'Construct one A for which all four updates in Q49 work. Why does that example alone fail to prove a universal claim?'}),
  lesson(55,'last-roll','What information survives the last roll?',
    'Return to Q55. Write what you believed the conditioning event told you. After the first odd roll, list the six possible next faces and say whether each ends the game.',
    'Compare the histories 1,2 and 2,1. Which next faces cause the two-odd stopping event in each history?',
    'After 1,2 no single next face completes two odds. After 2,1 any odd face does. Each history is still active. Only the most recent parity matters.',
    'Use a separate unknown for each distinct continuation law. Each equation conditions on one more roll. A winning terminal branch contributes probability times 1, a losing branch contributes zero, and a continuing branch contributes its probability times the value of its next state.',
    [
      nat('Change the alphabet','Flip a fair coin until H or two consecutive tails. Given that the first flip was T, what is the probability of finishing with H?',0.5,
        'List both possible second flips.','The next H wins and the next T loses. There are no continuing branches.'),
      mc('Change the reset probability','Each independent draw gives red with probability 1/4, blue with 1/4 and grey otherwise. Stop on red or consecutive blues. Starting with a fresh history, what is the probability of red winning?',['1/2','2/3','4/5','5/6'],'D',
        'After a blue, grey resets the run.',
        'With fresh value p and blue value q, p=1/4+q/4+p/2 and q=1/4+p/2. Thus p=1/2+q/2=5/8+p/4, giving p=5/6.'),
      nat('Change the payoff','For independent fair coin flips, what is the expected number of additional flips to see HH if the previous flip was H and the game is active?',4,
        'Charge one flip even on a terminal branch.',
        'From fresh, E=1+(E+H)/2. From a single head, H=1+E/2. Therefore E=6 and H=4.'),
      mc('Condition on survival','Roll a fair die until a six or consecutive odds. Given survival through two rolls, what is the probability that the second roll was odd?',['1/2','3/5','3/8','1/3'],'C',
        'Count ordered pairs among the five non-six faces, then eliminate odd-odd.',
        'There are 25−9=16 surviving pairs. Exactly 2×3=6 have an even non-six followed by an odd. The conditional probability is 6/16.'),
      nat('Introduce overlap','A fair coin has just produced H. How many further flips are expected until HTH first occurs, counting the completing flip?',8,
        'Track the longest suffix that begins HTH. What does HH leave?',
        'Use E,H,T for no match, H and HT. E=2+H, H=1+(H+T)/2 and T=1+E/2 since H completes HT. Thus H=2+T=3+E/2, giving H=8. The expected additional count is 8.')
    ],{day:3,steps:[
      step('Let p be the chance of a six winning with no odd pending, q the chance with one odd pending. Write the equation for the requested state.','A 6, an odd and a 2 or 4 have three different consequences.','The given first odd puts us in q. The next six wins, three odds lose, and faces 2,4 reset. Thus q=1/6+2p/6.'),
      step('From a reset, what follows an odd? Solve the simultaneous equations.','An odd starts a run of length one.','p=1/6+3q/6+2p/6. Subtracting the equation for q gives p=3q/2. Substitute into 6q=1+2p to get q=1/3 and p=1/2. The question asks for q, option B.'),
      step('How would the equations change if you wanted the expected additional time?','Every branch consumes the next roll.','Write E=1+3H/6+2E/6 and H=1+2E/6. The solutions are E=3 and H=2. The transition diagram stays the same while the quantity accumulated changes.')
    ],references:[{year:2024,number:36,page:21,label:'Draw the states before writing the equations. Decide whether the last roll costs one unit of time.',
      check:'With zero and one trailing even respectively, E₀=1+(E₀+E₁)/2 and E₁=1+E₀/2. Solve to obtain E₀=6 rolls from the start (C).'}],
    reflection:'Which phrase in the question tells you whether to return p or q? Give one example in which tracking only the last roll would be insufficient.'}),
  lesson(44,'safe-joins','Can the join invent a tuple?',
    'For Q44, mark each family supported, ruled out or open. Which pair of attributes remembers that a particular A occurred with a particular C?',
    'Can distinct A values share the same B? Which direction does A → B constrain?',
    'Yes. Only two rows agreeing on A must agree on B. Matching on B may combine unrelated A and C values.',
    'AB,AC,CD reconstructs each AC pair with its forced B and D. AB,ACD uses A to restore B. ABC,CD uses C to restore D. For AB,BC,CD project (1,7,8,2) and (2,7,9,3). The join now admits (1,7,9,3). Thus A,B,D survive and C fails.',
    [
      mc('Check the overlap','For R(A,B,C) with only A → B, which decomposition is guaranteed lossless?',['AB, BC','AB, AC','AC, BC','A, BC'],'B','Does the common part determine one projection?','AB and AC meet on A, which determines AB. For the others the overlap can be shared by rows with unrelated remaining values.'),
      nat('Count spurious rows','R consists of (1,x,4), (2,x,5), (3,x,6) on ABC. How many new tuples appear in πAB(R) ⋈ πBC(R) under set semantics?',6,'Count all pairs that agree on x.','All three A values combine with all three C values. Nine results include the original three.'),
      ms('Check both directions','R(P,Q,R) has P → Q and Q → R. Which pairs of projections are always lossless?',['PQ, QR','PR, QR','PQ, PR','P, QR'],'AC','Compute the closure of the intersection.','Q determines QR and P determines PQ. R need not determine Q or P, so B can cross unrelated rows. D forms a Cartesian product.'),
      nat('Find a smallest witness','With only X → Y on XYZ, what is the minimum size of a relation whose XY and YZ projections join to strictly more rows?',2,'Can one tuple produce two combinations?','One tuple joins to itself. (1,b,1) and (2,b,2) are legal and produce four tuples.'),
      mc('Separate two properties','On ABC let A → B and B → C. For the decomposition AB, AC, which is true?',['Lossless and dependency preserving','Lossless only','Dependency preserving only','Neither'],'B','Can the projected dependencies imply B → C?','A determines both projections so reconstruction works. The projected nontrivial rules reduce to A → B and A → C. The closure of B under those rules omits C.')
    ]),
  lesson(58,'commuting','Which blocks can a commuting matrix mix?',
    'For Q58, draw the three columns of X separately. What dimension did you assign to each column? Explain what AY=YA requires on vectors fixed by A.',
    'If Ax=x, what does A(Yx)=Y(Ax) say about Yx? Repeat with Ax=0.',
    'Y preserves both the image and the kernel of the projector. Every vector splits as Ax+(x−Ax) in these complementary spaces.',
    'The three independent column choices give 3r=6. In a basis adapted to the image and kernel, A=diag(I₂,0₃). The cross blocks of Y vanish and either square block is free. Thus dim ker F=2²+3²=13. Orthogonality is unnecessary.',
    [
      nat('Count columns','P²=P has rank 3 on R⁷. Find the solution dimension of PX=X for X of size 7×4.',12,'Place each column in im P.','Each of four columns independently has three degrees of freedom.'),
      nat('Reverse the sign','P=diag(1,1,0,0,0). Find the dimension of the space of 5×5 Y satisfying PY+YP=0 over the reals.',9,'Each entry is multiplied by a sum of two diagonal entries.','Only indices with both diagonal values zero are free. The bottom 3×3 block has nine entries.'),
      nat('Change the spectrum','D=diag(1,1,2,3,3,3). How many degrees of freedom does DY=YD allow in real 6×6 Y?',14,'Test a single matrix unit.','The coefficient on yᵢⱼ is dᵢ−dⱼ. Equal-value blocks contribute 4+1+9.'),
      nat('Count the image','P²=P on R⁶ has rank 2. Find the rank of the map Y ↦ PY−YP on all real 6×6 matrices.',16,'Which output blocks can be arbitrary?','Each off-diagonal block is copied up to a sign. Their dimensions are 2×4 and 4×2.'),
      nat('Link different spaces','P and Q are projectors on R⁴ and R⁵ with ranks 1 and 2. Find the dimension of solutions PY=YQ for real 4×5 Y.',11,'Map the image of Q into the image of P, and the kernel of Q into the kernel of P.','The image block contributes 1×2 and the kernel block 3×3. The cross blocks are zero.')
    ]),
  lesson(42,'binary-atoms','How much probability can sit on exactly one success?',
    'In Q42, name the joint event you counted. What restrictions did you place on the triple intersection, and which assumptions justify them?',
    'If X and Y are fair indicators with zero covariance, what is E[XY]? What does that tell you about the 110 and 111 atoms together?',
    'Their sum is P(X=Y=1)=1/4. The pairwise information fixes that sum while leaving its split open.',
    'Put t=P(111). Each two-success atom has mass 1/4−t. The marginal for X forces P(100)=t, and similarly for 010,001. Finally P(000)=1/4−t. Taking t=1/4 gives 3/4 on exactly one success (D). The four occupied atoms form a witness.',
    [
      nat('Use the marginal constraint','Three pairwise independent fair bits have P(111)=0.1. Give P(100).',0.1,'Subtract 111 from each pair first.','Each double-only mass is 0.15. Hence 0.5−0.15−0.15−0.1=0.1.'),
      nat('Change the event','For three pairwise independent fair bits, what is the smallest possible probability of at least two ones?',0.25,'Consider the all-ones atom and the three double-only atoms.','The sum is 3/4−2t and t≤1/4. Uniform mass on 111,100,010,001 attains the bound.'),
      mc('Test higher dependence','X,Y are independent fair bits and Z=X XOR Y. Which probability is zero?',['P(Z=0)','P(X=Y=1)','P(X+Y+Z=1)','P(X=Z)'],'C','Enumerate four equiprobable inputs.','The outputs are 000,011,101,110. The other probabilities are 1/2, 1/4 and 1/2.'),
      nat('Use moments','Four pairwise independent fair bits have sum S. Find E[S(S−1)].',3,'Count ordered pairs of distinct successes.','There are twelve ordered pairs, each with mean product 1/4.'),
      nat('Remove a constraint','Three indicator variables each have mean 1/2, with arbitrary dependence. Maximize the probability of exactly one success.',0.75,'Upper bound E[S] by separating S=1 from its complement.','1.5 ≤ p+3(1−p) forces p≤0.75. Equal mass on 100,010,001,111 attains it even with the weaker assumptions.')
    ]),
  lesson(48,'closed-vertices','When does a late path change the answer?',
    'Trace Q48 in two columns. Write the labels the algorithm freezes on the left and the costs of legal paths on the right. Which inequality did you test at equality?',
    'Can x change any tentative label before B is finalized?',
    'No. A is frozen at 2 and T at 4 before B at 5. The edge to A is then ignored.',
    'True costs are min(2,5+x) and min(4,6,7+x). Both differ from the frozen labels exactly when x<−3, option C. At −3 the paths tie. A changed path need not change a distance.',
    [
      nat('Trace finalization','Edges s→a:3, s→b:6, b→a:−5, a→t:2 only. If closed vertices never reopen, how many final distances from s are wrong?',2,'Compare the path via b with both frozen labels.','The algorithm fixes a=3,t=5. The true costs are 1 and 3, so two labels fail.'),
      mc('Allow another route','Edges s→a:2, s→b:4, b→a:x, a→t:5, s→t:3 only. With no reopening, when are both a and t wrong?',['x<−2','x≤−6','x<−6','x<0'],'C','Find the stronger of the two strict inequalities.','a improves for 4+x<2. The direct t label 3 improves only for 9+x<3. Their intersection is x<−6.'),
      nat('Check a tie','Edges s→a:2, s→b:5, b→a:−3, a→t:1 only. With permanent finalization, how many distances are wrong?',0,'Are the two paths to a unequal?','Both paths have length 2. Hence t=3 via either and all distances are correct.'),
      ms('Select a guarantee','Which conditions individually guarantee the stated algorithm is correct on a finite directed acyclic graph from s?',['All edges are nonnegative','Only one edge is negative','Each reachable vertex other than s has a unique path from s','All edges leaving s are positive'],'AC','Can a vertex be reached later by a cheaper route?','A gives the usual shortest-path argument. In C, the only finite label a vertex can ever receive is its true cost. Edges s→a:2, s→b:5, b→a:−4 refute B and D.'),
      nat('Find the unaffected vertex','Edges s→a:1, s→b:6, b→a:−8, a→t:9, b→t:0 only. How many distances are wrong if finalized vertices stay closed?',1,'t may receive a direct improvement from b.','The algorithm fixes a=1 and later t=6. The true a is −2, but t via a would cost 7, so t=6 is correct.')
    ]),
  lesson(28,'call-counts','What exactly does a recursive call count?',
    'On Q28, draw only the children of F(2). Did you count the current invocation? Which arguments can occur below the base threshold?',
    'Write the total calls made by F(2), including the call that returns immediately on a negative argument.',
    'F(2) itself, F(1) and F(−1) contribute three calls. Every n≤1 costs one invocation.',
    'C(n)=1+C(n−1)+C(n−3) above the base. For n=2 to 6 this gives 3,5,7,11,17. Independent subtrees may evaluate the same argument. Every internal call has two children, so 17 calls imply eight internal calls and nine leaves.',
    [
      nat('Change the offsets','G(n) stops for n≤0, otherwise calling G(n−1) and G(n−2) once each. Count all invocations of G(4) without caching.',15,'Include G(−1).','The counts from n=1 upward are 3,5,9,15 with base count 1.'),
      nat('Count only leaves','A recursion tree has 19 internal vertices, each with two children. How many leaves are there?',20,'Count its edges in two ways.','With L leaves the edge count is 38=19+L−1. Hence L=20.'),
      nat('Change the metric','F stops for n≤1, otherwise calling F(n−1), F(n−3). For F(6) how many distinct argument values occur?',8,'Take the union of labels on all branches.','The long branch visits 6 through 1. Calls from 3 and 2 also reach 0 and −1. Count the integers from −1 to 6.'),
      nat('Charge cache hits','G(n) returns immediately for n≤1. Otherwise on a cache miss it calls G(n−1), G(n−2) and stores the result. Hits return immediately. Starting empty, count all invocations of G(7), including hits.',13,'Count the invocations that actually create children.','Only 2 through 7 expand, once each. Six expansions create twelve calls in addition to the root.'),
      nat('Change the arity','A function stops for n≤0 and otherwise makes three calls on n−1. With no caching, how many invocations occur from n=3?',40,'Count levels including the root.','The levels have sizes 1,3,9,27 and sum to 40.')
    ]),
  lesson(54,'pivot-totals','Which comparison totals have a witness?',
    'On Q54, mark each total supported, ruled out or open. For a supported total give pivot ranks. For a rejected total give a bound or exhaust the splits.',
    'For four keys, split on each possible first pivot rank. Can you obtain both four and six comparisons? What about five?',
    'A 1+2 split costs 3+1=4. A 0+3 split costs 3 plus either 2 or 3. Thus C₄={4,5,6}.',
    'Combine two attainable child costs and add n−1. The minima through n=7, starting at n=0, are 0,0,1,2,4,6,8,10. For 7 keys, 20=6+14 using a six-key chain with a balanced last three. 9 is impossible. 10=6+2+2 and 16=6+10 with a singleton and a five-key chain. Hence A,C,D.',
    [
      nat('Build a minimum','Under the same stable first-pivot rule on distinct keys, find the minimum comparison count on eight keys.',13,'Test every unordered split of the seven remaining keys.','The child minima for splits 0+7, 1+6, 2+5, 3+4 sum to 10,8,7,6. Add 7.'),
      nat('Count input orders','How many permutations of five distinct keys incur the maximum under stable first-pivot quicksort?',16,'Each nontrivial pivot must have an empty side.','Choose the smallest or largest remaining key at sizes 5,4,3,2. Each of the 16 sequences fixes a unique input.'),
      ms('Enumerate a small set','Which totals can stable first-pivot quicksort achieve on five distinct keys?',['5','6','8','9'],'BCD','Combine the two child totals for each split.','Add 4 to {4,5,6} for 0+4, {2,3} for 1+3 and {2} for 2+2. The union is 6 through 10.'),
      nat('Trace stable partition','With stable first-pivot partitioning, count comparisons on [4,1,6,2,5,3].',9,'Record the two ordered children of 4.','The root costs 5. [1,2,3] costs 2+1 and [6,5] costs 1.'),
      nat('Constrain the root','Nine distinct keys use stable first-pivot quicksort. The first pivot has rank four. Find the largest comparison count.',21,'Maximize the two children separately.','The children have sizes 3 and 5. Both can be chains, giving 8+3+10=21.')
    ]),
  lesson(61,'tail-count','When does the last comparison happen?',
    'On Q61, write one seven-letter output word. Circle the exact emission that makes a list empty. Which suffix is then forced?',
    'If a merge makes five comparisons on seven keys, what must the fifth and sixth origins have in common, if anything?',
    'They must differ. The fifth emission exhausts one list and the final two keys come from the other. A five-letter prefix leaving both lists live would require another comparison.',
    'If the last two symbols are B,B, position five is A and positions 1–4 contain two A, giving C(4,2)=6. If the tail is A,A, position five is B and the prefix of four contains one A, giving C(4,1)=4. The cases are disjoint. Total 10.',
    [
      nat('Shorten the lists','Merge two sorted lists of lengths 2 and 3 with distinct keys. How many origin words require exactly three comparisons?',3,'Fix the final two origins, then force the third.','Tail BB forces A at position 3 with one A among the first two. Tail AA forces BBB first. Total 2+1.'),
      nat('Require the last comparison','Merge lists of lengths 4 and 4 with distinct keys. How many origin words require seven comparisons?',40,'The final two letters must differ.','Each ending AB or BA leaves three A among six positions. That gives 2×20=40.'),
      nat('Count a range','Merge lists of lengths 2 and 5 with distinct keys. How many words need at most three comparisons?',3,'Which list can run out that early?','Both A positions must lie among the first three slots. Choose two of three.'),
      nat('Use a specified tail','Merge lists of lengths 4 and 5 with distinct keys. Exactly six comparisons occur and the remaining three keys come from the second list. Count origin words.',10,'Force A in position six.','The first five positions contain three A and two B, giving C(5,3)=10.'),
      nat('Use a distribution','All origin words for lists of lengths 2 and 2 are equally likely. Give the probability of exactly two comparisons as a decimal rounded to two places.',0.33,'Which two words have all of one list first?','AABB and BBAA out of six possible words give 1/3, rounded to 0.33.')
    ]),
  lesson(63,'boundary-tie','When do two candidates tie for the global minimum?',
    'On Q63, mark every candidate on the interval before comparing values. Which boundary can compete with the interior local minimum?',
    'Put t=√a. For 0<t<2, use the derivative sign on each of the three pieces. Where can a minimum occur?',
    'f increases, decreases, then increases across −t and t. Only −2 and t can win. For t≥2 it decreases throughout the interior, giving a unique minimum at 2.',
    'For 0<t<2, f(−2)−f(t)=−8+6t²+2t³=2(t−1)(t+2)². Equality occurs only at t=1, hence a=1 (B). At t=2 the stationary point and the right boundary coincide.',
    [
      nat('Rescale the interval','For a>0, x³−3ax on [−4,4] has two distinct global minimizers. Find a.',4,'Use x=2z.','The objective becomes 8(z³−3(a/4)z) on [−2,2]. The tie occurs at a/4=1.'),
      nat('Change one endpoint','How many distinct minimizers does x³−3x have on [−2,1]?',2,'Check the derivative and count a boundary stationary point once.','The endpoints −2 and 1 both give −2. The only interior stationary point −1 is a local maximum.'),
      nat('Compare equal values','Find the sum of the distinct global maximizers of x³−3x on [−2,2].',1,'Use odd symmetry or evaluate all candidates.','The maximum 2 occurs at −1 and 2. Their sum is 1.'),
      mc('Move to a half interval','For b>0, where is the global minimum of x³−3bx on [0,3]?',['0','√b for all b','min(√b,3)','3 for all b'],'C','Inspect the sign on either side of √b.','The function decreases up to √b, increasing thereafter if that point lies inside. Beyond the interval the right endpoint wins.'),
      nat('Detect coincidence','For f(x)=(x²−4)² on [−2,2], how many distinct global minimizers are there?',2,'Use nonnegativity and list distinct zeros.','The zero value is attained exactly at the endpoints ±2. Counting stationary points as well would duplicate each endpoint.')
    ])
];
