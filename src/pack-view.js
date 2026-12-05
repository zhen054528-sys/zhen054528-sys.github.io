import {PACK_KEY,validatePacks} from './pack-engine.js';
import {applyFocusReplacement} from './pack-replacement.js';

const id=new URL(location.href).searchParams.get('pack');
if(id){
 try{
  const packs=validatePacks(JSON.parse(localStorage.getItem(PACK_KEY)||'[]'));
  const p=packs.find(x=>x.id===id);
  if(!p)throw Error('未找到对应手册版本。');
  if(location.pathname!==`/week1-v${p.templateVersion}.html`)throw Error('手册模板与记录版本不一致。');
  if(p.templateVersion===1){
   const warning=document.createElement('p');warning.className='note';
   warning.textContent='历史 V1 手册提示：W1-M3 原题漏写英文句子。请用 I like music. 圈出表示“音乐”的词；答案是 music。原始手册内容仍予保留。';
   document.querySelector('h1').after(warning);
  }
  const section=document.createElement('section');
  const title=document.createElement('h2');title.textContent=`本周重点：${p.topic}`;
  const basis=document.createElement('p');basis.textContent=p.basis;
  const instruction=document.createElement('p');
  instruction.textContent=p.templateVersion>=4
   ?`重点题已放在对应日期，替代 ${p.supplement.replace}。${p.supplement.lesson}`
   :`以下题目替代 ${p.supplement.replace}，不增加当天预计时长。历史版本保留了原题，请跳过下面的 ${p.supplement.replace}。${p.supplement.lesson}`;
  section.append(title,basis,instruction);
  if(p.templateVersion>=4){
   applyFocusReplacement(document,p.supplement);
  }else{
   const question=document.createElement('p');question.textContent=`${p.supplement.id}．${p.supplement.prompt}`;
   const line=document.createElement('div');line.className='line';section.append(question,line);
  }
  document.querySelector('section').before(section);
  const answer=document.createElement('p');answer.textContent=`${p.supplement.id}：${p.supplement.answer} ${p.supplement.explanation}`;
  document.querySelector('.answer').append(answer);
  if(p.templateVersion>=3){
   for(let i=0;i<p.wordPlan.length;i++){
    const day=p.wordPlan[i],slot=document.querySelector(`#word-plan-${i}`);
    if(!slot)throw Error('词汇计划位置缺失。');
    const line=document.createElement('p');
    line.textContent=`${day.date}：${p.templateVersion>=9&&i===6?'周日复习（不安排新词）':(p.templateVersion>=8?'本日词汇 ':'计划新词 ')+(day.newWords.join('、')||'无')}；优先复习 ${day.reviewCore.join('、')||'无'}。${day.reviewExtra.length?'时间允许再复习：'+day.reviewExtra.join('、')+'。':''} 如复习词还没学过，先查词卡，不需补做所有遗漏。`;
    slot.append(line);
   }
   const load=document.querySelector('#pack-load-status');if(load)load.remove();
   document.querySelector('button')?.removeAttribute('disabled');
  }
  const mark=document.createElement('p');mark.textContent=`手册版本：${p.id} · 生成日期：${p.createdAt.slice(0,10)} · 内容模板 V${p.templateVersion}`;
  document.querySelector('h1').after(mark);
 }catch(e){
  const error=document.createElement('p');error.textContent=`无法载入手册版本：${e.message}。请返回手册列表，避免打印错误版本。`;
  error.setAttribute('role','alert');document.body.prepend(error);document.querySelector('button')?.setAttribute('disabled','');
 }
}
if(!id&&/^\/week1-v[3456789]\.html$/.test(location.pathname))document.querySelector('button')?.setAttribute('disabled','');
