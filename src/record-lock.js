// All enabled-sync writers and the sync restore share this lock. Without the
// opt-in marker, preserve the existing synchronous offline learning behavior.
export function guardRecordEvent(handler,{storage=localStorage,locks=navigator.locks,onError=()=>window.alert('学习记录暂时无法保存，请保留页面内容并检查同步状态。')}={}){
 let pendingAction=null;
 return function(event){
  let enabled;
  try{enabled=storage.getItem('egc-sync-enabled')==='1';}catch{onError();return;}
  if(!enabled)return handler.call(this,event);
  if(event?.type==='submit')event.preventDefault();
  if(!locks||typeof locks.request!=='function'){onError();return;}
  // A repeated click while a write is queued must not advance the same
  // question twice. Input events remain queued so the latest text is saved.
  const action=event?.type==='click'||event?.type==='submit';
  if(action&&pendingAction)return pendingAction;
  const task=locks.request('egc-learning-records',()=>handler.call(this,event)).catch(onError);
  if(action){pendingAction=task;task.finally(()=>{if(pendingAction===task)pendingAction=null;});}
  return task;
 };
}
