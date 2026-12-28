import {readableArchive} from './knowledge-archive.mjs';

const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
/** Static, portable reader. The JSON snapshot is the restoration format.
 * Reuse the validated export contract. Build section anchors from numeric indexes,
 * never from imported titles. Every imported character is escaped.
 */
export function offlineArchiveHtml(payload,manifest=null){
 // The same validation contract as JSON/TXT, including manifest syntax.
 readableArchive(payload,manifest);
 const pair=(label,value)=>'<div class="pair"><h3>'+escape(label)+'</h3><p lang="fr">'+escape(value.fr)+'</p><p lang="en">'+escape(value.en)+'</p></div>';
 const meta=(label,value)=>'<p class="meta"><strong>'+escape(label)+':</strong> '+escape(value)+'</p>';
 const json=(label,value)=>'<h3>'+escape(label)+'</h3><pre>'+escape(JSON.stringify(value,null,2))+'</pre>';
 const fields={goal:'Objectif / Goal',idea:'Comprendre / Understand',example:'Exemple / Example',question:'Questionner / Question',solo:'Pratiquer / Practise',recall:'Restituer / Recall',together:'Partager / Share',check:'Vérifier / Check'};
 const groups=[
  ...payload.themes.map(theme=>({title:theme.title,kind:theme.id,body:
   pair('Description',theme.summary)+pair('Secteurs / Sectors',theme.occupations)+
   '<h3>Activités par public / Activities by audience</h3>'+payload.stages.map(stage=>pair(stage.label.fr+' / '+stage.label.en,theme.activities[stage.id])).join('')+
   theme.sheets.map(sheet=>'<article><h3>'+escape(sheet.title.fr)+' <small lang="en">'+escape(sheet.title.en)+'</small></h3>'+meta('ID',sheet.id)+Object.entries(fields).map(([field,label])=>pair(label,sheet[field])).join('')+'</article>').join('')})),
  ...(payload.education?.levels??[]).map(level=>({title:level.label,kind:'education@'+payload.education.version+' · '+level.id,body:
   meta('Mode',level.guided?'Activité hors écran accompagnée / Guided off-screen activity':'Adulte / Adult')+
   meta('Durée indicative / Suggested duration',level.minutes+' min')+
   payload.education.resources.filter(card=>card.level===level.id).map(card=>'<article><h3>'+escape(card.title.fr)+' <small lang="en">'+escape(card.title.en)+'</small></h3>'+
    meta('ID',card.id)+pair('Matière / Subject',payload.education.subjects.find(subject=>subject.id===card.subject).label)+
    Object.entries({goal:'Objectif / Goal',question:'Questionner / Question',activity:'Activité / Activity',check:'Vérifier / Check',share:'Transmettre / Share'}).map(([field,label])=>pair(label,card[field])).join('')+'</article>').join('')})),
  ...(payload.editorial?[{title:{fr:'Journal éditorial',en:'Editorial journal'},kind:'editorial@'+payload.editorial.version,body:
   pair('Note / Notice',payload.editorial.notice)+payload.editorial.pillars.map(item=>'<article>'+meta('ID',item.id+'@'+item.version)+pair('Titre / Title',item.title)+pair('Résumé / Summary',item.summary)+'</article>').join('')+payload.editorial.events.map(event=>'<article>'+meta('ID',event.id)+meta('Date',event.date)+meta('Type',event.kind)+meta('Cible / Target',event.target)+meta('Version',(event.previousVersion??'—')+' / '+event.version)+
    pair('Évolution / Change',event.summary)+pair('Motif / Rationale',event.rationale)+'</article>').join('')}]:[]),
  ...payload.packs.map(({role,pack})=>({title:pack.title,kind:pack.id+'@'+pack.version+' ('+role+')',body:
   (pack.hfStudio?json('Provenance',pack.hfStudio):'')+
   pack.competencies.map(skill=>'<article><h3>'+escape(skill.title.fr)+' <small lang="en">'+escape(skill.title.en)+'</small></h3>'+meta('ID',skill.id)+pair('Objectif / Goal',skill.outcome)+meta('Prérequis / Prerequisites',skill.requires.join(', '))+meta('Mots-clés / Tags',skill.tags.join(', '))+
    Object.entries(skill.activities).map(([pillar,value])=>pair(pillar,value)).join('')+Object.entries(skill.contexts??{}).map(([context,value])=>pair(context,value)).join('')+(skill.assessment?json('Tâche formative / Assessment',skill.assessment):'')+'</article>').join('')+
   '<h3>Parcours / Pathways</h3>'+pack.pathways.map(path=>'<article>'+pair('Parcours / Pathway',path.title)+meta('ID',path.id)+pair('Résumé / Summary',path.summary)+meta('Compétences / Skills',path.competencyIds.join(', '))+meta('Publics / Audiences',(path.audiences??[]).join(', '))+'</article>').join('')}))
 ];
 const index=groups.map((group,i)=>'<li><a href="#section-'+(i+1)+'"><span lang="fr">'+escape(group.title.fr)+'</span> <span lang="en">'+escape(group.title.en)+'</span></a></li>').join('');
 const content=(manifest?meta('Date',manifest.createdAt)+meta('SHA-256 JSON',manifest.sha256):'')+
  groups.map((group,i)=>'<section id="section-'+(i+1)+'"><h2><span lang="fr">'+escape(group.title.fr)+'</span> <small lang="en">'+escape(group.title.en)+'</small></h2>'+meta('ID',group.kind)+group.body+'<p><a href="#index">Sommaire / Contents</a></p></section>').join('');
 return '<!doctype html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>Human First | Bibliothèque hors ligne / Offline library</title><style>body{margin:0 auto;padding:24px;max-width:980px;background:#fffefa;color:#173c30;font:16px/1.65 system-ui,sans-serif}h1,h2{font-family:Georgia,serif;line-height:1.2;font-weight:400}h1{font-size:clamp(28px,5vw,46px)}h2{border-top:1px solid #cbd8cc;padding-top:24px;scroll-margin-top:16px}h2 small{display:block;color:#4e6257;font-size:.72em}a{color:#173c30;text-underline-offset:3px}nav li{padding:5px 0}nav span[lang=en]{display:block;color:#4e6257;font-size:.88em}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;color:#253f32;background:#f8f9f5;border:1px solid #cbd8cc;padding:16px;border-radius:6px}section{margin-bottom:40px}article{border-top:1px solid #cbd8cc;margin-top:22px;padding-top:12px}h3{margin:12px 0 6px;font-size:1.04em}h3 small{display:block;color:#4e6257;font-weight:400}.pair p{margin:4px 0}.pair p[lang=en]{color:#4e6257;margin-bottom:12px}.meta{font-size:.9em;overflow-wrap:anywhere}@media print{body{padding:0;background:white}pre{border:0;background:white;padding:0}section{break-before:page}nav{break-after:page}}</style></head><body><header><h1>Human First : bibliothèque hors ligne</h1><p lang="en">Offline knowledge library</p><p>Lecture autonome, sans aucune connexion ni script. Supports pédagogiques originaux et packs personnels non certifiés ; vérifie les droits et la pertinence avant transmission. Garde aussi le JSON pour restaurer les contenus. Les métadonnées et l’empreinte concernent ce JSON, pas l’authenticité du contenu.</p><p lang="en">Standalone reading without a connection or scripts. Original educational material and personal packs are not certified; verify rights and suitability before sharing. Keep the JSON for restoration. The metadata and digest apply to that JSON, not the authenticity of the contents.</p></header><nav id="index" aria-label="Sommaire / Contents"><h2>Sommaire / Contents</h2><ol>'+index+'</ol></nav><main>'+content+'</main></body></html>\n';
}
