import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentKnowledge} from '../public/journey/knowledge-archive.mjs';
import {translationSources,makeTranslationTemplate,validateTranslation,translationLanguage,translationFor,MAX_TRANSLATION_BYTES} from '../public/journey/translation-overlays.mjs';
import {spanishCompanion} from '../public/journey/translation-es.mjs';
import {readFile} from 'node:fs/promises';

test('V2.2 translation scopes cover exactly 192 reading resources without touching archive hashes',()=>{
 const source=currentKnowledge(),before=JSON.stringify(source),rows=translationSources(source);
 assert.equal(rows.length,192);
 assert.deepEqual(Object.fromEntries(['sheet','adaptation','education','profession'].map(kind=>[kind,rows.filter(row=>row.kind===kind).length])),{sheet:36,adaptation:72,education:48,profession:36});
 const es=validateTranslation(source,spanishCompanion);
 assert.equal(es.records.length,8);
 assert.equal(new Set(es.records.map(row=>row.id.split('-language')[0])).size,8);
 assert.ok(es.records.every(row=>Object.keys(row.translated).length===6));
 assert.equal(JSON.stringify(source),before);
 assert.equal(translationFor(es,'education','preschool-language','1.0.0').title,'Contar una pequeña historia');
 assert.equal(translationFor(es,'education','preschool-language','1.0.1'),null);
});
test('V2.2 translation accepts partial text only when all original fields match, and rejects stale source, unknown fields, duplicates and controls',()=>{
 const source=currentKnowledge(),template=makeTranslationTemplate(source,'sw','education');template.records[0].translated.title='Hadithi';
 const parsed=validateTranslation(source,JSON.stringify(template));assert.equal(parsed.records.length,1);
 assert.deepEqual(parsed.records[0].translated,{title:'Hadithi'});
 for(const mutate of [
  x=>x.records[0].source.title.fr='Modified',
  x=>x.records[0].version='99.0.0',
  x=>x.records[0].translated.unknown='hello',
  x=>x.records[0].translated.title='a\u202eb',
  x=>x.records.push(x.records[0]),
  x=>x.records[0].kind='profession',
  x=>x.records[0].translated.title='',
  x=>x.language='fr'
 ]){const bad=structuredClone(template);mutate(bad);assert.throws(()=>validateTranslation(source,bad));}
 assert.throws(()=>validateTranslation(source,' '.repeat(MAX_TRANSLATION_BYTES+1)));
 assert.equal(translationLanguage('pt-br'),'pt-BR');
 assert.throws(()=>translationLanguage('en-US'));
 assert.throws(()=>translationLanguage('es<script>'));
});
test('V2.2 translation companion refuses archive without matching educational originals',()=>{
 const p=currentKnowledge();delete p.education;
 assert.throws(()=>validateTranslation(p,spanishCompanion));
});
test('V2.2 all seven pages provide focusable main landmarks and explicitly serve translation modules',async()=>{
 for(const page of ['index','focus','learn','decide','journey','studio','library']){
  const html=await readFile(new URL('../public/'+page+'.html',import.meta.url),'utf8');
  assert.match(html,/<main id="main" tabindex="-1"/);
  assert.match(html,/href="#main"/);
 }
 const server=await readFile(new URL('../server/index.mjs',import.meta.url),'utf8');
 assert.ok(server.includes("'/journey/translation-overlays.mjs'"));assert.ok(server.includes("'/journey/translation-es.mjs'"));
});
import {readLibraryPreferences,saveLibrarySpanish,saveLibraryLarge} from '../public/ui/reading-preferences.mjs';
test('V2.2 only allowlisted presentation preference values persist, including unavailable storage',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 saveLibrarySpanish(true,storage);saveLibraryLarge(true,storage);
 assert.deepEqual(readLibraryPreferences(storage),{spanish:true,large:true});
 saveLibrarySpanish('private text',storage);saveLibraryLarge({},storage);
 assert.deepEqual([...map.values()],['none','no']);
 assert.deepEqual(readLibraryPreferences({getItem(){throw Error('blocked')}}),{spanish:false,large:false});
});
