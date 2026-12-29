import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cp,mkdtemp,mkdir,readFile,writeFile,rm,symlink,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pillarSnapshot,pillarCounts} from '../scripts/pillar-snapshot.mjs';
import {verifyBackup,trackedSource,backupFiles} from '../scripts/heritage-backup.mjs';
import {catalog,localizeExercise,publicCatalog} from '../server/catalog.mjs';
import {lessonIds,getLesson,syllabus} from '../server/learn-catalog.mjs';
import {focusCards} from '../public/focus-library.mjs';
import {decideScenarios} from '../public/decide-data.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const git=(cwd,...args)=>execFileSync('git',['-C',cwd,...args],{stdio:['ignore','pipe','pipe']});
test('V2.0 maintainer snapshot preserves all four original pillars and solution references, not public catalog responses',()=>{
 const snapshot=pillarSnapshot();
 assert.deepEqual(pillarCounts(snapshot),{think:catalog.length,focus:focusCards().length,learn:lessonIds().length,decide:decideScenarios().length});
 for(const item of snapshot.think){
  const ex=catalog.find(ex=>ex.id===item.id);
  for(const locale of ['fr','en']){
   assert.deepEqual(item[locale].exercise,localizeExercise(ex,locale));
   assert.ok(item[locale].offline&&item[locale].review.example);
  }
 }
 for(const item of snapshot.learn)for(const locale of ['fr','en'])assert.deepEqual(item[locale],getLesson(item.id,locale));
 for(const locale of ['fr','en']){
  assert.ok(publicCatalog(locale).every(item=>!Object.hasOwn(item,'explanation')&&!Object.hasOwn(item,'transfer')));
  assert.ok(syllabus(locale).every(item=>!Object.hasOwn(item,'feedback')&&!Object.hasOwn(item,'transferReference')));
 }
});
test('V2.0 clean committed source backup, verification and tamper rejection',async t=>{
 const temp=await mkdtemp(join(tmpdir(),'hf-backup-test-'));t.after(()=>rm(temp,{recursive:true,force:true}));
 const repo=join(temp,'repo'),dest=join(temp,'backup');await mkdir(repo);
 for(const folder of ['public','server','scripts'])await cp(join(root,folder),join(repo,folder),{recursive:true});
 for(const file of ['package.json','.gitignore','.env.example'])await cp(join(root,file),join(repo,file));
 git(repo,'init');git(repo,'add','.');git(repo,'-c','user.name=Human First Test','-c','user.email=test@example.invalid','-c','commit.gpgsign=false','commit','-m','test fixture');
 // An ignored local environment file must not enter the tracked source snapshot.
 await writeFile(join(repo,'.env'),'HF_TEST_FAKE=untracked-not-archived');
 const before=trackedSource(repo);
 const cmd=(...args)=>execFileSync(process.execPath,[join(repo,'scripts','heritage-backup.mjs'),...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
 const result=JSON.parse(cmd('create',dest));
 assert.equal(result.verified,true);assert.equal(result.commit,before.commit);assert.equal(result.files,backupFiles.length);
 const verified=await verifyBackup(dest);assert.deepEqual(verified,result);
 const archive=await readFile(join(dest,'source.zip'));
 assert.equal(sha(archive),sha(git(repo,'archive','--format=zip','HEAD')));
 const manifest=JSON.parse(await readFile(join(dest,'manifest.json'),'utf8'));
 assert.equal(manifest.trackedFiles,before.files);
 assert.ok(!archive.includes(Buffer.from('untracked-not-archived')));
 assert.throws(()=>cmd('create',dest));assert.deepEqual(await verifyBackup(dest),result);
 const text=await readFile(join(dest,'knowledge.txt'));
 await writeFile(join(dest,'knowledge.txt'),Buffer.concat([text,Buffer.from('corruption')]));
 await assert.rejects(verifyBackup(dest),/SHA-256 mismatch/);
 await writeFile(join(dest,'knowledge.txt'),text);
 await writeFile(join(repo,'uncommitted.txt'),'refuse mixed state');
 assert.throws(()=>trackedSource(repo),/clean, committed/);
 assert.throws(()=>cmd('create',join(temp,'dirty-backup')));
 await rm(join(repo,'uncommitted.txt'));
 await writeFile(join(repo,'credential.pem'),'not a real key');
 git(repo,'add','credential.pem');git(repo,'-c','user.name=Human First Test','-c','user.email=test@example.invalid','-c','commit.gpgsign=false','commit','-m','forbidden fixture');
 assert.throws(()=>trackedSource(repo),/sensitive or linked/);
 // An attacker cannot point a manifest file at a different location via a symlink.
 if(process.platform!=='win32'){
  const outside=join(temp,'outside.txt');await writeFile(outside,text);
  await rm(join(dest,'knowledge.txt'));await symlink(outside,join(dest,'knowledge.txt'));
  await assert.rejects(verifyBackup(dest),/Unexpected or oversized file/);
 }
});


test('V2.3 closure: backup destination aliases cannot place maintainer answers in the repository', {skip:process.platform==='win32'}, async t=>{
 const temp=await mkdtemp(join(tmpdir(),'hf-backup-boundary-'));t.after(()=>rm(temp,{recursive:true,force:true}));
 const repo=join(temp,'repo');await mkdir(repo);
 for(const folder of ['public','server','scripts'])await cp(join(root,folder),join(repo,folder),{recursive:true});
 for(const file of ['package.json','.gitignore','.env.example'])await cp(join(root,file),join(repo,file));
 git(repo,'init');git(repo,'add','.');git(repo,'-c','user.name=Human First Test','-c','user.email=test@example.invalid','-c','commit.gpgsign=false','commit','-m','test fixture');
 const cmd=(...args)=>execFileSync(process.execPath,[join(repo,'scripts','heritage-backup.mjs'),...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
 const link=join(temp,'looks-outside');await symlink(join(repo,'public'),link,'dir');
 // The ignored name would otherwise keep git status clean and appear public.
 assert.throws(()=>cmd('create',join(link,'artifacts')),error=>error.stderr.includes('Use a destination outside the repository'));
 await assert.rejects(access(join(repo,'public','artifacts')), {code:'ENOENT'});
 assert.throws(()=>cmd('create',join(repo,'public','artifacts')),error=>error.stderr.includes('Use a destination outside the repository'));
 // A legitimate existing parent alias to a genuinely external folder is OK.
 const outside=join(temp,'outside'),alias=join(temp,'safe-alias');await mkdir(outside);await symlink(outside,alias,'dir');
 const result=JSON.parse(cmd('create',join(alias,'backup')));
 assert.equal(result.verified,true);
 assert.deepEqual(await verifyBackup(join(outside,'backup')),result);
});
