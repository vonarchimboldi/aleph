// Each set opens after the learner has reconstructed the original in the tutor.
import {tags} from '../mock-prep/mock-06/tags.js';

const nat=(skill,prompt,solution,hint,why)=>({type:'NAT',marks:2,skill,prompt,answer:[solution,solution],hint,why});
const mc=(skill,prompt,options,letter,hint,why)=>({type:'MCQ',marks:2,skill,prompt,options,answer:[letter],hint,why});
const ms=(skill,prompt,options,letters,hint,why)=>({type:'MSQ',marks:2,skill,prompt,options,answer:[...letters],hint,why});
const step=(ask,tip,check)=>({ask,tip,check});

function lesson(number,id,title,launch,first,firstAnswer,idea,questions,extra={}) {
  return {id,day:4,subject:tags[number-1].subject,anchors:[number],title,launch,first,firstAnswer,idea,
    questions:questions.map((q,i)=>({...q,id:id+'-'+(i+1)})),references:[],...extra};
}

export const mockSixRepairSets=[
  lesson(54,'heap-stop','Can the replacement stop here?',
    'Draw the ten positions in Q54. Mark what you knew about the last key before the deletion. What would force it to move again?',
    'In a one-based max-heap with six distinct keys, which keys must exceed the last key?',
    'Its parent at 3 and the root at 1. The heap gives no ordering between siblings.',
    'Keep the old inequalities while tracing the new path. To rule out a stop, identify a surviving child that must be bigger. To establish a possible stop, exhibit a legal initial heap.',
    [
      nat('Find the chain','In a one-based binary max-heap of 19 distinct keys, add the indices of all proper ancestors of position 19.',16,
        'Divide by two and take the floor each time.','The chain is 9, 4, 2, 1. The sum is 16.'),
      mc('Use the old path','Move the last key of a distinct-key max-heap of size 14 to the root, remove the last slot and sift down. If it reaches 3, which child must still beat it?',['6','7','Both','Neither'],'B',
        'Which child was above 14?','Index 7 was the parent of 14. Index 6 is on another branch.'),
      nat('Trace a deletion','Delete the maximum of [80,63,71,34,52,59,51,20,18,45,42,55] in level order. At which one-based index does the replacement stop?',6,
        'Cross out slot 12 before comparing.','55 follows 71 to index 3 and 59 to index 6. Its only former child was deleted.'),
      ms('Prove reachability','A distinct-key max-heap occupies 1 through 7. Move the last key to the root, remove slot 7 and sift down. Which final indices are possible?',['1','2','3','6'],'BCD',
        'Try arranging the two root children in either order.','The old 3 beats the moved key, ruling out 1. Heaps [9,8,7,3,2,1,6], [9,7,8,3,2,1,6] and [9,7,8,3,2,6,1] witness 2, 3 and 6.'),
      mc('Reverse the order','A binary min-heap has distinct keys at 1 through 18. Replace the minimum by the last key, shrink and sift down. Which surviving position is impossible as a final stop?',['3','5','4','9'],'C',
        'The path from 18 starts at its parent.','9 is smaller than the moving key and remains at 9 if the key reaches 4. The other stops are possible by routing through 3 or 5 with larger children, or reaching 9 with 17 larger.')
    ],{day:2,steps:[
      step('In Q54 what is the old parent chain of slot 10?','Halve each index.','5, 2, 1. Each held a key greater than the replacement.'),
      step('If the replacement reaches 2, which of those keys is still below it?','Only the path already travelled has changed.','The old key at 5 is still there. Even the larger of 4 and 5 must then beat the replacement. Index 2 is impossible, option A.'),
      step('How could you disprove the same argument for 3, 4 and 9?','Try changing the relative order of the two root children.','In [20,16,18,10,15,9,8,5,4,12] the stop is 3. Swap 16 and 18 and put 17 at 4 to stop at 4. In that second heap change slot 9 to 14 and the stop becomes 9.')
    ],reflection:'Which part of your argument holds for every heap? Which part needed an example?'}),
  lesson(38,'list-history','Which list did this call save?',
    'Rebuild Q38 with one call first. Draw the objects and write down the moment each result was stored. Decide each option separately.',
    'After x=[6], t=[x,x[:]] and x.append(8), what do the two slots show?',
    'The first points at [6,8]. The second holds its own list [6].',
    'Use an object name for a live reference and literal values for a snapshot. Trace returns in reverse call order. Check identity and equality separately.',
    [
      nat('Follow a reference','Start with a=[2], b=a, c=a[:]. Run b.extend([3,4]) then c.pop(). What is len(a)+len(c)?',3,
        'Draw two boxes for the lists.','b extends a to length three. Popping the copy leaves it empty.'),
      ms('Test object identity','Python runs a=[1], b=[a], c=b[:], then a.append(2). Which hold?',['c is b','c[0] is a','b == c','c[0] == [1]'],'BC',
        'A shallow copy copies the outer slots.','The outer lists differ in identity. Both contain a reference to the same [1,2].'),
      nat('Reverse the return order','A function visits n=4,3,2,1,0 recursively. At each positive n it appends n to a shared list, calls the next level, pops its own entry and then records the sum of the list. The base does nothing. What is the second recorded sum if the list starts empty?',7,
        'Which frame pops first?','After popping 1 the list sums to 9. Popping 2 leaves [4,3], giving 7.'),
      mc('Separate mutation and rebinding','Python runs a=[5], log=[a], a=a+[2], log.append(a), a.clear(). What is log?',['[[],[]]','[[5,2],[]]','[[5],[5,2]]','[[5],[]]'],'D',
        'Which assignment allocates a new list?','Addition makes a fresh list. The first reference still points to [5]. Only the second sees clear().'),
      nat('Trace two branches','Start with x=[0] and an empty log. For each v in [2,5], append v to x, append x to log, append x[:] to log and pop v from x. Finally append 9 to x. What is the sum of all entries across the four logged lists, counting each slot?',25,
        'Label which slots are live.','Slots 0 and 2 both show [0,9]. Slots 1 and 3 show [0,2] and [0,5]. Total 9+2+9+5=25.')
    ],{day:2,steps:[
      step('What does the base return at depth three?','Distinguish the outer list from its element.','It returns a new outer list holding x itself. At that instant x contains 3,2,1.'),
      step('Write the slice created on each return.','Read the append before the pop.','The three snapshots are [3,2,1], [3,2] and [3], in that order.'),
      step('After all pops, test all four options.','Check both the slot number and the object.','The first slot is x, now empty. The first snapshot is the longest. B, C and D hold. A points to the wrong snapshot.')
    ],references:[{year:2026,number:58,label:'Mark the state just before and just after each recursive call.'}],
    reflection:'What single line would you change to store the base state permanently?'}),
  lesson(48,'last-comparison','What ends an insertion pass?',
    'For Q48 make one row per key. Record the shifts, what stopped the loop and the number you counted. Where did you first have to decide what counts?',
    'Insert 3 into [1,4,5]. Which tests involve two keys?',
    '5>3 and 4>3 succeed, then 1>3 fails. Three tests for two shifts.',
    'When shifting strictly larger predecessors, each shift costs a successful comparison. Add one failed comparison if a predecessor remains. A boundary test costs zero key comparisons.',
    [
      nat('Stop at the edge','Insert 2 into [3,4,8,10]. How many key comparisons does insertion sort make?',4,
        'Count each larger predecessor once.','All four shift. There is no predecessor left for a fifth test.'),
      nat('Stop at equality','Insert 4 into [1,4,4,7,9], shifting only larger values. Count key comparisons.',3,
        'What happens at the rightmost 4?','9 and 7 shift. The equal 4 ends the pass on the third test.'),
      nat('Trace the prefix','Use ordinary left-to-right insertion sort on [8,3,6,6,2]. Shift only larger predecessors. Count key comparisons.',9,
        'Rewrite the sorted prefix after each pass.','Pass costs are 1, 2, 2, 4. The second 6 meets an equal key after shifting 8.'),
      ms('Check the invariant','For standard insertion sort shifting strictly larger predecessors by a linear scan, which hold on every nonempty input?',['Total shifts equal strict inversions','Every shift costs two key comparisons','A new strict minimum incurs no failed key test','An already sorted length n costs n−1 key tests'],'ACD',
        'A shift crosses one inverted pair.','Each strict inversion is crossed once with one successful test. The left boundary ends a new minimum. Each later key in a sorted input fails immediately.'),
      nat('Recover the count','An array of 12 distinct keys has 19 inversions. Exactly four keys after the first are new prefix minima. How many key comparisons does ordinary insertion sort make?',26,
        'Of 11 passes, how many stop on a key?','There are 19 shifts and 11−4=7 failed tests, giving 26.')
    ],{day:3,steps:[
      step('What do 7, 8 and 9 cost in Q48?','Each immediately meets a smaller value.','Each costs one comparison, for three in total.'),
      step('How do 1 and 2 stop differently?','Write the prefix after inserting 1.','1 shifts four and hits the boundary. 2 shifts four and tests 1, so their counts are 4 and 5.'),
      step('Predict the remaining costs and cross-check with inversions.','Which low keys have a predecessor left?','The other three keys also cost five each. The complete row is 1,1,1,4,5,5,5,5. Twenty shifts and seven failed tests give 27.')
    ],references:[{year:2026,number:49,label:'Read the definition of the counted operation first. Trace both algorithms on the same input.'}],
    reflection:'How would your pass table change if the question counted only shifts?' }),
  lesson(61,'minimum-merges','How many inputs attain the best cost?',
    'In Q61 label the quantity at each node. What does one of your choices represent? Mark whether you counted work or inputs.',
    'Two sorted runs of two distinct keys each merge until one empties. When can two comparisons suffice?',
    'One run must win both comparisons. Its two keys must be the smaller two. Either run can play that role.',
    'At every balanced split, a cheapest merge forces all lower ranks into one child. Choose the side, then arrange each half independently. The assignments can be read back from the input, so different choices give different permutations.',
    [
      nat('Price one merge','Merge sorted runs of lengths 3 and 5, all keys distinct, stopping comparisons as soon as one run empties. What is the minimum comparison count?',3,
        'Which side can empty first?','At least three wins are needed. Put all three smaller keys in the short run.'),
      nat('Count origin words','Two sorted runs have 2 and 3 keys, all distinct. How many words of L and R describe their sorted union with exactly two head comparisons?',1,
        'Can both runs be the one that empties?','Only the length-two run can empty. The word must be LLRRR.'),
      nat('Restrict a split','Merge sort halves four distinct keys. Among minimum-comparison inputs, how many begin with the largest key?',2,
        'Pin the first half, then count the other half.','The first half must be the larger pair. Its order is now fixed, but the smaller pair has two orders.'),
      mc('Change the tree','Sort six distinct keys by splitting into 3 and 3. Each triple splits into a singleton followed by a pair. Merge by comparing heads until one side empties. How many permutations attain the fewest comparisons?',['4','8','16','32'],'B',
        'In an unequal split, which side must get the smallest keys?','The root has two orientations. In each triple the singleton must be smallest and the pair can be in either order. Total 2×2×2.'),
      nat('Work backwards','Balanced merge sort on 16 distinct keys attains minimum comparisons. The first four input positions contain the four largest keys in any order. How many full input permutations meet both conditions?',8192,
        'Count the orientations forced by knowing the first quarter.','Of 15 internal nodes, two are fixed. The larger half and its larger quarter must both go left. The remaining 13 decisions give 2¹³.')
    ],{steps:[
      step('What is the cheapest work for all levels of Q61?','Count comparisons at one level at a time.','Four pair merges cost 4. Two merges of pairs cost 4. The final merge costs 4. That gives 12 comparisons.'),
      step('How many independent orientations remain?','Count the merge nodes.','There are 4+2+1=7 binary choices. Each fixes the lower block on the left or right. They produce 128 different inputs.')
    ],reflection:'Why would an unequal split break the two-choices argument?'}),
  lesson(39,'moving-boundary','When does a point switch clusters?',
    'In Q39 draw a number line for each round. Which centres did you use when assigning the point 4?',
    'For centres 2 and 8, and ties going to the smaller centre, where do 5 and 6 go?',
    'The boundary is 5. The tie stays left, and 6 goes right.',
    'Finish assigning the whole batch before updating either mean. A new boundary can move past an old data point. Keep the membership list beside the centres for each round.',
    [
      nat('Locate a boundary','Assign {−3,−1,1,2,5,9} to centres −2 and 6, ties left. How many points join the left cluster?',4,
        'Find the midpoint.','The midpoint is 2 and ties go left. Four points qualify.'),
      nat('Update one mean','One Lloyd round starts at 1 and 9 on {1,3,5,7,8,12}. Ties go right. What is the new right centre?',8,
        'Check 5 explicitly.','5,7,8,12 go right. Their sum is 32.'),
      nat('Track migration','Start at 0 and 6 on {0,1,3,4,5,16}. Ties go left. How many points change clusters between the first two assignments?',1,
        'Keep the first membership list.','The first means are 4/3 and 25/3, with midpoint 29/6. Only 4 moves left.'),
      ms('Check convergence','For ordinary squared-distance k-means with deterministic ties and no empty clusters, which hold?',['Assignment cannot increase loss with centres fixed','A mean minimizes the within-group sum of squares','Every update strictly decreases loss','Unchanged assignments on successive rounds give unchanged updated centres'],'ABD',
        'Try starting at a fixed point.','Nearest-centre assignment minimizes each distance. Means minimize the two fixed-group sums. At a fixed point the loss stays equal.'),
      nat('Measure the objective','Run two full Lloyd rounds starting at 0 and 4 on {0,1,3,4,11}, ties left. Enter six times the total squared error using round-two memberships and updated means.',175,
        'Calculate the second boundary before using the second means.','Means 0.5 and 6 give boundary 3.25. The second groups are {0,1,3} and {4,11}. Their squared errors are 14/3 and 49/2, totalling 175/6.')
    ],{steps:[
      step('Compute the next boundary in Q39.','Average the two means.','The first groups {0,2} and {3,4,11} have means 1 and 6. The new boundary is 3.5.'),
      step('Which points now form the right cluster?','Reassign 3 and 4.','Only 4 and 11 stay right. Their mean is 7.5.')
    ],reflection:'If you ran one more assignment, would the memberships stay the same?'}),
  lesson(57,'dependent-draws','What changes when a label cannot return?',
    'Reconstruct your expression for Q57. What experiment does that expression describe? Try drawing every label once as a check.',
    'Draw both labels from {2,8} without replacement. How variable is their sum?',
    'The order can vary, but the sum is always 10. Its variance is zero.',
    'Let v be the population variance with denominator N. Symmetry gives every pair of ordered draws the same covariance c. Drawing all N makes the sum constant, so Nv+N(N−1)c=0. For r draws the sum variance is rv+r(r−1)c.',
    [
      nat('Compute population spread','A uniform draw is made from {1,3,5,7}. What is its variance?',5,
        'Centre the four values at 4.','The squared deviations are 9,1,1,9. Divide by four.'),
      nat('Use a complement','Choose four distinct labels uniformly from {0,2,4,6,8}. What is the variance of their sum?',8,
        'Which single label determines the sum?','The sum is 20 minus the omitted label. The variance is (16+4+0+4+16)/5=8.'),
      mc('Find the covariance','A population of size 9 has variance 12 using denominator 9. What is the covariance of the first two uniform draws without replacement?',['−1.5','−3','0','1.5'],'A',
        'Take covariance of the first draw with the total of all nine.','The total is constant, so 12+8c=0.'),
      nat('Change sum to mean','Take three distinct units uniformly from a population of seven with population variance 18. Find the variance of the sample mean.',4,
        'Divide the sum variance by the square of the sample size.','The sum variance is 3×18×4/6=36. Divide by 9.'),
      ms('Check symmetry','For a fixed finite population of N≥3 values with positive variance and a uniform sample without replacement, which statements hold?',['A sample sum and its complement sum have equal variance','Two successive draws have zero covariance','The sum variance peaks at a sample size nearest N/2','The variance of the sum of all N draws is zero'],'ACD',
        'Write both sums in terms of the fixed total.','Complementary sums add to a constant. Variance scales as r(N−r), maximized midway and zero at N. Pair covariance is negative.')
    ],{steps:[
      step('What is the population variance for the original labels?','Pair deviations about 3.5.','Twice (6.25+2.25+0.25) divided by 6 gives 35/12.'),
      step('Now include the pair terms.','Use r=3 and N=6.','3×(35/12)×(6−3)/5=5.25.')
    ],reflection:'Would the variance rise or fall if replacement were allowed? Explain from one pair of draws.'}),
  lesson(65,'sample-extreme','What makes one maximum more likely?',
    'Return to Q65. List the equally likely outcomes when N=4. Explain how you turned an observed value into a claim about expectation.',
    'For labels 1 to 4 and a uniform unordered pair, how often is the maximum 2, 3 or 4?',
    'There are six pairs. One ends in 2, two in 3 and three in 4.',
    'For a uniform pair the probability of maximum m is (m−1)/C(N,2). An unbiased rule must average to N across all samples for each fixed N. A small counterexample eliminates an option, while a general count proves one.',
    [
      nat('Count compatible samples','How many three-element subsets of {1,…,12} have maximum 8?',21,
        'Reserve 8, then fill the other two slots.','Choose two of 1 through 7. There are 21 pairs.'),
      nat('Use a cumulative event','Choose a uniform pair from 1 through 10. What is 45 times the probability that the maximum is at most 6?',15,
        'Both draws must be in the first six.','There are C(6,2)=15 favourable pairs among 45.'),
      nat('Use reflection','A uniform pair of distinct labels from 1 through 11 has expected maximum 8. What is the expected minimum?',4,
        'Replace every i with 12−i.','Reflection preserves the distribution and swaps the extremes after subtraction from 12. The answer is 12−8.'),
      mc('Change the sample size','Three distinct labels are chosen uniformly from 1 through N. Given E[M]=3(N+1)/4 for their maximum, which estimates N without bias for every N≥3?',['4M/3','(4M−1)/3','4M/3−1','M+1'],'C',
        'Isolate N before substituting the statistic.','Multiplying the mean by 4/3 gives N+1. Subtract one.'),
      nat('Shift the labels','Select a uniform pair from {6,…,N}, N≥7. Let M be the maximum. Find b such that 1.5M+b is unbiased for N.',-3.5,
        'Subtract five before applying the pair formula.','The shifted maximum has expectation 2(N−4)/3. Therefore 1.5 E[M]=7.5+N−4=N+3.5.')
    ],{steps:[
      step('Show why the factor m−1 appears.','Fix the larger label.','Its partner can be any of 1 to m−1. Summing m(m−1) from 2 to N gives N(N+1)(N−1)/3 by summing twice the binomial coefficients C(m,2).'),
      step('Which affine correction recovers N?','Divide by the number of pairs first.','E[M]=2(N+1)/3. Multiply by 3/2 and subtract one to obtain B. At N=2, A also passes, so that single check would have been insufficient.')
    ],reflection:'Give a second value of N that distinguishes the candidates surviving N=2.'}),
  lesson(55,'cost-table','How much does each decision cost?',
    'For Q55 recreate one score group. Label the true outcome that would make each decision costly. What quantity did you total?',
    'With calibrated probability 0.25, what are the two error probabilities if you always predict positive or always predict negative?',
    'Predicting positive is wrong with probability 0.75. Predicting negative is wrong with probability 0.25.',
    'Compute both expected losses for one member. Multiply the smaller loss by the group size. When correct predictions cost zero, the positive decision wins if (1−p)C_FP < pC_FN. A tie leaves the total unchanged.',
    [
      nat('Price a positive decision','For 60 cases with calibrated p=0.25, what is the total expected cost of predicting positive for all if each false positive costs 4 and correct decisions cost zero?',180,
        'How many are expected to be negative?','45 expected negatives cost four each.'),
      nat('Find indifference','False positives cost 3, false negatives cost 9 and correct decisions are free. At what calibrated probability are the two actions tied?',0.25,
        'Set the losses equal.','3(1−p)=9p implies p=3/12.'),
      mc('Compare policies','A calibrated group has p=0.6. A false positive costs 5 and a false negative 2. Correct calls cost zero. Which action and expected cost per case minimize loss?',['Positive, 2','Negative, 1.2','Positive, 3','Negative, 0.8'],'B',
        'Price the less likely outcome under each action.','The costs are 5×0.4=2 and 2×0.6=1.2. A majority vote would cost more.'),
      ms('Handle ties','False positives cost 1 and false negatives 4. Correct predictions cost zero. For a calibrated p=0.2 group, which strategies have minimum expected loss using only this score?',['Always positive','Always negative','Flip a fair coin independently','Pay 1 per case for perfect information'],'ABC',
        'Price a mixture as a weighted average.','Both labels cost 0.8 in expectation. Any mixture keeps 0.8. Perfect information costs 1.'),
      nat('Add a capacity limit','Among 10 people at calibrated p=0.9 and 20 at p=0.6, at most 12 may be classified positive. False positives cost 2, false negatives 3, correct calls zero. Minimize total expected cost using only scores and arbitrary tie breaking.',36,
        'Rank the savings from switching one decision.','Use 10 slots at 0.9 and two at 0.6. Costs are 10×0.2+2×0.8+18×1.8=36.')
    ],{steps:[
      step('What is the tie score in Q55?','Equate the expected losses.','2(1−p)=3p gives p=0.4. Either action works for the middle group.'),
      step('Write a subtotal for every group.','Scale by the number of cases once.','The low group costs 100×0.3=30. The tie group costs 50×1.2=60. The high group costs 20×0.6=12. Total 102.')
    ],reflection:'If missing positives gets more expensive, which way should the threshold move?'}),
  lesson(47,'closed-interval','Where is the minimum as the parameter moves?',
    'Sketch Q47 at one negative, one positive and one boundary parameter. Mark the domain. What would you need to check before accepting each statement?',
    'Where does x²−6x attain its minimum on [0,2]?',
    'The vertex is at 3. The function is decreasing throughout this interval, so the minimum is at 2.',
    'List both endpoints and every interior critical point. Check the sign on each intervening interval. Record the argument and value in separate columns. At a boundary, count the same candidate only once.',
    [
      nat('Keep the endpoint','Find the minimum value of x²−8x on [1,3].',-15,
        'Locate the vertex relative to 3.','The vertex lies at 4. The value at 3 is 9−24.'),
      nat('Use a sign change','At which x does x³−12x attain its minimum on [−1,4]?',2,
        'Check which root of the derivative lies inside.','3(x−2)(x+2) changes from negative to positive at 2 on this interval.'),
      ms('Check uniqueness','For g(x)=(x²−t)² on [−2,2], which hold?',['At t=0 there is one minimizer','At t=1 the minimum value is 1','At t=4 both endpoints minimize','At t=5 the minimum value is 1'],'ACD',
        'What values can x² take?','Project t onto [0,4]. Zero has one preimage. At t=1 the loss is zero. Both ±2 attain the best value for t=4 and t=5.'),
      nat('Find a transition','For t≥0, find the smallest t for which x³−tx on [1,3] has its minimum at 3.',27,
        'When does the positive stationary point reach 3?','The derivative at 3 is 27−t. For t below 27 the function increases near 3. For t≥27 it decreases across the interval.'),
      mc('Compare two candidates','For x³−3x on [−2,2], which is the full set of global minimizers?',['{1}','{−2,1}','{−1,1}','{−2,2}'],'B',
        'Compare the endpoints with both stationary points.','At −2,−1,1,2 the values are −2,2,−2,2 respectively. The tie occurs at −2 and 1.')
    ],{steps:[
      step('For which parameters is √a strictly interior in Q47?','Require 0<√a<2.','For 0<a<4 the derivative changes from negative to positive there. Substitution gives −2a√a. At a=1 the minimizer is 1.'),
      step('What happens at −1 and 4?','Use the derivative on the open interval.','At −1 the function increases. At 4 it decreases up to 2. The two unique minima occur at 0 and 2 respectively. A, C and D hold.')
    ],reflection:'Why does a zero derivative at the right endpoint still allow a unique minimum?'}),
  lesson(62,'join-witness','Can the join invent a tuple?',
    'For Q62 write a trial relation with three rows. Which dependencies does it satisfy? For each proposed guarantee, say what would count as a disproof.',
    'Project (a,1,x) and (b,1,y) onto AB and BC, then join. How many rows appear if each column’s displayed values are distinct except the shared 1?',
    'Each A value pairs with each C value at B=1, giving four rows. Two did not occur in the input.',
    'Every original tuple survives the join. To find an extra tuple, take its pairs from different rows and check all constraints on the source. To prove losslessness, show that some source row must contain every component of any joined tuple.',
    [
      nat('Count a join','Under set semantics, AB={(p,1),(q,1),(r,2)} and BC={(1,u),(1,v),(2,w)}. How many tuples are in their natural join?',5,
        'Group rows by B.','B=1 contributes 2×2 and B=2 contributes one.'),
      mc('Identify the witness','R consists of (0,0,1), (0,1,0), (1,0,0). Which new tuple appears when AB, AC and BC are naturally joined?',['(1,1,1)','(1,0,1)','(0,0,0)','(0,1,1)'],'C',
        'Find a separate witness for each pair.','00 occurs in AB, AC and BC on different rows. The other options require a pair 11.'),
      ms('Use the intersection','For R(W,X,Y,Z) decomposed into WX and XYZ under set semantics, which individual constraints guarantee a lossless natural join?',['X → W','WX → Z','X → YZ','W → X'],'AC',
        'Which side is determined by X alone?','X fixes a whole side in A and C. Rows (a,0,u,1) and (b,0,v,2) satisfy both B and D and produce cross matches.'),
      nat('Add a projection','R(A,B,C) contains the four binary triples whose coordinate sum is odd. How many extra rows appear after joining all three two-column projections?',4,
        'Can any pair be completed to odd parity?','Every pair has a completion. All eight triples join, of which four are extra.'),
      mc('Chain two guarantees','For R(A,B,C,D) decomposed into AB, BC and CD, which FD set guarantees a lossless natural join for every instance?',['A → B, D → C','B → A, C → D','B → A only','C → D only'],'B',
        'Start at a row witnessing BC. Can both ends be determined?','B fixes A and C fixes D in option B. For A and C, rows (0,0,0,0),(1,1,0,1) permit a spurious D. For D, rows (0,0,0,0),(1,0,1,1) permit a spurious A.')
    ],{steps:[
      step('Can one legal relation defeat all three two-attribute determinants?','Look for a triple whose three pairs occur separately.','Rows 001,010,100 have unique pairs in every projection. Each proposed pair determines the third column, yet 000 appears in the join.'),
      step('Why does B → C prevent a spurious tuple?','Take any joined triple and locate the row witnessing its AB.','The BC witness shares its B, so it must have the same C as the AB witness. The triple already exists. Adding AC keeps every original. D is sufficient.')
    ],references:[{year:2026,number:42,label:'Track the common columns before each natural join. Check the surviving tuples by hand.'}],
    reflection:'How many rows does a counterexample need when three separate pairs must be witnessed?'})
];
