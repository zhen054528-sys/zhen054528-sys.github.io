import {guardRecordEvent} from './record-lock.js';
import {validateLessonState,gradeReading,carryLegacyAttempts} from './lesson-engine.js';
import {playSpeech} from './audio.js';
import {questions} from '/data/questions.js';
import {validateBackup} from './backup.js';
import {questionsForState} from './routing.js';
import {lessonFocus} from './engine.js';
const $=selector=>document.querySelector(selector);
const onRecord=(element,type,handler)=>element.addEventListener(type,guardRecordEvent(handler));
try {
 const raw=localStorage.getItem('egc-diagnostic-v1');
 if(raw){const diagnostic=JSON.parse(raw);validateBackup({format:'english-growth-classroom',version:1,records:{'egc-diagnostic-v1':diagnostic,'egc-lesson1-v1':null}},questions);
  if(diagnostic.finished){const focus=lessonFocus(questionsForState(diagnostic,questions),diagnostic.responses);if(focus){const panel=document.createElement('section');panel.className='panel';const title=document.createElement('h2');title.textContent='根据摸底，建议先关注'+focus.skill;const note=document.createElement('p');note.textContent='这只是根据本次客观作答给出的学习顺序，不能判定掌握程度；其他内容也可以继续学习。';const link=document.createElement('a');link.href='#'+focus.anchor;link.textContent=focus.label;panel.append(title,note,link);$('#study-path').parentElement.before(panel);}}}
}catch{/* 记录不可用时仍保留通用学习路线，不改写原记录。 */}
const key='egc-lesson1-v1';let state={};let locked=false;let savedRaw=null;let saveFailure='';
try {savedRaw=localStorage.getItem(key);state=validateLessonState(JSON.parse(savedRaw||'{}'));} catch {state={};locked=true;$('#feedback').textContent='原有课堂记录无法读取，已停止写入以避免覆盖。';$('#reading-feedback').textContent='原有课堂记录无法读取，已停止写入。';}
for(const name of ['q1','q2','word','reading']){if(state[name]!==undefined){const input=document.querySelector(`input[name="${name}"][value="${state[name]}"]`);if(input)input.checked=true;}}
$('#sentence').value=typeof state.sentence==='string'?state.sentence:'';
function save(changes={}){if(locked)return false;const next={...state,practiceAttempts:carryLegacyAttempts(state),...changes,q1:document.querySelector('input[name="q1"]:checked')?.value,q2:document.querySelector('input[name="q2"]:checked')?.value,sentence:$('#sentence').value,word:document.querySelector('input[name="word"]:checked')?.value,reading:document.querySelector('input[name="reading"]:checked')?.value};try{if(localStorage.getItem(key)!==savedRaw){saveFailure='课堂记录已在其他页面改变。本页新输入尚未保存，请先记下，再刷新页面重试。';$('#feedback').textContent=saveFailure;$('#reading-feedback').textContent=saveFailure;return false;}validateLessonState(next);const raw=JSON.stringify(next);localStorage.setItem(key,raw);savedRaw=raw;state=next;saveFailure='';return true;}catch{saveFailure='本机保存失败，刷新后可能丢失。';$('#feedback').textContent=saveFailure;$('#reading-feedback').textContent=saveFailure;return false;}}
function show(){if(!state.submitted)return;$('#answers').hidden=false;$('#feedback').textContent=`客观题：第 1 题${state.q1==='like'?'正确':'需要再看'}；第 2 题${state.q2==='a'?'正确':'需要再看'}。造句请自行或请家长复核。`;}
function showReading(){if(!state.readingSubmitted)return;const result=gradeReading(state);$('#reading-answers').hidden=false;$('#reading-feedback').textContent=`词汇题${result.word?'正确':'需要再看'}；阅读题${result.reading?'正确':'需要再看'}。`;}
onRecord($('#practice'),'input',()=>{if(locked)return;$('#answers').hidden=true;$('#feedback').textContent='';save({submitted:false});});
onRecord($('#practice'),'submit',e=>{e.preventDefault();if(locked||!save())return;if(!state.q1||!state.q2){$('#feedback').textContent='请先完成两道选择题，再检查。';return;}const attempt={kind:'sentence',version:1,at:new Date().toISOString(),q1:state.q1,q2:state.q2};if(save({submitted:true,practiceAttempts:[...carryLegacyAttempts(state),attempt]}))show();});
onRecord($('#reading-practice'),'input',()=>{if(locked)return;$('#reading-answers').hidden=true;$('#reading-feedback').textContent='';save({readingSubmitted:false});});
onRecord($('#reading-practice'),'submit',e=>{e.preventDefault();if(locked||!save())return;if(!state.word||!state.reading){$('#reading-feedback').textContent='请先完成两道选择题，再检查。';return;}const attempt={kind:'reading',version:1,at:new Date().toISOString(),word:state.word,reading:state.reading};if(save({readingSubmitted:true,practiceAttempts:[...carryLegacyAttempts(state),attempt]}))showReading();});
function speak(text,rate,status){playSpeech(text,rate,status,'播放失败，可先阅读，周末再补听。');}
$('#play').onclick=()=>speak('I like music. I like books.',1,$('#audio-status'));$('#slow').onclick=()=>speak('I like music. I like books.',.7,$('#audio-status'));$('#words-play').onclick=()=>speak('book. school.',1,$('#words-status'));$('#words-slow').onclick=()=>speak('book. school.',.7,$('#words-status'));show();showReading();
const extraWords='friend. happy. like. read books. music. water. family. mother. teacher. student. home. good. help. day.';
$('#extra-words-play').onclick=()=>speak(extraWords,1,$('#extra-words-status'));$('#extra-words-slow').onclick=()=>speak(extraWords,.7,$('#extra-words-status'));

function showTimes(){const entries=state.timeEntries||[];const target=$('#time-history');target.textContent=entries.length?`最近一次：${entries.at(-1).reporter}登记 ${entries.at(-1).minutes} 分钟；共 ${entries.length} 条自报记录。`:'尚未登记用时。';$('#time-remove').hidden=!entries.length;}
onRecord($('#time-form'),'submit',e=>{e.preventDefault();if(locked){$('#time-status').textContent='原有记录无法读取，未保存用时。';return;}const input=$('#time-minutes'),minutes=Number(input.value);if(!input.value||!Number.isInteger(minutes)||minutes<1||minutes>1440){$('#time-status').textContent='请填写 1 到 1440 的整数分钟。';return;}const entry={reporter:$('#time-reporter').value,minutes,at:new Date().toISOString()};if(save({timeEntries:[...(state.timeEntries||[]),entry]})){input.value='';$('#time-status').textContent=minutes>30?'用时已登记。超过 30 分钟时请先休息，下次可分段学习。':'用时已登记；这是自报记录，不代表掌握。';showTimes();}else $('#time-status').textContent=saveFailure||'用时未能保存，请检查本机存储。';});showTimes();

onRecord($('#time-remove'),'click',()=>{if(locked)return;const entries=state.timeEntries||[];if(!entries.length)return;const last=entries.at(-1);if(!window.confirm(`删除最近一条自报用时：${last.reporter}登记 ${last.minutes} 分钟？其他记录不受影响。`))return;try{const stored=validateLessonState(JSON.parse(localStorage.getItem(key)||'{}'));if(JSON.stringify(stored)!==JSON.stringify(state)){ $('#time-status').textContent='课堂记录已在其他页面改变，请刷新后重试。';return;}}catch{$('#time-status').textContent='无法核对现有记录，未删除。';return;}if(save({timeEntries:entries.slice(0,-1)})){$('#time-status').textContent='最近一条用时已删除，其他记录已保留。';showTimes();}else $('#time-status').textContent='未能删除用时，请检查本机存储。';});

const reviewAudioGroups=['father. sister. brother. parent. child. people. name. class. classroom. desk. chair.', 'pen. pencil. bag. study. learn. write. speak. listen. look. see. go.', 'come. make. play. eat. drink. walk. run. work. love. time. morning.', 'evening. week. today. tomorrow. house. room. door. window. food. fruit. apple.'];
reviewAudioGroups.push('color. red. blue. green. white. black. big. small. long. short. old. young.');
for(let i=0;i<reviewAudioGroups.length;i++)$(`#review-audio-${i+1}`).onclick=()=>speak(reviewAudioGroups[i],1,$('#review-audio-status'));
