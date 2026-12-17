import {newPairing,encodePairing,decodePairing,tokenHash} from './sync-pairing.js';
import {createSyncStore} from './sync-store.js';
import {createSyncTransport} from './sync-transport.js';
import {runSync,syncMessage,SYNC_READY} from './sync-runtime.js';
const $=s=>document.querySelector(s),store=createSyncStore();
$('#generate').onclick=async()=>{try{const config=newPairing($('#endpoint').value.trim());$('#generated-code').value=encodePairing(config);$('#server-hash').value=await tokenHash(config);$('#generate-status').textContent='配对码已生成，请私下保存；服务端配置完成后才能连接。';}catch{$('#generate-status').textContent='请输入有效的 HTTPS 同步服务地址。';}};
$('#connect').onclick=async()=>{
 const button=$('#connect');button.disabled=true;
 try{
  if(!SYNC_READY){$('#connect-status').textContent=syncMessage({status:'not_ready'});return;}
  if(!$('#backup-confirmed').checked){$('#connect-status').textContent='请先备份本机记录并关闭其他课堂页面，再勾选确认。';return;}
  const config=decodePairing($('#pair-code').value.trim());
  if(!navigator.locks){$('#connect-status').textContent='此浏览器暂不支持安全同步，请先使用本机备份。';return;}
  const outcome=await navigator.locks.request('egc-family-sync',async()=>{
   const existing=await store.loadConfig();
   if(existing&&encodePairing(existing)!==encodePairing(config))return 'different';
   await createSyncTransport(config).getHead();await store.saveConfig(config);localStorage.setItem('egc-sync-enabled','1');return 'connected';
  });
  if(outcome==='different'){$('#connect-status').textContent='此设备已连接其他家庭，请先备份记录并处理原有连接。';return;}
  $('#pair-code').value='';$('#connect-status').textContent='连接成功，开始检查同步。';
  $('#sync-status').textContent=syncMessage(await runSync({store}));
 }catch{$('#connect-status').textContent='连接或同步未完成，请检查配对码、网络和本机备份。';}
 finally{button.disabled=false;}
};
$('#sync-now').onclick=async()=>{const button=$('#sync-now');button.disabled=true;try{$('#sync-status').textContent=syncMessage(await runSync({store}));}catch{$('#sync-status').textContent='暂时无法同步，学习记录仍保存在本机。';}finally{button.disabled=false;}};
store.loadConfig().then(config=>{$('#sync-status').textContent=config?'已连接，打开课堂后会自动检查同步。':'尚未开启同步。';}).catch(()=>{$('#sync-status').textContent='同步设置不可用，学习记录仍保存在本机。';});

$('#disconnect').onclick=async()=>{
 if(!confirm('关闭本机同步不会删除学习记录。重新连接前请先下载备份，确定关闭吗？'))return;
 if(!navigator.locks){$('#sync-status').textContent='此浏览器暂不支持安全操作，请保留本机备份。';return;}
 try{await navigator.locks.request('egc-family-sync',async()=>{await store.disconnect();localStorage.removeItem('egc-sync-enabled');});$('#sync-status').textContent='已关闭本机同步，学习记录仍在本机。';}catch{$('#sync-status').textContent='关闭同步未完成，请稍后重试。';}
};
$('#recovery').onclick=async()=>{try{const item=await store.loadRecovery();if(!item?.backup)throw Error();const url=URL.createObjectURL(new Blob([JSON.stringify(item.backup)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='英语成长课堂-同步前保护副本.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('#recovery-status').textContent='已请求下载，请确认文件保存。';}catch{$('#recovery-status').textContent='无法读取保护副本。';}};
store.loadRecovery().then(item=>{if(item?.backup)$('#recovery').hidden=false;}).catch(()=>{});

$('#show-code').onclick=async()=>{try{const config=await store.loadConfig();if(!config){$('#show-status').textContent='此设备尚未连接家庭。';return;}$('#saved-code').value=encodePairing(config);$('#saved-code').hidden=false;$('#show-status').textContent='配对码可访问学习记录，请只私下交给家人。';}catch{$('#show-status').textContent='无法读取配对码。';}};
