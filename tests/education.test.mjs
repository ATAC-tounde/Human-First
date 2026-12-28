import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {educationCatalogue,educationPack,educationResources,projectEducationPack,EDUCATION_PACK_ID} from '../public/journey/education.mjs';
import {currentKnowledge,makeArchive,restoreArchive,prepareArchiveJourney,readableArchive,validateArchivePayload,canonical,ARCHIVE_SCHEMA,LEGACY_ARCHIVE_SCHEMA} from '../public/journey/knowledge-archive.mjs';
import {offlineArchiveHtml} from '../public/journey/offline-archive.mjs';
import {buildJourney} from '../public/journey/engine.mjs';
import {requestedStarterContext,requestedStarterPath,requestedStarterLibrary} from '../public/journey/library-manager.mjs';

test('V1.9: eight learning situations x six subjects, 48 distinct bilingual resources, 24 guided-only',()=>{
 const payload=currentKnowledge(),cards=educationResources(payload);
 assert.equal(cards.length,48);assert.equal(new Set(cards.map(c=>c.id)).size,48);
 for(const level of educationCatalogue.levels){
  const group=educationResources(payload,{level:level.id});
  assert.equal(group.length,6);assert.equal(group.every(card=>card.levelInfo.guided===level.guided),true);
  assert.equal(group.every(card=>Boolean(card.pathId)!==level.guided),true);
 }
 for(const subject of educationCatalogue.subjects)assert.equal(educationResources(payload,{subject:subject.id}).length,8);
 assert.equal(educationResources(payload,{guidedOnly:true}).length,24);
 assert.equal(educationResources(payload,{level:'higher',guidedOnly:true}).length,0);
 for(const card of cards)for(const locale of ['fr','en'])for(const field of ['title','goal','question','activity','check','share'])
  assert.ok(card[field][locale].length>=8,card.id+' '+field);
});
test('V1.9: accessible contextual search is accent-insensitive and intersects subject and level',()=>{
 const payload=currentKnowledge();
 assert.equal(educationResources(payload,{level:'lower-secondary',subject:'mathematics',query:'proportions'}).length,1);
 assert.equal(educationResources(payload,{level:'lower-secondary',subject:'mathematics',locale:'en',query:'proportions'}).length,1);
 assert.equal(educationResources(payload,{level:'higher',subject:'mathematics',query:'incertitude'}).length,1);
 assert.equal(educationResources(payload,{query:'xyz-blablabla'}).length,0);
 assert.equal(educationResources(payload,{level:'vocational',query:'quantites'}).length,1);
});
test('V1.9: all adult education pathways work in both languages and guided cards are never part of registry',()=>{
 const payload=currentKnowledge(),registry=prepareArchiveJourney(payload).registry;
 assert.equal(educationPack.pathways.length,24);assert.equal(educationPack.competencies.length,24);
 for(const card of educationResources(payload)){
  if(card.levelInfo.guided){
   assert.equal(registry.paths.has(EDUCATION_PACK_ID+'.'+card.id),false);
   assert.equal(registry.skills.has(EDUCATION_PACK_ID+'.'+card.id+'-practice'),false);
   continue;
  }
  for(const locale of ['fr','en']){
   const profile={adult:true,locale,pathId:card.pathId,stage:card.levelInfo.context,minutesPerWeek:60};
   const plan=buildJourney(registry,profile);
   assert.ok(plan.plan.length>=3,card.id);
   assert.ok(plan.plan.some(item=>item.skillId===card.pathId+'-practice'));
   assert.throws(()=>buildJourney(registry,{...profile,adult:false}),/adults/);
  }
  const link='?library='+EDUCATION_PACK_ID+'&path='+card.pathId+'&context='+card.levelInfo.context+'&adult=true';
  assert.equal(requestedStarterPath(link,requestedStarterLibrary(link)).id,card.pathId);
  assert.equal(requestedStarterContext(link),card.levelInfo.context);
 }
 assert.equal(requestedStarterContext('?library=education-adult&path=education-adult.preschool-language&context=teaching'),null);
 assert.equal(requestedStarterContext('?library=education-adult&path=education-adult.higher-language&context=work'),null);
});

test('V1.9: educational archive round-trip; v1 archive still readable without new educational material',async()=>{
 const payload=currentKnowledge(),raw=await makeArchive(payload,'2026-12-28T15:00:00.000Z');
 const decoded=await restoreArchive(raw);
 assert.equal(decoded.schema,ARCHIVE_SCHEMA);
 assert.equal(decoded.stats.education,48);assert.deepEqual(decoded.content,payload);
 const old=structuredClone(payload);delete old.education;delete old.editorial;old.packs=old.packs.filter(e=>e.pack.id!==EDUCATION_PACK_ID);
 const oldRaw=await makeArchive(old);
 const restoredOld=await restoreArchive(oldRaw);
 assert.equal(restoredOld.schema,LEGACY_ARCHIVE_SCHEMA);
 assert.equal(restoredOld.stats.education,0);assert.equal(educationResources(restoredOld.content).length,0);
 assert.deepEqual(restoredOld.content,old);assert.equal(prepareArchiveJourney(restoredOld.content).registry.paths.size,58);
 assert.ok(readableArchive(restoredOld.content).includes(LEGACY_ARCHIVE_SCHEMA));
 assert.ok(!offlineArchiveHtml(restoredOld.content).includes('education@'));
});
test('V1.9: reject education flag, reference, content, projections, and schema tampering',async()=>{
 const base=currentKnowledge();
 const alter=(mutate,expected)=>{const copy=structuredClone(base);mutate(copy);assert.throws(()=>validateArchivePayload(copy),expected);};
 alter(p=>p.education.levels[0].guided=false,/Invalid educational level/);
 alter(p=>p.education.levels[4].context='personal',/Invalid educational level/);
 alter(p=>p.education.subjects[0].foundation='work.risks',/Invalid educational subject/);
 alter(p=>p.education.resources.pop(),/Incomplete educational resources/);
 alter(p=>p.education.resources[0].id=p.education.resources[1].id,/Invalid educational resource/);
 alter(p=>p.education.resources[0].question.en='',/Invalid educational resource/);
 alter(p=>p.education.resources.find(r=>r.level==='higher').activity.fr+=' Modifié.',/catalogue and adult pack differ/);
 alter(p=>p.packs.find(e=>e.pack.id===EDUCATION_PACK_ID).pack.pathways[0].title.fr+=' Modifié.',/catalogue and adult pack differ/);
 const raw=JSON.parse(await makeArchive(base));raw.schema=LEGACY_ARCHIVE_SCHEMA;
 const {sha256,...body}=raw;
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical(body))));
 raw.sha256=Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('');
 await assert.rejects(restoreArchive(JSON.stringify(raw)),/schema does not match/);
 // An archived older educational release can be read but never replaced silently.
 const historical=structuredClone(base);historical.education.version='0.9.9';
 historical.education.resources[0].title.fr='Une fiche ancienne guidée';
 historical.packs.find(e=>e.pack.id===EDUCATION_PACK_ID).pack=projectEducationPack(historical.education);
 const archive=await restoreArchive(await makeArchive(historical));
 assert.equal(educationResources(archive.content)[0].title.fr,'Une fiche ancienne guidée');
});
test('V1.9: offline exports contain every exact educational resource, level and subject, with safely escaped content',async()=>{
 const payload=currentKnowledge(),hostile='<img src="https://invalid.example/a" onerror="alert(1)"> & <script>alert(1)</script>';
 payload.education.resources[0].question.fr=hostile;
 const manifest=JSON.parse(await makeArchive(payload)),txt=readableArchive(payload,manifest),html=offlineArchiveHtml(payload,manifest);
 assert.ok(txt.includes(ARCHIVE_SCHEMA)&&txt.includes('ÉDUCATION 1.0.0')&&txt.includes(hostile));
 for(const card of educationResources(payload)){
  assert.ok(txt.includes(card.id)&&html.includes(card.id));
  for(const field of ['title','goal','activity','check','share'])for(const locale of ['fr','en'])assert.ok(txt.includes(card[field][locale]));
 }
 assert.ok(html.includes('Guided off-screen activity')&&html.includes('education@1.0.0'));
 assert.ok(html.includes('&lt;img src=&quot;https://invalid.example/a&quot; onerror=&quot;alert(1)&quot;&gt;'));
 assert.ok(!/<script\b|<img\b|<iframe\b|<link\b|\bhref="https?:/i.test(html));
 const markup=await readFile(new URL('../public/library.html',import.meta.url),'utf8');
 for(const id of ['education-tab','education-level','education-subject','education-search','education-print','education-more']){
  assert.ok(markup.includes('id="'+id+'"'));
 }
});
