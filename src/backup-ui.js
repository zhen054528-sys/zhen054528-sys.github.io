import {guardRecordEvent} from './record-lock.js';
import {questions} from '/data/questions.js';
import {KEYS,makeBackup,restoreBackup,validateBackup} from '/src/backup.js';
const MAX_BACKUP_BYTES=16*1024*1024;
const status=document.querySelector('#status');
const exportStatus=document.querySelector('#export-status'),clearStatus=document.querySelector('#clear-status');
const snapshot=()=>KEYS.map(key=>localStorage.getItem(key));
const unchanged=before=>KEYS.every((key,index)=>localStorage.getItem(key)===before[index]);
document.querySelector('#export').onclick=()=>{try{const backup=makeBackup(localStorage,questions);const blob=new Blob([JSON.stringify(backup)],{type:'application/json'});if(blob.size>MAX_BACKUP_BYTES){exportStatus.textContent='当前记录生成的备份超过 16 MB，暂无法导出可恢复的备份；原记录未改动。';return;}const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='英语成长课堂备份.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);exportStatus.textContent='已请求下载备份，请确认文件已保存。';}catch{exportStatus.textContent='无法读取现有记录，备份未生成。';}};
document.querySelector('#restore').onclick=async()=>{const file=document.querySelector('#file').files[0];if(!document.querySelector('#saved').checked){status.textContent='请先备份当前记录并勾选确认。';return;}if(!file||file.size>MAX_BACKUP_BYTES){status.textContent='请选择不超过 16 MB 的备份文件。';return;}try{const before=snapshot();const backup=JSON.parse(await file.text());validateBackup(backup,questions);if(!window.confirm('备份格式检查通过。恢复会替换备份中包含的记录，确定继续吗？'))return;if(!unchanged(before)){status.textContent='其他页面的学习记录已变化，未恢复。请先重新备份当前记录，再重试。';return;}restoreBackup(localStorage,backup,questions);status.textContent='恢复完成。返回首页后将读取恢复的记录。旧版备份不会覆盖其中未包含的新数据。';}catch(e){status.textContent=e instanceof SyntaxError?'未完成恢复：备份文件内容不完整或格式有误，原有记录未改动。':`未完成恢复：${e.message}`;}};

document.querySelector('#clear-all').onclick=()=>{try{const before=snapshot();if(!window.confirm('将删除此浏览器中全部学习记录。建议先下载备份，确定继续吗？'))return;if(!unchanged(before)){clearStatus.textContent='其他页面的学习记录已变化，未清除。请先重新备份当前记录，再重试。';return;}for(const key of KEYS)localStorage.removeItem(key);clearStatus.textContent='本机学习记录已清除。';}catch{clearStatus.textContent='清除未完成，请检查浏览器存储权限。';}};

for(const selector of ['#restore','#clear-all'])document.querySelector(selector).onclick=guardRecordEvent(document.querySelector(selector).onclick);
