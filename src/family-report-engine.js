import {report,recommendation,weeklyPlan} from './engine.js';
import {questionsForState} from './routing.js';
import {carryLegacyAttempts,validateLessonState} from './lesson-engine.js';
import {paperFeedbackStatus,reviewAttemptStatus,reviewSchedule,validateReviewRecord} from './review-engine.js';
import {KEYS,validateBackup} from './backup.js';

export function readFamilyReport(storage,questions,now=new Date()){
 const read=key=>{const raw=storage.getItem(key);return raw===null?null:JSON.parse(raw);};
 const diagnostic=read(KEYS[0]),lesson=read(KEYS[1]),review=read(KEYS[2]);
 if(diagnostic!==null)validateBackup({format:'english-growth-classroom',version:1,records:{[KEYS[0]]:diagnostic,[KEYS[1]]:null}},questions);
 if(lesson!==null)validateLessonState(lesson);
 if(review!==null)validateReviewRecord(review);
 return buildFamilyReport({diagnostic,lesson,review,questions,now});
}

// 只汇总现有记录；未采集的时长、成绩和掌握数量保持未知。
export function buildFamilyReport({diagnostic=null,lesson=null,review=null,questions,now=new Date()}){
 const started=diagnostic&&(diagnostic.started||diagnostic.index>0||Object.keys(diagnostic.responses||{}).length||Object.keys(diagnostic.drafts||{}).length);
 const diagnosisStatus=diagnostic?.finished?'已完成':started?'进行中':'未开始';
 const active=diagnostic?.finished?questionsForState(diagnostic,questions):[];
 const diagnosis=diagnostic?.finished?{
  recommendation:recommendation(active,diagnostic.responses),
  rows:report(active,diagnostic.responses),
  plan:weeklyPlan(active,diagnostic.responses)
 }:null;
 const lessonAttempts=lesson?carryLegacyAttempts(lesson):[];
 const lessonSummary={
  sentence:lessonAttempts.filter(a=>a.kind==='sentence').length,
  reading:lessonAttempts.filter(a=>a.kind==='reading').length,
  hasUnknownTime:lessonAttempts.some(a=>a.at===null),
  timeEntries:lesson?.timeEntries||[]
 };
 const feedbackStatus=paperFeedbackStatus(review);
 const feedback=feedbackStatus==='已登记'?review.feedback:null;
 const attempts=review?.attempts||[];
 const assessment=attempts.map(a=>({id:a.questionId,at:a.at,status:reviewAttemptStatus(a)}));
 const schedule=reviewSchedule(feedback,diagnostic,questions,attempts,now,lesson).map(item=>({point:item.point,status:item.status,dueAt:item.dueAt?.toISOString()||null}));
 return {generatedAt:now.toISOString(),diagnosisStatus,diagnosis,lesson:lessonSummary,feedbackStatus,feedback,assessment,schedule};
}
