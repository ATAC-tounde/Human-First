import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {atlasThemes,sectorThemes,sectorPacks,lifeStages,searchAtlas} from '../public/journey/atlas.mjs';
import {installedPacks} from '../public/journey/packs.mjs';
import {starterLibraries} from '../public/journey/libraries.mjs';
import {filterLibraries,bundledReferences} from '../public/journey/library-manager.mjs';
import {buildJourney,createRegistry,exportPortfolio} from '../public/journey/engine.mjs';
import {preparePortfolioRestore} from '../public/journey/restore.mjs';
import {currentKnowledge,appendPersonalPacks,makeArchive,restoreArchive,readableArchive,validateArchivePayload,prepareArchiveJourney,canonical,MAX_ARCHIVE_BYTES} from '../public/journey/knowledge-archive.mjs';

const fixture=()=>currentKnowledge();
const sample=await readFile(new URL('../public/examples/knowledge-pack-template.json',import.meta.url),'utf8');

test('V1.7: 12 distinct domains, 36 reading sheets, six life stages and all 72 adaptations in both languages',()=>{
 assert.equal(atlasThemes.length,12);assert.equal(sectorThemes.length,8);assert.equal(sectorPacks.length,8);
 assert.equal(atlasThemes.reduce((n,g)=>n+g.sheets.length,0),36);
 assert.equal(new Set(atlasThemes.map(g=>g.id)).size,12);
 assert.deepEqual(lifeStages.map(s=>s.guided),[true,true,true,false,false,false]);
 for(const theme of atlasThemes){
  assert.deepEqual(Object.keys(theme.activities),lifeStages.map(s=>s.id));
  assert.equal(theme.sheets.length,3);
  assert.ok(theme.occupations.fr.length>25&&theme.occupations.en.length>25);
  for(const copy of Object.values(theme.activities))for(const lang of ['fr','en'])assert.ok(copy[lang].length>40);
  for(const sheet of theme.sheets)for(const key of ['idea','example','question','solo','recall','together','check'])
   for(const lang of ['fr','en'])assert.ok(sheet[key][lang].length>32,theme.id+' '+sheet.id+' '+key+' '+lang);
 }
});

test('V1.7: occupation search is accent-insensitive and youth resources never contain adult sheet or pathway actions',()=>{
 assert.equal(searchAtlas(atlasThemes,{query:'mecanique'})[0].id,'craft-industry');
 assert.equal(searchAtlas(atlasThemes,{query:'care pharmacy',locale:'en'})[0].id,'care-community');
 assert.equal(searchAtlas(atlasThemes,{query:'__noresult__'}).length,0);
 for(const stage of lifeStages){
  const results=searchAtlas(atlasThemes,{stage:stage.id});
  assert.equal(results.length,12);
  for(const g of results){
   assert.equal(g.guided,stage.guided);
   assert.equal(g.sheets.length,stage.guided?0:3);
  }
 }
 assert.ok(filterLibraries('ingénierie','fr').some(lib=>lib.id==='engineering-systems'));
 assert.equal(filterLibraries('','en').length,19);
});

test('V1.7: complete archive captures the exact content and checksums, and is readable in independent plain text',async()=>{
 const payload=fixture(),raw=await makeArchive(payload,'2026-12-28T15:00:00.000Z');
 const decoded=await restoreArchive(raw);
 assert.deepEqual(decoded.content,payload);
 assert.deepEqual(decoded.stats,{packs:23,skills:123,themes:12,sheets:36,education:48});
 assert.equal(decoded.sha256.length,64);assert.ok(Buffer.byteLength(raw)<MAX_ARCHIVE_BYTES);
 const text=readableArchive(decoded.content,decoded);
 assert.ok(text.includes(decoded.sha256)&&text.includes(decoded.createdAt));
 for(const g of payload.themes){
  assert.ok(text.includes(g.title.fr)&&text.includes(g.title.en));
  for(const s of g.sheets)assert.ok(text.includes(s.idea.fr)&&text.includes(s.idea.en));
 }
 for(const {pack} of payload.packs)for(const s of pack.competencies)assert.ok(text.includes(s.id)&&text.includes(s.activities.decide.en));
 assert.ok(!raw.includes('"profile"')&&!raw.includes('"passphrase"'));
 const reordered=JSON.parse(raw);reordered.payload=Object.fromEntries(Object.entries(reordered.payload).reverse());
 assert.deepEqual((await restoreArchive(JSON.stringify(reordered))).content,payload);
});

test('V1.7: integrity and schema failures never return a partial restored catalogue',async()=>{
 const payload=fixture(),raw=await makeArchive(payload),data=JSON.parse(raw);
 const modified=structuredClone(data);modified.payload.themes[0].sheets[0].idea.fr+=' Modifié.';
 await assert.rejects(restoreArchive(JSON.stringify(modified)),/SHA-256 mismatch/);
 await assert.rejects(restoreArchive(raw.replace('Human First','Other author')),/SHA-256 mismatch/);
 for(const bad of ['{broken','{}',' '.repeat(MAX_ARCHIVE_BYTES+1),raw.replace('"schema":','"__proto__":{},"schema":')])
  await assert.rejects(restoreArchive(bad));
 const mismatch=fixture();mismatch.themes[0].sheets[0].solo.en+=' Wrong.';
 await assert.rejects(makeArchive(mismatch),/Sheet and archived competency differ/);
 const unsafe=fixture();unsafe.stages[0].guided=false;
 assert.throws(()=>validateArchivePayload(unsafe),/Invalid life stage/);
 const duplicates=fixture();duplicates.packs.push(duplicates.packs[0]);
 assert.throws(()=>validateArchivePayload(duplicates),/Duplicate pack identity/);
 assert.deepEqual(payload,fixture());
});

test('V1.7: personal packs are added atomically, preserved exactly and recoverable without the original upload',async()=>{
 const payload=fixture(),before=canonical(payload);
 const extended=appendPersonalPacks(payload,[sample]);
 assert.equal(extended.packs.length,payload.packs.length+1);
 assert.deepEqual(extended.packs.at(-1),{role:'personal',pack:JSON.parse(sample)});
 assert.equal(canonical(payload),before);
 assert.throws(()=>appendPersonalPacks(extended,[sample]),/Duplicate/);
 assert.throws(()=>appendPersonalPacks(payload,[sample,'{"profile":{"adult":true}}']),/Unsupported content pack fields/);
 const restored=await restoreArchive(await makeArchive(extended));
 const recovered=prepareArchiveJourney(restored.content);
 assert.ok(recovered.registry.paths.has('mon-exemple.premier-parcours'));
 assert.equal(recovered.optionalPacks.length,20);
 const profile={adult:true,locale:'fr',pathId:'mon-exemple.premier-parcours',stage:'work',minutesPerWeek:60};
 const program=buildJourney(recovered.registry,profile);
 assert.ok(program.plan.some(x=>x.skillId==='mon-exemple.observer'));
 assert.throws(()=>buildJourney(recovered.registry,{...profile,adult:false}),/adults/);
 const portfolio=exportPortfolio(recovered.registry,profile,[],{bundledLibraries:bundledReferences(recovered.optionalPacks)});
 const reopened=preparePortfolioRestore(portfolio,recovered.registry,recovered.optionalPacks);
 assert.equal(reopened.portfolio.profile.pathId,profile.pathId);
 assert.equal(reopened.registry.version,recovered.registry.version);
});

test('V1.7: recovery rejects even same-version altered base content, while archive reading remains possible',async()=>{
 const payload=fixture();
 payload.packs[0].pack.competencies[0].activities.think.fr+=' Ancienne version réelle.';
 const restored=await restoreArchive(await makeArchive(payload));
 assert.throws(()=>prepareArchiveJourney(restored.content),/base frameworks differ/);
 assert.ok(readableArchive(restored.content).includes('Ancienne version réelle.'));
 const current=prepareArchiveJourney(fixture());
 assert.equal(current.registry.version,createRegistry([...installedPacks,...starterLibraries.map(lib=>lib.pack)]).version);
});

test('V1.7: matching library version with altered content cannot silently replace a current bundled pack',async()=>{
 const payload=fixture();
 const theme=payload.themes[0],entry=payload.packs.find(e=>e.pack.id===theme.id);
 theme.sheets[0].solo.fr+=' Autre texte.';
 entry.pack.competencies[0].activities.focus.fr=theme.sheets[0].solo.fr;
 const restored=await restoreArchive(await makeArchive(payload));
 assert.throws(()=>prepareArchiveJourney(restored.content),/same version/);
 assert.equal(restored.content.themes[0].sheets[0].solo.fr,theme.sheets[0].solo.fr);
});
