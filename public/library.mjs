import {knowledgeThemes,searchKnowledge} from './journey/heritage.mjs';
import {starterLibraries} from './journey/libraries.mjs';
import {initialLanguage,syncLanguage} from './language.mjs';
import {renderSiteHeader} from './ui/header.mjs';
const $=id=>document.getElementById(id);
let locale=initialLanguage();
const copy={
 fr:{skip:'Aller au contenu',kicker:'Bibliothèque Human First',title:'Des savoirs à faire vivre.',
 intro:'Explore des connaissances utiles, mets-les en pratique sur papier et partage-les avec une personne d’une autre génération.',
 guideTitle:'Apprendre ensemble',guide:'Choisis une fiche, essaie par toi-même puis échange les rôles avec un proche. Chacun a quelque chose à transmettre. Les adultes peuvent imprimer les fiches pour animer une activité accompagnée.',
 journey:'Construire mon parcours',catalog:'Explorer les fiches',largeText:'Agrandir le texte',normalText:'Taille de texte normale',
 search:'Rechercher',placeholder:'Ex. mémoire, mesure, partage',theme:'Thème',all:'Tous les thèmes',clear:'Effacer les filtres',
 empty:'Aucune fiche ne correspond. Essaie un autre mot ou efface les filtres.',aboutTitle:'À propos des fiches',
 about:'Supports pédagogiques originaux, non certifiés et sans évaluation indépendante. Les exemples sont à adapter au contexte local. Aucune réponse ou information personnelle n’est demandée. Les parcours interactifs restent réservés aux adultes de 18 ans et plus.',
 moreTitle:'Autres bibliothèques de parcours',moreIntro:'Charge directement ces référentiels dans Mon parcours.',
 ethics:'Nos engagements',read:'Lire la fiche',idea:'Comprendre',example:'Un exemple concret',question:'Se questionner',
 solo:'Essayer seul, hors écran',recall:'Reformuler sans la fiche',together:'Partager entre générations',check:'Vérifier et adapter',
 print:'Imprimer la fiche',printSource:'Human First · Fiche pédagogique originale non certifiée · À adapter au contexte local.',add:'Charger ce parcours',count:(n,total)=>n+' fiche'+(n>1?'s':'')+' sur '+total},
 en:{skip:'Skip to content',kicker:'Human First library',title:'Knowledge to put into practice.',
 intro:'Explore practical knowledge, try it on paper and share it with someone from another generation.',
 guideTitle:'Learn together',guide:'Choose a sheet, try it yourself and then swap roles with someone close to you. Everyone has something to teach. Adults can print the sheets for guided activities.',
 journey:'Build my learning pathway',catalog:'Explore the sheets',largeText:'Enlarge text',normalText:'Standard text size',
 search:'Search',placeholder:'E.g. memory, measurement, sharing',theme:'Topic',all:'All topics',clear:'Clear filters',
 empty:'No sheets match. Try another word or clear your filters.',aboutTitle:'About these sheets',
 about:'Original educational material, not certified or independently reviewed. Adapt the examples to your local context. No answers or personal information are requested. Interactive pathways remain reserved for adults aged 18 and over.',
 moreTitle:'More learning libraries',moreIntro:'Load these frameworks directly into My Journey.',
 ethics:'Our commitments',read:'Read the sheet',idea:'Understand',example:'A practical example',question:'Ask a question',
 solo:'Try it alone, away from the screen',recall:'Restate without the sheet',together:'Share across generations',check:'Check and adapt',
 print:'Print sheet',printSource:'Human First · Original, non-certified educational material · Adapt to your local context.',add:'Load this pathway',count:(n,total)=>n+' of '+total+' sheets'}
};
const w=key=>copy[locale][key];
const l=value=>value[locale];
const el=(tag,cls,text)=>{
 const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;
};
const total=knowledgeThemes.reduce((n,group)=>n+group.sheets.length,0);
function printSheet(article){
 article.querySelector('details').open=true;
 article.classList.add('print-target');
 article.closest('.knowledge-group').classList.add('print-group');
 document.body.classList.add('print-single');
 try{window.print();}catch(error){clearPrint();throw error;}
}
function clearPrint(){
 document.body.classList.remove('print-single');
 for(const node of document.querySelectorAll('.print-target,.print-group'))node.classList.remove('print-target','print-group');
}
window.addEventListener('afterprint',clearPrint);
function renderResults(){
 const open=new Set([...document.querySelectorAll('.knowledge-sheet details[open]')].map(d=>d.closest('article').id));
 const theme=$('theme-filter').value||'all',query=$('sheet-search').value;
 const matches=searchKnowledge({locale,theme,query});
 let count=0;
 const root=$('knowledge-results'),fragment=document.createDocumentFragment();
 for(const group of matches){
  const section=el('section','knowledge-group'),heading=el('h2',null,l(group.title));
  heading.id='theme-'+group.id;section.setAttribute('aria-labelledby',heading.id);
  section.append(heading,el('p','group-summary',l(group.summary)));
  const grid=el('div','sheet-grid');
  for(const sheet of group.sheets){
   count++;
   const article=el('article','knowledge-sheet');article.id='sheet-'+group.id+'-'+sheet.id;
   const title=el('h3',null,l(sheet.title));title.id=article.id+'-title';
   article.setAttribute('aria-labelledby',title.id);
   article.append(title,el('p','sheet-goal',l(sheet.goal)));
   const details=el('details');details.open=open.has(article.id);
   const summary=el('summary',null,w('read'));summary.setAttribute('aria-label',w('read')+': '+l(sheet.title));details.append(summary);
   for(const key of ['idea','example','question','solo','recall','together','check']){
    const block=el('div','sheet-section'+(key==='together'?' together':''));
    block.append(el('h4',null,w(key)),el('p',null,l(sheet[key])));details.append(block);
   }
   const actions=el('div','sheet-actions');
   const print=el('button','hf-action hf-action--secondary',w('print'));print.type='button';
   print.setAttribute('aria-label',w('print')+': '+l(sheet.title));print.addEventListener('click',()=>printSheet(article));
   const link=el('a','hf-action hf-action--primary',w('add'));link.href='/journey?library='+group.id+'&lang='+locale+'#builder-title';
   link.setAttribute('aria-label',w('add')+': '+l(group.title));
   actions.append(print,link);details.append(actions,el('p','sheet-print-source',w('printSource')));article.append(details);grid.append(article);
  }
  section.append(grid);fragment.append(section);
 }
 root.replaceChildren(fragment);
 $('sheet-count').textContent=w('count')(count,total);
 $('knowledge-empty').hidden=count>0;
 $('clear-filters').hidden=theme==='all'&&!query.trim();
}
function renderOtherPathways(){
 const root=$('other-pathway-list');
 const publicIds=new Set(knowledgeThemes.map(theme=>theme.id));
 root.replaceChildren();
 for(const library of starterLibraries.filter(item=>!publicIds.has(item.id))){
  const item=el('article','other-pathway');
  const title=el('h3',null,l(library.pack.title));
  const link=el('a','hf-action hf-action--secondary',w('add'));
  link.href='/journey?library='+library.id+'&lang='+locale+'#builder-title';
  link.setAttribute('aria-label',w('add')+': '+l(library.pack.title));
  item.append(title,el('p',null,l(library.summary)),link);root.append(item);
 }
}
function renderLocale(){
 document.documentElement.lang=locale;
 document.title=(locale==='en'?'Library':'Bibliothèque')+' | HUMAN FIRST';
 const selected=$('theme-filter').value||'all';
 const all=el('option',null,w('all'));all.value='all';$('theme-filter').replaceChildren(all);
 for(const group of knowledgeThemes){
  const option=el('option',null,l(group.title));option.value=group.id;$('theme-filter').append(option);
 }
 $('theme-filter').value=selected;
 for(const node of document.querySelectorAll('[data-copy]'))node.textContent=w(node.dataset.copy);
 $('sheet-search').placeholder=w('placeholder');
 updateTextButton();
 renderResults();
 renderOtherPathways();
 syncLanguage(locale);
 renderSiteHeader(locale);
}
function updateTextButton(){
 const large=document.body.classList.contains('large-reading');
 $('large-text').setAttribute('aria-pressed',String(large));
 $('large-text').textContent=w(large?'normalText':'largeText');
}
$('sheet-search').addEventListener('input',renderResults);
$('theme-filter').addEventListener('change',renderResults);
$('clear-filters').addEventListener('click',()=>{
 $('sheet-search').value='';$('theme-filter').value='all';renderResults();$('sheet-search').focus();
});
$('large-text').addEventListener('click',()=>{document.body.classList.toggle('large-reading');updateTextButton();});
$('language-switch').addEventListener('click',()=>{
 locale=locale==='en'?'fr':'en';const url=new URL(location.href);url.searchParams.set('lang',locale);history.replaceState(null,'',url);
 renderLocale();
});
// Keep the initial mobile entry compact; the guidance remains a native disclosure.
if(matchMedia('(max-width:900px)').matches)document.querySelector('.library-guide').open=false;
renderLocale();
