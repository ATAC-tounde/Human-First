import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {professionalPack,professionalProfiles,professionalLevels,searchProfessions} from '../public/journey/professions.mjs';
import {currentKnowledge,makeArchive,restoreArchive,prepareArchiveJourney,appendPersonalPacks,MAX_PACK_BYTES} from '../public/journey/knowledge-archive.mjs';
import {offlineArchiveHtml} from '../public/journey/offline-archive.mjs';
import {requestedStarterLibrary,requestedStarterPath,requestedStarterContext,filterLibraries} from '../public/journey/library-manager.mjs';
import {buildJourney} from '../public/journey/engine.mjs';

test('V1.8: 36 distinct occupations, three per existing domain, with three bilingual practice approaches',()=>{
 const payload=currentKnowledge(),profiles=professionalProfiles(payload);
 assert.equal(profiles.length,36);
 assert.equal(new Set(profiles.map(p=>p.id)).size,36);
 assert.equal(Buffer.byteLength(JSON.stringify(professionalPack,null,2))<=MAX_PACK_BYTES,true);
 const registry=prepareArchiveJourney(payload).registry;
 for(const theme of payload.themes)assert.equal(profiles.filter(p=>p.group.id===theme.id).length,3);
 for(const profile of profiles){
  for(const locale of ['fr','en']){
   assert.equal(new Set(professionalLevels.map(level=>profile.skill.contexts[level.id][locale])).size,3);
   for(const level of professionalLevels){
    const journey=buildJourney(registry,{adult:true,pathId:profile.id,stage:level.id,locale,minutesPerWeek:60});
    assert.ok(journey.plan.length>=3,profile.id);
    assert.ok(journey.plan.some(item=>item.skillId===profile.skill.id));
   }
  }
  assert.throws(()=>buildJourney(registry,{adult:false,pathId:profile.id,stage:'work',locale:'fr',minutesPerWeek:60}),/adults/);
 }
});

test('V1.8: career search is bilingual, accent-insensitive and supports exact sector filtering',()=>{
 const payload=currentKnowledge();
 assert.ok(searchProfessions(payload,{query:'ingenieur qualite'}).some(p=>p.id==='professional-atlas.quality-validation'));
 assert.ok(searchProfessions(payload,{locale:'en',query:'software engineer'}).some(p=>p.id==='professional-atlas.software-engineer'));
 assert.equal(searchProfessions(payload,{domain:'land-food'}).length,3);
 assert.equal(searchProfessions(payload,{domain:'land-food',query:'ingenieur qualite'}).length,0);
 assert.equal(searchProfessions(payload,{query:'xyz-blablabla'}).length,0);
 assert.ok(filterLibraries('ingénieur qualité').some(lib=>lib.id==='professional-atlas'));
});

test('V1.8: deep links accept a known occupation and learning context without confirming age or generating a profile',async()=>{
 const search='?library=professional-atlas&path=professional-atlas.quality-validation&context=teaching&adult=true';
 const lib=requestedStarterLibrary(search);
 assert.equal(requestedStarterPath(search,lib).id,'professional-atlas.quality-validation');
 assert.equal(requestedStarterContext(search,lib),'teaching');
 for(const bad of ['?library=professional-atlas&path=other.path&context=teaching','?library=digital&path=digital.autonomy&context=teaching','?library=professional-atlas&path=professional-atlas.quality-validation&context=invalid','?library=unknown&context=work']){
  assert.equal(requestedStarterContext(bad),null);
 }
 const app=await readFile(new URL('../public/journey/app.mjs',import.meta.url),'utf8');
 assert.match(app,/requestedStarterPath\(location.search,preselectedLibrary\)\.id,\{generatePath:false\}/);
});

test('V1.8: exact versioned content remains available in archived career directory, including old archives without it',async()=>{
 const payload=currentKnowledge();
 const old=structuredClone(payload);delete old.education;delete old.editorial;old.packs=old.packs.filter(e=>e.pack.id!==professionalPack.id&&e.pack.id!=='education-adult');
 const restoredOld=await restoreArchive(await makeArchive(old));
 assert.equal(professionalProfiles(restoredOld.content).length,0);
 assert.equal(prepareArchiveJourney(restoredOld.content).registry.paths.size,22);
 const restored=await restoreArchive(await makeArchive(payload));
 assert.deepEqual(professionalProfiles(restored.content),professionalProfiles(payload));
 const oldVersion=structuredClone(payload);
 const pack=oldVersion.packs.find(e=>e.pack.id===professionalPack.id).pack;
 pack.version='0.9.9';pack.pathways[0].title.fr='Archiviste ancien parcours';
 const restoredVersion=await restoreArchive(await makeArchive(oldVersion));
 assert.equal(professionalProfiles(restoredVersion.content)[0].title.fr,'Archiviste ancien parcours');
});

test('V1.8: offline HTML is complete, bilingual, static and safely escapes personal pack content',async()=>{
 const fixture=await readFile(new URL('../public/examples/knowledge-pack-template.json',import.meta.url),'utf8');
 const pack=JSON.parse(fixture);
 const hostile='<img src="https://example.invalid/leak" onerror="alert(1)"> & <script>alert(1)</script>';
 pack.competencies[0].outcome.fr=hostile;
 const payload=appendPersonalPacks(currentKnowledge(),[JSON.stringify(pack)]);
 const manifest=JSON.parse(await makeArchive(payload,'2026-12-28T15:00:00.000Z'));
 const html=offlineArchiveHtml(payload,manifest);
 assert.ok(html.startsWith('<!doctype html>'));
 assert.ok(html.includes('default-src \'none\'')&&html.includes(manifest.sha256)&&html.includes(manifest.createdAt));
 assert.ok(!/<script\b|<img\b|<iframe\b|<link\b|<form\b|\bhref="https?:/i.test(html));
 assert.ok(html.includes('&lt;img src=&quot;https://example.invalid/leak&quot; onerror=&quot;alert(1)&quot;&gt;'));
 for(const theme of payload.themes)assert.ok(html.includes(theme.id)&&theme.sheets.every(s=>html.includes(s.id)));
 for(const {pack} of payload.packs)for(const skill of pack.competencies)assert.ok(html.includes(skill.id));
 for(const profile of professionalProfiles(payload))assert.ok(html.includes(profile.id));
 for(const {pack} of payload.packs)for(const path of pack.pathways)assert.ok(html.includes(path.id));
 assert.equal((html.match(/<section id="section-/g)||[]).length,payload.themes.length+payload.packs.length+payload.education.levels.length+1);
});
