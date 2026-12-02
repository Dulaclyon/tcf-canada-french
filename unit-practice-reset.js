const exerciseIds=exercises=>new Set(exercises.map(e=>e.id));
export function unitPracticeStatus(state,exercises){
 const ids=exerciseIds(exercises);
 const answered=new Set((state.attempts||[]).filter(a=>ids.has(a.id)).map(a=>a.id));
 const hasDraft=Object.keys(state.drafts||{}).some(key=>key.startsWith('exercise:')&&ids.has(key.slice(9)));
 return {answered:answered.size,total:ids.size,canReset:answered.size>0||hasDraft};
}
export function resetUnitPractice(state,exercises){
 const ids=exerciseIds(exercises);
 return {...state,attempts:(state.attempts||[]).filter(a=>!ids.has(a.id)),drafts:Object.fromEntries(Object.entries(state.drafts||{}).filter(([key])=>!key.startsWith('exercise:')||!ids.has(key.slice(9))))};
}
