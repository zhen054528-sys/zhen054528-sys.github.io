import {answerResult} from './answers.js';
export const skills=['词汇','语法','句子理解','阅读','听力','写作'];
export const resultFor=answerResult;
// 旧版两题使用同一句子；作为一条线索，结果不一致时保留需要再看的结果。
export function distinctEvidence(answered,responses){
 if(!answered.some(q=>q.id==='g01')||!answered.some(q=>q.id==='g-fill'))return answered;
 const pair=answered.filter(q=>['g01','g-fill'].includes(q.id));
 const keep=(pair.find(q=>resultFor(q,responses[q.id])==='错误')||pair.find(q=>responses[q.id].confidence!=='确定会做')||pair[0]).id;
 return answered.filter(q=>!['g01','g-fill'].includes(q.id)||q.id===keep);
}
export function report(questions,responses){
 return skills.map(skill=>{const qs=questions.filter(q=>q.skill===skill);const done=distinctEvidence(qs.filter(q=>responses[q.id]&&!responses[q.id].skipped),responses);const correct=done.filter(q=>resultFor(q,responses[q.id])==='正确').length;const wrong=done.filter(q=>resultFor(q,responses[q.id])==='错误').length;const pending=done.filter(q=>resultFor(q,responses[q.id])==='待人工复核').length;return {skill,done:done.length,correct,wrong,pending,status:!done.length?'尚未检测':wrong?'建议优先补充':pending?'有答案待人工复核':'证据不足，需复测'};});
}
// 同一份摸底报告、周计划和手册应使用同一优先方向；相同错题数按能力列表顺序选择。
export function primaryWeakness(questions,responses){return report(questions,responses).reduce((best,row)=>row.wrong>0&&(!best||row.wrong>best.wrong)?row:best,null);}
export function recommendation(questions,responses){const weak=primaryWeakness(questions,responses);return weak?`建议先从「${weak.skill}」基础开始：本次有 ${weak.wrong} 项需要再看。`:'建议先学习基础词汇和简单句，再通过独立复测确认起点。';}
export function lessonFocus(questions,responses){
 const skill=primaryWeakness(questions,responses)?.skill;
 const links={词汇:['vocabulary','先看词汇与词卡'],语法:['meaning','先看句子中的主语和动词'],句子理解:['meaning','先练习拆分简单句'],阅读:['reading','先练习从短文找依据'],听力:['listening','先听读短句'],写作:['practice-section','先练习写简单句']};
 return skill&&links[skill]?{skill,anchor:links[skill][0],label:links[skill][1]}:null;
}
export function weeklyPlan(questions,responses){
 const weak=primaryWeakness(questions,responses)?.skill;
 const focus={词汇:'优先复习词卡，遮住释义回忆，再用例句检查。',语法:'优先看周二句子讲解，找出主语和动词。',句子理解:'优先拆分 I like …，先找谁，再找动作和对象。',阅读:'优先看周四短文，圈出回答问题的原句。',听力:'周末重新听短句；工作日只做纸面词句复习。',写作:'用 I like … 写一句，再按自查标准检查。'};
 const guidance=focus[weak]||'从词卡和简单句开始；证据不足的内容留待复测。';
 return [
 {day:'周六',minutes:30,mode:'手机',task:`查看诊断结果并记录疑问。${guidance}`},
 {day:'周日',minutes:30,mode:'手机',task:'学习第一课，听读句子并完成练习；打印纸质手册。'},
 {day:'周一',minutes:20,mode:'纸质',task:'学习词卡，遮挡回忆，完成周一练习。'},
 {day:'周二',minutes:30,mode:'纸质',task:'学习主语与动词，完成周二练习。'},
 {day:'周三',minutes:20,mode:'纸质',task:'默写词语并尝试用 I like 造句。'},
 {day:'周四',minutes:30,mode:'纸质',task:'阅读短文，定位信息，完成翻译。'},
 {day:'周五',minutes:30,mode:'纸质',task:'独立完成小测、核对答案并记录疑问；周末再复测。'}
 ];
}
