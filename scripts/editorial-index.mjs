/** Build only public titles and descriptions, never staged response keys. */
import {writeFile,readFile} from 'node:fs/promises';
import {publicCatalog} from '../server/catalog.mjs';
import {syllabus} from '../server/learn-catalog.mjs';
import {focusCards} from '../public/focus-library.mjs';
import {decideScenarios} from '../public/decide-data.mjs';
const descriptors=[
 ['think',publicCatalog,'introduction'],['focus',focusCards,'subtitle'],
 ['learn',syllabus,'summary'],['decide',decideScenarios,'short']
];
export function buildPillarIndex(){
 return descriptors.flatMap(([pillar,source,description])=>{
  const fr=source('fr'),en=new Map(source('en').map(item=>[item.id,item]));
  return fr.map(item=>{
   const other=en.get(item.id);
   if(!other)throw new TypeError('Missing translation: '+item.id);
   if(!item.version||item.version!==other.version)throw new TypeError('Missing or divergent pillar version: '+item.id);
   return {id:pillar+'.'+item.id,pillar,version:item.version,
    title:{fr:item.title,en:other.title},summary:{fr:item[description],en:other[description]}};
  });
 });
}
const file=new URL('../public/journey/pillar-index.mjs',import.meta.url);
const js='/** Generated from public catalog metadata by scripts/editorial-index.mjs. No solutions. */\nexport const pillarIndex='+JSON.stringify(buildPillarIndex(),null,2)+';\n';
if(process.argv[2]==='--write')await writeFile(file,js);
if(process.argv[2]==='--check'&&(await readFile(file,'utf8'))!==js){console.error('Pillar index out of date; regenerate before releasing.');process.exitCode=1;}
