import {createSyncSecret} from './sync-crypto.js';
const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
const encode=bytes=>btoa(Array.from(bytes,b=>String.fromCharCode(b)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function decode(value){
 if(typeof value!=='string'||!/^[A-Za-z0-9_-]+$/.test(value)||value.length%4===1)throw Error('配对码无效。');
 const raw=atob(value.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-value.length%4)%4));
 const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
 if(encode(bytes)!==value)throw Error('配对码无效。');
 return bytes;
}
function validate(config){
 if(!config||typeof config!=='object'||Array.isArray(config)||Object.keys(config).sort().join(',')!=='endpoint,secret,token,version'||config.version!==1||decode(config.secret).length!==32||decode(config.token).length!==32||config.secret===config.token)throw Error('配对码无效。');
 const url=new URL(config.endpoint);
 if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash||url.port||!url.hostname.endsWith('.workers.dev')||url.origin!==config.endpoint)throw Error('配对码中的服务地址无效。');
 return config;
}
export function newPairing(endpoint){return validate({version:1,endpoint,token:createSyncSecret(),secret:createSyncSecret()});}
export function encodePairing(config){return 'EGC1.'+encode(encoder.encode(JSON.stringify(validate(config))));}
export function decodePairing(code){
 if(typeof code!=='string'||!code.startsWith('EGC1.')||code.length>2048)throw Error('配对码无效。');
 try{return validate(JSON.parse(decoder.decode(decode(code.slice(5)))));}catch{throw Error('配对码无效，请检查后重试。');}
}
export async function tokenHash(config){
 validate(config);const hash=await crypto.subtle.digest('SHA-256',encoder.encode(config.token));
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
}
