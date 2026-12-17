// The transport must stage immutable chunks and atomically commit a complete
// snapshot only if its current revision equals expectedRevision. It must never
// expose a staged snapshot as the current revision.
export async function uploadEncryptedSnapshot(transport,envelope,expectedRevision){
 if(!transport||typeof transport.putChunk!=='function'||typeof transport.commit!=='function')throw Error('同步服务尚未配置。');
 if(!envelope||envelope.format!=='egc-encrypted-sync'||envelope.version!==2||!Array.isArray(envelope.chunks)||!envelope.chunks.length||typeof envelope.id!=='string'||!(expectedRevision===null||typeof expectedRevision==='string'))throw Error('同步请求无效。');
 const {chunks,...metadata}=envelope;
 for(let index=0;index<chunks.length;index++){
  // A failed stage must stop before commit; retries use the same snapshot ID.
  await transport.putChunk({snapshotId:envelope.id,index,chunk:chunks[index]});
 }
 // Once called, a network error has an unknown outcome. The caller must read
 // the remote revision before any retry or local state update.
 try{
  const result=await transport.commit({metadata,chunkCount:chunks.length,expectedRevision});
  if(result?.status==='conflict')return {status:'conflict'};
  if(result?.status==='committed'&&typeof result.revision==='string')return {status:'committed',revision:result.revision};
  return {status:'unknown'};
 }catch{return {status:'unknown'};}
}
