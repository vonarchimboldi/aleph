// Explain the result of the existing scorer without sending the grading key or
// interpreting an omitted option or numerical discrepancy as the learner's intent.
export function questionPattern([type,,key],response,row) {
  if(row.earned===row.possible) return {type};
  if(!row.answered) return {type,pattern:'blank'};
  if(type==='NAT') {
    return {type,response:String(response),pattern:Number(response)<key[0]?'below':'above'};
  }
  const choice=response.slice().sort().join('');
  if(type==='MCQ') return {type,response:choice,pattern:'wrong'};
  const missing=key.filter(letter=>!response.includes(letter)).length;
  const extra=response.filter(letter=>!key.includes(letter)).length;
  const pattern=missing===0?'extra':extra===0?'missing':'mixed';
  return {type,response:choice,pattern,missing,extra};
}

export function describeMiss(diagnosis,item) {
  if(!diagnosis) return {cause:'pending',review:'pending'};
  if(item?.reaction?.result==='disagree') return {cause:'unclear',review:'disputed'};
  if(diagnosis.cause==='unclear'||diagnosis.cause==='sound') return {cause:'unclear',review:'unclear'};
  const cause=diagnosis.category??diagnosis.cause;
  const review=item?.diagnosis ? ({fits:'confirmed',partly:'partial'}[item.reaction?.result]??'tutor') : 'working';
  return {cause,review,issue:diagnosis.firstIssue};
}
