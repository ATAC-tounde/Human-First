#!/usr/bin/env node
/** Local maintainer command. It never writes secrets, uploads data, or modifies
 * the working tree. Verify does not extract or execute any archived code.
 */
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile,lstat,unlink,rmdir,readdir,realpath} from 'node:fs/promises';
import {dirname,basename,join,resolve,relative,sep,isAbsolute} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {currentKnowledge,makeArchive,restoreArchive,readableArchive,canonical} from '../public/journey/knowledge-archive.mjs';
import {offlineArchiveHtml} from '../public/journey/offline-archive.mjs';
import {pillarSnapshot,pillarCounts,PILLAR_SCHEMA} from './pillar-snapshot.mjs';

export const BACKUP_SCHEMA='hf.maintainer.backup.v1';
export const backupFiles=['source.zip','knowledge.json','knowledge.html','knowledge.txt','pillars.json','RESTORE.txt'];
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const maxFile=30_000_000;
const enc=new TextEncoder();
const hash=value=>createHash('sha256').update(value).digest('hex');
const assert=(condition,message)=>{if(!condition)throw new TypeError(message);};
const exact=(value,keys)=>value!==null&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key));
const git=(cwd,...args)=>execFileSync('git',['-C',cwd,...args],{maxBuffer:20_000_000,encoding:'utf8'}).trim();
const gitId=/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/;
const digest=/^[a-f0-9]{64}$/;
function safeTrackedPath(path){
 // git archive only holds tracked source; refuse suspicious environment/key/data
 // files and any link/submodule. This guard is not a full secret scan.
 const parts=path.split('/');
 if(parts.some(part=>!part||part==='.'||part==='..'||part.startsWith('.env')&&part!=='.env.example'||/(?:^id_(rsa|ed25519)$|\.(?:pem|key|pfx|p12|sqlite|db)$)/i.test(part)))return false;
 if(parts.some(part=>['.git','node_modules','artifacts','coverage'].includes(part)))return false;
 return !/[\\\u0000-\u001f]/.test(path);
}
export function trackedSource(cwd){
 assert(git(cwd,'status','--porcelain','--untracked-files=normal')==='','Create a backup from a clean, committed release, not a mixed working tree.');
 const entries=execFileSync('git',['-C',cwd,'ls-tree','-rz','--full-tree','HEAD'],{encoding:'utf8',maxBuffer:10_000_000}).split('\0').filter(Boolean);
 assert(entries.length>0&&entries.length<=10000,'Invalid tracked tree');
 for(const entry of entries){
  const tab=entry.indexOf('\t'),[mode,type]=entry.slice(0,tab).split(' '),path=entry.slice(tab+1);
  assert(type==='blob'&&['100644','100755'].includes(mode)&&safeTrackedPath(path),'Refusing non-source, sensitive or linked tracked path: '+path);
 }
 return {commit:git(cwd,'rev-parse','HEAD'),tree:git(cwd,'rev-parse','HEAD^{tree}'),files:entries.length};
}
const instructions=(meta)=>`HUMAN FIRST — SAUVEGARDE DE REPRISE / DISASTER RECOVERY COPY
Version: ${meta.version} | Commit: ${meta.commit} | Tree: ${meta.tree}
Date UTC: ${meta.createdAt}

FR
1. Garder tout ce dossier intact. Conserver au moins une autre copie sur un
   support distinct. Ne jamais écraser l'original avant une reprise vérifiée.
2. Depuis une copie de confiance du dépôt, exécuter :
   node scripts/heritage-backup.mjs verify "<chemin de ce dossier>"
   Le contrôle SHA-256 vérifie les octets, pas l'identité de l'auteur ni la vérité.
3. Lire knowledge.html ou knowledge.txt sans réseau. Importer knowledge.json dans
   Bibliothèque ; Mon parcours pourra reconstruire les référentiels compatibles.
4. source.zip contient le code et les actifs versionnés exacts de ce commit, sans
   historique Git, dépendances installées, données utilisateurs ou .env local.
   Vérifier l'origine avant d'extraire dans un dossier vide ; depuis les fichiers
   extraits, utiliser Node.js >=20 : npm run check, puis npm start.
   La configuration et les secrets de production se gèrent séparément.
5. pillars.json conserve les contenus THINK, FOCUS, LEARN et DECIDE, y compris les
   corrigés. Réserver cette copie aux mainteneurs et éducateurs de confiance.
   Ne pas placer le dossier dans public/ ni sur un site public.
6. Tester une reprise distincte avant de déclarer une sauvegarde opérationnelle.
   Les portfolios, coffres personnels, données de synchronisation, historique Git
   complet et variables d'environnement doivent être conservés séparément selon
   les droits et procédures appropriés. Aucun accès à ces données n'est requis.
7. Les contenus sont originaux, non certifiés et sans validation indépendante.
   Vérifier pertinence, droits et provenance avant toute redistribution.

EN
1. Keep this entire folder intact. Keep another copy on separate media. Never
   overwrite an original before verifying recovery.
2. From a trusted repository, run:
   node scripts/heritage-backup.mjs verify "<path to this folder>"
   SHA-256 checks bytes, not identity, authenticity or factual accuracy.
3. Read knowledge.html or knowledge.txt without a network. Import knowledge.json
   into Library; My Journey can rebuild compatible frameworks.
4. source.zip contains the exact versioned source and assets of this commit, not
   Git history, installed dependencies, user data or local .env. Verify origin,
   extract into an empty folder, then run npm run check and npm start with Node.js
   >=20. Manage deployment configuration and secrets separately.
5. pillars.json includes THINK, FOCUS, LEARN and DECIDE, with answer references.
   Restrict to trusted maintainers and educators. Never put it in public/ or
   publish this bundle as a website.
6. Test an isolated recovery. Portfolios, private vaults, sync data, full Git
   history and environment configuration require separate authorized procedures.
7. Original non-certified material, not independently validated; check rights,
   provenance and suitability before sharing.
`;

async function safeFile(dir,name,limit=maxFile){
 const path=join(dir,name),stat=await lstat(path);
 assert(stat.isFile()&&!stat.isSymbolicLink()&&stat.size<=limit,'Unexpected or oversized file: '+name);
 return readFile(path);
}
async function inspectFile(dir,name){
 const bytes=await safeFile(dir,name);
 return {name,bytes:bytes.length,sha256:hash(bytes)};
}
export async function createBackup(destination,{cwd=root,createdAt=new Date().toISOString()}={}){
 // The destination is necessarily new; its parent already exists. Resolve
 // ancestors before checking containment and use that physical path for all
 // writes. A spelling outside the repo might be a symlink into public/.
 const requested=resolve(destination),base=await realpath(cwd);
 const dir=join(await realpath(dirname(requested)),basename(requested)),rel=relative(base,dir);
 assert(rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel),'Use a destination outside the repository');
 const source=trackedSource(base);
 assert(gitId.test(source.commit)&&gitId.test(source.tree)&&Number.isFinite(Date.parse(createdAt)),'Invalid backup identity');
 // All content modules are those of this script's checkout. Require its exact root.
 assert(base===await realpath(root),'Run the backup command from the release being archived');
 const pkg=JSON.parse(await readFile(join(base,'package.json'),'utf8'));
 const knowledge=await makeArchive(currentKnowledge(),createdAt),snapshot=JSON.parse(knowledge);
 const restored=await restoreArchive(knowledge),pillars=pillarSnapshot();
 const meta={schema:BACKUP_SCHEMA,version:pkg.version,commit:source.commit,tree:source.tree,trackedFiles:source.files,createdAt,
  knowledge:{schema:restored.schema,sha256:restored.sha256,stats:restored.stats},
  pillars:{schema:PILLAR_SCHEMA,counts:pillarCounts(pillars)}};
 // Requiring a new directory ensures previous backups cannot be overwritten.
 await mkdir(dir,{recursive:false,mode:0o700});
 try{
  execFileSync('git',['-C',base,'archive','--format=zip','--output='+join(dir,'source.zip'),source.commit],{maxBuffer:10_000_000});
  await Promise.all([
   writeFile(join(dir,'knowledge.json'),knowledge,{flag:'wx'}),
   writeFile(join(dir,'knowledge.html'),offlineArchiveHtml(restored.content,snapshot),{flag:'wx'}),
   writeFile(join(dir,'knowledge.txt'),readableArchive(restored.content,snapshot),{flag:'wx'}),
   writeFile(join(dir,'pillars.json'),JSON.stringify(pillars,null,2)+'\n',{flag:'wx'}),
   writeFile(join(dir,'RESTORE.txt'),instructions(meta),{flag:'wx'})
  ]);
  assert(git(base,'rev-parse','HEAD')===source.commit&&git(base,'status','--porcelain','--untracked-files=normal')==='','Release changed during backup');
  const files=await Promise.all(backupFiles.map(name=>inspectFile(dir,name)));
  const body={...meta,files},manifest={...body,sha256:hash(enc.encode(canonical(body)))};
  await writeFile(join(dir,'manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
  return await verifyBackup(dir);
 }catch(error){for(const name of [...backupFiles,'manifest.json'])await unlink(join(dir,name)).catch(()=>{});await rmdir(dir).catch(()=>{});throw error;}
}
export async function verifyBackup(destination){
 const dir=resolve(destination),dirStat=await lstat(dir);
 assert(dirStat.isDirectory()&&!dirStat.isSymbolicLink(),'Backup must be a regular directory');
 const actual=(await readdir(dir)).sort();
 assert(JSON.stringify(actual)===JSON.stringify([...backupFiles,'manifest.json'].sort()),'Unexpected backup directory contents');
 const manifest=JSON.parse((await safeFile(dir,'manifest.json',64_000)).toString('utf8'));
 assert(exact(manifest,['schema','version','commit','tree','trackedFiles','createdAt','knowledge','pillars','files','sha256'])&&manifest.schema===BACKUP_SCHEMA&&gitId.test(manifest.commit)&&gitId.test(manifest.tree)&&typeof manifest.version==='string'&&Number.isInteger(manifest.trackedFiles)&&manifest.trackedFiles>0&&Number.isFinite(Date.parse(manifest.createdAt))&&digest.test(manifest.sha256),'Invalid backup manifest');
 const {sha256,...body}=manifest;
 assert(hash(enc.encode(canonical(body)))===sha256,'Manifest SHA-256 mismatch');
 assert(Array.isArray(manifest.files)&&manifest.files.length===backupFiles.length,'Invalid manifest file count');
 for(const [index,entry] of manifest.files.entries()){
  assert(exact(entry,['name','bytes','sha256'])&&entry.name===backupFiles[index]&&Number.isInteger(entry.bytes)&&digest.test(entry.sha256),'Unexpected manifest file');
  const actual=await inspectFile(dir,entry.name);
  assert(actual.bytes===entry.bytes&&actual.sha256===entry.sha256,'File SHA-256 mismatch: '+entry.name);
 }
 const restored=await restoreArchive((await safeFile(dir,'knowledge.json',2_000_000)).toString('utf8'));
 assert(exact(manifest.knowledge,['schema','sha256','stats'])&&restored.schema===manifest.knowledge.schema&&restored.sha256===manifest.knowledge.sha256&&canonical(restored.stats)===canonical(manifest.knowledge.stats),'Knowledge manifest mismatch');
 const pillars=JSON.parse((await safeFile(dir,'pillars.json',2_000_000)).toString('utf8'));
 assert(pillars.schema===PILLAR_SCHEMA&&exact(manifest.pillars,['schema','counts'])&&manifest.pillars.schema===PILLAR_SCHEMA&&canonical(pillarCounts(pillars))===canonical(manifest.pillars.counts),'Pillar manifest mismatch');
 return {verified:true,version:manifest.version,commit:manifest.commit,tree:manifest.tree,createdAt:manifest.createdAt,trackedFiles:manifest.trackedFiles,files:manifest.files.length,knowledge:manifest.knowledge.stats,pillars:manifest.pillars.counts,sha256:manifest.sha256};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const [operation,destination,...extra]=process.argv.slice(2);
 if(!['create','verify'].includes(operation)||!destination||extra.length){
  console.error('Usage: node scripts/heritage-backup.mjs create|verify <new/existing directory>');process.exitCode=2;
 }else{
  try{const result=await (operation==='create'?createBackup(destination):verifyBackup(destination));console.log(JSON.stringify(result,null,2));}
  catch(error){console.error('Backup operation refused:',error.message);process.exitCode=1;}
 }
}
