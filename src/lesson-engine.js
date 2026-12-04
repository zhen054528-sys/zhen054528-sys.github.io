export function validateLessonState(state){
 if(!state||typeof state!=='object'||Array.isArray(state))throw Error('课堂记录格式无效。');
 for(const [key,choices] of Object.entries({q1:['like','likes'],q2:['a','b'],word:['book','school'],reading:['home','school']})){if(state[key]!==undefined&&!choices.includes(state[key]))throw Error(`课堂作答 ${key} 无效。`);}
 for(const key of ['submitted','readingSubmitted'])if(state[key]!==undefined&&typeof state[key]!=='boolean')throw Error('课堂提交状态无效。');
 if(state.sentence!==undefined&&(typeof state.sentence!=='string'||state.sentence.length>10000))throw Error('课堂造句记录无效。');
 if(state.timeEntries!==undefined){if(!Array.isArray(state.timeEntries)||state.timeEntries.length>1000)throw Error('课堂用时记录无效。');for(const entry of state.timeEntries){if(!entry||typeof entry!=='object'||!['学生','家长'].includes(entry.reporter)||!Number.isInteger(entry.minutes)||entry.minutes<1||entry.minutes>1440||typeof entry.at!=='string'||Number.isNaN(Date.parse(entry.at)))throw Error('课堂用时记录无效。');}}
 if(state.submitted&&(!state.q1||!state.q2))throw Error('课堂客观题记录不完整。');
 if(state.readingSubmitted&&(!state.word||!state.reading))throw Error('词汇阅读记录不完整。');
 if(state.practiceAttempts!==undefined){if(!Array.isArray(state.practiceAttempts)||state.practiceAttempts.length>1000)throw Error('课堂历史记录无效。');for(const a of state.practiceAttempts){if(!a||typeof a!=='object'||a.version!==1||!((typeof a.at==='string'&&!Number.isNaN(Date.parse(a.at)))||(a.at===null&&a.migrated===true)))throw Error('课堂历史时间无效。');if(a.kind==='sentence'){if(!['like','likes'].includes(a.q1)||!['a','b'].includes(a.q2))throw Error('课堂句型历史无效。');}else if(a.kind==='reading'){if(!['book','school'].includes(a.word)||!['home','school'].includes(a.reading))throw Error('课堂阅读历史无效。');}else throw Error('课堂历史类型无效。');}}
 return state;
}
export function gradeReading(state){validateLessonState(state);return {word:state.word==='book',reading:state.reading==='school'};}

export function carryLegacyAttempts(state){
 validateLessonState(state);const attempts=[...(state.practiceAttempts||[])];
 if(state.submitted&&!attempts.some(a=>a.kind==='sentence'))attempts.push({kind:'sentence',version:1,at:null,migrated:true,q1:state.q1,q2:state.q2});
 if(state.readingSubmitted&&!attempts.some(a=>a.kind==='reading'))attempts.push({kind:'reading',version:1,at:null,migrated:true,word:state.word,reading:state.reading});
 return attempts;
}
