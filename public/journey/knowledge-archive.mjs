/** Versioned, self-contained content archive. No profile, answers, cookies or secrets.
 * The SHA-256 digest detects damage, not authorship or independent review.
 * Imports remain data-only and are never installed or published automatically.
 */
import {createRegistry} from './engine.mjs';
import {installedPacks} from './packs.mjs';
import {starterLibraries} from './libraries.mjs';
import {atlasThemes,lifeStages} from './atlas.mjs';
import {educationCatalogue,educationLevels,educationSubjects,EDUCATION_PACK_ID,projectEducationPack} from './education.mjs';
import {editorialJournal,validateEditorialJournal,assertLiveEditorial} from './editorial.mjs';
export const LEGACY_ARCHIVE_SCHEMA='hf.knowledge.archive.v1';
export const EDUCATION_ARCHIVE_SCHEMA='hf.knowledge.archive.v2';
export const ARCHIVE_SCHEMA='hf.knowledge.archive.v3';
export const schemaFor=payload=>Object.hasOwn(payload,'editorial')?ARCHIVE_SCHEMA:Object.hasOwn(payload,'education')?EDUCATION_ARCHIVE_SCHEMA:LEGACY_ARCHIVE_SCHEMA;
export const MAX_ARCHIVE_BYTES=2_000_000;
export const MAX_PACK_BYTES=150_000;
const enc=new TextEncoder();
const clone=value=>JSON.parse(JSON.stringify(value));
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const assert=(v,m)=>{if(!v)throw new TypeError(m);};
const allowed=(obj,keys)=>plain(obj)&&Object.keys(obj).every(k=>keys.includes(k));
const exact=(obj,keys)=>allowed(obj,keys)&&Object.keys(obj).length===keys.length;
const ID=/^[a-z][a-z0-9-]{1,39}$/;
const SHEET_ID=/^[a-z][a-z0-9-]{1,39}$/;
const forbidden=new Set(['__proto__','constructor','prototype']);
const keys=['id','title','goal','idea','example','question','solo','recall','together','check'];
const bilingual=x=>exact(x,['fr','en'])&&['fr','en'].every(l=>typeof x[l]==='string'&&x[l].trim().length>=8&&x[l].length<=6000);
function bounded(value){
 const pending=[[value,0]];let nodes=0;
 while(pending.length){
  const [v,depth]=pending.pop();
  assert(++nodes<=100_000&&depth<=20,'Archive structure too complex');
  if(typeof v==='string')assert(v.length<=12_000,'Archive text too large');
  else if(Array.isArray(v)){
   assert(v.length<=2000,'Archive list too large');
   for(const e of v)pending.push([e,depth+1]);
  }else if(plain(v)){
   for(const [k,e] of Object.entries(v)){
    assert(!forbidden.has(k)&&k.length<=120,'Forbidden archive key');
    pending.push([e,depth+1]);
   }
  }else assert(v===null||typeof v==='boolean'||(typeof v==='number'&&Number.isFinite(v)),'Unsupported archive value');
 }
}
export function canonical(value){
 if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
 if(plain(value))return '{'+Object.keys(value).sort().map(key=>JSON.stringify(key)+':'+canonical(value[key])).join(',')+'}';
 return JSON.stringify(value);
}
async function digest(value){
 const bytes=enc.encode(canonical(value));
 assert(bytes.byteLength<=MAX_ARCHIVE_BYTES,'Archive too large');
 assert(globalThis.crypto?.subtle,'SHA-256 unavailable in this browser');
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 return Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('');
}
function validatePack(pack){
 assert(allowed(pack,['id','version','title','competencies','pathways','hfStudio']),'Unsupported content pack fields');
 assert(typeof pack.id==='string'&&ID.test(pack.id)&&bilingual(pack.title),'Invalid pack identity');
 assert(Array.isArray(pack.competencies)&&pack.competencies.length>0&&pack.competencies.length<=200,'Invalid competency count');
 assert(Array.isArray(pack.pathways)&&pack.pathways.length<=60,'Invalid pathway count');
 for(const skill of pack.competencies){
  assert(allowed(skill,['id','title','outcome','tags','requires','activities','contexts','assessment']),'Unsupported competency fields');
  assert(bilingual(skill.title)&&bilingual(skill.outcome),'Invalid competency text');
  assert(exact(skill.activities,['think','focus','learn','decide'])&&Object.values(skill.activities).every(bilingual),'Invalid pillar activities');
  assert(skill.contexts===undefined||(plain(skill.contexts)&&Object.values(skill.contexts).every(bilingual)),'Invalid competency contexts');
 }
 for(const path of pack.pathways){
  assert(allowed(path,['id','title','summary','competencyIds','audiences'])&&bilingual(path.title)&&bilingual(path.summary),'Invalid pathway');
 }
 if(pack.hfStudio!==undefined){
  assert(allowed(pack.hfStudio,['schema','publication','approvedBy','approvedAt','license','sourceUrl','sourceNote','territory','occupationTags','qualificationTags','reviewerIdentityVerified','certification']),'Unsupported Studio provenance');
  assert(pack.hfStudio.schema==='hf.studio.release.v1'&&pack.hfStudio.publication==='local-only'&&pack.hfStudio.reviewerIdentityVerified===false&&pack.hfStudio.certification==='none','Unsupported Studio release claims');
 }
 assert(enc.encode(JSON.stringify(pack,null,2)).byteLength<=MAX_PACK_BYTES,'Pack exceeds 150 kB');
}
const educationFields=['title','goal','question','activity','check','share'];
function validateEducation(education,packs){
 assert(exact(education,['version','levels','subjects','resources'])&&typeof education.version==='string'&&/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(education.version),'Invalid education catalogue');
 // Stable identity, guided-only flags, contexts and foundations cannot be
 // overridden by an imported catalogue. Historical texts remain readable.
 assert(Array.isArray(education.levels)&&education.levels.length===educationLevels.length,'Invalid educational levels');
 for(const [i,level] of education.levels.entries()){
  const known=educationLevels[i];
  assert(exact(level,['id','label','guided','context','minutes'])&&level.id===known.id&&level.guided===known.guided&&level.context===known.context&&bilingual(level.label)&&Number.isInteger(level.minutes)&&level.minutes>=5&&level.minutes<=60,'Invalid educational level');
 }
 assert(Array.isArray(education.subjects)&&education.subjects.length===educationSubjects.length,'Invalid educational subjects');
 for(const [i,subject] of education.subjects.entries()){
  const known=educationSubjects[i];
  assert(exact(subject,['id','label','foundation'])&&subject.id===known.id&&subject.foundation===known.foundation&&bilingual(subject.label),'Invalid educational subject');
 }
 const expected=new Set(education.levels.flatMap(level=>education.subjects.map(subject=>level.id+'-'+subject.id)));
 assert(Array.isArray(education.resources)&&education.resources.length===expected.size,'Incomplete educational resources');
 for(const resource of education.resources){
  assert(exact(resource,['id','level','subject',...educationFields])&&expected.has(resource.id)&&resource.id===resource.level+'-'+resource.subject&&education.levels.some(l=>l.id===resource.level)&&education.subjects.some(s=>s.id===resource.subject)&&educationFields.every(key=>bilingual(resource[key])),'Invalid educational resource');
  expected.delete(resource.id);
 }
 const entry=packs.get(EDUCATION_PACK_ID);
 assert(entry?.role==='library'&&canonical(entry.pack)===canonical(projectEducationPack(education)),'Education catalogue and adult pack differ');
}
export function validateArchivePayload(payload){
 bounded(payload);
 const schema=schemaFor(payload??{});
 assert(exact(payload,schema===ARCHIVE_SCHEMA?['stages','themes','packs','education','editorial']:schema===EDUCATION_ARCHIVE_SCHEMA?['stages','themes','packs','education']:['stages','themes','packs']),'Invalid archive payload');
 if(schema===ARCHIVE_SCHEMA)validateEditorialJournal(payload.editorial);
 assert(Array.isArray(payload.stages)&&payload.stages.length===lifeStages.length,'Invalid life stages');
 const stageIds=lifeStages.map(s=>s.id);
 for(let i=0;i<lifeStages.length;i++){
  const stage=payload.stages[i],known=lifeStages[i];
  assert(exact(stage,['id','label','guided'])&&stage.id===known.id&&stage.guided===known.guided&&bilingual(stage.label),'Invalid life stage');
 }
 assert(Array.isArray(payload.packs)&&payload.packs.length>0&&payload.packs.length<=100,'Invalid archive pack list');
 const packIds=new Set(),packs=new Map();
 for(const entry of payload.packs){
  assert(exact(entry,['role','pack'])&&['base','library','personal'].includes(entry.role),'Invalid pack entry');
  validatePack(entry.pack);
  assert(!packIds.has(entry.pack.id),'Duplicate pack identity');
  packIds.add(entry.pack.id);packs.set(entry.pack.id,entry);
 }
 if(Object.hasOwn(payload,'education'))validateEducation(payload.education,packs);
 const registry=createRegistry(payload.packs.map(e=>e.pack));
 assert(Array.isArray(payload.themes)&&payload.themes.length>0&&payload.themes.length<=80,'Invalid archive themes');
 const seen=new Set();
 for(const theme of payload.themes){
  assert(exact(theme,['id','title','summary','occupations','activities','sheets'])&&typeof theme.id==='string'&&ID.test(theme.id)&&!seen.has(theme.id),'Invalid or duplicate theme');
  seen.add(theme.id);
  const entry=packs.get(theme.id);
  assert(entry?.role==='library'&&canonical(entry.pack.title)===canonical(theme.title),'Theme has no matching library');
  assert(bilingual(theme.title)&&bilingual(theme.summary)&&bilingual(theme.occupations),'Invalid theme text');
  assert(exact(theme.activities,stageIds)&&Object.values(theme.activities).every(bilingual),'Incomplete stage adaptations');
  assert(Array.isArray(theme.sheets)&&theme.sheets.length>0&&theme.sheets.length<=200,'Invalid theme sheets');
  const ids=new Set();
  for(const s of theme.sheets){
   assert(exact(s,keys)&&typeof s.id==='string'&&SHEET_ID.test(s.id)&&!ids.has(s.id)&&keys.slice(1).every(key=>bilingual(s[key])),'Invalid or duplicate sheet');
   ids.add(s.id);
   const skill=registry.skills.get(theme.id+'.'+s.id);
   assert(skill&&canonical(skill.title)===canonical(s.title)&&canonical(skill.outcome)===canonical(s.goal)&&
    [['think','question'],['focus','solo'],['learn','recall'],['decide','check']].every(([pillar,key])=>canonical(skill.activities[pillar])===canonical(s[key]))&&
    canonical(skill.contexts.teaching)===canonical(s.together),'Sheet and archived competency differ');
  }
  assert(entry.pack.competencies.length===ids.size,'Incomplete reading theme');
 }
 return registry;
}
export function currentKnowledge(){
 const result=clone({stages:lifeStages,themes:atlasThemes,education:educationCatalogue,editorial:editorialJournal,packs:[
  ...installedPacks.map(pack=>({role:'base',pack})),
  ...starterLibraries.map(lib=>({role:'library',pack:lib.pack}))
 ]});
 validateArchivePayload(result);assertLiveEditorial(result);
 return result;
}
export function appendPersonalPacks(payload,rawPacks){
 assert(Array.isArray(rawPacks)&&rawPacks.length>0&&rawPacks.length<=10,'Select one to ten packs');
 const next=clone(payload);
 for(const raw of rawPacks){
  assert(typeof raw==='string'&&enc.encode(raw).byteLength<=MAX_PACK_BYTES,'Pack exceeds 150 kB');
  let pack;try{pack=JSON.parse(raw);}catch{throw new TypeError('Invalid pack JSON');}
  next.packs.push({role:'personal',pack});
 }
 validateArchivePayload(next);
 assert(enc.encode(JSON.stringify(next,null,2)).byteLength<MAX_ARCHIVE_BYTES-2000,'Archive too large');
 return next;
}
export async function makeArchive(payload,createdAt=new Date().toISOString()){
 validateArchivePayload(payload);
 const body={schema:schemaFor(payload),createdAt,producer:'Human First',
  notice:'Content only; original demonstration and user-supplied packs. Not independently certified. Verify rights before redistribution.',payload:clone(payload)};
 assert(typeof createdAt==='string'&&Number.isFinite(Date.parse(createdAt)),'Invalid archive date');
 const envelope={...body,sha256:await digest(body)};
 const raw=JSON.stringify(envelope,null,2);
 assert(enc.encode(raw).byteLength<=MAX_ARCHIVE_BYTES,'Archive too large');
 return raw;
}
export async function restoreArchive(raw){
 assert(typeof raw==='string'&&enc.encode(raw).byteLength<=MAX_ARCHIVE_BYTES,'Archive too large');
 let data;try{data=JSON.parse(raw);}catch{throw new TypeError('Invalid archive JSON');}
 bounded(data);
 assert(exact(data,['schema','createdAt','producer','notice','payload','sha256'])&&[LEGACY_ARCHIVE_SCHEMA,EDUCATION_ARCHIVE_SCHEMA,ARCHIVE_SCHEMA].includes(data.schema),'Unsupported archive schema');
 assert(typeof data.createdAt==='string'&&Number.isFinite(Date.parse(data.createdAt))&&typeof data.producer==='string'&&typeof data.notice==='string'&&typeof data.sha256==='string'&&/^[a-f0-9]{64}$/.test(data.sha256),'Invalid archive manifest');
 const {sha256,...body}=data;
 assert(await digest(body)===sha256,'SHA-256 mismatch; the archive may be damaged');
 assert(plain(data.payload)&&data.schema===schemaFor(data.payload),'Archive schema does not match the payload');
 const registry=validateArchivePayload(data.payload);
 return {content:data.payload,schema:data.schema,createdAt:data.createdAt,sha256,stats:{packs:data.payload.packs.length,skills:registry.skills.size,themes:data.payload.themes.length,sheets:data.payload.themes.reduce((sum,t)=>sum+t.sheets.length,0),education:data.payload.education?.resources.length??0}};
}
export function readableArchive(payload,manifest=null){
 validateArchivePayload(payload);
 const lines=['HUMAN FIRST | KNOWLEDGE ARCHIVE / PATRIMOINE DES SAVOIRS',
  'Original demonstration material and personal packs. Not certified; verify permission before redistribution.',
  'Supports de démonstration originaux et packs personnels. Non certifiés ; vérifier les autorisations avant redistribution.',
  'UTF-8 | schema: '+schemaFor(payload),''];
 if(manifest){
  assert(typeof manifest.createdAt==='string'&&Number.isFinite(Date.parse(manifest.createdAt))&&typeof manifest.sha256==='string'&&/^[a-f0-9]{64}$/.test(manifest.sha256),'Invalid text archive manifest');
  lines.push('Snapshot / Date : '+manifest.createdAt,'SHA-256 of JSON archive / empreinte de l’archive JSON : '+manifest.sha256,'');
 }
 const pair=(label,value)=>{lines.push(label+' [FR] '+value.fr,label+' [EN] '+value.en);};
 for(const theme of payload.themes){
  lines.push('=== '+theme.id+' ===');pair('Thème / Topic:',theme.title);pair('Description:',theme.summary);pair('Secteurs / Sectors:',theme.occupations);
  for(const stage of payload.stages){pair('Public / Audience:',stage.label);pair('Activité / Activity:',theme.activities[stage.id]);}
  for(const s of theme.sheets){lines.push('--- '+s.id+' ---');for(const key of keys.slice(1))pair(key+':',s[key]);}
 }
 if(payload.education){
  const {levels,subjects,resources,version}=payload.education;
  lines.push('=== EDUCATION / ÉDUCATION '+version+' ===');
  for(const level of levels){
   pair('Niveau / Level:',level.label);lines.push('Mode: '+(level.guided?'guided off-screen / hors écran accompagné':'adult / adulte')+' · '+level.minutes+' min (indicative / indicatif)');
   for(const resource of resources.filter(r=>r.level===level.id)){
    lines.push('--- '+resource.id+' ---');pair('Matière / Subject:',subjects.find(s=>s.id===resource.subject).label);
    for(const key of educationFields)pair(key+':',resource[key]);
   }
  }
 }
 if(payload.editorial){
  lines.push('=== JOURNAL ÉDITORIAL / EDITORIAL JOURNAL '+payload.editorial.version+' ===');pair('Note / Notice:',payload.editorial.notice);
  for(const item of payload.editorial.pillars){lines.push('--- '+item.id+'@'+item.version+' ---');pair('Titre / Title:',item.title);pair('Résumé / Summary:',item.summary);}
  for(const event of payload.editorial.events){
   lines.push('--- '+event.id+' ---','Date: '+event.date,'Type: '+event.kind,'Target / Cible: '+event.target,'Version: '+(event.previousVersion??'—')+' / '+event.version);
   pair('Évolution / Change:',event.summary);pair('Motif / Rationale:',event.rationale);
  }
 }
 for(const {role,pack} of payload.packs){
  lines.push('=== '+pack.id+'@'+pack.version+' ('+role+') ===');pair('Titre / Title:',pack.title);
  if(pack.hfStudio)lines.push('Provenance: '+JSON.stringify(pack.hfStudio));
  for(const s of pack.competencies){
   lines.push('--- '+s.id+' ---');pair('Titre / Title:',s.title);pair('Objectif / Goal:',s.outcome);
   lines.push('Prérequis / Prerequisites: '+s.requires.join(', '),'Mots-clés / Tags: '+s.tags.join(', '));
   for(const [pillar,value] of Object.entries(s.activities))pair(pillar+':',value);
   for(const [context,value] of Object.entries(s.contexts??{}))pair(context+':',value);
   if(s.assessment)lines.push('Assessment / tâche formative: '+JSON.stringify(s.assessment,null,2));
  }
  for(const path of pack.pathways){lines.push('Parcours / Pathway: '+path.id);pair('Titre / Title:',path.title);pair('Résumé / Summary:',path.summary);lines.push('Compétences / Skills: '+path.competencyIds.join(', '),'Publics / Audiences: '+(path.audiences??[]).join(', '));}
 }
 return lines.join('\n')+'\n';
}

/** Rehydrate only against an identical kernel/base. Never silently substitute versions. */
export function prepareArchiveJourney(content,base=installedPacks){
 validateArchivePayload(content);
 const savedBase=content.packs.filter(e=>e.role==='base').map(e=>e.pack);
 assert(canonical(savedBase)===canonical(base),'Archived base frameworks differ; use a compatible Human First version');
 // The same version cannot identify different bundled content. Keep such a
 // snapshot readable, but require a compatible release rather than guess.
 for(const entry of content.packs.filter(e=>e.role==='library')){
  const exactVersion=starterLibraries.find(lib=>lib.id===entry.pack.id&&lib.pack.version===entry.pack.version);
  assert(!exactVersion||canonical(exactVersion.pack)===canonical(entry.pack),'Archived library has different content under the same version');
 }
 const optionalPacks=clone(content.packs.filter(e=>e.role!=='base').map(e=>e.pack));
 const registry=createRegistry([...base,...optionalPacks]);
 return {registry,optionalPacks};
}
