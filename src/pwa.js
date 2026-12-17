import {startAutoSync,syncMessage} from './sync-runtime.js';
const notice=document.createElement('div');notice.className='network-notice';notice.setAttribute('role','status');notice.hidden=true;document.body.prepend(notice);
let updateWaiting=false;let registrationFailed=false;
function draw(){const parts=[];if(!navigator.onLine)parts.push('设备报告当前离线；已缓存的页面可尝试使用，语音可能不可用。');if(updateWaiting)parts.push('有新版本等待启用。保存当前工作后，关闭所有课堂页面再重新打开。');if(registrationFailed)parts.push('离线缓存暂不可用，请联网使用并定期备份。');notice.textContent=parts.join(' ');notice.hidden=!parts.length;}
window.addEventListener('online',draw);window.addEventListener('offline',draw);draw();
if('serviceWorker' in navigator){navigator.serviceWorker.register('/service-worker.js').then(reg=>{function check(){if(reg.waiting&&navigator.serviceWorker.controller){updateWaiting=true;draw();}}check();reg.addEventListener('updatefound',()=>{const worker=reg.installing;if(worker)worker.addEventListener('statechange',check);});}).catch(()=>{registrationFailed=true;draw();});}else{registrationFailed=true;draw();}

const syncNotice=document.createElement('div');syncNotice.className='network-notice';syncNotice.setAttribute('role','status');syncNotice.hidden=true;document.body.prepend(syncNotice);
// Existing users must not open or depend on the sync database until they opt in.
let syncUpdateReceived=false;
try{if(localStorage.getItem('egc-sync-enabled')==='1')startAutoSync({onStatus:result=>{if(result.localUpdated)syncUpdateReceived=true;if(syncUpdateReceived&&result.status==='synced'){syncNotice.textContent=syncMessage({status:'synced',localUpdated:true});syncNotice.hidden=false;return;}if(['disabled','synced','busy'].includes(result.status)){syncNotice.hidden=true;return;}syncNotice.textContent=syncMessage(result);syncNotice.hidden=false;}});}catch{/* Learning remains usable if storage is unavailable. */}
