// A record's identity is its input position. Comparisons use only its key.
export const algorithms = {
  bubble: {
    name:'Bubble',stable:true,
    rule:'Each left-to-right pass fixes the largest remaining key at the right end. Everything in that suffix is final. Inside a pass the largest key seen so far travels with j.',
    trap:'Count the last pass with no swaps if it ran. This version exits after that pass.',
    lines:['for end = n−1 down to 1','  changed = false, scan j = 0 … end−1','  if a[j] > a[j+1]','    swap adjacent keys, changed = true','  seal end; if unchanged, stop']
  },
  selection:{
    name:'Selection',stable:false,
    rule:'Before pass i the prefix contains the i smallest keys in order. Every prefix key is at most every remaining key. During a scan m is the first minimum seen so far.',
    trap:'Finding a smaller key only moves m. The array changes once at the end of the scan, and only when m differs from i.',
    lines:['for i = 0 … n−2','  m = i','  for j = i+1 … n−1, test a[j] < a[m]','    if true, m = j','  if i ≠ m, swap a[i], a[m]','  seal i']
  },
  insertion:{
    name:'Insertion',stable:true,
    rule:'After inserting i, a[0…i] is the sorted version of the original first i+1 records. While shifting, ignore the hole and keep the saved key on paper.',
    trap:'A failed comparison with a smaller or equal key counts. Reaching j = 0 ends the loop without another key test.',
    lines:['for i = 1 … n−1','  key = a[i], j = i','  while j > 0 and a[j−1] > key','    a[j] = a[j−1], j = j−1','  a[j] = key']
  },
  merge:{
    name:'Merge',stable:true,
    rule:'Two sorted runs supply the buffer. Its filled prefix contains the smallest records from their union in order. After copying back, the merged range is sorted.',
    trap:'Take the left key on equality. When a run empties, copying its partner costs writes and zero further key comparisons.',
    lines:['sort [lo, hi), return if length < 2','  mid = floor((lo + hi)/2)','  sort [lo, mid), then [mid, hi)','  i = lo, j = mid, clear buffer','  if both remain, test a[i] ≤ a[j]','  append chosen head, advance its cursor','  copy buffer back into a[lo…hi)','  return merged range']
  },
  quick:{
    name:'Quick',stable:false,
    rule:'Lomuto with inclusive hi. During partition [lo,i) holds keys ≤ pivot, [i,j) holds keys > pivot, [j,hi) awaits inspection and a[hi] holds the pivot. After placement the pivot index is final.',
    trap:'The pivot belongs to neither recursive call. Equal keys go left in this version. A swap with itself counts as a swap call and makes zero physical writes here.',
    lines:['sort [lo, hi], return if lo ≥ hi','  pivot = a[hi], i = lo','  for j = lo … hi−1, test a[j] ≤ pivot','    if true, swap(i, j), advance i','  swap(i, hi), p = i','  sort [lo, p−1], then [p+1, hi]','  return']
  },
  heap:{
    name:'Heap',stable:false,
    rule:'In bottom-up construction the child subtrees are heaps before their parent is repaired. During extraction the sorted suffix is final. After sifting, each active parent dominates both children.',
    trap:'Shrink the heap immediately after extracting the root. In a sift, compare the children first if both exist. A single child needs just the parent test.',
    lines:['for r = floor(n/2)−1 down to 0, sift(r,n)','for end = n−1 down to 1','  swap(0,end), size = end','  sift(0,size)','sift(r,size) while 2r+1 < size','  c = 2r+1','  if right exists and a[c+1] > a[c], c++','  if a[r] ≥ a[c], stop','  swap(r,c), r = c']
  },
  shell:{
    name:'Shell',stable:false,
    rule:'After a gap g pass, each sequence of indices r, r+g, r+2g, … is sorted. Within a pass, trace the current sequence as insertion sort with stride g.',
    trap:'Use floor(n/2), floor(g/2), …, 1. An earlier gap can leave adjacent inversions.',
    lines:['for gap = floor(n/2), halve down to 1','  for i = gap … n−1','    key = a[i], j = i','    while j ≥ gap and a[j−gap] > key','      a[j] = a[j−gap], j -= gap','    a[j] = key','  check every gap chain']
  },
  counting:{
    name:'Counting',stable:true,
    rule:'Before cumulative addition, counts record frequencies. After it, count[v] is the exclusive right boundary for key v. Each placement fills the last open slot for that key.',
    trap:'Scan the input backwards during placement. Decrement the boundary before writing. Subtract the minimum key for array indexing.',
    lines:['offset = min(a), count each key','accumulate frequencies from left to right','for i = n−1 down to 0','  v = a[i] − offset','  count[v] -= 1, out[count[v]] = a[i]','copy out back to a']
  },
  radix:{
    name:'Radix · LSD',stable:true,
    rule:'After processing place p, the records are ordered by the low digits through p. Within one digit keep the order from the previous pass.',
    trap:'Use decimal digits of key − min(key). Start at units. Flatten buckets in ascending digit order, preserving arrival order inside each bucket.',
    lines:['p = 1; while p ≤ max(key) − min(key)','  clear ten buckets','  d = floor((a[i] − min)/p) mod 10','  append a[i] to bucket d','  gather buckets 0 through 9 into a','  p *= 10']
  },
  bucket:{
    name:'Bucket',stable:true,
    rule:'Every key in an earlier bucket is smaller than any key in a later one. Sort each bucket by stable insertion, then concatenate in bucket order.',
    trap:'Use three equal-width integer ranges. Membership only bounds a key. Check the order inside each bucket before collecting it.',
    lines:['width = ceil((max − min + 1)/3)','append to bucket floor((key − min)/width)','for each bucket, insert in arrival order','  while previous > held, shift previous','  put held into its gap','concatenate buckets back into a']
  }
};

algorithms.bottom={
  name:'Merge · bottom-up',stable:false,
  rule:'Before a width w pass all consecutive aligned runs of length w are sorted. Merge adjacent runs, then double w. At the end of the pass each aligned run of up to 2w is sorted.',
  trap:'This follows the Day 2 merge helper. Equal keys go right because it tests strict <. A final unpaired run stays in place. Checkpoints mark each merge and the end of each width.',
  lines:['for width = 1, 2, 4, … while width < n','  for lo = 0, 2·width, … below n','    mid = lo+width, hi = min(n,lo+2·width)','    if mid ≥ hi, leave the run alone','    i = lo, j = mid, clear buffer','    if both remain, test a[i] < a[j]','    append chosen head, advance its cursor','    copy buffer to a[lo…hi)','    finish merge','  verify width, then double it']
};

export function parseKeys(text){
  const parts=text.trim()?text.trim().split(/[\s,]+/):[];
  if(parts.length>14 || parts.some(x=>!/^[-+]?\d+$/.test(x)||Math.abs(Number(x))>999))
    throw Error('Enter up to 14 whole numbers between −999 and 999. Separate them with spaces or commas.');
  return parts.map(Number);
}

const sorted=rows=>rows.every((r,i)=>i===0||rows[i-1].v<=r.v);
const sortedCopy=rows=>rows.slice().sort((a,b)=>a.v-b.v);
const sameKeys=(a,b)=>a.length===b.length && a.every((r,i)=>r.v===b[i].v);
const symbols=rows=>rows.map(r=>r.tag).join(' ');

export function sortTrace(id,keys){
  if(!Object.hasOwn(algorithms,id)) throw Error('Choose a sorting algorithm.');
  const input=keys.map((v,i)=>({v,tag:String(v)+String.fromCharCode(97+i),origin:i}));
  const a=input.slice(),n=a.length,goal=sortedCopy(input),events=[];
  const totals={tests:0,swaps:0,writes:0,extra:0};
  const final=new Set();
  function record(line,action,why,vars={},active=[],aux='',proof=''){
    if(!proof && line && !algorithms[id].lines[line-1]) throw Error('Missing instruction');
    events.push({line,action,why,vars:{...vars},active:active.slice(),aux,proof,
      fixed:[...final],array:a.slice(),counts:{...totals}});
  }
  function checkpoint(line,action,why,vars,ok,proof,aux=''){
    if(!ok) throw Error(id+' failed at '+action+' · '+proof);
    record(line,action,why,vars,[],aux,proof);
  }
  function test(line,i,j,relation,truth,vars,aux='',source=a){
    totals.tests++;
    record(line,'Compare',source[i].tag+' '+relation+' '+source[j].tag+' is '+truth+'.',vars,source===a?[i,j]:[],aux);
    return truth;
  }
  function swap(line,i,j,vars,reason){
    totals.swaps++;
    if(i!==j){
      [a[i],a[j]]=[a[j],a[i]];
      totals.writes+=2;
    }
    record(line,'Swap',reason+(i===j?' Same index, so there are zero writes.':''),vars,[i,j]);
  }
  record(0,'Input','Tag letters record original positions. Compare the numerical keys only.');
  if(id==='bubble'){
    for(let end=n-1;end>0;end--){
      let changed=false;
      record(2,'Start pass','Reset changed before scanning.',{end,changed});
      for(let j=0;j<end;j++){
        if(test(3,j,j+1,'>',a[j].v>a[j+1].v,{end,j,changed})){
          changed=true;
          swap(4,j,j+1,{end,j,changed},'Move the larger key right.');
        }
      }
      final.add(end);
      const start=changed?end:0;
      checkpoint(5,'Pass complete',changed?'Seal position '+end+'.':'No swap in this pass. Stop early.',{end,changed},
        sameKeys(a.slice(start),goal.slice(start)),'Final suffix from '+start+' matches the largest '+(n-start)+' keys in order.');
      if(!changed) break;
    }
  }
  if(id==='selection'){
    for(let i=0;i<n-1;i++){
      let m=i;
      record(2,'Start scan','The first remaining record is the candidate.',{i,m},[i]);
      for(let j=i+1;j<n;j++){
        if(test(3,j,m,'<',a[j].v<a[m].v,{i,j,m})){
          m=j;
          record(4,'New minimum','Remember the index. The records stay in place.',{i,j,m},[m]);
        }
      }
      if(m!==i) swap(5,i,m,{i,m},'Put the smallest remaining key at '+i+'.');
      final.add(i);
      checkpoint(6,'Pass complete','The chosen minimum is in its final position.',{i,m},
        sameKeys(a.slice(0,i+1),goal.slice(0,i+1)),'Positions 0 through '+i+' hold the smallest '+(i+1)+' keys in order.');
    }
  }
  function insert(list,i,gap,offset,buckets){
    const key=list[i];
    let j=i;
    const vars=()=>({i,j,gap,key:key.tag,...(buckets?{bucket:buckets.indexOf(list)}:{})});
    const buffer=()=>buckets?binsText(buckets):'';
    const line=buckets?3:offset;
    record(line,'Save key','Hold '+key.tag+' outside the scan. The next test is one stride to the left.',vars(),buckets?[]:[i],buffer());
    while(j>=gap){
      totals.tests++;
      const move=list[j-gap].v>key.v;
      record(line+1,'Compare',list[j-gap].tag+' > '+key.tag+' is '+move+'.'+(move?'':' Stop on this key.'),vars(),buckets?[]:[j-gap,j],buffer());
      if(!move) break;
      list[j]=list[j-gap];
      if(buckets) totals.extra++;
      else totals.writes++;
      j-=gap;
      record(buckets?4:line+2,'Shift','The saved key fills the logical hole at '+j+' later. Ignore the old value there.',vars(),buckets?[]:[j,j+gap],buffer());
    }
    list[j]=key;
    if(buckets) totals.extra++;
    else totals.writes++;
    record(buckets?5:line+3,'Place key',(j<gap?'The scan reached its boundary. ':'')+'Put '+key.tag+' at '+j+'.',vars(),buckets?[]:[j],buffer());
  }
  if(id==='insertion'||id==='shell'){
    for(let gap=id==='shell'?Math.floor(n/2):1;gap>0;gap=Math.floor(gap/2)){
      if(id==='shell') record(1,'Set gap','Trace each residue class separately.',{gap});
      for(let i=gap;i<n;i++){
        insert(a,i,gap,id==='shell'?3:2);
        if(id==='insertion'){
          const prefix=a.slice(0,i+1);
          checkpoint(5,'Pass complete','The suffix can still contain a smaller key.',{i},
            sorted(prefix)&&sameKeys(prefix,sortedCopy(input.slice(0,i+1))),'Prefix 0 through '+i+' is the sorted original prefix.');
        }
      }
      if(id==='shell') checkpoint(7,'Gap complete','Check all pairs one gap apart.',{gap},
        a.every((r,i)=>i<gap||a[i-gap].v<=r.v),'Every predecessor '+gap+' places back is ≤ its successor.');
    }
  }
  if(id==='merge'||id==='bottom'){
    const bottom=id==='bottom';
    function visit(lo,hi,depth){
      const mid=Math.floor((lo+hi)/2);
      const bounds={lo,hi,depth};
      record(1,'Call','Sort ['+lo+', '+hi+').'+(hi-lo<2?' Return immediately.':''),bounds);
      if(hi-lo<2) return;
      record(2,'Split','Finish the left call before entering the right call.',{...bounds,mid});
      visit(lo,mid,depth+1);
      visit(mid,hi,depth+1);
      combine(bounds,mid);
    }
    function combine(bounds,mid){
      const {lo,hi}=bounds;
      const first=bottom?5:4;
      let i=lo,j=mid;
      const buffer=[];
      const vars=()=>({...bounds,mid,i,j,output:buffer.length});
      const aux=()=>'Buffer  '+(symbols(buffer)||'[]');
      record(first,'Merge','Both halves are sorted. Compare only available heads.',vars(),[],aux());
      const expected=sortedCopy(a.slice(lo,hi));
      while(i<mid||j<hi){
        let left;
        if(i===mid||j===hi) left=j===hi;
        else {
          const takeLeft=bottom?a[i].v<a[j].v:a[i].v<=a[j].v;
          left=test(first+1,i,j,bottom?'<':'≤',takeLeft,vars(),aux());
        }
        const index=left?i++:j++;
        buffer.push(a[index]);
        totals.extra++;
        const tail=i===mid && !left || j===hi && left;
        record(first+2,'Append',(tail?'Only one run remains. ':'')+'Take '+a[index].tag+' from the '+(left?'left':'right')+' run.',vars(),[index],aux());
      }
      for(let k=lo;k<hi;k++){
        a[k]=buffer[k-lo];
        totals.writes++;
        record(first+3,'Copy back','Copy buffer slot '+(k-lo)+' to array index '+k+'.',{...bounds,k},[k],aux());
      }
      checkpoint(first+4,'Merge complete',bottom?'Advance to the next pair.':'Return to the caller.',bounds,
        sameKeys(a.slice(lo,hi),expected) && (bottom || a.slice(lo,hi).every((r,t)=>r===expected[t])),'['+lo+', '+hi+') contains both runs in ascending order.');
    }
    if(!bottom) visit(0,n,0);
    else for(let width=1;width<n;width*=2){
      record(1,'Start width','Pair adjacent runs of at most '+width+' records.',{width});
      let passOK=true;
      for(let lo=0;lo<n;lo+=2*width){
        const mid=lo+width,hi=Math.min(n,lo+2*width);
        record(3,'Locate runs','Use the half-open range ['+lo+', '+hi+').',{lo,mid,hi,width});
        if(mid<hi) combine({lo,hi,width},mid);
        else record(4,'Carry run','This run has no right partner.',{lo,hi,width});
        passOK=passOK && sorted(a.slice(lo,hi));
      }
      checkpoint(10,'Width complete','All run pairs have been processed.',{width},passOK,
        'Every aligned run of up to '+2*width+' keys is sorted.');
    }

  }
  if(id==='quick'){
    function visit(lo,hi,depth){
      const range={lo,hi,depth};
      record(1,'Call',lo>=hi?'At most one key. Return.':'Partition the inclusive range from '+lo+' through '+hi+'.',range);
      if(lo>=hi)return;
      const pivot=a[hi];
      let i=lo;
      const vars=j=>({...range,i,j,pivot:pivot.tag});
      record(2,'Choose pivot','Keep the last key in place during the scan.',vars(lo),[hi]);
      for(let j=lo;j<hi;j++){
        if(test(3,j,hi,'≤',a[j].v<=pivot.v,vars(j))){
          const dest=i++;
          swap(4,dest,j,vars(j+1),'Extend the ≤ region by one slot.');
        }
      }
      swap(5,i,hi,{...range,p:i,pivot:pivot.tag},'Place the pivot between the two regions.');
      final.add(i);
      checkpoint(5,'Partition complete','Exclude position '+i+' from both child calls.',{...range,p:i},
        a[i]===pivot && a.slice(lo,i).every(r=>r.v<=pivot.v) && a.slice(i+1,hi+1).every(r=>r.v>pivot.v),
        'Within the call, all keys left of '+i+' are ≤ '+pivot.v+' and all to its right are larger.');
      record(6,'Recurse','Visit the left child first, then the right.',{...range,p:i});
      visit(lo,i-1,depth+1);
      visit(i+1,hi,depth+1);
      record(7,'Return','Both child calls have returned.',range);
    }
    visit(0,n-1,0);
  }
  if(id==='heap'){
    const dominates=(p,size)=>a.slice(2*p+1,Math.min(2*p+3,size)).every(x=>x.v<=a[p].v);
    function sift(r,size,phase){
      record(5,'Sift','Check whether this parent has a child.',{phase,r,size},[r]);
      while(2*r+1<size){
        let c=2*r+1;
        record(6,'Left child','Start with the left child.',{phase,r,c,size},[c]);
        if(c+1<size && test(7,c+1,c,'>',a[c+1].v>a[c].v,{phase,r,c,size})) c++;
        if(test(8,r,c,'≥',a[r].v>=a[c].v,{phase,r,c,size})) break;
        const old=r;
        r=c;
        swap(9,old,r,{phase,r,size},'Promote the larger child. Continue from the displaced key.');
      }
    }
    for(let r=Math.floor(n/2)-1;r>=0;r--){
      record(1,'Build','Process internal nodes from right to left.',{r,size:n});
      sift(r,n,'build');
      checkpoint(1,'Subtree built','The next root is one position earlier.',{r,size:n},
        a.every((_,i)=>i<r||dominates(i,n)),'All parents at indices ≥ '+r+' satisfy the max-heap rule.');
    }
    for(let end=n-1;end>=1;end--){
      record(2,'Extract','The root is the maximum of the active heap.',{end,size:end+1},[0]);
      final.add(end);
      swap(3,0,end,{end,size:end},'Fix the maximum and exclude it from the next sift.');
      record(4,'Repair','Only the new root may break heap order.',{size:end},[0]);
      sift(0,end,'repair');
      checkpoint(4,'Heap restored','Check parent edges inside the smaller heap.',{size:end},
        a.slice(0,end).every((_,i)=>dominates(i,end)) && sameKeys(a.slice(end),goal.slice(end)),
        'The first '+end+' keys form a max-heap. The suffix from '+end+' is final.');
    }
  }
  function binsText(bins){
    return bins.map((bin,j)=>j+' ['+symbols(bin)+']').join('  ');
  }
  function copyBack(out,line,vars){
    out.forEach((row,i)=>{
      a[i]=row;
      totals.writes++;
      record(line,'Copy back','Copy '+row.tag+' to index '+i+'.',{...vars,i},[i],'Output  '+symbols(out));
    });
  }
  if(n && ['counting','radix','bucket'].includes(id)){
    const min=goal[0].v,max=goal[n-1].v;
    record(1,'Key range','Use the range of this input for indexing.',{min,max});
    if(id==='counting'){
      const freq=Array(max-min+1).fill(0),out=Array(n).fill(null);
      const counts=()=>freq.flatMap((v,i)=>v?[i+min+'→'+v]:[]).join('  ')||'All zero';
      for(let i=0;i<n;i++){
        freq[a[i].v-min]++;
        record(1,'Count','Increment the frequency of '+a[i].v+'.',{i,min},[i],'Frequencies  '+counts());
      }
      for(let j=1;j<freq.length;j++){
        freq[j]+=freq[j-1];
        if(input.some(r=>r.v===j+min)) record(2,'Accumulate','Carry the previous total across any unused keys.',
          {key:j+min,boundary:freq[j]},[],'Exclusive ends for observed keys  '+[...new Set(goal.map(r=>r.v))].map(v=>v+'→'+freq[v-min]).join('  '));
      }
      checkpoint(2,'Counts ready','Each boundary counts keys at most that large.',{min,max},
        goal.every(r=>freq[r.v-min]===a.filter(x=>x.v<=r.v).length),'Cumulative counts match the inclusive key totals.');
      for(let i=n-1;i>=0;i--){
        const v=a[i].v-min;
        record(4,'Read boundary','Use the last unfilled position below this boundary.',{i,v,end:freq[v]},[i]);
        const slot=--freq[v];
        out[slot]=a[i];
        totals.extra++;
        record(5,'Place in output','Place '+a[i].tag+' and lower the boundary.',{i,v,slot},[i],'Output  '+out.map(x=>x?.tag??'·').join(' '));
      }
      copyBack(out,6,{});
    }
    if(id==='radix'){
      for(let p=1;p<=max-min;p*=10){
        const bins=Array.from({length:10},()=>[]);
        record(2,'Digit pass','Use place '+p+' of the shifted key.',{p,min});
        for(let i=0;i<n;i++){
          const d=Math.floor((a[i].v-min)/p)%10;
          record(3,'Read digit','Shifted key '+(a[i].v-min)+' gives digit '+d+'.',{i,p,d},[i],binsText(bins));
          bins[d].push(a[i]);
          totals.extra++;
          record(4,'Distribute','Append to the end of bucket '+d+'.',{i,p,d},[i],binsText(bins));
        }
        const expected=a.slice().sort((x,y)=>(x.v-min)%(10*p)-(y.v-min)%(10*p));
        copyBack(bins.flat(),5,{p});
        checkpoint(6,'Digit complete','Move one decimal place to the left.',{p},
          a.every((x,i)=>x===expected[i]),'Shifted keys are stably ordered modulo '+(10*p)+'.');
      }
    }
    if(id==='bucket'){
      const width=Math.ceil((max-min+1)/3);
      const bins=[[],[],[]];
      for(let i=0;i<n;i++){
        const b=Math.floor((a[i].v-min)/width);
        bins[b].push(a[i]);
        totals.extra++;
        record(2,'Distribute','Place '+a[i].tag+' in bucket '+b+'.',{i,b,width,min},[i],binsText(bins));
      }
      for(const [b,list] of bins.entries()){
        for(let i=1;i<list.length;i++) insert(list,i,1,3,bins);
        checkpoint(5,'Bucket complete','A finished bucket can be empty.',{b,width,min},
          sorted(list)&&list.every(r=>Math.floor((r.v-min)/width)===b),
          'Bucket '+b+' is sorted and every key lies in ['+(min+b*width)+', '+(min+(b+1)*width)+').',binsText(bins));
      }
      copyBack(bins.flat(),6,{width});
    }
  }
  const ok=sameKeys(a,goal)&&new Set(a).size===n&&(!algorithms[id].stable||a.every((r,i)=>r===goal[i]));
  checkpoint(0,'Done','Every original record occurs once in the result.',{},ok,
    'Ascending order and record conservation verified.'+(algorithms[id].stable?' Equal keys retain their original order.':''));
  return events;
}


// Hand traces may contain bare keys or the original tag of each repeated key.
export function timeline(events,mode){
  if(mode==='all') return events;
  return events.filter((e,i)=>i===0||e.proof || (mode==='writes'&&e.counts.writes!==events[i-1].counts.writes));
}

export function checkRow(expected,raw){
  const [array,...fields]=raw.trim().split('|').map(field=>field.trim());
  const tokens=array.replace(/^\[/,'').replace(/\]$/,'').trim();
  const parts=tokens?tokens.split(/[\s,]+/):[];
  if(parts.length!==expected.array.length || parts.some(x=>!/^[-+]?\d+[a-n]?$/.test(x)))
    throw Error('Enter all '+expected.array.length+' array cells in order. Use [] for an empty array.');
  if(fields.length>6) throw Error('Use up to six fields after the array. Check the example below.');
  const differences=[];
  parts.forEach((value,i)=>{
    const want=expected.array[i];
    const got=Number.parseInt(value,10);
    if(got!==want.v) differences.push('Index '+i+' should have key '+want.v+' instead of '+got+'.');
    else if(/[a-n]$/.test(value)&&value.at(-1)!==want.tag.at(-1))
      differences.push('Index '+i+' has the right value. The original record should be '+want.tag+'.');
  });
  const names=['tests','swaps','writes','extra'];
  for(const [j,field] of fields.slice(0,4).entries()){
    if(!field)continue;
    if(!/^\d+$/.test(field))throw Error('Enter a whole cumulative count or leave that field empty.');
    const counter=names[j];
    if(Number(field)!==expected.counts[counter])differences.push('Cumulative '+counter+' should be '+expected.counts[counter]+'. You wrote '+field+'.');
  }
  if(fields[4]){
    for(const part of fields[4].split(/[,\s]+/)){
      if(!/^[A-Za-z]+=[^=]+$/.test(part))throw Error('Use name=value for each variable, for example j=2.');
      const [key,value]=part.split('=');
      if(!Object.hasOwn(expected.vars,key))differences.push(key+' is outside the tracked variables on this step.');
      else if(String(expected.vars[key])!==value)differences.push(key+' should be '+expected.vars[key]+'. You wrote '+value+'.');
    }
  }
  if(fields[5]){
    const line=fields[5].trim();
    if(!expected.aux.startsWith('Buffer '))differences.push('This step has no active merge buffer.');
    else{
      const supplied=line==='[]'?[]:line.split(/[,\s]+/);
      const buffer=expected.aux.slice('Buffer'.length).trim();
      const want=buffer==='[]'?[]:buffer.split(/\s+/);
      if(supplied.some(t=>!/^[-+]?\d+[a-n]?$/.test(t)))throw Error('Enter the merge buffer as keys or tags, or [] for an empty buffer.');
      if(supplied.length!==want.length || supplied.some((t,j)=>/[a-n]$/.test(t)?t!==want[j]:Number(t)!==Number.parseInt(want[j],10)))
        differences.push('The merge buffer should be '+buffer+'. You wrote '+line+'.');
    }
  }
  return differences;
}

export function audit(events,raw,from=1){
  if(!Number.isInteger(from)||from<1||from>=events.length)throw Error('Choose a starting row between 1 and '+(events.length-1)+'.');
  const lines=raw.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!lines.length)throw Error('Write the next array state first.');
  for(const [offset,line] of lines.entries()){
    const index=from+offset;
    if(index>=events.length) return {index,offset,errors:['The run has already stopped. This row adds an extra operation.']};
    const errors=checkRow(events[index],line);
    if(errors.length) return {index,offset,errors};
  }
  return {index:from+lines.length-1,offset:lines.length-1,errors:[]};
}
