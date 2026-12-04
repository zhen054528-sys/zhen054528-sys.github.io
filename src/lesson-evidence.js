// 仅保留客观题证据；开放造句仍由人工复核。
const items=[
 {kind:'sentence',key:'q1',correct:'like',id:'L1-Q01',point:'句子',prompt:'I ___ books.',choices:{like:'like',likes:'likes'},explanation:'主语 I 后这里用 like。'},
 {kind:'sentence',key:'q2',correct:'a',id:'L1-Q02',point:'句子',prompt:'“我喜欢音乐”是哪一句？',choices:{a:'I like music.',b:'I read music.'},explanation:'like 表示喜欢，I like music. 意为我喜欢音乐。'},
 {kind:'reading',key:'word',correct:'book',id:'L1-Q03',point:'词汇',prompt:'哪个词表示“书”？',choices:{book:'book',school:'school'},explanation:'book 表示书，school 表示学校。'},
 {kind:'reading',key:'reading',correct:'school',id:'L1-Q04',point:'阅读',prompt:'Amy 在哪里读书？',choices:{home:'在家',school:'在学校'},explanation:'原文 at school 表示在学校。'}
];
export function lessonMistakes(state){
 if(!state||typeof state!=='object')return [];
 const history=Array.isArray(state.practiceAttempts)?state.practiceAttempts:[];
 const entries=[];
 for(const item of items){
  const matches=history.filter(a=>a.kind===item.kind);
  // 旧记录没有历史时间，仅在无同类历史时使用最后一次提交。
  const attempts=matches.length?matches:state[item.kind==='sentence'?'submitted':'readingSubmitted']?[{...state,at:null}]:[];
  for(const a of attempts){const value=a[item.key];if(value!==undefined&&value!==item.correct&&Object.hasOwn(item.choices,value))entries.push({id:item.id,point:item.point,prompt:item.prompt,given:item.choices[value],answer:item.choices[item.correct],explanation:item.explanation,at:a.at||null});}
 }
 return entries;
}
