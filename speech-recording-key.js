export function speechRecordingKey(plan,section='basics'){
 const value=section+':'+JSON.stringify({segments:plan.segments,rate:plan.rate,pause:plan.pause});let hash=2166136261;
 for(let i=0;i<value.length;i++)hash=Math.imul(hash^value.charCodeAt(i),16777619)>>>0;
 return section+'-'+hash.toString(16).padStart(8,'0');
}
