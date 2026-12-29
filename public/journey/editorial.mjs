/** Public, factual editorial inventory. A declaration is not authentication.
 * Ledger additions are committed with a new ledger version. Old archives keep
 * their original ledger, including a missing ledger in older versions.
 */
import {pillarIndex} from './pillar-index.mjs';
import {educationResources} from './education.mjs';
import {PROFESSIONAL_PACK_ID,professionalProfiles} from './professions.mjs';
const t=(fr,en)=>({fr,en});
export const EDITORIAL_SCHEMA='hf.editorial.journal.v1';
export const REPORT_SCHEMA='hf.editorial.report.v1';
export const reportCategories=['accuracy','translation','accessibility','provenance','safety','other'];
export const recordKinds=['pack','competency','pathway','sheet','adaptation','education','profession','pillar'];
export const editorialJournal={
 schema:EDITORIAL_SCHEMA,version:'1.0.0',pillars:pillarIndex,
 notice:t('Journal des évolutions déclarées de Human First. Aucun statut ne constitue une certification, une signature ou une revue indépendante.','Declared Human First change log. No status constitutes certification, a signature or independent review.'),
 events:[
  {id:'atlas-2026-12-28',date:'2026-12-28',kind:'publication',target:'catalogue',previousVersion:null,version:'1.7.0',
   summary:t('Création de l’atlas transversal et de la sauvegarde versionnée des savoirs.','Creation of the cross-domain atlas and versioned knowledge archive.'),
   rationale:t('Conserver des contenus explicites et transmettre entre générations, sans prétendre mesurer l’intelligence.','Preserve explicit knowledge and support intergenerational sharing without claiming to measure intelligence.')},
  {id:'professions-2026-12-28',date:'2026-12-28',kind:'publication',target:PROFESSIONAL_PACK_ID,previousVersion:null,version:'1.0.0',
   summary:t('Ajout de 36 métiers et de trois modalités pédagogiques.','Added 36 professions and three learning approaches.'),
   rationale:t('Proposer des situations originales de découverte, pratique et transmission, sans équivalence de diplôme.','Provide original discovery, practice and sharing scenarios without diploma equivalence.')},
  {id:'education-2026-12-28',date:'2026-12-28',kind:'publication',target:'education',previousVersion:null,version:'1.0.0',
   summary:t('48 fiches éducatives, dont 24 guidées et 24 parcours adultes.','48 educational sheets, including 24 guided resources and 24 adult pathways.'),
   rationale:t('Séparer les activités destinées aux adultes accompagnants des parcours interactifs réservés aux adultes.','Separate resources for adult facilitators from interactive pathways reserved for adults.')},
  {id:'editorial-inventory-2026-12-28',date:'2026-12-28',kind:'publication',target:'editorial',previousVersion:null,version:'1.0.0',
   summary:t('Mise en place du registre de provenance et du journal éditorial.','Introduced the provenance register and editorial journal.'),
   rationale:t('Rendre visibles les versions, les limites et la procédure de signalement.','Make versions, limitations and the reporting procedure visible.')}
 ]
};
const pair=(value)=>value&&typeof value==='object'&&Object.keys(value).length===2&&['fr','en'].every(l=>typeof value[l]==='string'&&value[l].trim().length>=8&&value[l].length<=6000);
const ID=/^[a-z][a-z0-9.-]{1,95}$/;
const VERSION=/^(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})$/;
const DEMO_VERSION=/^demo-\d+\.\d+(?:\.\d+)?$/;
const PILLAR_ID=/^[a-z][a-z0-9_.-]{1,95}$/;
const PILLAR_TARGET=/^(think|focus|learn|decide)\./;
// A withdrawn pillar may no longer be present in the index. Recognize its
// reserved namespace even then. Keep older numeric journal events readable.
const validEventVersion=(target,version)=>typeof target==='string'&&typeof version==='string'&&(
 (ID.test(target)&&VERSION.test(version))||(PILLAR_ID.test(target)&&PILLAR_TARGET.test(target)&&DEMO_VERSION.test(version)));

const exact=(value,keys)=>value!==null&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key));
const assert=(condition,message)=>{if(!condition)throw new TypeError(message);};
const validDate=date=>typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date+'T00:00:00Z').toISOString().slice(0,10)===date;
const revisionGreater=(value,previous)=>{
 const demo=DEMO_VERSION.test(value);
 if(demo!==DEMO_VERSION.test(previous))return false;
 const parts=version=>version.replace(/^demo-/,'').split('.').map(n=>n.replace(/^0+(?=\d)/,''));
 const a=parts(value),b=parts(previous);
 for(let i=0;i<3;i++){
  const x=a[i]??'0',y=b[i]??'0';
  if(x.length!==y.length)return x.length>y.length;
  if(x!==y)return x>y;
 }
 return false;
};
export function validateEditorialJournal(journal){
 assert(exact(journal,['schema','version','notice','events','pillars'])&&journal.schema===EDITORIAL_SCHEMA&&typeof journal.version==='string'&&VERSION.test(journal.version)&&pair(journal.notice),'Invalid editorial journal');
 assert(Array.isArray(journal.pillars)&&journal.pillars.length>0&&journal.pillars.length<=500,'Invalid pillar index');
 const pillarIds=new Set();
 for(const item of journal.pillars){
  assert(exact(item,['id','pillar','version','title','summary'])&&['think','focus','learn','decide'].includes(item.pillar)&&typeof item.id==='string'&&PILLAR_ID.test(item.id)&&item.id.startsWith(item.pillar+'.')&&!pillarIds.has(item.id)&&typeof item.version==='string'&&DEMO_VERSION.test(item.version)&&pair(item.title)&&pair(item.summary),'Invalid indexed pillar content');
  pillarIds.add(item.id);
 }
 assert(Array.isArray(journal.events)&&journal.events.length<=500,'Invalid editorial event count');
 const seen=new Set(),last=new Map();
 for(const event of journal.events){
  assert(exact(event,['id','date','kind','target','previousVersion','version','summary','rationale'])&&typeof event.id==='string'&&ID.test(event.id)&&!seen.has(event.id)&&validDate(event.date)&&
   ['publication','clarification','correction','withdrawal'].includes(event.kind)&&validEventVersion(event.target,event.version)&&pair(event.summary)&&pair(event.rationale),'Invalid editorial event');
  const previous=last.get(event.target);
  if(event.kind==='publication')assert(event.previousVersion===null&&!previous,'Publication already recorded');
  else{
   assert(validEventVersion(event.target,event.previousVersion)&&revisionGreater(event.version,event.previousVersion),'Revision must increase the previous version');
   if(previous)assert(previous.version===event.previousVersion&&event.date>=previous.date,'Broken editorial revision chain');
  }
  seen.add(event.id);last.set(event.target,event);
 }
 return journal;
}
const refKey=(kind,id,version)=>kind+':'+id+'@'+version;
function record(kind,id,version,title,summary,entry){
 return {key:refKey(kind,id,version),kind,id,version,title,summary,role:entry?.role??'library',provenance:entry?.pack.hfStudio??null};
}
/** No external links are fetched, no current source is substituted on restore. */
export function editorialRecords(payload){
 const packs=new Map(payload.packs.map(entry=>[entry.pack.id,entry]));
 const records=payload.packs.map(entry=>record('pack',entry.pack.id,entry.pack.version,entry.pack.title,entry.pack.pathways[0]?.summary??entry.pack.title,entry));
 for(const entry of payload.packs){
  for(const skill of entry.pack.competencies)records.push(record('competency',skill.id,entry.pack.version,skill.title,skill.outcome,entry));
  for(const path of entry.pack.pathways)records.push(record('pathway',path.id,entry.pack.version,path.title,path.summary,entry));
 }
 for(const theme of payload.themes){
  const entry=packs.get(theme.id);
  if(entry){
   for(const sheet of theme.sheets)records.push(record('sheet',theme.id+'.'+sheet.id,entry.pack.version,sheet.title,sheet.goal,entry));
   for(const stage of payload.stages)records.push(record('adaptation',theme.id+'.'+stage.id,entry.pack.version,t(theme.title.fr+' · '+stage.label.fr,theme.title.en+' · '+stage.label.en),theme.activities[stage.id],entry));
  }
 }
 for(const profile of professionalProfiles(payload))records.push(record('profession',profile.id,profile.entry.pack.version,profile.title,profile.summary,profile.entry));
 for(const resource of educationResources(payload)){
  // All educational resources, including the guided-only ones, belong to the exact catalogue.
  records.push(record('education',resource.id,payload.education.version,resource.title,resource.goal,null));
 }
 for(const item of payload.editorial?.pillars??[])records.push(record('pillar',item.id,item.version,item.title,item.summary,null));
 return records;
}
/** Release gate for bundled live data only. Historical archives stay readable
 * even if their own journal describes a withdrawal; no live substitution.
 */
export function assertLiveEditorial(payload){
 if(!payload.editorial)return;
 const latest=new Map(payload.editorial.events.map(event=>[event.target,event]));
 const versions=new Map(editorialRecords(payload).map(row=>[row.id,row.version]));
 versions.set('education',payload.education?.version);versions.set('editorial',payload.editorial.version);
 for(const [target,event] of latest){
  if(event.kind==='withdrawal')assert(!versions.has(target),'Withdrawn content is still present in the live catalogue: '+target);
  if(['correction','clarification'].includes(event.kind))assert(versions.get(target)===event.version,'Editorial revision does not match the live content version: '+target);
 }
}
export function searchEditorial(payload,{locale='fr',kind='all',query=''}={}){
 const lang=locale==='en'?'en':'fr',norm=text=>String(text??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
 const terms=norm(query).trim().split(/\s+/).filter(Boolean);
 return editorialRecords(payload).filter(row=>(kind==='all'||kind===row.kind)&&terms.every(term=>norm([row.id,row.version,row.title[lang],row.summary[lang],row.role,row.provenance?.license??''].join(' ')).includes(term)));
}
/** Local report only, no account, sender identity, network or automatic issue creation. */
export function makeEditorialReport(payload,{recordKey,category,description,locale='fr',archiveSha256=null,createdAt=new Date().toISOString()}={}){
 const row=editorialRecords(payload).find(r=>r.key===recordKey);
 assert(row&&reportCategories.includes(category),'Unknown resource or report category');
 assert(typeof description==='string'&&description.trim().length>=8&&description.trim().length<=1000&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(description),'Report description must contain 8–1000 printable characters');
 assert(archiveSha256===null||typeof archiveSha256==='string'&&/^[a-f0-9]{64}$/.test(archiveSha256),'Invalid archive reference');
 assert(typeof createdAt==='string'&&Number.isFinite(Date.parse(createdAt)),'Invalid report date');
 return {schema:REPORT_SCHEMA,createdAt,locale:locale==='en'?'en':'fr',resource:{kind:row.kind,id:row.id,version:row.version},category,description:description.trim(),archiveSha256,
  notice:'Local draft. No submission, independent verification or publication by Human First.'};
}
