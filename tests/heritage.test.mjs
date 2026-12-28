import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {knowledgeThemes,knowledgePacks,searchKnowledge} from '../public/journey/heritage.mjs';
import {installedPacks} from '../public/journey/packs.mjs';
import {starterLibraries} from '../public/journey/libraries.mjs';
import {addStarterLibrary,bundledReferences,requestedStarterLibrary} from '../public/journey/library-manager.mjs';
import {createRegistry,buildJourney,exportPortfolio,PILLARS} from '../public/journey/engine.mjs';
import {preparePortfolioRestore} from '../public/journey/restore.mjs';
import {localizeHref} from '../public/language.mjs';

test('V1.6: four original bilingual themes each contain three substantial, distinct reading sheets',()=>{
 assert.equal(knowledgeThemes.length,4);
 assert.equal(knowledgePacks.length,4);
 const ids=[];
 for(const theme of knowledgeThemes){
  assert.equal(theme.sheets.length,3);
  for(const s of theme.sheets){
   ids.push(theme.id+'.'+s.id);
   for(const key of ['title','goal','idea','example','question','solo','recall','together','check']){
    for(const lng of ['fr','en'])assert.ok(s[key][lng].trim().length>12,theme.id+'.'+s.id+' '+key+' '+lng);
   }
   for(const lng of ['fr','en']){
    assert.ok(s.idea[lng].length>100);
    assert.ok(s.example[lng].length>50);
    assert.ok(s.together[lng].length>65);
   }
  }
 }
 assert.equal(new Set(ids).size,12);
});

test('V1.6: localized search is accent-insensitive, token-based, scoped to the theme and handles no match',()=>{
 const count=groups=>groups.reduce((n,g)=>n+g.sheets.length,0);
 assert.equal(count(searchKnowledge()),12);
 assert.equal(count(searchKnowledge({theme:'living-memory'})),3);
 assert.ok(count(searchKnowledge({query:'  MEMOIRE  transmission  '}))>0);
 assert.ok(count(searchKnowledge({query:'shadow',locale:'en',theme:'everyday-science'}))>0);
 assert.equal(count(searchKnowledge({query:'shadow',locale:'en',theme:'living-memory'})),0);
 assert.equal(count(searchKnowledge({query:'nonsense_qxyz'})),0);
 assert.equal(count(searchKnowledge({theme:'invalid'})),0);
 assert.equal(count(searchKnowledge()),12);
});

test('V1.6: every new theme runs in the four existing pillars and remains adult-gated',()=>{
 for(const pack of knowledgePacks){
  const added=addStarterLibrary(installedPacks,[],pack.id);
  assert.equal(added.registry.skills.size,createRegistry(installedPacks).skills.size+3);
  for(const locale of ['fr','en']){
   const profile={adult:true,locale,pathId:pack.pathways[0].id,stage:'teaching',minutesPerWeek:60};
   const plan=buildJourney(added.registry,profile);
   assert.equal(plan.plan.length,3);
   for(const item of plan.plan){
    assert.ok(PILLARS.every(key=>item.pillars[key].length>30));
    const s=knowledgeThemes.find(x=>x.id===pack.id).sheets.find(s=>pack.id+'.'+s.id===item.skillId);
    assert.equal(item.pillars.focus,s.solo[locale]);
    assert.equal(added.registry.skills.get(item.skillId).contexts.teaching[locale],s.together[locale]);
   }
   assert.throws(()=>buildJourney(added.registry,{...profile,adult:false}),/adults/);
   const raw=exportPortfolio(added.registry,profile,[],{bundledLibraries:bundledReferences(added.optionalPacks)});
   const restored=preparePortfolioRestore(raw,createRegistry(installedPacks),[]);
   assert.equal(restored.portfolio.profile.pathId,profile.pathId);
   assert.deepEqual(restored.optionalPacks.map(p=>p.id),[pack.id]);
  }
 }
});

test('V1.6: deep links accept only bundled libraries and propagate language without an adult override',()=>{
 for(const item of starterLibraries){
  assert.equal(requestedStarterLibrary('?library='+item.id+'&lang=en'),item);
 }
 for(const input of ['', '?library=__proto__','?library=unknown','?library=%3Cscript%3E','?adult=true']){
  assert.equal(requestedStarterLibrary(input),null);
 }
 assert.equal(localizeHref('/journey?library=shared-future#builder-title','en'),'/journey?library=shared-future&lang=en#builder-title');
});

test('V1.6: all public assets have explicit local routes and Vercel has the library rewrite',async()=>{
 const server=await readFile(new URL('../server/index.mjs',import.meta.url),'utf8');
 for(const route of ['/library','/library.html','/library.css','/library.mjs','/journey/heritage.mjs'])assert.ok(server.includes("'"+route+"'"),route);
 const config=JSON.parse(await readFile(new URL('../vercel.json',import.meta.url),'utf8'));
 assert.ok(config.rewrites.some(r=>r.source==='/library'&&r.destination==='/library.html'));
 const html=await readFile(new URL('../public/library.html',import.meta.url),'utf8');
 for(const id of ['sheet-search','theme-filter','large-text','clear-filters','knowledge-results','sheet-count','knowledge-empty','other-pathway-list'])assert.ok(html.includes('id="'+id+'"'));
 const journey=await readFile(new URL('../public/journey/app.mjs',import.meta.url),'utf8');
 assert.match(journey,/activatePack\(added\.optionalPacks\.at\(-1\),added\.registry,requestedStarterPath\(location\.search,preselectedLibrary\)\.id,\{generatePath:false\}\)/);
 const js=await readFile(new URL('../public/library.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(js,/innerHTML|fetch\(|localStorage|sessionStorage/);
});
