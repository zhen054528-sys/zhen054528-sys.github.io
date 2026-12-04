import {questions} from '../data/questions.js';import {explanations} from '../data/explanations.js';import {paperIds,reviewQuestions} from '../data/review.js';import {resultFor} from './engine.js';import {lessonMistakes} from './lesson-evidence.js';
function displayAnswer(q,value){if(q.type==='short'||q.type==='open')return String(value);if(q.type==='multi')return value.map(i=>q.options[Number(i)]).join('；');return q.options[Number(value)];}
function expectedAnswer(q){if(q.type==='short')return q.answer;if(q.type==='multi')return q.answer.map(i=>q.options[i]).join('；');return q.options[q.answer];}
export function collectMistakes({diagnostic=null,lesson=null,review=null}={}){
 const entries=[];
 // 测试未完成时不公开任何答对、答错或参考答案。
 if(diagnostic?.finished)for(const q of questions){const r=diagnostic.responses?.[q.id],result=resultFor(q,r);if(result==='错误')entries.push({source:'诊断客观题',id:q.id,point:q.point,prompt:q.prompt,given:displayAnswer(q,r.value),answer:expectedAnswer(q),explanation:explanations[q.id],confidence:r.confidence,at:null});}
 for(const item of lessonMistakes(lesson))entries.push({source:'课堂历次提交',...item});
 if(review?.feedback)for(const id of review.feedback.problemIds)entries.push({source:`纸质反馈（${review.feedback.reporter}登记）`,id,point:paperIds[id],reported:true,at:review.feedback.updatedAt});
 for(const a of review?.attempts||[]){const q=reviewQuestions.find(item=>item.id===a.questionId);if(q&&!q.retired&&a.choice!==q.answer)entries.push({source:'独立复测',id:q.id,point:q.point,prompt:q.prompt,given:q.options[a.choice],answer:q.options[q.answer],explanation:q.explanation,at:a.at});}
 return entries;
}
