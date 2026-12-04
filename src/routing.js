export const BASE_IDS=['v01','v02','v03','g01','g02','g03','s01','s02','r01','r02','l01','w01'];
export const EXTENDED_IDS=['v-spell','g-fill','r-multi','s-translate'];
export const EXTENDED_IDS_V4=['v-spell','g-fill-v2','r-multi','s-translate'];
export const EXTENDED_IDS_V5=[...EXTENDED_IDS_V4,'r-judge'];
const extendedFor=version=>version===5?EXTENDED_IDS_V5:version===4?EXTENDED_IDS_V4:version===3?EXTENDED_IDS:[];
export const BRANCHES=[
 {skill:'词汇',base:['v01','v02','v03'],support:'v-support',bridge:'v-bridge'},
 {skill:'语法',base:['g01','g02','g03'],support:'g-support',bridge:'g-bridge'},
 {skill:'句子理解',base:['s01','s02'],support:'s-support',bridge:'s-bridge'},
 {skill:'阅读',base:['r01','r02'],support:'r-support',bridge:'r-bridge'}
];
export function chooseRoute(questions,responses,version=2){
 const byId=new Map(questions.map(q=>[q.id,q]));
 const chosen=BRANCHES.map(group=>{const reliable=group.base.filter(id=>{const r=responses[id],q=byId.get(id);return q&&r&&!r.skipped&&r.confidence==='确定会做'&&Number(r.value)===q.answer;}).length;return reliable>=2?group.bridge:group.support;});
 return [...BASE_IDS,...chosen,...extendedFor(version)];
}
function validateProgress(state,ids){
 if(Object.keys(state.responses).some(id=>!ids.includes(id))||Object.keys(state.drafts||{}).some(id=>!ids.includes(id)))throw Error('摸底记录包含题序以外的题目。');
 const required=state.finished?ids:ids.slice(0,state.index);
 if(required.some(id=>!Object.hasOwn(state.responses,id))||(state.finished&&state.index!==ids.length-1))throw Error('摸底作答与进度不一致。');
}
export function validateRoute(state,questions){
 if(!state||!Number.isInteger(state.index)||state.index<0||!state.responses||typeof state.responses!=='object'||Array.isArray(state.responses))throw Error('摸底进度格式无效。');
 if(state.routeVersion===undefined){if(state.route!==undefined||state.index>=BASE_IDS.length)throw Error('旧版摸底记录的题序无效。');validateProgress(state,BASE_IDS);return;}
 if(![2,3,4,5].includes(state.routeVersion))throw Error('摸底题序版本不兼容。');
 if(state.route===undefined){if(state.index>=BASE_IDS.length||state.finished)throw Error('分层题序尚未建立。');validateProgress(state,BASE_IDS);return;}
 if(!Array.isArray(state.route)||state.route.length!==BASE_IDS.length+BRANCHES.length+extendedFor(state.routeVersion).length||state.route.some((id,i)=>i<BASE_IDS.length?id!==BASE_IDS[i]:i<BASE_IDS.length+BRANCHES.length?![BRANCHES[i-BASE_IDS.length].support,BRANCHES[i-BASE_IDS.length].bridge].includes(id):id!==extendedFor(state.routeVersion)[i-BASE_IDS.length-BRANCHES.length])||new Set(state.route).size!==state.route.length||state.index>=state.route.length||state.route.some(id=>!questions.some(q=>q.id===id)))throw Error('摸底题序无效。');
 if(state.index<BASE_IDS.length||(state.finished&&(state.index!==state.route.length-1||state.route.some(id=>!Object.hasOwn(state.responses,id)))))throw Error('摸底进度与题序不一致。');
 if(BASE_IDS.some(id=>!Object.hasOwn(state.responses,id)))throw Error('基础题作答不完整。');
 validateProgress(state,state.route);
 // 分层确定后不可回退修改基础题；因此可校验分支与当时基础作答一致。
 if(JSON.stringify(state.route)!==JSON.stringify(chooseRoute(questions,state.responses,state.routeVersion)))throw Error('摸底分层与基础作答不一致。');
}
export function questionsForState(state,questions){const ids=state.route||BASE_IDS;return ids.map(id=>questions.find(q=>q.id===id));}
