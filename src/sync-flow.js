import {BACKUP_VERSION,KEYS,makeBackup,restoreBackup,validateBackup} from './backup.js';
import {decryptSyncSnapshot,encryptSyncSnapshot} from './sync-crypto.js';
import {mergeSyncSnapshots} from './sync-merge.js';
import {uploadEncryptedSnapshot} from './sync-upload.js';
const isEmpty=b=>KEYS.every(k=>b.records[k]===null);
const canonical=x=>Array.isArray(x)?`[${x.map(canonical).join(',')}]`:x&&typeof x==='object'?`{${Object.keys(x).sort().map(k=>`${JSON.stringify(k)}:${canonical(x[k])}`).join(',')}}`:JSON.stringify(x);
const equal=(a,b)=>canonical(a.records)===canonical(b.records);
const rawSnapshot=s=>KEYS.map(k=>s.getItem(k));
const unchanged=(s,raw)=>KEYS.every((k,i)=>s.getItem(k)===raw[i]);
function checkHead(head){
 if(!head||typeof head!=='object'||Array.isArray(head))throw Error('同步服务返回的数据无效。');
 if(head.revision===null&&head.metadata===null)return null;
 const m=head.metadata;
 if(!m||m.format!=='egc-encrypted-sync'||m.version!==2||typeof m.id!=='string'||!/^[A-Za-z0-9_-]{22}$/.test(m.id)||m.id!==head.revision||!Number.isInteger(m.size)||m.size<1||m.size>16*1024*1024)throw Error('同步服务返回的数据无效。');
 return m;
}
async function readRemote(transport,metadata,secret,questions){
 const chunks=[];for(let i=0;i<Math.ceil(metadata.size/(256*1024));i++)chunks.push(await transport.getChunk(metadata.id,i));
 return decryptSyncSnapshot({...metadata,chunks},secret,questions);
}
// Caller must serialize calls across tabs (e.g. via Web Locks); no state or
// learning record is written until the remote result has been authenticated.
export async function syncOnce({storage,stateStore,transport,secret,questions,withRecordLock=fn=>fn()}){
 const {raw,local,state}=await withRecordLock(async()=>({raw:rawSnapshot(storage),local:makeBackup(storage,questions),state:await stateStore.load()}));
 if(state!==null){
  if(!state||typeof state.revision!=='string'||!/^[A-Za-z0-9_-]{22}$/.test(state.revision)||!state.base||state.base.version!==BACKUP_VERSION)throw Error('同步基准无效，请先备份并检查。');
  validateBackup(state.base,questions);
  // A removed local record may mean the browser was cleared; never propagate it
  // as an intentional remote deletion without a separate recovery workflow.
  if(KEYS.some(k=>state.base.records[k]!==null&&local.records[k]===null))return {status:'local_missing'};
 }
 const metadata=checkHead(await transport.getHead());
 const remote=metadata?await readRemote(transport,metadata,secret,questions):null;
 let merged;
 if(!state){
  if(!remote)merged=local;
  else if(isEmpty(local))merged=remote;
  else if(equal(local,remote))merged=local;
  else return {status:'initial_conflict'};
 }else{
  if(!remote)return {status:'remote_missing'};
  const result=mergeSyncSnapshots(state.base,local,remote,questions);
  if(result.conflicts.length)return {status:'conflict',records:result.conflicts};
  merged=result.backup;
 }
 let revision=metadata?.id??null;
 if(!remote||!equal(merged,remote)){
  const envelope=await encryptSyncSnapshot(merged,secret,questions);
  const result=await uploadEncryptedSnapshot(transport,envelope,revision);
  if(result.status!=='committed')return {status:result.status};
  if(result.revision!==envelope.id)throw Error('同步服务返回的版本无效。');
  revision=result.revision;
 }
 // Never advance the common base if local work changed while we were online.
 // Otherwise a later run could mistake not-yet-downloaded remote changes for
 // deliberate local deletions. Restore synchronously before saving the base.
 return withRecordLock(async()=>{
  if(!unchanged(storage,raw))return {status:'local_changed'};
  const localUpdated=!equal(local,merged);
  if(localUpdated){
   if(typeof stateStore.saveRecovery!=='function')throw Error('同步保护副本不可用，未修改本机记录。');
   await stateStore.saveRecovery({at:new Date().toISOString(),backup:local});
   if(!unchanged(storage,raw))return {status:'local_changed'};
   restoreBackup(storage,merged,questions);
  }
  await stateStore.save({revision,base:merged});
  return {status:'synced',revision,localUpdated};
 });
}
