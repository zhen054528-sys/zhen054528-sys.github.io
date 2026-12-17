// HTTP transport for the single-family encrypted-sync service. Credentials are
// sent only in the Authorization header, never in URLs or log messages.
export function createSyncTransport({endpoint,token,fetchImpl=fetch}){
 const base=new URL(endpoint);
 if(base.protocol!=='https:'||base.username||base.password||base.search||base.hash||base.pathname!=='/'||!/^[A-Za-z0-9_-]{43}$/.test(token))throw Error('同步连接信息无效。');
 async function request(path,method='GET',body){
  const result=await fetchImpl(new URL(path,base),{method,headers:{authorization:`Bearer ${token}`,...(body===undefined?{}:{'content-type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)}),cache:'no-store',credentials:'omit',redirect:'error'});
  if(result.status===409)return {status:'conflict'};
  if(!result.ok)throw Error('同步服务暂不可用。');
  return result.json();
 }
 return {
  getHead:()=>request('/head'),
  getChunk:(id,index)=>request(`/chunks/${encodeURIComponent(id)}/${index}`),
  putChunk:({snapshotId,index,chunk})=>request(`/chunks/${encodeURIComponent(snapshotId)}/${index}`,'PUT',chunk).then(result=>{if(result.status!=='stored')throw Error('分片上传失败。');}),
  commit:body=>request('/commit','POST',body)
 };
}
