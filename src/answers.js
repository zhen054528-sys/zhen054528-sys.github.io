export function validAnswer(q,value,{draft=false}={}){
 if(q.type==='open'||q.type==='short')return typeof value==='string'&&value.length<=(q.type==='short'?80:10000)&&(draft||value.trim().length>0);
 if(q.type==='multi')return Array.isArray(q.options)&&Array.isArray(value)&&(draft||value.length>0)&&value.length<=q.options.length&&value.every(v=>typeof v==='string'&&/^(0|[1-9]\d*)$/.test(v)&&Number(v)<q.options.length)&&new Set(value).size===value.length;
 return Array.isArray(q.options)&&(typeof value==='string'||(typeof value==='number'&&Number.isInteger(value)))&&/^(0|[1-9]\d*)$/.test(String(value))&&Number(value)<q.options.length;
}
export function answerResult(q,response){
 if(!response||response.skipped)return '未作答';
 if(!validAnswer(q,response.value))return '待确认';
 if(q.type==='open')return '待人工复核';
 if(q.type==='short')return response.value.normalize('NFKC').trim().toLowerCase()===q.answer.toLowerCase()?'正确':'错误';
 if(q.type==='multi'){const selected=response.value.map(Number).sort((a,b)=>a-b);const correct=[...q.answer].sort((a,b)=>a-b);return selected.length===correct.length&&selected.every((v,i)=>v===correct[i])?'正确':'错误';}
 return Number(response.value)===q.answer?'正确':'错误';
}
