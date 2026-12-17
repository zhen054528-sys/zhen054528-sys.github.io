import {BACKUP_VERSION,validateBackup} from './backup.js';

const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
const MAX_BYTES=16*1024*1024, CHUNK_BYTES=256*1024;
const aad=(id,index,count,size)=>encoder.encode(`english-growth-classroom-sync-v2:${id}:${index}:${count}:${size}`);
const encode=bytes=>btoa(Array.from(bytes,b=>String.fromCharCode(b)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function decode(value){
 if(typeof value!=='string'||!/^[A-Za-z0-9_-]+$/.test(value)||value.length%4===1)throw Error('同步数据编码无效。');
 const raw=atob(value.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-value.length%4)%4));
 const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
 if(encode(bytes)!==value)throw Error('同步数据编码无效。');
 return bytes;
}
async function keyFor(secret){
 const bytes=decode(secret);
 if(bytes.length!==32)throw Error('同步密钥无效。');
 return crypto.subtle.importKey('raw',bytes,{name:'AES-GCM'},false,['encrypt','decrypt']);
}
export function createSyncSecret(){return encode(crypto.getRandomValues(new Uint8Array(32)));}
export async function encryptSyncSnapshot(snapshot,secret,questions){
 validateBackup(snapshot,questions);
 if(snapshot.version!==BACKUP_VERSION)throw Error('同步前请先转换为当前备份格式。');
 const plain=encoder.encode(JSON.stringify(snapshot));
 if(plain.length>MAX_BYTES)throw Error('同步记录过大。');
 const key=await keyFor(secret),id=encode(crypto.getRandomValues(new Uint8Array(16))),count=Math.ceil(plain.length/CHUNK_BYTES),chunks=[];
 for(let i=0;i<count;i++){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(id,i,count,plain.length)},key,plain.subarray(i*CHUNK_BYTES,(i+1)*CHUNK_BYTES));
  chunks.push({iv:encode(iv),data:encode(new Uint8Array(data))});
 }
 return {format:'egc-encrypted-sync',version:2,id,size:plain.length,chunks};
}
export async function decryptSyncSnapshot(envelope,secret,questions){
 if(!envelope||typeof envelope!=='object'||Array.isArray(envelope)||Object.keys(envelope).sort().join(',')!=='chunks,format,id,size,version'||envelope.format!=='egc-encrypted-sync'||envelope.version!==2||!Number.isInteger(envelope.size)||envelope.size<1||envelope.size>MAX_BYTES||!Array.isArray(envelope.chunks)||envelope.chunks.length!==Math.ceil(envelope.size/CHUNK_BYTES)||decode(envelope.id).length!==16)throw Error('同步数据格式无效。');
 const key=await keyFor(secret),plain=new Uint8Array(envelope.size),count=envelope.chunks.length;
 try{
  for(let i=0;i<count;i++){
   const chunk=envelope.chunks[i],length=Math.min(CHUNK_BYTES,envelope.size-i*CHUNK_BYTES);
   if(!chunk||typeof chunk!=='object'||Array.isArray(chunk)||Object.keys(chunk).sort().join(',')!=='data,iv'||typeof chunk.data!=='string'||chunk.data.length>Math.ceil((length+16)*4/3)+2)throw Error();
   const iv=decode(chunk.iv),cipher=decode(chunk.data);
   if(iv.length!==12||cipher.length!==length+16)throw Error();
   const bytes=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad(envelope.id,i,count,envelope.size)},key,cipher));
   plain.set(bytes,i*CHUNK_BYTES);
  }
 }catch{throw Error('无法解密同步数据，请检查密钥或数据完整性。');}
 let snapshot;
 try{snapshot=JSON.parse(decoder.decode(plain));}catch{throw Error('同步数据内容无效。');}
 validateBackup(snapshot,questions);
 if(snapshot.version!==BACKUP_VERSION)throw Error('同步备份版本不兼容。');
 return snapshot;
}
