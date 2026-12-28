/** Translation companions add reading text, never replace source material or install skills.
 * Every accepted record matches its exact bilingual source, type, id and version.
 * Translation review and linguistic correctness are deliberately not asserted. */
import {professionalProfiles} from './professions.mjs';
export const TRANSLATION_SCHEMA='hf.translation.companion.v1';
export const MAX_TRANSLATION_BYTES=4*1024*1024;
const educationFields=['title','goal','question','activity','check','share'];
const sheetFields=['title','goal','idea','example','question','solo','recall','together','check'];
const makeKey=(kind,id,version)=>JSON.stringify([kind,id,version]);
const fields=(source,keys)=>Object.fromEntries(keys.map(key=>[key,{fr:source[key].fr,en:source[key].en}]));
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const exact=(x,keys)=>plain(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
export function translationLanguage(tag){
 if(typeof tag!=='string'||tag.length>63||! /^[A-Za-z0-9-]+$/.test(tag))throw new TypeError('Invalid language tag');
 const canonical=Intl.getCanonicalLocales(tag)[0];
 if(!canonical||canonical==='und'||['fr','en'].includes(new Intl.Locale(canonical).language))throw new TypeError('Choose an additional reading language');
 return canonical;
}
export function translationSources(payload){
 const rows=[];
 const push=(kind,id,version,source)=>rows.push({kind,id,version,source});
 for(const theme of payload.themes){
  const version=payload.packs.find(e=>e.pack.id===theme.id)?.pack.version;
  for(const sheet of theme.sheets)push('sheet',theme.id+'.'+sheet.id,version,fields(sheet,sheetFields));
  for(const stage of payload.stages)push('adaptation',theme.id+'.'+stage.id,version,{activity:fields(theme.activities,[stage.id])[stage.id]});
 }
 for(const card of payload.education?.resources??[])push('education',card.id,payload.education.version,fields(card,educationFields));
 for(const profile of professionalProfiles(payload)){
  push('profession',profile.id,profile.entry.pack.version,{
   ...fields(profile,['title','summary']),...fields(profile.skill,['outcome']),
   ...Object.fromEntries(Object.entries(profile.skill.contexts).map(([id,value])=>['context-'+id,{fr:value.fr,en:value.en}])),
   ...fields(profile.skill.activities,['think','focus','learn','decide'])
  });
 }
 return rows;
}
export function makeTranslationTemplate(payload,language,kind='all'){
 language=translationLanguage(language);
 if(!['all','sheet','adaptation','education','profession'].includes(kind))throw new TypeError('Unknown scope');
 return {schema:TRANSLATION_SCHEMA,language,records:translationSources(payload).filter(row=>kind==='all'||kind===row.kind).map(row=>({...row,translated:Object.fromEntries(Object.keys(row.source).map(key=>[key,'']))}))};
}
export function validateTranslation(payload,input){
 if(typeof input==='string'&&new TextEncoder().encode(input).length>MAX_TRANSLATION_BYTES)throw new TypeError('Too large');
 const raw=typeof input==='string'?JSON.parse(input):input;
 if(!exact(raw,['schema','language','records'])||raw.schema!==TRANSLATION_SCHEMA||!Array.isArray(raw.records)||raw.records.length>1000)throw new TypeError('Invalid companion');
 const language=translationLanguage(raw.language),sources=new Map(translationSources(payload).map(row=>[makeKey(row.kind,row.id,row.version),row]));
 const seen=new Set(),records=[];
 for(const record of raw.records){
  if(!exact(record,['kind','id','version','source','translated']))throw new TypeError('Invalid record');
  const key=makeKey(record.kind,record.id,record.version),ref=sources.get(key);
  if(!ref||seen.has(key))throw new TypeError('Unknown, outdated or duplicate source');
  seen.add(key);
  const keys=Object.keys(ref.source);
  if(!exact(record.source,keys)||!plain(record.translated))throw new TypeError('Invalid fields');
  for(const field of keys)if(!exact(record.source[field],['fr','en'])||record.source[field].fr!==ref.source[field].fr||record.source[field].en!==ref.source[field].en)throw new TypeError('Source text differs');
  const translated={};
  for(const [field,value] of Object.entries(record.translated)){
   if(!keys.includes(field)||typeof value!=='string'||value.length>8000||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(value))throw new TypeError('Invalid translated text');
   if(value.trim())translated[field]=value.trim();
  }
  if(Object.keys(translated).length)records.push({...ref,translated});
 }
 if(!records.length)throw new TypeError('No translations');
 const result={schema:TRANSLATION_SCHEMA,language,records};
 if(new TextEncoder().encode(JSON.stringify(result)).length>MAX_TRANSLATION_BYTES)throw new TypeError('Too large');
 return result;
}
export function translationFor(companion,kind,id,version){
 return companion?.records.find(row=>row.kind===kind&&row.id===id&&row.version===version)?.translated??null;
}
