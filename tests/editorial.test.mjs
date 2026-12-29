import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {editorialRecords,searchEditorial,makeEditorialReport,validateEditorialJournal,assertLiveEditorial,editorialJournal,REPORT_SCHEMA} from '../public/journey/editorial.mjs';
import {pillarIndex} from '../public/journey/pillar-index.mjs';
import {buildPillarIndex} from '../scripts/editorial-index.mjs';
import {currentKnowledge,makeArchive,restoreArchive,readableArchive,validateArchivePayload,prepareArchiveJourney,ARCHIVE_SCHEMA,EDUCATION_ARCHIVE_SCHEMA,LEGACY_ARCHIVE_SCHEMA} from '../public/journey/knowledge-archive.mjs';
import {offlineArchiveHtml} from '../public/journey/offline-archive.mjs';

test('V2.1: editorial inventory covers all archive resources and public pillar metadata without solutions',()=>{
 const records=editorialRecords(currentKnowledge());
 assert.equal(records.length,459);
 assert.equal(new Set(records.map(record=>record.key)).size,records.length);
 for(const [kind,count] of Object.entries({pack:23,competency:123,pathway:82,sheet:36,adaptation:72,education:48,profession:36,pillar:39})){
  assert.equal(records.filter(record=>record.kind===kind).length,count,kind);
 }
 assert.deepEqual(pillarIndex,buildPillarIndex());
 for(const item of pillarIndex)assert.deepEqual(Object.keys(item),['id','pillar','version','title','summary']);
 const payload=currentKnowledge();
 assert.equal(searchEditorial(payload,{kind:'education',query:'higher-mathematics 1.0.0'}).length,1);
 assert.ok(searchEditorial(payload,{kind:'profession',locale:'en',query:'quality validation'}).some(row=>row.id==='professional-atlas.quality-validation'));
 assert.ok(searchEditorial(payload,{kind:'competency',query:'interpreter des donnees'}).some(row=>row.id==='core.data'));
 assert.equal(searchEditorial(payload,{query:'zzzz_no_result'}).length,0);
});
test('V2.1: journal enforces identifiers and increasing correction or withdrawal versions, without approval claims',()=>{
 assert.deepEqual(validateEditorialJournal(editorialJournal),editorialJournal);
 const valid=structuredClone(editorialJournal);
 valid.version='1.0.1';valid.events.push({id:'correction-test',date:'2026-12-29',kind:'correction',target:'education',previousVersion:'1.0.0',version:'1.0.1',
  summary:{fr:'Exemple fictif d’une correction.',en:'Fictional correction example.'},rationale:{fr:'Précision pédagogique fictive.',en:'Fictional teaching clarification.'}});
 assert.deepEqual(validateEditorialJournal(valid),valid);
 const invalid=structuredClone(valid);invalid.events.at(-1).version='1.0.0';
 assert.throws(()=>validateEditorialJournal(invalid),/increase/);
 const broken=structuredClone(valid);broken.events.at(-1).previousVersion='0.9.9';
 assert.throws(()=>validateEditorialJournal(broken),/Broken editorial revision chain/);
 const claim=structuredClone(valid);claim.events.at(-1).certified=true;
 assert.throws(()=>validateEditorialJournal(claim),/Invalid editorial event/);
 const live=structuredClone(currentKnowledge());live.editorial=valid;
 assert.throws(()=>assertLiveEditorial(live),/does not match the live content version/);
 const withdrawn=structuredClone(currentKnowledge());withdrawn.editorial.events.push({id:'withdrawal-test',date:'2026-12-29',kind:'withdrawal',target:'professional-atlas',previousVersion:'1.0.0',version:'1.0.1',summary:{fr:'Exemple fictif de retrait.',en:'Fictional withdrawal example.'},rationale:{fr:'Vérification fictive requise.',en:'Fictional verification required.'}});
 validateEditorialJournal(withdrawn.editorial);assert.throws(()=>assertLiveEditorial(withdrawn),/Withdrawn content/);
 assert.doesNotThrow(()=>validateArchivePayload(withdrawn));
 const wrong=structuredClone(valid);wrong.pillars[0].explanation='not public';
 assert.throws(()=>validateEditorialJournal(wrong),/Invalid indexed pillar/);
});

test('V2.1: v1, v2 and v3 snapshots stay exact; older archives do not acquire a current journal or pillar index',async()=>{
 const live=currentKnowledge(),v2=structuredClone(live);delete v2.editorial;
 const v1=structuredClone(v2);delete v1.education;v1.packs=v1.packs.filter(e=>e.pack.id!=='education-adult');
 for(const [payload,schema,count] of [[live,ARCHIVE_SCHEMA,459],[v2,EDUCATION_ARCHIVE_SCHEMA,420],[v1,LEGACY_ARCHIVE_SCHEMA,323]]){
  const archive=await restoreArchive(await makeArchive(payload));
  assert.equal(archive.schema,schema);
  assert.deepEqual(archive.content,payload);
  assert.equal(editorialRecords(archive.content).length,count);
  assert.ok(prepareArchiveJourney(archive.content).registry.paths.size>0);
  assert.equal(Boolean(archive.content.editorial),schema===ARCHIVE_SCHEMA);
 }
 const malformed=structuredClone(live);delete malformed.editorial.pillars[0].title;
 assert.throws(()=>validateArchivePayload(malformed),/Invalid indexed pillar/);
});
test('V2.1: reports preserve exact resource identity, version and optional archive reference without claiming submission',async()=>{
 const payload=currentKnowledge(),row=searchEditorial(payload,{kind:'education',query:'primary-mathematics'})[0];
 const archive=await restoreArchive(await makeArchive(payload));
 const report=makeEditorialReport(payload,{recordKey:row.key,category:'accuracy',description:'Vérifier cette consigne avec une source.',locale:'fr',archiveSha256:archive.sha256,createdAt:'2026-12-28T15:00:00Z'});
 assert.equal(report.schema,REPORT_SCHEMA);
 assert.deepEqual(report.resource,{kind:'education',id:'primary-mathematics',version:'1.0.0'});
 assert.equal(report.archiveSha256,archive.sha256);
 assert.ok(report.notice.includes('No submission'));
 assert.ok(!Object.hasOwn(report,'user')&&!Object.hasOwn(report,'email'));
 for(const change of [{recordKey:'unknown'},{category:'invalid'},{description:'short'},{description:'a'.repeat(1001)},{archiveSha256:'bad'}])assert.throws(()=>makeEditorialReport(payload,{recordKey:row.key,category:'accuracy',description:'A test description.',...change}));
 const old=structuredClone(payload);delete old.editorial;
 assert.throws(()=>makeEditorialReport(old,{recordKey:editorialRecords(payload).find(r=>r.kind==='pillar').key,category:'accuracy',description:'A test description.'}),/Unknown resource/);
});
test('V2.1: editorial journal and public pillar titles are included in offline exports with escaping',async()=>{
 const payload=currentKnowledge(),hostile='<img src="https://invalid.example/a"> & <script>alert(1)</script>';
 payload.editorial.events[0].rationale.fr=hostile;
 const archive=JSON.parse(await makeArchive(payload));
 const txt=readableArchive(payload,archive),html=offlineArchiveHtml(payload,archive);
 assert.ok(txt.includes('JOURNAL ÉDITORIAL')&&txt.includes(hostile));
 for(const item of payload.editorial.pillars)assert.ok(txt.includes(item.id)&&html.includes(item.id));
 assert.ok(html.includes('Journal éditorial')&&html.includes('&lt;img src=&quot;https://invalid.example/a&quot;&gt;'));
 assert.ok(!/<script\b|<img\b|<iframe\b|<link\b|\bhref="https?:/i.test(html));
 const markup=await readFile(new URL('../public/library.html',import.meta.url),'utf8');
 for(const id of ['editorial-tab','editorial-kind','editorial-search','report-form','report-description','editorial-journal']){
  assert.ok(markup.includes('id="'+id+'"'));
 }
});

// Regression for PR #36: a real versioned pillar identifier must be accepted
// in the journal and subsequently pass the live publication gate.
const fakeRevision=(target,previousVersion,version,kind='correction',id='pillar-revision-test')=>({
 id,date:'2026-12-29',kind,target,previousVersion,version,
 summary:{fr:'Exemple fictif de révision.',en:'Fictional revision example.'},
 rationale:{fr:'Cas de recette, non publié.',en:'Unpublished test fixture.'}
});
test('V2.3 closure: all four pillar namespaces allow exact, increasing demo versions including underscore IDs',async()=>{
 for(const id of ['think.contre_exemple','focus.une-chose','learn.base-rate','decide.conseil-ia']){
  const live=structuredClone(currentKnowledge()),row=live.editorial.pillars.find(item=>item.id===id);
  const previous=row.version;row.version=previous+'.1';
  live.editorial.events.push(fakeRevision(id,previous,row.version));
  validateEditorialJournal(live.editorial);
  assert.doesNotThrow(()=>assertLiveEditorial(live));
  const archive=await restoreArchive(await makeArchive(live));
  assert.deepEqual(archive.content,live);
  // The live publication gate must still reject an event that does not match.
  row.version=previous;
  assert.throws(()=>assertLiveEditorial(live),/does not match the live content version/);
 }
});
test('V2.3 closure: demo version ordering, exact chains and withdrawal are enforced without rewriting archives',()=>{
 const make=(...events)=>({...structuredClone(editorialJournal),events:[...editorialJournal.events,...events]});
 const rev=(previous,next,kind='correction',id)=>fakeRevision('think.causalite',previous,next,kind,id);
 assert.doesNotThrow(()=>validateEditorialJournal(make(rev('demo-0.9','demo-0.10'),rev('demo-0.10','demo-0.10.1','clarification','further-revision'))));
 for(const [prev,next] of [['demo-0.10','demo-0.9'],['demo-0.9','demo-0.9.0'],['demo-0.9','demo-00.09'],['0.9.0','demo-0.10'],['demo-0.9','1.0.0'],['demo-0.9','demo-0.9.1.1']]){
  assert.throws(()=>validateEditorialJournal(make(rev(prev,next))),/Invalid editorial event|Revision must increase/);
 }
 assert.throws(()=>validateEditorialJournal(make(rev('demo-0.9','demo-0.10'),rev('demo-0.10.0','demo-0.11','clarification','further-revision'))),/Broken editorial revision chain/);
 assert.throws(()=>validateEditorialJournal(make(fakeRevision('education','demo-1.0','demo-1.1'))),/Invalid editorial event/);
 assert.throws(()=>validateEditorialJournal(make(fakeRevision('other.thing_with_underscore','demo-1.0','demo-1.1'))),/Invalid editorial event/);
 // Old valid numeric events must remain readable (they never passed as live
 // pillar corrections); no format reinterpretation or archive migration.
 assert.doesNotThrow(()=>validateEditorialJournal(make(rev('0.9.0','1.0.0'))));
 const withdrawn=structuredClone(currentKnowledge());
 withdrawn.editorial.events.push(fakeRevision('think.contre_exemple','demo-0.3','demo-0.4','withdrawal'));
 validateEditorialJournal(withdrawn.editorial);
 assert.throws(()=>assertLiveEditorial(withdrawn),/Withdrawn content/);
 withdrawn.editorial.pillars=withdrawn.editorial.pillars.filter(item=>item.id!=='think.contre_exemple');
 validateEditorialJournal(withdrawn.editorial);
 assert.doesNotThrow(()=>assertLiveEditorial(withdrawn));
});
