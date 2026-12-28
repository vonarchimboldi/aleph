// These traces model the displayed programs only. Each row is the state *after*
// that statement executes. A pause belongs to the transition into that row.
function machine(code,initial) {
  const rows=[{line:0,why:'Ready. Read the question and choose the first step.',...initial}];
  function at(line,state,why,ask) {
    rows.push(structuredClone({line,...state,why,ask}));
  }
  return {code:code.split('\n'),rows,at};
}
const ask=(skill,prompt,options,key,reason)=>({skill,prompt,options,key:String(key),reason});
const count=(skill,prompt,key,reason)=>ask(skill,prompt,null,key,reason);
const pair=xs=>'['+xs.join(', ')+']';
const cards=(...entries)=>entries;

export function activations(n) {
  const stack=[];
  let total=0,peak=0;
  const state=()=>({cards:cards(['Calls started',total],['Active now',stack.length],['Peak depth',peak]),
    groups:[['Call stack · oldest first',stack.map(x=>'F('+x+')')]]});
  const m=machine(`def F(n):
    if n <= 1:
        return
    F(n - 1)
    F(n - 3)
    return  # implicit in the question
F(${n})`,state());
  const enter=(x,line,probe)=>{
    stack.push(x);total++;peak=Math.max(peak,stack.length);
    m.at(line,state(),'Enter F('+x+'). Count this activation once, even if the same argument occurred earlier.',probe);
    m.at(2,state(),x+' ≤ 1 is '+(x<=1?'true. The next action is a base return.':'false. Continue inside the function.'));
    if(x<=1) {
      stack.pop();
      m.at(3,state(),'Return from F('+x+'). This removes one active frame. It never undoes a call.',
        total===n?count('Stack depth','How many frames remain active just after this return?',stack.length,'Cross out just the returning frame.'):null);
    } else {
      enter(x-1,4);
      const firstSibling=x===2&&total===n;
      enter(x-3,5,firstSibling?count('Resuming a caller','What argument is passed by the next call?',x-3,'The top frame is F(2). Its second argument expression is 2 − 3.'):null);
      stack.pop();
      m.at(6,state(),'Both child calls are done. Falling off the end returns control to the caller.');
    }
  };
  enter(n,7,count('Count the root','How many calls have begun immediately after entry into the outer function?',1,'The initial call has its own frame.'));
  return {...m,total,peak};
}

export function aliases(n,copyBase=false) {
  const a=[],saved=[],stack=[];
  const state=()=>({
    cards:cards(['Shared list L',pair(a)],['Saved entries',saved.length],['Active frames',stack.length]),
    groups:[['Stack · top last',stack.map(f=>'n='+f.n+' · '+f.status)],
      ['Returned list B',saved.map((v,i)=>'B['+i+'] → '+(v===a?'L':('copy '+i))+' '+pair(v))]]
  });
  const m=machine(`def f(a, n):
    if n == 0:
        return [${copyBase?'a[:]':'a'}]
    a.append(n)
    b = f(a, n-1)
    b.append(a[:])
    a.pop()
    return b

x = []
y = f(x, ${n})`,state());
  m.at(10,state(),'Bind x to a new empty list called L in the display.');
  function call(k) {
    if(stack.length)stack.at(-1).status='waiting for b';
    const f={n:k,status:'enter'};
    stack.push(f);
    m.at(k===n?11:5,state(),'Push a new frame. Its local a points to the same L.');
    f.status=k?'append':'base';
    m.at(2,state(),k?'The base condition is false.':'The base condition is true. The frame will return now.');
    if(k===0){
      saved.push(copyBase?a.slice():a);
      stack.pop();
      m.at(3,state(),copyBase?'The first entry is a fresh list. Future changes to L leave it untouched.':'The outer list B is new. Its first entry points straight to L.',
        ask('Reference or copy','What does the first slot of B contain?', ['A reference to L','A separate copy of L','Only the last integer'],copyBase?1:0,'Look at whether the base return takes a slice.'));
      return;
    }
    a.push(k);
    f.status='appended';
    m.at(4,state(),'Append '+k+' to L. This frame now waits for its child.',
      k===2?count('Shared argument','How many elements will x have right after executing the next line?',a.length,'The parameter a is another name for x, even while x is outside this frame.'):null);
    call(k-1);
    f.status='b received';
    m.at(5,state(),'The call has returned. Bind b to the returned B. Resume this frame at its next statement.',
      k===1?count('Return order','Which n receives the result of the base call?',1,'The child returns to its immediate caller.'):null);
    saved.push(a.slice());
    f.status='snapshot taken';
    m.at(6,state(),'Append a new snapshot of the current L to B. ',
     k===1?count('Snapshot timing','How many elements does this new slice contain?',a.length,'Take the slice before the pop.'):null);
    a.pop();
    f.status='return b';
    m.at(7,state(),'Pop removes the last element of L. The earlier snapshots still hold the values they copied.',
      k===1?count('Live alias','After this pop, what is len(b[0])?',saved[0].length,'Follow the identity of slot 0, then apply the mutation.'):
      k===2?count('Copy survives mutation','After this line, how many elements are in the first slice, b[1]?',saved[1].length,'Only the reference in the base slot tracks the pop. A saved slice has its own length.'):null);
    stack.pop();
    m.at(8,state(),'Return the same B to '+(k===n?'the outer assignment y.':'the waiting caller.') ,
      k===n?count('Last snapshot','What is the length of the last stored slice when the function finishes?',saved.at(-1).length,'The outer frame takes its snapshot before removing its own entry.'):null);
  }
  call(n);
  return {...m,values:saved.map(x=>[...x]),live:saved[0]===a};
}

export function insertion(input){
  const a=input.slice(),passes=[];
  let total=0,shifts=0,i=0,j=null,key=null,pass=0;
  const state=()=>({
    cards:cards(['Pass i',i||'—'],['Insertion key',key??'—'],['j',j??'—'],['Comparisons',total],['Shifts',shifts]),
    groups:[['Array · index: value',a.map((x,k)=>k+': '+x)],['Key tests per completed insertion',passes.map((v,k)=>'i='+ (k+1)+' · '+v)]]
  });
  const m=machine(`for i in range(1, len(A)):
    key, j = A[i], i - 1
    while j >= 0 and A[j] > key:
        A[j+1] = A[j]
        j -= 1
    A[j+1] = key`,state());
  let boundary=false,stop=false;
  for(i=1;i<a.length;i++){
    pass=0;
    m.at(1,state(),'Start pass i = '+i+'. The preceding prefix is already sorted.');
    key=a[i];j=i-1;
    m.at(2,state(),'Save '+key+' outside the array. The first predecessor is at index '+j+'.');
    while(true){
      const atEdge=j<0;
      const before=total;
      const move=!atEdge&&a[j]>key;
      if(!atEdge){pass++;total++;}
      let probe;
      if(i===1&&pass===1)probe=count('First comparison','What is the running key-comparison count after this guard?',total,'A test counts even if it evaluates to false.');
      else if(atEdge&&!boundary){
        boundary=true;
        probe=count('Short-circuit','The running count was '+before+'. What is it after this guard?',total,'When j is negative, Python skips the right operand of and.');
      }else if(!move&&!atEdge&&pass>1&&!stop){
        stop=true;
        probe=count('Stopping comparison','The running count was '+before+'. What is it after this guard?',total,'The boundary test passes. The comparison with the predecessor is evaluated even when it fails.');
      }
      const why=atEdge?'j < 0. The left condition fails. No key is read and no comparison is charged.':
       a[j]+' > '+key+' is '+String(move)+'. Add one comparison.'+(move?' The guard succeeded.':' Stop here. The false test still counted.');
      m.at(3,state(),why,probe);
      if(!move)break;
      a[j+1]=a[j];shifts++;
      m.at(4,state(),'Copy '+a[j]+' one place right. The key '+key+' is safe in a local variable.',
        shifts===1?count('Shift versus test','How many shifts have occurred immediately after executing the next line?',shifts,'A successful guard permits a shift. The write is separate from the test.'):null);
      j--;
      m.at(5,state(),'Move one position left and return to the guard.');
    }
    a[j+1]=key;
    passes.push(pass);
    m.at(6,state(),'Insert '+key+' at index '+(j+1)+'. This pass cost '+pass+' key tests.',
      i===a.length-1?count('Running total','What is the total number of key comparisons after all passes?',total,'Add the per-pass costs, including the current pass.'):
        i===5?count('Stop or shift','Which array index will receive the saved key in the next step?',j+1,'When the test is false, the loop exits straight to A[j+1] = key. Index j holds a smaller value.'):null);
  }
  m.at(1,state(),'The range is exhausted. All keys have been inserted.');
  return {...m,total,shifts,passes,sorted:a};
}

export function merge(left,right){
  const L=left.slice(),R=right.slice(),out=[],origins=[];
  let total=0;
  const state=()=>({
    cards:cards(['Front comparisons',total],['Emitted',out.length],['Copied free',out.length-total]),
    groups:[['Left · front first',L],['Right · front first',R],['Output so far',out],['Origin of each output',origins]]
  });
  const m=machine(`while L and R:
    if L[0] < R[0]:
        out.append(L.pop(0))
    else:
        out.append(R.pop(0))
out.extend(L)
out.extend(R)`,state());
  while(L.length&&R.length){
    m.at(1,state(),'Both lists are nonempty. The loop guard inspects their lengths.');
    const takeLeft=L[0]<R[0];
    const why=L[0]+' < '+R[0]+' is '+String(takeLeft)+'. One front-key test, then emit from '+(takeLeft?'L.':'R.');
    total++;
    m.at(2,state(),why,total===2?ask('Merge fronts','Which run supplies the next value?',['Left','Right','Both'],takeLeft?0:1,'Compare only the two first unconsumed keys.'):null);
    const source=takeLeft?L:R;
    out.push(source.shift());origins.push(takeLeft?'L':'R');
    m.at(takeLeft?3:5,state(),'Consume the smaller front. '+(source.length?'Loop back.':'That run has become empty.'),
      !source.length?count('Run exhaustion','How many keys are still waiting to be copied?',L.length+R.length,'Read the sizes of the two runs after removing this key.'):null);
  }
  m.at(1,state(),'The guard fails because a run is empty. Output still needs the tail.');
  for(const [run,label,line] of [[L,'L',6],[R,'R',7]]){
    const size=run.length;
    while(run.length){out.push(run.shift());origins.push(label)}
    m.at(line,state(),'Copy '+size+' keys from '+label+'. No opposing front remains, so the comparison count stays fixed.',
      size?count('Tail cost','How many extra front-key comparisons does this copy require?',0,'There are no keys left on the other side.'):null);
  }
  return {...m,total,origins:origins.join(''),sorted:out};
}

export function bottomUp(input) {
  const m=machine(`width = 1
while width < len(A):
    for i in range(0, len(A), 2*width):
        L, R = A[i:i+width], A[i+width:i+2*width]
        A[i:i+2*width] = merge(L, R)
    width *= 2`,{cards:[['Length',input.length]],groups:[['Input',input]]});
  if(input.length<2||(input.length&(input.length-1)))throw Error('Use a power of two with at least two keys.');
  const a=input.slice(),history=[];
  let loss=0;
  const passState=width=>({
    cards:cards(['Width',width],['Merges finished',history.length],['Comparisons',loss]),
    groups:[['Array',a],['Finished merges',history]]
  });
  m.at(1,passState(1),'Start with singleton runs. Each one is already sorted.');
  for(let width=1;width<a.length;width*=2){
    m.at(2,passState(width),'There is more than one run. Enter the pass of width '+width+'.');
    for(let i=0;i<a.length;i+=2*width){
      m.at(3,passState(width),'Start the next pair at offset '+i+'.');
      const left=a.slice(i,i+width),right=a.slice(i+width,i+2*width);
      const merged=merge(left,right);
      const state=()=>({cards:cards(['Width',width],['Merges finished',history.length],['Comparisons',loss]),
        groups:[['Array',a],['Left run',left],['Right run',right],['Finished merges',history]]});
      m.at(4,state(),'Read the two adjacent sorted runs at positions '+i+' through '+(i+2*width-1)+'.',
        i===0&&width===2?count('Merge levels','How many merges are already finished as we open the first pair of two-key runs?',history.length,'Pairing singletons uses one merge per pair.'):null);
      loss+=merged.total;
      a.splice(i,2*width,...merged.sorted);
      history.push(pair(left)+' + '+pair(right)+' → '+merged.total+' tests');
      m.at(5,state(),'Front winners: '+merged.origins.slice(0,merged.total)+'. Copy the remaining tail for free. Store '+pair(merged.sorted)+'.',
        i===0&&width===4?count('Comparisons vs inputs','How many key comparisons does this final merge alone use?',merged.total,'The two children have four distinct keys apiece. Stop once a child empties.'):null);
    }
    m.at(3,passState(width),'The for loop is out of run pairs. Continue after its body.');
    m.at(6,passState(2*width),'Double the width. '+(2*width>=a.length?'One run remains.':'The outputs of this pass are the inputs to the next.'),
      2*width===a.length?count('Internal nodes','How many separate merges have occurred in this whole run?',history.length,'Count internal nodes, including the pair merges, once each.'):null);
  }
  m.at(2,passState(a.length),'The width now equals the array length. The guard fails and sorting is complete.');
  return {...m,loss,sorted:a,history};
}

// Allocate a fixed block of ranks to the two children at each internal node.
// The input is read off at the leaves, before any comparisons take place.
export function buildOrder(bits,keys=[1,2,3,4,5,6,7,8]) {
  function visit(xs,j) {
    if(xs.length===1)return xs;
    const left=xs.slice(0,xs.length/2),right=xs.slice(xs.length/2);
    const [a,b]=bits[j]?[right,left]:[left,right];
    return [...visit(a,2*j+1),...visit(b,2*j+2)];
  }
  return visit(keys,0);
}

export function wordsOfCost(left,right,cost){
  const words=[];
  function step(a,b,prefix) {
    if(!a||!b) {
      if(prefix.length===cost)words.push(prefix+'L'.repeat(a)+'R'.repeat(b));
      return;
    }
    if(prefix.length>=cost)return;
    step(a-1,b,prefix+'L');
    step(a,b-1,prefix+'R');
  }
  step(left,right,'');
  return words;
}

export const lessons=[
  {id:'calls',day:1,mock:5,number:28,title:'Calls and returns',minutes:9,
   task:'Trace F(6) with the first child F(n−1) and second child F(n−3). Every n ≤ 1 returns. Count the root and every base visit. Repeated arguments run again.',
   visual:'When a call ends, cross out its frame. What happens to the running number of calls?',
   make:()=>activations(6),
   checkpoint:count('Call count','How many calls in total, including the first?',activations(6).total,'C(n) = 1 for n ≤ 1. Above that, count the parent plus C(n−1) and C(n−3). For n = 2 through 6 the totals are 3, 5, 7, 11 and 17. A non-base call spawns two children, so leaves and total calls differ.'),
   contrast:'Try changing only the base rule to n ≤ 2. Where do the first two traces diverge?'},
  {id:'alias',day:1,mock:6,number:38,title:'One list, several frames',minutes:16,
   task:'Trace f(x, 3) in Python 3. Follow both the contents of each list and which object each name points to. B is the list returned through the frames. L is the original x.',
   visual:'Give a list a new name only when an operation creates a new object. Keep a separate line for each suspended call.',
   make:()=>aliases(3),
   checkpoint:ask('Final state','After execution, which statements are true? Select every true statement.',
      ['y[1] == [3]','y[0] is x','y[2] == [3, 2]','y[3] == [3]'],'BCD',
      'y is [[], [3, 2, 1], [3, 2], [3]]. Slot 0 is x itself. The last snapshot is taken in the outermost frame before the final pop. Test each option separately.'),
   contrast:'Before running again, predict the fate of slot 0 if the base case stores a[:] instead of a. Does the last slot change?'},
  {id:'insert',day:1,mock:6,number:48,title:'Insertion sort',minutes:15,
   task:'Sort A = [6, 7, 8, 9, 1, 2, 3, 4, 5]. Count comparisons between an array key and the saved key. Exclude index checks and assignments.',
   visual:'Maintain one line per key. Mark each comparison T or F. Circle a boundary exit.',
   make:()=>insertion([6,7,8,9,1,2,3,4,5]),
   checkpoint:count('Key comparisons','How many key comparisons are made over the entire sort?',27,
     'The passes cost 1, 1, 1, 4, 5, 5, 5, 5. Key 1 reaches the edge. Keys 2 to 5 each shift four elements and then compare once more with a smaller predecessor. The 20 shifts and seven false comparisons give 27.'),
   contrast:'Try [4, 5, 1, 2, 3]. Explain what changes between inserting 1 and inserting 2.'},
  {id:'merge',day:2,mock:5,number:61,title:'One merge',minutes:12,
   task:'Two sorted runs have 3 and 4 distinct keys, with no equal keys. Count possible output origin strings that need exactly five front comparisons. Use L for a key from the first run and R for one from the second. Trace one concrete witness with L = [1,4,5] and R = [2,3,6,7].',
   visual:'Write one letter per output. Underline the last letter selected by comparing two keys. Which run was exhausted?',
   make:()=>merge([1,4,5],[2,3,6,7]),
   checkpoint:count('Count origin strings','Across all possible key orders, how many distinct L/R words of length seven require exactly five comparisons?',10,
     'Two keys are copied free. If the tail is RR, position 5 is L. The first four slots need two L, giving C(4,2) = 6 words. If the tail is LL, position 5 is R. The first four slots need one L, giving 4 more. Every word is realizable by distributing increasing ranks in its stated order. Total 10.'),
   contrast:'Swap which side runs out. Keep the fifth comparison as the last one. What must the last three letters be?'},
  {id:'tree',day:2,mock:6,number:61,title:'Merge sort · the stretch problem',minutes:16,
   task:'Split eight distinct keys into equal contiguous halves down to singletons. Merge from the bottom up. The merge rule is the same as in the previous trace. Count permutations of 1 through 8 attaining the smallest comparison total. First trace [3,4,2,1,8,7,5,6].',
   visual:'Keep three quantities in separate columns. How many key tests? How many merge operations? How many inputs attain that cost?',
   make:()=>bottomUp([3,4,2,1,8,7,5,6]),
   checkpoint:count('Optimal inputs','How many original permutations attain the minimum cost across the full tree?',128,
    'Each equal-size merge has minimum cost only if all smaller keys come from one side. Choose which child gets the smaller block at each internal node. With four pair merges, two larger merges and the root, there are seven independent binary choices. They uniquely fix the input, giving 2⁷ = 128. The minimum cost itself is 4 + 4 + 4 = 12.'),
   contrast:'Flip one split at a time. Distinguish changing the input permutation from changing the cost.'}
];

const quiz=(prompt,key,reason,skill)=>count(skill,prompt,key,reason);
export const tests={
  1:[
    quiz('H(n) makes one call to H(n−2) followed by one to H(n−3) whenever n > 1, and returns immediately otherwise. Count all activations for H(7). Include the initial call. No memoization.',13,'H(2), …, H(7) cost 3, 3, 5, 7, 9, 13 calls. Include the current call once per node.','Counting base visits'),
    quiz('Python 3\nx = [4]\nT = [x, x[:]]\nx.append(7)\nT.append(x[:])\nx.pop()\nx.pop()\nWhat is the sum of the lengths of the three lists in T?',3,'The three final lists are [], [4], [4, 7]. Only the live reference follows the two pops.','Mutable objects'),
    quiz('Process [4, 2, 3, 1, 5] from left to right. Save each insertion key. While j ≥ 0 and A[j] > key, shift the predecessor and decrease j. Count only evaluations of A[j] > key.',7,'The four passes use 1, 2, 3 and 1. Two end at the boundary. Two end with a false key test.','Counting guards'),
    quiz('Python 3\ndef p(n):\n    if n <= 0: return []\n    return p(n-2) + [n]\n\nWhat is the first element of p(7)?',1,'The arguments are 7, 5, 3, 1, −1. List concatenation happens on the way back. The first element added is 1.','Return order')
  ],
  2:[
    quiz('Two nonempty sorted runs with 2 and 4 distinct keys are merged by comparing fronts until a run empties and copying the remainder. Across possible key orders, how many distinct origin words use exactly four comparisons?',4,'If the shorter run ends on step 4, put the other short-run key in one of slots 1–3. If the longer ends first, the first four keys are all from that run. Total 3 + 1.','Exhaustion and counting'),
    quiz('Python 3\ndef walk(n):\n    if n < 2: return 0\n    return walk(n-1) + walk(n-2)\n\nHow many times is walk entered for walk(5), with no memoization? Include the first entry.',15,'The returned values are all zero. The counts from n = 0 to 5 are 1, 1, 3, 5, 9, 15.','Calls vs return value'),
    quiz('A loop handles [3, 1, 5, 2] by taking each next key, scanning left and shifting larger values while j ≥ 0 and A[j] > key, then inserting it. How many times is the comparison A[j] > key evaluated?',5,'The 1 costs one, the 5 costs one, and the 2 costs three. The comparison with 1 stops the last insertion.','Stopping tests'),
    quiz('Python 3\ndef h(a, n):\n    if n == 0: return [a[:]]\n    a.append(n)\n    t = h(a, n-1)\n    a.pop()\n    t.append(a)\n    return t\n\nz = h([], 3)\nHow many slots in z contain an empty list at the end?',3,'The base slice holds [3, 2, 1]. The other three slots all refer to the original list, empty at the end.','Copy vs reference'),
    quiz('Eight distinct keys are sorted by merging adjacent runs in pairs from singletons upward. Stop comparing whenever a run empties. What is the largest possible total number of front comparisons?',17,'A merge of m keys needs at most m−1 tests. Across the three levels the maxima are 4, 6 and 7. Alternating ranks between children recursively attains all three.','Minimum vs maximum'),
    quiz('Eight distinct keys are sorted by balanced merge sort. As soon as a run empties, copy the other tail. Count input permutations attaining the smallest total comparison cost, given that the first FOUR input positions must hold the four LARGEST keys in some order.',64,'The root’s lower side is fixed to the right. There are six lower-level choices left. Each gives two ways, producing 2⁶ = 64.','Counting independent choices')
  ]
};
