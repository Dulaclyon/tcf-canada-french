// A single byte range, including suffix ranges used by media clients.
export function audioRange(header,size){
 if(!header)return {start:0,end:size-1,status:200};
 const match=/^bytes=(\d*)-(\d*)$/u.exec(header);
 if(!match||(!match[1]&&!match[2]))return {start:0,end:size-1,status:200};
 let start,end;
 if(!match[1]){const suffix=Number(match[2]);if(!Number.isSafeInteger(suffix)||suffix<=0)return {status:416};start=Math.max(0,size-suffix);end=size-1;}
 else{start=Number(match[1]);end=match[2]?Math.min(size-1,Number(match[2])):size-1;}
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||end<start)return {status:416};
 return {start,end,status:206};
}
