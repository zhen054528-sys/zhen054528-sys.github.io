import {lessonMistakes} from './lesson-evidence.js';
import {resultFor} from './engine.js';
import {paperIds,reviewQuestions} from '../data/review.js';
export const REVIEW_KEY='egc-paper-review-v1';
const pointForSkill={词汇:'词汇',语法:'句子',句子理解:'句子',阅读:'阅读',听力:'听力',写作:'写作'};
const sequence={词汇:['R1-V05','R1-V06','R1-V07'],句子:['R1-G04','R1-G02','R1-G05'],阅读:['R1-R01','R1-R02','R1-R03'],听力:['R1-L01','R1-L02','R1-L03'],写作:['R1-W02','R1-W03']};
const DAY=24*60*60*1000;
// 旧记录可能因提交复测而带有一份默认空反馈，不能将其当成已登记。
export function paperFeedbackStatus(record){
 if(!record)return '未登记';
 const f=record.feedback;
 if(record.feedbackRecorded===true||f?.reporter==='家长'||f?.days?.some(day=>day!=='未登记')||f?.problemIds?.length||f?.notes?.trim())return '已登记';
 return record.feedbackRecorded===false?'未登记':'待确认';
}
export function reviewAttemptStatus(attempt){
 const q=reviewQuestions.find(item=>item.id===attempt?.questionId);
 if(!q)return '题目待确认';
 if(q.retired)return '旧题已停用，结果不计入；请重新复测';
 return attempt.choice===q.answer?'答对':'需再看';
}
// 跳过不形成作答证据；听力作答须由学生确认确实听到了声音。
export function prepareReviewAttempts(qs,choices,heard,at){
 if(!Array.isArray(qs)||!Array.isArray(choices)||!Array.isArray(heard)||qs.length!==choices.length||qs.length!==heard.length||typeof at!=='string'||Number.isNaN(Date.parse(at)))throw Error('复测提交信息无效。');
 const seen=new Set(),attempts=[];
 for(let i=0;i<qs.length;i++){
  const q=reviewQuestions.find(item=>item.id===qs[i]?.id);
  if(!q||q.retired||seen.has(q.id))throw Error('复测题目无效。');
  seen.add(q.id);
  const choice=choices[i];
  if(choice===undefined||choice==='skip')continue;
  if(typeof choice!=='string'||!/^(0|[1-9]\d*)$/.test(choice)||Number(choice)>=q.options.length)throw Error('复测选项无效，请重新选择。');
  if(q.audio&&heard[i]!==true)throw Error('请确认听到英语语音；听不到时请选择跳过。');
  attempts.push({questionId:q.id,version:1,choice:Number(choice),at});
 }
 return attempts;
}
export function nextWeekendAfter(at){
 const due=new Date(new Date(at).getTime()+7*DAY);
 if(Number.isNaN(due.getTime()))return null;
 while(due.getDay()!==0&&due.getDay()!==6)due.setDate(due.getDate()+1);
 return due;
}
export function reviewSchedule(feedback,diagnostic,questions,attempts=[],now=new Date(),lesson=null){
 const points=new Set();
 for(const id of feedback?.problemIds||[]){if(paperIds[id])points.add(paperIds[id]);}
 for(const q of questions){const response=diagnostic?.finished?diagnostic.responses?.[q.id]:null;if(response&&pointForSkill[q.skill]){const result=resultFor(q,response);if(result==='错误'||(result==='正确'&&['不确定','完全不会'].includes(response.confidence)))points.add(pointForSkill[q.skill]);}}
 for(const mistake of lessonMistakes(lesson))points.add(mistake.point);
 // 复测答错后即使取消了纸质标记，也保留这个方向。
 for(const a of attempts){const q=reviewQuestions.find(x=>x.id===a.questionId);if(q&&(q.retired||a.choice!==q.answer))points.add(q.point);}
 return Object.keys(sequence).filter(point=>points.has(point)).map(point=>{
  // 停用的历史题保留原记录，但不能计算对错或推迟一次有效复测。
  const past=attempts.filter(a=>reviewQuestions.some(q=>q.id===a.questionId&&q.point===point&&!q.retired));
  const used=new Set(past.map(a=>a.questionId));
  const id=sequence[point].find(candidate=>!used.has(candidate));
  if(!id)return {point,status:'exhausted',question:null,dueAt:null};
  if(past.length){const times=past.map(a=>Date.parse(a.at));if(times.some(Number.isNaN))return {point,status:'waiting',question:null,dueAt:null};const due=nextWeekendAfter(Math.max(...times));if(!due||now.getTime()<due.getTime())return {point,status:'waiting',question:null,dueAt:due};}
  return {point,status:'due',question:reviewQuestions.find(q=>q.id===id),dueAt:null};
 });
}
export function selectedReview(feedback,diagnostic,questions,attempts=[],now=new Date(),lesson=null){
 return reviewSchedule(feedback,diagnostic,questions,attempts,now,lesson).filter(item=>item.status==='due').map(item=>item.question);
}
export function validateReviewRecord(record){
 if(!record||typeof record!=='object'||Array.isArray(record)||!record.feedback||typeof record.feedback!=='object'||!Array.isArray(record.attempts))throw Error('纸质反馈记录无效。');
 if(record.feedbackRecorded!==undefined&&typeof record.feedbackRecorded!=='boolean')throw Error('纸质反馈登记状态无效。');
 const validFeedback=f=>f&&typeof f==='object'&&!Array.isArray(f)&&['学生','家长'].includes(f.reporter)&&Array.isArray(f.days)&&[5,7].includes(f.days.length)&&f.days.every(v=>['未登记','已完成','未完成','部分完成'].includes(v))&&Array.isArray(f.problemIds)&&f.problemIds.every(id=>paperIds[id])&&new Set(f.problemIds).size===f.problemIds.length&&typeof f.notes==='string'&&f.notes.length<=2000&&typeof f.updatedAt==='string'&&!Number.isNaN(Date.parse(f.updatedAt));
 if(!validFeedback(record.feedback)||(record.feedbackDraft!==undefined&&!validFeedback(record.feedbackDraft)))throw Error('纸质反馈内容或草稿无效。');
 if(record.drafts!==undefined){
  if(!record.drafts||typeof record.drafts!=='object'||Array.isArray(record.drafts)||Object.keys(record.drafts).length>reviewQuestions.length)throw Error('复测草稿格式无效。');
  for(const [id,draft] of Object.entries(record.drafts)){
   const q=reviewQuestions.find(item=>item.id===id);
   if(!q||!draft||typeof draft!=='object'||Array.isArray(draft)||(draft.heard!==undefined&&typeof draft.heard!=='boolean')||(draft.choice!==undefined&&draft.choice!=='skip'&&!(typeof draft.choice==='string'&&/^(0|[1-9]\d*)$/.test(draft.choice)&&Number(draft.choice)<q.options.length)))throw Error('复测草稿内容无效。');
  }
 }
 if(record.attempts.length>1000)throw Error('复测记录过多。');
 for(const a of record.attempts){const q=reviewQuestions.find(x=>x.id===a.questionId);if(!q||!Number.isInteger(a.choice)||a.choice<0||a.choice>=q.options.length||typeof a.at!=='string'||Number.isNaN(Date.parse(a.at))||a.version!==1)throw Error('复测记录无效。');}
 return record;
}
