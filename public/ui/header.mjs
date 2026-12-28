/** Universal navigation for THINK, FOCUS, LEARN, DECIDE, JOURNEY, STUDIO and the library.
 * The logo, labels, link order and position are identical across every page.
 * Only the non-personal FR/EN preference is persisted by language.mjs.
 */
import {initialLanguage,localizeLinks} from '../language.mjs';
const destinations=Object.freeze({
 '/':'brand-link','/index.html':'brand-link',
 '/focus':'focus-nav-link','/focus.html':'focus-nav-link',
 '/learn':'learn-nav-link','/learn.html':'learn-nav-link',
 '/decide':'decide-nav-link','/decide.html':'decide-nav-link',
 '/library':'library-nav-link','/library.html':'library-nav-link',
 '/journey':'journey-nav-link','/journey.html':'journey-nav-link',
 '/studio':'studio-nav-link','/studio.html':'studio-nav-link'
});
const strings=Object.freeze({
 fr:{tagline:'INITIATIVE INDÉPENDANTE',method:'Notre méthode',library:'Bibliothèque',journey:'MON PARCOURS',
  ethics:'Nos engagements',label:'Navigation principale',home:'Accueil',
  switch:'EN : Passer en anglais'},
 en:{tagline:'INDEPENDENT INITIATIVE',method:'Our method',library:'Library',journey:'MY JOURNEY',
  ethics:'Our commitments',label:'Main navigation',home:'Home',
  switch:'FR : Switch to French'}
});
export function renderSiteHeader(locale=initialLanguage(),root=globalThis.document){
 if(!root?.querySelector)return;
 const header=root.querySelector('header.hf-site-header');
 if(!header)return;
 const lang=locale==='en'?'en':'fr',copy=strings[lang];
 const set=(selector,value)=>{const node=header.querySelector(selector);if(node)node.textContent=value;};
 set('[data-hf-label="tagline"]',copy.tagline);
 set('#nav-method',copy.method);set('#library-nav-link',copy.library);set('#journey-nav-link',copy.journey);set('#nav-ethics',copy.ethics);
 const brand=header.querySelector('#brand-link');
 if(brand){brand.removeAttribute('aria-label');brand.setAttribute('title',copy.home);}
 const nav=header.querySelector('.hf-site-nav');if(nav)nav.setAttribute('aria-label',copy.label);
 const language=header.querySelector('#language-switch');
 if(language){language.textContent=lang==='fr'?'EN':'FR';language.setAttribute('aria-label',copy.switch)}
 const current=destinations[globalThis.location?.pathname??'/']??'';
 for(const item of header.querySelectorAll('.hf-brand, .hf-site-nav a')){
  if(item.id===current)item.setAttribute('aria-current','page');
  else item.removeAttribute('aria-current');
 }
 // Global link localization only: no learner answer or profile is touched.
 localizeLinks(lang,root);
}
renderSiteHeader(initialLanguage());

function enableCompactMenu(header) {
 const menu=header.querySelector('.hf-menu');
 const nav=header.querySelector('.hf-site-nav');
 const compact=window.matchMedia('(max-width: 1280px)');
 function closeMenu() {
  menu.setAttribute('aria-expanded','false');
 }
 menu.hidden=false;
 header.classList.add('menu-ready');
 menu.addEventListener('click',()=>{
  menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'));
 });
 compact.addEventListener('change',closeMenu);
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){
   closeMenu();
   menu.focus();
  }
 });
 document.addEventListener('click',event=>{
  if(!menu.contains(event.target))closeMenu();
 });
 document.addEventListener('focusin',event=>{
  if(!nav.contains(event.target) && event.target!==menu)closeMenu();
 });
}
if(globalThis.document?.querySelector('header .hf-menu') && globalThis.matchMedia){
 enableCompactMenu(document.querySelector('header.hf-site-header'));
}
