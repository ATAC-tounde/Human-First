import {restoreArchive,prepareArchiveJourney,canonical,MAX_ARCHIVE_BYTES} from './knowledge-archive.mjs';
const enc=new TextEncoder();
const dec=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
const assert=(condition,message)=>{if(!condition)throw new TypeError(message);};
export async function sha256Bytes(bytes){
 assert(globalThis.crypto?.subtle,'SHA-256 unavailable');
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 return Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('');
}
/**
 * Inspect up to three copies, independently of the visible catalogue or profile.
 * Never install the imported data. Compare exact bytes and canonical knowledge
 * payload separately so independently exported snapshots can still be compared.
 */
export async function verifyKnowledgeCopies(entries){
 assert(Array.isArray(entries)&&entries.length>=1&&entries.length<=3,'Select one to three copies');
 const results=[];
 for(const entry of entries){
  const name=typeof entry?.name==='string'?entry.name.slice(0,200):'';
  try{
   assert(entry.bytes instanceof Uint8Array&&entry.bytes.byteLength<=MAX_ARCHIVE_BYTES,'Oversized or invalid file');
   const fileSha256=await sha256Bytes(entry.bytes);
   const archive=await restoreArchive(dec.decode(entry.bytes));
   const contentSha256=await sha256Bytes(enc.encode(canonical(archive.content)));
   let compatible=true;
   try{prepareArchiveJourney(archive.content);}catch{compatible=false;}
   results.push({name,valid:true,compatible,bytes:entry.bytes.byteLength,schema:archive.schema,createdAt:archive.createdAt,
    sha256:archive.sha256,fileSha256,contentSha256,stats:archive.stats});
  }catch{results.push({name,valid:false});}
 }
 const valid=results.filter(entry=>entry.valid);
 let comparison='single';
 if(results.length>1){
  if(valid.length!==results.length)comparison='invalid';
  else if(valid.every(entry=>entry.fileSha256===valid[0].fileSha256))comparison='identical';
  else if(valid.every(entry=>entry.contentSha256===valid[0].contentSha256))comparison='same-content';
  else comparison='different-content';
 }
 return {results,comparison};
}
