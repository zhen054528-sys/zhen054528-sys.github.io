// Dedicated store; learning records and their existing backup format stay intact.
export function createSyncStore(idb=indexedDB){
 const open=new Promise((resolve,reject)=>{
  const request=idb.open('egc-sync-v1',1);
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('sync'))request.result.createObjectStore('sync');};
  request.onerror=()=>reject(Error('同步设置无法打开。'));
  request.onblocked=()=>reject(Error('请关闭其他课堂页面后重试。'));
  request.onsuccess=()=>resolve(request.result);
 });
 async function transaction(mode,operation){
  const db=await open;
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('sync',mode);let value;
   tx.oncomplete=()=>resolve(value);
   tx.onabort=tx.onerror=()=>reject(Error('同步设置未能保存。'));
   try{const request=operation(tx.objectStore('sync'));request.onsuccess=()=>{value=request.result;};}catch(error){tx.abort();reject(error);}
  });
 }
 return {
  load:async()=>await transaction('readonly',store=>store.get('base'))??null,
  save:value=>transaction('readwrite',store=>store.put(value,'base')),
  saveRecovery:value=>transaction('readwrite',store=>store.put(value,'recovery')),
  loadRecovery:async()=>await transaction('readonly',store=>store.get('recovery'))??null,
  loadConfig:async()=>await transaction('readonly',store=>store.get('config'))??null,
  saveConfig:value=>transaction('readwrite',store=>store.put(value,'config')),
  disconnect:()=>transaction('readwrite',store=>{store.delete('config');return store.delete('base');})
 };
}
