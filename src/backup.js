import {validAnswer} from './answers.js';
import {validateLessonState} from './lesson-engine.js';
import {validateRoute} from './routing.js';
import {PACK_KEY,validatePacks} from './pack-engine.js';
import {REVIEW_KEY,validateReviewRecord} from './review-engine.js';
export const BACKUP_VERSION=3;
export const KEYS=['egc-diagnostic-v1','egc-lesson1-v1',REVIEW_KEY,PACK_KEY];
const keysForVersion=version=>version===1?KEYS.slice(0,2):version===2?KEYS.slice(0,3):KEYS;
const confidence=new Set(['确定会做','不确定','完全不会']);
const isObject=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export function validateBackup(b,questions){
 if(!isObject(b)||b.format!=='english-growth-classroom'||![1,2,BACKUP_VERSION].includes(b.version)||!isObject(b.records))throw Error('备份格式或版本不兼容。');
 const keys=keysForVersion(b.version);
 if(Object.keys(b.records).length!==keys.length||keys.some(k=>!Object.hasOwn(b.records,k))||Object.keys(b.records).some(k=>!keys.includes(k)))throw Error('备份包含不支持的数据。');
 const d=b.records[KEYS[0]];
 if(d!==null&&d!==undefined){
  if(!isObject(d)||!Number.isInteger(d.index)||d.index<0||d.index>=questions.length||typeof d.started!=='boolean'||typeof d.finished!=='boolean'||!isObject(d.responses)||(d.drafts!==undefined&&!isObject(d.drafts)))throw Error('诊断记录结构无效。');
  validateRoute(d,questions);
  for(const [id,r] of Object.entries(d.responses)){
   const q=questions.find(item=>item.id===id);
   if(!q||!isObject(r)||typeof r.skipped!=='boolean')throw Error('诊断答题记录无效。');
   if(r.heard!==undefined&&typeof r.heard!=='boolean')throw Error('听力确认记录无效。');
   if(!r.skipped){if(!confidence.has(r.confidence))throw Error('答题信心标记无效。');if(!validAnswer(q,r.value))throw Error('答题内容无效。');}
  }
  for(const [id,r] of Object.entries(d.drafts||{})){
   const q=questions.find(item=>item.id===id);
   if(!q||!isObject(r)||(r.value!==undefined&&!validAnswer(q,r.value,{draft:true}))||(r.confidence!==undefined&&!confidence.has(r.confidence))||(r.heard!==undefined&&typeof r.heard!=='boolean'))throw Error('未完成题目记录无效。');
  }
 }
 const l=b.records[KEYS[1]];
 if(l!==null&&l!==undefined)validateLessonState(l);
 if(b.version>=2&&b.records[REVIEW_KEY]!==null)validateReviewRecord(b.records[REVIEW_KEY]);
 if(b.version>=3&&b.records[PACK_KEY]!==null)validatePacks(b.records[PACK_KEY]);
 return b;
}
export function makeBackup(storage,questions){const records={};for(const key of KEYS){const raw=storage.getItem(key);records[key]=raw===null?null:JSON.parse(raw);}return validateBackup({format:'english-growth-classroom',version:BACKUP_VERSION,exportedAt:new Date().toISOString(),records},questions);}
export function restoreBackup(storage,backup,questions){validateBackup(backup,questions);const keys=keysForVersion(backup.version);const before=Object.fromEntries(keys.map(k=>[k,storage.getItem(k)]));try{for(const k of keys){const value=backup.records[k];if(value===null||value===undefined)storage.removeItem(k);else storage.setItem(k,JSON.stringify(value));}for(const k of keys){const expected=backup.records[k];const actual=storage.getItem(k);if((expected==null&&actual!==null)||(expected!=null&&actual!==JSON.stringify(expected)))throw Error('恢复后校验失败。');}}catch(e){let rollbackFailed=false;for(const k of keys){try{if(before[k]===null)storage.removeItem(k);else storage.setItem(k,before[k]);}catch{rollbackFailed=true;}}throw Error(rollbackFailed?'恢复失败，自动回退也失败；请使用导入前备份。':`恢复失败，已尝试恢复原记录：${e.message}`);}}
