/** Maintainer-only snapshot of original exercises, including answer references.
 * Never import this module into public/ or a web handler.
 */
import {catalog,localizeExercise} from '../server/catalog.mjs';
import {offlineCard} from '../server/offline.mjs';
import {reviewTask} from '../server/reviews.mjs';
import {publicPaths,metadataFor} from '../server/tracks.mjs';
import {lessonIds,getLesson} from '../server/learn-catalog.mjs';
import {focusCards} from '../public/focus-library.mjs';
import {decideScenarios,decisionStages,reflectionPrompts} from '../public/decide-data.mjs';
export const PILLAR_SCHEMA='hf.maintainer.pillars.v1';
export function pillarSnapshot(){
 const locales=['fr','en'];
 const snapshot={
  schema:PILLAR_SCHEMA,
  notice:'Maintainer and trusted educator archive; original demonstration content, not scientifically validated. Contains answer references intentionally withheld during interactive sessions. Do not serve as a public web asset. No learner information.',
  think:catalog.map(ex=>({id:ex.id,version:ex.version,metadata:metadataFor(ex.id),...Object.fromEntries(locales.map(locale=>[locale,{
   exercise:localizeExercise(ex,locale),offline:offlineCard(ex.id,locale),review:reviewTask(ex.id,locale)
  }]))})),
  thinkPaths:Object.fromEntries(locales.map(locale=>[locale,publicPaths(locale,catalog.map(ex=>ex.id))])),
  focus:Object.fromEntries(locales.map(locale=>[locale,focusCards(locale)])),
  learn:lessonIds().map(id=>({id,fr:getLesson(id,'fr'),en:getLesson(id,'en')})),
  decide:{stages:[...decisionStages],...Object.fromEntries(locales.map(locale=>[locale,{scenarios:decideScenarios(locale),reflection:reflectionPrompts(locale)}]))}
 };
 return JSON.parse(JSON.stringify(snapshot));
}
export function pillarCounts(snapshot){
 return {think:snapshot.think.length,focus:snapshot.focus.fr.length,learn:snapshot.learn.length,decide:snapshot.decide.fr.scenarios.length};
}
