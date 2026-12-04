import {resultFor,distinctEvidence} from './engine.js';
export function evidenceFor(point,questions,responses){
 const related=point.questions.map(id=>questions.find(q=>q.id===id)).filter(Boolean);
 const answered=distinctEvidence(related.filter(q=>responses[q.id]&&!responses[q.id].skipped),responses);
 const skipped=related.filter(q=>responses[q.id]?.skipped).length;
 const correct=answered.filter(q=>resultFor(q,responses[q.id])==='正确').length;
 const wrong=answered.filter(q=>resultFor(q,responses[q.id])==='错误').length;
 const uncertain=answered.filter(q=>['g01','g-fill'].includes(q.id)?related.some(other=>['g01','g-fill'].includes(other.id)&&responses[other.id]&&!responses[other.id].skipped&&responses[other.id].confidence!=='确定会做'):responses[q.id].confidence!=='确定会做').length;
 const open=answered.filter(q=>resultFor(q,responses[q.id])==='待人工复核').length;
 const status=!answered.length?'未检测':open?'待人工复核':wrong?'需要关注':'证据不足，待复测';
 return {status,answered:answered.length,correct,wrong,uncertain,skipped};
}
export function checkKnowledgeGraph(points,questions){
 const ids=new Set(points.map(p=>p.id));const questionIds=new Set(questions.map(q=>q.id));const errors=[];
 if(ids.size!==points.length)errors.push('知识点 ID 重复');
 for(const p of points){for(const id of p.prerequisites)if(!ids.has(id))errors.push(`${p.id} 缺少前置 ${id}`);for(const id of p.questions)if(!questionIds.has(id))errors.push(`${p.id} 缺少题目 ${id}`);}
 const visit=(id,path)=>{if(path.includes(id)){errors.push(`前置依赖存在循环：${[...path,id].join(' → ')}`);return;}const p=points.find(x=>x.id===id);if(p)for(const pre of p.prerequisites)visit(pre,[...path,id]);};
 for(const p of points)visit(p.id,[]);return errors;
}
