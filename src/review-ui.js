import {validateLessonState} from './lesson-engine.js';
import {validateBackup} from './backup.js';
import {paperIds} from '../data/review.js';
import {questions} from '../data/questions.js';
import {REVIEW_KEY,reviewSchedule,reviewAttemptStatus,prepareReviewAttempts,validateReviewRecord} from './review-engine.js';
const $=x=>document.querySelector(x), days=['周一','周二','周三','周四','周五'];
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let record={feedbackRecorded:false,feedback:{reporter:'学生',days:Array(5).fill('未登记'),problemIds:[],notes:'',updatedAt:new Date().toISOString()},attempts:[]};
let diagnostic={responses:{},finished:false};let lesson=null;let locked=false;let reviewRaw=null;let diagnosticRaw=null;let lessonRaw=null;
try{const raw=localStorage.getItem(REVIEW_KEY);reviewRaw=raw;if(raw)record=validateReviewRecord(JSON.parse(raw));const d=localStorage.getItem('egc-diagnostic-v1');diagnosticRaw=d;if(d){diagnostic=JSON.parse(d);validateBackup({format:'english-growth-classroom',version:1,records:{'egc-diagnostic-v1':diagnostic,'egc-lesson1-v1':null}},questions);}const l=localStorage.getItem('egc-lesson1-v1');lessonRaw=l;if(l)lesson=validateLessonState(JSON.parse(l));}catch{locked=true;$('#feedback-status').textContent='无法读取或识别已有记录。为避免覆盖，请先备份并检查数据。';}
const formFeedback=record.feedbackDraft||record.feedback;
$('#reporter').value=formFeedback.reporter;
$('#days').innerHTML=days.map((day,i)=>`<label>${day} <select name="day${i}">${['未登记','已完成','部分完成','未完成'].map(v=>`<option ${formFeedback.days[i]===v?'selected':''}>${v}</option>`).join('')}</select></label>`).join('');
$('#ids').innerHTML=Object.keys(paperIds).map(id=>`<label class="option"><input type="checkbox" name="problem" value="${id}" ${formFeedback.problemIds.includes(id)?'checked':''}> ${id} · ${paperIds[id]}</label>`).join('');
$('#notes').value=formFeedback.notes;
const changedMessage='学习记录已在其他页面改变，本页输入尚未保存。请先记下，再刷新页面重试。';
function checkCurrent(){if(localStorage.getItem(REVIEW_KEY)!==reviewRaw||localStorage.getItem('egc-diagnostic-v1')!==diagnosticRaw||localStorage.getItem('egc-lesson1-v1')!==lessonRaw)throw new Error(changedMessage);}
function persist(next){checkCurrent();validateReviewRecord(next);const raw=JSON.stringify(next);localStorage.setItem(REVIEW_KEY,raw);reviewRaw=raw;record=next;}
function pendingMessages(schedule){return schedule.filter(x=>x.status!=='due').map(x=>x.status==='exhausted'?`${x.point}：现有独立题已做完，更多题目待补充。`:`${x.point}：${x.dueAt?'下次可复测时间 '+x.dueAt.toLocaleString('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}):'复测时间待确认'}。`).map(x=>`<p>${safe(x)}</p>`).join('');}
function playReviewAudio(q,rate){
 const status=document.getElementById(`audio-status-${q.id}`);
 if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){
  status.textContent='设备不支持语音播放；请选择跳过，听力仍待复测。';return;
 }
 try{
  speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(q.audio);utterance.lang='en-US';utterance.rate=rate;
  utterance.onerror=()=>{status.textContent='播放失败；请选择跳过，听力仍待复测。';};
  speechSynthesis.speak(utterance);
  status.textContent='如果没有听到英语语音，请选择跳过。';
 }catch{status.textContent='播放失败；请选择跳过，听力仍待复测。';}
}
function draw(){
 const schedule=reviewSchedule(record.feedback,diagnostic,questions,record.attempts,new Date(),lesson);
 const qs=schedule.filter(x=>x.status==='due').map(x=>x.question);
 const pending=pendingMessages(schedule);
 $('#review').innerHTML=qs.length?`<form id="quiz">${qs.map((q,i)=>`<fieldset><legend>${i+1}. ${safe(q.point)}：${safe(q.prompt)}</legend>${q.passage?`<p lang="en">${safe(q.passage)}</p>`:''}${q.audio?`<div class="audio"><button type="button" class="secondary" data-audio="${safe(q.id)}" data-rate="1">播放英语句子</button> <button type="button" class="secondary" data-audio="${safe(q.id)}" data-rate="0.7">慢速播放</button><p id="audio-status-${safe(q.id)}" class="muted" role="status">${record.drafts?.[q.id]?.heard?'已保留你之前的听到确认；需要时可再次播放。':'请先播放；无法听到声音时可跳过。'}</p><label class="option"><input type="checkbox" name="heard-${safe(q.id)}" ${record.drafts?.[q.id]?.heard?'checked':''}> 我听到了英语语音</label></div>`:''}${q.options.map((o,j)=>`<label class="option"><input type="radio" name="${safe(q.id)}" value="${j}" ${record.drafts?.[q.id]?.choice===String(j)?'checked':''}> ${safe(o)}</label>`).join('')}<label class="option"><input type="radio" name="${safe(q.id)}" value="skip" ${record.drafts?.[q.id]?.choice==='skip'?'checked':''}> 跳过这道题</label></fieldset>`).join('')}<button>提交已作答的复测</button></form>`:'<p>目前没有到期的新复测题。未登记的困难可先记录；已做过的题不会再次计为独立复测。</p>';
 if(pending)$('#review').insertAdjacentHTML('beforeend',pending);
 if(qs.length){
  document.querySelectorAll('#quiz button[data-audio]').forEach(button=>{
   button.onclick=()=>{const q=qs.find(item=>item.id===button.dataset.audio);if(q?.audio)playReviewAudio(q,Number(button.dataset.rate));};
  });
  $('#quiz').oninput=()=>{
   if(locked)return;
   const drafts={...(record.drafts||{})};
   for(const q of qs){const choice=document.querySelector(`input[name="${q.id}"]:checked`)?.value;const heard=q.audio?!!document.querySelector(`input[name="heard-${q.id}"]`)?.checked:false;if(choice!==undefined||heard)drafts[q.id]={choice,heard};else delete drafts[q.id];}
   try{persist({...record,drafts});$('#review-status').textContent='';}catch(error){$('#review-status').textContent=error.message===changedMessage?changedMessage:'草稿保存失败，请先记下选择，再检查本机存储。';}
  };
  $('#quiz').onsubmit=e=>{
   e.preventDefault();
   if(locked){$('#review-status').textContent='现有记录无法读取，复测结果未保存。';return;}
   const choices=qs.map(q=>document.querySelector(`input[name="${q.id}"]:checked`)?.value);
   const heard=qs.map(q=>q.audio?!!document.querySelector(`input[name="heard-${q.id}"]`)?.checked:false);
   let newAttempts;
   try{newAttempts=prepareReviewAttempts(qs,choices,heard,new Date().toISOString());}
   catch(error){$('#review-status').textContent=error.message;return;}
   if(!newAttempts.length){$('#review-status').textContent='本轮没有作答；未作答的题目仍待复测。';return;}
   try{
    const drafts={...(record.drafts||{})};for(const attempt of newAttempts)delete drafts[attempt.questionId];
    persist({...record,drafts,attempts:[...record.attempts,...newAttempts]});
    const submitted=new Map(newAttempts.map(a=>[a.questionId,a]));
    const skipped=choices.some(choice=>choice===undefined||choice==='skip');
    $('#review').innerHTML=qs.filter(q=>submitted.has(q.id)).map(q=>`<div class="panel"><strong>${safe(q.point)}：${safe(reviewAttemptStatus(submitted.get(q.id)))}</strong><p>${safe(q.explanation)}</p></div>`).join('')+'<p>本轮结果已保存；至少间隔七天并安排在周末再次检查，暂不判定掌握。</p>'+(skipped?'<p>未作答的题目没有记录为错误，仍待复测。</p><button type="button" class="secondary" id="review-retry">继续未完成的复测</button>':'');
    $('#review').insertAdjacentHTML('beforeend',pendingMessages(reviewSchedule(record.feedback,diagnostic,questions,record.attempts,new Date(),lesson)));
    if(skipped)$('#review-retry').onclick=()=>{$('#review-status').textContent='';draw();};
    $('#review-status').textContent='已作答的复测已保存。';history();
   }catch(error){$('#review-status').textContent=error.message===changedMessage?changedMessage:'保存失败，结果未确认写入。';}
  };
 }
 history();
}
function history(){$('#history').innerHTML=record.attempts.length?record.attempts.slice().reverse().map(a=>`<p>${safe(a.at.slice(0,10))} · ${safe(a.questionId)} · ${safe(reviewAttemptStatus(a))}</p>`).join(''):'<p>尚无独立复测记录。</p>';}
function readFeedback(){return {reporter:$('#reporter').value,days:days.map((_,i)=>document.querySelector(`select[name="day${i}"]`).value),problemIds:[...document.querySelectorAll('input[name="problem"]:checked')].map(x=>x.value),notes:$('#notes').value,updatedAt:new Date().toISOString()};}
const saveFeedbackDraft=()=>{if(locked)return;try{persist({...record,feedbackDraft:readFeedback()});$('#feedback-status').textContent='草稿已保存在本机，提交前不计入反馈。';}catch(error){$('#feedback-status').textContent=error.message===changedMessage?changedMessage:'草稿保存失败，请先记下内容，再检查本机存储。';}};
$('#feedback').oninput=saveFeedbackDraft;$('#feedback').onchange=saveFeedbackDraft;
$('#feedback').onsubmit=e=>{e.preventDefault();if(locked)return;const feedback=readFeedback();try{persist({...record,feedbackDraft:undefined,feedback,feedbackRecorded:true});$('#feedback-status').textContent='反馈已保存；自报完成不会直接改变掌握状态。';draw();}catch(error){$('#feedback-status').textContent=error.message===changedMessage?changedMessage:'保存失败，请保留纸质记录后重试。';}};
$('#clear').onclick=()=>{if(!window.confirm('将删除本浏览器的纸质反馈和复测记录。建议先下载备份，确定继续吗？'))return;try{checkCurrent();localStorage.removeItem(REVIEW_KEY);location.reload();}catch(error){$('#review-status').textContent=error.message===changedMessage?'学习记录已在其他页面改变，未删除。请刷新后重试。':'清除失败，请检查浏览器存储权限。';}};
draw();
