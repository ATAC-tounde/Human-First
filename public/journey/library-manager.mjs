import {createRegistry} from './engine.mjs';
import {starterLibraries} from './libraries.mjs';
import {PROFESSIONAL_PACK_ID,professionalLevels} from './professions.mjs';
import {EDUCATION_PACK_ID,educationCatalogue} from './education.mjs';

export function packReference(pack){
 return pack.id+'@'+pack.version;
}

function sameJsonContent(value,original){
 if(value===original)return true;
 if(!value||!original||typeof value!=='object'||typeof original!=='object')return false;
 if(Array.isArray(value)!==Array.isArray(original))return false;
 if(Array.isArray(value)&&value.length!==original.length)return false;
 const keys=Object.keys(original);
 return keys.length===Object.keys(value).length&&keys.every(key=>
  Object.hasOwn(value,key)&&sameJsonContent(value[key],original[key]));
}

// Object member order is immaterial in JSON. The order of activities and criteria is meaningful.
export function isBundledCopy(pack,original){
 return Boolean(pack&&original)&&pack.id===original.id&&sameJsonContent(pack,original);
}

export function bundledReferences(packs){
 return packs.filter(pack=>isBundledCopy(pack,starterLibraries.find(library=>library.id===pack.id)?.pack)).map(packReference);
}

/** Validate a bundled pack through the same strict registry as uploaded JSON. */
export function addStarterLibrary(installedPacks,optionalPacks,libraryId){
 const candidate=starterLibraries.find(x=>x.id===libraryId);
 if(!candidate)throw new TypeError('Unknown starter library');
 if(!Array.isArray(installedPacks)||!Array.isArray(optionalPacks))throw new TypeError('Pack arrays required');
 if([...installedPacks,...optionalPacks].some(p=>p.id===candidate.id))throw new TypeError('Library already loaded');
 const nextPacks=[...optionalPacks,JSON.parse(JSON.stringify(candidate.pack))];
 const registry=createRegistry([...installedPacks,...nextPacks]);
 return {registry,optionalPacks:nextPacks,library:candidate};
}

// Accept only a known bundled identifier from a public library deep link.
export function requestedStarterLibrary(search=''){
 const id=new URLSearchParams(search).get('library');
 return starterLibraries.find(library=>library.id===id)??null;
}

/** A deep link selects only validated, bundled paths, never a learner profile. */
export function requestedStarterPath(search='',library=requestedStarterLibrary(search)){
 const id=new URLSearchParams(search).get('path');
 return library?.pack.pathways.find(path=>path.id===id)??library?.pack.pathways[0]??null;
}
export function requestedStarterContext(search='',library=requestedStarterLibrary(search)){
 const params=new URLSearchParams(search),context=params.get('context');
 if(!library?.pack.pathways.some(path=>path.id===params.get('path')))return null;
 if(library.id===PROFESSIONAL_PACK_ID)return professionalLevels.some(level=>level.id===context)?context:null;
 if(library.id===EDUCATION_PACK_ID){
  const card=educationCatalogue.resources.find(r=>EDUCATION_PACK_ID+'.'+r.id===params.get('path'));
  const level=educationCatalogue.levels.find(l=>l.id===card?.level);
  return level&&!level.guided&&level.context===context?context:null;
 }
 return null;
}

/** One shared search contract for Journey and Studio. No query is saved or sent. */
export function filterLibraries(query,locale='fr'){
 const language=locale==='en'?'en':'fr';
 const norm=x=>String(x??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
 const terms=norm(query).trim().split(/\s+/).filter(Boolean);
 return starterLibraries.filter(lib=>{
  const text=norm([lib.id,lib.pack.title[language],lib.summary[language],
   ...lib.pack.competencies.flatMap(s=>[s.title[language],s.outcome[language],...s.tags]),
   ...lib.pack.pathways.flatMap(p=>[p.title[language],p.summary[language]])].join(' '));
  return terms.every(q=>text.includes(q));
 });
}
export const libraryBrowserCopy={
 fr:{search:'Rechercher une bibliothèque',placeholder:'Titre ou compétence…',more:'Voir plus de bibliothèques',count:(n,total)=>n+' bibliothèque(s) sur '+total},
 en:{search:'Search libraries',placeholder:'Title or skill…',more:'Show more libraries',count:(n,total)=>n+' of '+total+' libraries'}
};
