// V1 词序与排程规则已用于手册快照；后续变化应新增版本，不覆盖旧规则。
export const WEEK1_WORDS=['book','school','friend','happy','like','read','music','water','family','mother','teacher','student','home','good','help','day'];
// V8 是独立的五天复习词表；V1—V7 的词序和计划保持不变。
export const WEEK1_REVIEW_WORDS=[...WEEK1_WORDS,'father','sister','brother','parent','child','people','name','class','classroom','desk','chair','pen','pencil','bag','study','learn','write','speak','listen','look','see','go','come','make','play','eat','drink','walk','run','work','love','time','morning','evening','week','today','tomorrow','house','room','door','window','food','fruit','apple'];
export const WEEK1_SEVEN_WORDS=[...WEEK1_REVIEW_WORDS,'color','red','blue','green','white','black','big','small','long','short','old','young'];
const offsets=[1,2,4],maxReview=4,dayMs=86400000;
function parseDate(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))throw Error('请选择有效的周一日期。');const date=new Date(`${value}T00:00:00Z`);if(Number.isNaN(date.getTime())||date.toISOString().slice(0,10)!==value)throw Error('请选择有效的周一日期。');return date;}
export function nextMonday(now=new Date()){if(!(now instanceof Date)||Number.isNaN(now.getTime()))throw Error('设备日期无效。');const date=new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()));let delta=(1-date.getUTCDay()+7)%7;if(delta===0)delta=7;date.setUTCDate(date.getUTCDate()+delta);return date.toISOString().slice(0,10);}
export function makeWordPlan(startMonday,newPerDay){
 const start=parseDate(startMonday);if(start.getUTCDay()!==1)throw Error('手册开始日期必须是周一。');if(![2,3,4].includes(newPerDay))throw Error('每天新词数量应为 2、3 或 4。');
 const plan=[];const assignments=[];
 for(let i=0;i<5;i++){
  const dayNew=i<4?WEEK1_WORDS.slice(i*newPerDay,(i+1)*newPerDay):[];
  for(const word of dayNew)assignments.push({word,day:i});
  const due=assignments.filter(a=>offsets.includes(i-a.day)).map(a=>a.word);
  plan.push({date:new Date(start.getTime()+i*dayMs).toISOString().slice(0,10),newWords:dayNew,reviewCore:due.slice(0,maxReview),reviewExtra:due.slice(maxReview)});
 }
 return plan;
}
export function makeReviewPlan(startMonday,newPerDay=10){
 const start=parseDate(startMonday);if(start.getUTCDay()!==1)throw Error('手册开始日期必须是周一。');if(![10,12].includes(newPerDay))throw Error('每天计划复习 10 或 12 个词。');
 const plan=[],assignments=[];
 for(let i=0;i<5;i++){
  const newWords=WEEK1_REVIEW_WORDS.slice(i*newPerDay,(i+1)*newPerDay);
  for(const word of newWords)assignments.push({word,day:i});
  const due=assignments.filter(a=>offsets.includes(i-a.day)).map(a=>a.word);
  plan.push({date:new Date(start.getTime()+i*dayMs).toISOString().slice(0,10),newWords,reviewCore:due.slice(0,4),reviewExtra:due.slice(4)});
 }
 return plan;
}
export function makeSevenDayPlan(startMonday,newPerDay=10){
 const start=parseDate(startMonday);if(start.getUTCDay()!==1)throw Error('手册开始日期必须是周一。');if(![10,12].includes(newPerDay))throw Error('每天计划学习 10 或 12 个词。');
 const plan=[],assignments=[];
 for(let i=0;i<7;i++){
  const newWords=i<6?WEEK1_SEVEN_WORDS.slice(i*newPerDay,(i+1)*newPerDay):[];
  for(const word of newWords)assignments.push({word,day:i});
  const due=i===6?assignments.map(a=>a.word):assignments.filter(a=>offsets.includes(i-a.day)).map(a=>a.word);
  const core=i===6?due.slice(-newPerDay):due.slice(0,4);
  const extra=i===6?due.slice(0,-newPerDay):due.slice(4);
  plan.push({date:new Date(start.getTime()+i*dayMs).toISOString().slice(0,10),newWords,reviewCore:core,reviewExtra:extra});
 }
 return plan;
}
export function validateWordPlan(pack){
 const expected=pack.templateVersion>=9?makeSevenDayPlan(pack.startMonday,pack.newPerDay):pack.templateVersion===8?makeReviewPlan(pack.startMonday,pack.newPerDay):makeWordPlan(pack.startMonday,pack.newPerDay);if(!Array.isArray(pack.wordPlan)||pack.wordPlan.length!==expected.length)throw Error('纸质词汇计划无效。');
 for(let i=0;i<expected.length;i++){const actual=pack.wordPlan[i],wanted=expected[i];if(!actual||actual.date!==wanted.date)throw Error('纸质词汇计划日期无效。');for(const k of ['newWords','reviewCore','reviewExtra'])if(!Array.isArray(actual[k])||actual[k].length!==wanted[k].length||actual[k].some((word,j)=>word!==wanted[k][j]))throw Error('纸质词汇计划内容无效。');}
 return pack;
}
