/** Only two allowlisted, non-personal presentation settings; never save translated text. */
const LANGUAGE='hf.library.translation.v1',SIZE='hf.library.large-reading.v1';
export function readLibraryPreferences(storage){
 try{const source=storage??globalThis.localStorage;return {spanish:source.getItem(LANGUAGE)==='es',large:source.getItem(SIZE)==='yes'};}catch{return {spanish:false,large:false};}
}
export function saveLibrarySpanish(enabled,storage){
 try{(storage??globalThis.localStorage).setItem(LANGUAGE,enabled===true?'es':'none');}catch{}
}
export function saveLibraryLarge(enabled,storage){
 try{(storage??globalThis.localStorage).setItem(SIZE,enabled===true?'yes':'no');}catch{}
}
