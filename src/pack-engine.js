import {makeReviewPlan,makeSevenDayPlan,nextMonday,validateWordPlan} from './word-plan.js';
import {primaryWeakness} from './engine.js';
export const PACK_KEY='egc-paper-packs-v1';
// 固定内容版本。生成后所有显示文本被复制进快照；修改课程时须增加版本并保留旧模板。
const focus={
 词汇:{id:'W1-P-V01',replace:'W1-M2',lesson:'看英文回想中文，再遮住英文回想拼写；记住一个词时，把它放进例句。',prompt:'“read” 的中文意思是什么？',answer:'读。',explanation:'read 表示“读”，例如 read a book 是读一本书。'},
 语法:{id:'W1-P-G01',replace:'W1-T2',lesson:'先找主语，再找动词。主语为 I 时，本课的“喜欢”使用 like。',prompt:'选择：I (like / likes) water.',answer:'like。',explanation:'主语是 I，使用 like；I likes water. 在这里不正确。'},
 句子理解:{id:'W1-P-S01',replace:'W1-T3',lesson:'把 I like water. 分成 I（我）、like（喜欢）、water（水）。先找谁，再找动作和对象。',prompt:'翻译：I like water.',answer:'我喜欢水。',explanation:'I 是我，like 是喜欢，water 是水。'},
 阅读:{id:'W1-P-R01',replace:'W1-H2',lesson:'先读问题，再回原文圈出相关句子。名字、地点等信息通常可以直接找到。',prompt:'原文：Ben has a friend. His friend is Lily. 问：Ben 的朋友叫什么？',answer:'Lily。',explanation:'His friend is Lily. 直接说明他的朋友是 Lily。'},
 听力:{id:'W1-P-L01',replace:'W1-M2',lesson:'周末听力留待有声音的环境。工作日先用纸面词卡认识词义。',prompt:'“water” 的中文意思是什么？',answer:'水。',explanation:'water 表示水；drink water 是喝水。'},
 基础:{id:'W1-P-B01',replace:'W1-T2',lesson:'先找主语，再找动词。I like music. 可以拆成“我 / 喜欢 / 音乐”。',prompt:'补全：I ___ music.（填 like 或 likes）',answer:'like。',explanation:'主语是 I，这里用 like。单次答对仍需之后复测。'}
};
const validFields=['id','replace','lesson','prompt','answer','explanation'];
const v4ReplacementSlots=new Set(['W1-M2','W1-T2','W1-T3','W1-H2']);
export function buildPack(questions,state,createdAt=new Date().toISOString(),id=globalThis.crypto?.randomUUID?.(),options={}){
 if(!state?.finished)throw Error('请先完成摸底，再生成手册。');
 if(!id)throw Error('无法生成唯一手册编号。');
 const row=primaryWeakness(questions,state.responses);
 const topic=row?.skill||'基础';const item=focus[topic]||focus.基础;
 const startMonday=options.startMonday??nextMonday(new Date(createdAt));const newPerDay=options.newPerDay??10;const days=options.days??5;if(![5,7].includes(days))throw Error('请选择五天或七天手册。');const wordPlan=days===7?makeSevenDayPlan(startMonday,newPerDay):makeReviewPlan(startMonday,newPerDay);
 return {id,templateVersion:days===7?9:8,createdAt,topic,startMonday,newPerDay,wordPlan,basis:row?`${row.skill}有 ${row.wrong} 道答错，优先关注；单次测试证据有限。`:'当前没有可确认的客观题错误，先从基础开始；未测或跳过的内容仍待检测。',supplement:{...item}};
}
export function validatePacks(value){
 if(!Array.isArray(value)||value.length>50)throw Error('手册记录格式无效或超过 50 份。');const seen=new Set();
 for(const p of value){if(!p||typeof p!=='object'||typeof p.id!=='string'||!/^[a-zA-Z0-9-]{1,80}$/.test(p.id)||seen.has(p.id)||![1,2,3,4,5,6,7,8,9].includes(p.templateVersion)||typeof p.createdAt!=='string'||Number.isNaN(Date.parse(p.createdAt))||typeof p.topic!=='string'||p.topic.length>30||typeof p.basis!=='string'||p.basis.length>300||!p.supplement||typeof p.supplement!=='object')throw Error('手册快照格式无效。');seen.add(p.id);for(const k of validFields)if(typeof p.supplement[k]!=='string'||!p.supplement[k].trim()||p.supplement[k].length>1000)throw Error('手册快照内容无效。');if(!/^W1-P-[A-Z]01$/.test(p.supplement.id)||!/^W1-[MTHWF][1-5]$/.test(p.supplement.replace)||(p.templateVersion>=4&&!v4ReplacementSlots.has(p.supplement.replace)))throw Error('手册题号无效。');if(p.templateVersion>=3)validateWordPlan(p);}
 return value;
}
