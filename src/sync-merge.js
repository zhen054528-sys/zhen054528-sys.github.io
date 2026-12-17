import {BACKUP_VERSION,KEYS,validateBackup} from './backup.js';

// Compare JSON values without treating object property order as a change.
function canonical(value){
 if(Array.isArray(value))return `[${value.map(canonical).join(',')}]`;
 if(value!==null&&typeof value==='object')return `{${Object.keys(value).sort().map(k=>`${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`;
 return JSON.stringify(value);
}
const equal=(a,b)=>canonical(a)===canonical(b);
function check(snapshot,questions){
 validateBackup(snapshot,questions);
 if(snapshot.version!==BACKUP_VERSION)throw Error('同步前请先转换为当前备份格式。');
}

// A conflict is returned without any merge result, so callers cannot accidentally
// apply a partial merge. A missing common ancestor is never treated as empty.
export function mergeSyncSnapshots(base,local,remote,questions){
 if(!base)throw Error('缺少共同同步基准，不能自动合并。');
 for(const snapshot of [base,local,remote])check(snapshot,questions);
 const records={},conflicts=[];
 for(const key of KEYS){
  const b=base.records[key],l=local.records[key],r=remote.records[key];
  if(equal(l,r))records[key]=l;
  else if(equal(l,b))records[key]=r;
  else if(equal(r,b))records[key]=l;
  else conflicts.push(key);
 }
 if(conflicts.length)return {conflicts,backup:null};
 const backup={format:'english-growth-classroom',version:BACKUP_VERSION,records:structuredClone(records)};
 validateBackup(backup,questions);
 return {conflicts:[],backup};
}
