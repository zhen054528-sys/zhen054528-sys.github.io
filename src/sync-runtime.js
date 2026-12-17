import {questions} from '../data/questions.js';
import {createSyncStore} from './sync-store.js';
import {createSyncTransport} from './sync-transport.js';
import {decodePairing,encodePairing} from './sync-pairing.js';
import {syncOnce} from './sync-flow.js';
const messages={synced:'学习记录已同步。',conflict:'两部手机都修改了同一类记录，已暂停同步；请先备份两端记录。',initial_conflict:'两部手机已有不同记录，已暂停同步；请先备份两端记录。',local_changed:'本机记录刚刚变化，将稍后重试。',local_missing:'本机记录缺失，同步已暂停；请先检查备份。',remote_missing:'云端记录缺失，同步已暂停；本机记录未改动。',unknown:'同步结果暂不确定，将在下次连接时核对。',busy:'另一页面正在同步。',offline:'当前离线，学习记录保存在本机。',disabled:'尚未开启同步。',unsupported:'此浏览器暂不支持安全同步，请先使用本机备份。',not_ready:'同步功能仍在验证，暂未启用；本机学习记录不受影响。'};
export const syncMessage=result=>result?.status==='synced'&&result.localUpdated?'已收到另一设备的记录；请先记下本页尚未保存的输入，再刷新查看。':messages[result?.status]||'暂时无法同步，学习记录仍保存在本机。';
// A device remains disconnected until its owner explicitly pairs it.
export const SYNC_READY=true;
export async function runSync(options={}){
 if(!SYNC_READY)return {status:'not_ready'};
 const {store=createSyncStore(),storage=localStorage,locks=navigator.locks,online=navigator.onLine}=options;
 const initial=await store.loadConfig();if(!initial)return {status:'disabled'};
 if(!online)return {status:'offline'};
 if(!locks||typeof locks.request!=='function')return {status:'unsupported'};
 return locks.request('egc-family-sync',{ifAvailable:true},async lock=>{
  if(!lock)return {status:'busy'};
  const config=await store.loadConfig();if(!config)return {status:'disabled'};
  // Re-validate persisted credentials before using any endpoint.
  const verified=decodePairing(encodePairing(config));
  const transport=createSyncTransport(verified);
  return syncOnce({storage,stateStore:store,transport,secret:verified.secret,questions,withRecordLock:fn=>locks.request('egc-learning-records',fn)});
 });
}
export function startAutoSync({onStatus=()=>{}}={}){
 let running=false,stopped=false;
 async function run(){
  if(stopped||running||document.visibilityState!=='visible')return;
  running=true;try{onStatus(await runSync());}catch{onStatus({status:'error'});}finally{running=false;}
 }
 const onVisibility=()=>{if(document.visibilityState==='visible')run();};
 window.addEventListener('online',run);document.addEventListener('visibilitychange',onVisibility);
 const timer=setInterval(run,60000);run();
 return ()=>{stopped=true;clearInterval(timer);window.removeEventListener('online',run);document.removeEventListener('visibilitychange',onVisibility);};
}
